import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import IslandMap from '../IslandMap'
import { ISLANDS } from '@/data/lessons'
import { type Progress, getDefaultProgress } from '@/lib/progress'
import { speak } from '@/lib/speech'
import { playFanfare, playPop } from '@/lib/sounds'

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

interface MapProps {
  progress?: Progress
  onStartLevel?: Mock<(levelId: string) => void>
  onFeed?: () => boolean
  onOpenToyRoom?: Mock<() => void>
  onOpenBackup?: Mock<() => void>
}

function renderMap(props: MapProps = {}): {
  progress: Progress
  onStartLevel: Mock<(levelId: string) => void>
  onOpenToyRoom: Mock<() => void>
  onOpenBackup: Mock<() => void>
} {
  const finalProps = {
    progress: props.progress ?? getDefaultProgress(),
    onStartLevel: props.onStartLevel ?? vi.fn<(levelId: string) => void>(),
    onFeed: props.onFeed ?? (() => false),
    onOpenToyRoom: props.onOpenToyRoom ?? vi.fn<() => void>(),
    onOpenBackup: props.onOpenBackup ?? vi.fn<() => void>()
  }
  render(
    <IslandMap
      {...finalProps}
      onStartReview={vi.fn()}
      onOpenStickers={vi.fn()}
      onOpenWardrobe={vi.fn()}
    />
  )
  return finalProps
}

function levelButtons(): Map<string, HTMLButtonElement> {
  return new Map(
    screen
      .getAllByRole('button')
      .map((b) => [b.getAttribute('aria-label') ?? '', b as HTMLButtonElement])
  )
}

const tap = (el: HTMLElement): void => {
  fireEvent.click(el)
}

describe('IslandMap', () => {
  beforeEach(() => vi.clearAllMocks())

  it('every island first level is enabled and starts its lesson with no progress', () => {
    const { onStartLevel } = renderMap()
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
  }, 15000)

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
  }, 15000)

  it('opens the toy room and backup screens from the map', () => {
    const { onOpenToyRoom, onOpenBackup } = renderMap()
    tap(screen.getByRole('button', { name: /玩具屋/ }))
    expect(onOpenToyRoom).toHaveBeenCalledTimes(1)
    tap(screen.getByRole('button', { name: /学习记录/ }))
    expect(onOpenBackup).toHaveBeenCalledTimes(1)
  }, 15000)

  it('level 1 kitten: tapping the kitten pets it, and only 摸摸头 is unlocked', async () => {
    renderMap()
    expect(screen.getByText('Lv.1 · 小奶猫')).toBeInTheDocument()
    expect(screen.getByText('成长 0/10')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '摸摸头' })).toBeEnabled()
    for (const locked of [
      '击个掌（Lv.2 解锁）',
      '抱一抱（Lv.3 解锁）',
      '拍拍手（Lv.4 解锁）',
      '跳一跳（Lv.5 解锁）'
    ]) {
      expect(screen.getByRole('button', { name: locked })).toBeDisabled()
    }
    tap(screen.getByRole('button', { name: /和小猫玩/ }))
    expect(playPop).toHaveBeenCalled()
    await waitFor(() => expect(speak).toHaveBeenCalledWith('我好开心！', 'zh'))
    expect(screen.getByText('摸摸头～我好开心！')).toBeInTheDocument()
  }, 15000)

  it('feeding the kitten to a new level celebrates and unlocks the next interaction', async () => {
    renderMap({
      progress: { ...getDefaultProgress(), fish: 3 },
      onFeed: () => true
    })
    tap(screen.getByRole('button', { name: /喂小猫/ }))
    expect(playFanfare).toHaveBeenCalled()
    expect(screen.getByText('升级啦！Lv.2 小玩伴，解锁新互动：🙌击个掌')).toBeInTheDocument()
    await waitFor(() => expect(speak).toHaveBeenCalledWith('太厉害了！', 'zh'))
  }, 15000)

  it('higher level kitten unlocks more interactions and can speak the hug lines', async () => {
    renderMap({
      progress: { ...getDefaultProgress(), kitten: { xp: 30 } }
    })
    expect(screen.getByText('Lv.3 · 小机灵')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '摸摸头' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '击个掌' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '抱一抱' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '拍拍手（Lv.4 解锁）' })).toBeDisabled()
    tap(screen.getByRole('button', { name: '抱一抱' }))
    await waitFor(() => expect(speak).toHaveBeenCalledWith('I love you.', 'en'))
    await waitFor(() => expect(speak).toHaveBeenCalledWith('我爱你。', 'zh'))
    expect(screen.getByText('抱一抱～ I love you.')).toBeInTheDocument()
  }, 15000)
})
