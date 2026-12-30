import { describe, it, expect, vi, afterEach } from 'vitest'

const clipUrls = [
  '/assets/a.mp3',
  '/assets/b.mp3',
  '/assets/c.mp3',
  '/assets/d.mp3',
  '/assets/e.mp3'
]
vi.mock('@/lib/speech', () => ({ allClipUrls: () => clipUrls }))

import { canWarmClips, registerOfflineCache, shellUrls, warmClips } from '../offline'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('offline cache warming', () => {
  it('skips warming on data saver and 2G connections', () => {
    expect(canWarmClips()).toBe(true)
    expect(canWarmClips({ effectiveType: '4g' })).toBe(true)
    expect(canWarmClips({ effectiveType: '3g' })).toBe(true)
    expect(canWarmClips({ effectiveType: '2g' })).toBe(false)
    expect(canWarmClips({ effectiveType: 'slow-2g' })).toBe(false)
    expect(canWarmClips({ saveData: true, effectiveType: '4g' })).toBe(false)
  })

  it('fetches every clip once, a few at a time, and keeps going when one fails', async () => {
    let inFlight = 0
    let maxInFlight = 0
    const seen: string[] = []
    const fetchMock = vi.fn(async (url: string) => {
      inFlight += 1
      maxInFlight = Math.max(maxInFlight, inFlight)
      seen.push(url)
      await new Promise((r) => setTimeout(r, 5))
      inFlight -= 1
      if (url.endsWith('b.mp3')) throw new Error('offline')
      return new Response('ok')
    })
    vi.stubGlobal('fetch', fetchMock)
    const done: number[] = []
    await warmClips(2, (n, total) => {
      done.push(n)
      expect(total).toBe(clipUrls.length)
    })
    expect(seen.sort()).toEqual([...clipUrls].sort())
    expect(maxInFlight).toBeLessThanOrEqual(2)
    expect(done.at(-1)).toBe(clipUrls.length)
  })

  it('collects the page files for the shell cache, never voice clips', () => {
    const urls = shellUrls()
    expect(urls.some((u) => u.endsWith('/index.html'))).toBe(true)
    expect(urls.every((u) => !u.endsWith('.mp3'))).toBe(true)
  })

  it('does nothing outside production builds or without service worker support', () => {
    expect(() => registerOfflineCache()).not.toThrow()
    expect('serviceWorker' in navigator).toBe(false)
  })
})
