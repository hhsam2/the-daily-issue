import { useStore } from '../lib/store.js'
import { go } from '../lib/router.js'

export default function Newspaper() {
  const s = useStore()
  const recs = [...s.records].reverse()
  return (
    <>
      <div className="row no-print" style={{ marginBottom: 16 }}>
        <h2 className="h-serif" style={{ fontSize: 34, margin: 0 }}>My Newspaper</h2>
        <span className="spacer" />
        {recs.length > 0 && <button className="btn sm" onClick={() => window.print()}>Print</button>}
      </div>
      {recs.length === 0 ? (
        <div className="empty">
          Your newspaper is empty. Publish your first column to see it here.
          <div style={{ marginTop: 14 }}><button className="btn primary" onClick={() => go('front')}>Find a topic</button></div>
        </div>
      ) : (
        <div className="paper-sheet">
          <div className="mh">
            <h2>The Daily Issue</h2>
            <div className="small muted">{s.profile.name}’s edition · {recs.length} column{recs.length > 1 ? 's' : ''}</div>
          </div>
          <div className="paper-cols">
            {recs.map((r) => (
              <article key={r.id}>
                <span className="tag">{r.category[0] + r.category.slice(1).toLowerCase()} · {r.stance === 'agree' ? 'For' : 'Against'}</span>
                <h3>{r.headline}</h3>
                <div className="byline">By @{r.reporter} · {new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                <p>{r.final}</p>
                {r.changeNote && <div className="small muted" style={{ marginTop: 8 }}>Reporter’s note: {r.changeNote}</div>}
              </article>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
