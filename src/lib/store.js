// Store: localStorage cache + (on the real site) Firestore cloud copy per Google account.
import { useEffect, useState, useCallback } from 'react'
import { BADGES, DEFAULT_OUTFIT, FREE_ITEMS, normalizeOutfit } from './content.js'
import { cloudEnabled, loadUserDoc, saveUserDoc } from './firebase.js'

const BASE_KEY = 'daily-issue-v1'
let KEY = BASE_KEY
let user = null // { uid, email, displayName } when signed in

const today = () => new Date().toISOString().slice(0, 10)

const fresh = () => ({
  profile: {
    name: '',
    xp: 0,
    rank: 0,
    streak: 0,
    lastActive: null,
    badges: [],
    outfit: { ...DEFAULT_OUTFIT },
    owned: [...FREE_ITEMS],
    kitOpened: false,
    hint1Fixes: 0,
  },
  drafts: {},   // topicId -> draft state
  records: [],  // published columns
  fixes: [],    // { date, topicId, block, type, before, after, status, hintLevel }
  words: [],    // { word, meaning, ko, topicId }
})

function normalize(data) {
  const base = fresh()
  if (!data) return base
  const profile = { ...base.profile, ...data.profile }
  profile.outfit = normalizeOutfit(profile.outfit)
  profile.owned = [...new Set([...(profile.owned || []), ...FREE_ITEMS])]
  const { email, displayName, ...rest } = data // eslint-disable-line no-unused-vars
  return { ...base, ...rest, profile }
}

function readLocal(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

let state = normalize(readLocal(KEY))
const listeners = new Set()
let cloudTimer = null

function cloudDoc() {
  return { ...state, email: user.email || '', displayName: user.displayName || '', updatedAt: new Date().toISOString() }
}

function pushCloud() {
  if (!cloudEnabled || !user) return
  clearTimeout(cloudTimer)
  cloudTimer = setTimeout(() => {
    saveUserDoc(user.uid, cloudDoc()).catch((e) => console.warn('[daily-issue] cloud save failed', e))
  }, 1200)
}

// "Save draft" button: write now and report where it went ('account' | 'browser').
export async function saveNow() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  if (!cloudEnabled || !user) return 'browser'
  clearTimeout(cloudTimer)
  await saveUserDoc(user.uid, cloudDoc())
  return 'account'
}

const hasWork = (d) => d && (d.savedAt || d.stance || Object.values(d.blocks || {}).some((t) => t && t.trim()) || Object.values(d.notes || {}).some((t) => t && t.trim()))
const stamp = (d) => d?.savedAt || d?.started || ''

// Guest drafts saved on this browser are added to the account on sign-in.
function mergeGuestDrafts(target) {
  const guest = readLocal(BASE_KEY)
  if (!guest?.drafts) return 0
  let n = 0
  for (const [id, d] of Object.entries(guest.drafts)) {
    if (!hasWork(d)) continue
    const mine = target.drafts[id]
    if (!hasWork(mine) || stamp(d) > stamp(mine)) { target.drafts[id] = d; n++ }
  }
  if (n) {
    guest.drafts = {}
    try { localStorage.setItem(BASE_KEY, JSON.stringify(guest)) } catch { /* ignore */ }
  }
  return n
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage may be blocked */ }
  listeners.forEach((l) => l(state))
  pushCloud()
}

// Called when the Google account changes. Loads that account's notebook.
export async function bindUser(u) {
  user = u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null
  if (!user) {
    KEY = BASE_KEY
    state = normalize(readLocal(KEY))
    listeners.forEach((l) => l(state))
    return
  }
  KEY = BASE_KEY + ':' + user.uid
  let local = readLocal(KEY)
  let cloud = null
  try { cloud = await loadUserDoc(user.uid) } catch (e) { console.warn('[daily-issue] cloud load failed', e) }
  // First login for this account: bring over what was written as a guest on this device
  if (!local && !cloud) {
    const old = readLocal(BASE_KEY)
    if (old && (old.records?.length || old.fixes?.length || old.words?.length || old.profile?.xp)) local = old
  }
  const useCloud = cloud && (!local || !local.updatedAt || (cloud.updatedAt || '') >= (local.updatedAt || ''))
  state = normalize(useCloud ? cloud : local)
  const merged = mergeGuestDrafts(state)
  if (merged) state.draftNotice = { count: merged, at: new Date().toISOString() }
  state.updatedAt = new Date().toISOString()
  save()
}

export function currentUser() { return user }

export function update(fn) {
  const next = structuredClone(state)
  fn(next)
  next.updatedAt = new Date().toISOString()
  state = next
  save()
}

export function getState() { return state }

export function useStore() {
  const [s, setS] = useState(state)
  useEffect(() => {
    listeners.add(setS)
    return () => listeners.delete(setS)
  }, [])
  return s
}

// ---- helpers that mutate a draft of state ----

export function touchStreak(s) {
  const t = today()
  const last = s.profile.lastActive
  if (last === t) return
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  s.profile.streak = last === y ? s.profile.streak + 1 : 1
  s.profile.lastActive = t
  if (s.profile.streak >= 3) giveBadge(s, 'streak3')
}

export function giveBadge(s, id) {
  if (!s.profile.badges.includes(id)) {
    s.profile.badges.push(id)
    return BADGES.find((b) => b.id === id)
  }
  return null
}

export function addWord(s, word, meaning, ko = '', topicId = null) {
  const same = (w) => w.word.toLowerCase() === word.toLowerCase() && (w.topicId || null) === topicId
  const i = s.words.findIndex(same)
  if (i >= 0) s.words[i] = { ...s.words[i], meaning: meaning || s.words[i].meaning, ko: ko || s.words[i].ko }
  else s.words.push({ word, meaning, ko, topicId, date: new Date().toISOString() })
}

export function useDraft(topicId) {
  const s = useStore()
  const draft = s.drafts[topicId]
  const set = useCallback((fn) => update((n) => {
    n.drafts[topicId] = n.drafts[topicId] || {}
    fn(n.drafts[topicId], n)
  }), [topicId])
  return [draft, set]
}

export async function resetAll() {
  state = fresh()
  state.updatedAt = new Date().toISOString()
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  listeners.forEach((l) => l(state))
  if (cloudEnabled && user) {
    clearTimeout(cloudTimer)
    await saveUserDoc(user.uid, cloudDoc())
  }
}
