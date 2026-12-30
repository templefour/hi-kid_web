// Kitten growth: feeding fish earns XP, and each new level unlocks another
// way to play with the kitten. Every spoken line is an existing qwen-a clip,
// so the kitten keeps the same voice everywhere in the app.
import type { SpeechLang } from '../lib/clipKey'

/** XP earned by feeding the kitten one fish. */
export const FEED_XP = 10

export interface KittenLevel {
  level: number
  title: string
  /** Total XP needed to reach this level. */
  xp: number
}

export const KITTEN_LEVELS: KittenLevel[] = [
  { level: 1, title: '小奶猫', xp: 0 },
  { level: 2, title: '小玩伴', xp: 10 },
  { level: 3, title: '小机灵', xp: 30 },
  { level: 4, title: '小明星', xp: 60 },
  { level: 5, title: '猫猫大王', xp: 100 }
]

export type InteractionId = 'pet' | 'highfive' | 'hug' | 'clap' | 'jump'

export interface SpokenLine {
  text: string
  lang: SpeechLang
}

export interface KittenInteraction {
  id: InteractionId
  name: string
  emoji: string
  /** Kitten level that unlocks this interaction. */
  level: number
  /** What the kitten says; each line must have a pre-recorded clip. */
  lines: SpokenLine[]
  /** Bubble text shown while the interaction plays. */
  bubble: string
}

export const INTERACTIONS: KittenInteraction[] = [
  {
    id: 'pet',
    name: '摸摸头',
    emoji: '✋',
    level: 1,
    lines: [{ text: '我好开心！', lang: 'zh' }],
    bubble: '摸摸头～我好开心！'
  },
  {
    id: 'highfive',
    name: '击个掌',
    emoji: '🙌',
    level: 2,
    lines: [{ text: '好耶！', lang: 'zh' }],
    bubble: '击个掌！好耶！'
  },
  {
    id: 'hug',
    name: '抱一抱',
    emoji: '🤗',
    level: 3,
    lines: [
      { text: 'I love you.', lang: 'en' },
      { text: '我爱你。', lang: 'zh' }
    ],
    bubble: '抱一抱～ I love you.'
  },
  {
    id: 'clap',
    name: '拍拍手',
    emoji: '👏',
    level: 4,
    lines: [
      { text: 'Clap your hands.', lang: 'en' },
      { text: '拍拍手。', lang: 'zh' }
    ],
    bubble: '拍拍手！Clap your hands.'
  },
  {
    id: 'jump',
    name: '跳一跳',
    emoji: '🦘',
    level: 5,
    lines: [
      { text: 'Jump high!', lang: 'en' },
      { text: '跳得高高的！', lang: 'zh' }
    ],
    bubble: '一起跳！Jump high!'
  }
]

export function levelForXp(xp: number): KittenLevel {
  let current = KITTEN_LEVELS[0]
  for (const lv of KITTEN_LEVELS) if (xp >= lv.xp) current = lv
  return current
}

export interface KittenStatus {
  level: number
  title: string
  xp: number
  /** XP needed for the next level, or null at the top level. */
  nextXp: number | null
  /** 0–1 progress towards the next level. */
  ratio: number
  /** XP still needed for the next level (0 at the top level). */
  toNext: number
  /** Interactions unlocked at this level. */
  unlocked: KittenInteraction[]
  /** Interactions unlocked by later levels. */
  locked: KittenInteraction[]
}

export function kittenStatus(xp: number): KittenStatus {
  const current = levelForXp(xp)
  const next = KITTEN_LEVELS.find((lv) => lv.xp > current.xp) ?? null
  const span = next ? next.xp - current.xp : 0
  return {
    level: current.level,
    title: current.title,
    xp,
    nextXp: next ? next.xp : null,
    ratio: next ? Math.min(1, Math.max(0, (xp - current.xp) / span)) : 1,
    toNext: next ? Math.max(0, next.xp - xp) : 0,
    unlocked: INTERACTIONS.filter((i) => i.level <= current.level),
    locked: INTERACTIONS.filter((i) => i.level > current.level)
  }
}

/** Interactions that become available when reaching `level`. */
export function interactionsUnlockedAt(level: number): KittenInteraction[] {
  return INTERACTIONS.filter((i) => i.level === level)
}

export function findInteraction(id: InteractionId): KittenInteraction | undefined {
  return INTERACTIONS.find((i) => i.id === id)
}
