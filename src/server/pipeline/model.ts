// The ModelClient seam: AnthropicModelClient for real, StubModelClient for tests; makeClient() picks by STUB_MODEL.

import fs from 'node:fs'
import path from 'node:path'
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { z } from 'zod'
import type { ResearchResult, ResearchSource } from './sources'

export type GenerateArgs<T> = {
  schema: z.ZodType<T>
  system: string
  prompt: string
  key: string
  /** defaults to the writing model */
  model?: string
}

// Research is transcription (find pages, copy names out) and runs on the cheaper model; every sentence a reader
// sees is written by the writing model.
export const MODELS = { writing: 'claude-opus-5-5', research: 'claude-sonnet-5', check: 'claude-haiku-5-5' } as const

// Opus 5.5 defaults to medium effort; the copy was tuned at Opus 5's high, and evals measured it there
const WRITING_EFFORT = 'high' as const

// Web searches per research pass. Research is three small passes (city-wide, the area list, one per area) rather
// than one long call: each pass gets its own budget so none starves another, and search results never pile up.
// a burst of parallel searches past max_uses gets the whole batch rejected, so each budget has headroom
export const SEARCH_BUDGET = { metro: 4, areas: 3, area: 3 } as const

export type ResearchOptions = { maxSearches: number }

export type ResearchEvent = { kind: 'search' | 'reading'; label: string }

// the search query from a server_tool_use block, in either stream shape (parsed object or accumulated JSON text)
export function searchQuery(input: unknown): string | null {
  let value: unknown = input
  if (typeof input === 'string') {
    if (input.trim() === '') return null
    try {
      value = JSON.parse(input)
    } catch {
      // A content_block_stop can arrive before the fragments finish.
      return null
    }
  }
  if (value === null || typeof value !== 'object') return null
  const query = (value as { query?: unknown }).query
  if (typeof query !== 'string') return null
  const trimmed = query.trim()
  return trimmed === '' ? null : trimmed
}

export interface ModelClient {
  /** Web-grounded research call (server tool). Returns the findings text with [n] source markers, and the sources. */
  research(
    prompt: string,
    key: string,
    onEvent?: (event: ResearchEvent) => void,
    options?: ResearchOptions
  ): Promise<ResearchResult>
  /** Schema-validated structured generation. */
  generate<T>(args: GenerateArgs<T>): Promise<T>
  // running token tally for this client instance
  readonly usage: UsageTally
}

export type BilledUsage = {
  inputTokens: number
  outputTokens: number
  cacheWriteTokens: number
  cacheReadTokens: number
  searches: number
}

type ApiUsage = {
  input_tokens?: number | null
  output_tokens?: number | null
  cache_creation_input_tokens?: number | null
  cache_read_input_tokens?: number | null
  server_tool_use?: { web_search_requests?: number | null } | null
}

/** Every billed part of one response's usage. */
export function usageFrom(message: { usage?: ApiUsage | null }): BilledUsage {
  const u = message.usage ?? {}
  return {
    inputTokens: u.input_tokens ?? 0,
    outputTokens: u.output_tokens ?? 0,
    cacheWriteTokens: u.cache_creation_input_tokens ?? 0,
    cacheReadTokens: u.cache_read_input_tokens ?? 0,
    searches: u.server_tool_use?.web_search_requests ?? 0,
  }
}

export interface UsageTally {
  calls: number
  inputTokens: number
  outputTokens: number
  /** the same, per model — research and writing are priced differently; cache and search parts are billed apart */
  byModel: Record<string, { calls: number } & BilledUsage>
}

// the basic web search on purpose: its answers carry citations, and research keeps only facts tied to a source. The
// dynamic-filtering versions (web_search_20260209 and later) return the same text with no citations at all.
export const RESEARCH_SEARCH_TOOL = { type: 'web_search_20250305', name: 'web_search' } as const

const RESEARCH_SYSTEM =
  'You are a local-market researcher for a residential cleaning company. ' +
  'Ground every claim in the web_search results — never invent suburbs, subdivisions, or zip codes.'

// server-side fallback reroutes classifier declines; Opus only — Sonnet 5 rejects the parameter
function fallbackFor(model: string): { betas?: string[]; fallbacks?: 'default' } {
  return model === MODELS.writing ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}
}

/** Shared refusal → Error mapping for both calls below. */
function refusalError(stopDetails: { category: string | null } | null): Error {
  const category = stopDetails?.category ?? 'unknown'
  return new Error(`Claude declined this request (category ${category}) — retry, or adjust the market facts it was given`)
}

/** Concatenate the text blocks of a finished (non-streaming-consumer) message. */
type CitedBlock = {
  type: string
  text?: string
  citations?: Array<{ type: string; url?: string; title?: string | null; cited_text?: string }> | null
}

