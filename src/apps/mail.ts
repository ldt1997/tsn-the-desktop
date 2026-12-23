import { OWNER } from '../content/names'
import { inbox, type Letter } from '../content/mail'
import type { Flags } from '../story/stage'

/** The mail reader of the day: it lists what is in the spool, then takes a number at an ampersand. */
export interface Reading { open: boolean; at: number; seen: number[] }
export const unopened: Reading = { open: false, at: 0, seen: [] }
const SPOOL = `/var/spool/mail/${OWNER.id}`
const stamp = (l: Letter) => { const d = new Date(l.at).toString(); return d.slice(0, 10) + ' ' + d.slice(16, 21) }
const count = (n: number) => `${n} message${n === 1 ? '' : 's'}`

const headers = (f: Flags, r: Reading) => inbox(f).map((l, i) =>
  `${i + 1 === (r.at || 1) ? '>' : ' '}${r.seen.includes(i + 1) ? ' ' : 'U'} ${String(i + 1).padStart(2)} ${l.from.split('@')[0].padEnd(16)} ${stamp(l)}  ${l.subject}`)

export function openMail(f: Flags, r: Reading): { out: string[]; next: Reading } {
  const next = { ...r, open: true, at: 0 }, all = inbox(f)
  return { next, out: ['Mail version 8.1 6/6/93.  Type ? for help.', `"${SPOOL}": ${count(all.length)} ${all.length - r.seen.length} unread`, ...headers(f, next)] }
}
export function mailCommand(line: string, f: Flags, r: Reading): { out: string[]; next: Reading } {
  const all = inbox(f), cmd = line.trim()
  if (/^(q|quit|x|exit)$/.test(cmd)) return { next: { ...r, open: false }, out: [`Held ${count(all.length)} in ${SPOOL}`] }
  if (cmd === '?' || cmd === 'help') return { next: r, out: ['NUMBER     read that message', 'Enter      read the next one', 'h          list them again', 'q          quit'] }
  if (/^(h|headers)$/.test(cmd)) return { next: r, out: headers(f, r) }
  if (cmd && !/^(n|next|\d+)$/.test(cmd)) return { next: r, out: [`Unknown command: "${cmd}"`] }
  const n = /^\d+$/.test(cmd) ? +cmd : r.at + 1, l = all[n - 1]
  if (!l) return { next: r, out: [/^\d+$/.test(cmd) ? `${n}: Invalid message number` : 'At EOF'] }
  return {
    next: { ...r, at: n, seen: r.seen.includes(n) ? r.seen : [...r.seen, n] },
    out: [`Message ${n}:`, `From ${l.from}  ${stamp(l)} ${l.at.slice(0, 4)}`, `To: ${OWNER.id}`, `Subject: ${l.subject}`, '', ...l.body.split('\n'), ''],
  }
}
