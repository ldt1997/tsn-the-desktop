import { DEAN, ERICA, MASH, PARTNER, SEAN } from './names'
import { stageOf, type Flags } from '../story/store'
export interface Slot { day: number; row: number; kind: string; text: string; note?: string; struck?: boolean }
export const rows = ['9', '10', '11', '1', '3', '7', '11p']
interface Week { id: string; label: string; first: string; stage: number; attended: string }
/** `stage` is when the page turns up in the book. */
const all: Week[] = [
  { id: 'oct13', label: 'Oct 13 – Oct 17, 2003', first: 'Oct 13', stage: 0, attended: 'most' },
  { id: 'oct20', label: 'Oct 20 – Oct 24, 2003', first: 'Oct 20', stage: 0, attended: 'some' },
  { id: 'oct27', label: 'Oct 27 – Oct 31, 2003', first: 'Oct 27', stage: 0, attended: 'two' },
  { id: 'nov17', label: 'Nov 17 – Nov 21, 2003', first: 'Nov 17', stage: 0, attended: 'we will see' },
  { id: 'jan12', label: 'Jan 12 – Jan 16, 2004', first: 'Jan 12', stage: 1, attended: 'reading period' },
  { id: 'feb2', label: 'Feb 2 – Feb 6, 2004', first: 'Feb 2', stage: 2, attended: 'one, briefly' },
  { id: 'nov29', label: 'Nov 29 – Dec 3, 2004', first: 'Nov 29', stage: 4, attended: '0' },
]
export const weeksAt = (f: Flags) => all.filter(w => w.stage <= stageOf(f))
/** Monday to Friday as dates, across the end of a month if need be. */
export const daysOf = (w: Week) => [0, 1, 2, 3, 4].map(k => {
  const d = new Date(`${w.first}, ${w.label.slice(-4)}`)
  d.setDate(d.getDate() + k)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})
/** The page the book falls open at. */
export const thisWeek = (f: Flags) => [2, 4, 5, 5, 6][stageOf(f)]
const notes: Record<string, Record<string, string>> = {
  oct13: { '1-0': 'front row (by accident)', '3-0': 'ok that fresco was good', '2-1': 'went', '3-3': 'did the reading' },
  oct20: { '1-0': 'sat at the back', '3-0': 'wrote a parser instead', '2-1': 'went, left', '3-3': 'skimmed' },
  oct27: { '1-0': 'slides are online', '3-0': 'skip', '2-1': 'prof repeats himself', '4-1': 'quiz (easy)', '3-3': 'do reading??' },
  nov17: { '1-0': 'is this still running', '3-0': 'skip', '2-1': 'send someone', '3-3': 'Alexander Pushkin, "I Loved You Once"' },
  feb2: { '2-1': 'skip', '1-0': 'skip', '3-0': 'skip' },
}
export function slots(week: string, f: Flags): Slot[] {
  const out: Slot[] = [], done = stageOf(f)
  const put = (day: number, row: number, kind: string, text: string, note?: string, struck?: boolean) => out.push({ day, row, kind, text, note: note ?? notes[week]?.[`${day}-${row}`], struck })
  const dinner = (note: string, struck = true) => put(3, 5, 'p', `Dinner w/ ${PARTNER.first}`, note, struck)
  if (week === 'nov29') {
    for (let d = 0; d < 5; d++) put(d, 6, 'cs', 'server', d === 2 ? 'server again' : undefined)
    put(1, 4, '', `lawyers, ${SEAN.first}`, 'E lands 4:10'); put(1, 5, '', 'party, 1,000,000', 'go for a minute')
    dinner(f.credit ? `removed by ${PARTNER.id}` : 'still on?', !!f.credit)
    return out
  }
  if (week === 'jan12') {
    put(0, 6, 'cs', 'the site'); put(1, 6, 'cs', 'the site'); put(2, 6, 'cs', 'the site')
    put(4, 3, '', 'the twins', 'say: problem set'); dinner('moved to after launch')
    return out
  }
  put(1, 0, 'art', 'ART 107 Ruins & Empires'); put(3, 0, 'art', 'ART 107')
  for (const d of [0, 2, 4]) { put(d, 1, 'cs', d ? 'CS 214' : 'CS 214 Op. Systems', week === 'nov17' && done && !d ? 'somebody passed me a note. left early. gave him the answer on the way out' : undefined); put(d, 2, 'math', d ? 'MATH 230' : 'MATH 230 Probability') }
  put(1, 3, 'lit', 'LIT 12 Seminar'); put(3, 3, 'lit', 'LIT 12')
  if (week === 'oct13') dinner('moved to next week')
  if (week === 'oct20') dinner('moved')
  if (week === 'oct27') {
    put(1, 5, '', `${ERICA.first}, the usual place`, 'ended early'); put(1, 6, 'cs', MASH)
    dinner(done ? 'he came over tuesday. counts' : 'moved. again.')
  }
  if (week === 'nov17') {
    if (done) { put(2, 4, '', 'Ad. Board', `Dean ${DEAN.last}. wear shoes`); dinner('moved. he waited outside the hearing instead') } else dinner('definitely', false)
  }
  if (week === 'feb2') {
    put(2, 6, 'cs', f.launched ? 'up' : 'launch'); if (f.launched) { put(3, 6, 'cs', 'watch it'); put(4, 6, 'cs', 'watch it') }
    if (done > 3) put(3, 4, '', 'Lecture: Bill Gates', 'he said the next one could be in the room')
    dinner(f.launched ? 'moved' : 'celebrate??', f.launched)
  }
  return out
}
