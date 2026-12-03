import { useEffect, useMemo, useRef, useState } from 'react'
import { TOPICS, BLOCK_TYPES, RANKS, XP, BLOCK_CONNECTORS, ALL_CONNECTORS, NOTE_FOR } from '../lib/content.js'
import { useStore, update, useDraft, giveBadge, addWord, touchStreak, saveNow } from '../lib/store.js'
import { analyzeColumn, recheckBlock, applyRecheck, privacyCheck, lookup, defineWord, findWord, pennyFix, localAnalyzeBlock } from '../lib/penny.js'
import { go } from '../lib/router.js'
import { speak } from '../lib/speak.js'
import Icon from '../components/Icon.jsx'
import Reporter from '../components/Reporter.jsx'
import Scene from '../components/Scenes.jsx'

const STEPS = ['Briefing', 'Build', 'Editor Check', 'Publish']
const TYPE_STYLE = {
  content: { label: 'CONTENT', color: '#B5452F' },
  flow: { label: 'FLOW', color: '#3C6E9F' },
  grammar: { label: 'GRAMMAR', color: '#9A7316' },
  spelling: { label: 'SPELLING', color: '#B5452F' },
}

export default function Mission({ topicId }) {
  const topic = TOPICS.find((t) => t.id === topicId)
  const s = useStore()
  const [draft, setDraft] = useDraft(topicId)

  useEffect(() => {
    if (topic && !draft) {
      update((n) => {
        n.drafts[topicId] = {
          topicId, step: 0, stance: null, notes: {}, blocks: {}, types: RANKS[n.profile.rank].blocks,
          rank: n.profile.rank, kitUsed: { words: 0, phrases: 0, examples: 0 }, kitStep: {},
          started: new Date().toISOString(),
        }
        touchStreak(n)
      })
    }
  }, [topic, draft, topicId])

  if (!topic) return <div className="empty">Topic not found. <button className="linkbtn" onClick={() => go('front')}>Back to the front page</button></div>
  if (!draft) return null

  const blocks = draft.types.map((type) => ({ id: type, type, ...BLOCK_TYPES[type], text: draft.blocks[type] || '' }))
  const setStep = (n) => { setDraft((d) => { d.step = n }); window.scrollTo(0, 0) }

  return (
    <>
      <div className="mission-head">
        <div>
          <p className="rubric">Opinion desk <span>·</span> {topic.category[0] + topic.category.slice(1).toLowerCase()}</p>
          <h2 className="h-serif">{topic.headline}</h2>
        </div>
        <span className="chip" style={{ flex: 'none' }}>{RANKS[draft.rank].name}</span>
      </div>
      <div className="steps" aria-label="Progress">
        {STEPS.map((name, i) => (
          <div key={name} className={i === draft.step ? 'on' : i < draft.step ? 'done' : ''}><span className="n">{i < draft.step ? '✓' : i + 1}</span>{name}</div>
        ))}
      </div>

      {draft.step === 0 && <Briefing topic={topic} draft={draft} setDraft={setDraft} lastFix={s.fixes.filter((f) => f.status === 'fixed').at(-1)} next={() => setStep(1)} />}
      {draft.step === 1 && <Build topic={topic} draft={draft} setDraft={setDraft} blocks={blocks} back={() => setStep(0)} next={() => setStep(2)} />}
      {draft.step === 2 && <EditorCheck topic={topic} draft={draft} setDraft={setDraft} blocks={blocks} back={() => setStep(1)} next={() => setStep(3)} />}
      {draft.step === 3 && <Publish topic={topic} draft={draft} setDraft={setDraft} blocks={blocks} back={() => setStep(2)} />}
    </>
  )
}

