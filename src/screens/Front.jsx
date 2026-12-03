import { useState } from 'react'
import { TOPICS, CATEGORIES, RANKS, BADGES } from '../lib/content.js'
import { useStore, update, resetAll } from '../lib/store.js'
import { go } from '../lib/router.js'
import Reporter from '../components/Reporter.jsx'
import Scene from '../components/Scenes.jsx'
import Icon from '../components/Icon.jsx'
import BadgeMedal from '../components/BadgeMedal.jsx'
import ConfirmSlip from '../components/ConfirmSlip.jsx'

const dayIndex = () => Math.floor(Date.now() / 86400000) % TOPICS.length
const cap = (c) => c[0] + c.slice(1).toLowerCase()

const hasDraft = (d) => Boolean(d && (d.step || d.savedAt || d.stance || Object.values(d.blocks || {}).some((t) => t && t.trim())))
const STEP_NAME = ['Briefing', 'Build', 'Editor Check', 'Publish']

function SavedDrafts({ s }) {
  const list = TOPICS.filter((t) => hasDraft(s.drafts[t.id]))
    .map((t) => ({ t, d: s.drafts[t.id] }))
    .sort((a, b) => (b.d.savedAt || b.d.started || '').localeCompare(a.d.savedAt || a.d.started || ''))
  if (!list.length) return null
  return (
    <section className="drafts-box">
      <h3 className="col-head">My saved drafts</h3>
      {list.map(({ t, d }) => {
        const words = Object.values(d.blocks || {}).join(' ').trim().split(/\s+/).filter(Boolean).length
        return (
          <button key={t.id} className="draft-item" onClick={() => go('mission/' + t.id)}>
            <span className="kicker">{cap(t.category)} · {STEP_NAME[d.step || 0]}</span>
            <b>{t.headline}</b>
            <span className="draft-meta">
              {[words ? words + ' words' : 'Notes stage', d.savedAt ? 'saved ' + new Date(d.savedAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''].filter(Boolean).join(' · ')}
            </span>
            <span className="side-cta">Continue →</span>
          </button>
        )
      })}
    </section>
  )
}

export function topicStatus(s, id) {
  if (s.records.some((r) => r.topicId === id && !r.removed)) return 'published'
  if (hasDraft(s.drafts[id])) return 'draft'
  return 'new'
}


export default function Front() {
  const s = useStore()
  const [cat, setCat] = useState(TOPICS[dayIndex()].category)
  const lead = TOPICS.find((t) => t.category === cat)
  const others = TOPICS.filter((t) => t.id !== lead.id)
  const status = topicStatus(s, lead.id)
  const p = s.profile

  return (
    <>
      {s.draftNotice && (
        <div className="draft-notice" role="status">
          <span>이 브라우저에 저장해 둔 초안 {s.draftNotice.count}개를 계정으로 불러왔어요.</span>
          <button className="linkbtn small" onClick={() => update((n) => { delete n.draftNotice })}>OK</button>
        </div>
      )}
      <div className="sections" role="tablist" aria-label="Today's issues">
        <span className="sections-label">Today’s issues</span>
        {CATEGORIES.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{cap(c)}</button>
        ))}
      </div>

      <div className="front-grid">
        {/* ---------- lead story ---------- */}
        <article className="lead-story">
          <div className="lead-grid">
            <div className="lead-text">
              <div className="kicker-row">
                <span className="kicker">{cap(lead.category)} · Today’s issue</span>
                {status === 'published' && <span className="stamp"><Icon name="check" size={13} /> Published</span>}
              </div>
              <h2 className="headline">{lead.headline}</h2>
              <p className="deck">{lead.dek}</p>
              <div className="cta">
                {status === 'published' ? (
                  <>
                    <button className="btn primary" onClick={() => go('newspaper')}>Read my column</button>
                    <button className="btn ghost" onClick={() => go('mission/' + lead.id)}>Write again</button>
                  </>
                ) : (
                  <button className="btn primary lg" onClick={() => go('mission/' + lead.id)}>
                    {status === 'draft' ? 'Continue my column' : 'Read the story & write'} <Icon name="arrow" />
                  </button>
                )}
              </div>
              <div className="meta">3 min read · {RANKS[s.profile.rank].blocks.length}-block opinion column · Editor Penny checks it with you</div>
            </div>
            <figure className="news-photo">
              <Scene topicId={lead.id} outfit={p.outfit} />
              <figcaption>{lead.caption}<span>Illustration: The Daily Issue</span></figcaption>
            </figure>
          </div>
          <p className="summary-cols dropcap">{lead.article.paragraphs[0]} <button className="linkbtn" onClick={() => go('mission/' + lead.id)}>Continue reading →</button></p>
          <section className="newsroom">
            <h3 className="col-head">The newsroom</h3>
            <div className="newsroom-grid">
              <PressPass />
              <div>
                <div className="row" style={{ marginBottom: 12 }}>
                  <b style={{ fontSize: 18 }}>Effort badges</b>
                  <span className="spacer" />
                  <span className="count">{p.badges.length} / {BADGES.length}</span>
                </div>
                <div className="badges">
                  {BADGES.map((b) => {
                    const got = p.badges.includes(b.id)
                    return (
                      <div key={b.id} className={'badge ' + (got ? 'got' : 'locked')} title={b.desc}>
                        <BadgeMedal badge={b} earned={got} size={62} />
                        <b>{b.name}</b>
                        <span>{got ? 'Earned' : b.desc}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
          <ResetAll />
        </article>

        {/* ---------- sidebar ---------- */}
        <aside className="side-col">
          <SavedDrafts s={s} />
          <h3 className="col-head">More of today’s issues</h3>
          {others.map((t) => {
            const st = topicStatus(s, t.id)
            return (
              <button key={t.id} className="side-story" onClick={() => go('mission/' + t.id)}>
                <div className="thumb"><Scene topicId={t.id} outfit={p.outfit} /></div>
                <span className="kicker">{cap(t.category)}</span>
                <h4>{t.headline}</h4>
                <p className="side-dek">{t.dek}</p>
                <span className="side-cta">
                  {st === 'published' ? <><Icon name="check" size={14} /> Published</> : st === 'draft' ? 'Continue →' : 'Choose this topic →'}
                </span>
              </button>
            )
          })}
        </aside>
      </div>

    </>
  )
}

function ResetAll() {
  const [ask, setAsk] = useState(false)
  const [err, setErr] = useState(null)
  const run = async () => {
    setErr(null)
    try { await resetAll(); window.scrollTo(0, 0) } catch { setErr('지우지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.') }
  }
  return (
    <div className="reset-all">
      <button className="linkbtn small" onClick={() => setAsk(true)}><Icon name="trash" size={15} /> Reset all my records</button>
      {err && <span className="small" style={{ color: 'var(--accent)' }}>{err}</span>}
      {ask && (
        <ConfirmSlip title="Erase everything?"
          lines={['칼럼, 초안, 노트, 단어가 모두 지워지고', 'XP, 배지, 옷도 처음으로 돌아가요.', '지운 기록은 되돌릴 수 없어요.']}
          keep="Keep my records" confirm="Erase all"
          onConfirm={run} onClose={() => setAsk(false)} />
      )}
    </div>
  )
}

function PressPass() {
  const s = useStore()
  const p = s.profile
  const published = s.records.filter((r) => !r.removed).length
  const nextRank = RANKS[p.rank + 1]
  return (
    <div className="press-pass">
      <div className="pp-top">
        <span>PRESS</span>
        <span>The Daily Issue</span>
      </div>
      <div className="pp-body">
        <div className="pp-photo"><Reporter outfit={p.outfit} size={96} face /></div>
        <div style={{ minWidth: 0 }}>
          <div className="pp-name">@{p.name || 'reporter'}</div>
          <div className="pp-rank">{RANKS[p.rank].name} <span>{RANKS[p.rank].ko}</span></div>
          <div className="pp-stats">
            <div><b>{p.xp}</b><span>XP</span></div>
            <div><b>{p.streak}</b><span>day streak</span></div>
            <div><b>{published}/{TOPICS.length}</b><span>published</span></div>
          </div>
        </div>
      </div>
      <div className="pp-bar">
        <div className="pp-steps" aria-label={`Rank ${p.rank + 1} of ${RANKS.length}`}>
          {RANKS.map((r, i) => <i key={r.name} className={i <= p.rank ? 'on' : ''} title={r.name} />)}
        </div>
        <span>{nextRank ? `Next: ${nextRank.name} · 힌트 1만 보고 대부분 고치면 승급!` : 'Top rank reached · 최고 등급이에요'}</span>
      </div>
      <div className="row" style={{ padding: '0 18px 18px', gap: 8 }}>
        <button className="btn sm" onClick={() => go('dress')}>Dress up</button>
        <EditName />
      </div>
    </div>
  )
}

function EditName() {
  const s = useStore()
  const [open, setOpen] = useState(false)
  const [v, setV] = useState(s.profile.name)
  if (!open) return <button className="btn sm ghost" onClick={() => { setV(s.profile.name); setOpen(true) }}>Edit name</button>
  return (
    <span className="row" style={{ gap: 6 }}>
      <input type="text" value={v} onChange={(e) => setV(e.target.value)} style={{ width: 150, padding: '6px 10px' }} aria-label="Reporter name" />
      <button className="btn sm dark" onClick={() => { if (v.trim().length >= 2) update((n) => { n.profile.name = v.trim().replace(/\s+/g, '_').slice(0, 20) }); setOpen(false) }}>Save</button>
    </span>
  )
}
