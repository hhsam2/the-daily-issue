import { ARTICLES } from './articles.js'
// All mission content lives in the app (not made by AI), so it always works.

export const CATEGORIES = ['TECH', 'SOCIAL', 'ECO', 'SCHOOL']

export const BLOCK_TYPES = {
  opinion:    { label: 'Opinion',    ko: '의견',     color: '#3C6E9F', question: 'What do you think about this issue? Agree or disagree?', placeholder: 'In my opinion, students ___.' },
  reason:     { label: 'Reason',     ko: '이유',     color: '#4E8A5B', question: 'Why do you think so?',                                     placeholder: 'First, ___.' },
  reason2:    { label: 'Reason 2',   ko: '이유 2',   color: '#4E8A5B', question: 'Can you give one more reason?',                            placeholder: 'Also, ___.' },
  example:    { label: 'Example',    ko: '예시',     color: '#B88A1E', question: 'When did you see or do this in real life?',                placeholder: 'For example, ___.' },
  example2:   { label: 'Example 2',  ko: '예시 2',   color: '#B88A1E', question: 'Is there another example from news or friends?',           placeholder: 'Another example is ___.' },
  other:      { label: 'Other side', ko: '반대 입장', color: '#C0652B', question: 'What would someone with a different opinion say?',          placeholder: 'However, some people think ___.' },
  conclusion: { label: 'Conclusion', ko: '결론',     color: '#B5452F', question: 'What is your final message to readers?',                  placeholder: 'In conclusion, ___.' },
}

export const RANKS = [
  { name: 'Rookie Reporter', ko: '신입 기자',   blocks: ['opinion', 'reason', 'example', 'other', 'conclusion'], placeholders: true },
  { name: 'Columnist',       ko: '칼럼니스트',  blocks: ['opinion', 'reason', 'reason2', 'example', 'other', 'conclusion'], placeholders: false },
  { name: 'Chief Editor',    ko: '편집장',     blocks: ['opinion', 'reason', 'reason2', 'example', 'example2', 'other', 'conclusion'], placeholders: false },
]

export const CONNECTORS = ['First,', 'Also,', 'For example,', 'However,', 'So,', 'In conclusion,']

// New connectors for the Press Kit (different from the starters already in the blocks)
export const BLOCK_CONNECTORS = {
  opinion: ['Personally,', 'From my point of view,', 'I strongly believe that'],
  reason: ['The main reason is that', 'This is because', 'Most of all,'],
  reason2: ['In addition,', 'Moreover,', 'On top of that,', 'Another reason is that'],
  example: ['For instance,', 'In my case,', 'Once,', 'When I was'],
  example2: ['Similarly,', 'Likewise,', 'In the same way,'],
  other: ['On the other hand,', 'Some may argue that', 'Although', 'Even so,'],
  conclusion: ['To sum up,', 'All in all,', 'For these reasons,', 'Therefore,'],
}
export const ALL_CONNECTORS = [...new Set([...CONNECTORS, ...Object.values(BLOCK_CONNECTORS).flat()])]

// Which Briefing note helps which block
export const NOTE_FOR = { opinion: 'opinion', reason: 'reason', reason2: 'reason', example: 'example', example2: 'example', other: 'other', conclusion: 'conclusion' }

const kit = (words, phrases, agree, disagree) => ({ words, phrases, examples: { agree, disagree } })

