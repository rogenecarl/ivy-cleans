import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { servicesData } from '@/site/data/services'

const austin = await getCity('austin')

describe('Austin residential rewrite keeps the local opener', () => {
  it('drops janitorial and commercial claims without deleting the Austin proof paragraph', () => {
    const { heroParagraphs, serviceIntro } = servicesData(austin)
    const hero = heroParagraphs.join(' ')
    const intro = serviceIntro.join(' ')
    expect(hero.toLowerCase()).toContain('house cleaning services across austin')
    expect(hero).toContain('since 2024')
    expect(hero).toContain('340 homes')
    expect(intro.toLowerCase()).toContain('recurring house cleaning')
    expect(`${hero} ${intro}`.toLowerCase()).not.toMatch(/commercial|janitorial|office upkeep/)
  })
})
