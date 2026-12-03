// Editor Penny: finds problems in the column and writes hint cards.
// 1) Tries the AI route (/api/penny, Gemini).  2) Falls back to the built-in rule checker.
// Never writes the corrected word or sentence for the student's own text.

const PRIORITY = { content: 1, flow: 2, grammar: 3, spelling: 4 }

const SPELLING = {
  homwork: 'homework', becuase: 'because', becasue: 'because', frist: 'first', beleive: 'believe',
  alot: 'a lot', thier: 'their', recieve: 'receive', untill: 'until', definately: 'definitely',
  enviroment: 'environment', opinon: 'opinion', studnets: 'students', studnet: 'student',
  conclution: 'conclusion', exemple: 'example', importent: 'important', probelm: 'problem',
  plastik: 'plastic', vacaton: 'vacation', freind: 'friend', freinds: 'friends', becaus: 'because',
  teh: 'the', wich: 'which', realy: 'really', usefull: 'useful', helpfull: 'helpful', truely: 'truly',
  goverment: 'government', diffrent: 'different', tommorow: 'tomorrow', writting: 'writing',
}

const OPENERS = {
  other: /^(however|on the other hand|in the other hand|but|of course|although|though|even so|on the contrary|in contrast|while|it is true|still|some may argue|some might argue|admittedly)/i,
  conclusion: /^(in conclusion|to conclude|to sum up|in summary|all in all|so,?|therefore|in short|overall|for these reasons|for this reason|that is why|thus)/i,
}

const HANGUL = /[가-힣]/
const BLANK = /_{2,}/
const TIME_WORDS = /\b(last|yesterday|ago|when|once|week|month|year|night|morning|summer|winter|july|june|monday|class|teacher|friend|sister|brother|mom|dad|family|my school|\d)/i

