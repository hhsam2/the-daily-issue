import { useState } from 'react'
import { useStore, update } from '../lib/store.js'
import { TOPICS } from '../lib/content.js'
import { speak } from '../lib/speak.js'
import Icon from '../components/Icon.jsx'

const TYPE = { content: 'Content', flow: 'Flow', grammar: 'Grammar', spelling: 'Spelling' }

export default function Notebook() {
  const s = useStore()
  const [tab, setTab] = useState('fixes')
  const fixes = [...s.fixes].reverse()
  return (
    <>
      <h2 className="h-serif" style={{ fontSize: 34, margin: '0 0 6px' }}>My Notebook</h2>
      <p className="muted" style={{ marginTop: 0 }}>Sentences you fixed by yourself, and new words you collected.</p>
      <div className="tabs">
        <button className={tab === 'fixes' ? 'on' : ''} onClick={() => setTab('fixes')}>My fixes ({s.fixes.filter((f) => f.status === 'fixed').length})</button>
        <button className={tab === 'words' ? 'on' : ''} onClick={() => setTab('words')}>New words ({s.words.length})</button>
      </div>
      {tab === 'fixes' && (fixes.length === 0 ? (
        <div className="empty">No fixes yet. When you fix a note from Editor Penny, it will appear here.</div>
      ) : fixes.map((f, i) => (
        <div key={i} className="fix-item">
          <div className="row small muted" style={{ marginBottom: 6 }}>
            <span>{TYPE[f.type] || f.type} · {f.block}</span>
            <span>· {TOPICS.find((t) => t.id === f.topicId)?.shortTitle || TOPICS.find((t) => t.id === f.topicId)?.headline || ''}</span>
            <span className="spacer" />
            {f.status === 'fixed' ? <span className="stamp">Fixed · Hint {f.hint}</span> : <span className="chip">Try again next time</span>}
          </div>
          {f.status === 'fixed' ? (
            <>
              <div className="before">{f.before}</div>
              <div className="after">{f.after}</div>
            </>
          ) : <div>{f.before}</div>}
        </div>
      )))}
      {tab === 'words' && (s.words.length === 0 ? (
        <div className="empty">Tap any word in the Breaking News and press “Save to My Notebook”.</div>
      ) : (
        <table className="t">
          <thead><tr><th>Word</th><th>Meaning</th><th>한국어 뜻</th><th></th></tr></thead>
          <tbody>
            {s.words.map((w) => (
              <tr key={w.word}>
                <td><b>{w.word}</b></td><td>{w.meaning || '—'}</td><td>{w.ko || '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn sm ghost" onClick={() => speak(w.word, true)} aria-label="Listen"><Icon name="sound" size={16} /></button>
                  <button className="btn sm ghost" onClick={() => update((n) => { n.words = n.words.filter((x) => x.word !== w.word) })} aria-label="Delete">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </>
  )
}
