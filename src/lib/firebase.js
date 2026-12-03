// Google login + cloud saving with Firebase.
// The web config below is NOT a secret (Firebase web keys are meant to be in the page);
// access is protected by the Firestore security rules.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth'
import { getFirestore, doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore'

export const firebaseConfig = {
  apiKey: 'AIzaSyBJD4ui9pDtaYVmzZBAloY2WArTPkinFcY',
  authDomain: 'the-daily-issue.firebaseapp.com',
  projectId: 'the-daily-issue',
  storageBucket: 'the-daily-issue.firebasestorage.app',
  messagingSenderId: '1073056032714',
  appId: '1:1073056032714:web:651b27d2098a608906d133',
}

// Only this Google account can open Teacher View.
export const TEACHER_EMAILS = ['hhsam2@g.skku.edu']

// Login is used on the real site (Vercel). Local testing and previews keep the offline mode.
const onRealSite = typeof window !== 'undefined' && /\.vercel\.app$/.test(window.location.hostname)
export const cloudEnabled = Boolean(firebaseConfig.apiKey) && onRealSite

let app, auth, db
if (cloudEnabled) {
  app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
}

export const isTeacher = (user) => !!user && TEACHER_EMAILS.map((e) => e.toLowerCase()).includes((user.email || '').toLowerCase())

export function watchUser(cb) {
  if (!cloudEnabled) { cb(null); return () => {} }
  return onAuthStateChanged(auth, cb)
}

export async function signInGoogle() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(auth, provider)
  } catch (e) {
    // Some phones block popups: fall back to a full-page redirect.
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) {
      await signInWithRedirect(auth, provider)
    } else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
      throw e
    }
  }
}

export const signOutUser = () => (cloudEnabled ? signOut(auth) : Promise.resolve())

export async function loadUserDoc(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

export async function saveUserDoc(uid, data) {
  await setDoc(doc(db, 'users', uid), data)
}

// Teacher View: everyone's published columns.
export async function loadAllRecords() {
  const snap = await getDocs(collection(db, 'users'))
  const out = []
  snap.forEach((d) => {
    const u = d.data()
    ;(u.records || []).forEach((r) => out.push({ ...r, email: u.email || '', reporter: r.reporter || u.profile?.name || '' }))
  })
  return out.sort((a, b) => (a.date < b.date ? 1 : -1))
}
