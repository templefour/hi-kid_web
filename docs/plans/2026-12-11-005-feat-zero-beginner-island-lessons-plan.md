---
title: 'feat: 零基础主题岛闯关（听音选图 + 跟读 + 星星）'
type: feat
status: active
date: 2026-12-11
origin: https://claude.ai/artifact/BPwwxicejFzhXNPY6SthqB （HiKid 零基础趣味化需求提案）
---

# 零基础主题岛闯关

## Overview

给中国 6–12 岁英语零基础的孩子加一条完整的学习闭环：首页变成「主题岛地图」，每个岛 3 关，每关依次是「认识单词 → 听音选图 → 跟读 → 结算星星」。小猫用中文（macOS 系统语音）引导，用英文（现有 kitten-tts）只读目标单词。闯关流程由客户端脚本驱动，不经过 LLM。原有的自由聊天和 11 个口语游戏保留，学完 2 个岛后解锁。

## Problem Frame

现有应用默认孩子能用英文对话：系统提示要求全英文，ASR 固定 `language=english`，TTS 只会英文，游戏需要较大词汇量。零基础孩子打开后听不懂、说不出，没有学习路径，也没有进度和奖励。（见 origin）

## 已定决策（2026-12-11，用户确认）

- **中文语音**：用 macOS 自带中文语音（`say` 命令）兜底，暂不录制提示音。
- **词表**：基础英文单词，以日常生活和游戏场景为主，不对齐特定教材。
- **自由聊天**：作为学完几个岛之后解锁的高级模式。

## Requirements Trace

- **R1** 双语引导（中文讲要做什么，英文只读目标词）→ Unit 3、Unit 6
- **R2** 跟读闯关（客户端判分，不经 LLM）→ Unit 2、Unit 4、Unit 6
- **R3** 主题岛地图（第一版 3 岛 × 3 关）→ Unit 1、Unit 7
- **R4** 星星、喂小猫、连续天数 → Unit 5、Unit 7
- **R5** 听音选图（不开口也能玩）→ Unit 6
- **R14** 自由聊天作为解锁的高级模式 → Unit 8

## Scope Boundaries

- 不做家长页、自然拼读、句型对话、年龄分档、复习篮、换装（提案中的 P1/P2）。
- 不改 LLM 系统提示，不让 LLM 参与闯关判分。
- 不识别中文语音（ASR 仍是 english）；「中文求助」留到 P1。
- 图片一律用 emoji，不引入插画资源。
- 只支持 macOS（与现状一致）。

## Context & Research

### Relevant Code and Patterns

- `src/main/ipc/channels.ts`：`processRecordingPipeline()` 把录音 → ASR → LLM 串在一起；ASR 请求在约 496 行，固定 `language=english`。`recorder:start` 用 `recordWithVad()`，`recorder:stop` 结束录音（按住说话模式）。
- `src/main/services/playback.ts`：`playSentence(text, baseUrl)` 调 kitten-tts 并用 SoX `play` 播放，`speed` 写死 1.0。
- `src/main/services/agent.ts`：说话时向渲染层发 `kitten:state`（speaking / idle），小猫动画靠它。
- `src/main/services/config.ts` + `src/main/__tests__/config.test.ts`：`~/.config/hi-kid/*.json` 的读写、默认值合并、校验和测试写法，进度文件照抄这个模式。
- `src/renderer/src/data/games.ts`：静态内容数据的写法。
- `src/renderer/src/App.tsx`：`Screen = 'loading' | 'deps-setup' | 'download' | 'onboarding' | 'conversation'`，`localStorage` 存 onboarded / mode 等小开关。
- `src/shared/i18n/zh.json` / `en.json`：界面文案。

### Key Observation: 录音和 LLM 是绑死的

现在只要录音就会进入 LLM 对话。闯关需要「只录音 + 只识别 + 把文字还给渲染层」的独立通道，以及「只播放、不聊天」的说话通道。这是本次主进程改动的核心。

## Key Technical Decisions

- **闯关由渲染层状态机驱动**：步骤、判分、星星全部在客户端确定性执行，避免 0.6B 模型跑偏（G7）。
- **两条新 IPC**：`learn:speak({ text, lang, rate? })` 和 `learn:listen()`，与 `agent:*` 完全隔离；共用现有 `recordingLock`，防止和聊天录音冲突。
- **中文语音**：`say -v <zh 语音> -r <语速> <text>`。启动时用 `say -v '?'` 找第一个 `zh_CN` 语音（优先 Tingting）；找不到就只显示中文字幕，不报错。
- **英文单词放慢**：`playSentence` 增加可选 `speed` 参数，闯关用 0.85（猜测值，需试听调整）。单词后补句号（`"Cat."`）以减少 kitten-tts 短文本截断（猜测，需实测）。
- **判分宽松**：文本归一化 + 包含匹配 + 编辑距离 ≤1（≥4 字母的词）+ 数字/同音表（two/2/to/too 等）。每词最多 2 次机会，第 2 次还不对也给过，只是少星。
- **永不失败**：每关至少 1 星，孩子不会看到「失败」。
- **进度存主进程文件**：`~/.config/hi-kid/progress.json`，方便测试和以后做家长页；小开关仍用 localStorage。

