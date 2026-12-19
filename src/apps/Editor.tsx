import { useEffect, useState } from 'react'
import { HOME, read, tilde } from '../content/fs'
import { useStory } from '../story/store'
import { useWM } from '../system/windows'

const C = HOME + '/commons/'
const base = ['TODO', 'index.php', 'profile.php', 'style.css', 'import.pl', 'launch.sh', 'footer.inc'].map(f => C + f)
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

export default function Editor() {
  const s = useStory(), file = useWM(w => w.file)
  const [path, setPath] = useState(file.path)
  const [bufs, setBufs] = useState(base)
  useEffect(() => { setPath(file.path); setBufs(b => b.includes(file.path) ? b : [...b, file.path]) }, [file])
  const source = path === C + 'index.php' || path === C + 'style.css'
  const { readSource } = s
  useEffect(() => { if (!source) return; const t = setTimeout(readSource, 4000); return () => clearTimeout(t) }, [source, readSource])
  const text = read(path, s) ?? '(gone)'
  const name = path.split('/').pop()!
  const footer = name === 'footer.inc' && s.launched
  return <div className="ed">
    <div className="bufs" role="tablist" aria-label="Buffers">{bufs.map(b => <button key={b} role="tab" aria-selected={b === path} onClick={() => setPath(b)}>{b.split('/').pop()}</button>)}</div>
    <div className="code mono" tabIndex={0}><Code text={text} plain={/TODO|\.txt|\.csv/.test(name)} /></div>
    <div className="mode mono">--:{footer && !s.credit ? '**' : '%%'}  {name}   {tilde(path)}   ({/php|inc/.test(name) ? 'PHP' : /pl$/.test(name) ? 'Perl' : 'Text'})</div>
    <div className="mini mono">{footer && !s.credit
      ? <>Line 4 used to have two names. <button onClick={() => s.setCredit('restored')}>Put hers back</button><button onClick={() => s.setCredit('left')}>Leave it</button></>
      : footer ? (s.credit === 'restored' ? 'Wrote footer.inc' : '(No changes need to be saved)')
      : source && !s.sourceRead ? 'Reading...' : source ? 'the front page will look different now' : '\u00a0'}</div>
  </div>
}
