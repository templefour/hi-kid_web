import { describe, it, expect, beforeEach } from 'vitest'
import {
  type Progress,
  STORAGE_KEY,
  addDays,
  applyReviewResult,
  dueReviewIds,
  seedReview,
  completeReview,
  applyBuy,
  applyToggleWear,
  buyItem,
  toggleWear,
  applyBuyToy,
  applyToggleToy,
  buyToy,
  toggleToy,
  exportProgress,
  parseBackup,
  importProgress,
  BACKUP_FORMAT,
  getDefaultProgress,
  applyLevelResult,
  applyFeed,
  updateStreak,
  sanitizeProgress,
  loadProgress,
  saveProgress,
  completeLevel,
  feedKitten,
  localDate
} from '../progress'
import { FEED_XP } from '@/data/kitten'
import { TOYS } from '@/data/toyRoom'

describe('applyLevelResult', () => {
  it('first completion with 2 stars', () => {
    const p = applyLevelResult(getDefaultProgress(), 'animals-1', 2, '2026-12-11')
    expect(p.levelStars['animals-1']).toBe(2)
    expect(p.totalStars).toBe(2)
    expect(p.fish).toBe(2)
    expect(p.streak).toEqual({ count: 1, lastDate: '2026-12-11' })
  })

  it('replaying worse keeps best stars but still earns fish', () => {
    let p = applyLevelResult(getDefaultProgress(), 'animals-1', 2, '2026-12-11')
    p = applyLevelResult(p, 'animals-1', 1, '2026-12-11')
    expect(p.levelStars['animals-1']).toBe(2)
    expect(p.totalStars).toBe(2)
    expect(p.fish).toBe(3)
  })

  it('replaying better adds only the improvement to total stars', () => {
    let p = applyLevelResult(getDefaultProgress(), 'animals-1', 2, '2026-12-11')
    p = applyLevelResult(p, 'animals-1', 3, '2026-12-11')
    expect(p.levelStars['animals-1']).toBe(3)
    expect(p.totalStars).toBe(3)
  })
})

describe('updateStreak', () => {
  it('yesterday -> today increments', () => {
    expect(updateStreak({ count: 3, lastDate: '2026-12-10' }, '2026-12-11')).toEqual({
      count: 4,
      lastDate: '2026-12-11'
    })
  })

  it('handles month boundaries', () => {
    expect(updateStreak({ count: 1, lastDate: '2026-11-30' }, '2026-12-01').count).toBe(2)
  })

  it('a gap resets to 1', () => {
    expect(updateStreak({ count: 5, lastDate: '2026-12-09' }, '2026-12-11')).toEqual({
      count: 1,
      lastDate: '2026-12-11'
    })
  })

  it('same day is unchanged', () => {
    expect(updateStreak({ count: 2, lastDate: '2026-12-11' }, '2026-12-11').count).toBe(2)
  })
})

describe('applyFeed', () => {
  it('spends one fish and adds growth XP', () => {
    const p = { ...getDefaultProgress(), fish: 2 }
    const fed = applyFeed(p)
    expect(fed?.fish).toBe(1)
    expect(fed?.kitten.xp).toBe(FEED_XP)
  })

  it('returns null with no fish', () => {
    expect(applyFeed(getDefaultProgress())).toBeNull()
  })
})

describe('sanitizeProgress', () => {
  it('drops invalid star values and recomputes total', () => {
    const p = sanitizeProgress({
      levelStars: { a: 3, b: 7, c: 'x', d: 1 },
      totalStars: 999,
      fish: -4,
      streak: { count: 2, lastDate: 'bad' }
    })
    expect(p.levelStars).toEqual({ a: 3, d: 1 })
    expect(p.totalStars).toBe(4)
    expect(p.fish).toBe(0)
    expect(p.streak).toEqual({ count: 2, lastDate: null })
  })

  it('old saves without kitten or toy fields get safe defaults', () => {
    const p = sanitizeProgress({ levelStars: { 'animals-1': 2 }, fish: 4, owned: ['hat'] })
    expect(p.kitten).toEqual({ xp: 0 })
    expect(p.toys).toEqual({ owned: [], playing: null })
    expect(p.levelStars).toEqual({ 'animals-1': 2 })
  })

  it('keeps valid kitten XP and toys, drops unknown or unowned ones', () => {
    const p = sanitizeProgress({
      kitten: { xp: 35 },
      toys: { owned: ['ball', 'ball', 'spaceship', 7], playing: 'ball' }
    })
    expect(p.kitten).toEqual({ xp: 35 })
    expect(p.toys).toEqual({ owned: ['ball'], playing: 'ball' })
    const bad = sanitizeProgress({ toys: { owned: ['ball'], playing: 'robot' } })
    expect(bad.toys.playing).toBeNull()
    expect(sanitizeProgress({ kitten: { xp: -5 } }).kitten.xp).toBe(0)
  })
})

