// Vercel Serverless Function: Editor Penny (Gemini)
// Set GEMINI_API_KEY in Vercel > Project > Settings > Environment Variables.
// If the key is missing, the app automatically uses its built-in rule checker.

const COACH = `You are Editor Penny, a friendly English writing coach for Grade 2 high school students in Korea (CEFR B1+ to B2). They first read a 230-word news article, then write an opinion column.
Read the student's opinion column. Find ALL problems: meaning, missing parts, connectors and order, grammar, and spelling.
For each problem write one short "fix" (what to look at) and one "question" that helps the student find the answer by themselves, in easy English under 15 words per sentence.
Also write "hint2" (names the rule as a question) and "hint3" (the same pattern in a DIFFERENT sentence, never the student's own sentence).
Also write "praise": one specific praise for that block, and "ko": a natural Korean version of fix and question.
NEVER write the corrected word or sentence for the student's own text, not even inside a question (bad: "Is a letter missing in homework?" — that shows the answer).
Check carefully for: singular/plural nouns (student → many?), verb forms after modals and "be", adverbs vs adjectives, comparatives, articles, past tense, subject–verb agreement, spelling, missing connectors (However, In conclusion), and vague examples.
"hint2" names the grammar rule in easy words, as a question. "hint3" shows the SAME rule used correctly in a DIFFERENT, simple sentence.
Never judge the student's opinion.
If you are not sure, say "I think..." and suggest checking a dictionary.
"target" must be an EXACT substring copied from that block's text (the word or phrase to highlight; for content problems, the whole sentence).
"type" must be one of: content, flow, grammar, spelling.`

const ISSUE = {
  type: 'OBJECT',
  properties: {
    block: { type: 'STRING' },
    type: { type: 'STRING', enum: ['content', 'flow', 'grammar', 'spelling'] },
    target: { type: 'STRING' },
    praise: { type: 'STRING' },
    fix: { type: 'STRING' },
    question: { type: 'STRING' },
    hint2: { type: 'STRING' },
    hint3: { type: 'STRING' },
    ko: { type: 'OBJECT', properties: { fix: { type: 'STRING' }, question: { type: 'STRING' } }, required: ['fix', 'question'] },
  },
  required: ['block', 'type', 'target', 'fix', 'question', 'hint2', 'hint3', 'ko'],
}

const SCHEMAS = {
  analyze: { type: 'OBJECT', properties: { issues: { type: 'ARRAY', items: ISSUE } }, required: ['issues'] },
  recheck: {
    type: 'OBJECT',
    properties: { fixed: { type: 'BOOLEAN' }, new_issues: { type: 'ARRAY', items: ISSUE } },
    required: ['fixed', 'new_issues'],
  },
}

// Try the configured model first, then fall back to newer ones if Google retired it.
const MODELS = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean)

async function callModel(model, key, prompt, schema, system) {
  const generationConfig = { temperature: 0.2, responseMimeType: 'application/json', responseSchema: schema }
  if (model.startsWith('gemini-2.5')) generationConfig.thinkingConfig = { thinkingBudget: 0 }
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    }),
  })
}

async function gemini(prompt, schema, system = COACH) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw Object.assign(new Error('GEMINI_API_KEY is not set'), { status: 503 })
  let last = ''
  for (const model of [...new Set(MODELS)]) {
    const r = await callModel(model, key, prompt, schema, system)
    if (r.ok) {
      const data = await r.json()
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('') || '{}'
      return JSON.parse(text)
    }
    last = `Gemini error ${r.status} (${model}): ` + (await r.text()).slice(0, 300)
    if (r.status !== 404 && r.status !== 400) break // only switch models when the model is missing or rejects the request
  }
  throw Object.assign(new Error(last), { status: 502 })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    if (body.mode === 'analyze') {
      const column = (body.blocks || []).map((b) => `[block id="${b.id}" label="${b.label}"] ${b.text}`).join('\n')
      const out = await gemini(`Student column (one block per line):\n${column}\n\nReturn every problem. Use the block id in "block".`, SCHEMAS.analyze)
      return res.status(200).json(out)
    }
    if (body.mode === 'recheck') {
      const { block, issue } = body
      const out = await gemini(
        `The student revised the ${block.label} block. Earlier problem (${issue.type}): around "${issue.target}" — "${issue.fix}".\nNew text: ${block.text}\n\nIs the earlier problem fixed? Also list any NEW problems in this text (use block id "${block.id}").`,
        SCHEMAS.recheck,
      )
      return res.status(200).json(out)
    }
    if (body.mode === 'define') {
      const out = await gemini(
        `Define the English word "${body.word}" as used in this sentence: "${body.sentence}". Give "meaning": a short easy-English meaning (under 12 words, CEFR A2) and "ko": a short Korean meaning.`,
        { type: 'OBJECT', properties: { meaning: { type: 'STRING' }, ko: { type: 'STRING' } }, required: ['meaning', 'ko'] },
      )
      return res.status(200).json(out)
    }
    if (body.mode === 'fix') {
      // Only used after Hint 3, when the student asked Penny to show the fix.
      const { block, issue } = body
      const out = await gemini(
        `The student could not fix this problem after three hints, so now you may show the answer.\nBlock: ${block.label}\nText: ${block.text}\nProblem (${issue.type}) around "${issue.target}": ${issue.fix}\n\nReturn "corrected_text": the same text with ONLY this one problem fixed (change as little as possible; keep the student's ideas and other words). Return "explanation": one short easy-English sentence about the rule, and "explanation_ko": the same in Korean.`,
        { type: 'OBJECT', properties: { corrected_text: { type: 'STRING' }, explanation: { type: 'STRING' }, explanation_ko: { type: 'STRING' } }, required: ['corrected_text', 'explanation', 'explanation_ko'] },
        'You are Editor Penny, a kind English writing coach for Grade 2 high school students in Korea. The student already tried three hints. Show the corrected text for ONE problem only, changing as few words as possible. Never change the student\'s opinion or ideas. Answer only in JSON.',
      )
      return res.status(200).json(out)
    }
    return res.status(400).json({ error: 'unknown mode' })
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message })
  }
}
