// Static lesson content: everyday-life English for 6-8 year old beginners.
// Pictures are emoji, so the app needs no image assets and no server.

export type ItemKind = 'word' | 'phrase'

/** One thing to learn: a word or a short everyday sentence. */
export interface Item {
  id: string
  kind: ItemKind
  en: string
  zh: string
  /** The picture: usually an emoji, or text such as "Aa" or "12". */
  emoji: string
  /** Letters: a word that starts with the letter ("A is for apple."). */
  example?: { en: string; emoji: string }
}

/** A life-knowledge question asked in Chinese; the answer is a word or phrase. */
export interface Quiz {
  id: string
  zh: string
  answerId: string
}

/** A two-line everyday exchange: the kitten asks, the child answers. */
export interface Dialogue {
  id: string
  ask: Item
  reply: Item
}

export type LevelKind = 'words' | 'phrases' | 'talk' | 'game' | 'pattern'

export interface Level {
  id: string
  title: string
  icon: string
  kind: LevelKind
  /** Words for 'words' and 'game' levels, phrases for 'phrases', replies for 'talk'. */
  itemIds: string[]
  /** Said instead of the island's intro when this level starts. */
  introZh?: string
  /** Sentence patterns: the sentence with a gap, shown while choosing ("I like ___."). */
  frame?: { en: string; zh: string }
}

/**
 * 'regular' islands follow the usual five levels. 'letters' is the alphabet;
 * 'patterns' teaches sentence patterns with words from other islands.
 */
export type IslandKind = 'regular' | 'letters' | 'patterns'

export interface Island {
  id: string
  kind: IslandKind
  name: string
  emoji: string
  /** Spoken (Chinese) by the kitten when a level on this island starts. */
  introZh: string
  /** Show the Chinese meaning under picture choices (for abstract words). */
  captions: boolean
  words: Item[]
  phrases: Item[]
  quizzes: Quiz[]
  dialogues: Dialogue[]
  levels: Level[]
}

/** New words per 'words' level. */
export const ROUND_SIZE = 5

type Triple = [en: string, zh: string, emoji: string]
type QuizDef = [zh: string, answerEn: string]
/** [question, its Chinese, answer, its Chinese, a picture for the answer] */
type DialogueDef = [askEn: string, askZh: string, replyEn: string, replyZh: string, emoji: string]

interface IslandDef {
  id: string
  name: string
  emoji: string
  introZh: string
  captions?: boolean
  words: Triple[]
  phrases: Triple[]
  quizzes: QuizDef[]
}