describe('localStorage persistence', () => {
  beforeEach(() => localStorage.clear())

  it('returns defaults when the saved data is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(loadProgress()).toEqual(getDefaultProgress())
  })

  it('returns defaults when nothing is saved', () => {
    expect(loadProgress()).toEqual(getDefaultProgress())
  })

  it('completeLevel saves stars and fish, feedKitten spends one fish', () => {
    const p = completeLevel('animals-1', 3)
    expect(p.levelStars['animals-1']).toBe(3)
    expect(loadProgress().fish).toBe(3)
    expect(feedKitten().fed).toBe(true)
    expect(loadProgress().fish).toBe(2)
  })

  it('feedKitten does nothing without fish', () => {
    expect(feedKitten().fed).toBe(false)
  })
})

describe('localDate', () => {
  it('formats as YYYY-MM-DD', () => {
    expect(localDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('wardrobe', () => {
  const rich = (): Progress => ({ ...getDefaultProgress(), fish: 20 })

  it('buying spends fish, keeps the item and puts it on', () => {
    const r = applyBuy(rich(), 'hat')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.progress.fish).toBe(16)
    expect(r.progress.owned).toEqual(['hat'])
    expect(r.progress.outfit).toEqual({ head: 'hat' })
  })

  it('cannot buy without enough fish, and says how many are missing', () => {
    expect(applyBuy({ ...getDefaultProgress(), fish: 7 }, 'crown')).toEqual({
      ok: false,
      missing: 3
    })
  })

  it('buying an owned item again costs nothing', () => {
    const first = applyBuy(rich(), 'hat')
    if (!first.ok) throw new Error('should buy')
    const again = applyBuy(first.progress, 'hat')
    expect(again.ok && again.progress.fish).toBe(16)
  })

  it('one item per slot: a new hat replaces the old one, other slots stay', () => {
    let p = rich()
    for (const id of ['hat', 'glasses', 'crown']) {
      const r = applyBuy(p, id)
      if (!r.ok) throw new Error(id)
      p = r.progress
    }
    expect(p.outfit).toEqual({ head: 'crown', face: 'glasses' })
  })

  it('toggling takes an item off and puts it back on; unowned items do nothing', () => {
    const r = applyBuy(rich(), 'scarf')
    if (!r.ok) throw new Error('should buy')
    const off = applyToggleWear(r.progress, 'scarf')
    expect(off.outfit).toEqual({})
    expect(applyToggleWear(off, 'scarf').outfit).toEqual({ neck: 'scarf' })
    expect(applyToggleWear(off, 'crown')).toBe(off)
  })

  it('sanitize drops unknown items and outfits that are not owned or in the wrong slot', () => {
    const p = sanitizeProgress({
      owned: ['hat', 'hat', 'spaceship', 7],
      outfit: { head: 'hat', face: 'glasses', neck: 'hat' }
    })
    expect(p.owned).toEqual(['hat'])
    expect(p.outfit).toEqual({ head: 'hat' })
  })

  it('buyItem and toggleWear save to localStorage', () => {
    localStorage.clear()
    completeLevel('animals-1', 3)
    completeLevel('animals-2', 3)
    expect(buyItem('bow').ok).toBe(true)
    expect(loadProgress().outfit).toEqual({ head: 'bow' })
    toggleWear('bow')
    expect(loadProgress().outfit).toEqual({})
    expect(loadProgress().fish).toBe(3)
  })
})

describe('daily review', () => {
  it('a finished word level schedules its words for tomorrow', () => {
    const p = applyLevelResult(getDefaultProgress(), 'animals-1', 3, '2026-12-14')
    expect(Object.keys(p.review)).toHaveLength(5)
    expect(p.review['animals.cat']).toEqual({ box: 1, due: '2026-12-15' })
    expect(dueReviewIds(p, '2026-12-14')).toEqual([])
    expect(dueReviewIds(p, '2026-12-15')).toHaveLength(5)
  })

  it('replaying a level does not reset what is already scheduled', () => {
    let p = applyLevelResult(getDefaultProgress(), 'animals-1', 3, '2026-12-14')
    p = { ...p, review: { ...p.review, 'animals.cat': { box: 4, due: '2026-12-30' } } }
    p = applyLevelResult(p, 'animals-1', 3, '2026-12-20')
    expect(p.review['animals.cat']).toEqual({ box: 4, due: '2026-12-30' })
  })

  it('remembered: next box, longer wait; forgotten: back to box 1, tomorrow', () => {
    const p = {
      ...getDefaultProgress(),
      review: {
        'animals.cat': { box: 2, due: '2026-12-14' },
        'animals.dog': { box: 4, due: '2026-12-14' }
      }
    }
    const next = applyReviewResult(
      p,
      { 'animals.cat': true, 'animals.dog': false },
      2,
      '2026-12-14'
    )
    expect(next.review['animals.cat']).toEqual({ box: 3, due: '2026-12-18' })
    expect(next.review['animals.dog']).toEqual({ box: 1, due: '2026-12-15' })
    expect(next.fish).toBe(2)
    expect(next.streak.lastDate).toBe('2026-12-14')
  })

  it('due items: most overdue first, then least known, at most the limit', () => {
    const p = {
      ...getDefaultProgress(),
      review: {
        'animals.cat': { box: 3, due: '2026-12-10' },
        'animals.dog': { box: 1, due: '2026-12-12' },
        'animals.pig': { box: 4, due: '2026-12-12' },
        'animals.cow': { box: 1, due: '2026-12-20' },
        'gone.word': { box: 1, due: '2026-12-01' }
      }
    }
    expect(dueReviewIds(p, '2026-12-14')).toEqual(['animals.cat', 'animals.dog', 'animals.pig'])
    expect(dueReviewIds(p, '2026-12-14', 2)).toEqual(['animals.cat', 'animals.dog'])
  })

  it('levels finished before the review existed are due right away', () => {
    const old = { ...getDefaultProgress(), levelStars: { 'animals-1': 3 as const } }
    const p = seedReview(old, '2026-12-14')
    expect(dueReviewIds(p, '2026-12-14')).toHaveLength(5)
    expect(seedReview(p, '2026-12-15')).toBe(p)
  })

  it('addDays crosses months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('sanitize keeps valid cards only', () => {
    const p = sanitizeProgress({
      review: {
        'animals.cat': { box: 2, due: '2026-12-14' },
        'animals.dog': { box: 0, due: '2026-12-14' },
        'animals.pig': { box: 9, due: '2026-12-14' },
        'animals.cow': { box: 2, due: 'soon' }
      }
    })
    expect(p.review).toEqual({ 'animals.cat': { box: 2, due: '2026-12-14' } })
  })

  it('completeReview saves the schedule and the fish', () => {
    localStorage.clear()
    completeLevel('animals-1', 1)
    const p = completeReview({ 'animals.cat': true }, 3)
    expect(p.fish).toBe(4)
    expect(loadProgress().review['animals.cat'].box).toBe(2)
  })
})

describe('toy room', () => {
  const rich = (): Progress => ({ ...getDefaultProgress(), fish: 20 })

  it('buying a toy spends fish, keeps it and starts playing with it', () => {
    const r = applyBuyToy(rich(), 'robot')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.progress.fish).toBe(15)
    expect(r.progress.toys).toEqual({ owned: ['robot'], playing: 'robot' })
  })

  it('cannot buy without enough fish, and says how many are missing', () => {
    expect(applyBuyToy({ ...getDefaultProgress(), fish: 2 }, 'robot')).toEqual({
      ok: false,
      missing: 3
    })
  })

  it('toggling puts a toy out or away; unowned toys do nothing', () => {
    const r = applyBuyToy(rich(), 'ball')
    if (!r.ok) throw new Error('should buy')
    const away = applyToggleToy(r.progress, 'ball')
    expect(away.toys.playing).toBeNull()
    expect(applyToggleToy(away, 'ball').toys.playing).toBe('ball')
    expect(applyToggleToy(away, 'robot')).toBe(away)
  })

  it('every toy has a unique id and a positive price', () => {
    expect(new Set(TOYS.map((t) => t.id)).size).toBe(TOYS.length)
    expect(new Set(TOYS.map((t) => t.zh)).size).toBe(TOYS.length)
    for (const toy of TOYS) expect(toy.price, toy.id).toBeGreaterThan(0)
  })

  it('buyToy and toggleToy save to localStorage', () => {
    localStorage.clear()
    saveProgress(rich())
    expect(buyToy('ball').ok).toBe(true)
    expect(loadProgress().toys).toEqual({ owned: ['ball'], playing: 'ball' })
    toggleToy('ball')
    expect(loadProgress().toys).toEqual({ owned: ['ball'], playing: null })
    expect(loadProgress().fish).toBe(17)
  })
})

describe('backup export / import', () => {
  const sample = (): Progress => ({
    ...applyLevelResult(getDefaultProgress(), 'animals-1', 3, '2026-12-14'),
    fish: 7,
    kitten: { xp: 40 },
    toys: { owned: ['ball', 'robot'], playing: 'robot' }
  })

  it('exports an envelope with format, version and full progress', () => {
    const parsed = JSON.parse(exportProgress(sample())) as {
      format: string
      version: number
      exportedAt: string
      progress: Progress
    }
    expect(parsed.format).toBe(BACKUP_FORMAT)
    expect(parsed.version).toBe(1)
    expect(typeof parsed.exportedAt).toBe('string')
    expect(parsed.progress.levelStars).toEqual({ 'animals-1': 3 })
    expect(parsed.progress.kitten).toEqual({ xp: 40 })
    expect(parsed.progress.toys).toEqual({ owned: ['ball', 'robot'], playing: 'robot' })
  })

  it('round-trips through parseBackup', () => {
    const r = parseBackup(exportProgress(sample()))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.progress.levelStars).toEqual({ 'animals-1': 3 })
    expect(r.progress.fish).toBe(7)
    expect(r.progress.kitten).toEqual({ xp: 40 })
    expect(r.progress.toys).toEqual({ owned: ['ball', 'robot'], playing: 'robot' })
    expect(r.progress.review['animals.cat']).toEqual({ box: 1, due: '2026-12-15' })
  })

  it('accepts a raw saved progress object and old backups without the new fields', () => {
    const r = parseBackup(
      JSON.stringify({ levelStars: { 'animals-1': 2 }, fish: 3, owned: ['hat'] })
    )
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.progress.levelStars).toEqual({ 'animals-1': 2 })
    expect(r.progress.fish).toBe(3)
    expect(r.progress.kitten).toEqual({ xp: 0 })
    expect(r.progress.toys).toEqual({ owned: [], playing: null })
  })

  it('rejects files that are not HiKid backups', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: '文件内容不是有效的 JSON' })
    expect(parseBackup('[]').ok).toBe(false)
    expect(parseBackup('{"hello":"world"}').ok).toBe(false)
    expect(parseBackup('{"progress":{"foo":1}}').ok).toBe(false)
  })

  it('importProgress replaces the saved progress', () => {
    localStorage.clear()
    completeLevel('animals-1', 1)
    const r = importProgress(exportProgress(sample()))
    expect(r.ok).toBe(true)
    expect(loadProgress().levelStars).toEqual({ 'animals-1': 3 })
    expect(loadProgress().fish).toBe(7)
    expect(loadProgress().kitten).toEqual({ xp: 40 })
    expect(loadProgress().toys).toEqual({ owned: ['ball', 'robot'], playing: 'robot' })
  })
})
