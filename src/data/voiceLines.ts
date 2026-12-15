// Every fixed line the app speaks, for pre-recording with a natural voice.
// src/assets/voice/lines.json is generated from this list (see the test).
// Lines without a recording yet are read by the device's built-in voice.
import { ISLANDS } from './lessons'
import { WARDROBE_ZH, ZH } from '../lib/lessonLogic'
import { WARDROBE, likeLine } from './wardrobe'
import { clipKey, normalizeLine, type SpeechLang } from '../lib/clipKey'

export interface VoiceLine {
  key: string
  lang: SpeechLang
  text: string
}

export function allVoiceLines(): VoiceLine[] {
  const raw: Array<[SpeechLang, string]> = []
  const zh = (t: string): void => void raw.push(['zh', t])
  zh(ZH.hello)
  for (const island of ISLANDS) {
    zh(island.introZh)
    for (const item of [...island.words, ...island.phrases]) {
      raw.push(['en', item.en])
      if (item.example) raw.push(['en', item.example.en])
      zh(item.zh)
    }
    for (const level of island.levels) if (level.introZh) zh(level.introZh)
    island.quizzes.forEach((q) => zh(q.zh))
    for (const d of island.dialogues) {
      for (const line of [d.ask, d.reply]) {
        raw.push(['en', line.en])
        zh(line.zh)
      }
    }
  }
  ;[
    ZH.learnFirst,
    ZH.learnLetterFirst,
    ZH.patternFirst,
    ZH.reviewIntro,
    ZH.learnPhraseFirst,
    ZH.pickFirst,
    ZH.pickPhraseFirst,
    ZH.balloonFirst,
    ZH.moleFirst,
    ZH.feedFirst,
    ZH.quizFirst,
    ZH.matchFirst,
    ZH.repeatFirst,
    ZH.dialogFirst,
    ZH.replyFirst,
    ZH.rolePlayFirst,
    ZH.hearYou,
    ZH.noMic,
    ZH.notHeard,
    ZH.letsMoveOn
  ].forEach(zh)
  for (const item of WARDROBE) {
    raw.push(['en', item.en])
    zh(item.zh)
    raw.push(['en', likeLine(item)])
  }
  Object.values(WARDROBE_ZH).forEach(zh)
  ZH.great.forEach(zh)
  ZH.thanks.forEach(zh)
  for (const stars of [1, 2, 3]) zh(ZH.result(stars))

  const seen = new Set<string>()
  const out: VoiceLine[] = []
  for (const [lang, text] of raw) {
    const key = clipKey(lang, text)
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ key, lang, text: normalizeLine(text) })
  }
  return out
}
