import { MASH, OWNER, SITES } from '../content/names'
import { create } from 'zustand'

export type AppId = 'browser' | 'terminal' | 'editor' | 'timetable' | 'files' | 'trash' | 'chat' | 'about'
export interface Win { id: AppId; x: number; y: number; w: number; h: number; z: number; min: boolean; max: boolean }
export const PANEL = 34
export const sizes: Record<AppId, [number, number]> = {
  browser: [860, 580], terminal: [620, 400], editor: [640, 470], timetable: [610, 455],
  files: [460, 320], trash: [420, 260], chat: [330, 380], about: [430, 400],
}
interface WM {
  wins: Win[]; at: string; url: { to: string; n: number }; file: { path: string; n: number }
  open(id: AppId): void; close(id: AppId): void; focus(id: AppId): void; minimize(id: AppId): void
  maximize(id: AppId): void; place(id: AppId, r: Partial<Win>): void; home(): void; closeAll(): void; reset(): void
  setAt(at: string): void; openUrl(to: string): void; openFile(path: string): void
}
const top = (w: Win[]) => Math.max(0, ...w.map(x => x.z)) + 1
const patch = (id: AppId, p: Partial<Win>) => (s: WM) => ({ wins: s.wins.map(w => w.id === id ? { ...w, ...p } : w) })

const start = { wins: [] as Win[], at: '', url: { to: SITES.start.url, n: 0 }, file: { path: `/home/${OWNER.id}/${MASH}/TODO`, n: 0 } }
export const useWM = create<WM>((set, get) => ({
  ...start,
  open: id => {
    if (get().wins.some(w => w.id === id)) return get().focus(id)
    const [w, h] = sizes[id], k = get().wins.length
    const W = window.innerWidth, H = window.innerHeight - PANEL
    const ww = Math.min(w, W - 20), hh = Math.min(h, H - 20)
    const right = id === 'chat'
    const x = right ? W - ww - 18 : Math.min(112 + k * 34, Math.max(8, W - ww - 10))
    const y = right ? H - hh - 14 : Math.min(30 + k * 30, Math.max(6, H - hh - 8))
    set(s => ({ wins: [...s.wins, { id, x, y, w: ww, h: hh, z: top(s.wins), min: false, max: false }] }))
  },
  close: id => set(s => ({ wins: s.wins.filter(w => w.id !== id) })),
  focus: id => set(s => patch(id, { z: top(s.wins), min: false })(s)),
  minimize: id => set(patch(id, { min: true })),
  maximize: id => set(s => ({ wins: s.wins.map(w => w.id === id ? { ...w, max: !w.max } : w) })),
  place: (id, r) => set(patch(id, r)),
  home: () => set(s => ({ wins: s.wins.map(w => ({ ...w, min: true })) })),
  closeAll: () => set({ wins: [] }),
  reset: () => set(start),
  setAt: at => set({ at }),
  openUrl: to => { set(s => ({ url: { to, n: s.url.n + 1 } })); get().open('browser') },
  openFile: path => { set(s => ({ file: { path, n: s.file.n + 1 } })); get().open('editor') },
}))
export const activeOf = (wins: Win[]) => wins.filter(w => !w.min).sort((a, b) => b.z - a.z)[0]?.id

/** Keep the title bar reachable whatever the drag does. */
export function clampPos(x: number, y: number, w: number, W: number, H: number) {
  return { x: Math.max(90 - w, Math.min(x, W - 90)), y: Math.max(0, Math.min(y, H - PANEL - 26)) }
}
export function resizeRect(r: { x: number; y: number; w: number; h: number }, dir: string, dx: number, dy: number) {
  const minW = 260, minH = 170
  let { x, y, w, h } = r
  if (dir.includes('e')) w = Math.max(minW, w + dx)
  if (dir.includes('s')) h = Math.max(minH, h + dy)
  if (dir.includes('w')) { const n = Math.max(minW, w - dx); x += w - n; w = n }
  if (dir.includes('n')) { const n = Math.max(minH, Math.min(h - dy, y + h)); y += h - n; h = n }
  return { x, y, w, h }
}
