import { describe, expect, it } from 'vitest'

import { isExternalUrl } from './isExternalUrl'

describe('isExternalUrl', () => {
  it('regner lenker til andre nettsteder som eksterne', () => {
    expect(isExternalUrl('https://example.com/side')).toBe(true)
    expect(isExternalUrl('http://bekk.no')).toBe(true)
  })

  it('regner ikke lenker til bekk.christmas som eksterne', () => {
    expect(isExternalUrl('https://www.bekk.christmas/post/2025/01/noe')).toBe(false)
    expect(isExternalUrl('https://bekk.christmas')).toBe(false)
  })

  it('regner ikke relative lenker, mailto eller ugyldige lenker som eksterne', () => {
    expect(isExternalUrl('/post/2025/01/noe')).toBe(false)
    expect(isExternalUrl('mailto:noen@bekk.no')).toBe(false)
    expect(isExternalUrl('ikke en lenke')).toBe(false)
    expect(isExternalUrl(undefined)).toBe(false)
  })
})
