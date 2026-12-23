import { describe, expect, it } from 'vitest'
import { BLOG_PAGE_SIZE, blogCanonicalPath, blogPageCount, blogPageNumber } from '@/site/data/blog'

describe('blog pagination canonicals', () => {
  it('uses nine posts per page', () => {
    expect(BLOG_PAGE_SIZE).toBe(9)
    expect(blogPageCount(0)).toBe(1)
    expect(blogPageCount(9)).toBe(1)
    expect(blogPageCount(10)).toBe(2)
  })

  it('treats a missing or invalid page as page 1, and clamps past the last page', () => {
    expect(blogPageNumber(undefined, 3)).toBe(1)
    expect(blogPageNumber('1', 3)).toBe(1)
    expect(blogPageNumber('2', 3)).toBe(2)
    expect(blogPageNumber('nope', 3)).toBe(1)
    expect(blogPageNumber('0', 3)).toBe(1)
    expect(blogPageNumber('9', 3)).toBe(3)
  })

  it('canonicalises page 1 to /blog and later pages to themselves', () => {
    expect(blogCanonicalPath(1)).toBe('/blog')
    expect(blogCanonicalPath(2)).toBe('/blog?page=2')
    expect(blogCanonicalPath(4)).toBe('/blog?page=4')
  })
})
