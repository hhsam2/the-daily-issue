import { Fragment, useEffect, useState } from 'react'
import { useStore } from '../lib/store.js'
import { cloudEnabled, loadAllRecords } from '../lib/firebase.js'

export default function Teacher() {
  const s = useStore()
  const [open, setOpen] = useState(null)
  const [cloud, setCloud] = useState(null) // all students' records (real site)
  const [err, setErr] = useState(null)
  useEffect(() => {
    if (!cloudEnabled) return
    loadAllRecords().then(setCloud).catch((e) => setErr(e.message))
  }, [])
  const recs = cloudEnabled ? (cloud || []) : [...s.records].reverse()

  const csv = () => {
    const head = ['date', 'reporter', 'email', 'topic', 'stance', 'rank', 'notes_found', 'notes_fixed', 'hint_levels', 'kit_words', 'kit_phrases', 'kit_examples', 'words', 'first_draft', 'final']
    const rows = recs.map((r) => [r.date, r.reporter, r.email || '', r.headline, r.stance, r.rank, r.notesFound, r.notesFixed, r.hintLevels.map((h) => h.hint).join('|'), r.kitUsed.words, r.kitUsed.phrases, r.kitUsed.examples, r.words, r.first, r.final])
    const body = [head, ...rows].map((row) => row.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv' }))
    a.download = 'daily-issue-records.csv'
    a.click()
  }

  return (
    <>
      <div className="row" style={{ marginBottom: 6 }}>
        <h2 className="h-serif" style={{ fontSize: 34, margin: 0 }}>Teacher View</h2>
        <span className="spacer" />
        {recs.length > 0 && <button className="btn sm" onClick={csv}>Download CSV</button>}
      </div>
      <p className="muted" style={{ marginTop: 0 }}>Read-only records. Hint levels: 1–3 = hint used · P = Penny fixed it · × = try again next time. <span className="small">{cloudEnabled ? `All students · ${recs.length} column${recs.length === 1 ? '' : 's'}` : '(Offline mode: records saved in this browser only.)'}</span></p>
      {err && <div className="warn">Could not load records: {err}</div>}
      {cloudEnabled && !cloud && !err ? <div className="empty">Loading records…</div> : recs.length === 0 ? <div className="empty">No published columns yet.</div> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="t">
            <thead>
              <tr><th>Date</th><th>Reporter</th><th>Topic</th><th>Stance</th><th>Notes fixed</th><th>Hint levels</th><th>Press Kit</th><th>Words</th><th></th></tr>
            </thead>
            <tbody>
              {recs.map((r) => (
                <Fragment key={r.id}>
                  <tr>
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>@{r.reporter}<div className="small muted">{r.email || r.rank}</div></td>
                    <td>{r.headline}{r.removed && <div className="small muted">학생이 내 신문에서 뺌</div>}</td>
                    <td>{r.stance}</td>
                    <td>{r.notesFixed} / {r.notesFound}</td>
                    <td>{r.hintLevels.length ? r.hintLevels.map((h) => (h.status === 'skip' ? '×' : h.status === 'penny' ? 'P' : h.hint)).join(' ') : '—'}</td>
                    <td className="small">{r.kitUsed.words}w · {r.kitUsed.phrases}p · {r.kitUsed.examples}ex</td>
                    <td>{r.words}</td>
                    <td><button className="btn sm ghost" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? 'Hide' : 'View'}</button></td>
                  </tr>
                  {open === r.id && (
                    <tr><td colSpan={9}>
                      <div className="ba" style={{ borderTop: 0 }}>
                        <div><h4>First draft</h4><div>{r.first}</div></div>
                        <div><h4>Final</h4><div>{r.final}</div></div>
                      </div>
                      {r.changeNote && <p className="small"><b>What I changed:</b> {r.changeNote}</p>}
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