// Each rule: find(text, type) -> { target, extra? } | null
const RULES = [
  // ---------- CONTENT ----------
  {
    id: 'blank', type: 'content', stop: true,
    find: (t) => (BLANK.test(t) ? { target: t.match(/\S*_{2,}\S*/)[0] } : null),
    card: (m, b) => ({
      fix: `Your ${b.label} block still has a blank (___).`,
      question: 'What word or idea can fill this blank?',
      hint2: 'Look at your notes. Which idea fits here?',
      hint3: 'Open the Press Kit for word cards and phrases.',
      ko: { fix: `${b.ko} 블록에 빈칸(___)이 남아 있어요.`, question: '빈칸에 어떤 단어나 생각을 넣을 수 있을까요?' },
    }),
  },
  {
    id: 'korean', type: 'content', stop: true,
    find: (t) => (HANGUL.test(t) ? { target: t.match(/[가-힣][가-힣\s\d.,!?]*/)[0].trim() } : null),
    card: (m, b) => ({
      fix: `Part of your ${b.label} block is in Korean.`,
      question: 'How can you say this idea in English?',
      hint2: 'Try the word cards in the Press Kit. You can use simple words.',
      hint3: 'Another example: "숙제를 했다" → "I did my homework."',
      ko: { fix: `${b.ko} 블록에 한국어가 들어 있어요.`, question: '이 생각을 영어로 어떻게 말할 수 있을까요? 쉬운 단어로 써도 괜찮아요.' },
    }),
  },
  {
    id: 'short', type: 'content', stop: true,
    find: (t) => (t.trim().split(/\s+/).filter(Boolean).length < 5 && t.trim() ? { target: t.trim() } : null),
    card: (m, b) => ({
      fix: `Your ${b.label} block is very short.`,
      question: 'Can you add one more idea with "because" or "so"?',
      hint2: 'A strong sentence answers WHY or HOW. What detail can you add?',
      hint3: 'Another example: "I like music." → "I like music because it helps me relax."',
      ko: { fix: `${b.ko} 블록이 너무 짧아요.`, question: '"because"나 "so"로 생각을 하나 더 붙여 볼 수 있을까요?' },
    }),
  },
  {
    id: 'vague-example', type: 'content', blocks: ['example', 'example2'],
    find: (t) => {
      const n = t.trim().split(/\s+/).length
      const past = /\b(\w+ed|went|saw|had|got|made|took|told|found|was|were|did|ate|bought|wrote|closed|broke)\b/i.test(t)
      const proper = /\s(?!AI\b|I\b)[A-Z][a-z]+/.test(t.trim().replace(/^\S+/, ''))
      const detail = TIME_WORDS.test(t) || past || proper || /\b(because|who|which|that|when|where)\b/i.test(t)
      return n >= 5 && n < 9 && !detail && !HANGUL.test(t) ? { target: t.trim() } : null
    },
    card: () => ({
      fix: 'Look at your Example block.',
      question: 'When did it happen? Who was there? What happened?',
      hint2: 'A good example tells WHEN and WHAT happened. Can you add one detail?',
      hint3: 'Another example: "For example, last month my sister used a map app to find her new school."',
      ko: { fix: '예시 블록을 다시 볼까요?', question: '언제, 누가, 무슨 일이 있었는지 하나만 더 넣어 볼까요?' },
    }),
  },
  {
    id: 'no-stance', type: 'content', blocks: ['opinion'],
    find: (t) => (t.trim() && !/\b(should|think|believe|agree|disagree|opinion|must|need|better|feel)\b/i.test(t) ? { target: t.trim() } : null),
    card: () => ({
      fix: 'Readers can’t find your opinion yet.',
      question: 'Do you agree or disagree? Which word can show that clearly?',
      hint2: 'Opinion sentences often use words like "should" or "I believe".',
      hint3: 'Another example: "I believe that schools should start later."',
      ko: { fix: '아직 내 입장이 잘 드러나지 않아요.', question: '찬성인가요, 반대인가요? 어떤 단어로 분명하게 보여 줄 수 있을까요?' },
    }),
  },
  // ---------- FLOW ----------
  {
    id: 'other-connector', type: 'flow', blocks: ['other'],
    find: (t) => (t.trim() && !OPENERS.other.test(t.trim()) ? { target: firstWords(t, 3) } : null),
    card: () => ({
      fix: 'This sentence shows a different opinion.',
      question: 'Which word can show that change at the start?',
      hint2: 'This is about connectors. Which connector means "but" at the start of a sentence?',
      hint3: 'Another example: "Cats are quiet. ___, dogs are loud." Which word fits?',
      ko: { fix: '이 문장은 다른 의견을 보여 줘요.', question: '문장 맨 앞에 어떤 연결어를 넣으면 방향이 바뀐다는 게 보일까요?' },
    }),
  },
  {
    id: 'conclusion-connector', type: 'flow', blocks: ['conclusion'],
    find: (t) => (t.trim() && !OPENERS.conclusion.test(t.trim()) ? { target: firstWords(t, 3) } : null),
    card: () => ({
      fix: 'This is your last sentence.',
      question: 'Which words can tell readers that you are finishing?',
      hint2: 'Ending connectors sum up your idea. Do you know one with "conclusion"?',
      hint3: 'Another example: "___, exercise makes us healthy and happy."',
      ko: { fix: '마지막 문장이에요.', question: '글이 끝난다는 걸 알려 주는 표현은 무엇일까요?' },
    }),
  },
  // ---------- GRAMMAR ----------
  {
    id: 'plural', type: 'grammar', tg: 1,
    re: /(?<!\b(?:a|the|one|each|every|my|this|that|any|our|your|his|her|their)\s)\b(student|teen|teenager|kid|child)\b(?!['’]s)\s+(should|are|have|need|can|use|do|don['’]t|must|will|want|like|think|get)\b/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'Are you talking about one person or many people?',
      hint2: 'This is about plural nouns. How do we show "more than one"?',
      hint3: 'Another example: "Dog love to play." → think about how many dogs.',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '한 명 이야기인가요, 여러 명 이야기인가요?' },
    }),
  },
  {
    id: 'passive', type: 'grammar',
    re: /\b(?:should|can|could|will|must|may|might)\s+(?:not\s+)?be\s+(allow|ban|use|force|make|give|close|protect|teach)\b/i,
    card: (m) => ({
      fix: `Look at "be ${m[1]}".`,
      question: 'After "be", which form of the verb do we use here?',
      hint2: 'This is about the passive. Think: be + past participle (-ed).',
      hint3: 'Another example: "The door should be open → The window should be ___ (close)."',
      ko: { fix: `"be ${m[1]}" 부분을 볼까요?`, question: '"be" 뒤에는 동사가 어떤 모양이 되어야 할까요?' },
    }),
  },
  {
    id: 'modal-s', type: 'grammar', tg: 1,
    re: /\b(?:can|should|will|must|could|would|may|might)\s+([a-z]+(?:es|s))\b/i,
    guard: (m) => !/(ss|us|is|ous)$/i.test(m[1]) && m[1].length > 3 && !['always', 'sometimes', 'perhaps', 'this', 'thus', 'towards', 'afterwards', 'besides', 'hers', 'ours', 'yours', 'theirs'].includes(m[1].toLowerCase()),
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'After "can" or "should", does the verb change its form?',
      hint2: 'This is about modal verbs. What form comes after them?',
      hint3: 'Another example: "She can sings well." Which letter does not belong?',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: 'can이나 should 뒤에 오는 동사는 모양이 바뀌나요?' },
    }),
  },
  {
    id: 'adverb', type: 'grammar', tg: 1,
    re: /\b(?:explain\w*|use\s+it|uses\s+it|work\w*|writ\w+|think\w*|learn\w*|finish\w*|understand\w*|study|studies|run|runs|speak\w*|do\s+it)\s+(?:[a-z]+\s+){0,2}?(easy|wise|quick|careful|slow|clear|safe|bad|good|quiet|real|creative|happy)(?=\s*(?:[,.!?]|$)|\s+(?:so|and|because|if|but|when|than|too|every|all)\b)/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'This word tells HOW. Can it end in -ly?',
      hint2: 'This is about adverbs. Adjectives describe things; adverbs describe actions.',
      hint3: 'Another example: "She sings beautiful." → "She sings beautifully."',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '이 단어는 "어떻게" 하는지를 설명해요. -ly를 붙여야 할까요?' },
    }),
  },
  {
    id: 'comparative', type: 'grammar',
    re: /\bmore\s+(fast|easy|big|small|cheap|hot|cold|safe|quick|happy|busy|short|long|young|old|strong|cool|nice|hard)\b/i,
    card: (m) => ({
      fix: `Look at "more ${m[1]}".`,
      question: `How do we compare with "${m[1]}"? "More ${m[1]}", or…?`,
      hint2: 'This is about comparatives. Short words often add -er.',
      hint3: 'Another example: "This box is more small." → think "small → sm___er".',
      ko: { fix: `"more ${m[1]}"를 볼까요?`, question: `"${m[1]}"처럼 짧은 단어는 비교할 때 어떻게 바뀔까요?` },
    }),
  },
  {
    id: 'article', type: 'grammar', tg: 1,
    re: /\b(?:is|was|be)\s+((?:great|good|big|useful|helpful|bad|nice|smart|important|better|fair|simple|easy)\s+(?:study\s+)?(?:partner|tool|idea|way|thing|choice|example|solution|friend|teacher|helper|place|problem|plan|rule|habit|chance|step))\b/i,
    card: (m) => ({
      fix: `Look before "${m[1]}".`,
      question: 'This is one thing. Is a small word missing before it?',
      hint2: 'This is about articles. One thing often needs "a" or "an".',
      hint3: 'Another example: "My dog is good friend." → "My dog is ___ good friend."',
      ko: { fix: `"${m[1]}" 앞을 볼까요?`, question: '하나를 가리키는 말이에요. 앞에 작은 단어가 빠지지 않았나요?' },
    }),
  },
  {
    id: 'past-tense', type: 'grammar', tg: 1,
    re: /\b(?:last\s+(?:week|month|year|night|summer|winter|july|june|weekend|monday|friday)|yesterday)\b[^.!?]*?\b(?:I|we|he|she|they|my\s+\w+)\s+(use|go|have|do|see|get|make|eat|buy|write|study|learn|copy|scroll|sleep|feel|ask|find|watch|can['’]?t|can|is|are|try|play)\b/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'Your time word is in the past. Does your verb show the past?',
      hint2: 'This is about past tense. Many verbs add -ed; some change shape.',
      hint3: 'Another example: "Yesterday I walk to school." → "Yesterday I walk___ to school."',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '시간 표현이 과거예요. 동사도 과거 모양인가요?' },
    }),
  },
  {
    id: 'agreement', type: 'grammar', tg: 1,
    re: /\b(?:students|people|teens|teenagers|they|we|kids|parents|many\s+\w+s)\s+(?:who\s+)?(doesn['’]t|does|has|is|was)\b/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'The subject is "many people". Does this verb match it?',
      hint2: 'This is about subject–verb agreement. Plural subjects need plural verbs.',
      hint3: 'Another example: "My friends is kind." Which word should change?',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '주어가 여러 명이에요. 동사가 주어와 맞나요?' },
    }),
  },
  {
    id: 'am-agree', type: 'grammar',
    re: /\b(?:I|we|they|you)\s+(?:am|are|'m|’m|'re|’re)\s+(?:agree|disagree)\b/i,
    card: (m) => ({
      fix: `Look at "${m[0]}".`,
      question: '"Agree" is already a verb. Do we need "am" or "are" here?',
      hint2: 'This is about verbs. We say "I like…", not "I am like…".',
      hint3: 'Another example: "I am want pizza." Which word should go?',
      ko: { fix: `"${m[0]}" 부분을 볼까요?`, question: 'agree는 이미 동사예요. am/are가 필요할까요?' },
    }),
  },
  {
    id: 'third-person', type: 'grammar', tg: 1,
    re: /(?<!\b(?:let|lets|make|makes|made|help|helps|helped|can|could|will|would|should|must|may|might|to|does|did|do|not|don['’]t|doesn['’]t|didn['’]t|and|or|if)\s)\b(?:AI|it|he|she|social media|plastic|technology|the ban|a ban|my friend|my mom|my dad|my teacher|the government)\s+(help|make|give|take|have|do|go|cause|hurt|need|want|use|let|save|waste|keep|teach|change|become|look|seem|feel|show|mean|stop|protect|create|get|explain|answer|say|think)\b/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'The subject is ONE thing. What do we add to the verb?',
      hint2: 'This is about he / she / it verbs. They often end in -s.',
      hint3: 'Another example: "My cat sleep a lot." → "My cat sleep__ a lot."',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '주어가 하나(it, AI 등)예요. 동사에 무엇을 붙여야 할까요?' },
    }),
  },
  {
    id: 'quantifier', type: 'grammar', tg: 1,
    re: /\b(?:many|several|a few|few|a lot of|lots of|two|three|four|five)\s+(student|teen|teenager|kid|child|friend|cup|box|reason|problem|idea|thing|teacher|shop|person|country|app|minute|hour|day|year|class)\b(?![s'’])/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: '"Many" means more than one. Does this word show that?',
      hint2: 'This is about plural nouns after many / a lot of.',
      hint3: 'Another example: "I have many book." → "many book__".',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: 'many는 여러 개라는 뜻이에요. 단어도 여러 개 모양인가요?' },
    }),
  },
  {
    id: 'every-plural', type: 'grammar', tg: 1,
    re: /\b(?:every|each)\s+(students|teens|teenagers|kids|friends|cups|people|teachers|shops|days|persons|classes)\b/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: '"Every" talks about one at a time. Should this word be plural?',
      hint2: 'After every / each, we use a singular noun.',
      hint3: 'Another example: "every days" → "every da_".',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: 'every/each 뒤에는 하나를 뜻하는 모양이 와요. 복수형이 맞을까요?' },
    }),
  },
  {
    id: 'more-better', type: 'grammar',
    re: /\bmore\s+(?:better|worse|bigger|faster|easier|cheaper|safer|healthier|happier|smaller)\b/i,
    card: (m) => ({
      fix: `Look at "${m[0]}".`,
      question: 'This word already compares. Do we need "more"?',
      hint2: 'Words like "better" are already comparatives.',
      hint3: 'Another example: "more taller" → which word is extra?',
      ko: { fix: `"${m[0]}"를 볼까요?`, question: '이미 비교하는 단어예요. more가 또 필요할까요?' },
    }),
  },
  {
    id: 'in-other-hand', type: 'grammar',
    re: /\bin the other hand\b/i,
    card: (m) => ({
      fix: `Look at "${m[0]}".`,
      question: 'Which small word comes before "the other hand"?',
      hint2: 'This is a fixed phrase. Check it in a dictionary.',
      hint3: 'Another example: "___ the one hand… ___ the other hand…"',
      ko: { fix: `"${m[0]}"를 볼까요?`, question: '"the other hand" 앞에 오는 전치사는 무엇일까요?' },
    }),
  },
  {
    id: 'lower-i', type: 'grammar',
    find: (t) => { const m = t.match(/(?:^|[\s"“(])(i)(?=[\s'’])/); return m ? { target: 'i', at: m.index + m[0].length - 1 } : null },
    card: () => ({
      fix: 'Look at the word "i".',
      question: 'When we talk about ourselves, how do we write this word?',
      hint2: 'The word for yourself is always a capital letter.',
      hint3: 'Another example: "my friend and i went home."',
      ko: { fix: '"i"를 볼까요?', question: '나를 뜻하는 이 단어는 어떻게 써야 할까요?' },
    }),
  },
  {
    id: 'noun-number', type: 'grammar', tg: 1,
    re: /\b(?:copy|copies|copied|give|gives|write|writes|find|finds|get|gets|need|needs|have|has|use|uses|buy|buys)\s+(answer|reason|example|idea|cup|box|problem|tool|app|book|question)\b(?![s'’])/i,
    card: (m) => ({
      fix: `Look at "${m[1]}".`,
      question: 'Is it one thing or many? If one, is a small word missing?',
      hint2: 'One thing needs "a/an/the"; many things need -s.',
      hint3: 'Another example: "I need pencil." → "I need a pencil." or "I need pencils."',
      ko: { fix: `"${m[1]}"를 볼까요?`, question: '하나인가요, 여러 개인가요? 하나라면 앞에 작은 단어가 빠지지 않았나요?' },
    }),
  },
  // ---------- MECHANICS (counted as grammar) ----------
  {
    id: 'capital', type: 'grammar',
    find: (t) => (/^[a-z]/.test(t.trim()) && !/^i[\s'’]/.test(t.trim()) ? { target: firstWords(t, 1) } : null),
    card: () => ({
      fix: 'Look at the first letter of this sentence.',
      question: 'How should a sentence start?',
      hint2: 'Every sentence starts with a capital letter.',
      hint3: 'Another example: "my cat is cute." → "M_ cat is cute."',
      ko: { fix: '문장의 첫 글자를 볼까요?', question: '영어 문장은 어떻게 시작해야 할까요?' },
    }),
  },
  {
    id: 'end-punct', type: 'grammar',
    find: (t) => (t.trim() && !/[.!?]["”’)]?$/.test(t.trim()) ? { target: lastWords(t, 2) } : null),
    card: () => ({
      fix: 'Look at the end of this sentence.',
      question: 'What mark tells readers the sentence is finished?',
      hint2: 'Sentences end with a period (.), question mark (?), or exclamation mark (!).',
      hint3: 'Another example: "I like pizza" → something is missing at the end.',
      ko: { fix: '문장의 끝을 볼까요?', question: '문장이 끝났다는 걸 알려 주는 부호는 무엇일까요?' },
    }),
  },
]

function firstWords(t, n) { return t.trim().split(/\s+/).slice(0, n).join(' ') }
function lastWords(t, n) { const w = t.trim().split(/\s+/); return w.slice(-n).join(' ') }

const PRAISE = {
  opinion: 'Your opinion is easy to find!',
  reason: 'Your reason connects well to your opinion.',
  reason2: 'Nice — a second reason makes your column stronger.',
  example: 'Using your own life as an example is a great idea.',
  example2: 'Another example makes readers believe you.',
  other: 'Great job thinking about the other side!',
  conclusion: 'Your ending brings your column together.',
}

export function localAnalyzeBlock(block) {
  const text = block.text || ''
  const out = []
  let stopContent = false
  for (const r of RULES) {
    if (r.blocks && !r.blocks.includes(block.type)) continue
    if (stopContent && (r.type === 'content' || r.type === 'flow')) continue
    const hits = []
    if (r.find) {
      const f = r.find(text, block.type)
      if (f) hits.push({ target: f.target, start: f.at ?? text.indexOf(f.target), m: [f.target] })
    } else {
      const re = new RegExp(r.re.source, r.re.flags.includes('g') ? r.re.flags : r.re.flags + 'g')
      for (const m of text.matchAll(re)) {
        if (r.guard && !r.guard(m)) continue
        const tg = r.tg ?? 0
        const target = m[tg]
        hits.push({ target, start: m.index + (tg === 0 ? 0 : m[0].lastIndexOf(target)), m })
      }
    }
    for (const hit of hits) {
      // one note per mistake: two grammar rules can point at the same word ("many student")
      if (r.type === 'grammar' && out.some((o) => o.type === 'grammar' && o.target === hit.target && o.start === hit.start)) continue
      const card = r.card(hit.m, block)
      out.push({
        rule: r.id, type: r.type, priority: PRIORITY[r.type], block: block.id, blockType: block.type,
        target: hit.target, start: hit.start, praise: PRAISE[block.type], ...card,
      })
    }
    // A blank, Korean text or a very short block: fix that first, skip the other content checks
    if (hits.length && r.stop) stopContent = true
  }
  // Spelling
  for (const mm of text.matchAll(/[A-Za-z']+/g)) {
    const w = mm[0]
    if (SPELLING[w.toLowerCase()] && !out.some((o) => o.target === w)) {
      out.push({
        rule: 'spell:' + w.toLowerCase(), type: 'spelling', priority: 4, block: block.id, blockType: block.type,
        target: w, start: mm.index, praise: PRAISE[block.type],
        fix: 'Check the spelling of this word.',
        question: 'Try saying it slowly. Is a letter missing or in the wrong place?',
        hint2: 'Look it up in a dictionary, or type it into a search box.',
        hint3: `Another example: "frend" → "friend" (an "i" was missing).`,
        ko: { fix: '이 단어의 철자를 확인해 볼까요?', question: '천천히 소리 내어 읽어 보세요. 빠진 글자나 순서가 바뀐 글자가 있나요?' },
      })
    }
  }
  return out
}

export function localAnalyze(blocks) {
  return sortIssues(blocks.flatMap(localAnalyzeBlock))
}

export function sortIssues(list) {
  const order = (b) => ['opinion', 'reason', 'reason2', 'example', 'example2', 'other', 'conclusion'].indexOf(b)
  return list
    .sort((a, b) => a.priority - b.priority || order(a.blockType) - order(b.blockType))
    .map((x, i) => ({ ...x, id: x.id || `${x.block}-${x.rule}-${i}-${Math.random().toString(36).slice(2, 6)}` }))
}

// ---------- AI route with fallback ----------

async function callApi(body, ms = 12000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch('/api/penny', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: ctrl.signal,
    })
    if (!r.ok) throw new Error('api ' + r.status)
    const ct = r.headers.get('content-type') || ''
    if (!ct.includes('json')) throw new Error('not json')
    return await r.json()
  } finally {
    clearTimeout(timer)
  }
}

// Find the target as a whole word/phrase: "student" must NOT match inside "students",
// and "allow" must NOT match inside "allowed". Returns the index or -1.
export function findWord(text, target, near) {
  if (!text || !target) return -1
  const esc = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp('(?<![A-Za-z0-9\'’])' + esc + '(?![A-Za-z0-9])', 'g')
  let best = -1
  for (const m of text.matchAll(re)) {
    if (near == null) return m.index
    if (best < 0 || Math.abs(m.index - near) < Math.abs(best - near)) best = m.index
  }
  return best
}

const valid = (iss, blocks) => {
  const b = blocks.find((x) => x.id === iss.block)
  return b && iss.target && findWord(b.text, iss.target) >= 0
}

export async function analyzeColumn(blocks) {
  try {
    const data = await callApi({ mode: 'analyze', blocks: blocks.map(({ id, type, label, text }) => ({ id, type, label, text })) })
    const issues = (data.issues || [])
      .map((i) => ({ ...i, priority: PRIORITY[i.type] || 3, blockType: blocks.find((b) => b.id === i.block)?.type, rule: 'ai:' + (i.type || '') + ':' + i.target }))
      .filter((i) => valid(i, blocks))
    return { issues: sortIssues(issues), source: 'ai' }
  } catch {
    return { issues: localAnalyze(blocks), source: 'local' }
  }
}

// Check one block again after the student edits it.
// Returns the AI verdict (if any) plus a fresh local analysis; the caller reconciles all notes with applyRecheck().
export async function recheckBlock(block, issue, source) {
  const now = localAnalyzeBlock(block)
  if (source === 'ai') {
    try {
      const data = await callApi({ mode: 'recheck', block: { id: block.id, type: block.type, label: block.label, text: block.text }, issue: { type: issue.type, target: issue.target, fix: issue.fix } })
      const aiNew = (data.new_issues || [])
        .map((i) => ({ ...i, block: block.id, blockType: block.type, priority: PRIORITY[i.type] || 3, rule: 'ai:' + i.type + ':' + i.target, start: findWord(block.text, i.target) }))
        .filter((i) => i.target && i.start >= 0)
      return { aiFixed: !!data.fixed, aiNew: sortIssues(aiNew), now }
    } catch { /* AI not available: use the local result */ }
  }
  return { aiFixed: null, aiNew: [], now }
}

export function countWord(text, target) {
  let n = 0
  let i = findWord(text, target)
  while (i >= 0) {
    n++
    const rest = text.slice(i + target.length)
    const j = findWord(rest, target)
    i = j >= 0 ? i + target.length + j : -1
  }
  return n
}

const keyOf = (o) => o.rule + '|' + o.block + '|' + ((o.type === 'content' || o.type === 'flow' || ['capital', 'end-punct'].includes(o.rule)) ? '' : o.target)

/**
 * Decide which notes in this block are fixed after the edit.
 * Works by COUNT, so two identical mistakes ("student ... student") are handled one by one.
 * Returns { fixed: boolean for the checked note, close: [ids of other notes now fixed], add: [new notes] }
 */
export function applyRecheck(issues, states, blockId, text, res, checked) {
  const open = issues.filter((o) => o.block === blockId && (states[o.id]?.status === 'open'))
  const groups = {}
  open.forEach((o) => { (groups[keyOf(o)] = groups[keyOf(o)] || []).push(o) })
  const remaining = (o) => (o.rule.startsWith('ai:')
    ? countWord(text, o.target)
    : res.now.filter((n) => sameIssue(n, o)).length)

  let fixed = false
  const close = []
  const keptKeys = {}
  for (const [k, g] of Object.entries(groups)) {
    const avail = remaining(g[0])
    const hasChecked = g.some((o) => o.id === checked.id)
    let list = [...g].sort((x, y) => (x.start ?? 0) - (y.start ?? 0))
    if (hasChecked) {
      const checkedFixed = checked.rule.startsWith('ai:') && res.aiFixed !== null
        ? res.aiFixed || avail < g.length
        : avail < g.length
      fixed = checkedFixed
      list = list.filter((o) => o.id !== checked.id)
      if (!checkedFixed) list.unshift(checked) // it stays open
    }
    const keep = Math.max(0, Math.min(avail, list.length))
    list.slice(keep).forEach((o) => { if (o.id !== checked.id) close.push(o.id) })
    keptKeys[k] = keep
  }

  // New notes: local mistakes that are not covered by notes still open
  let add = []
  if (res.aiFixed !== null) {
    add = res.aiNew.filter((x) => !(keyOf(x) in keptKeys && keptKeys[keyOf(x)] > 0))
  } else {
    const seen = {}
    res.now.forEach((x) => {
      const k = keyOf(x)
      seen[k] = (seen[k] || 0) + 1
      if (seen[k] > (keptKeys[k] || 0)) add.push(x)
    })
  }
  return { fixed, close, add: sortIssues(add) }
}

// Block-level notes (content, flow, capital, period) match by rule; word-level notes also by the word.
export function sameIssue(a, b) {
  if (a.rule !== b.rule || a.block !== b.block) return false
  if (a.type === 'content' || a.type === 'flow' || ['capital', 'end-punct'].includes(a.rule)) return true
  return a.target === b.target
}

// Privacy check runs in the app, not the AI.
export function privacyCheck(text) {
  const found = []
  if (/\b\d{2,3}[-.\s]?\d{3,4}[-.\s]?\d{4}\b/.test(text)) found.push('a phone number')
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) found.push('an email address')
  if (/\bmy name is\b/i.test(text)) found.push('your real name')
  if (/\b[A-Z][a-z]+\s+(Middle|High|Elementary)\s+School\b/.test(text) || /[가-힣]+(중학교|고등학교|초등학교)/.test(text)) found.push('your school name')
  if (/\b\d+\s*(-?gil|-?ro|street|st\.|apt|아파트|동\s*\d+호)/i.test(text)) found.push('your address')
  return found
}

// Word meaning: built-in glossary first, then AI, otherwise null.
export function lookup(glossary = {}, raw) {
  const w = raw.toLowerCase().replace(/[’]/g, "'")
  const tries = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/er$/, ''), w.replace(/ed$/, ''), w.replace(/ing$/, ''), w.replace(/ier$/, 'y')]
  for (const t of tries) if (glossary[t]) return { word: t === w ? raw : t, meaning: glossary[t][0], ko: glossary[t][1] }
  return null
}

export async function defineWord(word, sentence) {
  try {
    const d = await callApi({ mode: 'define', word, sentence }, 8000)
    if (d && d.meaning) return { word, meaning: d.meaning, ko: d.ko || '' }
  } catch { /* offline */ }
  return null
}

/* ------------------------------------------------------------------
   "Penny, fix it for me" — only offered after Hint 3.
   Fixes ONLY the one problem and keeps the rest of the student's text.
------------------------------------------------------------------ */
const IRREGULAR_PLURAL = { child: 'children', person: 'people', man: 'men', woman: 'women' }
const pluralize = (w) => {
  const low = w.toLowerCase()
  if (IRREGULAR_PLURAL[low]) return IRREGULAR_PLURAL[low]
  if (/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + 'ies'
  if (/(s|x|z|ch|sh)$/i.test(w)) return w + 'es'
  return w + 's'
}
const singularize = (w) => {
  const low = w.toLowerCase()
  const inv = Object.entries(IRREGULAR_PLURAL).find(([, p]) => p === low)
  if (inv) return inv[0]
  if (/ies$/i.test(w)) return w.slice(0, -3) + 'y'
  if (/(ches|shes|xes|ses)$/i.test(w)) return w.slice(0, -2)
  return w.replace(/s$/i, '')
}
const PARTICIPLE = { allow: 'allowed', ban: 'banned', use: 'used', force: 'forced', make: 'made', give: 'given', close: 'closed', protect: 'protected', teach: 'taught' }
const ADVERB = { easy: 'easily', wise: 'wisely', quick: 'quickly', careful: 'carefully', slow: 'slowly', clear: 'clearly', safe: 'safely', bad: 'badly', good: 'well', quiet: 'quietly', real: 'really', creative: 'creatively', happy: 'happily' }
const COMPARATIVE = { fast: 'faster', easy: 'easier', big: 'bigger', small: 'smaller', cheap: 'cheaper', hot: 'hotter', cold: 'colder', safe: 'safer', quick: 'quicker', happy: 'happier', busy: 'busier', short: 'shorter', long: 'longer', young: 'younger', old: 'older', strong: 'stronger', cool: 'cooler', nice: 'nicer', hard: 'harder' }
const PAST = { use: 'used', go: 'went', have: 'had', do: 'did', see: 'saw', get: 'got', make: 'made', eat: 'ate', buy: 'bought', write: 'wrote', study: 'studied', learn: 'learned', copy: 'copied', scroll: 'scrolled', sleep: 'slept', feel: 'felt', ask: 'asked', find: 'found', watch: 'watched', "can't": "couldn't", 'can’t': 'couldn’t', can: 'could', is: 'was', are: 'were', try: 'tried', play: 'played' }
const AGREE = { "doesn't": "don't", 'doesn’t': 'don’t', does: 'do', has: 'have', is: 'are', was: 'were' }
const THIRD = { have: 'has', do: 'does', go: 'goes' }
const keepCase = (from, to) => (/^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to)
const thirdPerson = (v) => THIRD[v.toLowerCase()] || (/[^aeiou]y$/i.test(v) ? v.slice(0, -1) + 'ies' : /(s|x|z|ch|sh|o)$/i.test(v) ? v + 'es' : v + 's')
const SPELL_FIX = {
  homwork: 'homework', becuase: 'because', becasue: 'because', frist: 'first', beleive: 'believe', alot: 'a lot', thier: 'their', recieve: 'receive', untill: 'until', definately: 'definitely',
  enviroment: 'environment', opinon: 'opinion', studnets: 'students', studnet: 'student', conclution: 'conclusion', exemple: 'example', importent: 'important', probelm: 'problem',
  plastik: 'plastic', vacaton: 'vacation', freind: 'friend', freinds: 'friends', becaus: 'because', teh: 'the', wich: 'which', realy: 'really', usefull: 'useful', helpfull: 'helpful',
  truely: 'truly', goverment: 'government', diffrent: 'different', tommorow: 'tomorrow', writting: 'writing',
}

// Returns the fixed word/phrase for one local note, or null if Penny cannot fix it word-for-word.
function fixPiece(issue, piece) {
  const r = issue.rule
  const w = piece
  if (r.startsWith('spell:')) return keepCase(w, SPELL_FIX[w.toLowerCase()] || w)
  switch (r) {
    case 'plural': case 'quantifier': return keepCase(w, pluralize(w))
    case 'every-plural': return keepCase(w, singularize(w))
    case 'passive': return w.replace(/(allow|ban|use|force|make|give|close|protect|teach)$/i, (v) => PARTICIPLE[v.toLowerCase()] || v + 'ed')
    case 'modal-s': return w.replace(/(\w+?)(es|s)$/i, (all, stem, end) => (/(sh|ch|x|ss|o)$/i.test(stem) && end === 'es' ? stem : all.slice(0, -1)))
    case 'adverb': return keepCase(w, ADVERB[w.toLowerCase()] || w + 'ly')
    case 'comparative': return w.replace(/more\s+(\w+)/i, (_, a) => COMPARATIVE[a.toLowerCase()] || a + 'er')
    case 'article': return (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w
    case 'past-tense': return keepCase(w, PAST[w.toLowerCase()] || w + 'ed')
    case 'agreement': return keepCase(w, AGREE[w.toLowerCase()] || w)
    case 'third-person': return keepCase(w, thirdPerson(w))
    case 'more-better': return w.replace(/^more\s+/i, '')
    case 'am-agree': return w.replace(/\s+(am|are|'m|’m|'re|’re)\s+/i, ' ')
    case 'in-other-hand': return w.replace(/^in/i, (m) => (m[0] === 'I' ? 'On' : 'on'))
    case 'lower-i': return 'I'
    case 'noun-number': return 'the ' + w
    default: return null
  }
}

export function localFix(issue, text, blockType, kitExample) {
  const r = issue.rule || ''
  if (r === 'capital') return { text: text.trim()[0].toUpperCase() + text.trim().slice(1), why: 'A sentence starts with a capital letter.', whyKo: '문장은 대문자로 시작해요.' }
  if (r === 'end-punct') return { text: text.trimEnd() + '.', why: 'A sentence ends with a period.', whyKo: '문장 끝에는 마침표를 찍어요.' }
  if (r === 'other-connector') return { text: 'However, ' + text.trim()[0].toLowerCase() + text.trim().slice(1), why: '"However" shows that a different opinion is coming.', whyKo: 'However는 반대 의견이 나온다는 신호예요.' }
  if (r === 'conclusion-connector') return { text: 'In conclusion, ' + text.trim()[0].toLowerCase() + text.trim().slice(1), why: '"In conclusion" tells readers you are finishing.', whyKo: 'In conclusion은 글을 마무리한다는 신호예요.' }
  if (issue.type === 'content') {
    // Penny can't invent the student's idea; she shows a model sentence instead.
    return kitExample ? { model: kitExample, why: 'Here is a model sentence. Use it as a guide and write your own idea.', whyKo: '모범 문장이에요. 참고해서 내 생각으로 다시 써 보세요.' } : null
  }
  const at = findWord(text, issue.target, issue.start)
  if (at < 0) return null
  const fixed = fixPiece(issue, issue.target)
  if (fixed == null || fixed === issue.target) return null
  return { text: text.slice(0, at) + fixed + text.slice(at + issue.target.length), why: issue.hint2 || '', whyKo: '' }
}

export async function pennyFix(issue, block, source, kitExample) {
  if (source === 'ai' && issue.rule?.startsWith('ai:')) {
    try {
      const d = await callApi({ mode: 'fix', block: { id: block.id, label: block.label, text: block.text }, issue: { type: issue.type, target: issue.target, fix: issue.fix } }, 12000)
      if (d && d.corrected_text && d.corrected_text.trim() && d.corrected_text.trim() !== block.text.trim()) {
        return { text: d.corrected_text.trim(), why: d.explanation || '', whyKo: d.explanation_ko || '' }
      }
    } catch { /* fall back below */ }
    // fall back: find a matching local rule at the same place
    const local = localAnalyzeBlock(block).find((l) => l.target && (l.target.includes(issue.target) || issue.target.includes(l.target)))
    if (local) return localFix(local, block.text, block.type, kitExample)
    return issue.type === 'content' && kitExample ? localFix({ type: 'content' }, block.text, block.type, kitExample) : null
  }
  return localFix(issue, block.text, block.type, kitExample)
}
