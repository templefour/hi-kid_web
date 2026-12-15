import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import LessonScreen from '../LessonScreen'
import { findLevel } from '@/data/lessons'
import { getDefaultProgress, loadProgress, saveProgress } from '@/lib/progress'
import { findItem } from '@/data/lessons'
import { speak } from '@/lib/speech'
import { recordOnce } from '@/lib/recorder'

vi.mock('@/lib/speech', () => ({
  speak: vi.fn(async () => true),
  playRecording: vi.fn(async () => true),
  stopSpeech: vi.fn(),
  unlockAudio: vi.fn(),
  hasClip: () => false,
  isSpeaking: () => false,
  subscribeSpeaking: () => () => undefined
}))
vi.mock('@/lib/recorder', () => ({
  recordOnce: vi.fn(async () => ({ ok: true, url: 'blob:kid', spoke: true })),
  cancelRecording: vi.fn(),
  releaseMic: vi.fn(),
  micSupported: () => true
}))
vi.mock('@/lib/sounds', () => ({
  playCorrect: vi.fn(),
  playWrong: vi.fn(),
  playFanfare: vi.fn(),
  playPop: vi.fn()
}))

const spoken = (): string[] => vi.mocked(speak).mock.calls.map((c) => c[0])
const lastEnglish = (): string =>
  vi
    .mocked(speak)
    .mock.calls.filter((c) => c[1] === 'en')
    .at(-1)![0]

const tap = async (name: string | RegExp): Promise<void> => {
  const button = await screen.findByRole('button', { name }, { timeout: 3000 })
  await waitFor(() => expect(button).toBeEnabled(), { timeout: 3000 })
  await act(async () => {
    fireEvent.click(button)
  })
}

const zhOf = (levelId: string, en: string): string => {
  const { island } = findLevel(levelId)!
  return [...island.words, ...island.phrases].find((x) => x.en === en)!.zh
}

/** Play a whole word level, answering everything right. */
async function playWordLevel(levelId: string): Promise<void> {
  for (let i = 0; i < 5; i++) await tap(/下一个/)
  for (let i = 0; i < 5; i++) {
    await waitFor(() => expect(screen.getAllByRole('button').length).toBeGreaterThan(3))
    await tap(zhOf(levelId, lastEnglish()))
    await waitFor(() => expect(screen.queryByText(/真棒|答对|厉害|好耶|连对/)).toBeNull(), {
      timeout: 3000
    })
  }
  for (let i = 0; i < 3; i++) {
    await tap(/跟着读/)
    await tap(/下一个/)
  }
}

describe('LessonScreen', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('plays a word level through to three stars and saves progress', async () => {
    const onFinished = vi.fn()
    const onNextLevel = vi.fn()
    render(
      <LessonScreen
        levelId="animals-1"
        onExit={vi.fn()}
        onFinished={onFinished}
        onNextLevel={onNextLevel}
      />
    )
    await playWordLevel('animals-1')

    await screen.findByText(/你得到了 3 条小鱼干/)
    expect(onFinished).toHaveBeenCalledTimes(1)
    expect(loadProgress().levelStars['animals-1']).toBe(3)
    expect(recordOnce).toHaveBeenCalledTimes(3)
    expect(spoken()).toContain('我们来认识小动物吧！')

    await tap(/下一关/)
    expect(onNextLevel).toHaveBeenCalledWith('animals-2')
  }, 30000)

  it('a wrong tap repeats the word and lets the child try again', async () => {
    render(
      <LessonScreen
        levelId="animals-1"
        onExit={vi.fn()}
        onFinished={vi.fn()}
        onNextLevel={vi.fn()}
      />
    )
    for (let i = 0; i < 5; i++) await tap(/下一个/)
    await waitFor(() => expect(screen.getAllByRole('button').length).toBeGreaterThan(3))
    const answer = lastEnglish()
    const { island } = findLevel('animals-1')!
    const options = screen
      .getAllByRole('button')
      .filter((b) => island.words.some((w) => w.zh === b.getAttribute('aria-label')))
    const wrong = options.find((b) => b.getAttribute('aria-label') !== zhOf('animals-1', answer))!
    const before = spoken().filter((t) => t === answer).length
    await act(async () => {
      fireEvent.click(wrong)
    })
    await waitFor(() => expect(spoken().filter((t) => t === answer).length).toBe(before + 1))
    await tap(zhOf('animals-1', answer))
    await screen.findByText(/真棒|答对|厉害|好耶/)
  }, 30000)

  it('without a microphone the child reads aloud and confirms', async () => {
    vi.mocked(recordOnce).mockResolvedValueOnce({ ok: false, reason: 'denied' })
    render(
      <LessonScreen
        levelId="animals-1"
        onExit={vi.fn()}
        onFinished={vi.fn()}
        onNextLevel={vi.fn()}
      />
    )
    for (let i = 0; i < 5; i++) await tap(/下一个/)
    for (let i = 0; i < 5; i++) {
      await waitFor(() => expect(screen.getAllByRole('button').length).toBeGreaterThan(3))
      await tap(zhOf('animals-1', lastEnglish()))
      await waitFor(() => expect(screen.queryByText(/真棒|答对|厉害|好耶|连对/)).toBeNull(), {
        timeout: 3000
      })
    }
    await tap(/跟着读/)
    for (let i = 0; i < 3; i++) await tap(/我读好了/)
    await screen.findByText(/你得到了 3 条小鱼干/, undefined, { timeout: 5000 })
  }, 30000)

  it('daily review: remembered words move to a later day and earn fish', async () => {
    saveProgress({
      ...getDefaultProgress(),
      review: {
        'animals.cat': { box: 1, due: '2000-01-01' },
        'colors.red': { box: 2, due: '2000-01-01' }
      }
    })
    const onFinished = vi.fn()
    render(
      <LessonScreen
        levelId="review"
        reviewIds={['animals.cat', 'colors.red']}
        onExit={vi.fn()}
        onFinished={onFinished}
        onNextLevel={vi.fn()}
      />
    )
    await screen.findByText('📅 今日复习')
    for (let i = 0; i < 2; i++) {
      await waitFor(() => expect(screen.getAllByRole('button').length).toBeGreaterThan(3))
      const en = lastEnglish()
      const zh = ['animals.cat', 'colors.red']
        .map((id) => findItem(id)!)
        .find((x) => x.en === en)!.zh
      await tap(zh)
      await waitFor(() => expect(screen.queryByText(/真棒|答对|厉害|好耶|连对/)).toBeNull(), {
        timeout: 3000
      })
    }
    await screen.findByText(/你得到了 3 条小鱼干/)
    const p = loadProgress()
    expect(p.fish).toBe(3)
    expect(p.review['animals.cat'].box).toBe(2)
    expect(p.review['colors.red'].box).toBe(3)
    expect(screen.getAllByRole('button', { name: '返回地图' }).length).toBeGreaterThan(0)
  }, 30000)
})
