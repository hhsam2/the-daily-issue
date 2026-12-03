import { useEffect, useState } from 'react'
import { useRoute, go } from './lib/router.js'
import { useStore, update, touchStreak, bindUser } from './lib/store.js'
import { cloudEnabled, watchUser, signInGoogle, signOutUser, isTeacher } from './lib/firebase.js'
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

const GUEST_KEY = 'daily-issue-guest'

const issueNo = () => Math.max(1, Math.floor((Date.now() - Date.UTC(2026, 8, 1)) / 86400000))

export default function App() {
  const route = useRoute()
  const s = useStore()
  const [page, ...rest] = route
  const p = s.profile
  // auth: 'loading' | null (signed out) | Firebase user
  const [user, setUser] = useState(cloudEnabled ? 'loading' : null)
  const [ready, setReady] = useState(!cloudEnabled)
  const [guest, setGuest] = useState(() => { try { return localStorage.getItem(GUEST_KEY) === '1' } catch { return false } })
  const setGuestMode = (on) => { try { on ? localStorage.setItem(GUEST_KEY, '1') : localStorage.removeItem(GUEST_KEY) } catch { /* ignore */ } setGuest(on) }

  useEffect(() => watchUser(async (u) => {
    setReady(false)
    await bindUser(u)
    setUser(u)
    setReady(true)
  }), [])

  if (cloudEnabled && (user === 'loading' || (user && !ready))) {
    return <div className="wrap sheet"><div className="loading" style={{ paddingTop: 160 }}><h1 className="masthead-only">The Daily Issue</h1><p className="muted">Opening your newsroom…</p></div></div>
  }
  if (cloudEnabled && !user && !guest) return <Login onGuest={() => setGuestMode(true)} />

  const teacher = !cloudEnabled || isTeacher(user)
  const nav = NAV.filter(([k]) => k !== 'teacher' || teacher)
  const view = page === 'teacher' && !teacher ? 'front' : page

  return (
    <>
      <div className="wrap sheet">
        <div className="topbar">
          <span />
          <span className="me">
            {p.name && <span><b>@{p.name}</b> · {RANKS[p.rank].name}</span>}
            <span className="xp-chip">{p.xp} XP</span>
            {cloudEnabled && user && <button className="linkbtn small" onClick={() => { setGuestMode(false); signOutUser() }} title={user.email}>Sign out</button>}
            {cloudEnabled && !user && guest && <GuestChip onLogin={() => setGuestMode(false)} />}
          </span>
        </div>
        <header className="masthead">
          <div className="mast-side left">Vol. 1 · No. {issueNo()}<br /><span>Today’s Paper</span></div>
          <h1>The Daily Issue</h1>
          <div className="mast-side right">Student Edition<br /><span>Opinion desk for young reporters</span></div>
        </header>
        <nav className="mainnav" aria-label="Main">
          {nav.map(([k, label]) => (
            <button key={k} className={(page === k || (page === 'mission' && k === 'front')) ? 'on' : ''} onClick={() => go(k)}>{label}</button>
          ))}
        </nav>

        <main className="page">
          {view === 'mission' ? <Mission topicId={rest[0]} />
            : view === 'notebook' ? <Notebook />
            : view === 'newspaper' ? <Newspaper />
            : view === 'dress' ? <DressUp />
            : view === 'teacher' ? <Teacher />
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

function GuestChip({ onLogin }) {
  const [busy, setBusy] = useState(false)
  const login = async () => {
    setBusy(true)
    try { await signInGoogle() } catch { /* popup closed */ }
    setBusy(false)
  }
  return (
    <>
      <span className="guest-tag" title="기록이 이 브라우저에만 저장돼요">Guest</span>
      <button className="linkbtn small" onClick={login} disabled={busy}>{busy ? 'Opening Google…' : 'Sign in to save'}</button>
      <button className="linkbtn small" onClick={onLogin}>Exit</button>
    </>
  )
}

function Login({ onGuest }) {
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setErr(null); setBusy(true)
    try { await signInGoogle() } catch (e) { setErr(e.message || 'Sign-in failed. Please try again.') }
    setBusy(false)
  }
  return (
    <div className="wrap sheet login-page">
      <header className="masthead login-mast">
        <div className="mast-side left">Vol. 1<br /><span>Student Edition</span></div>
        <h1>The Daily Issue</h1>
        <div className="mast-side right">Opinion desk<br /><span>for young reporters</span></div>
      </header>
      <div className="login-card">
        <p className="kicker">Newsroom entrance</p>
        <h2 className="h-serif">Sign in to start reporting</h2>
        <p className="muted">Read today’s issues, write your opinion column, and fix it with Editor Penny. Your notebook and newspaper are saved to your account, so you can continue on any device.</p>
        <button className="btn primary lg google-btn" onClick={go} disabled={busy}>
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          {busy ? 'Opening Google…' : 'Sign in with Google'}
        </button>
        {err && <div className="warn">{err}</div>}
        <div className="guest-or"><span>or</span></div>
        <button className="btn" onClick={onGuest}>Continue without signing in</button>
        <p className="small muted" style={{ marginTop: 8 }}>로그인 없이 둘러볼 수 있어요. 대신 기록은 이 브라우저에만 저장되고, 다른 기기에서는 이어서 할 수 없어요. 나중에 로그인하면 지금까지 기록을 계정으로 옮겨 줘요.</p>
        <p className="small muted" style={{ marginTop: 14 }}>개인정보 보호: 구글 계정은 로그인에만 쓰여요. 기사에는 직접 정한 별명만 표시돼요.</p>
      </div>
    </div>
  )
}
