# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HiKid teaches everyday English to 6–8 year old children in China who start from zero. It is
a static web app (no backend, no local services, no models at runtime) that runs in a
browser on tablets, phones and computers. Lessons are scripted on the client: themed
"islands", each with word levels, a phrase level, a dialogue level and a game level.

## Tech Stack

- **Frontend:** React 19 + TypeScript 5.9 + Vite 7
- **Tests:** Vitest + Testing Library (jsdom)
- **Package Manager:** npm
- **Linting:** ESLint 9 (flat config) with React, Hooks, and Refresh plugins
- **Formatting:** Prettier (`singleQuote: true`, `semi: false`, `printWidth: 100`, `trailingComma: none`)

## Common Commands

```bash
npm install
npm run dev          # Vite dev server
npm run build        # Type-check + build the static site into dist/
npm run preview      # Serve dist/ locally
npm run typecheck
npm run lint
npm run format
npm test             # Vitest, single run
npm run voice:lines  # Regenerate src/assets/voice/lines.json after changing lesson text
```

## Architecture

- `src/data/lessons.ts` — all lesson content (islands, words, phrases, quizzes, dialogues, levels) and
  unlock rules. Pictures are emoji (or text such as "Aa", "12"). Island kinds: `regular`, `letters`
  (alphabet, `LETTERS`) and `patterns` (sentence patterns, `PATTERNS`). `ORDER` sets the map order.
- `src/lib/lessonLogic.ts` — turns a level into steps (`intro`, `learn`, `pick`, `quiz`,
  `match`, `dialog`, `reply`, `repeat`, `result`); `buildReviewSteps` builds the daily review, star rules, and the kitten's fixed Chinese prompts (`ZH`).
- `src/lib/speech.ts` — speaks a line: a pre-recorded clip from `src/assets/voice/` if one
  exists, otherwise the browser's `speechSynthesis`. Also the "kitten is speaking" store.
- `src/lib/recorder.ts` — read-aloud: records the child with `MediaRecorder` and a simple
  loudness check. No speech recognition; audio never leaves the device.
- `src/lib/progress.ts` — stars, fish, streak, owned wardrobe items, the current outfit and the
  daily-review schedule (`review`: Leitner boxes, `REVIEW_INTERVALS`), in `localStorage`.
- `src/data/wardrobe.ts` — wardrobe items (slot, price). Their SVG drawings are in
  `components/KittenOutfit.tsx`; `Kitten` draws the outfit from `OutfitContext` (set in
  `App`) unless given an `outfit` prop (used for try-on in `Wardrobe`).
- `src/components/` — `IslandMap`, `lesson/LessonScreen` (+ `MatchBoard`, and `PickGame` for
  the balloon / mole / feed versions of listen-and-tap), `StickerBook`,
  `OnboardingScreen`, `Kitten`.

**Path alias:** `@/` maps to `src/`.

## Desktop app (Tauri)

`src-tauri/` is a minimal Tauri 2 shell: `main.rs` opens a window on `../dist` and has two
commands, `load_progress` / `save_progress`, that keep the progress in
`~/Library/Application Support/fun.hikid.app/progress.json` (+ daily `backups/`, 14 kept).
`lib/progress.ts` writes it on every save and `syncWithDisk()` keeps the newer copy at start-up
(`savedAt`); `lib/desktop.ts` detects the app. Microphone
permission comes from `src-tauri/Info.plist` (`NSMicrophoneUsageDescription`, merged by Tauri)
and `Entitlements.plist`. `npm run app:dev` uses the Vite dev server on port 5173
(`strictPort`), `npm run app:build` bundles `.app` and `.dmg`. macOS builds only run on a Mac.

## Voice clips

Clips are keyed by `clipKey(lang, text)` (`src/lib/clipKey.ts`), so changing a line's text
means it needs a new recording. `scripts/generate-voice-clips.py` (Qwen3-TTS via mlx-audio,
Apple Silicon, development time only) records whatever is in `lines.json` but has no clip,
as mono mp3. `_reference.wav` in the voice folder is the cloning reference; keep it.

## Notes

- UI text is Chinese and hard-coded; the audience is children in China.
- Sound only plays after a user gesture; `unlockAudio()` runs on the first tap.
- The microphone needs https or localhost. Without it, read-aloud falls back to a
  "I read it" button.
- `README.md` is the main (Chinese) README; `README.en.md` is the English one. Screenshots
  are in `docs/screenshots/`.
- `website/` is the old marketing page and still describes the previous desktop app.
