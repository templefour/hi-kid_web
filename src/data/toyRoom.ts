// Toys the kitten can play with, bought with fish treats earned in lessons.
// Names are English words the child meets on the Toys island (ball, kite,
// robot…), and the kitten's play lines are recorded clips from the lessons.
import type { SpokenLine } from './kitten'

/**
 * How the kitten moves while playing with a toy. Each value matches a CSS
 * animation block in Kitten.module.css (`.act-<motion>`).
 */
export type ToyMotion =
  | 'kick'
  | 'hug'
  | 'fly'
  | 'float'
  | 'dance'
  | 'cuddle'
  | 'tilt'
  | 'stack'
  | 'drum'
  | 'yoyo'

export interface ToyItem {
  id: string
  en: string
  zh: string
  /** Old, widely supported emoji only: tablets without newer emoji fonts still show it. */
  emoji: string
  /** Fish treats. A level gives 1–3, so most toys take two or three levels. */
  price: number
  /** The kitten's own little animation for this toy. */
  motion: ToyMotion
  /** What the kitten says while playing; every line must have a recorded clip. */
  play?: SpokenLine[]
}

export const TOYS: ToyItem[] = [
  {
    id: 'ball',
    en: 'ball',
    zh: '球',
    emoji: '⚽',
    price: 3,
    motion: 'kick',
    play: [
      { text: 'Catch the ball!', lang: 'en' },
      { text: '接住球！', lang: 'zh' }
    ]
  },
  { id: 'doll', en: 'doll', zh: '娃娃', emoji: '🎎', price: 4, motion: 'hug' },
  {
    id: 'kite',
    en: 'kite',
    zh: '风筝',
    emoji: '🪁',
    price: 4,
    motion: 'fly',
    play: [
      { text: 'I have a kite.', lang: 'en' },
      { text: '我有一个风筝。', lang: 'zh' }
    ]
  },
  {
    id: 'balloon',
    en: 'balloon',
    zh: '气球',
    emoji: '🎈',
    price: 4,
    motion: 'float',
    play: [
      { text: 'I have a balloon.', lang: 'en' },
      { text: '我有一个气球。', lang: 'zh' }
    ]
  },
  {
    id: 'robot',
    en: 'robot',
    zh: '机器人',
    emoji: '🤖',
    price: 5,
    motion: 'dance',
    play: [
      { text: 'I have a robot.', lang: 'en' },
      { text: '我有一个机器人。', lang: 'zh' }
    ]
  },
  { id: 'teddy-bear', en: 'teddy bear', zh: '小熊', emoji: '🧸', price: 5, motion: 'cuddle' },
  { id: 'puzzle', en: 'puzzle', zh: '拼图', emoji: '🧩', price: 6, motion: 'tilt' },
  { id: 'blocks', en: 'blocks', zh: '积木', emoji: '🧱', price: 6, motion: 'stack' },
  { id: 'drum', en: 'drum', zh: '鼓', emoji: '🥁', price: 7, motion: 'drum' },
  { id: 'yo-yo', en: 'yo-yo', zh: '溜溜球', emoji: '🪀', price: 8, motion: 'yoyo' }
]

export function findToy(id: string): ToyItem | undefined {
  return TOYS.find((t) => t.id === id)
}

/** Lines the kitten says while playing with `toy`. */
export function toyPlayLines(toy: ToyItem): SpokenLine[] {
  return toy.play ?? [{ text: "Let's play!", lang: 'en' }]
}

/** True when the child can afford a toy they do not have yet. */
export function canBuyToy(fish: number, owned: string[]): boolean {
  return TOYS.some((t) => !owned.includes(t.id) && t.price <= fish)
}
