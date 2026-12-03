import { useState } from 'react'
import { useStore, update } from '../lib/store.js'
import { TOPICS } from '../lib/content.js'
import { speak } from '../lib/speak.js'
import Icon from '../components/Icon.jsx'
import ConfirmSlip from '../components/ConfirmSlip.jsx'

const TYPE = { content: 'Content', flow: 'Flow', grammar: 'Grammar', spelling: 'Spelling' }
const cap = (c) => c[0] + c.slice(1).toLowerCase()
// Older saves have no topic: keep them in an "Other" group
const GROUPS = [...TOPICS.map((t) => ({ id: t.id, label: cap(t.category), title: t.headline })), { id: null, label: 'Other', title: 'Saved before topics were added' }]

export default function Notebook() {
  const s = useStore()
  const [tab, setTab] = useState('fixes')
  const [topic, setTopic] = useState('all')
  const [ask, setAsk] = useState(null) // { kind: 'fix'|'word', item }

  const fixes = [...s.fixes].reverse()
  const words = [...s.words].reverse()
  const items = tab === 'fixes' ? fixes : words
  const countFor = (id) => items.filter((x) => (x.topicId || null) === id).length
  const groups = GROUPS.filter((g) => countFor(g.id) > 0 && (topic === 'all' || topic === g.id))

  return (
    <>
      <h2 className="h-serif" style={{ fontSize: 32, margin: '0 0 6px' }}>My Notebook</h2>
      <p className="muted" style={{ marginTop: 0 }}>Sentences you fixed by yourself and new words you collected, sorted by topic.</p>

      <div className="tabs">
        <button className={tab === 'fixes' ? 'on' : ''} onClick={() => setTab('fixes')}>My fixes ({fixes.length})</button>
        <button className={tab === 'words' ? 'on' : ''} onClick={() => setTab('words')}>New words ({words.length})</button>
      </div>

      <div className="topic-filter" role="tablist" aria-label="Topics">
        <button className={topic === 'all' ? 'on' : ''} onClick={() => setTopic('all')}>All topics</button>
        {GROUPS.filter((g) => g.id).map((g) => (
          <button key={g.id} className={topic === g.id ? 'on' : ''} onClick={() => setTopic(g.id)}>
            {g.label} <span>{countFor(g.id)}</span>
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <div className="empty">
          {tab === 'fixes'
            ? 'No fixes here yet. When you fix a note from Editor Penny, it will appear here.'
            : 'No words here yet. Tap any word in the news story and press “Save to My Notebook”.'}
        </div>
      ) : groups.map((g) => (
        <section key={g.id || 'other'} className="nb-group">
          <div className="nb-group-head">
            <span className="kicker">{g.label}</span>
            <h3>{g.title}</h3>
            <span className="count">{countFor(g.id)}</span>
          </div>

          {tab === 'fixes' ? fixes.filter((f) => (f.topicId || null) === g.id).map((f, i) => (
            <div key={i} className="fix-item">
              <div className="row small muted" style={{ marginBottom: 6 }}>
                <span>{TYPE[f.type] || f.type} · {f.block}</span>
                <span className="spacer" />
                {f.status === 'fixed' ? <span className="stamp">Fixed · Hint {f.hint}</span> : f.status === 'penny' ? <span className="chip">Fixed by Penny · review it</span> : <span className="chip">Try again next time</span>}
                <button className="trash-btn" onClick={() => setAsk({ kind: 'fix', item: f })} aria-label="Delete this fix" title="Delete"><Icon name="trash" size={16} /></button>
              </div>
              {f.status === 'fixed' || f.status === 'penny' ? (
                <>
                  <div className="before">{f.before}</div>
                  <div className="after">{f.after}</div>
                </>
              ) : <div>{f.before}</div>}
            </div>
          )) : (
            <table className="t">
              <thead><tr><th>Word</th><th>Meaning</th><th>한국어 뜻</th><th></th></tr></thead>
              <tbody>
                {words.filter((w) => (w.topicId || null) === g.id).map((w) => (
                  <tr key={w.word + (w.topicId || '')}>
                    <td><b>{w.word}</b></td><td>{w.meaning || '—'}</td><td>{w.ko || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                      <button className="btn sm ghost" onClick={() => speak(w.word, true)} aria-label="Listen"><Icon name="sound" size={16} /></button>
                      <button className="trash-btn" onClick={() => setAsk({ kind: 'word', item: w })} aria-label={'Delete ' + w.word} title="Delete"><Icon name="trash" size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}

      {ask && (ask.kind === 'fix' ? (
        <ConfirmSlip title="Delete this fix?"
          lines={['고친 문장 기록이 노트에서 지워져요.', '지운 기록은 되돌릴 수 없어요.']}
          keep="Keep it" confirm="Delete"
          onConfirm={() => update((n) => { const i = s.fixes.indexOf(ask.item); if (i > -1) n.fixes.splice(i, 1) })}
          onClose={() => setAsk(null)} />
      ) : (
        <ConfirmSlip title={`Delete “${ask.item.word}”?`}
          lines={['이 단어가 노트에서 지워져요.', '기사에서 다시 저장할 수 있어요.']}
          keep="Keep it" confirm="Delete"
          onConfirm={() => update((n) => { n.words = n.words.filter((x) => !(x.word === ask.item.word && (x.topicId || null) === (ask.item.topicId || null))) })}
          onClose={() => setAsk(null)} />
      ))}
    </>
  )
}
