// Things the kitten can wear, bought with fish treats earned in lessons.
// Names are English words the child meets on the islands (hat, glasses, scarf…),
// so dressing the kitten up is one more chance to hear and use them.

export type Slot = 'head' | 'face' | 'neck' | 'body' | 'back'

export interface WardrobeItem {
  id: string
  en: string
  zh: string
  emoji: string
  slot: Slot
  /** Fish treats. A level gives 1–3, so most items take two or three levels. */
  price: number
}

export const SLOT_NAMES: Record<Slot, string> = {
  head: '头上',
  face: '脸上',
  neck: '脖子',
  body: '衣服',
  back: '背上'
}

export const WARDROBE: WardrobeItem[] = [
  { id: 'bow', en: 'bow', zh: '蝴蝶结', emoji: '🎀', slot: 'head', price: 3 },
  { id: 'flower', en: 'flower', zh: '小花', emoji: '🌸', slot: 'head', price: 3 },
  { id: 'bell', en: 'bell', zh: '小铃铛', emoji: '🔔', slot: 'neck', price: 3 },
  { id: 'hat', en: 'hat', zh: '帽子', emoji: '🧢', slot: 'head', price: 4 },
  { id: 'tie', en: 'tie', zh: '领带', emoji: '👔', slot: 'neck', price: 4 },
  { id: 'glasses', en: 'glasses', zh: '眼镜', emoji: '👓', slot: 'face', price: 5 },
  { id: 'scarf', en: 'scarf', zh: '围巾', emoji: '🧣', slot: 'neck', price: 5 },
  { id: 'tshirt', en: 'T-shirt', zh: 'T恤', emoji: '👕', slot: 'body', price: 6 },
  { id: 'party-hat', en: 'party hat', zh: '派对帽', emoji: '🥳', slot: 'head', price: 6 },
  { id: 'sunglasses', en: 'sunglasses', zh: '墨镜', emoji: '🕶️', slot: 'face', price: 7 },
  { id: 'dress', en: 'dress', zh: '裙子', emoji: '👗', slot: 'body', price: 8 },
  { id: 'cape', en: 'cape', zh: '超人披风', emoji: '🦸', slot: 'back', price: 9 },
  { id: 'crown', en: 'crown', zh: '皇冠', emoji: '👑', slot: 'head', price: 10 }
]

/** What the kitten has on: at most one item per slot. */
export type Outfit = Partial<Record<Slot, string>>

export function findWardrobeItem(id: string): WardrobeItem | undefined {
  return WARDROBE.find((w) => w.id === id)
}

/** Put an item on, replacing whatever was in its slot. */
export function wearItem(outfit: Outfit, id: string): Outfit {
  const item = findWardrobeItem(id)
  return item ? { ...outfit, [item.slot]: id } : outfit
}

export function isWearing(outfit: Outfit, id: string): boolean {
  const item = findWardrobeItem(id)
  return !!item && outfit[item.slot] === id
}

/** The kitten shows off what it just got. */
export function likeLine(item: WardrobeItem): string {
  return `I like my ${item.en}!`
}

/** True when the child can afford something they do not have yet. */
export function canBuySomething(fish: number, owned: string[]): boolean {
  return WARDROBE.some((w) => !owned.includes(w.id) && w.price <= fish)
}
