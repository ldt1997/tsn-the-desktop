import { OS, PARTNER } from '../content/names'
import { useEffect, useState } from 'react'
import { TRASH, list } from '../content/fs'
import { apps, appOf } from '../apps/registry'
import { nightTime } from '../story/clock'
import { isAfter, stageOf } from '../story/stage'
import { leadOf, nextStep } from '../story/steps'
import { useStory } from '../story/store'
import { Guard } from './Guard'
import { Icon } from './icons'
import { Note } from './Note'
import { Wallpaper } from './Wallpaper'
import { Window } from './Window'
import { activeOf, useWM, type AppId } from './windows'

export function useClock() {
  const s = useStory(), [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 5000); return () => clearInterval(t) }, [])
  const d = nightTime(stageOf(s), s.stageAt)
  return { time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), day: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '') }
}
/** Says when the story has moved, without getting in the way. */
function DateCard() {
  const stage = useStory(stageOf), [shown, setShown] = useState(stage), [on, setOn] = useState(false)
  useEffect(() => {
    if (stage === shown) return
    setShown(stage); setOn(isAfter(stage, shown))
  }, [stage, shown])
  useEffect(() => { if (!on) return; const t = setTimeout(() => setOn(false), 4500); return () => clearTimeout(t) }, [on, shown])
  return <div className="datecard" role="status">{on && <span>{nightTime(stage, 0).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>}</div>
}
function startOver() {
  if (!confirm('Start over from October? Your progress will be cleared.')) return
  useWM.getState().reset(); useStory.getState().reset()
}

export function Desktop() {
  const s = useStory(), wm = useWM(), clock = useClock()
  const [menu, setMenu] = useState(false), [front, setFront] = useState(false)
  const step = nextStep(s), side = `${step.id} ${leadOf(step, s.revealed)?.label}`, [read, setRead] = useState(side)
  const turned = side !== read && !s.noteAway && !front && wm.wins.some(w => !w.min)   // it changed, and a window may be covering it
  const noteButton = () => { setRead(side); if (s.noteAway) { s.toggle('noteAway'); setFront(true) } else if (front || !wm.wins.some(w => !w.min)) { s.toggle('noteAway'); setFront(false) } else setFront(true) }
  const active = activeOf(wm.wins)
  useEffect(() => { if (active === 'chat' && s.unread) s.markRead() }, [active, s])
  useEffect(() => {
    if (!menu) return
    const off = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest('.start, .startbtn')) setMenu(false) }
    addEventListener('pointerdown', off); addEventListener('keydown', off)
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', off) }
  }, [menu])
  const open = (id: AppId) => { setMenu(false); wm.open(id) }
  const chatOpen = wm.wins.some(w => w.id === 'chat')
  return <div className="desk">
    <Wallpaper />
    <nav className="icons" aria-label="Desktop">{apps.filter(a => a.desk).map(a => <button key={a.id} onClick={() => open(a.id)}><Icon name={a.id} /><span>{a.label}{a.id === 'trash' && ` (${list(TRASH, s).length})`}</span></button>)}</nav>
    {!s.noteAway && <Note front={front} onUse={() => { setRead(side); setFront(false) }} onClose={() => { setFront(false); s.toggle('noteAway') }} />}
    <main>{wm.wins.map(w => <Window key={w.id} win={w} active={w.id === active} />)}</main>
    <DateCard />
    {menu && <div className="start win"><div className="side">{OS.name}</div><div>
      {apps.map(a => <button key={a.id} onClick={() => open(a.id)}>{a.label}</button>)}<hr />
      <button aria-pressed={s.large} onClick={() => s.toggle('large')}>{s.large ? '✓ ' : ''}Larger text</button>
      <button aria-pressed={s.crt} onClick={() => s.toggle('crt')}>{s.crt ? '✓ ' : ''}Old monitor</button><hr />
      <button onClick={startOver}>Start over from October…</button>
      <button onClick={() => { wm.closeAll(); s.logout() }}>Log out</button></div></div>}
    <footer className="panel">
      <button className="btn startbtn" aria-expanded={menu} onClick={() => setMenu(!menu)}>✦ {OS.name}</button>
      <button className={`btn ${s.noteAway ? '' : 'on'} ${turned ? 'flash' : ''}`} aria-pressed={!s.noteAway} onClick={noteButton}>Note</button>
      {wm.wins.map(w => <button key={w.id} className={`btn task ${w.id === active ? 'on' : ''} ${w.id === 'chat' && s.unread ? 'flash' : ''}`} onClick={() => w.id === active ? wm.minimize(w.id) : wm.focus(w.id)}>{appOf(w.id).title}{w.id === 'chat' && s.unread ? ` (${s.unread})` : ''}</button>)}
      {!chatOpen && s.unread > 0 && <button className="btn task flash" onClick={() => open('chat')}>{PARTNER.id} ({s.unread})</button>}
      <time className="sunk">{clock.time}<br />{clock.day}</time>
    </footer>
  </div>
}

export function Handheld() {
  const s = useStory(), wm = useWM(), clock = useClock(), active = activeOf(wm.wins)
  useEffect(() => { if (active === 'chat' && s.unread) s.markRead() }, [active, s])
  return <div className="hand">
    <header><span>{active ? appOf(active).label : OS.pocket}</span><span>{clock.time}</span></header>
    <main>{wm.wins.map(w => { const { View, title } = appOf(w.id); return <section key={w.id} className="body" aria-label={title} hidden={w.id !== active}><Guard><View /></Guard></section> })}
      {!active && <div className="home"><Note /><nav aria-label="Apps">{apps.map(a => <button key={a.id} onClick={() => wm.open(a.id)}><Icon name={a.id} />{a.label}</button>)}<button onClick={startOver}><Icon name="restart" />Start over</button></nav></div>}</main>
    {s.unread > 0 && active !== 'chat' && <button className="toast" onClick={() => wm.open('chat')}><b>{PARTNER.id} ({s.unread})</b> {s.chat[s.chat.length - 1]?.text}</button>}
    <DateCard />
    <footer><button aria-label="Home" onClick={wm.home} /></footer>
  </div>
}
