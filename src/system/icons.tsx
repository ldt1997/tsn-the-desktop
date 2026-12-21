import type { ReactNode } from 'react'
import type { AppId } from './windows'
/** One for every program, and one for starting over, which only the handheld shows. */
type IconName = AppId | 'restart'
const art: Record<IconName, ReactNode> = {
  files: <><path d="M3 8h13l4 5h17v20H3z" fill="#c58a3c" stroke="#3d2811" /><path d="M3 17h34v16H3z" fill="#e2b268" stroke="#3d2811" /></>,
  browser: <><circle cx="20" cy="18" r="15" fill="#46746c" stroke="#12211f" /><path d="M5 18h30M20 3q-12 15 0 30M20 3q12 15 0 30" fill="none" stroke="#d9e7df" /></>,
  terminal: <><rect x="3" y="4" width="34" height="27" fill="#191820" stroke="#bdb7a8" strokeWidth="2" /><path d="M9 12l6 5-6 5M18 23h9" stroke="#e3a64a" strokeWidth="2" fill="none" /></>,
  editor: <><path d="M7 2h20l7 7v25H7z" fill="#fffdf2" stroke="#333" /><path d="M11 13h18M11 18h14M11 23h18M11 28h9" stroke="#8a4a3a" /></>,
  timetable: <><rect x="5" y="5" width="30" height="28" fill="#fffdf2" stroke="#333" /><path d="M5 5h30v8H5z" fill="#9c3f2c" /><path d="M5 20h30M5 26h30M15 13v20M25 13v20" stroke="#aaa" /></>,
  trash: <><path d="M9 9h22l-3 25H12z" fill="#a8a294" stroke="#222" /><path d="M6 8h28M16 4h8M16 14l1 15M24 14l-1 15" stroke="#222" strokeWidth="2" /></>,
  chat: <><path d="M4 5h32v20H19l-8 8v-8H4z" fill="#b86b4a" stroke="#3a170c" /><path d="M10 12h20M10 18h13" stroke="#fff3e4" strokeWidth="2" /></>,
  about: <><circle cx="20" cy="18" r="14" fill="#f0c677" stroke="#3d2811" /><path d="M20 16v10M20 10v3" stroke="#3d2811" strokeWidth="3" /></>,
  // The calendar back at the 28th, the night it starts.
  restart: <><path d="M9 7h24v26H9z" fill="#d9d3c4" stroke="#333" /><path d="M6 4h24v21l-6 6H6z" fill="#fffdf2" stroke="#333" /><path d="M30 25h-6v6z" fill="#d9d3c4" stroke="#333" /><path d="M6 4h24v5H6z" fill="#46746c" stroke="#333" /><text x="17.5" y="23.5" textAnchor="middle" fontFamily="Verdana, sans-serif" fontSize="12" fontWeight="bold" fill="#333">28</text></>,
}
export const Icon = ({ name }: { name: IconName }) => <svg width="40" height="36" viewBox="0 0 40 36" aria-hidden>{art[name]}</svg>
