import { useEffect } from 'react'
import { useStore, update } from '../lib/store.js'
import { go } from '../lib/router.js'

const dateOf = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const cap = (c) => c[0] + c.slice(1).toLowerCase()

function Article({ r, lead, fresh }) {
  return (
    <article className={(lead ? 'paper-lead' : '') + (fresh ? ' fresh' : '')}>
      <span className="tag">{cap(r.category)} · {r.stance === 'agree' ? 'For' : 'Against'}</span>
      <h3>{r.headline}</h3>
      <div className="byline">By @{r.reporter} · {dateOf(r.date)}</div>
      <p>{r.final}</p>
      {r.changeNote && <div className="small muted" style={{ marginTop: 10 }}>Reporter’s note: {r.changeNote}</div>}
    </article>
  )
}

export default function Newspaper() {
  const s = useStore()
  const recs = [...s.records].reverse()
  const pub = s.lastPublish
  // the "just published" banner shows once
  useEffect(() => () => { if (pub) update((n) => { delete n.lastPublish }) }, [pub])
  const [lead, ...rest] = recs

  return (
    <>
      {pub && (
        <div className="publish-banner">
          <div className="big-stamp">PUBLISHED</div>
          <div>
            <b>Your column is in the paper!</b>
            <div className="small">
              +{pub.xp} XP{pub.badge ? ` · New badge: ${pub.badge}` : ''}
              {pub.rankUp && ` · Rank up! You are now a ${pub.rankName}.`}
              {pub.rankDown && ` · Next mission: more tools for you (${pub.rankName}).`}
            </div>
          </div>
          <span className="spacer" />
          <button className="btn sm" onClick={() => go('front')}>Write another</button>
        </div>
      )}
      <div className="row no-print" style={{ marginBottom: 16 }}>
        <h2 className="h-serif" style={{ fontSize: 32, margin: 0 }}>My Newspaper</h2>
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
          <Article r={lead} lead fresh={pub && pub.id === lead.id} />
          {rest.length > 0 && (
            <div className="paper-cols">
              {rest.map((r) => <Article key={r.id} r={r} />)}
            </div>
          )}
        </div>
      )}
    </>
  )
}