## Open Questions

### Resolved During Planning

- 解锁自由聊天的门槛：完成 2 个岛（常量 `FREE_CHAT_UNLOCK_ISLANDS = 2`）。设置面板加一个「家长：始终开放自由聊天」开关，避免老用户升级后被锁住。
- 第一版 3 个岛：动物、颜色、数字 1–10（都属于日常和游戏高频词）。

### Deferred to Implementation

- 跟读匹配阈值要用真实儿童录音调（尤其单音节词 cat / red / one 的识别率）。
- 中文语音语速（`say -r`）和英文 speed 的最终值。
- 结算动画细节。

## High-Level Technical Design

### 屏幕流转

```
loading → deps-setup / download → onboarding → map（新首页）
map → lesson（选关）→ map（结算后返回）
map → conversation（自由聊天，2 岛后解锁）→ map
```

### 一关的流程（useLesson 状态机）

```
intro      小猫中文：「我们来认识 5 种动物吧！」
learn ×5   卡片：emoji + 英文 + 中文；英文读 2 遍，中文读 1 遍；点「下一个」
pick ×5    英文读一个词，屏幕 3 张卡，点对 → 叮 + 小星；点错 → 高亮正确卡并重读
repeat ×5  英文读一个词 → 孩子按住说话 → learn:listen → match()；最多 2 次
result     1–3 星，星星 +N，小鱼干 +N，小猫开心；返回地图
```

第 3 关是复习关：10 个词里随机抽 5 个，跳过 learn 步骤。

### 星级规则

- 3 星：pick 和 repeat 共 10 题，首次答对 ≥ 9
- 2 星：首次答对 ≥ 6
- 1 星：其他情况

## Implementation Units

- [x] **Unit 1: 课程内容数据**

**Goal:** 定义 3 个岛的词表和每关配置。

**Requirements:** R3

**Dependencies:** None

**Files:**

- Create: `src/renderer/src/data/lessons.ts`
- Create: `src/renderer/src/data/__tests__/lessons.test.ts`

**Approach:**

- 类型：`Word { id, en, zh, emoji }`，`Level { id, title, wordIds, review?: boolean }`，`Island { id, name, emoji, introZh, words, levels }`。
- 动物：cat 🐱 猫、dog 🐶 狗、bird 🐦 鸟、fish 🐟 鱼、rabbit 🐰 兔子、pig 🐷 猪、duck 🦆 鸭子、cow 🐮 奶牛、monkey 🐵 猴子、panda 🐼 熊猫。
- 颜色：red 🔴、blue 🔵、yellow 🟡、green 🟢、orange 🟠、purple 🟣、black ⚫、white ⚪、pink 🩷、brown 🟤。
- 数字：one … ten，emoji 用 1️⃣ … 🔟。
- 每岛：第 1 关前 5 个词，第 2 关后 5 个词，第 3 关复习全部 10 个。

**Test scenarios:**

- 所有 word id 全局唯一；每关引用的 word id 都存在。
- 每个岛至少 3 个词，保证 pick 能凑出 3 个选项。
- 每个词的 en / zh / emoji 非空。

- [x] **Unit 2: 跟读判分函数**

**Goal:** 纯函数判断 ASR 文本是否算读对。

**Requirements:** R2

**Dependencies:** None

**Files:**

- Create: `src/shared/learn/match.ts`
- Create: `src/main/__tests__/match.test.ts`（vitest workspace 只收 `src/main` 和 `src/renderer` 下的测试，`src/shared` 不在其中，所以测试放 main 项目，通过 `@shared` 引入）

**Approach:**

- `normalize(s)`：小写、去标点、去 `<asr_text>` 标签残留、合并空格。
- `matchWord(transcript, target): boolean`：任一 token 等于 target；或 target ≥ 4 字母且编辑距离 ≤ 1；或命中同音/数字表（one↔1/won，two↔2/to/too，four↔4/for，eight↔8/ate，red↔read，blue↔blew）。

**Test scenarios:**

- "Cat." → cat 通过；"I said cat" → cat 通过；"cap" → cat 不通过（3 字母不放宽）。
- "monkee" → monkey 通过；"2" → two 通过；"for" → four 通过。
- 空字符串不通过。

- [x] **Unit 3: 说话服务（中英文）**

