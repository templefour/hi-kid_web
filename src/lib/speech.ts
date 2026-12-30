// The kitten's voice, entirely in the browser.
// 1. Pre-recorded clips (src/assets/voice/<voice>/<key>.mp3) when one exists.
// 2. Otherwise the device's built-in speech synthesis (no download, works offline
//    on most phones, tablets and computers).

import { clipKey, type SpeechLang } from './clipKey'

const VOICE = 'qwen-a'

const clipUrls = import.meta.glob('../assets/voice/qwen-a/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>

const CLIPS = new Map<string, string>()
for (const [file, url] of Object.entries(clipUrls)) {
  const m = file.match(new RegExp(`/${VOICE}/([0-9a-f]{16})\\.mp3$`))
  if (m) CLIPS.set(m[1], url)
}

export function hasClip(lang: SpeechLang, text: string): boolean {
  return CLIPS.has(clipKey(lang, text))
}

/** Every recorded clip's URL, for warming the offline cache in the background. */
export function allClipUrls(): string[] {
  return [...CLIPS.values()]
}

// --- "is the kitten speaking" store (drives the mouth animation) ---

let speaking = false
const listeners = new Set<() => void>()

function setSpeaking(value: boolean): void {
  if (speaking === value) return
  speaking = value
  listeners.forEach((fn) => fn())
}

export function subscribeSpeaking(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function isSpeaking(): boolean {
  return speaking
}

// --- playback ---

// One shared element: once a tap has "unlocked" it, mobile browsers let it
// play later lines that are not directly triggered by a tap.
let audio: HTMLAudioElement | null = null
let current: ((ok: boolean) => void) | null = null

function getAudio(): HTMLAudioElement {
  if (!audio) audio = new Audio()
  return audio
}

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

/** Call from a tap/click handler so later speech is allowed to play. */
export function unlockAudio(): void {
  try {
    if (current) return
    const a = getAudio()
    a.src = SILENCE
    void a.play().catch(() => undefined)
    window.speechSynthesis?.resume()
  } catch {
    // best effort
  }
}

export function stopSpeech(): void {
  const finish = current
  current = null
  try {
    audio?.pause()
    window.speechSynthesis?.cancel()
  } catch {
    // ignore
  }
  finish?.(false)
}

function playUrl(url: string, asKitten: boolean): Promise<boolean> {
  stopSpeech()
  return new Promise((resolve) => {
    const a = getAudio()
    let done = false
    const finish = (ok: boolean): void => {
      if (done) return
      done = true
      a.onended = null
      a.onerror = null
      if (current === finish) current = null
      if (asKitten) setSpeaking(false)
      resolve(ok)
    }
    current = finish
    a.onended = () => finish(true)
    a.onerror = () => finish(false)
    a.src = url
    if (asKitten) setSpeaking(true)
    a.play().catch(() => finish(false))
  })
}

function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  // Only voices that run on the device: some browsers also offer online voices,
  // which would send the text to a server.
  const voices = window.speechSynthesis.getVoices().filter((v) => v.localService)
  const exact = lang === 'zh' ? ['zh-CN', 'zh_CN'] : ['en-US', 'en_US']
  return (
    voices.find((v) => exact.includes(v.lang)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(lang))
  )
}

function speakBuiltIn(text: string, lang: SpeechLang): Promise<boolean> {
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve(false)
  if (typeof SpeechSynthesisUtterance === 'undefined') return Promise.resolve(false)
  stopSpeech()
  const synth = window.speechSynthesis
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-US'
    const voice = pickVoice(lang)
    if (voice) u.voice = voice
    // Slow, slightly high: easier for a child to follow, and friendlier.
    u.rate = lang === 'en' ? 0.8 : 0.95
    u.pitch = 1.2
    let done = false
    // Some browsers never fire `end`; do not let a lesson hang on that.
    const guard = setTimeout(() => finish(true), 2500 + text.length * 350)
    const finish = (ok: boolean): void => {
      if (done) return
      done = true
      clearTimeout(guard)
      if (current === finish) current = null
      setSpeaking(false)
      resolve(ok)
    }
    current = finish
    u.onend = () => finish(true)
    u.onerror = () => finish(false)
    setSpeaking(true)
    synth.speak(u)
  })
}

/**
 * Say one line. Resolves when it has finished: true if it was spoken to the
 * end, false if there is no voice or it was interrupted by stopSpeech().
 */
export function speak(text: string, lang: SpeechLang): Promise<boolean> {
  const line = text.trim()
  if (!line) return Promise.resolve(false)
  const url = CLIPS.get(clipKey(lang, line))
  return url ? playUrl(url, true) : speakBuiltIn(line, lang)
}

/** Play the child's own recording back (the kitten is not "speaking"). */
export function playRecording(url: string): Promise<boolean> {
  return playUrl(url, false)
}
