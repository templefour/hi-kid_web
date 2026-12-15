import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import Wardrobe from '../Wardrobe'
import Kitten from '../Kitten'
import { WARDROBE } from '@/data/wardrobe'
import { OUTFIT_DRAWINGS } from '../KittenOutfit'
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
  return <Wardrobe progress={progress} onChange={setProgress} onBack={vi.fn()} />
}

const tap = async (el: HTMLElement): Promise<void> => {
  await act(async () => {
    fireEvent.click(el)
  })
}

describe('Kitten outfit', () => {
  it('every wardrobe item has a drawing', () => {
    for (const item of WARDROBE) expect(OUTFIT_DRAWINGS[item.id], item.id).toBeTypeOf('function')
  })

  it('draws what it wears', () => {
    const { container } = render(
      <Kitten state="idle" outfit={{ head: 'crown', face: 'glasses', back: 'cape' }} />
    )
    const drawn = [...container.querySelectorAll('[data-outfit]')].map((g) =>
      g.getAttribute('data-outfit')
    )
    expect(drawn.sort()).toEqual(['cape', 'crown', 'glasses'])
  })
})

describe('Wardrobe', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('tapping an item says its name and tries it on before buying', async () => {
    const { container } = render(<Harness start={{ ...getDefaultProgress(), fish: 0 }} />)
    await tap(screen.getByRole('button', { name: '皇冠' }))
    expect(speak).toHaveBeenCalledWith('crown', 'en')
    expect(container.querySelector('[data-outfit="crown"]')).not.toBeNull()
    expect(screen.getByRole('button', { name: /🐟 10 买下来/ })).toBeInTheDocument()
  })

  it('without enough fish the kitten says how many are missing', async () => {
    const start = { ...getDefaultProgress(), fish: 4 }
    saveProgress(start)
    render(<Harness start={start} />)
    await tap(screen.getByRole('button', { name: '皇冠' }))
    await tap(screen.getByRole('button', { name: /买下来/ }))
    expect(screen.getByText('还差 6 条小鱼干')).toBeInTheDocument()
    expect(loadProgress().owned).toEqual([])
  })

  it('buying spends fish, the kitten wears it and says it likes it', async () => {
    const start = { ...getDefaultProgress(), fish: 10 }
    saveProgress(start)
    render(<Harness start={start} />)
    await tap(screen.getByRole('button', { name: '帽子' }))
    await tap(screen.getByRole('button', { name: /🐟 4 买下来/ }))
    expect(loadProgress().fish).toBe(6)
    expect(screen.getAllByText('🐟 6')[0]).toBeInTheDocument()
    expect(speak).toHaveBeenCalledWith('I like my hat!', 'en')
    expect(loadProgress().outfit).toEqual({ head: 'hat' })
    await tap(screen.getByRole('button', { name: '脱下来' }))
    expect(loadProgress().outfit).toEqual({})
  })
})
