import Image from 'next/image'
import { redirect } from 'next/navigation'
import { Inbox, MailCheck, UserPlus } from 'lucide-react'
import { getServerUser } from '@/server/auth/auth-server'
import { safeNext } from '@/server/auth/access'
import { LoginForm } from './login-form'

// The one path under /admin that isn't session-gated, hence outside (console). force-dynamic: it reads the session
// to bounce an operator who is already signed in. Split layout after the PeakTransport admin login, in Ivy colours.
export const dynamic = 'force-dynamic'

// each line is something the console actually does
const FEATURES = [
  { Icon: Inbox, text: 'Every booking and contact request from every city site in one list' },
  { Icon: UserPlus, text: 'Cleaning provider and partner applications, sorted by site' },
  { Icon: MailCheck, text: 'An email the moment someone books or applies' },
]

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; signedout?: string }>
}) {
  const { next, signedout } = await searchParams
  const user = await getServerUser()
  if (user) redirect(safeNext(next, user.role))

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-[minmax(0,42%)_1fr]">
      {/* brand panel, desktop only */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[var(--brand-dark)] px-14 py-14 lg:flex xl:px-[4.5rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-[var(--brand)]/40 blur-3xl" />

        {/* Logo-footer.png is the reversed (light) mark */}
        <Image src="/images/Logo-footer.png" alt="Ivy Cleans" width={309} height={149} className="relative h-14 w-auto self-start" priority />

        <div className="relative max-w-lg">
          <div className="mb-9 h-1 w-14 rounded-full bg-[var(--rust)]" />
          <h2 className="text-[2.6rem] leading-[1.15] font-semibold tracking-tight text-white">
            Your leads and cleaners, ready to follow up.
          </h2>
          <ul className="mt-12 space-y-5">
            {FEATURES.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07]">
                  <Icon className="size-5 text-[#9fd9c2]" aria-hidden="true" />
                </span>
                <span className="text-[0.95rem] leading-snug text-white/80">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[0.85rem] text-white/50">ivycleans.com &middot; Site Manager</p>
      </aside>

      {/* form side */}
      <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[420px]">
          {/* logo where the brand panel is hidden */}
          <Image src="/images/Logo.png" alt="Ivy Cleans" width={309} height={149} className="mb-12 h-11 w-auto lg:hidden" priority />

          <div className="mb-10">
            <p className="text-[0.75rem] font-semibold tracking-[0.18em] text-[var(--rust)] uppercase">Site Manager</p>
            <h1 className="mt-3 text-[2.25rem] leading-tight font-semibold tracking-tight">Sign in</h1>
            <p className="mt-3 text-[0.95rem] text-muted-foreground">Use your Ivy Cleans email and password.</p>
          </div>

          <LoginForm next={next ?? ''} signedOut={signedout === '1'} />

          <div className="mt-10 border-t border-border pt-6">
            <p className="text-[0.8rem] text-muted-foreground">
              For Ivy Cleans staff only. Ask the site owner if you need an account.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
