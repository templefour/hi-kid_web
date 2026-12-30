import {
  type Dialogue,
  type Island,
  type Item,
  type Level,
  type Quiz,
  ROUND_SIZE,
  getItem,
  islandOfItem
} from '@/data/lessons'

export interface MatchCard {
  key: string
  item: Item
}

/** How a listen-and-tap question is played. */
export type PickMode = 'cards' | 'balloon' | 'mole' | 'feed'
export const PICK_MODES: PickMode[] = ['cards', 'balloon', 'mole', 'feed']

export type Step =
  | { kind: 'intro' }
  | { kind: 'learn'; item: Item; index: number; total: number }
  // `first` marks the start of a run of questions played the same way.
  | {
      kind: 'pick'
      item: Item
      options: Item[]
      mode: PickMode
      first: boolean
      /** Sentence patterns: the sentence with a gap, filled in once answered. */
      frame?: { en: string; zh: string }
      index: number
      total: number
    }
  | { kind: 'quiz'; quiz: Quiz; item: Item; options: Item[]; index: number; total: number }
  | { kind: 'match'; cards: MatchCard[] }
  // Listen to a whole exchange: question, then answer.
  | { kind: 'dialog'; dialogue: Dialogue; index: number; total: number }
  // The kitten asks; the child picks the right answer.
  | {
      kind: 'reply'
      dialogue: Dialogue
      item: Item
      options: Item[]
      index: number
      total: number
    }
  // `ask` is set in dialogue levels: the kitten asks first, the child answers aloud.
  | { kind: 'repeat'; item: Item; ask?: Item; index: number; total: number }
  | { kind: 'result' }

export type Rng = () => number

/** Read-aloud turns per level: recording takes a while, so keep it short. */
export const REPEAT_COUNT = 3
/** Life-knowledge questions per level. */
export const QUIZ_COUNT = 3
/** Pairs in the memory game. */
export const MATCH_PAIRS = 4

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * The answer plus up to `count - 1` distractors, shuffled. Distractors come from
 * `pool`, or by default from the island's words (or phrases, for a phrase).
 */
export function pickOptions(
  island: Island,
  answer: Item,
  count = 3,
  rng: Rng = Math.random,
  pool: Item[] = answer.kind === 'phrase' ? island.phrases : island.words
): Item[] {
  const others = shuffle(
    pool.filter((x) => x.id !== answer.id),
    rng
  ).slice(0, count - 1)
  return shuffle([answer, ...others], rng)
}

/**
 * Listen-and-tap questions. They are split into two runs, each played as a
 * different mini-game, so a level never feels like the same screen five times.
 */
function pickSteps(
  island: Island | null,
  items: Item[],
  rng: Rng,
  extra: { pool?: Item[]; frame?: { en: string; zh: string } } = {}
): Step[] {
  const [modeA, modeB] = shuffle(PICK_MODES, rng)
  const split = items.length >= 4 ? Math.ceil(items.length / 2) : items.length
  return shuffle(items, rng).map((item, index) => {
    // In a review the items come from different islands.
    const home = island ?? islandOfItem(item.id)
    const options = home ? pickOptions(home, item, 3, rng, extra.pool) : [item]
    return {
      kind: 'pick',
      item,
      options,
      mode: index < split ? modeA : modeB,
      first: index === 0 || index === split,
      ...(extra.frame ? { frame: extra.frame } : {}),
      index,
      total: items.length
    }
  })
}

function quizSteps(island: Island, quizzes: Quiz[], rng: Rng): Step[] {
  const chosen = shuffle(quizzes, rng).slice(0, QUIZ_COUNT)
  return chosen.map((quiz, index) => {
    const item = getItem(island, quiz.answerId)
    return {
      kind: 'quiz',
      quiz,
      item,
      options: pickOptions(island, item, 3, rng),
      index,
      total: chosen.length
    }
  })
}

function repeatSteps(items: Item[], rng: Rng): Step[] {
  const chosen = shuffle(items, rng).slice(0, REPEAT_COUNT)
  return chosen.map((item, index) => ({ kind: 'repeat', item, index, total: chosen.length }))
}

function talkSteps(island: Island, rng: Rng): Step[] {
  const dialogues = island.dialogues
  const total = dialogues.length
  const replies = dialogues.map((d) => d.reply)
  const steps: Step[] = dialogues.map((dialogue, index) => ({
    kind: 'dialog',
    dialogue,
    index,
    total
  }))
  shuffle(dialogues, rng).forEach((dialogue, index) => {
    const others = shuffle(
      replies.filter((r) => r.id !== dialogue.reply.id),
      rng
    ).slice(0, 2)
    steps.push({
      kind: 'reply',
      dialogue,
      item: dialogue.reply,
      options: shuffle([dialogue.reply, ...others], rng),
      index,
      total
    })
  })
  const spoken = shuffle(dialogues, rng).slice(0, REPEAT_COUNT)
  spoken.forEach((dialogue, index) =>
    steps.push({
      kind: 'repeat',
      item: dialogue.reply,
      ask: dialogue.ask,
      index,
      total: spoken.length
    })
  )
  return steps
}

