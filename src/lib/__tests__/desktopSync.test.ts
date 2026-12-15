import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  STORAGE_KEY,
  getDefaultProgress,
  loadProgress,
  saveProgress,
  syncWithDisk
} from '../progress'
import { desktopInvoke, isDesktopApp } from '../desktop'

vi.mock('../desktop', () => ({
  isDesktopApp: vi.fn(() => true),
  desktopInvoke: vi.fn()
}))

const invoke = vi.mocked(desktopInvoke)
const stored = (fish: number, savedAt: number): string =>
  JSON.stringify({ ...getDefaultProgress(), fish, savedAt })

describe('Mac app progress file', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    vi.mocked(isDesktopApp).mockReturnValue(true)
  })

  it('every save also writes the file, with the day for the backup', async () => {
    invoke.mockResolvedValue(undefined)
    saveProgress({ ...getDefaultProgress(), fish: 4 })
    await Promise.resolve()
    expect(invoke).toHaveBeenCalledWith(
      'save_progress',
      expect.objectContaining({ day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })
    )
    const [, args] = invoke.mock.calls[0]
    expect(JSON.parse((args as { data: string }).data).fish).toBe(4)
  })

  it('a newer file wins: it is shown and copied into the web storage', async () => {
    localStorage.setItem(STORAGE_KEY, stored(1, 1000))
    invoke.mockResolvedValueOnce(stored(9, 2000))
    const restored = await syncWithDisk()
    expect(restored?.fish).toBe(9)
    expect(loadProgress().fish).toBe(9)
  })

  it('the web storage wiped: progress comes back from the file', async () => {
    invoke.mockResolvedValueOnce(stored(7, 5000))
    expect((await syncWithDisk())?.fish).toBe(7)
  })

  it('newer web storage is written to the file, nothing changes on screen', async () => {
    localStorage.setItem(STORAGE_KEY, stored(5, 3000))
    invoke.mockResolvedValueOnce(stored(2, 1000)).mockResolvedValue(undefined)
    expect(await syncWithDisk()).toBeNull()
    expect(invoke).toHaveBeenLastCalledWith('save_progress', expect.anything())
  })

  it('first launch with nothing saved anywhere: nothing to do', async () => {
    invoke.mockResolvedValueOnce(null)
    expect(await syncWithDisk()).toBeNull()
    expect(invoke).toHaveBeenCalledTimes(1)
  })

  it('a broken file is ignored', async () => {
    localStorage.setItem(STORAGE_KEY, stored(3, 1000))
    invoke.mockResolvedValueOnce('{not json').mockResolvedValue(undefined)
    expect(await syncWithDisk()).toBeNull()
    expect(loadProgress().fish).toBe(3)
  })

  it('in a normal browser nothing is read or written', async () => {
    vi.mocked(isDesktopApp).mockReturnValue(false)
    saveProgress(getDefaultProgress())
    expect(await syncWithDisk()).toBeNull()
    expect(invoke).not.toHaveBeenCalled()
  })
})