**Goal:** 主进程能单独「说」一句英文或中文，不经 LLM。

**Requirements:** R1

**Dependencies:** None

**Files:**

- Modify: `src/main/services/playback.ts`（`playSentence` 增加可选 `speed`）
- Create: `src/main/services/speech.ts`
- Create: `src/main/__tests__/speech.test.ts`
- Modify: `src/main/ipc/channels.ts`（注册 `learn:speak`、`learn:stopSpeak`）
- Modify: `src/preload/index.ts`、`src/preload/index.d.ts`

**Approach:**

- `findChineseVoice()`：解析 `say -v '?'` 输出，优先 Tingting，其次任意 `zh_CN`，结果缓存；没有则返回 null。
- `speakChinese(text)`：spawn `say -v <voice> -r 180 text`（语速待调），可被 `stopSpeech()` 杀掉。
- `speakEnglish(text, speed)`：调 `playSentence`。
- `learn:speak` 播放前后发 `kitten:state` speaking / idle，小猫嘴巴会动。
- 中文语音不可用时 `learn:speak` 直接返回 `{ spoken: false }`，渲染层只显示字幕。

**Test scenarios:**

- 解析含 `Tingting  zh_CN  # 你好` 的样例输出，返回 Tingting。
- 只有 `Meijia zh_TW` 和英文语音时返回 null（只认 zh_CN）。
- 空输出返回 null。

- [x] **Unit 4: 只识别不聊天的录音通道**

**Goal:** `learn:listen()` 录一段音，返回识别文本，不进 LLM。

**Requirements:** R2

**Dependencies:** None

**Files:**

- Modify: `src/main/ipc/channels.ts`
- Modify: `src/preload/index.ts`、`src/preload/index.d.ts`

**Approach:**

- 把 `processRecordingPipeline()` 里「转换 + 检查音量 + 调 ASR + 清洗文本」抽成 `transcribeRecording(): Promise<{ text } | { error }>`，聊天流程和闯关共用。
- `learn:listen`：与 `recorder:start` 共用 `recordingLock`；录音结束后调 `transcribeRecording()` 并直接返回结果。按住说话模式仍用现有 `recorder:stop` 结束录音。
- 返回值：`{ text: string }` 或 `{ error: 'empty' | 'asr' }`，错误文案由渲染层用中文提示（「没听清，再大声一点哦」）。

**Test scenarios:**

- 手动：闯关中跟读，聊天区不出现消息、LLM 不被调用（看日志）。
- 手动：录音过短返回 `empty`，界面提示后可重试。

- [x] **Unit 5: 进度与奖励存储**

**Goal:** 记录每关星级、星星总数、小鱼干、连续天数。

**Requirements:** R4

**Dependencies:** None

**Files:**

- Create: `src/main/services/progress.ts`
- Create: `src/main/__tests__/progress.test.ts`
- Modify: `src/main/ipc/channels.ts`（`progress:get`、`progress:completeLevel`、`progress:feedKitten`）
- Modify: `src/preload/index.ts`、`src/preload/index.d.ts`

**Approach:**

- 结构：`{ version: 1, levelStars: Record<levelId, 1|2|3>, totalStars, fish, streak: { count, lastDate } }`。
- `completeLevel(levelId, stars, today)`：只保留最好星级；`totalStars` 只加提升的部分；`fish += stars`；更新 streak。
- `updateStreak(lastDate, today)`：同一天不变，隔一天 +1，断开重置为 1。日期用本地日期字符串 `YYYY-MM-DD`。
- `feedKitten()`：fish ≥ 1 时减 1，返回新状态。
- 读写、默认值、损坏文件回退照抄 `config.ts`。

**Test scenarios:**

- 首次完成 2 星：levelStars=2，totalStars=2，fish=2，streak=1。
- 重玩同关 1 星：levelStars 仍为 2，totalStars 不变，fish +1。
- 重玩 3 星：totalStars +1。
- streak：昨天 → 今天 +1；前天 → 今天重置 1；同一天不变。
- 文件损坏 → 返回默认值且不抛错。

- [x] **Unit 6: 闯关状态机与闯关界面**

**Goal:** 实现一关的完整流程。

**Requirements:** R1、R2、R5

**Dependencies:** Unit 1、2、3、4

**Files:**

- Create: `src/renderer/src/hooks/useLesson.ts`
- Create: `src/renderer/src/components/lesson/LessonScreen.tsx` + `.module.css`
- Create: `src/renderer/src/components/lesson/WordCard.tsx`、`PickRound.tsx`、`RepeatRound.tsx`、`ResultCard.tsx`
- Create: `src/renderer/src/hooks/__tests__/useLesson.test.ts`

**Approach:**

