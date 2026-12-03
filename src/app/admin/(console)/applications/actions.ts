'use server'
// Mutations for the application detail screen. Every action starts with a guard: the layout guard does not run for a POST.
import { revalidatePath } from 'next/cache'
import { ApplicationNotFoundError, setApplicationNotes, setApplicationStatus } from '@/server/recruiting/store'
import { APPLICATION_STATUSES, type ApplicationStatus } from '@/server/recruiting/types'
import { ADMIN_APPLICATIONS } from '@/server/auth/admin-routes'
import { requireSession } from '@/server/auth/auth-server'

const MAX_NOTES_LENGTH = 5000

export async function setApplicationStatusAction(id: string, status: ApplicationStatus): Promise<void> {
  await requireSession()
  if (!APPLICATION_STATUSES.includes(status)) throw new Error(`unknown status "${status}"`)
  try {
    await setApplicationStatus(id, status)
  } catch (err) {
    if (!(err instanceof ApplicationNotFoundError)) throw err
  }
  revalidatePath(`${ADMIN_APPLICATIONS}/${id}`)
  revalidatePath(ADMIN_APPLICATIONS)
}

export async function saveApplicationNotesAction(id: string, formData: FormData): Promise<void> {
  await requireSession()
  const raw = formData.get('notes')
  if (typeof raw !== 'string') throw new Error('missing or invalid "notes" field')
  try {
    await setApplicationNotes(id, raw.slice(0, MAX_NOTES_LENGTH))
  } catch (err) {
    if (!(err instanceof ApplicationNotFoundError)) throw err
  }
  revalidatePath(`${ADMIN_APPLICATIONS}/${id}`)
}
