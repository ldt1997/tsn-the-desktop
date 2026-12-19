import { useEffect } from 'react'
import { PATIENCE, nextStep, onLead, taskShown } from '../story/steps'
import { useStory } from '../story/store'
import { activeOf, useWM } from './windows'

/** A sticky note: first something worth looking at, then the next step. Clicking it opens the right thing. */
export function Note({ front, onUse, onClose }: { front?: boolean; onUse?: () => void; onClose?: () => void }) {
  const s = useStory(), step = nextStep(s), wm = useWM()
  const card = taskShown(step, s.revealed) ? step : step.lead!
  const go = () => {
    const g = card.go
    if ('file' in g) wm.openFile(g.file); else if ('url' in g) wm.openUrl(g.url); else wm.open(g.app)
    onUse?.()
  }
  return <aside className={`sticky note ${front ? 'front' : ''}`} aria-label="Note to self">
    {onClose && <button className="x" aria-label="Put the note away" onClick={onClose}>×</button>}
    <button className="do" onClick={go}>{card.note.map(l => <span key={l}>{l}</span>)}<u>{card.label}</u></button>
    {card !== step && <button className="tell" onClick={() => s.reveal(step.id)}>just tell me</button>}
  </aside>
}

/** Turns the note over once the lead has been looked at for a while, or ignored for longer. */
export function Pace() {
  const s = useStory(), step = nextStep(s), { reveal } = s
  const { id, lead } = step, waiting = !taskShown(step, s.revealed)
  useEffect(() => {
    if (!waiting || !lead) return
    let seen = 0, total = 0
    const t = setInterval(() => {
      const wm = useWM.getState()
      total++
      if (onLead(lead, activeOf(wm.wins), wm.at)) seen++
      if (seen >= lead.dwell || total >= PATIENCE) reveal(id)
    }, 1000)
    return () => clearInterval(t)
  }, [id, lead, waiting, reveal])
  return null
}
