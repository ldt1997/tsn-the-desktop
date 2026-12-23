import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ERICA } from '../content/names'
import { beats, type Line } from './beats'
import { nightTime, shortDay } from './clock'
import { STAGES, stageOf, stages, type Flags, type Place, type Stage } from './stage'

export interface Msg { from: 'partner' | 'owner' | 'date'; text: string }
const msg = (l: Line): Msg => typeof l === 'string' ? { from: 'partner', text: l } : { from: 'owner', text: l.me }
export interface Entry { stage: Place; day: string; time: string; title: string; body: string }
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
  loggedIn: false, sourceRead: false, imported: false, launched: false, expanded: false, served: false, landed: false, counting: false, tidied: false, later: false, credit: null,
  stageAt: 0, chat: [] as Msg[], pending: [] as Msg[], seen: [] as string[], awaiting: null, unread: 0, entries: [] as Entry[], asked: [] as string[], looks: 0, large: false, crt: false, noteAway: false, revealed: null as string | null,
}

/** How long a visitor's own post and its subject may be. */
export const BODY_LIMIT = 600, TITLE_LIMIT = 60
/** Looks at her page, or seconds spent on it in one go, before the years go by. Her friend count moves halfway through the looks. */
export const LONG = 12, STAY = 300
export const SAVE = 'lantern-night'
const VERSION = 10
/** The story comes to a stage. Whatever was still open in the last one is over. */
const enter = (stage: Exclude<Stage, 'start'>) => ({ [stage]: true, awaiting: null, stageAt: Date.now() }) as Partial<Story>
/** Entries used to say where they belong by number. This is what the numbers meant, by the version of the save; it stays as it is when stages are added. */
const numbered: Record<number, Place[]> = {
  4: ['start', 'imported', 'sourceRead', 'launched', 'tidied', 'ending'],
  5: ['start', 'imported', 'sourceRead', 'launched', 'counting', 'tidied', 'ending'],
}
/** Up to version 9 the letter and the airport were heard on November 30, all in one stage called 'expanded'. Whoever has heard both is still there; whoever has not goes back to wait for the rest. */
function splitExpanded(o: Partial<Story>): Partial<Story> {
  const heard = (id: string) => !!o.expanded && (!!o.tidied || !!o.seen?.includes(id)), all = heard('summer') && (!!o.tidied || !o.pending?.length)
  return { ...o, served: heard('letter') || heard('summer'), landed: heard('summer'), counting: all, entries: o.entries?.map(e => e.stage === 'expanded' ? { ...e, stage: 'counting' } : e) }
}
/** Progress from another version, older or newer: what both know is kept. Places may be named or numbered differently there, so no entry is put later than the story has come. */
function carryOver(o: Partial<Story>, version: number) {
  const known = { ...fresh, ...Object.fromEntries(Object.entries(o).filter(([k]) => Object.hasOwn(fresh, k))) } as typeof fresh & Flags
  const last = known.credit ? 'ending' : stageOf(known), order: Place[] = [...STAGES, 'ending'], names = numbered[version] ?? numbered[5]
  const place = (was: unknown) => { const at = order.indexOf(typeof was === 'number' ? names[was] : was as Place); return at < 0 || at > order.indexOf(last) ? last : order[at] }
  return { ...known, entries: known.entries.map(e => ({ ...e, stage: place(e.stage) })) }
}
export const useStory = create<Story>()(persist((set, get) => ({
  ...fresh,
  login: () => set(s => ({ loggedIn: true, stageAt: s.stageAt || Date.now() })),
  logout: () => set({ loggedIn: false }),
  readSource: () => { if (get().imported && !get().sourceRead) set(enter('sourceRead')) },
  finishImport: () => { if (!get().imported) set(enter('imported')) },
  launch: () => { if (get().sourceRead && !get().launched) set(enter('launched')) },
  expand: () => { if (get().launched && !get().expanded) set(enter('expanded')) },
  tidy: () => { if (get().counting && !get().tidied) set(enter('tidied')) },
  setCredit: credit => { if (get().tidied && !get().credit) set(s => ({ credit, awaiting: null, stageAt: Math.min(s.stageAt, Date.now() - stages.tidied.cap * 60000) })) }, // the clock moves on to 5:21
  playBeat: id => {
    const b = beats.find(x => x.id === id)
    if (!b || get().seen.includes(id) || (b.moves && !b.when(get()))) return
    const [first, ...rest] = b.lines.map(msg)
    set(s => {
      const moved = b.moves && b.stage !== 'start' ? enter(b.stage) : {}, now = { ...s, ...moved }, seen = [...s.seen, id]
      if (!first) return { ...moved, seen }
      const day = shortDay(stageOf(now), now.stageAt), last = s.chat.filter(m => m.from === 'date').at(-1)?.text
      return {
        ...moved, seen, awaiting: b.replies.length ? id : null, unread: s.unread + 1,
        chat: [...s.chat, ...(day === last ? [] : [{ from: 'date' as const, text: day }]), first], pending: [...s.pending, ...rest],
      }
    })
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
    const entry: Entry = {
      stage: s.credit ? 'ending' : stageOf(s), body: text, title: title.trim().slice(0, TITLE_LIMIT) || '(no subject)',
      day: shortDay(stageOf(s), s.stageAt),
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
// Version 10 gave the letter, the airport and the last day of November a stage each.
// Version 9 calls the places of entries by name. 6 to 8 belonged to a branch that was given up; a save from there is read like one from a newer version.
}), { name: SAVE, version: VERSION, migrate: (old, version) => {
  const o = (old ?? {}) as Partial<Story>
  if (version < 4) return { ...fresh, large: !!o.large, crt: !!o.crt } as unknown as Story
  const known = version === 4 ? { ...o, tidied: !!o.expanded } : o
  return carryOver(version < 10 ? splitExpanded(known) : known, version) as unknown as Story
} }))
