import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import BackupScreen from '../BackupScreen'
import { type Progress, exportProgress, getDefaultProgress, loadProgress } from '@/lib/progress'

vi.mock('@/lib/sounds', () => ({
  playCorrect: vi.fn(),
  playWrong: vi.fn()
}))

function Harness({
  start,
  onImported
}: {
  start: Progress
  onImported?: (p: Progress) => void
}): React.JSX.Element {
  const [progress, setProgress] = useState(start)
  return (
    <BackupScreen
      progress={progress}
      onChange={(p) => {
        setProgress(p)
        onImported?.(p)
      }}
      onBack={vi.fn()}
    />
  )
}

const pickFile = (text: string, name = 'backup.json'): void => {
  const input = screen.getByLabelText('选择备份文件') as HTMLInputElement
  const file = new File([text], name, { type: 'application/json' })
  fireEvent.change(input, { target: { files: [file] } })
}

describe('BackupScreen', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('shows a summary of the current progress', () => {
    const p: Progress = {
      ...getDefaultProgress(),
      totalStars: 5,
      levelStars: { 'animals-1': 2, 'animals-2': 3 },
      fish: 4,
      kitten: { xp: 30 },
      toys: { owned: ['ball'], playing: 'ball' }
    }
    render(<Harness start={p} />)
    expect(screen.getByText('⭐ 5 颗星星')).toBeInTheDocument()
    expect(screen.getByText('✅ 2 个关卡')).toBeInTheDocument()
    expect(screen.getByText('🐟 4 条小鱼干')).toBeInTheDocument()
    expect(screen.getByText('🐱 Lv.3 小机灵')).toBeInTheDocument()
    expect(screen.getByText('🧸 1/10 个玩具')).toBeInTheDocument()
  })

  it('exports a JSON backup file containing the current progress', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:hikid')
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true })
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const p: Progress = {
      ...getDefaultProgress(),
      totalStars: 3,
      levelStars: { 'animals-1': 3 },
      fish: 5,
      kitten: { xp: 20 },
      toys: { owned: ['kite'], playing: 'kite' }
    }
    render(<Harness start={p} />)
    fireEvent.click(screen.getByRole('button', { name: /导出学习记录/ }))
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    const blob = createObjectURL.mock.calls[0][0]
    expect(blob.type).toBe('application/json')
    expect(click).toHaveBeenCalled()
    const saved = JSON.parse(await blob.text()) as {
      format: string
      progress: { levelStars: Record<string, number>; kitten: { xp: number }; toys: unknown }
    }
    expect(saved.format).toBe('hikid-backup')
    expect(saved.progress.levelStars).toEqual({ 'animals-1': 3 })
    expect(saved.progress.kitten).toEqual({ xp: 20 })
    expect(saved.progress.toys).toEqual({ owned: ['kite'], playing: 'kite' })
    expect(screen.getByRole('status').textContent).toContain('已导出备份文件：hikid-backup-')
  })

  it('imports a valid backup after confirmation and saves it', async () => {
    const backup = exportProgress({
      ...getDefaultProgress(),
      levelStars: { 'animals-1': 3, 'colors-1': 2 },
      totalStars: 5,
      fish: 9,
      kitten: { xp: 60 },
      toys: { owned: ['robot'], playing: 'robot' },
      owned: ['hat'],
      outfit: { head: 'hat' }
    })
    const onImported = vi.fn()
    render(<Harness start={getDefaultProgress()} onImported={onImported} />)
    pickFile(backup)
    expect(await screen.findByText(/确定覆盖当前记录吗/)).toBeInTheDocument()
    // Nothing is written until the child/parent confirms.
    expect(loadProgress().fish).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: '确认导入' }))
    await waitFor(() => expect(loadProgress().fish).toBe(9))
    expect(loadProgress().levelStars).toEqual({ 'animals-1': 3, 'colors-1': 2 })
    expect(loadProgress().totalStars).toBe(5)
    expect(loadProgress().kitten).toEqual({ xp: 60 })
    expect(loadProgress().toys).toEqual({ owned: ['robot'], playing: 'robot' })
    expect(loadProgress().owned).toEqual(['hat'])
    expect(loadProgress().outfit).toEqual({ head: 'hat' })
    expect(onImported).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status').textContent).toContain('导入成功')
  })

  it('rejects a file that is not a HiKid backup', async () => {
    render(<Harness start={getDefaultProgress()} />)
    pickFile('not json')
    expect(await screen.findByText(/导入失败/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '确认导入' })).toBeNull()
  })

  it('cancel keeps the current progress untouched', async () => {
    const backup = exportProgress({
      ...getDefaultProgress(),
      levelStars: { 'animals-1': 3 },
      totalStars: 3,
      fish: 7
    })
    render(<Harness start={{ ...getDefaultProgress(), fish: 1 }} />)
    pickFile(backup)
    expect(await screen.findByText(/确定覆盖当前记录吗/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '取消' }))
    expect(screen.queryByRole('button', { name: '确认导入' })).toBeNull()
    expect(loadProgress().fish).toBe(0)
  })
})