/* ------------------------------------------------------------------ */
function ClearButton({ label, title, lines, keep, confirm, disabled, onClear }) {
  const [ask, setAsk] = useState(false)
  return (
    <>
      <button className="btn sm ghost clear-btn" disabled={disabled} onClick={() => setAsk(true)}><Icon name="reset" size={15} /> {label}</button>
      {ask && (
        <div className="overlay" onClick={() => setAsk(false)}>
          <div className="slip" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
            <p className="slip-kicker">Editor’s desk</p>
            <h3 className="slip-title">{title}</h3>
            <div className="slip-body">{lines.map((l) => <p key={l}>{l}</p>)}</div>
            <div className="slip-actions">
              <button onClick={() => setAsk(false)} autoFocus>{keep}</button>
              <button className="danger" onClick={() => { onClear(); setAsk(false) }}>{confirm}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function SaveDraft({ setDraft }) {
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    setDraft((d) => { d.savedAt = new Date().toISOString() })
    let where = 'browser'
    try { where = await saveNow() } catch { where = 'error' }
    const t = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    setMsg(where === 'account' ? `${t} 계정에 저장됐어요`
      : where === 'error' ? '인터넷 연결을 확인해 주세요. 이 브라우저에는 저장됐어요.'
      : `${t} 이 브라우저에 저장됐어요 · 로그인하면 계정으로 옮겨져요`)
    setBusy(false)
  }
  return (
    <span className="save-draft">
      {msg && <span className="save-msg" role="status">{msg}</span>}
      <button className="btn" onClick={save} disabled={busy}><Icon name="check" size={16} /> {busy ? 'Saving…' : 'Save draft'}</button>
    </span>
  )
}

function Briefing({ topic, draft, setDraft, lastFix, next }) {
  const [ko, setKo] = useState(false)
  const setNote = (k, v) => setDraft((d) => { d.notes[k] = v })
  const outfit = useStore().profile.outfit
  return (
    <>
      <div className="two">
        <div>
          <figure className="news-photo" style={{ marginBottom: 16 }}>
            <Scene topicId={topic.id} outfit={outfit} />
            <figcaption>{topic.caption}</figcaption>
          </figure>
          <p className="kicker">Read the story</p>
          <h3 className="story-title">{topic.article.title}</h3>
          <p className="story-dek">{topic.article.dek}</p>
          <div className="byline">By The Daily Issue news desk · {topic.article.paragraphs.join(' ').split(/\s+/).length} words · about 3 min read</div>
          <div className="row" style={{ margin: '4px 0 10px', gap: 6 }}>
            <button className="btn sm" onClick={() => setKo(!ko)}>{ko ? '한국어 도움 끄기' : '한국어 도움'}</button>
            <button className="btn sm ghost" onClick={() => speak(topic.article.paragraphs.join(' '))}><Icon name="sound" size={16} /> Listen</button>
            <button className="btn sm ghost" onClick={() => speak(topic.article.paragraphs.join(' '), true)}>Slow</button>
          </div>
          <WordArticle topic={topic} showKo={ko} />
        </div>

        <div className="brief-side">
          <p className="col-head" style={{ marginBottom: 12 }}>Your position</p>
          <p style={{ fontWeight: 700, margin: '0 0 10px' }}>Where do you stand?</p>
          <div className="stance">
            {['agree', 'disagree'].map((k) => (
              <button key={k} className={draft.stance === k ? 'on' : ''} onClick={() => setDraft((d) => { d.stance = k })}>
                {k === 'agree' ? 'I agree' : 'I disagree'}
              </button>
            ))}
          </div>
          <div className="notes-head">
            <p className="small muted" style={{ margin: 0 }}>Reporter’s notes — 한국어로 메모해도 괜찮아요. 이 메모는 다음 단계에서 문장 블록 옆에 그대로 보여요.</p>
            <ClearButton label="Clear notes" title="Start your notes over?"
              lines={['메모 네 칸이 모두 비워져요.', '찬성·반대 선택은 그대로 남아요.']}
              keep="Keep my notes" confirm="Clear notes"
              disabled={!Object.values(draft.notes).some((t) => t && t.trim())}
              onClear={() => setDraft((d) => { d.notes = {} })} />
          </div>
          <label className="field"><span>My reason</span><textarea rows={2} value={draft.notes.reason || ''} onChange={(e) => setNote('reason', e.target.value)} placeholder="왜 그렇게 생각하나요? 이유를 하나 적어 보세요." /></label>
          <label className="field"><span>My example</span><textarea rows={2} value={draft.notes.example || ''} onChange={(e) => setNote('example', e.target.value)} placeholder="언제, 어디서, 무슨 일이 있었나요?" /></label>
          <label className="field"><span>The other side</span><textarea rows={2} value={draft.notes.other || ''} onChange={(e) => setNote('other', e.target.value)} placeholder="반대 입장인 사람은 뭐라고 말할까요?" /></label>
          <label className="field"><span>My conclusion</span><textarea rows={2} value={draft.notes.conclusion || ''} onChange={(e) => setNote('conclusion', e.target.value)} placeholder="독자에게 마지막으로 하고 싶은 한마디는?" /></label>
          {lastFix && (
            <div className="ko-box"><b>Last time I fixed:</b> “{lastFix.after}”</div>
          )}
        </div>
      </div>
      <div className="nav-bottom">
        <button className="btn ghost" onClick={() => go('front')}><Icon name="back" /> Front page</button>
        <span className="spacer" />
        <SaveDraft setDraft={setDraft} />
        <button className="btn primary" disabled={!draft.stance} onClick={next}>Start building <Icon name="arrow" /></button>
      </div>
    </>
  )
}

/* Every word in the news is tappable: see its meaning, then save it. */
function WordArticle({ topic, showKo }) {
  const s = useStore()
  const [pick, setPick] = useState(null) // { word, meaning, ko, loading, custom }
  const paras = topic.article.paragraphs
  const saved = (w) => s.words.some((x) => x.word.toLowerCase() === w.toLowerCase() && (x.topicId || topic.id) === topic.id)

  const choose = async (raw, i, tokens) => {
    const next = tokens[i + 2]
    const two = next && /^\s+$/.test(tokens[i + 1]) ? lookup(topic.glossary, raw + ' ' + next) : null
    const hit = two || lookup(topic.glossary, raw)
    if (hit) return setPick({ ...hit, word: two ? raw + ' ' + next : raw })
    setPick({ word: raw, loading: true })
    const sentence = (paras.join(' ').match(new RegExp('[^.!?]*\\b' + raw.replace(/[^\\w-]/g, '') + '\\b[^.!?]*[.!?]')) || [paras[0]])[0]
    const d = await defineWord(raw, sentence)
    setPick((p) => (p && p.word === raw ? (d ? { ...d, word: raw } : { word: raw, custom: true, meaning: '', ko: '' }) : p))
  }

  const save = () => update((n) => addWord(n, pick.word, pick.meaning, pick.ko, topic.id))

  return (
    <>
      <div className="story-body">
        {paras.map((para, pi) => {
          const tokens = para.split(/([A-Za-zÀ-ÿ'’-]+)/)
          return (
            <div key={pi}>
              <p className={'article words' + (pi === 0 ? ' dropcap' : '')}>
                {tokens.map((t, i) => (/^[A-Za-zÀ-ÿ'’-]+$/.test(t) ? (
                  <span key={i} role="button" tabIndex={0} className={'w' + (pick && pick.word.split(' ')[0] === t ? ' on' : '') + (saved(t) ? ' saved' : '')}
                    onClick={() => choose(t, i, tokens)} onKeyDown={(e) => e.key === 'Enter' && choose(t, i, tokens)}>{t}</span>
                ) : t))}
              </p>
              {showKo && <p className="ko-para">{topic.article.ko[pi]}</p>}
            </div>
          )
        })}
      </div>
      <div className="row small" style={{ marginTop: 10 }}>
        <span className="muted">Key words:</span>
        {topic.keyWords.map(([w, m]) => (
          <button key={w} className={'kw' + (saved(w) ? ' saved' : '')} onClick={() => setPick({ word: w, meaning: m, ko: lookup(topic.glossary, w)?.ko || '' })}>{w}</button>
        ))}
      </div>
      <p className="small muted" style={{ margin: '6px 0 0' }}>모르는 단어를 눌러 보세요. 뜻을 보고 My Notebook에 저장할 수 있어요.</p>
      {pick && (
        <div className="word-card">
          <div className="row" style={{ gap: 8 }}>
            <b className="wc-word">{pick.word}</b>
            <button className="btn sm ghost" onClick={() => speak(pick.word, true)} aria-label="Listen"><Icon name="sound" size={16} /></button>
            <span className="spacer" />
            <button className="btn sm ghost" onClick={() => setPick(null)} aria-label="Close">✕</button>
          </div>
          {pick.loading ? <p className="muted" style={{ margin: '4px 0' }}>Looking it up…</p> : pick.custom ? (
            <>
              <p className="small muted" style={{ margin: '4px 0 8px' }}>
                이 단어는 사전에서 찾아보세요: <a href={`https://en.dict.naver.com/#/search?query=${encodeURIComponent(pick.word)}`} target="_blank" rel="noreferrer">네이버 영어사전</a>. 찾은 뜻을 적고 저장할 수 있어요.
              </p>
              <input type="text" placeholder="뜻을 적어 보세요 (예: 걱정하다)" value={pick.ko} onChange={(e) => setPick({ ...pick, ko: e.target.value })} />
            </>
          ) : (
            <>
              <p style={{ margin: '4px 0 2px' }}>{pick.meaning}</p>
              {pick.ko && <p className="muted" style={{ margin: 0 }}>{pick.ko}</p>}
            </>
          )}
          {!pick.loading && (
            <div style={{ marginTop: 10 }}>
              {saved(pick.word) ? (
                <span className="stamp"><Icon name="check" size={13} /> Saved to My Notebook</span>
              ) : (
                <button className="btn sm primary" disabled={pick.custom && !pick.ko.trim()} onClick={save}>Save to My Notebook</button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
function Build({ topic, draft, setDraft, blocks, back, next }) {
  const [active, setActive] = useState(blocks[0].id)
  const [kitOpen, setKitOpen] = useState(false)
  const [modal, setModal] = useState(false)
  const refs = useRef({})
  const sel = useRef({})
  const rank = RANKS[draft.rank]
  const filled = blocks.filter((b) => b.text.trim()).length
  const activeBlock = blocks.find((b) => b.id === active)
  const k = topic.kit[active]
  const step = draft.kitStep[active] || 1
  const column = blocks.map((b) => b.text.trim()).filter(Boolean).join(' ')

  const setText = (id, v) => setDraft((d) => { d.blocks[id] = v })
  const noteFor = (type) => {
    const k = NOTE_FOR[type]
    if (k === 'opinion') return draft.stance === 'agree' ? '찬성 (I agree)' : '반대 (I disagree)'
    return (draft.notes[k] || '').trim()
  }

  const insert = (word, kind) => {
    const id = active
    const cur = draft.blocks[id] || ''
    const pos = sel.current[id] ?? cur.length
    const before = cur.slice(0, pos)
    const after = cur.slice(pos)
    const pad = before && !/\s$/.test(before) ? ' ' : ''
    const pad2 = after && !/^[\s.,!?]/.test(after) ? ' ' : ''
    const v = before + pad + word + pad2 + after
    setDraft((d) => { d.blocks[id] = v; d.kitUsed[kind] += 1 })
    sel.current[id] = (before + pad + word).length
    requestAnimationFrame(() => {
      const el = refs.current[id]
      if (el) { el.focus(); el.setSelectionRange(sel.current[id], sel.current[id]) }
    })
  }

  const openKit = () => {
    setKitOpen(!kitOpen)
    update((n) => {
      if (!n.profile.kitOpened) { n.profile.kitOpened = true; n.profile.xp += XP.firstOpenKit; giveBadge(n, 'packed') }
    })
  }
  const moreHelp = () => setDraft((d) => {
    d.kitStep[active] = Math.min(3, (d.kitStep[active] || 1) + 1)
    if (d.kitStep[active] === 3) d.kitUsed.examples += 1
  })

  return (
    <>
      <div className="progress-line">
        <span>{filled} of {blocks.length} blocks written</span>
        <div className="bar"><i style={{ width: `${(filled / blocks.length) * 100}%` }} /></div>
        <button className="btn sm ghost" onClick={() => speak(column)} disabled={!column}><Icon name="sound" size={16} /> Listen</button>
        <button className="btn sm ghost" onClick={() => speak(column, true)} disabled={!column}>Slow</button>
        <ClearButton label="Clear all" title="Start your column over?"
          lines={['블록에 쓴 문장이 모두 비워져요.', '브리핑에서 쓴 메모는 그대로 남아요.']}
          keep="Keep writing" confirm="Clear all blocks"
          disabled={!filled}
          onClear={() => { setDraft((d) => { d.blocks = {} }); sel.current = {} }} />
      </div>

      <div className="build">
        <div>
          {blocks.map((b) => (
            <div key={b.id} className={'block' + (active === b.id ? ' active' : '')} style={{ '--c': b.color }} onClick={() => setActive(b.id)}>
              <header><b>{b.label}</b><span>{b.question}</span></header>
              <textarea
                ref={(el) => (refs.current[b.id] = el)}
                rows={2}
                value={b.text}
                placeholder={rank.placeholders ? b.placeholder : `Write your ${b.label.toLowerCase()} sentence.`}
                onFocus={() => setActive(b.id)}
                onChange={(e) => { setText(b.id, e.target.value); sel.current[b.id] = e.target.selectionStart }}
                onSelect={(e) => (sel.current[b.id] = e.target.selectionStart)}
              />
            </div>
          ))}

          <div className="kit">
            <button className="kit-tab" onClick={openKit} aria-expanded={kitOpen}>
              <span className="row" style={{ gap: 8 }}><Icon name="bag" /> Press Kit · {activeBlock.label}</span>
              <span>{kitOpen ? '▼ Close' : '▲ Open'}</span>
            </button>
            {kitOpen && (
              <div className="kit-body">
                <div className="kit-levels" aria-label="Press Kit levels">
                  {['Words & connectors', 'Phrases', 'Example sentence'].map((name, i) => (
                    <span key={name} className={`kit-level lv${i + 1}` + (step >= i + 1 ? ' open' : '')}>
                      <b>LV{i + 1}</b> {name} {step < i + 1 && <span aria-label="locked">🔒</span>}
                    </span>
                  ))}
                </div>

                <section className="kit-sec lv1">
                  <div className="kit-sec-head"><span className="lv-badge">LV1</span> Word cards <small>tap to add</small></div>
                  <div className="kit-row">
                    {k.words.map((w) => <button key={w} className="wordcard" onClick={() => insert(w, 'words')}>{w}</button>)}
                  </div>
                  <div className="kit-sec-head"><span className="lv-badge">LV1</span> Connectors for this block</div>
                  <div className="kit-row">
                    {(BLOCK_CONNECTORS[active] || []).map((c) => <button key={c} className="wordcard conn" onClick={() => insert(c, 'words')}>{c}</button>)}
                  </div>
                </section>

                {step >= 2 && (
                  <section className="kit-sec lv2">
                    <div className="kit-sec-head"><span className="lv-badge">LV2</span> Phrase cards <small>tap to add</small></div>
                    <div className="kit-row">
                      {k.phrases.map((w) => <button key={w} className="wordcard" onClick={() => insert(w, 'phrases')}>{w}</button>)}
                    </div>
                  </section>
                )}
                {step >= 3 && (
                  <section className="kit-sec lv3">
                    <div className="kit-sec-head"><span className="lv-badge">LV3</span> Example sentence <small>read it, then write your own</small></div>
                    <p className="example-sent">{k.examples[draft.stance || 'agree']}</p>
                  </section>
                )}
                {step < 3 && (
                  <button className={`btn sm kit-more lv${step + 1}`} onClick={moreHelp}>
                    Need more help? Open <b>LV{step + 1}</b> · {step === 1 ? 'Phrases' : 'Example sentence'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="notebook" aria-label="Reporter's notes">
          <div className="nb-rings" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
          <div className="nb-page">
            <div className="nb-title">Reporter’s notes</div>
            {blocks.map((b) => (
              <div key={b.id} className={'nb-item' + (active === b.id ? ' on' : '')} style={{ '--c': b.color }} onClick={() => setActive(b.id)}>
                <div className="nb-label">{b.label}</div>
                <div className="nb-text">{noteFor(b.type) || <span className="nb-empty">메모 없음</span>}</div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <div className="nav-bottom">
        <button className="btn ghost" onClick={back}><Icon name="back" /> Back</button>
        <span className="spacer" />
        <SaveDraft setDraft={setDraft} />
        <button className="btn primary" disabled={filled < blocks.length} onClick={() => setModal(true)}>Send to Editor Penny <Icon name="arrow" /></button>
      </div>
      {modal && <SelfCheck blocks={blocks} draft={draft} setDraft={setDraft} close={() => setModal(false)} next={next} />}
    </>
  )
}

function SelfCheck({ blocks, draft, setDraft, close, next }) {
  const text = blocks.map((b) => b.text).join(' ')
  const connectors = ALL_CONNECTORS.filter((c) => text.toLowerCase().includes(c.replace(',', '').toLowerCase())).length
  const privacy = privacyCheck(text)
  const items = [
    'I wrote my opinion clearly.',
    'I gave a reason and an example.',
    `I used 2 or more connectors. (I found ${connectors})`,
  ]
  const [checked, setChecked] = useState([false, false, false])
  const ok = checked.every(Boolean) && privacy.length === 0
  return (
    <div className="overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Before you send</h3>
        <p className="muted" style={{ marginTop: 0 }}>Check your own column first.</p>
        {items.map((t, i) => (
          <label key={t} className="check-item">
            <input type="checkbox" checked={checked[i]} onChange={() => setChecked(checked.map((c, j) => (i === j ? !c : c)))} />
            <span>{t}</span>
          </label>
        ))}
        {privacy.length > 0 && (
          <div className="warn">It looks like you wrote {privacy.join(', ')}. Please remove it before sending. (개인정보는 지워 주세요.)</div>
        )}
        <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={close}>Keep writing</button>
          <button className="btn primary" disabled={!ok} onClick={() => { setDraft((d) => { d.selfCheck = true; d.first = d.first || { ...d.blocks }; d.issues = null }); next() }}>Send</button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
function EditorCheck({ draft, setDraft, blocks, back, next }) {
  const [loading, setLoading] = useState(!draft.issues)
  const [selId, setSelId] = useState(null)
  const issues = draft.issues || []
  const states = draft.issueState || {}

  useEffect(() => {
    if (draft.issues) return
    let alive = true
    setLoading(true)
    analyzeColumn(blocks).then(({ issues, source }) => {
      if (!alive) return
      setDraft((d) => {
        d.issues = issues
        d.source = source
        d.issueState = Object.fromEntries(issues.map((i) => [i.id, { status: 'open', hint: 1 }]))
      })
      setLoading(false)
    })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.issues])

  if (loading) {
    return (
      <div className="loading">
        <Reporter size={120} />
        <p style={{ fontWeight: 700, marginBottom: 0 }}>Editor Penny is reading your column…</p>
        <div className="pencil-line"><i /></div>
      </div>
    )
  }

  const open = issues.filter((i) => states[i.id]?.status === 'open')
  const doneCount = issues.length - open.length
  const firstOpen = open[0]?.id
  const sel = issues.find((i) => i.id === selId)

  return (
    <>
      <div className="row" style={{ marginBottom: 14 }}>
        <b>Editor’s notes: {doneCount} of {issues.length} done</b>
        <span className="spacer" />
        <div className="legend">
          <span><i style={{ background: 'rgba(181,69,47,.25)' }} />Content</span>
          <span><i style={{ borderBottom: '2px dashed #3C6E9F' }} />Flow</span>
          <span><i style={{ borderBottom: '2px solid #C9962B' }} />Grammar</span>
          <span><i style={{ borderBottom: '2px solid #B5452F' }} />Spelling</span>
        </div>
      </div>

      <div className="check">
        <div>
          <div className="column-paper">
            {blocks.map((b) => (
              <p key={b.id}>
                <span className="blk-label" style={{ color: b.color }}>{b.label}</span>
                <Highlighted block={b} issues={issues} states={states} selId={selId} firstOpen={firstOpen} onPick={setSelId} />
              </p>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>
            Tap a highlight to see Penny’s note. {draft.source === 'local' && '(Offline editor mode: built-in checker)'}
          </p>
        </div>

        <div>
          {sel ? (
            <HintCard key={sel.id} issue={sel} block={blocks.find((b) => b.id === sel.block)} draft={draft} setDraft={setDraft} close={() => setSelId(null)} onNext={() => setSelId(null)} />
          ) : (
            <div className="hintcard" style={{ position: 'static' }}>
              <div className="penny"><div className="face">P</div><div><b>Editor Penny</b><div className="small muted">Your writing coach</div></div></div>
              {issues.length === 0 ? (
                <p>Wow — I couldn’t find anything to fix. Your column is ready to publish! 🎉</p>
              ) : open.length === 0 ? (
                <p>Every note is done. Your column is ready to publish! 🎉</p>
              ) : (
                <>
                  <p>I left <b>{open.length}</b> notes on your column. Start with the one marked <span className="start-here" style={{ verticalAlign: 'baseline' }}>START HERE</span>, or pick any note you like.</p>
                  <button className="btn sm dark" onClick={() => setSelId(firstOpen)}>Open first note</button>
                </>
              )}
              <p className="small muted" style={{ marginBottom: 0 }}>AI can be wrong.</p>
            </div>
          )}
        </div>
      </div>

      <div className="nav-bottom">
        <button className="btn ghost" onClick={() => { setDraft((d) => { d.issues = null }); back() }}><Icon name="back" /> Rewrite blocks</button>
        <button className="btn primary" disabled={open.length > 0} onClick={next}>Go to publish <Icon name="arrow" /></button>
      </div>
    </>
  )
}

function locate(text, issue) {
  // whole-word match, closest to where the note was first found
  return findWord(text, issue.target, issue.start)
}

// Keep the last word, the note number and the START HERE tag together on one line.
function Tail({ text, children }) {
  const cut = text.lastIndexOf(' ')
  const head = cut >= 0 ? text.slice(0, cut + 1) : ''
  const last = cut >= 0 ? text.slice(cut + 1) : text
  return (
    <>
      {head && <span className="t">{head}</span>}
      <span className="nw"><span className="t">{last}</span>{children}</span>
    </>
  )
}

function Highlighted({ block, issues, states, selId, firstOpen, onPick }) {
  const text = block.text
  const mine = issues
    .map((i, n) => ({ ...i, n: n + 1 }))
    .filter((i) => i.block === block.id)
    .map((i) => ({ ...i, at: i.rule === 'end-punct' ? -1 : locate(text, i) }))
  const placed = []
  const extra = []
  mine.filter((i) => i.at >= 0).sort((a, b) => a.at - b.at || b.target.length - a.target.length).forEach((i) => {
    const last = placed.at(-1)
    if (last && i.at < last.at + last.target.length) extra.push(i)
    else placed.push(i)
  })
  mine.filter((i) => i.at < 0 && states[i.id]?.status === 'open').forEach((i) => extra.push(i))

  const parts = []
  let pos = 0
  placed.forEach((i) => {
    if (i.at > pos) parts.push(text.slice(pos, i.at))
    const st = states[i.id]?.status
    const cls = ['hl', i.type, i.id === selId ? 'sel' : '', st === 'fixed' || st === 'penny' ? 'done' : '', st === 'penny' ? 'by-penny' : '', st === 'skip' ? 'skip' : ''].join(' ')
    parts.push(
      <mark key={i.id} className={cls} onClick={() => st === 'open' && onPick(i.id)} role="button" tabIndex={st === 'open' ? 0 : -1} onKeyDown={(e) => e.key === 'Enter' && st === 'open' && onPick(i.id)}>
        <Tail text={text.slice(i.at, i.at + i.target.length)}>
          <sup>{st === 'fixed' ? '✓' : st === 'penny' ? 'P' : i.n}</sup>
          {i.id === firstOpen && <span className="start-here">START HERE</span>}
        </Tail>
      </mark>,
    )
    pos = i.at + i.target.length
  })
  parts.push(text.slice(pos))
  return (
    <>
      {parts}
      {extra.map((i) => {
        const st = states[i.id]?.status
        return (
          <mark key={i.id} className={['hl', i.type, i.id === selId ? 'sel' : '', st === 'fixed' ? 'done' : '', st === 'skip' ? 'skip' : ''].join(' ')} onClick={() => st === 'open' && onPick(i.id)} role="button">
            <sup>{st === 'fixed' ? '✓' : i.n}</sup>
            {i.id === firstOpen && <span className="start-here">START HERE</span>}
          </mark>
        )
      })}
    </>
  )
}

function HintCard({ issue, block, draft, setDraft, close, onNext }) {
  const st = draft.issueState[issue.id]
  const [ko, setKo] = useState(false)
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(block.text)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const [pfix, setPfix] = useState(null) // null | 'loading' | { text, model, why, whyKo } | 'none'
  const before = useRef(block.text)
  const topic = TOPICS.find((t) => t.id === draft.topicId)
  const kitExample = topic?.kit?.[block.type]?.examples?.[draft.stance || 'agree']

  const askPenny = async () => {
    setPfix('loading')
    const r = await pennyFix(issue, block, draft.source, kitExample)
    setPfix(r || 'none')
  }
  const useFix = () => {
    const newText = pfix.text
    const res = { aiFixed: null, aiNew: [], now: localAnalyzeBlock({ ...block, text: newText }) }
    const out = applyRecheck(draft.issues, draft.issueState, block.id, newText, res, issue)
    setDraft((d, n) => {
      d.blocks[block.id] = newText
      d.issueState[issue.id].status = 'penny'
      out.close.forEach((id) => { if (id !== issue.id) d.issueState[id].status = 'fixed' })
      if (draft.source !== 'ai') out.add.forEach((x) => { d.issues.push(x); d.issueState[x.id] = { status: 'open', hint: 1 } })
      n.fixes.push({ date: new Date().toISOString(), topicId: draft.topicId, block: block.label, type: issue.type, before: block.text, after: newText, status: 'penny', hint: 4 })
    })
    setMsg({ ok: true, text: 'Penny fixed it. Read the new sentence aloud once!' })
    setTimeout(onNext, 1500)
  }
  const showPraise = !draft.praiseShown || draft.praiseShown === issue.id
  useEffect(() => { if (!draft.praiseShown) setDraft((d) => { d.praiseShown = issue.id }) }, []) // eslint-disable-line
  const style = TYPE_STYLE[issue.type] || TYPE_STYLE.grammar

  const moreHint = () => setDraft((d) => { d.issueState[issue.id].hint = Math.min(3, st.hint + 1) })

  const check = async () => {
    setBusy(true)
    setMsg(null)
    const nb = { ...block, text }
    const res = await recheckBlock(nb, issue, draft.source)
    setBusy(false)
    const out = applyRecheck(draft.issues, draft.issueState, block.id, text, res, issue)
    // apply to every note in this block, whether or not the checked note was fixed
    const reconcile = (d) => {
      d.blocks[block.id] = text
      out.close.forEach((id) => { d.issueState[id].status = 'fixed' })
      out.add.forEach((x) => { d.issues.push(x); d.issueState[x.id] = { status: 'open', hint: 1 } })
    }
    if (out.fixed) {
      let badge = null
      setDraft((d, n) => {
        reconcile(d)
        d.issueState[issue.id].status = 'fixed'
        n.fixes.push({ date: new Date().toISOString(), topicId: draft.topicId, block: block.label, type: issue.type, before: before.current, after: text, status: 'fixed', hint: st.hint })
        n.profile.xp += st.hint === 1 ? XP.fixHint1 : XP.fixOther
        badge = giveBadge(n, 'firstfix')
        if (st.hint === 1) {
          n.profile.hint1Fixes += 1
          if (n.profile.hint1Fixes >= 3) badge = giveBadge(n, 'sharp') || badge
        }
      })
      setMsg({ ok: true, text: `Fixed! ✓ +${st.hint === 1 ? XP.fixHint1 : XP.fixOther} XP${badge ? ` · New badge: ${badge.name}` : ''}` })
      setTimeout(onNext, 1300)
    } else {
      setDraft((d) => { reconcile(d); d.issueState[issue.id].tries = (d.issueState[issue.id].tries || 0) + 1 })
      if (st.hint < 3) {
        moreHint()
        setMsg({ ok: false, text: 'Almost! Try once more. Penny added a new hint.' })
      } else {
        setMsg({ ok: false, text: 'Almost! You can try again or save it for next time.' })
      }
    }
  }

  const skip = () => {
    setDraft((d, n) => {
      d.issueState[issue.id].status = 'skip'
      n.fixes.push({ date: new Date().toISOString(), topicId: draft.topicId, block: block.label, type: issue.type, before: block.text, after: block.text, status: 'skip', hint: 3 })
    })
    onNext()
  }

  return (
    <div className="hintcard">
      <div className="row" style={{ marginBottom: 6 }}>
        <span className="type" style={{ color: style.color }}>{style.label} · {block.label}</span>
        <span className="spacer" />
        <button className="btn sm ghost" onClick={close} aria-label="Close">✕</button>
      </div>
      {showPraise && issue.praise && <p>👏 {issue.praise}</p>}
      <p>🔍 {issue.fix}</p>
      <p className="q">❓ {issue.question}</p>
      {ko && issue.ko && <div className="ko-box">{issue.ko.fix} {issue.ko.question}</div>}
      {st.hint >= 2 && <div className="more"><b>Hint 2</b> · {issue.hint2}</div>}
      {st.hint >= 3 && <div className="more"><b>Hint 3</b> · {issue.hint3}</div>}

      {pfix && (
        <div className="penny-fix">
          {pfix === 'loading' ? <p className="muted" style={{ margin: 0 }}>Penny is fixing it…</p>
            : pfix === 'none' ? (
              <p style={{ margin: 0 }}>Penny can’t fix this one word-for-word. Try rewriting it in your own words, or save it for next time.</p>
            ) : pfix.model ? (
              <>
                <div className="pf-label">Model sentence</div>
                <p className="pf-after">{pfix.model}</p>
                <p className="small muted" style={{ margin: '6px 0 10px' }}>{pfix.why} {pfix.whyKo && <span>({pfix.whyKo})</span>}</p>
                <button className="btn sm dark" onClick={() => { setPfix(null); setEditing(true) }}>Rewrite it myself</button>
              </>
            ) : (
              <>
                <div className="pf-label">Penny’s fix</div>
                <p className="pf-before">{block.text}</p>
                <p className="pf-after">{pfix.text}</p>
                {(pfix.why || pfix.whyKo) && <p className="small muted" style={{ margin: '6px 0 10px' }}>{pfix.why} {pfix.whyKo && <span>({pfix.whyKo})</span>}</p>}
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn sm dark" onClick={useFix}>Use this fix</button>
                  <button className="btn sm ghost" onClick={() => { setPfix(null); setEditing(true) }}>I’ll type it myself</button>
                </div>
              </>
            )}
        </div>
      )}

      {editing ? (
        <div className="fixbox">
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn sm primary" disabled={busy || text.trim() === ''} onClick={check}>{busy ? 'Checking…' : 'Check again'}</button>
            <button className="btn sm ghost" onClick={() => { setEditing(false); setText(block.text) }}>Cancel</button>
            <span className="spacer" />
            {st.hint >= 3 && !pfix && <button className="btn sm penny-btn" onClick={() => { setEditing(false); askPenny() }}>Ask Penny to fix it</button>}
            {st.hint >= 3 && (st.tries || 0) >= 1 && <button className="btn sm ghost" onClick={skip}>Try next time</button>}
          </div>
        </div>
      ) : (
        <div className="row" style={{ marginTop: 12, gap: 8 }}>
          <button className="btn sm dark" onClick={() => setEditing(true)}>Fix it now</button>
          {st.hint < 3 && <button className="btn sm" onClick={moreHint}>More hint</button>}
          {st.hint >= 3 && !pfix && <button className="btn sm penny-btn" onClick={askPenny}>Ask Penny to fix it</button>}
          <button className="btn sm ghost" onClick={() => setKo(!ko)}>한국어 도움</button>
        </div>
      )}
      {msg && <div className={'toast' + (msg.ok ? ' ok' : '')}>{msg.text}</div>}
      <p className="small muted" style={{ marginBottom: 0 }}>AI can be wrong.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
function Publish({ topic, draft, setDraft, blocks, back }) {
  const s = useStore()
  const [result, setResult] = useState(null)
  const first = draft.types.map((t) => (draft.first?.[t] || '').trim()).filter(Boolean).join(' ')
  const final = blocks.map((b) => b.text.trim()).join(' ')
  const issues = draft.issues || []
  const st = draft.issueState || {}
  const fixed = issues.filter((i) => st[i.id]?.status === 'fixed')
  const h1 = fixed.filter((i) => st[i.id].hint === 1).length
  const hard = issues.filter((i) => st[i.id]?.hint === 3 || ['skip', 'penny'].includes(st[i.id]?.status)).length
  const byPenny = issues.filter((i) => st[i.id]?.status === 'penny').length

  const publish = () => {
    let res = {}
    update((n) => {
      const total = issues.length
      const oldRank = n.profile.rank
      let rank = oldRank
      if (total === 0 || h1 / total >= 0.8) rank = Math.min(2, oldRank + 1)
      else if (hard > total / 2) rank = Math.max(0, oldRank - 1)
      n.records.push({
        id: Math.random().toString(36).slice(2, 10),
        date: new Date().toISOString(),
        reporter: n.profile.name,
        topicId: topic.id,
        headline: topic.headline,
        category: topic.category,
        stance: draft.stance,
        rank: RANKS[oldRank].name,
        first,
        final,
        changeNote: draft.changeNote || '',
        notesFound: total,
        notesFixed: fixed.length,
        hintLevels: issues.map((i) => ({ type: i.type, hint: st[i.id]?.hint || 1, status: st[i.id]?.status })),
        kitUsed: draft.kitUsed,
        words: final.split(/\s+/).length,
        source: draft.source,
      })
      n.profile.xp += XP.publish
      n.profile.rank = rank
      const badge = giveBadge(n, 'byline')
      touchStreak(n)
      delete n.drafts[topic.id]
      res = { rankUp: rank > oldRank, rankDown: rank < oldRank, rank, badge }
      n.lastPublish = { id: n.records.at(-1).id, xp: XP.publish, badge: badge?.name || null, rankUp: res.rankUp, rankDown: res.rankDown, rankName: RANKS[rank].name }
    })
    go('newspaper')
  }

  if (result) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0' }}>
        <div className="big-stamp">PUBLISHED</div>
        <h3 className="h-serif" style={{ fontSize: 30, margin: '26px 0 6px' }}>Your column is in the paper!</h3>
        <p className="muted">+{XP.publish} XP{result.badge ? ` · New badge: ${result.badge.name}` : ''}</p>
        {result.rankUp && <p style={{ fontWeight: 700 }}>🎉 Rank up! You are now a {RANKS[result.rank].name}. Next mission gives you more freedom.</p>}
        {result.rankDown && <p>Next mission: more tools for you! ({RANKS[result.rank].name})</p>}
        <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
          <button className="btn dark" onClick={() => go('newspaper')}>See My Newspaper</button>
          <button className="btn" onClick={() => go('front')}>Front page</button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="ba">
        <div><h4>First draft</h4><div className="txt muted">{first}</div></div>
        <div><h4>Final column</h4><div className="txt">{final}</div></div>
      </div>

      <div className="two" style={{ marginTop: 28 }}>
        <div>
          <label className="field">
            <span>What I changed</span>
            <textarea rows={3} value={draft.changeNote || ''} onChange={(e) => setDraft((d) => { d.changeNote = e.target.value })} placeholder="e.g. I added a real example and fixed my verbs." />
          </label>
          <button className="btn sm ghost" onClick={() => speak(final)}><Icon name="sound" size={16} /> Listen to my column</button>
        </div>
        <div>
          <p style={{ fontWeight: 700, margin: '0 0 8px' }}>AI helped me with</p>
          <div className="stats">
            <div className="stat"><b>{issues.length}</b><span>notes found</span></div>
            <div className="stat"><b>{fixed.length}</b><span>fixed by me</span></div>
            <div className="stat"><b>{h1}</b><span>fixed with Hint 1</span></div>
            <div className="stat"><b>{byPenny}</b><span>fixed by Penny</span></div>
            <div className="stat"><b>{draft.kitUsed.words + draft.kitUsed.phrases}</b><span>Press Kit cards used</span></div>
          </div>
          <p className="small muted">Press Kit: {draft.kitUsed.words} words, {draft.kitUsed.phrases} phrases, {draft.kitUsed.examples} example sentences viewed.</p>
        </div>
      </div>

      <div className="nav-bottom">
        <button className="btn ghost" onClick={back}><Icon name="back" /> Editor Check</button>
        <button className="btn primary lg" onClick={publish}>Publish my column</button>
      </div>
    </>
  )
}