// research text with a [n] marker after each cited block; n numbers the distinct URLs in order of first citation
export function citationsToResult(content: CitedBlock[]): ResearchResult {
  const sources: ResearchSource[] = []
  let text = ''
  for (const block of content) {
    if (block.type !== 'text' || typeof block.text !== 'string') continue
    text += block.text
    const numbers: number[] = []
    for (const c of block.citations ?? []) {
      if (c.type !== 'web_search_result_location' || !c.url) continue
      let index = sources.findIndex((s) => s.url === c.url)
      if (index === -1) {
        sources.push({ id: String(sources.length + 1), url: c.url, title: c.title ?? c.url, quotes: [] })
        index = sources.length - 1
      }
      if (c.cited_text && !sources[index].quotes.includes(c.cited_text)) sources[index].quotes.push(c.cited_text)
      if (!numbers.includes(index + 1)) numbers.push(index + 1)
    }
    if (numbers.length > 0) text += ` ${numbers.map((n) => `[${n}]`).join('')}`
  }
  return { text, sources }
}

function concatText(content: Array<{ type: string; text?: string }>): string {
  let text = ''
  for (const block of content) {
    if (block.type === 'text' && typeof block.text === 'string') text += block.text
  }
  return text
}

export class AnthropicModelClient implements ModelClient {
  private readonly client: Anthropic
  readonly usage: UsageTally = { calls: 0, inputTokens: 0, outputTokens: 0, byModel: {} }

  private count(model: string, message: { usage?: ApiUsage | null }): void {
    const u = usageFrom(message)
    this.usage.calls += 1
    this.usage.inputTokens += u.inputTokens
    this.usage.outputTokens += u.outputTokens
    const m = (this.usage.byModel[model] ??= { calls: 0, inputTokens: 0, outputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0, searches: 0 })
    m.calls += 1
    m.inputTokens += u.inputTokens
    m.outputTokens += u.outputTokens
    m.cacheWriteTokens += u.cacheWriteTokens
    m.cacheReadTokens += u.cacheReadTokens
    m.searches += u.searches
  }

  constructor(apiKey: string | undefined = process.env.ANTHROPIC_API_KEY) {
    if (!apiKey) {
      throw new Error(
        'AnthropicModelClient requires an API key: set ANTHROPIC_API_KEY in .env.local, or pass one explicitly to the constructor.'
      )
    }
    // research passes are long and cheap to retry; the SDK's default of 2 gave up on an 'Overloaded' mid-run
    this.client = new Anthropic({ apiKey, maxRetries: 6 })
  }

  async generate<T>(args: GenerateArgs<T>): Promise<T> {
    // no `thinking` (always adaptive on claude-opus-5-5), no `temperature` (rejected); fallbacks reroute classifier declines
    const stream = this.client.beta.messages.stream({
      model: args.model ?? MODELS.writing,
      max_tokens: 64000,
      // the system prompt repeats across every area and service call of a city: cache it
      system: [{ type: 'text', text: args.system, cache_control: { type: 'ephemeral' } }],
      output_config: {
        // @ts-expect-error the installed SDK's zodOutputFormat() takes only the schema; `key` kept for the stub lookup
        format: zodOutputFormat(args.schema, args.key),
        ...((args.model ?? MODELS.writing) === MODELS.writing ? { effort: WRITING_EFFORT } : {}),
      },
      messages: [{ role: 'user', content: args.prompt }],
      ...fallbackFor(args.model ?? MODELS.writing),
    })
    const message = await stream.finalMessage()
    this.count(args.model ?? MODELS.writing, message)
    if (message.stop_reason === 'refusal') {
      throw refusalError(message.stop_details)
    }
    const text = concatText(message.content)
    return args.schema.parse(JSON.parse(text))
  }

