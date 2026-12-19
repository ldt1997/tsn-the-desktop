import { useState } from 'react'
import { rows, slots, weeks } from '../content/timetable'
import { useStory } from '../story/store'

export default function Timetable() {
  const s = useStory()
  const [i, setI] = useState(2)
  const w = weeks[i], all = slots(w.n, s)
  const [mon, start] = w.first.split(' ')
  return <div className="tt">
    <div className="menu"><button className="btn" disabled={!i} onClick={() => setI(i - 1)}>◂ Earlier</button><b>Week {w.n} · {w.label}</b><button className="btn" disabled={i === weeks.length - 1} onClick={() => setI(i + 1)}>Later ▸</button></div>
    <div className="sunk scroll"><table><thead><tr><th aria-label="Hour" />{['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => <th key={d}>{d} <span>{mon} {+start + k}</span></th>)}</tr></thead>
      <tbody>{rows.map((r, y) => <tr key={r}><th>{r}</th>{[0, 1, 2, 3, 4].map(d => {
        const c = all.find(x => x.day === d && x.row === y)
        return <td key={d} className={c?.kind}>{c && <>{c.struck ? <s>{c.text}</s> : c.text}{c.note && <em>{c.note}</em>}</>}</td>
      })}</tr>)}</tbody></table></div>
    <div className="status">{w.n === 7 && s.launched ? '4 courses · 0 attended' : `4 courses · attended: ${['most', 'some', 'two', 'we will see'][i]}`}</div>
  </div>
}
