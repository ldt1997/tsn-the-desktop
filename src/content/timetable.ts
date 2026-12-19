import type { Flags } from '../story/store'
export interface Slot { day: number; row: number; kind: string; text: string; note?: string; struck?: boolean }
export const rows = ['9', '10', '11', '1', '3', '7', '11p']
export const weeks = [
  { n: 4, label: 'Oct 13 – Oct 17', first: 'Oct 13' }, { n: 5, label: 'Oct 20 – Oct 24', first: 'Oct 20' },
  { n: 6, label: 'Oct 27 – Oct 31', first: 'Oct 27' }, { n: 7, label: 'Nov 3 – Nov 7', first: 'Nov 3' },
]
const notes: Record<number, Record<string, string>> = {
  4: { '1-0': 'front row (by accident)', '3-0': 'ok that fresco was good', '2-1': 'went', '3-3': 'did the reading' },
  5: { '1-0': 'sat at the back', '3-0': 'wrote a parser instead', '2-1': 'went, left', '3-3': 'skimmed' },
  6: { '1-0': 'slides are online', '3-0': 'skip', '2-1': 'prof repeats himself', '4-1': 'quiz (easy)', '3-3': 'do reading??' },
  7: { '1-0': 'is this still running', '3-0': 'build something so I don\'t have to read', '2-1': 'send someone' },
}
export function slots(week: number, f: Flags): Slot[] {
  const out: Slot[] = []
  const add = (day: number, row: number, kind: string, text: string) => out.push({ day, row, kind, text, note: notes[week][`${day}-${row}`] })
  if (week === 7 && f.launched) {
    for (let d = 0; d < 5; d++) out.push({ day: d, row: 6, kind: 'cs', text: 'server', note: d === 2 ? 'server again' : undefined })
  } else {
    add(1, 0, 'art', 'ART 107 Ruins & Empires'); add(3, 0, 'art', 'ART 107')
    for (const d of [0, 2, 4]) { add(d, 1, 'cs', d ? 'CS 214' : 'CS 214 Op. Systems'); add(d, 2, 'math', d ? 'MATH 230' : 'MATH 230 Probability') }
    add(1, 3, 'ling', 'LING 12 Seminar'); add(3, 3, 'ling', 'LING 12')
  }
  if (week === 6) {
    out.push({ day: 1, row: 4, kind: '', text: 'Course reg. opens', note: "it won't survive" }, { day: 1, row: 6, kind: 'cs', text: 'build it' })
    if (f.launched) out.push({ day: 2, row: 6, kind: 'cs', text: 'fix it' }, { day: 3, row: 6, kind: 'cs', text: 'fix it' })
  }
  const dinner = { day: 3, row: 5, kind: 'p', text: 'Dinner w/ Priya' }
  if (week < 7) out.push({ ...dinner, struck: true, note: ['moved to next week', 'moved', 'moved. again.'][week - 4] })
  else if (f.credit === 'restored') out.push({ ...dinner, note: 'theo pays' })
  else if (f.launched) out.push({ ...dinner, struck: true, note: 'removed by priya' })
  else out.push({ ...dinner, note: 'definitely' })
  return out
}
