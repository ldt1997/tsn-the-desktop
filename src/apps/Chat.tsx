import { OWNER, PARTNER, SITES } from '../content/names'
import { useEffect, useRef } from 'react'
import { beats } from '../story/beats'
import { useStory } from '../story/store'
import { useWM } from '../system/windows'

export default function Chat() {
  const s = useStory(), wm = useWM()
  const end = useRef<HTMLDivElement>(null)
  const b = beats.find(x => x.id === s.awaiting)
  useEffect(() => { const p = end.current?.parentElement; p?.scrollTo(0, p.scrollHeight) }, [s.chat])
  return <div className="chat">
    <div className="sunk log" role="log" aria-label={`Messages with ${PARTNER.first}`}>
      {!s.chat.length && <i>{PARTNER.id} is online</i>}
      {s.chat.map((m, i) => m.from === 'date' ? <p key={i} className="date">{m.text}</p> : <p key={i}><b className={m.from}>{(m.from === 'owner' ? OWNER : PARTNER).id}:</b> {m.text}</p>)}
      <div ref={end} />
    </div>
    <div className="replies">{s.pending.length ? null : b ? b.replies.map((r, i) => <button className="btn" key={i} onClick={() => s.reply(i)}>{r.me}</button>)
      : <button className="btn" onClick={() => wm.openUrl(SITES.journal.url + 'journal')}>Open my journal</button>}</div>
  </div>
}
