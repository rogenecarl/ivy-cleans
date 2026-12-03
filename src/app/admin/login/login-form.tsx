'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SubmitButton } from '@/app/admin/_components/submit-button'
import { signInAction, type SignInState } from './actions'

// No form library for two fields. Success is the redirect itself (a toast would never paint); what's worth toasting
// is the wait (~8s on a cold Neon + scrypt) and the failure.
export function LoginForm({ next, signedOut }: { next: string; signedOut?: boolean }) {
  const [state, formAction, isPending] = useActionState<SignInState, FormData>(
    signInAction,
    null,
  )

  // holds the loading toast so the result replaces it in place and unmount can dismiss it
  const loadingToast = useRef<string | number | null>(null)

  useEffect(() => {
    // fixed ids throughout: an effect that runs twice (React's dev double-run) updates one toast, never stacks two
    if (isPending) loadingToast.current = toast.loading('Signing in…', { id: 'signing-in' })
  }, [isPending])

  useEffect(() => {
    if (!state?.error) return
    if (loadingToast.current !== null) {
      toast.error(state.error, { id: loadingToast.current })
      loadingToast.current = null
    } else {
      toast.error(state.error, { id: 'sign-in-error' })
    }
  }, [state])

  // on success the action redirects and this unmounts; dismiss the loading toast or it follows the operator onto the dashboard
  useEffect(() => {
    return () => {
      if (loadingToast.current !== null) toast.dismiss(loadingToast.current)
    }
  }, [])

  // sign-out lands here with ?signedout=1; stripped with replaceState so a refresh doesn't re-announce it
  useEffect(() => {
    if (!signedOut) return
    toast.success('Signed out.', { id: 'signed-out' })
    const url = new URL(window.location.href)
    url.searchParams.delete('signedout')
    window.history.replaceState(null, '', url.toString())
  }, [signedOut])

  const [showPassword, setShowPassword] = useState(false)
  const inputClass =
    'h-12 rounded-lg border-input bg-white px-4 text-[0.95rem] shadow-none focus-visible:border-[var(--brand)] focus-visible:ring-[var(--brand)]/15'

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="next" value={next} />

      <div className="space-y-2.5">
        <Label htmlFor="email" className="text-[0.875rem] font-medium text-foreground/80">
          Email
        </Label>
        <Input id="email" name="email" type="email" autoComplete="username" placeholder="you@ivycleans.com" required autoFocus className={inputClass} />
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="password" className="text-[0.875rem] font-medium text-foreground/80">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
          >
            {showPassword ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="text-[0.85rem] text-destructive">
          {state.error}
        </p>
      )}

      <SubmitButton pendingLabel="Signing in" className="mt-2 h-12 w-full rounded-lg text-[0.95rem] font-semibold">
        Sign in
      </SubmitButton>
    </form>
  )
}
