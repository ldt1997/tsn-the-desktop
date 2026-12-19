import { useEffect, useState } from 'react'
import { rows, slots, thisWeek, weeksAt } from '../content/timetable'
import { useStory } from '../story/store'

export default function Timetable() {
  const s = useStory()
  const [i, setI] = useState(() => thisWeek(s))
  const now = thisWeek(s)
  useEffect(() => setI(now), [now])   // the page turns when the story does
  const weeks = weeksAt(s), w = weeks[Math.min(i, weeks.length - 1)], all = slots(w.id, s)
  const [mon, start] = w.first.split(' ')
  return <div className="tt">
    <div className="menu"><button className="btn" disabled={!i} onClick={() => setI(i - 1)}>◂ Earlier</button><b>{w.label}</b><button className="btn" disabled={i === weeks.length - 1} onClick={() => setI(i + 1)}>Later ▸</button></div>
    <div className="sunk scroll"><table><thead><tr><th aria-label="Hour" />{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => <th key={d}>{d} <span>{mon} {+start + k}</span></th>)}</tr></thead>
      <tbody>{rows.map((r, y) => <tr key={r}><th>{r}</th>{[0, 1, 2, 3, 4].map(d => {
        const c = all.find(x => x.day === d && x.row === y)
        return <td key={d} className={c?.kind}>{c && <>{c.struck ? <s>{c.text}</s> : c.text}{c.note && <em>{c.note}</em>}</>}</td>
      })}</tr>)}</tbody></table></div>
    <div className="status">{w.id === 'nov29' ? 'on leave · 0 courses' : `4 courses · attended: ${w.attended}`}</div>
  </div>
}
