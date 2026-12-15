**简体中文** | [English](README.en.md)

# 🎈 HiKid 小猫英语

> 陪 6–8 岁、英语零基础的小朋友，从生活里的东西开始学英语。

HiKid 是一个免费、开源的网页应用。浏览器打开就能用，iPad、手机、电脑都可以；
不用安装，不用下载模型，不用注册账号，运行时不需要任何后台服务。

![地图](docs/screenshots/02-map.png)

## ✨ 功能

| 功能               | 说明                                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 🏝️ 31 个生活主题岛 | 动物、颜色、数字 1–10、数字 11–20、家人、美食、身体、衣服、我的家、学校、天气、出行、一天、礼貌、我和你（I / you / he / she…）、动作、果蔬、玩具、形状、心情、方位、时间、职业、外出、反义词、房间、海洋、动物乐园、运动、自然、节日 |
| 🔤 字母岛          | 26 个字母，每个配一个单词（A is for apple.），5 个字母关 + 游戏关                                                                                                                                                                    |
| 🧩 句型岛          | 6 个句型：I like / I can / This is my / I have / It is / Can you see the，每个句型 8 句，把学过的单词放进句子里说                                                                                                                    |
| 🧠 单词和短句      | 310 个生活单词、94 句日常短句（Wash your hands. / Red light, stop.）                                                                                                                                                                 |
| 🗣️ 日常对话        | 93 组一问一答（How old are you? — I am seven.），小猫问、孩子答                                                                                                                                                                      |
| ❓ 生活小问答      | 132 道中文常识题，答案是刚学的英文（吃饭前要做什么？→ Wash your hands.）                                                                                                                                                             |
| 📅 今日复习        | 学过的单词按“越记得越晚再考”安排复习：答对了隔 2、4、7、15、30 天再出现，答错了第二天再来；每天最多 8 个，用小游戏复习，也能得小鱼干                                                                                                 |
| 🎮 听音选图小游戏  | 戳气球、打地鼠、送给小猫、图片卡片，每关随机两种                                                                                                                                                                                     |
| 🃏 翻翻乐          | 翻牌配对，每翻一张读一遍单词                                                                                                                                                                                                         |
| 🎤 跟读不打分      | 录下孩子的声音，和标准读音连着放；只要开口就算过，不做语音识别                                                                                                                                                                       |
| ⭐ 奖励            | 星星、小鱼干、连续学习天数、连对提示、贴纸册（学过的词句可以再点再听）                                                                                                                                                               |
| 👗 小猫衣橱        | 小鱼干给小猫买 13 件配饰，先试穿再买，买好后所有页面都穿着                                                                                                                                                                           |
| 🔊 真人感声音      | 1506 句台词按“甜美小女孩”的声音预录成 mp3，没录到的才用设备自带朗读                                                                                                                                                                  |
| 🔒 隐私            | 进度只存在本机浏览器（localStorage），录音不离开设备                                                                                                                                                                                 |

### 零基础怎么学

先听懂、再选、最后才开口；对话和句型里用到的词大多是前面刚学过的。普通主题岛每个 5 关：

| 关卡       | 内容                                                  |
| ---------- | ----------------------------------------------------- |
| 🌱 第 1 关 | 认识 5 个单词 → 听音选图（两种小游戏）→ 跟读 3 个     |
| 🌿 第 2 关 | 再认识 5 个单词 → 听音选图 → 跟读 3 个                |
| 💬 说一说  | 学 3–4 句生活短句 → 听句选图 → 生活小问答 → 跟读      |
| 🗣️ 对话关  | 听 3 组一问一答 → 小猫问、选出回答 → 小猫问、开口回答 |
| 🎮 游戏关  | 翻翻乐 → 听音选图 → 生活小问答（复习整个岛）          |

字母岛每关学 5–6 个字母：看字母、听读音、听 “A is for apple.”，再听音找字母、跟读。
句型岛每个句型一关：先听 4 个例句，再看着 “I like \_\_\_.” 听整句选图，最后自己说出整句。

学完的单词和短句会自动进入“今日复习”，地图最上面会提示今天要复习几个。

小猫用中文讲要做什么，英文只读要学的内容。每关至少 1 颗星，选错只会重听一遍，孩子不会看到“失败”。

## 📸 界面截图

全部截图在 [`docs/screenshots/`](docs/screenshots/)，手机宽度（390×844，2 倍像素）。

| 截图                                                                  | 页面                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------- |
| [01-onboarding.png](docs/screenshots/01-onboarding.png)               | 第一次打开的欢迎页                                         |
| [02-map.png](docs/screenshots/02-map.png)                             | 小岛地图：星星、小鱼干、连续天数、贴纸册、喂小猫、衣橱入口 |
| [03-learn-card.png](docs/screenshots/03-learn-card.png)               | 认单词卡片                                                 |
| [04-game-balloon.png](docs/screenshots/04-game-balloon.png)           | 听音选图：戳气球                                           |
| [05-game-mole.png](docs/screenshots/05-game-mole.png)                 | 听音选图：打地鼠                                           |
| [06-game-feed.png](docs/screenshots/06-game-feed.png)                 | 听音选图：送给小猫                                         |
| [07-game-cards.png](docs/screenshots/07-game-cards.png)               | 听音选图：图片卡片                                         |
| [08-read-aloud.png](docs/screenshots/08-read-aloud.png)               | 跟读                                                       |
| [09-result.png](docs/screenshots/09-result.png)                       | 结算：星星和小鱼干                                         |
| [10-phrase-card.png](docs/screenshots/10-phrase-card.png)             | 学短句                                                     |
| [11-life-quiz.png](docs/screenshots/11-life-quiz.png)                 | 生活小问答                                                 |
| [12-dialogue-listen.png](docs/screenshots/12-dialogue-listen.png)     | 对话关：听对话                                             |
| [13-dialogue-choose.png](docs/screenshots/13-dialogue-choose.png)     | 对话关：选回答                                             |
| [14-dialogue-roleplay.png](docs/screenshots/14-dialogue-roleplay.png) | 对话关：开口回答                                           |
| [15-memory-game.png](docs/screenshots/15-memory-game.png)             | 翻翻乐                                                     |
| [16-sticker-book.png](docs/screenshots/16-sticker-book.png)           | 贴纸册                                                     |
| [17-wardrobe.png](docs/screenshots/17-wardrobe.png)                   | 小猫衣橱                                                   |
| [18-wardrobe-try-on.png](docs/screenshots/18-wardrobe-try-on.png)     | 衣橱：试穿皇冠                                             |

