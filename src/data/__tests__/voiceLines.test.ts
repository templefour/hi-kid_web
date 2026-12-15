import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { allVoiceLines } from '../voiceLines'
import { clipKey } from '@/lib/clipKey'

const LINES_FILE = path.resolve(__dirname, '../../assets/voice/lines.json')

describe('voice lines', () => {
  it('covers lesson words, prompts and results with unique keys', () => {
    const lines = allVoiceLines()
    const texts = lines.map((l) => `${l.lang}:${l.text}`)
    expect(texts).toContain('en:cat')
    expect(texts).toContain('zh:猫')
    expect(texts).toContain('en:Wash your hands.')
    expect(texts).toContain('en:How old are you?')
    expect(texts).toContain('zh:你几岁了？')
    expect(texts).toContain('zh:吃饭前，要先做什么？')
    expect(texts).toContain('zh:跟我一起认识这个单词。')
    expect(new Set(lines.map((l) => l.key)).size).toBe(lines.length)
  })

  it('keys are stable and whitespace-insensitive', () => {
    expect(clipKey('en', ' cat ')).toBe(clipKey('en', 'cat'))
    expect(clipKey('en', 'cat')).not.toBe(clipKey('zh', 'cat'))
    expect(clipKey('en', 'cat')).toMatch(/^[0-9a-f]{16}$/)
  })

  // Run `npm run voice:lines` to rewrite src/assets/voice/lines.json after
  // changing lesson text, then re-run scripts/generate-voice-clips.py.
  it('src/assets/voice/lines.json is up to date', () => {
    const expected = JSON.stringify(allVoiceLines(), null, 2) + '\n'
    if (process.env.UPDATE_VOICE_LINES) {
      fs.mkdirSync(path.dirname(LINES_FILE), { recursive: true })
      fs.writeFileSync(LINES_FILE, expected)
    }
    expect(fs.readFileSync(LINES_FILE, 'utf-8')).toBe(expected)
  })
})
