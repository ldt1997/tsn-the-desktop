import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ERICA } from '../content/names'
import { beats, type Line } from './beats'
import { stageOf, type Flags } from './stage'

export { stageOf, type Flags }

export interface Msg { from: 'partner' | 'owner' | 'date'; text: string }
const msg = (l: Line): Msg => typeof l === 'string' ? { from: 'partner', text: l } : { from: 'owner', text: l.me }
export interface Entry { stage: number; day: string; time: string; title: string; body: string }
export interface Story extends Flags {
  entries: Entry[]; asked: string[]; looks: number
  stageAt: number; chat: Msg[]; pending: Msg[]; seen: string[]; awaiting: string | null; unread: number
  large: boolean; crt: boolean; noteAway: boolean; revealed: string | null
  login(): void; logout(): void; readSource(): void; finishImport(): void; launch(): void; expand(): void; tidy(): void
  setCredit(c: 'help' | 'left'): void
  playBeat(id: string): void; reply(i: number): void; deliver(): void; markRead(): void
  write(title: string, body: string): void; ask(id: string): void; look(): void; moveOn(): void; reveal(step: string): void
  toggle(k: 'large' | 'crt' | 'noteAway'): void; reset(): void
}
export const fresh = {
  loggedIn: false, sourceRead: false, imported: false, launched: false, expanded: false, tidied: false, later: false, credit: null,
  stageAt: 0, chat: [] as Msg[], pending: [] as Msg[], seen: [] as string[], awaiting: null, unread: 0, entries: [] as Entry[], asked: [] as string[], looks: 0, large: false, crt: false, noteAway: false, revealed: null as string | null,
}