// Everyday mini-dialogues, three per island. They reuse the island's words, so a
// child who has played the word levels already knows most of what is said.
const DIALOGUES: Record<string, DialogueDef[]> = {
  animals: [
    ['What is this?', '这是什么？', 'It is a dog.', '这是一只狗。', '🐶'],
    ['Do you like cats?', '你喜欢猫吗？', 'Yes, I do.', '是的，我喜欢。', '👍'],
    ['Is it a pig?', '这是猪吗？', 'No, it is a cow.', '不，这是奶牛。', '🐮']
  ],
  colors: [
    ['What color is it?', '它是什么颜色？', 'It is green.', '它是绿色的。', '🟢'],
    ['What color do you like?', '你喜欢什么颜色？', 'I like pink.', '我喜欢粉色。', '🩷'],
    ['Is it black?', '它是黑色的吗？', 'No, it is white.', '不，它是白色的。', '⚪']
  ],
  numbers: [
    ['How old are you?', '你几岁了？', 'I am seven.', '我七岁了。', '🎂'],
    ['How many apples?', '有几个苹果？', 'Three apples.', '三个苹果。', '🍎'],
    ['Can you count?', '你会数数吗？', 'One, two, three.', '一、二、三。', '🔢']
  ],
  family: [
    ['Who is she?', '她是谁？', 'She is my mom.', '她是我妈妈。', '👩'],
    ['Who is he?', '他是谁？', 'He is my dad.', '他是我爸爸。', '👨'],
    ['Do you have a brother?', '你有哥哥吗？', 'Yes, I do.', '是的，我有。', '👦']
  ],
  food: [
    ['Are you hungry?', '你饿了吗？', 'Yes, I am.', '是的，我饿了。', '😋'],
    ['What do you want?', '你想要什么？', 'I want milk.', '我想要牛奶。', '🥛'],
    ['Do you want some cake?', '你想吃蛋糕吗？', 'No, thank you.', '不用了，谢谢。', '🙅']
  ],
  body: [
    ['What is this?', '这是什么？', 'It is my nose.', '这是我的鼻子。', '👃'],
    ['Are your hands clean?', '你的手干净吗？', 'Yes, they are.', '是的，很干净。', '🙌'],
    ['How many hands?', '有几只手？', 'Two hands.', '两只手。', '✌️']
  ],
  clothes: [
    ['What are you wearing?', '你穿着什么？', 'I am wearing a dress.', '我穿着裙子。', '👗'],
    ['Is this your hat?', '这是你的帽子吗？', 'Yes, it is.', '是的，它是。', '🧢'],
    ['Are you cold?', '你冷吗？', 'Yes, I need a coat.', '是的，我需要外套。', '🧥']
  ],
  home: [
    ['Where is my key?', '我的钥匙在哪里？', 'It is on the chair.', '它在椅子上。', '🪑'],
    ['Who is it?', '是谁呀？', 'It is me.', '是我。', '🙋'],
    ['Is it time for bed?', '该睡觉了吗？', 'Yes, good night.', '是的，晚安。', '🌙']
  ],
  school: [
    ['What is your name?', '你叫什么名字？', 'My name is Lily.', '我叫莉莉。', '📛'],
    ['Do you have a pencil?', '你有铅笔吗？', 'Yes, here you are.', '有，给你。', '✏️'],
    ['May I come in?', '我可以进来吗？', 'Come in, please.', '请进。', '🚪']
  ],
  weather: [
    ['How is the weather?', '天气怎么样？', 'It is sunny.', '今天是晴天。', '☀️'],
    ['Is it raining?', '下雨了吗？', 'Yes, take an umbrella.', '是的，带上雨伞。', '☂️'],
    ['Is it cold today?', '今天冷吗？', 'No, it is hot.', '不，今天很热。', '🥵']
  ],
  traffic: [
    ['How do you go to school?', '你怎么去学校？', 'By bus.', '坐公交车。', '🚌'],
    ['Where are you going?', '你要去哪里？', 'I am going home.', '我要回家。', '🏠'],
    ['Can we go now?', '现在可以走了吗？', 'No, wait. Red light.', '不行，等一下，是红灯。', '🛑']
  ],
  day: [
    ['What are you doing?', '你在做什么？', 'I am reading.', '我在读书。', '📖'],
    ['Is it time to eat?', '该吃饭了吗？', "Yes, let's eat.", '是的，我们吃饭吧。', '🍚'],
    ['Do you want to play?', '你想玩吗？', "Yes, let's play!", '好呀，一起玩吧！', '🎈']
  ],
  manners: [
    ['Thank you.', '谢谢。', 'You are welcome.', '不客气。', '😊'],
    ['I am sorry.', '对不起。', 'That is OK.', '没关系。', '👌'],
    ['Nice to meet you.', '很高兴认识你。', 'Nice to meet you, too.', '我也很高兴认识你。', '🤝']
  ],
  fruit: [
    ['What is this?', '这是什么？', 'It is a pear.', '这是一个梨。', '🍐'],
    ['Do you like carrots?', '你喜欢胡萝卜吗？', 'Yes, I do.', '是的，我喜欢。', '👍'],
    ['Do you want some grapes?', '你想吃葡萄吗？', 'Yes, please.', '好的，谢谢。', '🍇']
  ],
  toys: [
    ['What do you have?', '你有什么？', 'I have a ball.', '我有一个球。', '⚽'],
    ['Can I play with you?', '我能和你一起玩吗？', 'Sure!', '当然可以！', '🤗'],
    ['Is this your robot?', '这是你的机器人吗？', 'Yes, it is.', '是的，它是。', '🤖']
  ],
  shapes: [
    ['What shape is it?', '这是什么形状？', 'It is a circle.', '是圆形。', '⭕'],
    ['Is it big?', '它大吗？', 'Yes, it is big.', '是的，它很大。', '🐘'],
    ['How many stars?', '有几颗星星？', 'Three stars.', '三颗星星。', '🌟']
  ],
  feelings: [
    ['How are you?', '你好吗？', 'I am fine, thank you.', '我很好，谢谢。', '🙂'],
    ['Are you happy?', '你开心吗？', 'Yes, I am happy.', '是的，我很开心。', '😄'],
    ['What is wrong?', '怎么了？', 'I am tired.', '我累了。', '🥱']
  ],
  where: [
    ['Where is the cat?', '猫在哪里？', 'It is under the chair.', '它在椅子下面。', '🪑'],
    ['Where are you?', '你在哪里？', 'I am here.', '我在这里。', '🙋'],
    ['Where is my book?', '我的书在哪里？', 'It is on the desk.', '它在桌子上。', '📚']
  ],
  time: [
    ['What time is it?', '现在几点了？', "It is seven o'clock.", '现在七点了。', '🕖'],
    ['What day is it today?', '今天星期几？', 'It is Sunday.', '今天是星期天。', '🛌'],
    ['See you tomorrow.', '明天见。', 'See you!', '再见！', '👋']
  ],
  jobs: [
    [
      'What do you want to be?',
      '你长大想当什么？',
      'I want to be a pilot.',
      '我想当飞行员。',
      '✈️'
    ],
    ['Who is he?', '他是谁？', 'He is a doctor.', '他是医生。', '🩺'],
    ['What does she do?', '她是做什么的？', 'She is a nurse.', '她是护士。', '💉']
  ],
  numbers2: [
    ['How old is your brother?', '你哥哥几岁了？', 'He is eleven.', '他十一岁了。', '👦'],
    ['How many apples?', '有几个苹果？', 'Fifteen apples.', '十五个苹果。', '🍎'],
    ['Can you count to twenty?', '你能数到二十吗？', 'Yes, I can.', '是的，我能。', '👍']
  ],
  people: [
    ['Are you a boy?', '你是男孩吗？', 'No, I am a girl.', '不，我是女孩。', '👧'],
    ['Who are they?', '他们是谁？', 'They are my friends.', '他们是我的朋友。', '👫'],
    ['Is this your book?', '这是你的书吗？', 'Yes, it is mine.', '是的，是我的。', '📖']
  ],
  actions: [
    ['Can you swim?', '你会游泳吗？', 'Yes, I can.', '是的，我会。', '🏊'],
    ['Can you fly?', '你会飞吗？', "No, I can't.", '不，我不会。', '🙅'],
    ['What can you do?', '你会做什么？', 'I can dance.', '我会跳舞。', '💃']
  ],
  opposites: [
    ['Is it heavy?', '它重吗？', 'Yes, it is heavy.', '是的，它很重。', '🏋️'],
    ['Are you wet?', '你湿了吗？', 'Yes, I need a towel.', '是的，我需要毛巾。', '🛁'],
    ['Is your bag new?', '你的书包是新的吗？', 'Yes, it is new.', '是的，是新的。', '🎒']
  ],
  rooms: [
    ['Where is mom?', '妈妈在哪里？', 'She is in the kitchen.', '她在厨房。', '🍳'],
    ['Where is the cat?', '猫在哪里？', 'It is in the garden.', '它在花园里。', '🌷'],
    ['Is it in the box?', '它在盒子里吗？', 'Yes, it is.', '是的，在里面。', '📦']
  ],
  sea: [
    ['What is in the sea?', '海里有什么？', 'A big whale.', '一头大鲸鱼。', '🐳'],
    [
      'Can you see the crab?',
      '你看见螃蟹了吗？',
      'Yes, it is on the beach.',
      '看见了，它在沙滩上。',
      '🦀'
    ],
    ['Is it a shark?', '那是鲨鱼吗？', 'No, it is a dolphin.', '不，那是海豚。', '🐬']
  ],
  zoo: [
    ['What animal do you like?', '你喜欢什么动物？', 'I like lions.', '我喜欢狮子。', '🦁'],
    ['What does the frog say?', '青蛙怎么叫？', 'Ribbit, ribbit!', '呱呱呱！', '🐸'],
    ['Is the bear big?', '熊大吗？', 'Yes, it is very big.', '是的，它非常大。', '🐻']
  ],
  sports: [
    ['Do you like football?', '你喜欢足球吗？', 'Yes, I do.', '是的，我喜欢。', '👍'],
    ['Can you play ping-pong?', '你会打乒乓球吗？', 'Yes, I can.', '是的，我会。', '🏓'],
    ['Who wins?', '谁赢了？', 'I win!', '我赢了！', '🏆']
  ],
  nature: [
    ['What is that?', '那是什么？', 'It is a big mountain.', '那是一座大山。', '⛰️'],
    ['Where are the fish?', '鱼在哪里？', 'They are in the river.', '它们在河里。', '🏞️'],
    ['Is it a leaf?', '这是树叶吗？', 'Yes, a red leaf.', '是的，一片红叶子。', '🍁']
  ],
  festivals: [
    ['Happy New Year!', '新年快乐！', 'Happy New Year to you!', '也祝你新年快乐！', '🎊'],
    ['What is this?', '这是什么？', 'It is a gift for you.', '这是给你的礼物。', '🎁'],
    ['Do you like dumplings?', '你喜欢饺子吗？', 'Yes, they are yummy!', '喜欢，太好吃了！', '🥟']
  ],
  outing: [
    ['Can I help you?', '需要帮忙吗？', 'I want an ice cream.', '我想要一个冰淇淋。', '🍦'],
    ['How much is it?', '这个多少钱？', 'Five yuan.', '五块钱。', '💵'],
    ['Where is the toilet?', '厕所在哪里？', 'It is over there.', '在那边。', '👉']
  ]
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function island(def: IslandDef): Island {
  const { id } = def
  const words: Item[] = def.words.map(([en, zh, emoji]) => ({
    id: `${id}.${slug(en)}`,
    kind: 'word',
    en,
    zh,
    emoji
  }))
  const phrases: Item[] = def.phrases.map(([en, zh, emoji], i) => ({
    id: `${id}.p${i + 1}`,
    kind: 'phrase',
    en,
    zh,
    emoji
  }))
  const all = [...words, ...phrases]
  const quizzes: Quiz[] = def.quizzes.map(([zh, answerEn], i) => {
    const answer = all.find((x) => x.en === answerEn)
    if (!answer) throw new Error(`Quiz answer "${answerEn}" not found on island ${id}`)
    return { id: `${id}.q${i + 1}`, zh, answerId: answer.id }
  })
  const dialogues: Dialogue[] = (DIALOGUES[id] ?? []).map(
    ([askEn, askZh, replyEn, replyZh, emoji], i) => ({
      id: `${id}.d${i + 1}`,
      ask: { id: `${id}.d${i + 1}.ask`, kind: 'phrase', en: askEn, zh: askZh, emoji: '🐱' },
      reply: { id: `${id}.d${i + 1}.reply`, kind: 'phrase', en: replyEn, zh: replyZh, emoji }
    })
  )
  const wordIds = words.map((w) => w.id)
  const levels: Level[] = [
    { id: `${id}-1`, title: '第 1 关', icon: '🌱', kind: 'words', itemIds: wordIds.slice(0, 5) },
    { id: `${id}-2`, title: '第 2 关', icon: '🌿', kind: 'words', itemIds: wordIds.slice(5, 10) },
    {
      id: `${id}-3`,
      title: '说一说',
      icon: '💬',
      kind: 'phrases',
      itemIds: phrases.map((p) => p.id)
    },
    {
      id: `${id}-talk`,
      title: '对话关',
      icon: '🗣️',
      kind: 'talk',
      itemIds: dialogues.map((d) => d.reply.id)
    },
    { id: `${id}-4`, title: '游戏关', icon: '🎮', kind: 'game', itemIds: wordIds }
  ]
  return {
    id,
    kind: 'regular',
    name: def.name,
    emoji: def.emoji,
    introZh: def.introZh,
    captions: def.captions ?? false,
    words,
    phrases,
    quizzes,
    dialogues,
    levels
  }
}

const REGULAR_ISLANDS: Island[] = [
  island({
    id: 'animals',
    name: '动物岛',
    emoji: '🐾',
    introZh: '我们来认识小动物吧！',
    words: [
      ['cat', '猫', '🐱'],
      ['dog', '狗', '🐶'],
      ['bird', '鸟', '🐦'],
      ['fish', '鱼', '🐟'],
      ['rabbit', '兔子', '🐰'],
      ['pig', '猪', '🐷'],
      ['duck', '鸭子', '🦆'],
      ['cow', '奶牛', '🐮'],
      ['monkey', '猴子', '🐵'],
      ['panda', '熊猫', '🐼']
    ],
    phrases: [
      ['I like cats.', '我喜欢猫。', '😻'],
      ['Look, a bird!', '看，一只鸟！', '👀'],
      ['Feed the fish.', '喂喂小鱼。', '🐠']
    ],
    quizzes: [
      ['谁会汪汪叫？', 'dog'],
      ['谁的耳朵长长的，爱吃胡萝卜？', 'rabbit'],
      ['谁是我们的国宝，爱吃竹子？', 'panda'],
      ['谁会嘎嘎叫，还会游泳？', 'duck']
    ]
  }),
  island({
    id: 'colors',
    name: '颜色岛',
    emoji: '🎨',
    introZh: '我们来认识颜色吧！',
    words: [
      ['red', '红色', '🔴'],
      ['blue', '蓝色', '🔵'],
      ['yellow', '黄色', '🟡'],
      ['green', '绿色', '🟢'],
      ['orange', '橙色', '🟠'],
      ['purple', '紫色', '🟣'],
      ['black', '黑色', '⚫'],
      ['white', '白色', '⚪'],
      ['pink', '粉色', '🩷'],
      ['brown', '棕色', '🟤']
    ],
    phrases: [
      ['It is red.', '它是红色的。', '🍎'],
      ['I like blue.', '我喜欢蓝色。', '💙'],
      ['What color is it?', '它是什么颜色？', '❓']
    ],
    quizzes: [
      ['香蕉是什么颜色？', 'yellow'],
      ['小草是什么颜色？', 'green'],
      ['雪是什么颜色？', 'white'],
      ['过马路的时候，什么颜色的灯亮了要停下来？', 'red']
    ]
  }),
  island({
    id: 'numbers',
    name: '数字岛',
    emoji: '🔢',
    introZh: '我们来数一数吧！',
    words: [
      ['one', '一', '1️⃣'],
      ['two', '二', '2️⃣'],
      ['three', '三', '3️⃣'],
      ['four', '四', '4️⃣'],
      ['five', '五', '5️⃣'],
      ['six', '六', '6️⃣'],
      ['seven', '七', '7️⃣'],
      ['eight', '八', '8️⃣'],
      ['nine', '九', '9️⃣'],
      ['ten', '十', '🔟']
    ],
    phrases: [
      ['I am seven.', '我七岁了。', '🎂'],
      ['How many?', '有多少个？', '🤔'],
      ['One, two, three, go!', '一、二、三，出发！', '🏁']
    ],
    quizzes: [
      ['一只手有几根手指？', 'five'],
      ['小猫有几条腿？', 'four'],
      ['一个星期有几天？', 'seven'],
      ['你有几只眼睛？', 'two']
    ]
  }),
  island({
    id: 'family',
    name: '家人岛',
    emoji: '👨‍👩‍👧',
    introZh: '我们来认识家人吧！',
    captions: true,
    words: [
      ['mom', '妈妈', '👩'],
      ['dad', '爸爸', '👨'],
      ['baby', '宝宝', '👶'],
      ['grandma', '奶奶', '👵'],
      ['grandpa', '爷爷', '👴'],
      ['brother', '哥哥', '👦'],
      ['sister', '姐姐', '👧'],
      ['family', '一家人', '👨‍👩‍👧'],
      ['friend', '朋友', '🤝'],
      ['home', '家', '🏠']
    ],
    phrases: [
      ['I love you.', '我爱你。', '❤️'],
      ['This is my mom.', '这是我妈妈。', '👩‍👧'],
      ['Good night.', '晚安。', '🌙']
    ],
    quizzes: [
      ['爸爸的妈妈是谁？', 'grandma'],
      ['爸爸的爸爸是谁？', 'grandpa'],
      ['放学以后，我们回到哪里？', 'home'],
      ['睡觉前，要对家人说什么？', 'Good night.']
    ]
  }),
  island({
    id: 'food',
    name: '美食岛',
    emoji: '🍎',
    introZh: '我们来看看好吃的吧！',
    words: [
      ['apple', '苹果', '🍎'],
      ['banana', '香蕉', '🍌'],
      ['egg', '鸡蛋', '🥚'],
      ['milk', '牛奶', '🥛'],
      ['rice', '米饭', '🍚'],
      ['bread', '面包', '🍞'],
      ['water', '水', '💧'],
      ['noodles', '面条', '🍜'],
      ['cake', '蛋糕', '🍰'],
      ['juice', '果汁', '🧃']
    ],
    phrases: [
      ['I am hungry.', '我饿了。', '😋'],
      ['I am thirsty.', '我渴了。', '🚰'],
      ['Yummy!', '真好吃！', '😍']
    ],
    quizzes: [
      ['口渴了，喝什么最健康？', 'water'],
      ['小猴子最爱吃什么？', 'banana'],
      ['过生日的时候，要吃什么？', 'cake'],
      ['母鸡下的是什么？', 'egg'],
      ['肚子饿了，用英语怎么说？', 'I am hungry.']
    ]
  }),
  island({
    id: 'body',
    name: '身体岛',
    emoji: '🧒',
    introZh: '我们来认识自己的身体吧！',
    words: [
      ['eye', '眼睛', '👁️'],
      ['ear', '耳朵', '👂'],
      ['nose', '鼻子', '👃'],
      ['mouth', '嘴巴', '👄'],
      ['hand', '手', '✋'],
      ['foot', '脚', '🦶'],
      ['leg', '腿', '🦵'],
      ['tooth', '牙齿', '🦷'],
      ['arm', '手臂', '💪'],
      ['face', '脸', '😊']
    ],
    phrases: [
      ['Wash your hands.', '洗洗手。', '🧼'],
      ['Brush your teeth.', '刷刷牙。', '🪥'],
      ['Clap your hands.', '拍拍手。', '👏']
    ],
    quizzes: [
      ['我们用什么看东西？', 'eye'],
      ['我们用什么听声音？', 'ear'],
      ['我们用什么闻花香？', 'nose'],
      ['吃饭前，要先做什么？', 'Wash your hands.'],
      ['睡觉前，要做什么保护牙齿？', 'Brush your teeth.']
    ]
  }),
  island({
    id: 'clothes',
    name: '衣服岛',
    emoji: '👕',
    introZh: '我们来看看穿的衣服吧！',
    words: [
      ['T-shirt', 'T恤', '👕'],
      ['pants', '裤子', '👖'],
      ['dress', '裙子', '👗'],
      ['shoes', '鞋子', '👟'],
      ['socks', '袜子', '🧦'],
      ['hat', '帽子', '🧢'],
      ['coat', '外套', '🧥'],
      ['gloves', '手套', '🧤'],
      ['scarf', '围巾', '🧣'],
      ['glasses', '眼镜', '👓']
    ],
    phrases: [
      ['Put on your shoes.', '穿上鞋子。', '👟'],
      ['Take off your hat.', '脱下帽子。', '🎩'],
      ['Get dressed.', '穿好衣服。', '👚']
    ],
    quizzes: [
      ['天冷了，手上戴什么？', 'gloves'],
      ['太阳很晒，头上戴什么？', 'hat'],
      ['穿鞋之前，脚上先穿什么？', 'socks'],
      ['冬天，脖子上围什么？', 'scarf']
    ]
  }),
  island({
    id: 'home',
    name: '我的家',
    emoji: '🏠',
    introZh: '我们来看看家里有什么吧！',
    words: [
      ['bed', '床', '🛏️'],
      ['chair', '椅子', '🪑'],
      ['door', '门', '🚪'],
      ['window', '窗户', '🪟'],
      ['light', '灯', '💡'],
      ['clock', '钟', '⏰'],
      ['TV', '电视', '📺'],
      ['phone', '电话', '📱'],
      ['key', '钥匙', '🔑'],
      ['cup', '杯子', '☕']
    ],
    phrases: [
      ['Open the door.', '开门。', '🚪'],
      ['Turn off the light.', '关灯。', '🌃'],
      ['Go to bed.', '上床睡觉。', '😴']
    ],
    quizzes: [
      ['困了，要去哪里睡觉？', 'bed'],
      ['回到家，用什么开门？', 'key'],
      ['想知道现在几点，要看什么？', 'clock'],
      ['离开房间的时候，要记得做什么？', 'Turn off the light.']
    ]
  }),
  island({
    id: 'school',
    name: '学校岛',
    emoji: '🏫',
    introZh: '我们一起去上学吧！',
    words: [
      ['book', '书', '📖'],
      ['pencil', '铅笔', '✏️'],
      ['pen', '钢笔', '🖊️'],
      ['bag', '书包', '🎒'],
      ['ruler', '尺子', '📏'],
      ['scissors', '剪刀', '✂️'],
      ['crayon', '蜡笔', '🖍️'],
      ['paper', '纸', '📄'],
      ['teacher', '老师', '🧑‍🏫'],
      ['school', '学校', '🏫']
    ],
    phrases: [
      ['Good morning.', '早上好。', '🌅'],
      ['Sit down.', '请坐下。', '🪑'],
      ['Stand up.', '起立。', '🧍'],
      ['Raise your hand.', '举手。', '🙋']
    ],
    quizzes: [
      ['上学的时候，用什么装书？', 'bag'],
      ['画直线要用什么？', 'ruler'],
      ['想回答问题，要先做什么？', 'Raise your hand.'],
      ['早上见到老师，要说什么？', 'Good morning.']
    ]
  }),
  island({
    id: 'weather',
    name: '天气岛',
    emoji: '🌤️',
    introZh: '我们来看看天气吧！',
    words: [
      ['sun', '太阳', '☀️'],
      ['rain', '雨', '🌧️'],
      ['wind', '风', '🌬️'],
      ['snow', '雪', '❄️'],
      ['moon', '月亮', '🌙'],
      ['star', '星星', '⭐'],
      ['rainbow', '彩虹', '🌈'],
      ['umbrella', '雨伞', '☂️'],
      ['hot', '热', '🥵'],
      ['cold', '冷', '🥶']
    ],
    phrases: [
      ['It is sunny.', '今天是晴天。', '😎'],
      ['It is raining.', '下雨了。', '☔'],
      ['It is windy.', '刮风了。', '🍃']
    ],
    quizzes: [
      ['下雨天出门，要带什么？', 'umbrella'],
      ['晚上，天上弯弯的是什么？', 'moon'],
      ['下雨以后，天上的七色桥是什么？', 'rainbow'],
      ['冬天，从天上飘下来白白的是什么？', 'snow']
    ]
  }),
  island({
    id: 'traffic',
    name: '出行岛',
    emoji: '🚦',
    introZh: '我们出发去旅行吧！',
    words: [
      ['car', '小汽车', '🚗'],
      ['bus', '公交车', '🚌'],
      ['bike', '自行车', '🚲'],
      ['train', '火车', '🚆'],
      ['plane', '飞机', '✈️'],
      ['boat', '船', '⛵'],
      ['taxi', '出租车', '🚕'],
      ['subway', '地铁', '🚇'],
      ['road', '马路', '🛣️'],
      ['traffic light', '红绿灯', '🚦']
    ],
    phrases: [
      ['Red light, stop.', '红灯停。', '🛑'],
      ['Green light, go.', '绿灯行。', '🟢'],
      ['Buckle up.', '系好安全带。', '💺']
    ],
    quizzes: [
      ['过马路的时候，要看什么？', 'traffic light'],
      ['在天上飞的是什么？', 'plane'],
      ['坐上小汽车，要先做什么？', 'Buckle up.'],
      ['看到红灯，要怎么做？', 'Red light, stop.']
    ]
  }),
  island({
    id: 'day',
    name: '一天岛',
    emoji: '⏰',
    introZh: '我们来看看一天要做什么吧！',
    captions: true,
    words: [
      ['eat', '吃', '🍽️'],
      ['drink', '喝', '🥤'],
      ['sleep', '睡觉', '😴'],
      ['wash', '洗', '🧼'],
      ['play', '玩', '⚽'],
      ['read', '读书', '📖'],
      ['run', '跑', '🏃'],
      ['walk', '走路', '🚶'],
      ['sing', '唱歌', '🎤'],
      ['draw', '画画', '🎨']
    ],
    phrases: [
      ['Get up.', '起床啦。', '🌞'],
      ['Time to eat.', '吃饭啦。', '🍚'],
      ["Let's play!", '一起玩吧！', '🎈']
    ],
    quizzes: [
      ['困了，要做什么？', 'sleep'],
      ['手脏了，要做什么？', 'wash'],
      ['口渴了，要做什么？', 'drink'],
      ['早上闹钟响了，要做什么？', 'Get up.']
    ]
  }),
  island({
    id: 'manners',
    name: '礼貌岛',
    emoji: '🌟',
    introZh: '我们来做有礼貌的小朋友吧！',
    captions: true,
    words: [
      ['hello', '你好', '👋'],
      ['goodbye', '再见', '🙋'],
      ['please', '请', '🤲'],
      ['thank you', '谢谢', '🙏'],
      ['sorry', '对不起', '🙇'],
      ['yes', '是的', '✅'],
      ['no', '不', '❌'],
      ['OK', '好的', '👌'],
      ['help', '帮忙', '🆘'],
      ['share', '分享', '🍬']
    ],
    phrases: [
      ['Excuse me.', '打扰一下。', '☝️'],
      ['You are welcome.', '不客气。', '😊'],
      ['How are you?', '你好吗？', '🤗']
    ],
    quizzes: [
      ['别人帮助了你，要说什么？', 'thank you'],
      ['不小心撞到别人，要说什么？', 'sorry'],
      ['和朋友分开的时候，要说什么？', 'goodbye'],
      ['别人对你说谢谢，你要说什么？', 'You are welcome.']
    ]
  }),
  island({
    id: 'fruit',
    name: '果蔬岛',
    emoji: '🍓',
    introZh: '我们来认识水果和蔬菜吧！',
    words: [
      ['strawberry', '草莓', '🍓'],
      ['grape', '葡萄', '🍇'],
      ['watermelon', '西瓜', '🍉'],
      ['pear', '梨', '🍐'],
      ['peach', '桃子', '🍑'],
      ['tomato', '西红柿', '🍅'],
      ['carrot', '胡萝卜', '🥕'],
      ['potato', '土豆', '🥔'],
      ['corn', '玉米', '🌽'],
      ['onion', '洋葱', '🧅']
    ],
    phrases: [
      ['I like grapes.', '我喜欢葡萄。', '😋'],
      ['Eat your vegetables.', '要吃蔬菜哦。', '🥗'],
      ['It is sweet.', '它是甜的。', '🍬']
    ],
    quizzes: [
      ['小兔子最爱吃什么？', 'carrot'],
      ['夏天吃的，绿皮红瓤的大水果是什么？', 'watermelon'],
      ['一粒一粒金黄色，长在棒子上的是什么？', 'corn'],
      ['切的时候会让人流眼泪的是什么？', 'onion']
    ]
  }),
  island({
    id: 'toys',
    name: '玩具岛',
    emoji: '🧸',
    introZh: '我们来看看好玩的玩具吧！',
    words: [
      ['ball', '球', '⚽'],
      ['doll', '娃娃', '🪆'],
      ['kite', '风筝', '🪁'],
      ['robot', '机器人', '🤖'],
      ['teddy bear', '小熊', '🧸'],
      ['balloon', '气球', '🎈'],
      ['puzzle', '拼图', '🧩'],
      ['blocks', '积木', '🧱'],
      ['drum', '鼓', '🥁'],
      ['yo-yo', '溜溜球', '🪀']
    ],
    phrases: [
      ['Let me try.', '让我试试。', '🙋'],
      ['It is my turn.', '轮到我了。', '☝️'],
      ['Put away your toys.', '把玩具收好。', '📦']
    ],
    quizzes: [
      ['可以拍、可以踢，圆圆的是什么？', 'ball'],
      ['用线牵着，飞在天上的是什么？', 'kite'],
      ['一块一块搭起来盖房子的玩具是什么？', 'blocks'],
      ['玩完玩具以后，要做什么？', 'Put away your toys.']
    ]
  }),
  island({
    id: 'shapes',
    name: '形状岛',
    emoji: '🔷',
    introZh: '我们来认识形状和大小吧！',
    captions: true,
    words: [
      ['circle', '圆形', '⭕'],
      ['square', '正方形', '🟦'],
      ['triangle', '三角形', '🔺'],
      ['star', '星形', '⭐'],
      ['heart', '爱心', '❤️'],
      ['big', '大', '🐘'],
      ['small', '小', '🐭'],
      ['long', '长', '🐍'],
      ['short', '短', '🐛'],
      ['round', '圆圆的', '🏀']
    ],
    phrases: [
      ['It is big.', '它很大。', '🐳'],
      ['It is small.', '它很小。', '🐞'],
      ['Draw a circle.', '画一个圆。', '🖍️']
    ],
    quizzes: [
      ['车轮是什么形状？', 'circle'],
      ['大象的个子是大还是小？', 'big'],
      ['小蚂蚁是大还是小？', 'small'],
      ['天上一闪一闪的，是什么形状？', 'star']
    ]
  }),
  island({
    id: 'feelings',
    name: '心情岛',
    emoji: '😊',
    introZh: '我们来说说自己的心情吧！',
    captions: true,
    words: [
      ['happy', '开心', '😄'],
      ['sad', '难过', '😢'],
      ['angry', '生气', '😠'],
      ['scared', '害怕', '😨'],
      ['tired', '累', '🥱'],
      ['sleepy', '困', '😴'],
      ['sick', '生病', '🤒'],
      ['shy', '害羞', '😳'],
      ['excited', '兴奋', '🤩'],
      ['fine', '很好', '🙂']
    ],
    phrases: [
      ['I am happy.', '我很开心。', '🥳'],
      ['Are you OK?', '你还好吗？', '🫶'],
      ["Don't cry.", '别哭。', '🤧']
    ],
    quizzes: [
      ['收到礼物的时候，心情是怎样的？', 'happy'],
      ['玩了一整天，身体感觉怎样？', 'tired'],
      ['发烧咳嗽，是怎么了？', 'sick'],
      ['看到朋友哭了，可以问他什么？', 'Are you OK?']
    ]
  }),
  island({
    id: 'where',
    name: '方位岛',
    emoji: '🧭',
    introZh: '我们来学学东西在哪里吧！',
    captions: true,
    words: [
      ['up', '上', '⬆️'],
      ['down', '下', '⬇️'],
      ['left', '左', '⬅️'],
      ['right', '右', '➡️'],
      ['in', '里面', '📥'],
      ['out', '外面', '📤'],
      ['on', '上面', '🔝'],
      ['under', '下面', '⤵️'],
      ['here', '这里', '📍'],
      ['there', '那里', '👉']
    ],
    phrases: [
      ['Come here.', '过来这里。', '🤙'],
      ['Turn left.', '向左转。', '↩️'],
      ['It is under the bed.', '它在床下面。', '🛏️']
    ],
    quizzes: [
      ['电梯往高处走，是往哪里？', 'up'],
      ['太阳下山，是往哪里走？', 'down'],
      ['小鱼住在水的哪里？', 'in'],
      ['妈妈叫你到她身边，会说什么？', 'Come here.']
    ]
  }),
  island({
    id: 'time',
    name: '时间岛',
    emoji: '📅',
    introZh: '我们来认识时间吧！',
    captions: true,
    words: [
      ['morning', '早上', '🌅'],
      ['afternoon', '下午', '☀️'],
      ['evening', '傍晚', '🌇'],
      ['night', '晚上', '🌃'],
      ['today', '今天', '📅'],
      ['tomorrow', '明天', '⏭️'],
      ['yesterday', '昨天', '⏮️'],
      ['week', '星期', '🗓️'],
      ['Sunday', '星期天', '🛌'],
      ['birthday', '生日', '🎂']
    ],
    phrases: [
      ['Time to go.', '该走啦。', '⏰'],
      ['See you tomorrow.', '明天见。', '👋'],
      ['Happy birthday!', '生日快乐！', '🎉']
    ],
    quizzes: [
      ['太阳刚刚升起来，是什么时候？', 'morning'],
      ['天黑了，星星出来了，是什么时候？', 'night'],
      ['今天过完了，接下来是哪一天？', 'tomorrow'],
      ['朋友过生日，要对他说什么？', 'Happy birthday!']
    ]
  }),
  island({
    id: 'jobs',
    name: '职业岛',
    emoji: '🧑‍🚒',
    introZh: '我们来认识各种各样的工作吧！',
    captions: true,
    words: [
      ['doctor', '医生', '🧑‍⚕️'],
      ['nurse', '护士', '💉'],
      ['police officer', '警察', '👮'],
      ['firefighter', '消防员', '🧑‍🚒'],
      ['cook', '厨师', '🧑‍🍳'],
      ['farmer', '农民', '🧑‍🌾'],
      ['driver', '司机', '🚌'],
      ['pilot', '飞行员', '🧑‍✈️'],
      ['singer', '歌手', '🧑‍🎤'],
      ['painter', '画家', '🧑‍🎨']
    ],
    phrases: [
      ['I want to be a doctor.', '我想当医生。', '🩺'],
      ['He is a cook.', '他是厨师。', '🍳'],
      ['Ask for help.', '请别人帮忙。', '🆘']
    ],
    quizzes: [
      ['生病了，要找谁看病？', 'doctor'],
      ['着火了，谁来灭火？', 'firefighter'],
      ['谁在厨房里做好吃的饭菜？', 'cook'],
      ['谁开飞机？', 'pilot']
    ]
  }),
  island({
    id: 'outing',
    name: '外出岛',
    emoji: '🛒',
    introZh: '我们去公园和超市逛一逛吧！',
    words: [
      ['park', '公园', '🏞️'],
      ['tree', '树', '🌳'],
      ['flower', '花', '🌸'],
      ['slide', '滑梯', '🛝'],
      ['shop', '商店', '🏪'],
      ['cart', '购物车', '🛒'],
      ['money', '钱', '💰'],
      ['ticket', '票', '🎫'],
      ['toilet', '厕所', '🚻'],
      ['ice cream', '冰淇淋', '🍦']
    ],
    phrases: [
      ['How much is it?', '这个多少钱？', '🏷️'],
      ['I want this one.', '我想要这个。', '👉'],
      ['Wait in line.', '排队等一等。', '🧍']
    ],
    quizzes: [
      ['买东西的时候，要用什么付？', 'money'],
      ['在超市里，用什么推着装东西？', 'cart'],
      ['想上厕所，要找什么地方？', 'toilet'],
      ['人很多的时候，买东西要怎么做？', 'Wait in line.']
    ]
  }),
  island({
    id: 'numbers2',
    name: '数字岛二',
    emoji: '🧮',
    introZh: '我们接着数到二十吧！',
    words: [
      ['eleven', '十一', '11'],
      ['twelve', '十二', '12'],
      ['thirteen', '十三', '13'],
      ['fourteen', '十四', '14'],
      ['fifteen', '十五', '15'],
      ['sixteen', '十六', '16'],
      ['seventeen', '十七', '17'],
      ['eighteen', '十八', '18'],
      ['nineteen', '十九', '19'],
      ['twenty', '二十', '20']
    ],
    phrases: [
      ['I have twelve pencils.', '我有十二支铅笔。', '✏️'],
      ['Count to twenty.', '数到二十。', '🔢'],
      ['How many birds?', '有几只鸟？', '🐦']
    ],
    quizzes: [
      ['十加一是多少？', 'eleven'],
      ['一年有几个月？', 'twelve'],
      ['十五再加一是多少？', 'sixteen'],
      ['十个手指加十个脚趾，一共有多少个？', 'twenty']
    ]
  }),
  island({
    id: 'people',
    name: '我和你',
    emoji: '🧑‍🤝‍🧑',
    introZh: '我们来学说我、你、他、她吧！',
    captions: true,
    words: [
      ['I', '我', '🙋'],
      ['you', '你', '🫵'],
      ['he', '他', '👦'],
      ['she', '她', '👧'],
      ['it', '它', '🐶'],
      ['we', '我们', '👫'],
      ['they', '他们', '👥'],
      ['this', '这个', '👇'],
      ['that', '那个', '👉'],
      ['who', '谁', '🤔']
    ],
    phrases: [
      ['I am a boy.', '我是男孩。', '👦'],
      ['I am a girl.', '我是女孩。', '👧'],
      ['We are friends.', '我们是朋友。', '🤝']
    ],
    quizzes: [
      ['说自己的时候，用哪个词？', 'I'],
      ['说一个女孩子，用哪个词？', 'she'],
      ['说一个男孩子，用哪个词？', 'he'],
      ['想问是谁，用哪个词？', 'who']
    ]
  }),
  island({
    id: 'actions',
    name: '动作岛',
    emoji: '🤸',
    introZh: '我们来学动一动吧！',
    captions: true,
    words: [
      ['jump', '跳', '🦘'],
      ['swim', '游泳', '🏊'],
      ['fly', '飞', '🦅'],
      ['climb', '爬', '🧗'],
      ['dance', '跳舞', '💃'],
      ['kick', '踢', '🦵'],
      ['throw', '扔', '🤾'],
      ['catch', '接住', '🧤'],
      ['sit', '坐', '🪑'],
      ['stand', '站', '🧍']
    ],
    phrases: [
      ['Jump high!', '跳得高高的！', '🐸'],
      ["Let's swim.", '我们去游泳吧。', '🌊'],
      ['Catch the ball!', '接住球！', '⚾']
    ],
    quizzes: [
      ['小鸟会做什么？', 'fly'],
      ['鱼在水里会做什么？', 'swim'],
      ['袋鼠最会做什么？', 'jump'],
      ['小猴子怎么上树？', 'climb']
    ]
  }),
  island({
    id: 'opposites',
    name: '反义词岛',
    emoji: '⚖️',
    introZh: '我们来学一对一对的词吧！',
    captions: true,
    words: [
      ['fast', '快', '🐆'],
      ['slow', '慢', '🐢'],
      ['tall', '高', '🦒'],
      ['heavy', '重', '🏋️'],
      ['light', '轻', '🪶'],
      ['loud', '大声', '📢'],
      ['quiet', '安静', '🤫'],
      ['wet', '湿', '💦'],
      ['dry', '干', '🌵'],
      ['new', '新', '🆕']
    ],
    phrases: [
      ['The rabbit is fast.', '兔子跑得快。', '🐇'],
      ['The turtle is slow.', '乌龟爬得慢。', '🐢'],
      ['Be quiet, please.', '请安静。', '🤫']
    ],
    quizzes: [
      ['乌龟走路是快还是慢？', 'slow'],
      ['长颈鹿的个子怎么样？', 'tall'],
      ['在图书馆里要怎么样？', 'quiet'],
      ['羽毛是轻还是重？', 'light']
    ]
  }),
  island({
    id: 'rooms',
    name: '房间岛',
    emoji: '🛋️',
    introZh: '我们去家里的每个房间看看吧！',
    captions: true,
    words: [
      ['kitchen', '厨房', '🍳'],
      ['bathroom', '卫生间', '🛁'],
      ['bedroom', '卧室', '🛌'],
      ['living room', '客厅', '🛋️'],
      ['garden', '花园', '🌷'],
      ['table', '桌子', '🍽️'],
      ['box', '盒子', '📦'],
      ['mirror', '镜子', '🪞'],
      ['toothbrush', '牙刷', '🪥'],
      ['soap', '肥皂', '🧼']
    ],
    phrases: [
      ['Wash your face.', '洗洗脸。', '🚿'],
      ['Look in the mirror.', '照照镜子。', '🪞'],
      ['Clean your room.', '打扫你的房间。', '🧹']
    ],
    quizzes: [
      ['在哪里做饭？', 'kitchen'],
      ['在哪里洗澡？', 'bathroom'],
      ['刷牙要用什么？', 'toothbrush'],
      ['洗手要用什么？', 'soap']
    ]
  }),
  island({
    id: 'sea',
    name: '海洋岛',
    emoji: '🌊',
    introZh: '我们去海边玩吧！',
    words: [
      ['sea', '大海', '🌊'],
      ['beach', '沙滩', '🏖️'],
      ['shell', '贝壳', '🐚'],
      ['crab', '螃蟹', '🦀'],
      ['whale', '鲸鱼', '🐳'],
      ['shark', '鲨鱼', '🦈'],
      ['octopus', '章鱼', '🐙'],
      ['turtle', '海龟', '🐢'],
      ['dolphin', '海豚', '🐬'],
      ['jellyfish', '水母', '🪼']
    ],
    phrases: [
      ['I see a whale.', '我看见一头鲸鱼。', '👀'],
      ["Let's go to the beach.", '我们去沙滩吧。', '⛱️'],
      ['The sea is blue.', '大海是蓝色的。', '💙']
    ],
    quizzes: [
      ['谁有八条腿，还会喷墨汁？', 'octopus'],
      ['谁横着走路，有两只大钳子？', 'crab'],
      ['海里最大的动物是谁？', 'whale'],
      ['在沙滩上可以捡到什么？', 'shell']
    ]
  }),
  island({
    id: 'zoo',
    name: '动物乐园',
    emoji: '🦁',
    introZh: '我们去动物园看更多的动物吧！',
    words: [
      ['horse', '马', '🐴'],
      ['sheep', '羊', '🐑'],
      ['chicken', '鸡', '🐔'],
      ['frog', '青蛙', '🐸'],
      ['bee', '蜜蜂', '🐝'],
      ['tiger', '老虎', '🐯'],
      ['lion', '狮子', '🦁'],
      ['elephant', '大象', '🐘'],
      ['giraffe', '长颈鹿', '🦒'],
      ['bear', '熊', '🐻']
    ],
    phrases: [
      ['Look at the lion!', '看那只狮子！', '👀'],
      ['The elephant is big.', '大象很大。', '🐘'],
      ['I like tigers.', '我喜欢老虎。', '🐯']
    ],
    quizzes: [
      ['谁的脖子最长？', 'giraffe'],
      ['谁会采花蜜？', 'bee'],
      ['谁有长长的鼻子？', 'elephant'],
      ['谁每天早上喔喔叫？', 'chicken']
    ]
  }),
  island({
    id: 'sports',
    name: '运动岛',
    emoji: '🏅',
    introZh: '我们一起来运动吧！',
    captions: true,
    words: [
      ['football', '足球', '⚽'],
      ['basketball', '篮球', '🏀'],
      ['ping-pong', '乒乓球', '🏓'],
      ['badminton', '羽毛球', '🏸'],
      ['tennis', '网球', '🎾'],
      ['baseball', '棒球', '⚾'],
      ['skating', '滑冰', '⛸️'],
      ['skiing', '滑雪', '⛷️'],
      ['swimming', '游泳', '🏊'],
      ['win', '赢', '🏆']
    ],
    phrases: [
      ["Let's play football.", '我们去踢足球吧。', '🥅'],
      ['Well done!', '做得好！', '👏'],
      ['I win!', '我赢了！', '🥇']
    ],
    quizzes: [
      ['用脚踢的球是什么？', 'football'],
      ['冬天在冰上玩什么？', 'skating'],
      ['用球拍打羽毛做的球，是什么运动？', 'badminton'],
      ['朋友做得很好，要对他说什么？', 'Well done!']
    ]
  }),
  island({
    id: 'nature',
    name: '自然岛',
    emoji: '🏔️',
    introZh: '我们去大自然里走一走吧！',
    words: [
      ['mountain', '山', '⛰️'],
      ['river', '河', '🏞️'],
      ['forest', '森林', '🌲'],
      ['cloud', '云', '☁️'],
      ['sky', '天空', '🌤️'],
      ['grass', '草', '🌱'],
      ['leaf', '树叶', '🍁'],
      ['rock', '石头', '🪨'],
      ['fire', '火', '🔥'],
      ['earth', '地球', '🌍']
    ],
    phrases: [
      ['The sky is blue.', '天空是蓝色的。', '💙'],
      ["Don't play with fire.", '不要玩火。', '🚫'],
      ['Save water.', '节约用水。', '🚰']
    ],
    quizzes: [
      ['我们住的星球叫什么？', 'earth'],
      ['天上白白软软的是什么？', 'cloud'],
      ['很多很多树长在一起，叫什么？', 'forest'],
      ['火很危险，我们要记住什么？', "Don't play with fire."]
    ]
  }),
  island({
    id: 'festivals',
    name: '节日岛',
    emoji: '🏮',
    introZh: '我们一起过节吧！',
    captions: true,
    words: [
      ['Spring Festival', '春节', '🏮'],
      ['red packet', '红包', '🧧'],
      ['dumplings', '饺子', '🥟'],
      ['fireworks', '烟花', '🎆'],
      ['mooncake', '月饼', '🥮'],
      ['gift', '礼物', '🎁'],
      ['party', '派对', '🎉'],
      ['Christmas', '圣诞节', '🎄'],
      ['card', '贺卡', '💌'],
      ['candle', '蜡烛', '🕯️']
    ],
    phrases: [
      ['Happy New Year!', '新年快乐！', '🎊'],
      ['Thank you for the gift.', '谢谢你的礼物。', '🎁'],
      ['Make a wish.', '许个愿吧。', '🌠']
    ],
    quizzes: [
      ['过春节，长辈会给小朋友什么？', 'red packet'],
      ['中秋节要吃什么？', 'mooncake'],
      ['过年的时候，北方人爱吃什么？', 'dumplings'],
      ['新年到了，要说什么？', 'Happy New Year!']
    ]
  })
]

// ---------- Alphabet ----------

/** [letter, example word, its Chinese, its picture] */
const LETTERS: Array<[string, string, string, string]> = [
  ['A', 'apple', '苹果', '🍎'],
  ['B', 'ball', '球', '⚽'],
  ['C', 'cat', '猫', '🐱'],
  ['D', 'dog', '狗', '🐶'],
  ['E', 'egg', '鸡蛋', '🥚'],
  ['F', 'fish', '鱼', '🐟'],
  ['G', 'grape', '葡萄', '🍇'],
  ['H', 'hat', '帽子', '🧢'],
  ['I', 'ice cream', '冰淇淋', '🍦'],
  ['J', 'juice', '果汁', '🧃'],
  ['K', 'kite', '风筝', '🪁'],
  ['L', 'lion', '狮子', '🦁'],
  ['M', 'milk', '牛奶', '🥛'],
  ['N', 'nose', '鼻子', '👃'],
  ['O', 'orange', '橙子', '🍊'],
  ['P', 'pig', '猪', '🐷'],
  ['Q', 'queen', '女王', '👸'],
  ['R', 'rabbit', '兔子', '🐰'],
  ['S', 'sun', '太阳', '☀️'],
  ['T', 'tiger', '老虎', '🐯'],
  ['U', 'umbrella', '雨伞', '☂️'],
  ['V', 'violin', '小提琴', '🎻'],
  ['W', 'water', '水', '💧'],
  ['X', 'box', '盒子', '📦'],
  ['Y', 'yo-yo', '溜溜球', '🪀'],
  ['Z', 'zebra', '斑马', '🦓']
]

function letterIsland(): Island {
  const id = 'alphabet'
  const words: Item[] = LETTERS.map(([letter, word, zh, emoji]) => ({
    id: `${id}.${letter.toLowerCase()}`,
    kind: 'word',
    en: letter,
    zh,
    emoji: `${letter}${letter.toLowerCase()}`,
    example: { en: `${letter} is for ${word}.`, emoji }
  }))
  const quizzes: Quiz[] = (
    [
      ['苹果 apple，是哪个字母开头的？', 'A'],
      ['猫 cat，是哪个字母开头的？', 'C'],
      ['狗 dog，是哪个字母开头的？', 'D'],
      ['鱼 fish，是哪个字母开头的？', 'F'],
      ['太阳 sun，是哪个字母开头的？', 'S'],
      ['斑马 zebra，是哪个字母开头的？', 'Z']
    ] as const
  ).map(([zh, letter], i) => ({
    id: `${id}.q${i + 1}`,
    zh,
    answerId: `${id}.${letter.toLowerCase()}`
  }))
  const ids = words.map((w) => w.id)
  const groups: Array<[string, number, number]> = [
    ['A–E', 0, 5],
    ['F–J', 5, 10],
    ['K–O', 10, 15],
    ['P–T', 15, 20],
    ['U–Z', 20, 26]
  ]
  const levels: Level[] = [
    ...groups.map(([title, from, to], i) => ({
      id: `${id}-${i + 1}`,
      title,
      icon: '🔤',
      kind: 'words' as const,
      itemIds: ids.slice(from, to)
    })),
    { id: `${id}-game`, title: '游戏关', icon: '🎮', kind: 'game', itemIds: ids }
  ]
  return {
    id,
    kind: 'letters',
    name: '字母岛',
    emoji: '🔤',
    introZh: '我们来认识英文字母吧！',
    captions: false,
    words,
    phrases: [],
    quizzes,
    dialogues: [],
    levels
  }
}

// ---------- Sentence patterns ----------

interface PatternDef {
  id: string
  title: string
  frame: { en: string; zh: string }
  introZh: string
  /** [the whole sentence, its Chinese, picture] */
  slots: Array<[en: string, zh: string, emoji: string]>
}

const PATTERNS: PatternDef[] = [
  {
    id: 'like',
    title: 'I like',
    frame: { en: 'I like ___.', zh: '我喜欢___。' },
    introZh: '用 I like 说说你喜欢什么吧！',
    slots: [
      ['I like apples.', '我喜欢苹果。', '🍎'],
      ['I like bananas.', '我喜欢香蕉。', '🍌'],
      ['I like milk.', '我喜欢牛奶。', '🥛'],
      ['I like cake.', '我喜欢蛋糕。', '🍰'],
      ['I like noodles.', '我喜欢面条。', '🍜'],
      ['I like grapes.', '我喜欢葡萄。', '🍇'],
      ['I like ice cream.', '我喜欢冰淇淋。', '🍦'],
      ['I like carrots.', '我喜欢胡萝卜。', '🥕']
    ]
  },
  {
    id: 'can',
    title: 'I can',
    frame: { en: 'I can ___.', zh: '我会___。' },
    introZh: '用 I can 说说你会做什么吧！',
    slots: [
      ['I can run.', '我会跑。', '🏃'],
      ['I can jump.', '我会跳。', '🦘'],
      ['I can swim.', '我会游泳。', '🏊'],
      ['I can sing.', '我会唱歌。', '🎤'],
      ['I can dance.', '我会跳舞。', '💃'],
      ['I can draw.', '我会画画。', '🎨'],
      ['I can read.', '我会读书。', '📖'],
      ['I can climb.', '我会爬。', '🧗']
    ]
  },
  {
    id: 'my',
    title: 'This is my',
    frame: { en: 'This is my ___.', zh: '这是我的___。' },
    introZh: '用 This is my 介绍你的家人和东西吧！',
    slots: [
      ['This is my mom.', '这是我的妈妈。', '👩'],
      ['This is my dad.', '这是我的爸爸。', '👨'],
      ['This is my bag.', '这是我的书包。', '🎒'],
      ['This is my book.', '这是我的书。', '📚'],
      ['This is my cat.', '这是我的猫。', '🐱'],
      ['This is my bed.', '这是我的床。', '🛏️'],
      ['This is my hat.', '这是我的帽子。', '🧢'],
      ['This is my friend.', '这是我的朋友。', '🤝']
    ]
  },
  {
    id: 'have',
    title: 'I have',
    frame: { en: 'I have ___.', zh: '我有___。' },
    introZh: '用 I have 说说你有什么吧！',
    slots: [
      ['I have a ball.', '我有一个球。', '⚽'],
      ['I have a kite.', '我有一个风筝。', '🪁'],
      ['I have a pencil.', '我有一支铅笔。', '✏️'],
      ['I have a dog.', '我有一只狗。', '🐶'],
      ['I have a robot.', '我有一个机器人。', '🤖'],
      ['I have a balloon.', '我有一个气球。', '🎈'],
      ['I have an apple.', '我有一个苹果。', '🍎'],
      ['I have an umbrella.', '我有一把雨伞。', '☂️']
    ]
  },
  {
    id: 'itis',
    title: 'It is',
    frame: { en: 'It is ___.', zh: '它是___的。' },
    introZh: '用 It is 说说东西是什么样子的吧！',
    slots: [
      ['It is red.', '它是红色的。', '🔴'],
      ['It is blue.', '它是蓝色的。', '🔵'],
      ['It is green.', '它是绿色的。', '🟢'],
      ['It is yellow.', '它是黄色的。', '🟡'],
      ['It is big.', '它很大。', '🐘'],
      ['It is small.', '它很小。', '🐭'],
      ['It is hot.', '好热呀。', '🥵'],
      ['It is cold.', '好冷呀。', '🥶']
    ]
  },
  {
    id: 'see',
    title: 'Can you see',
    frame: { en: 'Can you see the ___?', zh: '你能看见___吗？' },
    introZh: '用 Can you see 问问别人看见了什么吧！',
    slots: [
      ['Can you see the bird?', '你能看见那只鸟吗？', '🐦'],
      ['Can you see the moon?', '你能看见月亮吗？', '🌙'],
      ['Can you see the bus?', '你能看见公交车吗？', '🚌'],
      ['Can you see the rainbow?', '你能看见彩虹吗？', '🌈'],
      ['Can you see the fish?', '你能看见那条鱼吗？', '🐟'],
      ['Can you see the star?', '你能看见星星吗？', '⭐'],
      ['Can you see the tree?', '你能看见那棵树吗？', '🌳'],
      ['Can you see the duck?', '你能看见那只鸭子吗？', '🦆']
    ]
  }
]

function patternIsland(): Island {
  const id = 'patterns'
  const phrases: Item[] = []
  const levels: Level[] = PATTERNS.map((pat) => {
    const items: Item[] = pat.slots.map(([en, zh, emoji], i) => ({
      id: `${id}.${pat.id}${i + 1}`,
      kind: 'phrase',
      en,
      zh,
      emoji
    }))
    phrases.push(...items)
    return {
      id: `${id}-${pat.id}`,
      title: pat.title,
      icon: '🧩',
      kind: 'pattern',
      itemIds: items.map((x) => x.id),
      introZh: pat.introZh,
      frame: pat.frame
    }
  })
  return {
    id,
    kind: 'patterns',
    name: '句型岛',
    emoji: '🧩',
    introZh: '我们来学说完整的句子吧！',
    captions: false,
    words: [],
    phrases,
    quizzes: [],
    dialogues: [],
    levels
  }
}

/** Islands in play order. */
const ORDER = [
  'animals',
  'alphabet',
  'colors',
  'numbers',
  'numbers2',
  'family',
  'food',
  'body',
  'clothes',
  'home',
  'school',
  'weather',
  'traffic',
  'day',
  'manners',
  'people',
  'actions',
  'patterns',
  'fruit',
  'toys',
  'shapes',
  'feelings',
  'where',
  'time',
  'jobs',
  'outing',
  'opposites',
  'rooms',
  'sea',
  'zoo',
  'sports',
  'nature',
  'festivals'
]

const BY_ID = new Map(
  [...REGULAR_ISLANDS, letterIsland(), patternIsland()].map((isl) => [isl.id, isl])
)

export const ISLANDS: Island[] = ORDER.map((id) => {
  const isl = BY_ID.get(id)
  if (!isl) throw new Error(`Unknown island ${id}`)
  return isl
})

export function findLevel(levelId: string): { island: Island; level: Level } | null {
  for (const isl of ISLANDS) {
    const level = isl.levels.find((l) => l.id === levelId)
    if (level) return { island: isl, level }
  }
  return null
}

export function getItem(island: Island, itemId: string): Item {
  const item =
    island.words.find((w) => w.id === itemId) ??
    island.phrases.find((p) => p.id === itemId) ??
    island.dialogues.flatMap((d) => [d.ask, d.reply]).find((x) => x.id === itemId)
  if (!item) throw new Error(`Unknown item ${itemId}`)
  return item
}

/** Level ids in play order: within an island, then island by island. */
export const ALL_LEVEL_IDS: string[] = ISLANDS.flatMap((i) => i.levels.map((l) => l.id))

/**
 * A level is unlocked when it is the very first level, the previous level on
 * the same island has stars, or (for an island's first level) the previous
 * island's first level has stars.
 */
export function isLevelUnlocked(levelId: string, levelStars: Record<string, number>): boolean {
  // A level already played stays open, even if levels were added before it.
  if (levelStars[levelId]) return true
  for (let i = 0; i < ISLANDS.length; i++) {
    const levels = ISLANDS[i].levels
    const idx = levels.findIndex((l) => l.id === levelId)
    if (idx === -1) continue
    if (idx > 0) return !!levelStars[levels[idx - 1].id]
    if (i === 0) return true
    return !!levelStars[ISLANDS[i - 1].levels[0].id]
  }
  return false
}

/** The level the kitten points at: the first one in play order without stars. */
export function nextLevelId(levelStars: Record<string, number>): string | null {
  return ALL_LEVEL_IDS.find((id) => !levelStars[id]) ?? null
}

/** The level after `levelId` in play order, if it is unlocked. */
export function followingLevelId(
  levelId: string,
  levelStars: Record<string, number>
): string | null {
  const next = ALL_LEVEL_IDS[ALL_LEVEL_IDS.indexOf(levelId) + 1]
  return next && isLevelUnlocked(next, levelStars) ? next : null
}

/** Words and phrases the child has met: everything in levels that have stars. */
export function collectedItemIds(levelStars: Record<string, number>): Set<string> {
  const ids = new Set<string>()
  for (const isl of ISLANDS) {
    for (const level of isl.levels) {
      const collects =
        level.kind === 'words' || level.kind === 'phrases' || level.kind === 'pattern'
      if (collects && levelStars[level.id]) level.itemIds.forEach((id) => ids.add(id))
    }
  }
  return ids
}

export const TOTAL_ITEMS: number = ISLANDS.reduce(
  (n, i) => n + i.words.length + i.phrases.length,
  0
)

/** The island an item belongs to (item ids start with the island id). */
export function islandOfItem(itemId: string): Island | undefined {
  return ISLANDS.find((isl) => itemId.startsWith(`${isl.id}.`))
}

/** Find any word or phrase by id. */
export function findItem(itemId: string): Item | undefined {
  const isl = islandOfItem(itemId)
  if (!isl) return undefined
  return [...isl.words, ...isl.phrases].find((x) => x.id === itemId)
}

/**
 * Items that go into the daily review: words and phrases of finished levels.
 * Sentence patterns are left out; they are practised in their own levels.
 */
export function reviewableItemIds(levelStars: Record<string, number>): string[] {
  return [...collectedItemIds(levelStars)].filter((id) => islandOfItem(id)?.kind !== 'patterns')
}

/** Items a single finished level adds to the review. */
export function levelReviewItemIds(levelId: string): string[] {
  const found = findLevel(levelId)
  if (!found || found.island.kind === 'patterns') return []
  const { level } = found
  return level.kind === 'words' || level.kind === 'phrases' ? level.itemIds : []
}
