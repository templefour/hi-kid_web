import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import ToyRoom from '../ToyRoom'
import { TOYS } from '@/data/toyRoom'
import { type Progress, getDefaultProgress, loadProgress, saveProgress } from '@/lib/progress'
import { speak } from '@/lib/speech'

vi.mock('@/lib/speech', () => ({
  speak: vi.fn(async () => true),
  stopSpeech: vi.fn(),
  isSpeaking: () => false,
  subscribeSpeaking: () => () => undefined
}))
vi.mock('@/lib/sounds', () => ({
  playCorrect: vi.fn(),
  playWrong: vi.fn(),
  playFanfare: vi.fn()
}))

function Harness({ start }: { start: Progress }): React.JSX.Element {
  const [progress, setProgress] = useState(start)
  return <ToyRoom progress={progress} onChange={setProgress} onBack={vi.fn()} />
}

const tap = async (el: HTMLElement): Promise<void> => {
  await act(async () => {
    fireEvent.click(el)
  })
}

describe('ToyRoom', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('lists every toy with its Chinese name', () => {
    render(<Harness start={getDefaultProgress()} />)
    for (const toy of TOYS) {
      expect(screen.getByRole('button', { name: toy.zh })).toBeInTheDocument()
    }
  })

  it('tapping a toy says its name in English and Chinese before buying', async () => {
    render(<Harness start={getDefaultProgress()} />)
    await tap(screen.getByRole('button', { name: '机器人' }))
    expect(speak).toHaveBeenCalledWith('robot', 'en')
    expect(speak).toHaveBeenCalledWith('机器人', 'zh')
    expect(screen.getByRole('button', { name: /🐟 5 买下来/ })).toBeInTheDocument()
  })

  it('without enough fish the kitten says how many are missing', async () => {
    const start = { ...getDefaultProgress(), fish: 2 }
    saveProgress(start)
    render(<Harness start={start} />)
    await tap(screen.getByRole('button', { name: '机器人' }))
    await tap(screen.getByRole('button', { name: /买下来/ }))
    expect(screen.getByText('还差 3 条小鱼干')).toBeInTheDocument()
    expect(loadProgress().toys.owned).toEqual([])
  })

  it('buying a toy spends fish, starts playing and the kitten says its play line', async () => {
    const start = { ...getDefaultProgress(), fish: 10 }
    saveProgress(start)
    const { container } = render(<Harness start={start} />)
    await tap(screen.getByRole('button', { name: '球' }))
    await tap(screen.getByRole('button', { name: /🐟 3 买下来/ }))
    expect(loadProgress().fish).toBe(7)
    expect(loadProgress().toys).toEqual({ owned: ['ball'], playing: 'ball' })
    expect(speak).toHaveBeenCalledWith('Catch the ball!', 'en')
    expect(speak).toHaveBeenCalledWith('接住球！', 'zh')
    expect(screen.getByText('🎮 在玩')).toBeInTheDocument()
    expect(container.querySelector('svg')?.textContent).toContain('⚽')
    await tap(screen.getByRole('button', { name: '收起来' }))
    expect(loadProgress().toys.playing).toBeNull()
    expect(speak).toHaveBeenCalledWith('Put away your toys.', 'en')
    expect(speak).toHaveBeenCalledWith('把玩具收好。', 'zh')
  })

  it('an owned toy can be played again with the default play line', async () => {
    const start = { ...getDefaultProgress(), fish: 10, toys: { owned: ['doll'], playing: null } }
    saveProgress(start)
    render(<Harness start={start} />)
    await tap(screen.getByRole('button', { name: '娃娃' }))
    await tap(screen.getByRole('button', { name: '一起玩' }))
    expect(loadProgress().toys.playing).toBe('doll')
    expect(speak).toHaveBeenCalledWith("Let's play!", 'en')
  })

  it('shows the toy name at once and starts that toy’s own action', async () => {
    render(<Harness start={getDefaultProgress()} />)
    for (const toy of TOYS) {
      await tap(screen.getByRole('button', { name: toy.zh }))
      expect(screen.getByText(`${toy.en} · ${toy.zh}`)).toBeInTheDocument()
      expect(
        document.querySelector('svg[aria-label="HiKid kitten"]')?.getAttribute('data-toy-action')
      ).toBe(toy.motion)
    }
  })
})