export function buildSteps(island: Island, level: Level, rng: Rng = Math.random): Step[] {
  const items = level.itemIds.map((id) => getItem(island, id))
  const steps: Step[] = [{ kind: 'intro' }]

  if (level.kind === 'pattern') {
    // Hear a few example sentences, pick the picture for a sentence, then say one.
    const examples = items.slice(0, 4)
    examples.forEach((item, index) =>
      steps.push({ kind: 'learn', item, index, total: examples.length })
    )
    steps.push(
      ...pickSteps(island, shuffle(items, rng).slice(0, ROUND_SIZE), rng, {
        pool: items,
        frame: level.frame
      })
    )
    steps.push(...repeatSteps(items, rng))
  } else if (level.kind === 'talk') {
    steps.push(...talkSteps(island, rng))
  } else if (level.kind === 'game') {
    // Review: memory game, then listening and life-knowledge questions.
    const pairs = shuffle(items, rng).slice(0, MATCH_PAIRS)
    const cards = shuffle(
      pairs.flatMap((item) => [
        { key: `${item.id}#a`, item },
        { key: `${item.id}#b`, item }
      ]),
      rng
    )
    steps.push({ kind: 'match', cards })
    steps.push(...pickSteps(island, shuffle(items, rng).slice(0, ROUND_SIZE), rng))
    steps.push(...quizSteps(island, island.quizzes, rng))
  } else {
    items.forEach((item, index) => steps.push({ kind: 'learn', item, index, total: items.length }))
    steps.push(...pickSteps(island, items, rng))
    if (level.kind === 'phrases') {
      steps.push(...quizSteps(island, island.quizzes, rng))
    }
    steps.push(...repeatSteps(items, rng))
  }

  steps.push({ kind: 'result' })
  return steps
}

/** Words per daily review. */
export const REVIEW_SIZE = 8

/** Daily review: listen-and-tap mini-games over words learned earlier. */
export function buildReviewSteps(items: Item[], rng: Rng = Math.random): Step[] {
  return [{ kind: 'intro' }, ...pickSteps(null, items, rng), { kind: 'result' }]
}

/** Steps that count towards stars. */
export function isScored(step: Step): boolean {
  return (
    step.kind === 'pick' || step.kind === 'quiz' || step.kind === 'reply' || step.kind === 'repeat'
  )
}

/** Stars from first-try correct answers. A child never gets fewer than 1. */
export function computeStars(firstTryCorrect: number, questions: number): 1 | 2 | 3 {
  if (questions <= 0) return 1
  const ratio = firstTryCorrect / questions
  if (ratio >= 0.9) return 3
  if (ratio >= 0.6) return 2
  return 1
}

/** Spoken Chinese prompts. Keep them short and friendly. */
export const ZH = {
  hello: '你好呀！我们一起学英语吧！',
  learnFirst: '跟我一起认识这个单词。',
  learnPhraseFirst: '跟我一起学一句话。',
  learnLetterFirst: '跟我一起认识字母。',
  patternFirst: '听一听，这句话怎么说。',
  reviewIntro: '复习时间到！看看你还记得吗？',
  pickFirst: '听一听，点出正确的图片。',
  pickPhraseFirst: '听一听，是哪一句呢？',
  balloonFirst: '听一听，戳破正确的气球！',
  moleFirst: '小地鼠出来啦！听一听，拍对的那一只。',
  feedFirst: '小猫想要什么呢？听一听，送给它！',
  quizFirst: '小问答时间！听问题，选答案。',
  matchFirst: '翻翻乐！找出两张一样的卡片。',
  repeatFirst: '轮到你啦！点小话筒，跟我读。',
  dialogFirst: '听一听，他们在说什么。',
  replyFirst: '我来问你，你来选怎么回答。',
  rolePlayFirst: '我们来对话吧！我问你，你点小话筒回答。',
  hearYou: '听听你的声音。',
  noMic: '大声读出来，读好了点一下。',
  notHeard: '没听清，再大声一点哦。',
  letsMoveOn: '没关系，我们下一个。',
  great: ['真棒！', '答对啦！', '太厉害了！', '好耶！'],
  result: (stars: number): string => `太棒了！你得到了 ${stars} 颗星星，还有 ${stars} 条小鱼干！`,
  thanks: ['好好吃！谢谢你！', '喵～真香！', '我好开心！']
}

/** What the kitten says in its wardrobe. */
export const WARDROBE_ZH = {
  intro: '这是我的衣橱！点一点，帮我试穿吧。',
  bought: '谢谢你！我好喜欢！',
  notEnough: '小鱼干还不够，我们再去闯关吧！',
  canShop: '小鱼干够啦，去衣橱给我买新衣服吧！'
}

/** What the kitten says in its toy room. Spoken parts are recorded clips. */
export const TOY_ROOM_ZH = {
  intro: "Let's play! 这是我的玩具屋，点一点陪我玩吧。",
  playing: '一起玩真开心！',
  putAway: 'Put away your toys. 把玩具收好。'
}

export function randomOf<T>(items: T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)]
}
