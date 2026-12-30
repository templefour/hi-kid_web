import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import {
  FEED_XP,
  INTERACTIONS,
  KITTEN_LEVELS,
  interactionsUnlockedAt,
  kittenStatus,
  levelForXp
} from '../kitten'
import { TOYS, toyPlayLines } from '../toyRoom'
import { allVoiceLines } from '../voiceLines'
import { clipKey, type SpeechLang } from '@/lib/clipKey'

const VOICE_DIR = path.resolve(__dirname, '../../assets/voice/qwen-a')
const voiceLines = allVoiceLines()

/** True when the line is in lines.json and its qwen-a mp3 clip exists. */
function hasRecordedClip(lang: SpeechLang, text: string): boolean {
  const key = clipKey(lang, text)
  return (
    voiceLines.some((line) => line.key === key) && fs.existsSync(path.join(VOICE_DIR, `${key}.mp3`))
  )
}

describe('kitten growth', () => {
  it('starts at level 1 and levels up at the XP thresholds', () => {
    expect(FEED_XP).toBe(10)
    expect(levelForXp(0).level).toBe(1)
    expect(levelForXp(9).level).toBe(1)
    expect(levelForXp(10).level).toBe(2)
    expect(levelForXp(30).level).toBe(3)
    expect(levelForXp(60).level).toBe(4)
    expect(levelForXp(100).level).toBe(5)
    expect(levelForXp(9999).level).toBe(5)
  })

  it('one feed unlocks the first new interaction', () => {
    expect(interactionsUnlockedAt(2).map((i) => i.name)).toEqual(['击个掌'])
    expect(kittenStatus(0).unlocked.map((i) => i.id)).toEqual(['pet'])
    expect(kittenStatus(0).locked).toHaveLength(INTERACTIONS.length - 1)
    expect(kittenStatus(0).nextXp).toBe(10)
    expect(kittenStatus(10).nextXp).toBe(30)
    expect(kittenStatus(100).nextXp).toBeNull()
    expect(kittenStatus(100).ratio).toBe(1)
  })

  it('every level unlocks at least one new interaction', () => {
    for (const lv of KITTEN_LEVELS) {
      expect(interactionsUnlockedAt(lv.level).length, String(lv.level)).toBeGreaterThan(0)
    }
    expect(kittenStatus(100).locked).toEqual([])
  })

  it('every interaction line has an original qwen-a recording (same voice)', () => {
    for (const item of INTERACTIONS) {
      for (const line of item.lines) {
        expect(hasRecordedClip(line.lang, line.text), `${item.id}: ${line.text}`).toBe(true)
      }
    }
  })
})

describe('toy room', () => {
  // Emoji from Unicode 13 and later (🪆 dolls, 🤚 back of hand…) are missing on
  // Android 10/11 tablets and show up as blank boxes. The tablet that reported
  // the blank "doll" renders Emoji 12 (kite 🪁, yo-yo 🪀) fine, so those two are
  // the only newer ones allowed.
  const EMOJI_12 = new Set(['🪁', '🪀'])
  const olderTabletsCanShow = (emoji: string): boolean =>
    (emoji.codePointAt(0) ?? 0) < 0x1fa70 || EMOJI_12.has(emoji)

  it('uses only emoji that older tablets can display (doll is not a blank box)', () => {
    for (const toy of TOYS) {
      expect(olderTabletsCanShow(toy.emoji), toy.id).toBe(true)
    }
    for (const item of INTERACTIONS) {
      expect(olderTabletsCanShow(item.emoji), item.id).toBe(true)
    }
    expect(TOYS.find((t) => t.id === 'doll')?.emoji).toBe('🎎')
  })

  it('gives every toy its own motion for the kitten to act out', () => {
    const motions = TOYS.map((t) => t.motion)
    expect(motions.every(Boolean)).toBe(true)
    expect(new Set(motions).size).toBe(TOYS.length)
  })

  it('every toy name and play line has an original qwen-a recording', () => {
    for (const toy of TOYS) {
      expect(hasRecordedClip('en', toy.en), `${toy.id} en`).toBe(true)
      expect(hasRecordedClip('zh', toy.zh), `${toy.id} zh`).toBe(true)
      for (const line of toyPlayLines(toy)) {
        expect(hasRecordedClip(line.lang, line.text), `${toy.id}: ${line.text}`).toBe(true)
      }
    }
  })

  it('every fixed line spoken by the new features is a recorded clip', () => {
    const lines: Array<[SpeechLang, string]> = [
      ['en', "Let's play!"],
      ['en', 'Put away your toys.'],
      ['zh', '把玩具收好。'],
      ['zh', '太厉害了！'],
      ['zh', '谢谢你！我好喜欢！'],
      ['zh', '小鱼干还不够，我们再去闯关吧！'],
      ['zh', '好好吃！谢谢你！'],
      ['zh', '喵～真香！'],
      ['zh', '我好开心！']
    ]
    for (const [lang, text] of lines) {
      expect(hasRecordedClip(lang, text), `${lang}:${text}`).toBe(true)
    }
  })
})
