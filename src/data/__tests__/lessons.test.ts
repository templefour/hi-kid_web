import { describe, it, expect } from 'vitest'
import {
  ISLANDS,
  findItem,
  islandOfItem,
  levelReviewItemIds,
  reviewableItemIds,
  ALL_LEVEL_IDS,
  TOTAL_ITEMS,
  collectedItemIds,
  findLevel,
  followingLevelId,
  getItem,
  isLevelUnlocked,
  nextLevelId
} from '../lessons'

const REGULAR = ISLANDS.filter((i) => i.kind === 'regular')

describe('lesson content', () => {
  it('ids are unique across all islands', () => {
    const ids = ISLANDS.flatMap((i) =>
      [
        ...i.words,
        ...i.phrases,
        ...i.quizzes,
        ...i.dialogues.flatMap((d) => [d, d.ask, d.reply])
      ].map((x) => x.id)
    )
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(ALL_LEVEL_IDS).size).toBe(ALL_LEVEL_IDS.length)
  })

  it('every regular island has 10 words, at least 3 phrases and 3 quizzes, all filled in', () => {
    for (const island of REGULAR) {
      expect(island.words, island.id).toHaveLength(10)
      expect(island.phrases.length, island.id).toBeGreaterThanOrEqual(3)
      expect(island.quizzes.length, island.id).toBeGreaterThanOrEqual(3)
      for (const item of [...island.words, ...island.phrases]) {
        expect(item.en && item.zh && item.emoji, item.id).toBeTruthy()
      }
    }
  })

  it('picture choices can be told apart: emoji are unique within each set of choices', () => {
    for (const island of ISLANDS) {
      // Pattern levels only choose among their own sentences.
      const sets =
        island.kind === 'patterns'
          ? island.levels.map((l) => l.itemIds.map((id) => getItem(island, id)))
          : [island.words, island.phrases]
      for (const list of sets) {
        const emoji = list.map((x) => x.emoji)
        expect(new Set(emoji).size, island.id).toBe(emoji.length)
      }
    }
  })

  it('levels and quizzes only reference items on their own island', () => {
    for (const island of REGULAR) {
      expect(island.levels.map((l) => l.kind)).toEqual([
        'words',
        'words',
        'phrases',
        'talk',
        'game'
      ])
    }
    for (const island of ISLANDS) {
      for (const level of island.levels) {
        level.itemIds.forEach((id) => expect(getItem(island, id).id).toBe(id))
      }
      island.quizzes.forEach((q) => expect(getItem(island, q.answerId).id).toBe(q.answerId))
    }
  })

  it('every regular island has 3 dialogues whose answers can be told apart', () => {
    for (const island of REGULAR) {
      expect(island.dialogues, island.id).toHaveLength(3)
      const replies = island.dialogues.map((d) => d.reply)
      expect(new Set(replies.map((r) => r.emoji)).size, island.id).toBe(3)
      expect(new Set(replies.map((r) => r.en)).size, island.id).toBe(3)
      for (const d of island.dialogues) {
        expect(d.ask.en && d.ask.zh && d.reply.en && d.reply.zh, d.id).toBeTruthy()
      }
    }
  })

  it('the alphabet has all 26 letters, each with an example word', () => {
    const abc = ISLANDS.find((i) => i.kind === 'letters')!
    expect(abc.words.map((w) => w.en).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    for (const w of abc.words) {
      expect(w.example?.en.startsWith(`${w.en} is for `), w.id).toBe(true)
      expect(w.emoji).toBe(`${w.en}${w.en.toLowerCase()}`)
    }
    expect(abc.levels.flatMap((l) => (l.kind === 'words' ? l.itemIds : []))).toHaveLength(26)
  })

  it('sentence patterns: each level has a frame and 8 sentences that fit it', () => {
    const pat = ISLANDS.find((i) => i.kind === 'patterns')!
    expect(pat.levels.length).toBeGreaterThanOrEqual(6)
    for (const level of pat.levels) {
      expect(level.kind).toBe('pattern')
      expect(level.itemIds).toHaveLength(8)
      const start = level.frame!.en.split('___')[0]
      for (const id of level.itemIds) expect(getItem(pat, id).en.startsWith(start), id).toBe(true)
    }
  })

  it('finds an item and its island from the id', () => {
    expect(islandOfItem('numbers2.eleven')?.id).toBe('numbers2')
    expect(islandOfItem('numbers.one')?.id).toBe('numbers')
    expect(findItem('alphabet.a')?.example?.en).toBe('A is for apple.')
    expect(findItem('nope.nothing')).toBeUndefined()
  })

  it('findLevel finds a level and its island', () => {
    expect(findLevel('food-3')?.island.id).toBe('food')
    expect(findLevel('nope')).toBeNull()
  })
})