export const TOPICS = [
  {
    id: 'ai-homework',
    category: 'TECH',
    headline: 'Should students use AI tools for homework?',
    dek: 'Students are turning to AI chatbots for homework help.',
    brief: 'Some teachers say AI makes learning faster and easier. Others worry students just copy answers without thinking. Where do you stand?',
    background: [
      'Many students now ask AI chatbots for help with homework.',
      'AI can explain hard ideas step by step, any time of day.',
      'But some teachers worry that students copy answers and stop thinking.',
    ],
    backgroundKo: '요즘 많은 학생이 숙제할 때 AI 챗봇에게 도움을 받아요. AI는 어려운 내용을 언제든 단계별로 설명해 줘요. 하지만 일부 선생님들은 학생들이 답을 베끼고 스스로 생각하지 않을까 걱정해요.',
    keyWords: [['chatbot', 'a computer program you can talk to'], ['copy', 'to take someone else’s answer as your own']],
    caption: 'Interviewing a classmate who studies with an AI chatbot.',
    glossary: {
      student: ['a person who studies at a school', '학생'],
      ask: ['to say a question to someone', '묻다, 요청하다'],
      chatbot: ['a computer program you can talk to', '챗봇, 대화형 AI 프로그램'],
      help: ['support that makes something easier', '도움; 돕다'],
      homework: ['school work you do at home', '숙제'],
      explain: ['to make something clear and easy to understand', '설명하다'],
      hard: ['not easy; difficult', '어려운'],
      idea: ['a thought or plan in your mind', '생각, 개념'],
      step: ['one part of a process', '단계'],
      'any time': ['at any moment', '언제든지'],
      teacher: ['a person who teaches', '선생님'],
      worry: ['to feel afraid that something bad may happen', '걱정하다'],
      copy: ['to take someone else’s answer as your own', '베끼다'],
      answer: ['what you say or write to reply to a question', '답, 정답'],
      stop: ['to not do something anymore', '멈추다, 그만두다'],
      think: ['to use your mind', '생각하다'],
    },
    kit: {
      opinion: kit(['allowed', 'AI tools', 'homework', 'helpful', 'harmful'], ['should be allowed to', 'should not use', 'for their homework'],
        'In my opinion, students should be allowed to use AI tools for homework.', 'In my opinion, students should not use AI tools for homework.'),
      reason: kit(['explain', 'understand', 'easily', 'think', 'skill'], ['explain difficult ideas', 'stop thinking by themselves', 'learn faster'],
        'First, AI can explain difficult ideas easily.', 'First, students may stop thinking by themselves.'),
      reason2: kit(['time', 'any time', 'rely on', 'question', 'creative'], ['save time', 'ask questions any time', 'rely on AI too much'],
        'Also, students can ask questions any time.', 'Also, students may rely on AI too much.'),
      example: kit(['last week', 'math', 'steps', 'essay', 'answer'], ['showed me the steps', 'copied the answer', 'a hard math problem'],
        'For example, last week AI showed me the steps of a hard math problem.', 'For example, my friend copied an essay from AI and learned nothing.'),
      example2: kit(['news', 'school', 'test', 'grade', 'rule'], ['some schools allow', 'on the test', 'a clear rule'],
        'Another example is my school, which allows AI for practice.', 'Another example is a student who failed the test after using AI.'),
      other: kit(['worry', 'copy', 'rules', 'useful', 'however'], ['some people worry that', 'just copy answers', 'clear rules can'],
        'However, some people worry that students just copy answers.', 'However, some people say AI can be a useful tutor.'),
      conclusion: kit(['partner', 'wisely', 'carefully', 'learn', 'own'], ['use it wisely', 'a great study partner', 'think for ourselves'],
        'In conclusion, AI is a great study partner if we use it wisely.', 'In conclusion, we should do our homework with our own brains.'),
    },
  },
  {
    id: 'teen-social-media',
    category: 'SOCIAL',
    headline: 'Should teens under 16 be banned from social media?',
    shortTitle: 'Teen Social Media Rules',
    dek: 'Some countries are making new age rules for social media.',
    brief: 'Supporters say a ban protects teens’ mental health. Others say teens need social media to talk with friends. What do you think?',
    background: [
      'Some countries have new laws about teens and social media.',
      'Supporters say social media can hurt sleep and mental health.',
      'Others say teens use it to keep in touch with friends and learn.',
    ],
    backgroundKo: '몇몇 나라에서 청소년의 SNS 사용에 관한 새 법을 만들고 있어요. 찬성하는 사람들은 SNS가 수면과 정신 건강에 해롭다고 말해요. 반대하는 사람들은 청소년이 친구와 연락하고 배우는 데 SNS를 쓴다고 말해요.',
    keyWords: [['ban', 'an official rule that stops something'], ['mental health', 'how healthy your mind and feelings are']],
    caption: 'In the school hallway, one student checks just one more alert.',
    glossary: {
      country: ['a nation with its own government', '나라, 국가'],
      law: ['an official rule of a country', '법'],
      teen: ['a person aged 13 to 19', '십대, 청소년'],
      social: ['about people and their relationships', '사회의, 사교의'],
      media: ['ways of sharing news and information', '미디어, 매체'],
      'social media': ['apps and websites for sharing with others', '소셜 미디어, SNS'],
      supporter: ['a person who agrees with an idea', '지지자, 찬성하는 사람'],
      hurt: ['to cause damage or pain', '해치다, 아프게 하다'],
      sleep: ['rest at night with your eyes closed', '잠, 수면'],
      mental: ['about the mind', '정신의'],
      health: ['how well your body or mind is', '건강'],
      'mental health': ['how healthy your mind and feelings are', '정신 건강'],
      keep: ['to continue doing something', '유지하다, 계속하다'],
      touch: ['contact with someone', '연락, 접촉'],
      friend: ['a person you like and know well', '친구'],
      learn: ['to get new knowledge or skills', '배우다'],
    },
    kit: {
      opinion: kit(['ban', 'under 16', 'social media', 'agree', 'disagree'], ['should be banned from', 'should be free to use', 'teens under 16'],
        'In my opinion, teens under 16 should be banned from social media.', 'In my opinion, teens under 16 should be free to use social media.'),
      reason: kit(['sleep', 'mental health', 'friends', 'connect', 'stress'], ['hurt our sleep', 'keep in touch with', 'feel stressed'],
        'First, social media can hurt our sleep and mental health.', 'First, teens use social media to keep in touch with friends.'),
      reason2: kit(['compare', 'learn', 'news', 'time', 'safe'], ['compare ourselves with others', 'learn new things', 'waste time'],
        'Also, teens often compare themselves with others online.', 'Also, teens can learn new things from social media.'),
      example: kit(['last night', 'scroll', 'hours', 'group chat', 'video'], ['scrolled for hours', 'a group chat', 'a learning video'],
        'For example, last night I scrolled for two hours and slept late.', 'For example, my class uses a group chat to share homework news.'),
      example2: kit(['country', 'law', 'study', 'report', 'parents'], ['a new law in', 'a recent study', 'many parents'],
        'Another example is a new law in Australia for teens.', 'Another example is a friend who learned guitar from videos.'),
      other: kit(['however', 'freedom', 'lonely', 'harmful', 'balance'], ['some people say', 'feel lonely', 'teach safe use'],
        'However, some people say a ban can make teens feel lonely.', 'However, some people say social media is harmful for teens.'),
      conclusion: kit(['protect', 'balance', 'rules', 'healthy', 'choose'], ['protect young people', 'use it in a healthy way', 'make our own choices'],
        'In conclusion, a ban can protect young people.', 'In conclusion, teens should learn to use social media in a healthy way.'),
    },
  },
  {
    id: 'plastic-ban',
    category: 'ECO',
    headline: 'Should cafés stop using single-use plastic?',
    shortTitle: 'Single-Use Plastic Ban',
    dek: 'Cups, straws, and delivery boxes fill up trash bins every day.',
    brief: 'Some say a ban is the fastest way to protect the ocean. Others say it is too hard for small shops and customers. Which side are you on?',
    background: [
      'Cafés and delivery apps use a lot of plastic cups and boxes.',
      'Most single-use plastic is thrown away after a few minutes.',
      'Some shop owners say reusable cups cost more money and time.',
    ],
    backgroundKo: '카페와 배달앱은 플라스틱 컵과 용기를 많이 사용해요. 일회용 플라스틱 대부분은 몇 분 쓰고 버려져요. 일부 가게 주인들은 다회용 컵이 돈과 시간이 더 든다고 말해요.',
    keyWords: [['single-use', 'used one time and then thrown away'], ['reusable', 'can be used again and again']],
    caption: 'At a neighborhood café: plastic cup or tumbler?',
    glossary: {
      café: ['a small shop that sells coffee and snacks', '카페'],
      cafe: ['a small shop that sells coffee and snacks', '카페'],
      delivery: ['bringing things to someone’s home', '배달'],
      app: ['a program on a phone', '앱, 애플리케이션'],
      plastic: ['a light material made from oil', '플라스틱'],
      cup: ['a small container for drinks', '컵'],
      box: ['a container with flat sides', '상자, 용기'],
      single: ['only one', '하나의, 단일의'],
      'single-use': ['used one time and then thrown away', '일회용의'],
      thrown: ['past form of "throw"', '던져진 (throw의 과거분사)'],
      'thrown away': ['put in the trash', '버려진'],
      minute: ['sixty seconds', '분'],
      shop: ['a place where you buy things', '가게'],
      owner: ['a person who has something', '주인, 소유자'],
      reusable: ['can be used again and again', '재사용할 수 있는, 다회용의'],
      cost: ['to need an amount of money', '(비용이) 들다'],
      money: ['coins and bills you use to buy things', '돈'],
    },
    kit: {
      opinion: kit(['single-use', 'plastic', 'café', 'stop', 'ban'], ['stop using single-use plastic', 'should not ban', 'cafés and delivery apps'],
        'In my opinion, cafés should stop using single-use plastic.', 'In my opinion, cafés should not be forced to stop using plastic.'),
      reason: kit(['ocean', 'trash', 'pollution', 'cost', 'customers'], ['protect the ocean', 'too much trash', 'cost more money'],
        'First, single-use plastic makes too much trash.', 'First, reusable cups cost more money for small shops.'),
      reason2: kit(['animals', 'habit', 'clean', 'busy', 'convenient'], ['harm sea animals', 'change our habits', 'more convenient'],
        'Also, plastic can harm sea animals.', 'Also, plastic cups are more convenient for busy customers.'),
      example: kit(['yesterday', 'cup', 'straw', 'tumbler', 'delivery'], ['bring my own tumbler', 'a pile of plastic boxes', 'after one delivery'],
        'For example, after one delivery dinner, my family had five plastic boxes.', 'For example, my favorite café closed because costs went up.'),
      example2: kit(['country', 'rule', 'paper', 'discount', 'shop'], ['a tumbler discount', 'paper straws', 'a new rule'],
        'Another example is a café that gives a discount for tumblers.', 'Another example is paper straws that break easily.'),
      other: kit(['however', 'difficult', 'owners', 'support', 'slowly'], ['some people think', 'hard for small shops', 'step by step'],
        'However, some people think a ban is hard for small shops.', 'However, some people think plastic hurts the ocean too much.'),
      conclusion: kit(['future', 'planet', 'together', 'choice', 'balance'], ['for a cleaner future', 'work together', 'a better choice'],
        'In conclusion, we should stop using single-use plastic for a cleaner future.', 'In conclusion, we need a slower and fairer plan.'),
    },
  },
  {
    id: 'summer-vacation',
    category: 'SCHOOL',
    headline: 'Should summer vacation start earlier because of heat waves?',
    shortTitle: 'Start summer vacation earlier?',
    dek: 'Classrooms are getting hotter every June and July.',
    brief: 'Some say an earlier vacation keeps students safe. Others say better air conditioners are a smarter answer. What is your view?',
    background: [
      'Heat waves are getting stronger and longer every summer.',
      'Hot classrooms make it hard for students to focus.',
      'Some people want an earlier vacation; others want cooler classrooms.',
    ],
    backgroundKo: '폭염이 해마다 더 강하고 길어지고 있어요. 더운 교실에서는 학생들이 집중하기 어려워요. 방학을 앞당기자는 의견도 있고, 교실을 시원하게 만들자는 의견도 있어요.',
    keyWords: [['heat wave', 'a period of very hot weather'], ['focus', 'to pay attention to one thing']],
    caption: '35°C in a July classroom. Even the fan is tired.',
    glossary: {
      heat: ['high temperature; hotness', '더위, 열'],
      wave: ['a period of something that comes suddenly', '물결, (일시적) 현상'],
      'heat wave': ['a period of very hot weather', '폭염'],
      strong: ['powerful', '강한'],
      long: ['lasting a lot of time', '긴, 오래가는'],
      summer: ['the hottest season of the year', '여름'],
      hot: ['very warm', '더운, 뜨거운'],
      classroom: ['a room where classes happen', '교실'],
      focus: ['to pay attention to one thing', '집중하다'],
      early: ['before the usual time', '이른, 일찍'],
      vacation: ['time off from school', '방학'],
      cool: ['a little cold in a nice way', '시원한'],
      student: ['a person who studies at a school', '학생'],
    },
    kit: {
      opinion: kit(['earlier', 'vacation', 'heat wave', 'safe', 'schedule'], ['start earlier', 'keep the schedule', 'because of heat waves'],
        'In my opinion, summer vacation should start earlier because of heat waves.', 'In my opinion, schools should keep the vacation schedule.'),
      reason: kit(['focus', 'hot', 'health', 'cool', 'classroom'], ['hard to focus', 'keep students safe', 'make classrooms cooler'],
        'First, it is hard to focus in a hot classroom.', 'First, schools can make classrooms cooler instead.'),
      reason2: kit(['dizzy', 'tired', 'lessons', 'winter', 'plan'], ['feel tired and dizzy', 'miss lessons', 'a shorter winter break'],
        'Also, students feel tired and dizzy in the heat.', 'Also, an early vacation means a shorter winter break.'),
      example: kit(['last July', 'P.E.', 'fan', 'sweat', 'test'], ['during P.E. class', 'only one fan', 'could not focus on the test'],
        'For example, last July I could not focus on my test because of the heat.', 'For example, our new air conditioner made class comfortable last summer.'),
      example2: kit(['news', 'school', 'record', 'temperature', 'parents'], ['broke a heat record', 'some schools already', 'working parents'],
        'Another example is the news about schools that closed in the heat.', 'Another example is working parents who cannot stay home.'),
      other: kit(['however', 'parents', 'air conditioner', 'cost', 'calendar'], ['some people worry that', 'instead of changing', 'cost a lot'],
        'However, some people worry that parents cannot stay home with kids.', 'However, some people say the heat is dangerous for students.'),
      conclusion: kit(['safe', 'better', 'solution', 'students', 'health'], ['keep everyone safe', 'a better solution', 'put students first'],
        'In conclusion, an earlier vacation can keep everyone safe.', 'In conclusion, making classrooms cooler is better than changing the schedule.'),
    },
  },
]

