'use client'

import { ChevronDown, ExternalLink } from 'lucide-react'
import type { LeftOutClaim } from '@/server/pipeline/admin-logic'
import { Button } from '@/components/ui/button'
import { ErrorText } from '@/app/admin/_components/ui'

const KIND: Record<string, string> = {
  area: 'Area',
  subdivision: 'Neighbourhood',
  housing: 'Homes',
  condition: 'Local condition',
  zip: 'ZIP code',
}

// Facts the check could not confirm are left out of the pages; the run never waits on them. This only shows what
// was left out, and puts one back when the operator knows it is right and its page is not written yet.
export function LeftOutPanel({
  claims,
  pendingId,
  error,
  onPutBack,
}: {
  claims: LeftOutClaim[]
  pendingId: string | null
  error: string | null
  onPutBack: (id: string) => void
}) {
  const groups = new Map<string, LeftOutClaim[]>()
  for (const c of claims) {
    const name = c.areaName ?? 'City-wide'
    groups.set(name, [...(groups.get(name) ?? []), c])
  }
  return (
    <details className="group mb-4 rounded-md border border-border bg-card" data-role="left-out">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span>
          <span className="text-[0.95rem] font-semibold">
            {claims.length === 1 ? '1 fact left out' : `${claims.length} facts left out`}
          </span>
          <span className="ml-2 text-[0.8rem] text-muted-foreground">
            couldn&rsquo;t be confirmed from their sources, so the pages don&rsquo;t use them
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[0.8rem] font-medium text-primary">
          See what was left out
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      <div className="border-t border-border px-4 pb-3">
        <p className="pt-3 text-[0.8rem] text-muted-foreground">
          Nothing to do here. Put one back only if you know it&rsquo;s right; it is used if its page isn&rsquo;t written
          yet.
        </p>
        {[...groups].map(([area, list]) => (
          <div key={area} className="mt-3">
            <h3 className="text-[0.8rem] font-semibold text-muted-foreground">
              {area} · {list.length}
            </h3>
            <ul className="divide-y divide-border">
              {list.map((claim) => (
                <li key={claim.id} className="flex flex-wrap items-start gap-3 py-2.5" data-role="left-out-fact">
                  <div className="min-w-0 flex-[999_1_320px]">
                    <p className="text-[0.9rem]">
                      <span className="font-semibold">{claim.text}</span>
                      <span className="ml-2 text-[0.75rem] text-muted-foreground">{KIND[claim.kind] ?? claim.kind}</span>
                    </p>
                    {claim.reason && <p className="mt-0.5 text-[0.8rem] text-muted-foreground">{claim.reason}</p>}
                    {claim.sourceLinks.length > 0 && (
                      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                        {claim.sourceLinks.map((link) => (
                          <li key={link.url}>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[0.75rem] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                            >
                              {link.title}
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {claim.canPutBack ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 shrink-0 sm:min-h-9"
                      disabled={pendingId !== null}
                      onClick={() => onPutBack(claim.id)}
                      data-role="put-back"
                    >
                      Put back
                    </Button>
                  ) : (
                    <span className="shrink-0 self-center text-[0.75rem] text-muted-foreground">Page already written</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {error && <ErrorText>{error}</ErrorText>}
      </div>
    </details>
  )
}
