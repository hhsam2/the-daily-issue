// Simple localStorage store. Swap for Firebase / Supabase later for real accounts.
import { useEffect, useState, useCallback } from 'react'
import { BADGES, DEFAULT_OUTFIT, FREE_ITEMS, normalizeOutfit } from './content.js'

const KEY = 'daily-issue-v1'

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
  words: [],    // { word, meaning }
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh()
    const data = JSON.parse(raw)
    const base = fresh()
    const profile = { ...base.profile, ...data.profile }
    profile.outfit = normalizeOutfit(profile.outfit)
    profile.owned = [...new Set([...(profile.owned || []), ...FREE_ITEMS])]
    // Keep items from old saves that were unlocked by XP
    return { ...base, ...data, profile }
  } catch {
    return fresh()
  }
}

let state = load()
const listeners = new Set()

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage may be blocked */ }
  listeners.forEach((l) => l(state))
}

export function update(fn) {
  const next = structuredClone(state)
  fn(next)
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

export function resetAll() {
  state = fresh()
  save()
}
