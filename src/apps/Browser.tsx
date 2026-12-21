import { MASH, PROJECT, SITES } from '../content/names'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Nav } from '../sites/link'
import { Page, normalize } from '../sites/Page'
import { useStory } from '../story/store'
import { useWM } from '../system/windows'

export default function Browser() {
  const imported = useStory(s => s.imported)
  const marks = [['Start', SITES.start.url], ['My journal', SITES.journal.url + 'journal'], imported ? [PROJECT, SITES.thefb.url] : [MASH, SITES.mash.url], [SITES.board.name, SITES.board.url]]
  const req = useWM(w => w.url)
  const [h, setH] = useState({ list: [req.to], i: 0 })
  const url = h.list[h.i]
  const [addr, setAddr] = useState(url)
  const [hover, setHover] = useState('')
  const [tick, setTick] = useState(0)
  const [loading, setLoading] = useState(true)
  const view = useRef<HTMLDivElement>(null)
  const go = useCallback((u: string) => { setTick(t => t + 1); setH(x => normalize(u) === x.list[x.i] ? x : { list: [...x.list.slice(0, x.i + 1), normalize(u)], i: x.i + 1 }) }, [])
  const last = useRef(req.n)
  useEffect(() => { if (req.n !== last.current) { last.current = req.n; go(req.to) } }, [req, go])
  const setAt = useWM(w => w.setAt)
  useEffect(() => setAt(url), [url, setAt])
  useEffect(() => {
    setAddr(url); setHover(''); setLoading(true); view.current?.scrollTo(0, 0)
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [url, tick])
  const step = (d: number) => setH(x => ({ ...x, i: x.i + d }))
  return <div className="web">
    <form className="menu" onSubmit={e => { e.preventDefault(); go(addr) }}>
      <button type="button" className="btn" aria-label="Back" disabled={!h.i} onClick={() => step(-1)}>◂</button>
      <button type="button" className="btn" aria-label="Forward" disabled={h.i === h.list.length - 1} onClick={() => step(1)}>▸</button>
      <button type="button" className="btn" aria-label="Reload" onClick={() => setTick(t => t + 1)}>↻</button>
      <input className="sunk" aria-label="Location" value={addr} spellCheck={false} autoComplete="off" onChange={e => setAddr(e.target.value)} />
      <button className="btn">Go</button>
    </form>
    <div className="marks">{marks.map(([n, u]) => <button key={u} onClick={() => go(u)}>{n}</button>)}</div>
    <div className="sunk view" ref={view} onMouseOver={e => setHover((e.target as HTMLElement).closest('a')?.title ?? '')}>
      <div key={url + tick} className="dial"><Nav.Provider value={go}><Page url={url} /></Nav.Provider></div>
    </div>
    <div className="status" aria-live="polite">{hover || (loading ? `Waiting for ${url.split('/')[2]}...` : 'Done')}</div>
  </div>
}
