'use client'

import { useRouter } from 'next/navigation'
import type { ApplicationQuery } from '@/server/recruiting/types'
import { applicationsHref } from '@/server/recruiting/filters'
import { ADMIN_APPLICATIONS } from '@/server/auth/admin-routes'
import { ALL, FilterSelect } from '../leads/lead-filters'

// The same dropdowns as the Leads bar; the filters live in the URL.
export function ApplicationFilters({ query, cities }: { query: ApplicationQuery; cities: { key: string; label: string }[] }) {
  const router = useRouter()
  const go = (key: 'city' | 'kind', value: string) =>
    router.push(applicationsHref(ADMIN_APPLICATIONS, query, key, value === ALL ? null : value))

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect
        label="City"
        value={query.city ?? ALL}
        onValueChange={(v) => go('city', v)}
        options={cities.map((c) => ({ value: c.key, label: c.label }))}
      />
      <FilterSelect
        label="Type"
        width="w-[11.5rem]"
        value={query.kind ?? ALL}
        onValueChange={(v) => go('kind', v)}
        options={[
          { value: 'provider', label: 'Cleaning providers' },
          { value: 'partner', label: 'Partner businesses' },
        ]}
      />
    </div>
  )
}
