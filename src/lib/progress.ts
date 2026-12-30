// Learning progress for the island map: stars per level, fish treats, daily streak,
// and the kitten's wardrobe. Kept in the browser's localStorage: no account,
// nothing leaves the device. In the Mac app every save is also written to a file
// (see syncWithDisk), so progress survives even if the web storage is cleared.

import { type Outfit, type Slot, WARDROBE, findWardrobeItem, wearItem } from '@/data/wardrobe'
import { findItem, levelReviewItemIds, reviewableItemIds } from '@/data/lessons'
import { FEED_XP } from '@/data/kitten'
import { TOYS, findToy } from '@/data/toyRoom'
import { desktopInvoke, isDesktopApp } from './desktop'

export type StarCount = 1 | 2 | 3

export interface Progress {
  version: number
  levelStars: Record<string, StarCount>
  totalStars: number
  fish: number
  streak: { count: number; lastDate: string | null }
  /** Wardrobe items bought with fish, and what the kitten has on. */
  owned: string[]
  outfit: Outfit
  /** Kitten growth: feeding fish adds XP, and levels unlock interactions. */
  kitten: { xp: number }
  /** Toy room: bought toys and the one the kitten is playing with (or null). */
  toys: { owned: string[]; playing: string | null }
  /**
   * Daily review schedule per learned word or phrase (spaced repetition):
   * `box` grows each time it is remembered, and `due` moves further away.
   */
  review: Record<string, ReviewCard>
  /** When this was last saved (ms since 1970); picks the newer of two copies. */
  savedAt: number
}

export interface ReviewCard {
  box: number
  due: string
}

/** Days until the next review, by box. Box 1 is "just learned or just forgotten". */
export const REVIEW_INTERVALS = [0, 1, 2, 4, 7, 15, 30]
const MAX_BOX = REVIEW_INTERVALS.length - 1

export const STORAGE_KEY = 'hikid-progress'

export function getDefaultProgress(): Progress {
  return {
    version: 1,
    levelStars: {},
    totalStars: 0,
    fish: 0,
    streak: { count: 0, lastDate: null },
    owned: [],
    outfit: {},
    kitten: { xp: 0 },
    toys: { owned: [], playing: null },
    review: {},
    savedAt: 0
  }
}

function isStarCount(v: unknown): v is StarCount {
  return v === 1 || v === 2 || v === 3
}

function nonNegInt(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function sanitizeProgress(raw: unknown): Progress {
  const p = getDefaultProgress()
  if (typeof raw !== 'object' || raw === null) return p
  const r = raw as Record<string, unknown>
  if (typeof r.levelStars === 'object' && r.levelStars !== null) {
    for (const [k, v] of Object.entries(r.levelStars as Record<string, unknown>)) {
      if (isStarCount(v)) p.levelStars[k] = v
    }
  }
  p.totalStars = Object.values(p.levelStars).reduce<number>((a, b) => a + b, 0)
  p.fish = nonNegInt(r.fish)
  p.savedAt = nonNegInt(r.savedAt)
  const s = r.streak as Record<string, unknown> | undefined
  if (s && typeof s === 'object') {
    p.streak.count = nonNegInt(s.count)
    p.streak.lastDate =
      typeof s.lastDate === 'string' && DATE_RE.test(s.lastDate) ? s.lastDate : null
  }
  if (typeof r.review === 'object' && r.review !== null) {
    for (const [id, card] of Object.entries(r.review as Record<string, unknown>)) {
      const c = card as Record<string, unknown> | null
      if (!c || typeof c !== 'object') continue
      const box = nonNegInt(c.box)
      if (box < 1 || box > MAX_BOX || typeof c.due !== 'string' || !DATE_RE.test(c.due)) continue
      p.review[id] = { box, due: c.due }
    }
  }
  if (Array.isArray(r.owned)) {
    const known = new Set(WARDROBE.map((w) => w.id))
    p.owned = [
      ...new Set(r.owned.filter((id): id is string => typeof id === 'string' && known.has(id)))
    ]
  }
  if (typeof r.outfit === 'object' && r.outfit !== null) {
    for (const [slot, id] of Object.entries(r.outfit as Record<string, unknown>)) {
      const item = typeof id === 'string' ? findWardrobeItem(id) : undefined
      if (item && item.slot === slot && p.owned.includes(item.id)) p.outfit[slot as Slot] = item.id
    }
  }
  const kitten = r.kitten as Record<string, unknown> | undefined
  if (kitten && typeof kitten === 'object') p.kitten.xp = nonNegInt(kitten.xp)
  const toys = r.toys as Record<string, unknown> | undefined
  if (toys && typeof toys === 'object') {
    if (Array.isArray(toys.owned)) {
      const known = new Set(TOYS.map((t) => t.id))
      p.toys.owned = [
        ...new Set(toys.owned.filter((id): id is string => typeof id === 'string' && known.has(id)))
      ]
    }
    if (typeof toys.playing === 'string' && p.toys.owned.includes(toys.playing)) {
      p.toys.playing = toys.playing
    }
  }
  return p
}

/** Local calendar date as YYYY-MM-DD. */
export function localDate(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** YYYY-MM-DD plus a number of days. */
export function addDays(date: string, days: number): string {
  const d = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)))
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function dayDiff(from: string, to: string): number {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10))
  return Math.round((b - a) / 86_400_000)
}