- 状态机：`intro → learn[i] → pick[i] → repeat[i] → result`，复习关跳过 learn。每步进入时调用 `learn:speak`。
- pick：正确答案 + 同岛随机 2 个干扰项，顺序打乱。
- repeat：复用 `VoiceButton`；首次失败时小猫中文「再试一次哦」，第二次失败就读一遍正确发音并进入下一题。
- 记录首次答对数，按星级规则算星。
- 顶部有「返回地图」按钮，中途退出不保存。
- 大按钮、大 emoji（≥ 96px），适合 6 岁孩子点。

**Test scenarios:**

- pick 首次点对计 1 分；先错后对不计分但能进入下一题。
- repeat 第 2 次仍错，自动进入下一题。
- 10 题全首次答对 → 3 星；5 题 → 1 星。
- 复习关不经过 learn 步骤。

- [x] **Unit 7: 主题岛地图首页**

**Goal:** 新首页：岛屿、关卡锁定状态、星星/小鱼干/连续天数、喂小猫。

**Requirements:** R3、R4

**Dependencies:** Unit 1、5

**Files:**

- Create: `src/renderer/src/components/IslandMap.tsx` + `.module.css`
- Create: `src/renderer/src/hooks/useProgress.ts`
- Modify: `src/renderer/src/components/Kitten.tsx` / `Kitten.module.css`（新增「吃东西」开心动画状态）

**Approach:**

- 关卡解锁：同岛按顺序；下一岛在上一岛第 1 关完成后解锁（门槛低一点，保持新鲜感，猜测，可调）。
- 顶栏：⭐ 星星、🐟 小鱼干、🔥 连续 N 天。
- 「喂小猫」按钮：消耗 1 条小鱼干，小猫播放开心动画并用中文说一句随机感谢语。
- 自由聊天入口：未解锁时显示锁和「再完成 X 个岛就能和小猫自由聊天啦」。

**Test scenarios:**

- 未完成任何关时只有动物岛第 1 关可点。
- fish 为 0 时喂食按钮禁用。

- [x] **Unit 8: App 集成与文案**

**Goal:** 把地图、闯关、自由聊天串起来。

**Requirements:** R14

**Dependencies:** Unit 6、7

**Files:**

- Modify: `src/renderer/src/App.tsx`
- Modify: `src/renderer/src/components/SettingsPanel.tsx`（家长开关）
- Modify: `src/renderer/src/components/OnboardingScreen.tsx`（中文欢迎语）
- Modify: `src/shared/i18n/zh.json`、`en.json`

**Approach:**

- `Screen` 增加 `'map' | 'lesson'`；onboarding 完成后进入 `map`；服务就绪后默认也进 `map`。
- 自由聊天 = 现有 `conversation` 屏幕，头部加「返回地图」按钮。
- 解锁判断：完成的岛（第 3 关有星）≥ 2，或家长开关打开。
- 新增 i18n 键：地图、关卡、星星、小鱼干、连续天数、解锁提示、家长开关等。

**Test scenarios:**

- 手动：新用户完整走一遍 onboarding → 地图 → 动物岛第 1 关 → 结算 → 地图星星更新。
- 手动：家长开关打开后自由聊天立即可进。
- 手动：重启应用后进度保留。

## System-Wide Impact

- 录音锁被聊天和闯关共用，需要确认两边不会互相卡死（闯关时聊天屏幕不渲染，风险低）。
- `kitten:state` 现在不只来自 agent，`learn:speak` 也会发；需要确认 `agent.ts` 的 idle 判断不会被干扰。
- 老用户升级后首页从聊天变成地图；靠家长开关缓解。

## Risks & Dependencies

- **儿童单词识别率**（高）：Qwen3-ASR 对 6 岁孩子单个短词的识别可能不稳。缓解：宽松匹配 + 2 次后放行 + 永不失败。需要尽早用真实录音测。
- **中文语音可用性**（中）：部分 macOS 版本可能需要在系统设置里下载中文语音（猜测）。缓解：自动探测，没有就只显示字幕；可在 INSTALL 文档加一句如何下载。
- **kitten-tts 单词截断**（中）：现有代码已有 cold-start 截断的预热逻辑，单个短词可能更明显。缓解：补句号、放慢语速，必要时前面加短停顿。
- **语音音色不一致**（低）：中文是系统语音，英文是小猫语音，两种声音。第一版接受，以后再录制提示音。

## Sources & References

- Origin: HiKid 零基础趣味化需求提案（https://claude.ai/artifact/BPwwxicejFzhXNPY6SthqB）
- Related: `docs/plans/2026-04-20-003-feat-ideas-dropdown-games-plan.md`（静态内容数据、确认卡片模式）
- Related: `docs/plans/2026-04-19-002-feat-customizable-ai-config-plan.md`（config.json 读写模式）
