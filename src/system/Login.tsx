import { useEffect, useState } from 'react'
import { useStory } from '../story/store'

const boot = ['LANTERN LINUX 3   (kernel 2.4.22)', 'Memory ............ 512M ok', 'Mounting /home .... ok', 'eth0 .............. ashdown-3f, 10Mb', 'httpd ............. started. why not', 'sleep ............. skipped', '']
let booted = false
export function Login() {
  const login = useStory(s => s.login)
  const [n, setN] = useState(booted ? boot.length : 0)
  const [pw, setPw] = useState(''), [bad, setBad] = useState(false)
  const ready = n >= boot.length
  useEffect(() => {
    if (ready) { booted = true; return }
    const t = setTimeout(() => setN(n + 1), 380), skip = () => setN(boot.length)
    addEventListener('keydown', skip); addEventListener('pointerdown', skip)
    return () => { clearTimeout(t); removeEventListener('keydown', skip); removeEventListener('pointerdown', skip) }
  }, [n, ready])
  if (!ready) return <div className="boot mono">{boot.slice(0, n + 1).map(l => <div key={l}>{l}</div>)}<small>press anything to skip</small></div>
  return <main className="login">
    <form className="win active" autoComplete="off" onSubmit={e => { e.preventDefault(); if (pw.trim().toLowerCase() === 'ashdown') login(); else { setBad(true); setPw('') } }}>
      <div className="bar"><b>Welcome to lantern</b></div>
      <div className="lg"><h1>Theo Lindqvist</h1><p>Ashdown 3F</p>
        <label>Password <input autoFocus className="sunk mask" value={pw} autoComplete="off" autoCapitalize="off" onChange={e => setPw(e.target.value)} /></label>
        <p role="status">{bad ? 'No. Read the sticky note.' : '\u00a0'}</p>
        <div><button type="button" className="btn" onClick={login}>Just let me in</button> <button className="btn">Log in</button></div></div>
    </form>
    <aside className="sticky">your password is the building you live in. all lowercase. change it.<br />— P</aside>
  </main>
}
