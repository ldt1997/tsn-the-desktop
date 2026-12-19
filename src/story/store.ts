import { OWNER } from '../content/names'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { beats } from './beats'

export interface Flags {
  loggedIn: boolean; sourceRead: boolean; imported: boolean; launched: boolean
  credit: null | 'help' | 'left'
}
export interface Msg { from: 'partner' | 'owner'; text: string }
export interface Entry { stage: number; day: string; time: string; title: string; body: string }
export interface Story extends Flags {
  entries: Entry[]; asked: string[]
  stageAt: number; chat: Msg[]; seen: string[]; awaiting: string | null; unread: number
  large: boolean; crt: boolean
  login(): void; logout(): void; readSource(): void; finishImport(): void; launch(): void
  setCredit(c: 'help' | 'left'): void
  playBeat(id: string): void; reply(i: number): void; say(m: Msg[]): void; markRead(): void
  write(title: string, body: string): void; ask(id: string): void
  toggle(k: 'large' | 'crt'): void; reset(): void
}
export const fresh = {
  loggedIn: false, sourceRead: false, imported: false, launched: false, credit: null,
  stageAt: 0, chat: [] as Msg[], seen: [] as string[], awaiting: null, unread: 0, entries: [] as Entry[], asked: [] as string[], large: false, crt: false,
}
export const stageOf = (f: Flags) => f.launched ? 3 : f.imported ? 2 : f.sourceRead ? 1 : 0

export const useStory = create<Story>()(persist((set, get) => ({
  ...fresh,
  login: () => set(s => ({ loggedIn: true, stageAt: s.stageAt || Date.now() })),
  logout: () => set({ loggedIn: false }),
  readSource: () => { if (!get().sourceRead) set(s => ({ sourceRead: true, stageAt: s.imported ? s.stageAt : Date.now() })) },
  finishImport: () => { if (!get().imported) set({ sourceRead: true, imported: true, stageAt: Date.now() }) },
  launch: () => { if (get().imported && !get().launched) set({ launched: true, stageAt: Date.now() }) },
  setCredit: credit => { if (get().launched && !get().credit) set(s => ({ credit, stageAt: Math.min(s.stageAt, Date.now() - 26 * 60000) })) }, // the clock moves on to 5:21
  playBeat: id => {
    const b = beats.find(x => x.id === id)
    if (!b || get().seen.includes(id)) return
    set(s => ({
      seen: [...s.seen, id], awaiting: b.replies.length ? id : null, unread: s.unread + b.lines.length,
      chat: [...s.chat, ...b.lines.map(text => ({ from: 'partner' as const, text }))],
    }))
  },
  reply: i => {
    const r = beats.find(x => x.id === get().awaiting)?.replies[i]
    if (!r) return
    set(s => ({ awaiting: null, chat: [...s.chat, { from: 'owner', text: r.me }] }))
    setTimeout(() => get().say(r.them.map(text => ({ from: 'partner', text }))), 1400)
  },
  say: m => set(s => ({ chat: [...s.chat, ...m], unread: s.unread + m.length })),
  markRead: () => { if (get().unread) set({ unread: 0 }) },
  write: (title, body) => {
    const text = body.trim().slice(0, 600)
    if (!text) return
    const s = get(), d = nightTime(stageOf(s), s.stageAt)
    const entry = {
      stage: s.credit ? 4 : stageOf(s), body: text, title: title.trim().slice(0, 60) || 'Untitled, on purpose',
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/, '').toLowerCase(),
    }
    set({ entries: [...s.entries, entry].slice(-20) })
  },
  ask: id => { if (get().launched && !get().asked.includes(id)) set(s => ({ asked: [...s.asked, id] })) },
  toggle: k => set(s => ({ [k]: !s[k] } as Partial<Story>)),
  reset: () => set({ ...fresh }),
}), { name: 'lantern-night', version: 3, migrate: (old, v) => {
  if (v !== 2) return { ...fresh } as unknown as Story
  const o = old as Omit<Story, 'chat'> & { chat: { from: string; text: string }[] }   // v2 stored names, v3 stores roles
  return { ...o, chat: o.chat.map(m => ({ from: m.from === OWNER.id ? 'owner' : 'partner', text: m.text })) } as Story
} }))

/** Story time: every stage has its own hour, and the clock ticks forward from there. */
const bases = [[28, 23, 42], [29, 0, 58], [29, 3, 20], [29, 4, 55]]
export function nightTime(stage: number, stageAt: number, now = Date.now()) {
  const [d, h, m] = bases[stage]
  const gone = stageAt ? Math.min(59, Math.max(0, Math.floor((now - stageAt) / 60000))) : 0
  return new Date(2003, 9, d, h, m + gone)
}
export const members = (launched: boolean, stageAt: number, now = Date.now()) =>
  launched ? Math.min(1904, 412 + Math.floor(Math.max(0, now - stageAt) / 2500) * 3) : 2
