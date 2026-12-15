import { describe, it, expect } from 'vitest'
import { ISLANDS, findItem, findLevel } from '@/data/lessons'
import {
  MATCH_PAIRS,
  QUIZ_COUNT,
  REPEAT_COUNT,
  buildReviewSteps,
  buildSteps,
  computeStars,
  isScored,
  pickOptions,
  shuffle
} from '../lessonLogic'

function seeded(seed = 1): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function stepsFor(levelId: string): ReturnType<typeof buildSteps> {
  const { island, level } = findLevel(levelId)!
  return buildSteps(island, level, seeded())
}

const kinds = (levelId: string): string[] => stepsFor(levelId).map((s) => s.kind)
const count = (levelId: string, kind: string): number =>
  kinds(levelId).filter((k) => k === kind).length

describe('shuffle', () => {
  it('keeps the same items', () => {
    expect(shuffle([1, 2, 3, 4], seeded()).sort()).toEqual([1, 2, 3, 4])
  })
})

describe('pickOptions', () => {
  it('has the answer and distractors of the same kind, no duplicates', () => {
    for (const island of ISLANDS) {
      for (const answer of [...island.words, ...island.phrases]) {
        const options = pickOptions(island, answer, 3, seeded(7))
        expect(options).toHaveLength(3)
        expect(options.some((o) => o.id === answer.id)).toBe(true)
        expect(new Set(options.map((o) => o.id)).size).toBe(3)
        expect(options.every((o) => o.kind === answer.kind)).toBe(true)
      }
    }
  })
})

describe('buildSteps', () => {
  it('word level: learn 5, pick 5, then read a few aloud', () => {
    expect(kinds('animals-1')[0]).toBe('intro')
    expect(count('animals-1', 'learn')).toBe(5)
    expect(count('animals-1', 'pick')).toBe(5)
    expect(count('animals-1', 'repeat')).toBe(REPEAT_COUNT)
    expect(count('animals-1', 'quiz')).toBe(0)
    expect(kinds('animals-1').at(-1)).toBe('result')
  })

  it('listen-and-tap comes as two runs of different mini-games', () => {
    const picks = stepsFor('animals-1').filter((s) => s.kind === 'pick')
    const modes = picks.map((s) => (s.kind === 'pick' ? s.mode : ''))
    expect(new Set(modes).size).toBe(2)
    expect(modes.slice(0, 3).every((m) => m === modes[0])).toBe(true)
    expect(modes.slice(3).every((m) => m === modes[3])).toBe(true)
    expect(picks.map((s) => s.kind === 'pick' && s.first)).toEqual([
      true,
      false,
      false,
      true,
      false
    ])
  })

  it('phrase level: learn and pick every phrase, then life-knowledge questions', () => {
    const { island } = findLevel('school-3')!
    expect(count('school-3', 'learn')).toBe(island.phrases.length)
    expect(count('school-3', 'pick')).toBe(island.phrases.length)
    expect(count('school-3', 'quiz')).toBe(QUIZ_COUNT)
    expect(count('school-3', 'repeat')).toBe(REPEAT_COUNT)
  })

  it('dialogue level: listen to each exchange, pick the answer, then role-play it', () => {
    const steps = stepsFor('food-talk')
    expect(count('food-talk', 'dialog')).toBe(3)
    expect(count('food-talk', 'reply')).toBe(3)
    expect(count('food-talk', 'repeat')).toBe(REPEAT_COUNT)
    for (const step of steps) {
      if (step.kind === 'reply') {
        expect(step.options).toHaveLength(3)
        expect(new Set(step.options.map((o) => o.id)).size).toBe(3)
        expect(step.options.some((o) => o.id === step.dialogue.reply.id)).toBe(true)
      }
      if (step.kind === 'repeat') expect(step.ask?.en).toBeTruthy()
    }
  })

  it('game level: memory pairs, no new cards to learn', () => {
    const steps = stepsFor('food-4')
    const match = steps.find((s) => s.kind === 'match')
    expect(match?.kind === 'match' && match.cards.length).toBe(MATCH_PAIRS * 2)
    if (match?.kind === 'match') {
      const perItem = new Map<string, number>()
      match.cards.forEach((c) => perItem.set(c.item.id, (perItem.get(c.item.id) ?? 0) + 1))
      expect([...perItem.values()].every((n) => n === 2)).toBe(true)
      expect(new Set(match.cards.map((c) => c.key)).size).toBe(match.cards.length)
    }
    expect(count('food-4', 'learn')).toBe(0)
    expect(count('food-4', 'pick')).toBe(5)
    expect(count('food-4', 'quiz')).toBe(QUIZ_COUNT)
  })

  it('every quiz step offers its answer', () => {
    for (const island of ISLANDS) {
      for (const level of island.levels) {
        for (const step of buildSteps(island, level, seeded(3))) {
          if (step.kind === 'quiz' || step.kind === 'pick') {
            expect(step.options.some((o) => o.id === step.item.id)).toBe(true)
          }
        }
      }
    }
  })

  it('only pick, quiz and repeat steps are scored', () => {
    const scored = stepsFor('animals-3').filter(isScored)
    expect(scored.every((s) => ['pick', 'quiz', 'reply', 'repeat'].includes(s.kind))).toBe(true)
    expect(scored.length).toBeGreaterThan(0)
  })
})

describe('letters and patterns', () => {
  it('a letter level teaches each letter, then plays two mini-games', () => {
    expect(count('alphabet-5', 'learn')).toBe(6)
    expect(count('alphabet-5', 'pick')).toBe(6)
  })

  it('a pattern level: example sentences, choose with the frame shown, then say it', () => {
    const steps = stepsFor('patterns-like')
    expect(count('patterns-like', 'learn')).toBe(4)
    expect(count('patterns-like', 'repeat')).toBe(REPEAT_COUNT)
    const picks = steps.filter((s) => s.kind === 'pick')
    expect(picks).toHaveLength(5)
    for (const p of picks) {
      if (p.kind !== 'pick') continue
      expect(p.frame?.en).toBe('I like ___.')
      expect(p.options.every((o) => o.id.startsWith('patterns.like'))).toBe(true)
    }
  })
})

describe('buildReviewSteps', () => {
  it('quizzes each word once, with choices from its own island', () => {
    const items = ['animals.cat', 'colors.red', 'food.p1'].map((id) => findItem(id)!)
    const steps = buildReviewSteps(items, seeded())
    expect(steps[0].kind).toBe('intro')
    expect(steps.at(-1)?.kind).toBe('result')
    const picks = steps.filter((s) => s.kind === 'pick')
    expect(picks).toHaveLength(3)
    for (const p of picks) {
      if (p.kind !== 'pick') continue
      const home = p.item.id.split('.')[0]
      expect(p.options).toHaveLength(3)
      expect(p.options.every((o) => o.id.startsWith(`${home}.`))).toBe(true)
      expect(p.options.every((o) => o.kind === p.item.kind)).toBe(true)
    }
  })
})

describe('computeStars', () => {
  it('3 stars for 90%+, 2 for 60%+, never fewer than 1', () => {
    expect(computeStars(10, 10)).toBe(3)
    expect(computeStars(9, 10)).toBe(3)
    expect(computeStars(6, 10)).toBe(2)
    expect(computeStars(0, 10)).toBe(1)
    expect(computeStars(0, 0)).toBe(1)
  })
})