describe('unlocking', () => {
  it('the first level of every island is open at the start', () => {
    const firstLevels = ISLANDS.map((i) => i.levels[0].id)
    expect(firstLevels).toHaveLength(ISLANDS.length)
    expect(ALL_LEVEL_IDS.filter((id) => isLevelUnlocked(id, {}))).toEqual(firstLevels)
    expect(isLevelUnlocked('nope', {})).toBe(false)
    expect(nextLevelId({})).toBe('animals-1')
  })

  it('other levels on an island stay locked until the previous level has stars', () => {
    for (const island of ISLANDS) {
      for (let i = 1; i < island.levels.length; i++) {
        const level = island.levels[i]
        const prev = island.levels[i - 1]
        expect(isLevelUnlocked(level.id, {}), level.id).toBe(false)
        expect(isLevelUnlocked(level.id, { [prev.id]: 1 }), level.id).toBe(true)
      }
    }
  })

  it('finishing a level opens the next one on its island without unlocking deeper levels', () => {
    const stars = { 'animals-1': 2 }
    expect(isLevelUnlocked('animals-2', stars)).toBe(true)
    expect(isLevelUnlocked('animals-3', stars)).toBe(false)
    expect(isLevelUnlocked('alphabet-1', stars)).toBe(true)
    expect(isLevelUnlocked('alphabet-2', stars)).toBe(false)
    expect(isLevelUnlocked('colors-1', stars)).toBe(true)
    expect(isLevelUnlocked('colors-2', stars)).toBe(false)
    expect(nextLevelId(stars)).toBe('animals-2')
    expect(followingLevelId('animals-1', stars)).toBe('animals-2')
  })

  it('playing an island first level only opens the next level on that island', () => {
    const stars = { 'colors-1': 3 }
    expect(isLevelUnlocked('colors-2', stars)).toBe(true)
    expect(isLevelUnlocked('colors-3', stars)).toBe(false)
    expect(isLevelUnlocked('alphabet-2', stars)).toBe(false)
    expect(isLevelUnlocked('numbers-2', stars)).toBe(false)
    expect(followingLevelId('colors-1', stars)).toBe('colors-2')
  })

  it('a level already played stays open even if new levels come before it', () => {
    expect(isLevelUnlocked('colors-2', { 'colors-2': 2 })).toBe(true)
  })

  it('there is no following level after the last one', () => {
    const last = ALL_LEVEL_IDS[ALL_LEVEL_IDS.length - 1]
    expect(followingLevelId(last, { [last]: 3 })).toBeNull()
  })
})

describe('sticker book', () => {
  it('collects the items of finished word and phrase levels', () => {
    expect(collectedItemIds({}).size).toBe(0)
    const got = collectedItemIds({
      'animals-1': 1,
      'animals-3': 3,
      'animals-talk': 3,
      'animals-4': 3
    })
    expect(got.size).toBe(5 + 3)
    expect(got.has('animals.cat')).toBe(true)
    expect(got.has('animals.pig')).toBe(false)
  })

  it('counts everything there is to collect', () => {
    expect(TOTAL_ITEMS).toBe(ISLANDS.reduce((n, i) => n + i.words.length + i.phrases.length, 0))
  })
})

describe('review items', () => {
  it('word and phrase levels add their items; talk, game and pattern levels do not', () => {
    expect(levelReviewItemIds('animals-1')).toHaveLength(5)
    expect(levelReviewItemIds('animals-3').length).toBeGreaterThan(0)
    expect(levelReviewItemIds('animals-talk')).toEqual([])
    expect(levelReviewItemIds('animals-4')).toEqual([])
    expect(levelReviewItemIds('patterns-like')).toEqual([])
  })

  it('reviewable items leave out sentence patterns', () => {
    expect(reviewableItemIds({ 'animals-1': 3, 'patterns-like': 3 })).toHaveLength(5)
  })
})