// Attach the longer Grade 2 reading passages to each topic
for (const t of TOPICS) {
  const a = ARTICLES[t.id]
  if (!a) continue
  t.article = a
  t.dek = a.dek
  t.keyWords = a.keyWords
  t.caption = a.caption
  t.glossary = { ...(t.glossary || {}), ...a.glossary }
  t.background = a.paragraphs
  t.backgroundKo = a.ko.join(' ')
}

export const BADGES = [
  { id: 'packed',   name: 'Packed & Ready',  desc: 'Opened the Press Kit reporter bag for the first time.', icon: 'bag' },
  { id: 'firstfix', name: 'First Fix',       desc: 'Revised a sentence by yourself after Editor Penny checked it.', icon: 'pencil' },
  { id: 'byline',   name: 'First Byline',    desc: 'Published your first column.', icon: 'paper' },
  { id: 'sharp',    name: 'Sharp Eye',       desc: 'Fixed 3 notes with Hint 1 only.', icon: 'eye' },
  { id: 'streak3',  name: 'Three-Day Beat',  desc: 'Wrote on 3 days in a row.', icon: 'flame' },
]

// Outfit shop: free items are owned from the start; others are bought with XP.
export const SHOP = {
  hat: [
    { id: 'beret-red', name: 'Red beret', kind: 'beret', color: '#B5452F', price: 0 },
    { id: 'beret-navy', name: 'Navy beret', kind: 'beret', color: '#2E3E63', price: 0 },
    { id: 'beret-mustard', name: 'Mustard beret', kind: 'beret', color: '#C9962B', price: 20 },
    { id: 'cap', name: 'Ball cap', kind: 'cap', color: '#3C6E9F', price: 40 },
    { id: 'fedora', name: 'Press fedora', kind: 'fedora', color: '#5B4A3C', price: 90 },
    { id: 'no-hat', name: 'No hat', kind: 'none', price: 0 },
  ],
  top: [
    { id: 'hoodie-navy', name: 'Navy hoodie', kind: 'hoodie', color: '#2E3E63', price: 0 },
    { id: 'hoodie-cream', name: 'Cream hoodie', kind: 'hoodie', color: '#D9CDB4', price: 0 },
    { id: 'stripe', name: 'Striped tee', kind: 'stripe', color: '#FBF8F1', accent: '#2E3E63', price: 30 },
    { id: 'knit-oat', name: 'Cable knit', kind: 'knit', color: '#E3CFA8', price: 50 },
    { id: 'knit-green', name: 'Forest knit', kind: 'knit', color: '#4F7A5A', price: 50 },
    { id: 'cardigan', name: 'Red cardigan', kind: 'cardigan', color: '#B5452F', price: 60 },
    { id: 'suit', name: 'Suit & tie', kind: 'suit', color: '#2B2F3A', accent: '#B5452F', price: 120 },
    { id: 'trench', name: 'Reporter trench coat', kind: 'trench', color: '#C8A774', price: 150 },
  ],
  bottom: [
    { id: 'jeans', name: 'Jeans', kind: 'pants', color: '#3C4A6A', price: 0 },
    { id: 'slacks', name: 'Black slacks', kind: 'pants', color: '#2B2B30', price: 30 },
    { id: 'chinos', name: 'Beige chinos', kind: 'pants', color: '#BFA27A', price: 30 },
    { id: 'skirt', name: 'Pleated skirt', kind: 'skirt', color: '#56607A', price: 40 },
  ],
  item: [
    { id: 'notes', name: 'Notepad', price: 0 },
    { id: 'none', name: 'Empty hands', price: 0 },
    { id: 'glasses', name: 'Round glasses', price: 40 },
    { id: 'pass', name: 'Press badge', price: 60 },
    { id: 'camera', name: 'Camera', price: 80 },
  ],
}
// Hair is free to change any time.
export const HAIRSTYLES = [
  { id: 'ponytail', name: 'Ponytail' },
  { id: 'bob', name: 'Bob' },
  { id: 'long', name: 'Long hair' },
  { id: 'short', name: 'Short cut' },
  { id: 'sidepart', name: 'Side part' },
  { id: 'curly', name: 'Curly' },
]
export const HAIR_COLORS = [
  { id: 'black', color: '#1F1A19' },
  { id: 'dark', color: '#3B2A22' },
  { id: 'brown', color: '#6B4A35' },
  { id: 'auburn', color: '#8A4128' },
  { id: 'blonde', color: '#C9A15E' },
]
export const SLOTS = [['hair', 'Hair'], ['hat', 'Hats'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['item', 'Accessories']]
export const DEFAULT_OUTFIT = { hair: 'ponytail', hairColor: 'dark', hat: 'beret-red', top: 'hoodie-navy', bottom: 'jeans', item: 'notes' }
export const FREE_ITEMS = Object.entries(SHOP).flatMap(([slot, list]) => list.filter((i) => !i.price).map((i) => slot + ':' + i.id))
export const shopItem = (slot, id) => SHOP[slot].find((i) => i.id === id) || SHOP[slot][0]

// Old saves used { beret, top, item } — convert them.
export function normalizeOutfit(o = {}) {
  if (o.hat) return { ...DEFAULT_OUTFIT, ...o }
  return {
    hat: o.beret ? 'beret-' + (['red', 'navy', 'mustard'].includes(o.beret) ? o.beret : 'red') : DEFAULT_OUTFIT.hat,
    top: o.top === 'cream' ? 'hoodie-cream' : 'hoodie-navy',
    bottom: 'jeans',
    item: ['notes', 'none', 'glasses', 'camera', 'pass'].includes(o.item) ? o.item : 'notes',
  }
}

export const XP = { publish: 40, fixHint1: 10, fixOther: 5, firstOpenKit: 5 }
