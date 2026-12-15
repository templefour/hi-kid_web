import { describe, it, expect } from 'vitest'
import { micSupported, recordOnce, shouldStop } from '../recorder'

describe('shouldStop', () => {
  it('stops at the hard limit', () => {
    expect(shouldStop(4000, 2000, 0, 4000)).toBe(true)
  })

  it('keeps going while the child is still talking', () => {
    expect(shouldStop(1500, 800, 100, 4000)).toBe(false)
  })

  it('stops shortly after the child goes quiet', () => {
    expect(shouldStop(1500, 400, 900, 4000)).toBe(true)
  })

  it('waits for a first sound, but not forever', () => {
    expect(shouldStop(2000, 0, 2000, 6000)).toBe(false)
    expect(shouldStop(4000, 0, 4000, 6000)).toBe(true)
  })
})

describe('without a microphone', () => {
  it('reports unsupported instead of throwing', async () => {
    expect(micSupported()).toBe(false)
    expect(await recordOnce()).toEqual({ ok: false, reason: 'unsupported' })
  })
})