export function updateStreak(streak: Progress['streak'], today: string): Progress['streak'] {
  if (!streak.lastDate) return { count: 1, lastDate: today }
  const diff = dayDiff(streak.lastDate, today)
  if (diff <= 0) return { ...streak, count: Math.max(streak.count, 1) }
  if (diff === 1) return { count: streak.count + 1, lastDate: today }
  return { count: 1, lastDate: today }
}

/** Pure: apply a finished level. Keeps the best star count per level. */
export function applyLevelResult(
  progress: Progress,
  levelId: string,
  stars: StarCount,
  today: string
): Progress {
  const prev = progress.levelStars[levelId] ?? 0
  const best = Math.max(prev, stars) as StarCount
  // What was just learned comes back for review tomorrow.
  const review = { ...progress.review }
  for (const id of levelReviewItemIds(levelId)) {
    if (!review[id]) review[id] = { box: 1, due: addDays(today, 1) }
  }
  return {
    ...progress,
    levelStars: { ...progress.levelStars, [levelId]: best },
    totalStars: progress.totalStars + (best - prev),
    fish: progress.fish + stars,
    streak: updateStreak(progress.streak, today),
    review
  }
}

/**
 * Pure: make sure everything learned is in the review schedule. Words from
 * levels finished before the review existed are due right away.
 */
export function seedReview(progress: Progress, today: string): Progress {
  const missing = reviewableItemIds(progress.levelStars).filter((id) => !progress.review[id])
  if (missing.length === 0) return progress
  const review = { ...progress.review }
  for (const id of missing) review[id] = { box: 1, due: today }
  return { ...progress, review }
}

/** Items due for review today, the most overdue and least known first. */
export function dueReviewIds(progress: Progress, today: string, limit = 8): string[] {
  return Object.entries(progress.review)
    .filter(([id, card]) => card.due <= today && findItem(id))
    .sort(([, a], [, b]) => (a.due === b.due ? a.box - b.box : a.due < b.due ? -1 : 1))
    .slice(0, limit)
    .map(([id]) => id)
}

/**
 * Pure: record a finished review. Remembered on the first try: wait longer
 * next time. Missed: start over and see it again tomorrow. Earns fish like a level.
 */
