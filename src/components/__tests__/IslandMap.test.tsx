import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import IslandMap from '../IslandMap'
import { ISLANDS } from '@/data/lessons'
import { getDefaultProgress } from '@/lib/progress'

vi.mock('@/lib/speech', () => ({
  speak: vi.fn(async () => true),
  playRecording: vi.fn(async () => true),
  stopSpeech: vi.fn(),
  unlockAudio: vi.fn(),
  hasClip: () => false,
  isSpeaking: () => false,
  subscribeSpeaking: () => () => undefined
}))
vi.mock('@/lib/sounds', () => ({
  playCorrect: vi.fn(),
  playWrong: vi.fn(),
  playFanfare: vi.fn(),
  playPop: vi.fn()
}))
// The map's kitten is a large decorative SVG; a stub keeps this test fast.
vi.mock('@/components/Kitten', () => ({ default: () => <div /> }))

function renderMap(onStartLevel = vi.fn()): ReturnType<typeof vi.fn> {
  render(
    <IslandMap
      progress={getDefaultProgress()}
      onStartLevel={onStartLevel}
      onStartReview={vi.fn()}
      onOpenStickers={vi.fn()}
      onOpenWardrobe={vi.fn()}
      onFeed={() => false}
    />
  )
  return onStartLevel
}

function levelButtons(): Map<string, HTMLButtonElement> {
  return new Map(
    screen
      .getAllByRole('button')
      .map((b) => [b.getAttribute('aria-label') ?? '', b as HTMLButtonElement])
  )
}

describe('IslandMap', () => {
  beforeEach(() => vi.clearAllMocks())

  it('every island first level is enabled and starts its lesson with no progress', () => {
    const onStartLevel = renderMap()
    const buttons = levelButtons()
    for (const island of ISLANDS) {
      const first = island.levels[0]
      const button = buttons.get(`${island.name} ${first.title}`)
      expect(button, first.id).toBeDefined()
      expect(button, first.id).toBeEnabled()
      fireEvent.click(button!)
      expect(onStartLevel).toHaveBeenLastCalledWith(first.id)
    }
    expect(onStartLevel).toHaveBeenCalledTimes(ISLANDS.length)
  })

  it('other levels stay locked until the previous level has stars', () => {
    renderMap()
    const buttons = levelButtons()
    for (const island of ISLANDS) {
      for (const level of island.levels.slice(1)) {
        const button = buttons.get(`${island.name} ${level.title}`)
        expect(button, level.id).toBeDefined()
        expect(button, level.id).toBeDisabled()
      }
    }
  })
})