## 🚀 快速开始

需要 Node.js >= 20。

```bash
npm install
npm run dev        # 本地开发，浏览器打开终端里显示的地址
npm run build      # 打包到 dist/，是一份纯静态网站
npm run preview    # 本地预览打包结果
npm test           # 测试
```

`dist/` 可以放到任何静态托管上（GitHub Pages、Cloudflare Pages、Nginx、对象存储……）。
跟读要用麦克风，浏览器要求页面通过 **https** 或 **localhost** 打开；没有麦克风时，
孩子大声读出来再点“我读好了”即可。

## 🖥️ 打包成 Mac 应用

用 [Tauri](https://tauri.app/)（Rust）把网页包成一个原生 Mac 应用，双击就能打开，不用开终端、不用联网。
配置在 [`src-tauri/`](src-tauri/)，界面和课程还是同一套网页代码。

需要先装好 Rust（rustup）和 Xcode 命令行工具（`xcode-select --install`）。

```bash
npm install           # 第一次需要，装上 Tauri 命令行
npm run app:dev       # 开发：打开一个桌面窗口，改代码会自动刷新
npm run app:build     # 打包：生成 HiKid.app 和 .dmg
```

打包结果在 `src-tauri/target/release/bundle/` 下的 `macos/HiKid.app` 和 `dmg/` 里。第一次编译要下载和编译 Rust 依赖，会慢几分钟。

- **声音**：录音都打包在应用里，离线也能播放。
- **麦克风**：第一次跟读时 macOS 会询问是否允许使用麦克风（可能连着问两次），点“允许”即可。之后可以在“系统设置 → 隐私与安全性 → 麦克风”里修改。Mac mini 没有内置麦克风，需要外接；没有麦克风时跟读会自动变成“我读好了”。
- **进度自动保存**：每完成一关、一次复习、买一件衣服都会自动写到本机文件
  `~/Library/Application Support/fun.hikid.app/progress.json`，不用手动点保存。退出再打开会接着上次的进度。
  同一个文件夹的 `backups/` 里还会按天留一份备份（保留最近 14 天）。开发版（`npm run app:dev`）和打包版用的是同一个文件。
  想换电脑时，把这个文件夹拷到新电脑的同一位置即可。和浏览器版的进度是分开的。
- **打不开**：自己打包的应用没有经过苹果公证，在别的 Mac 上第一次打开可能提示“无法验证开发者”，右键点应用选“打开”即可。

## 🔊 声音

应用运行时不跑任何模型：有预录音频的台词（`src/assets/voice/qwen-a/*.mp3`）直接播放，
没有的才用设备自带的朗读声音。

改了课程内容或新增台词之后，在 Apple Silicon Mac 上补录：

```bash
npm run voice:lines            # 重新生成台词清单 src/assets/voice/lines.json
bash scripts/record-voice.sh   # 用同一个“甜美小女孩”声音录制缺少的台词，可中断重跑
```

录音用 Qwen3-TTS（mlx-audio），只在开发时跑；生成的 mp3 提交进仓库即可。

## ✏️ 加内容

- **课程**：[src/data/lessons.ts](src/data/lessons.ts)。普通主题岛是 10 个单词、3–4 句短句、几道小问答和 3 组对话，照着现有的岛加一段，再把岛的 id 加进 `ORDER`（决定地图上的顺序）。字母在 `LETTERS`，句型在 `PATTERNS`。
- **衣橱**：物品在 [src/data/wardrobe.ts](src/data/wardrobe.ts)，画法在 [src/components/KittenOutfit.tsx](src/components/KittenOutfit.tsx)。

加完跑 `npm test` 检查内容是否完整，再按上面补录声音。

## 🏗️ 代码结构

React 19 + TypeScript + Vite，没有后端。

```
src/
  data/lessons.ts           课程内容（岛、单词、短句、小问答、对话、字母、句型、关卡）
  data/wardrobe.ts          衣橱物品
  lib/lessonLogic.ts        一关的步骤、星级、小猫的中文提示语
  lib/speech.ts             预录音频 + 系统朗读
  lib/recorder.ts           跟读录音（只在本机）
  lib/progress.ts           进度、复习安排和衣橱（localStorage）
  components/               地图、闯关、小游戏、贴纸册、衣橱、小猫
docs/screenshots/           界面截图
scripts/                    录音脚本
src-tauri/                  Mac 应用外壳（Tauri / Rust）
```

## 📄 许可证

[MIT](LICENSE)
