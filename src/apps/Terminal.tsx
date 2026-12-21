import { HOUSES, MASH, OS, OWNER, PARTNER, PROJECT, STUDENTS } from '../content/names'
import { useEffect, useRef, useState } from 'react'
import { HOME, list, workdir } from '../content/fs'
import { nextStep, taskShown } from '../story/steps'
import { loginTime, nightTime, stageOf, useStory } from '../story/store'
import { mailCommand, openMail, unopened } from './mail'
import { complete, run, tilde, type Out } from './shell'

/** Requests as the server sees them: an address, a page, a code. */
const hit = (house: string, port: number, id: string) => `${house.toLowerCase()}-${port} GET /person/${id} 200`
const ambient = [hit(HOUSES.elliot, 214, STUDENTS.june.id), hit(HOUSES.lowell, 31, STUDENTS.imogen.id), hit(HOUSES.adams, 108, STUDENTS.tobias.id), hit(HOUSES.adams, 108, STUDENTS.tobias.id), hit(HOUSES.adams, 108, STUDENTS.tobias.id), hit(HOUSES.kirkland, 33, OWNER.id)]
type Line = Out & { prompt?: string; mail?: boolean }

export default function Terminal() {
  const s = useStory()
  const [cwd, setCwd] = useState(() => workdir(s))
  const [lines, setLines] = useState<Line[]>(() => [
    { text: `Last login: ${loginTime(stageOf(s))}:02 on tty1`, tone: 'dim' }, { text: 'You have new mail.', tone: 'dim' },
    { text: 'ls', prompt: tilde(workdir(s)) }, { text: list(workdir(s), s).join('   ') },
    { text: 'tail server.log', prompt: tilde(workdir(s)) },
    { text: ['[23:41:07] httpd: started', `[22:09:40] httpd: ${PROJECT}: 1 session (${OWNER.id})`, `[18:44:12] httpd: ${PROJECT}: 2 sessions (${OWNER.id}, ${PARTNER.id})`, '[22:01:31] httpd: accepting connections', '[18:09:12] httpd: 998,204 members. all normal', '[04:54:58] httpd: 1,000,046 members. all normal', '[23:41:07] httpd: 150,000,000 members. all normal'][stageOf(s)] },
  ])
  const [input, setInput] = useState(''), [mail, setMail] = useState(unopened)
  const [hist, setHist] = useState<string[]>([])
  const [at, setAt] = useState(0)
  const [busy, setBusy] = useState(false), heard = useRef(0)
  const box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), timers = useRef<number[]>([]), owed = useRef<(() => void) | null>(null)
  const step = nextStep(s), hint = !s.noteAway && step.cmd && taskShown(step, s.revealed) ? mail.open ? 'q' : cwd === step.dir ? step.cmd : `cd ${tilde(step.dir)}` : ''
  const add = (l: Line[]) => setLines(x => [...x, ...l].slice(-400))

  useEffect(() => { field.current?.focus({ preventScroll: true }); const t = timers.current; return () => { t.forEach(clearTimeout); owed.current?.() } }, [])
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight) }, [lines, busy, hint])
  useEffect(() => {
    if (!s.launched || busy) return
    const t = setInterval(() => { if (heard.current < ambient.length) add([{ text: ambient[heard.current++], tone: 'dim' }]); else clearInterval(t) }, 14000)
    return () => clearInterval(t)
  }, [s.launched, busy])

  const submit = () => {
    if (mail.open) {
      const m = mailCommand(input, s, mail)
      setInput(''); setMail(m.next)
      return add([{ text: input, mail: true }, ...m.out.map(text => ({ text }))])
    }
    const line = input, h = line.trim() ? [...hist, line] : hist
    setInput(''); setHist(h); setAt(h.length)
    const r = run(line, cwd, s, nightTime(stageOf(s), s.stageAt), h)
    if (r.clear) return setLines([])
    add([{ text: line, prompt: tilde(cwd) }])
    const advance = () => {
      if (r.effect === 'import') s.finishImport()
      if (r.effect === 'launch') s.launch()
      if (r.effect === 'expand') s.expand()
      if (r.effect === 'tidy') s.tidy()
      if (r.effect === 'source') s.readSource()
    }
    const finish = () => {
      owed.current = null
      if (r.effect === 'mail') { const m = openMail(s, mail); setMail(m.next); add(m.out.map(text => ({ text }))) }
      if (r.effect === 'import') {
        setCwd(`${HOME}/${PROJECT}`)
        add([{ text: '' }, { text: `rm -rf /var/www/${MASH}`, prompt: `~/${MASH}` }, { text: `cd ~/${PROJECT}`, prompt: `~/${MASH}` }, { text: 'Sun Jan 11, 2004', tone: 'dim' }])
      }
      advance()
    }
    if (!r.out.some(o => o.wait)) { add(r.out); if (r.cwd) setCwd(r.cwd); return finish() }
    setBusy(true)
    owed.current = () => { if (useStory.getState().stageAt === s.stageAt) advance() }   // closed halfway, it still finishes, unless the story was started over
    let t = 0
    for (const o of r.out) { t += o.wait ?? 0; timers.current.push(window.setTimeout(() => add([o]), t)) }
    timers.current.push(window.setTimeout(() => { setBusy(false); finish(); field.current?.focus({ preventScroll: true }) }, t + 100))
  }
  return <div className="term mono" ref={box} onClick={() => { if (!getSelection()?.toString()) field.current?.focus({ preventScroll: true }) }}>
    <div role="log" aria-label="Shell output">{lines.map((l, i) => <div key={i} className={l.tone}>{l.prompt && <span className="ps">{OWNER.id}@{OS.id}:{l.prompt}$ </span>}{l.mail && <span className="ps">&amp; </span>}{l.text || (l.mail ? '' : '\u00a0')}</div>)}</div>
    <form hidden={busy} onSubmit={e => { e.preventDefault(); submit() }}>
      <span className="ps">{mail.open ? '&' : `${OWNER.id}@${OS.id}:${tilde(cwd)}$`}&nbsp;</span>
      <input ref={field} aria-label="Shell command" value={input} spellCheck={false} autoComplete="off" autoCapitalize="off" onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Tab' && !e.shiftKey && input && !mail.open) { e.preventDefault(); setInput(complete(input, cwd, s)) }
          const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
          if (d && !mail.open) { e.preventDefault(); const n = Math.max(0, Math.min(hist.length, at + d)); setAt(n); setInput(hist[n] ?? '') }
        }} />
    </form>
    {hint && !busy && <button className="hint" onClick={() => { if (input === hint) submit(); else setInput(hint); field.current?.focus({ preventScroll: true }) }}>{input === hint ? '▸ press Enter, or click again to run it' : `▸ ${hint}`}</button>}
  </div>
}
