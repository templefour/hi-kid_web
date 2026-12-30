import { describe, it, expect } from 'vitest'
import { allClipUrls } from '../speech'

describe('speech clips', () => {
  it('lists every recorded voice clip for offline warming', () => {
    const urls = allClipUrls()
    expect(urls.length).toBeGreaterThan(1500)
    expect(urls.every((u) => /\.mp3(\?|$)/.test(u))).toBe(true)
    expect(new Set(urls).size).toBe(urls.length)
  })
})
