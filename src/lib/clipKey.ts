// Pre-recorded voice clips (src/assets/voice/<voice>/<key>.mp3) are looked up by
// a stable key derived from the language and the exact spoken text.

export type SpeechLang = 'en' | 'zh'

/** Normalize text the same way when recording and when looking clips up. */
export function normalizeLine(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

/** 64-bit FNV-1a over UTF-16 code units, as 16 hex chars. */
export function clipKey(lang: SpeechLang, text: string): string {
  const s = `${lang}:${normalizeLine(text)}`
  let h = 0xcbf29ce484222325n
  const prime = 0x100000001b3n
  const mask = 0xffffffffffffffffn
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i))
    h = (h * prime) & mask
  }
  return h.toString(16).padStart(16, '0')
}