export function applyReviewResult(
  progress: Progress,
  outcomes: Record<string, boolean>,
  stars: StarCount,
  today: string
): Progress {
  const review = { ...progress.review }
  for (const [id, remembered] of Object.entries(outcomes)) {
    const box = remembered ? Math.min((review[id]?.box ?? 1) + 1, MAX_BOX) : 1
    review[id] = { box, due: addDays(today, REVIEW_INTERVALS[box]) }
  }
  return {
    ...progress,
    review,
    fish: progress.fish + stars,
    streak: updateStreak(progress.streak, today)
  }
}

/** Pure: spend one fish to feed the kitten. Returns null if there is none. */
export function applyFeed(progress: Progress): Progress | null {
  if (progress.fish < 1) return null
  return {
    ...progress,
    fish: progress.fish - 1,
    kitten: { ...progress.kitten, xp: progress.kitten.xp + FEED_XP }
  }
}

export type BuyResult = { ok: true; progress: Progress } | { ok: false; missing: number }

/** Pure: buy an item with fish and put it on right away. */
export function applyBuy(progress: Progress, id: string): BuyResult {
  const item = findWardrobeItem(id)
  if (!item) return { ok: false, missing: 0 }
  if (progress.owned.includes(id)) {
    return { ok: true, progress: { ...progress, outfit: wearItem(progress.outfit, id) } }
  }
  if (progress.fish < item.price) return { ok: false, missing: item.price - progress.fish }
  return {
    ok: true,
    progress: {
      ...progress,
      fish: progress.fish - item.price,
      owned: [...progress.owned, id],
      outfit: wearItem(progress.outfit, id)
    }
  }
}

/** Pure: put an owned item on, or take it off if it is already on. */
export function applyToggleWear(progress: Progress, id: string): Progress {
  const item = findWardrobeItem(id)
  if (!item || !progress.owned.includes(id)) return progress
  if (progress.outfit[item.slot] === id) {
    const outfit = { ...progress.outfit }
    delete outfit[item.slot]
    return { ...progress, outfit }
  }
  return { ...progress, outfit: wearItem(progress.outfit, id) }
}

export function buyItem(id: string): BuyResult {
  const result = applyBuy(loadProgress(), id)
  if (result.ok) saveProgress(result.progress)
  return result
}

export function toggleWear(id: string): Progress {
  const next = applyToggleWear(loadProgress(), id)
  saveProgress(next)
  return next
}

/** Pure: buy a toy with fish and start playing with it right away. */
export function applyBuyToy(progress: Progress, id: string): BuyResult {
  const toy = findToy(id)
  if (!toy) return { ok: false, missing: 0 }
  if (progress.toys.owned.includes(id)) {
    return { ok: true, progress: { ...progress, toys: { ...progress.toys, playing: id } } }
  }
  if (progress.fish < toy.price) return { ok: false, missing: toy.price - progress.fish }
  return {
    ok: true,
    progress: {
      ...progress,
      fish: progress.fish - toy.price,
      toys: { owned: [...progress.toys.owned, id], playing: id }
    }
  }
}

/** Pure: start playing with an owned toy, or put it away if it is already out. */
export function applyToggleToy(progress: Progress, id: string): Progress {
  const toy = findToy(id)
  if (!toy || !progress.toys.owned.includes(id)) return progress
  return {
    ...progress,
    toys: { ...progress.toys, playing: progress.toys.playing === id ? null : id }
  }
}

export function buyToy(id: string): BuyResult {
  const result = applyBuyToy(loadProgress(), id)
  if (result.ok) saveProgress(result.progress)
  return result
}

export function toggleToy(id: string): Progress {
  const next = applyToggleToy(loadProgress(), id)
  saveProgress(next)
  return next
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return seedReview(sanitizeProgress(JSON.parse(raw)), localDate())
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn('[Progress] Failed to load progress, using defaults:', message)
  }
  return getDefaultProgress()
}

export function saveProgress(progress: Progress): void {
  const json = JSON.stringify({ ...progress, savedAt: Date.now() })
  try {
    localStorage.setItem(STORAGE_KEY, json)
  } catch (err) {
    // Private browsing or a full disk: the lesson still works, it just is not saved.
    const message = err instanceof Error ? err.message : String(err)
    console.warn('[Progress] Failed to save progress:', message)
  }
  if (isDesktopApp()) void writeToDisk(json)
}

