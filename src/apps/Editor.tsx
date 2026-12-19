import { MASH, OWNER, PARTNER, PROJECT } from '../content/names'
import { useEffect, useRef, useState } from 'react'
import { FULL_CREDIT, HOME, OWN_CREDIT, read, tilde } from '../content/fs'
import { useStory } from '../story/store'
import { useWM } from '../system/windows'

const C = `${HOME}/${PROJECT}/`
const mash = ['TODO', 'index.php', 'rank.txt', 'import.pl'].map(f => `${HOME}/${MASH}/${f}`)
const main = ['TODO', 'index.php', 'profile.php', 'style.css', 'launch.sh', 'expand.sh', 'footer.inc'].map(f => C + f)
const token = /(\/\*.*?\*\/|\/\/.*$|^\s*#(?!\w{3,6}\b;).*$|\s# .*$|\s{3}#.*$)|("[^"]*"|'[^']*')|(\$\w+|@\w+)|\b(function|return|if|else|foreach|my|use|or|require|include|echo|null)\b/g

function Code({ text, plain }: { text: string; plain: boolean }) {
  return <>{text.split('\n').map((line, i) => {
    const out: React.ReactNode[] = []
    let at = 0
    if (!plain) for (const m of line.matchAll(token)) {
      out.push(line.slice(at, m.index), <span key={m.index} className={m[1] ? 'k-c' : m[2] ? 'k-s' : m[3] ? 'k-v' : 'k-k'}>{m[0]}</span>)
      at = m.index + m[0].length
    }
    return <div key={i}><span className="ln" aria-hidden>{i + 1}</span>{out}{line.slice(at) || ' '}</div>
  })}</>
}

/** The owner starts to put the name back, and edits himself on the way. */
const drafts = [FULL_CREDIT, `${PARTNER.full}, co-founder`, PARTNER.full, `with ${PARTNER.full}`, 'with', `with help from ${PARTNER.full}`, `with help from ${PARTNER.short}`]
function frames() {
  const out: string[] = []
  let cur = ''
  for (const d of drafts) {
    while (!d.startsWith(cur)) out.push(cur = cur.slice(0, -1))
    while (cur !== d) out.push(cur = d.slice(0, cur.length + 1))
    for (let i = 0; i < 9; i++) out.push(cur)
  }
  return out
}

export default function Editor() {
  const s = useStory(), file = useWM(w => w.file)
  const base = s.imported ? main.filter(p => read(p, s) !== null) : mash
  const [path, setPath] = useState(file.n ? file.path : base[0])
  const [extra, setExtra] = useState<string[]>([])
  const opened = useRef(0)
  useEffect(() => {
    if (file.n === opened.current) return
    opened.current = file.n; setPath(file.path); setExtra(b => b.includes(file.path) ? b : [...b, file.path])
  }, [file])
  const was = useRef(s.imported)
  useEffect(() => { if (was.current !== s.imported) { was.current = s.imported; setPath((s.imported ? main : mash)[0]); setExtra([]) } }, [s.imported])
  const bufs = [...base, ...extra.filter(p => !base.includes(p) && read(p, s) !== null)]
  const source = s.imported && path === C + 'index.php'
  const { readSource } = s
  useEffect(() => { if (!source) return; const t = setTimeout(readSource, 7000); return () => clearTimeout(t) }, [source, readSource])
  const [typing, setTyping] = useState<string | null>(null), timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const tryBack = () => {
    if (typing !== null) return
    const f = frames()
    let i = 0
    setTyping('')
    timer.current = window.setInterval(() => {
      if (i < f.length) return setTyping(f[i++])
      clearInterval(timer.current); setTyping(null); useStory.getState().setCredit('help')
    }, 55)
  }
  const saved = read(path, s) ?? '(gone)'
  const text = typing !== null && path.endsWith('footer.inc') ? saved.replace(OWN_CREDIT, `${OWN_CREDIT}<br>\n  ${typing}\u2588`) : saved
  const name = path.split('/').pop()!
  const footer = name === 'footer.inc' && s.expanded
  return <div className="ed">
    <div className="bufs" role="tablist" aria-label="Buffers">{bufs.map(b => <button key={b} role="tab" aria-selected={b === path} onClick={() => setPath(b)}>{b.split('/').pop()}</button>)}</div>
    <div className="code mono" tabIndex={0}><Code text={text} plain={/TODO|\.txt|\.csv/.test(name)} /></div>
    <div className="mode mono">--:{footer && !s.credit ? '**' : '%%'}  {name}   {tilde(path)}   ({/php|inc/.test(name) ? 'PHP' : /pl$/.test(name) ? 'Perl' : 'Text'})</div>
    <div className="mini mono">{footer && !s.credit
      ? typing !== null ? `${OWNER.first} is typing...` : <>There used to be a line 5. <button onClick={tryBack}>Put his back</button><button onClick={() => s.setCredit('left')}>Leave it</button></>
      : footer ? (s.credit === 'help' ? 'Wrote footer.inc. Accurate, technically' : '(No changes need to be saved)')
      : source && !s.sourceRead ? 'Reading...' : source ? 'It took three weeks to see it. One new function in profile.php' : '\u00a0'}</div>
  </div>
}