/** How long a visitor's own post and its subject may be. */
export const BODY_LIMIT = 600, TITLE_LIMIT = 60
/** Looks at her page, or seconds spent on it in one go, before the years go by. Her friend count moves halfway through the looks. */
export const LONG = 12, STAY = 300
export const SAVE = 'lantern-night'
const VERSION = 5
/** A save from a later version, after the site went back to this one. What both know is kept. Stages may be numbered differently there, so no entry is put later than the story has come. */
function fromNewer(o: Partial<Story>) {
  const known = { ...fresh, ...Object.fromEntries(Object.entries(o).filter(([k]) => Object.hasOwn(fresh, k))) } as typeof fresh & Flags
  const last = known.credit ? 6 : stageOf(known)
  return { ...known, entries: known.entries.map(e => ({ ...e, stage: Math.min(e.stage, last) })) }
}
export const useStory = create<Story>()(persist((set, get) => ({
  ...fresh,
  login: () => set(s => ({ loggedIn: true, stageAt: s.stageAt || Date.now() })),
  logout: () => set({ loggedIn: false }),
  readSource: () => { if (get().imported && !get().sourceRead) set({ sourceRead: true, awaiting: null, stageAt: Date.now() }) },
  finishImport: () => { if (!get().imported) set({ imported: true, awaiting: null, stageAt: Date.now() }) },
  launch: () => { if (get().sourceRead && !get().launched) set({ launched: true, awaiting: null, stageAt: Date.now() }) },
  expand: () => { if (get().launched && !get().expanded) set({ expanded: true, awaiting: null, stageAt: Date.now() }) },
  tidy: () => { if (get().expanded && !get().tidied) set({ tidied: true, awaiting: null, stageAt: Date.now() }) },
  setCredit: credit => { if (get().tidied && !get().credit) set(s => ({ credit, awaiting: null, stageAt: Math.min(s.stageAt, Date.now() - 26 * 60000) })) }, // the clock moves on to 5:21
  playBeat: id => {
    const b = beats.find(x => x.id === id)
    if (!b || get().seen.includes(id)) return
    const [first, ...rest] = b.lines.map(msg)
    set(s => ({
      seen: [...s.seen, id], awaiting: b.replies.length ? id : null, unread: s.unread + 1,
      chat: [...s.chat, ...(b.date ? [{ from: 'date' as const, text: b.date }] : []), first], pending: [...s.pending, ...rest],
    }))
  },
  reply: i => {
    const r = beats.find(x => x.id === get().awaiting)?.replies[i]
    if (!r || get().pending.length) return
    set(s => ({ awaiting: null, chat: [...s.chat, { from: 'owner', text: r.me }], pending: r.them.map(msg) }))
  },
  /** What is still to be said is saved as pending and lands one line at a time, so a reload cannot lose it. App decides when. */
  deliver: () => set(s => {
    const [m, ...pending] = s.pending
    return m ? { pending, chat: [...s.chat, m], unread: s.unread + (m.from === 'partner' ? 1 : 0) } : {}
  }),
  markRead: () => { if (get().unread) set({ unread: 0 }) },
  write: (title, body) => {
    const text = body.trim().slice(0, BODY_LIMIT)
    if (!text) return
    const s = get(), d = nightTime(stageOf(s), s.stageAt)
    const entry = {
      stage: s.credit ? 6 : stageOf(s), body: text, title: title.trim().slice(0, TITLE_LIMIT) || '(no subject)',
      day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/, '').toLowerCase(),
    }
    set({ entries: [...s.entries, entry].slice(-20) })
  },
  ask: id => { if (get().launched && !get().asked.includes(id)) set(s => ({ asked: [...s.asked, id] })) },
  /** Counts visits to her page once the request is out. */
  look: () => {
    if (!get().asked.includes(ERICA.id)) return
    set(s => ({ looks: s.looks + 1 }))
    if (get().looks >= LONG) get().moveOn()
  },
  /** The years go by, once the story is over and she has been asked. */
  moveOn: () => { const s = get(); if (s.credit && s.asked.includes(ERICA.id) && !s.later) set({ later: true, stageAt: Date.now() }) },
  reveal: step => set({ revealed: step }),
  toggle: k => set(s => ({ [k]: !s[k] } as Partial<Story>)),
  /** Starts the story again. How the screen looks is not part of it. */
  reset: () => set(s => ({ ...fresh, large: s.large, crt: s.crt })),
// Version 4 moved the story from one night to fourteen months; older progress has no place in it. Display settings survive.
// Version 5 gave the tidying up a stage of its own; whoever had expanded is already past it.
}), { name: SAVE, version: VERSION, migrate: (old, version) => {
  const o = (old ?? {}) as Partial<Story>
  if (version === 4) return { ...fresh, ...o, tidied: !!o.expanded, entries: (o.entries ?? []).map(e => e.stage > 3 ? { ...e, stage: e.stage + 1 } : e) } as unknown as Story
  if (version > VERSION) return fromNewer(o) as unknown as Story
  return { ...fresh, large: !!o.large, crt: !!o.crt } as unknown as Story
} }))

/** Story time: every stage has its own date, and the clock ticks forward from there. */
const bases: [number, number, number, number, number][] = [[2003, 9, 28, 23, 42], [2004, 0, 11, 22, 10], [2004, 1, 4, 18, 45], [2004, 1, 4, 22, 5], [2004, 10, 30, 18, 10], [2004, 11, 1, 4, 55], [2009, 0, 13, 23, 42]]
export function nightTime(stage: number, stageAt: number, now = Date.now()) {
  const [y, mo, d, h, m] = bases[stage]
  const gone = stageAt ? Math.min([59, 59, 59, 59, 29, 26, 17][stage], Math.max(0, Math.floor((now - stageAt) / 60000))) : 0
  return new Date(y, mo, d, h, m + gone)
}
/** When he last sat down at this machine, always earlier than the clock on the desktop. */
export const loginTime = (stage: number) => nightTime(stage, 0).toString().slice(0, 10) + ' ' + ['20:13', '21:02', '16:20', '16:20', '09:20', '02:13', '21:30'][stage]
export const members = (stage: number, stageAt: number, now = Date.now()) => {
  const ticks = Math.floor(Math.max(0, now - stageAt) / 2500)
  return stage > 5 ? 150000000 + Math.min(4000, ticks) * 7 : stage > 4 ? 1000046 + Math.min(4000, ticks) * 3 : stage > 3 ? Math.min(999950, 998204 + ticks * 3) : stage > 2 ? Math.min(650, 12 + ticks * 4) : 2
}
