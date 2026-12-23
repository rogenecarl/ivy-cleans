'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { ErrorText } from '@/app/admin/_components/ui'
import { deleteSiteAction } from './actions'

export function DeleteSiteButton({ cityKey, city }: { cityKey: string; city: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function remove() {
    setDeleting(true)
    setError(null)
    const result = await deleteSiteAction(cityKey)
    setDeleting(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 text-destructive hover:text-destructive sm:size-8"
          aria-label={`Delete ${city}`}
          title="Delete"
          data-role="delete-site"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {city}?</AlertDialogTitle>
          <AlertDialogDescription>
            {`This removes the ${city} site from the database: its pages, research, draft and settings. It can’t be undone. Leads and applications already received are kept.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <ErrorText>{error}</ErrorText>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} className="min-h-11 sm:min-h-9">
            Cancel
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={() => void remove()}
            className="min-h-11 sm:min-h-9"
            data-role="confirm-delete-site"
          >
            {deleting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {deleting ? 'Deleting…' : 'Delete site'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
