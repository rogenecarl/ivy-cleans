'use server'

// Thin server-action wrappers; the substance is in src/server/pipeline/admin-logic/ (testable without Next).
// Every action starts with a guard — the layout guard does not run for an action POST — and every export is admin-only.
// revalidatePath('/', 'layout') on purpose: a city is reachable at public paths and the /<key> preview.

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/server/auth/auth-server'
import {
  finalizeLogic,
  getProgressLogic,
  isItemStage,
  isStageId,
  listLeftOutLogic,
  pendingItemsLogic,
  putBackClaimLogic,
  runStageLogic,
  type ActionResult,
  type PendingItems,
  type ProgressSnapshot,
} from '@/server/pipeline/admin-logic'

export async function runStageAction(
  key: string,
  stage: string,
  only?: string
): Promise<ActionResult> {
  await requireAdmin()
  if (!isStageId(stage)) return { ok: false, error: `unknown stage "${stage}"` }
  return runStageLogic(key, stage, only)
}

// areas or service pages a per-item stage still owes; the client drives the loop one request per item
export async function pendingItemsAction(key: string, stage: string): Promise<PendingItems> {
  await requireAdmin()
  if (!isItemStage(stage)) return { ok: false, error: `"${stage}" is not a per-item stage` }
  return pendingItemsLogic(key, stage)
}

export async function finalizeAction(key: string): Promise<ActionResult> {
  await requireAdmin()
  const result = await finalizeLogic(key)
  // A finalize writes content/<key>.json for the first time — the preview
  // link on the review screen is only correct once the tree is revalidated.
  if (result.ok) revalidatePath('/', 'layout')
  return result
}

/** Read-only poll for the live activity feed — no revalidatePath, nothing changed. */
export async function getProgressAction(key: string): Promise<ProgressSnapshot> {
  await requireAdmin()
  return getProgressLogic(key)
}

/** The facts the check could not confirm, left out of the pages; writing never waits on them. */
export async function listLeftOutAction(key: string) {
  await requireAdmin()
  return listLeftOutLogic(key)
}

export async function putBackClaimAction(key: string, claimId: string): Promise<ActionResult> {
  await requireAdmin()
  return putBackClaimLogic(key, claimId)
}