  async research(
    prompt: string,
    key: string,
    onEvent?: (event: ResearchEvent) => void,
    options: ResearchOptions = { maxSearches: SEARCH_BUDGET.area }
  ): Promise<ResearchResult> {
    void key // the stub uses it to look up canned findings
    // research: server tools without output_config; structured writing is a separate call
    const stream = this.client.beta.messages.stream({
      model: MODELS.research,
      max_tokens: 32000,
      system: RESEARCH_SYSTEM,
      messages: [{ role: 'user', content: prompt }],
      tools: [{ ...RESEARCH_SEARCH_TOOL, max_uses: options.maxSearches }],
      ...fallbackFor(MODELS.research),
    })
    if (onEvent) {
      // event shapes per @anthropic-ai/sdk 0.116.0 BetaRawMessageStreamEvent; exercised only by live runs
      const toolInputs = new Map<number, string>()
      stream.on('streamEvent', (event) => {
        // Event-handler errors must never kill the research call.
        try {
          if (event.type === 'content_block_start') {
            if (event.content_block.type === 'server_tool_use') {
              // the query can be complete here; emit and stop tracking so the stop handler doesn't emit twice
              const query = searchQuery((event.content_block as { input?: unknown }).input)
              if (query !== null) onEvent({ kind: 'search', label: `Searching: ${query}` })
              else toolInputs.set(event.index, '')
            } else if (event.content_block.type === 'web_search_tool_result')
              onEvent({ kind: 'reading', label: 'Reading search results…' })
          } else if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'input_json_delta' &&
            toolInputs.has(event.index)
          ) {
            toolInputs.set(event.index, toolInputs.get(event.index)! + event.delta.partial_json)
          } else if (event.type === 'content_block_stop' && toolInputs.has(event.index)) {
            const raw = toolInputs.get(event.index)!
            toolInputs.delete(event.index)
            const query = searchQuery(raw)
            onEvent({ kind: 'search', label: query === null ? 'Searching the web…' : `Searching: ${query}` })
          }
        } catch {
          /* swallow — a broken event handler must never kill the research call */
        }
      })
    }
    const message = await stream.finalMessage()
    this.count(MODELS.research, message)
    if (message.stop_reason === 'refusal') {
      throw refusalError(message.stop_details)
    }
    return citationsToResult(message.content as CitedBlock[])
  }
}

export class StubModelClient implements ModelClient {
  /** Calls are counted; tokens stay zero because the stub spends nothing. */
  readonly usage: UsageTally = { calls: 0, inputTokens: 0, outputTokens: 0, byModel: {} }

  constructor(
    private readonly fixtures: {
      research: Record<string, string | ResearchResult>
      generated: Record<string, unknown>
      events?: Record<string, ResearchEvent[]>
    }
  ) {}

  async research(prompt: string, key: string, onEvent?: (event: ResearchEvent) => void): Promise<ResearchResult> {
    void prompt
    this.usage.calls += 1
    const value = this.fixtures.research[key]
    if (value === undefined) {
      throw new Error(`StubModelClient has no canned research for key "${key}"`)
    }
    if (onEvent) {
      for (const event of this.fixtures.events?.[key] ?? []) onEvent(event)
    }
    return typeof value === 'string' ? { text: value, sources: [] } : value
  }

  async generate<T>(args: GenerateArgs<T>): Promise<T> {
    // counted even though the stub spends nothing: tests assert a resumed stage doesn't pay twice
    this.usage.calls += 1
    const canned = stubGenerated(this.fixtures.generated, args.key)
    if (canned === undefined) {
      throw new Error(`StubModelClient has no canned generated output for key "${args.key}"`)
    }
    return args.schema.parse(canned)
  }
}

function slugName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Per-area and city-wide structure keys fall back to the legacy one-shot `research.structure` fixture.
function stubGenerated(generated: Record<string, unknown>, key: string): unknown {
  if (key in generated) return generated[key]
  const full = generated['research.structure']
  if (full === null || typeof full !== 'object') return undefined
  const structured = full as { suburbs?: Array<{ name?: string; slug?: string }>; conditions?: unknown; zips?: unknown; keywords?: unknown }
  if (key === 'research.structure.city') {
    return { conditions: structured.conditions ?? [], zips: structured.zips ?? [], keywords: structured.keywords ?? [] }
  }
  if (key.startsWith('research.structure.') && key !== 'research.structure.areas') {
    const slug = key.slice('research.structure.'.length)
    return structured.suburbs?.find((s) => slugName(s.name ?? '') === slug || s.slug === slug)
  }
  return undefined
}

// stub fixture (tests/fixtures/stub-pipeline.json), read lazily when STUB_MODEL=1
type StubFixtures = {
  research: Record<string, string | ResearchResult>
  generated: Record<string, unknown>
  events?: Record<string, ResearchEvent[]>
}

/** STUB_FIXTURE (a path from the repo root) swaps in another fixture, e.g. one where a fact comes back unconfirmed. */
export function stubFixturePath(): string {
  return path.join(process.cwd(), process.env.STUB_FIXTURE?.trim() || 'tests/fixtures/stub-pipeline.json')
}

export function makeClient(): ModelClient {
  if (process.env.STUB_MODEL === '1') {
    const fixturePath = stubFixturePath()
    const raw = fs.readFileSync(fixturePath, 'utf-8')
    const fixtures = JSON.parse(raw) as StubFixtures
    return new StubModelClient(fixtures)
  }
  return new AnthropicModelClient()
}