/** Mac app: write the progress file (plus a daily backup). Never throws. */
async function writeToDisk(json: string): Promise<void> {
  try {
    await desktopInvoke('save_progress', { data: json, day: localDate() })
  } catch (err) {
    console.warn('[Progress] Failed to write progress file:', err)
  }
}

/**
 * Mac app, at start-up: compare the progress file with the web storage and keep
 * the newer one in both places. Returns the progress to show if the file won,
 * otherwise null (nothing to change).
 */
export async function syncWithDisk(): Promise<Progress | null> {
  if (!isDesktopApp()) return null
  let raw: string | null = null
  try {
    raw = await desktopInvoke<string | null>('load_progress')
  } catch (err) {
    console.warn('[Progress] Failed to read progress file:', err)
    return null
  }
  const local = loadProgress()
  let disk: Progress | null = null
  if (raw) {
    try {
      disk = sanitizeProgress(JSON.parse(raw))
    } catch {
      disk = null
    }
  }
  if (disk && disk.savedAt > local.savedAt) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(disk))
    } catch {
      // still show it
    }
    return seedReview(disk, localDate())
  }
  if (local.savedAt > (disk?.savedAt ?? 0)) await writeToDisk(JSON.stringify(local))
  return null
}

export function completeLevel(levelId: string, stars: number): Progress {
  const s = (isStarCount(stars) ? stars : 1) as StarCount
  const next = applyLevelResult(loadProgress(), levelId, s, localDate())
  saveProgress(next)
  return next
}

export function completeReview(outcomes: Record<string, boolean>, stars: number): Progress {
  const s = (isStarCount(stars) ? stars : 1) as StarCount
  const next = applyReviewResult(loadProgress(), outcomes, s, localDate())
  saveProgress(next)
  return next
}

export function feedKitten(): { fed: boolean; progress: Progress } {
  const current = loadProgress()
  const next = applyFeed(current)
  if (!next) return { fed: false, progress: current }
  saveProgress(next)
  return { fed: true, progress: next }
}

// ---------- Backup: export / import learning records ----------

export const BACKUP_FORMAT = 'hikid-backup'
export const BACKUP_VERSION = 1

export interface ProgressBackup {
  format: typeof BACKUP_FORMAT
  version: number
  exportedAt: string
  progress: Progress
}

/** Pure: serialize progress as a pretty-printed backup file. */
export function exportProgress(progress: Progress): string {
  const backup: ProgressBackup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress: { ...progress, savedAt: Date.now() }
  }
  return JSON.stringify(backup, null, 2)
}

export type ImportResult = { ok: true; progress: Progress } | { ok: false; error: string }

/**
 * Pure: read a backup file (or a raw saved progress object) and validate it.
 * Unknown or bad fields are dropped by sanitizeProgress, so old backups and
 * backups from newer versions both import safely.
 */
export function parseBackup(text: string): ImportResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: '文件内容不是有效的 JSON' }
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: '文件里没有学习记录' }
  }
  const obj = raw as Record<string, unknown>
  const inner = obj.progress
  const source =
    typeof inner === 'object' && inner !== null && !Array.isArray(inner)
      ? (inner as Record<string, unknown>)
      : obj
  if (typeof source.levelStars !== 'object' || source.levelStars === null) {
    return { ok: false, error: '这不是 HiKid 的学习记录备份' }
  }
  return { ok: true, progress: sanitizeProgress(source) }
}

/** Validate a backup, replace the saved progress with it and return the result. */
export function importProgress(text: string): ImportResult {
  const parsed = parseBackup(text)
  if (!parsed.ok) return parsed
  const next = { ...seedReview(parsed.progress, localDate()), savedAt: Date.now() }
  saveProgress(next)
  return { ok: true, progress: next }
}
