import { useState } from 'react'
import { useRoute, go } from './lib/router.js'
import { useStore, update, touchStreak } from './lib/store.js'
import { RANKS } from './lib/content.js'
import Front from './screens/Front.jsx'
import Mission from './screens/Mission.jsx'
import Notebook from './screens/Notebook.jsx'
import Newspaper from './screens/Newspaper.jsx'
import DressUp from './screens/DressUp.jsx'
import Teacher from './screens/Teacher.jsx'

const NAV = [
  ['front', 'Front Page'],
  ['notebook', 'My Notebook'],
  ['newspaper', 'My Newspaper'],
  ['dress', 'Dress Up'],
  ['teacher', 'Teacher View'],
]

const issueNo = () => Math.max(1, Math.floor((Date.now() - Date.UTC(2026, 8, 1)) / 86400000))

export default function App() {
  const route = useRoute()
  const s = useStore()
  const [page, ...rest] = route
  const p = s.profile

  return (
    <>
      <div className="wrap sheet">
        <div className="topbar">
          <span />
          <span className="me">
            {p.name && <span><b>@{p.name}</b> · {RANKS[p.rank].name}</span>}
            <span className="xp-chip">{p.xp} XP</span>
          </span>
        </div>
        <header className="masthead">
          <div className="mast-side left">Vol. 1 · No. {issueNo()}<br /><span>Today’s Paper</span></div>
          <h1>The Daily Issue</h1>
          <div className="mast-side right">Student Edition<br /><span>Opinion desk for young reporters</span></div>
        </header>
        <nav className="mainnav" aria-label="Main">
          {NAV.map(([k, label]) => (
            <button key={k} className={(page === k || (page === 'mission' && k === 'front')) ? 'on' : ''} onClick={() => go(k)}>{label}</button>
          ))}
        </nav>

        <main className="page">
          {page === 'mission' ? <Mission topicId={rest[0]} />
            : page === 'notebook' ? <Notebook />
            : page === 'newspaper' ? <Newspaper />
            : page === 'dress' ? <DressUp />
            : page === 'teacher' ? <Teacher />
            : <Front />}
        </main>

        <footer className="footer">
          <span className="foot-mast">The Daily Issue</span><span>Student edition · AI and English Education project</span>
          <span>Editor Penny can be wrong. Never write your real name, school, or phone number.</span>
        </footer>
      </div>
      {!p.name && <Welcome />}
    </>
  )
}

function Welcome() {
  const [name, setName] = useState('')
  const ok = name.trim().length >= 2
  const start = () => ok && update((s) => { s.profile.name = name.trim().replace(/\s+/g, '_').slice(0, 20); touchStreak(s) })
  return (
    <div className="overlay">
      <div className="modal">
        <h3>Welcome to the newsroom!</h3>
        <p className="muted" style={{ marginTop: 0 }}>Pick a reporter name. This name will appear on your columns.</p>
        <label className="field">
          <span>Reporter name</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start()} placeholder="e.g. SunnyWriter" autoFocus />
        </label>
        <div className="warn">개인정보 보호: 실명, 학교 이름, 전화번호는 쓰지 마세요. 별명을 써 주세요.</div>
        <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
          <button className="btn primary" disabled={!ok} onClick={start}>Get my press pass</button>
        </div>
      </div>
    </div>
  )
}
