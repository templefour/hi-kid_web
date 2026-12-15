[简体中文](README.md) | **English**

# 🎈 HiKid

> Everyday English for 6–8 year old beginners, taught by a kitten.

HiKid is a free, open-source web app for children in China who are starting English from
zero. It opens in a browser on a tablet, phone or computer: nothing to install, no model
downloads, no account, no backend.

![Map](docs/screenshots/02-map.png)

## Features

- **31 themed islands** — animals, colors, numbers 1–10 and 11–20, family, food, body,
  clothes, home, school, weather, getting around, my day, manners, I / you / he / she,
  actions, fruit and vegetables, toys, shapes, feelings, where things are, time, jobs, going
  out, opposites, rooms, the sea, the zoo, sports, nature, festivals
- **Alphabet island** — 26 letters, each with a word ("A is for apple.")
- **Sentence patterns** — I like / I can / This is my / I have / It is / Can you see the,
  eight sentences each, built from words learned earlier
- **310 words, 94 short sentences and 93 everyday dialogues** ("How old are you?" — "I am
  seven."); the kitten asks, the child answers
- **Daily review** — learned words come back on a spaced schedule (2, 4, 7, 15, 30 days when
  remembered; the next day when missed), up to 8 a day, played as mini-games
- **Life-knowledge questions** asked in Chinese, answered with the English just learned
- **Mini-games for listen-and-tap** — pop the balloon, bop the mole, give the kitten its
  snack, or picture cards; two per level
- **Memory game**, and **read-aloud without grading**: the child hears their own recording
  next to the model voice
- **Rewards** — stars, fish treats, a day streak, a sticker book, and a **kitten wardrobe**
  with 13 things to buy with fish treats and wear everywhere
- **Natural voice** — 1506 lines pre-recorded as mp3 with one "sweet little girl" voice
- **Private** — progress stays in localStorage; recordings never leave the device

Each themed island has five levels: two word levels, a phrase level, a dialogue level and a
game level. See the Chinese README for the level table.

## Screenshots

Screenshots of every screen are in [`docs/screenshots/`](docs/screenshots/).

## Quick start

Requires Node.js >= 20.

```bash
npm install
npm run dev
npm run build      # static site in dist/
npm test
```

Read-aloud needs the microphone, which browsers only allow on **https** or **localhost**.

## Mac app

[`src-tauri/`](src-tauri/) wraps the web app in a native Mac app with [Tauri](https://tauri.app/).
Needs Rust (rustup) and the Xcode command line tools.

```bash
npm run app:dev     # desktop window with live reload
npm run app:build   # HiKid.app and .dmg in src-tauri/target/release/bundle/
```

The first read-aloud asks for microphone access (macOS may ask twice).

## Voice

Lines with a clip in `src/assets/voice/qwen-a/*.mp3` are played; any other line is read by
the device's built-in voice. After changing lesson text, on an Apple Silicon Mac:

```bash
npm run voice:lines
bash scripts/record-voice.sh
```

## License

[MIT](LICENSE)
