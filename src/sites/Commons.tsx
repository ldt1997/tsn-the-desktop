import { COLLEGE, ERICA, OWNER, PARTNER, PROJECT, SITES, STUDENTS } from '../content/names'
import { useEffect, useState } from 'react'
import { creditLine } from '../content/fs'
import { answers, halls, people as everyone, status, type Person } from '../content/people'
import { members, stageOf, useStory } from '../story/store'
import { A } from './Page'

const U = SITES.thefb.url
const tower = String.raw`        |
       /_\
      / _ \
     /_(_)_\
     |  _  |
     | |_| |
  ___|  _  |___
 |_|_| | | |_|_|
 |_|_|_|_|_|_|_|`

function useMembers() {
  const s = useStory(), [, tick] = useState(0)
  useEffect(() => { if (!s.launched) return; const t = setInterval(() => tick(x => x + 1), 2500); return () => clearInterval(t) }, [s.launched])
  return members(stageOf(s), s.stageAt)
}
/** A form that goes nowhere: nothing is stored or sent. */
function ComeIn({ raw }: { raw?: boolean }) {
  const [msg, setMsg] = useState('')
  const st = useStory(stageOf)
  return <form autoComplete="off" onSubmit={e => { e.preventDefault(); e.currentTarget.reset(); setMsg(raw ? 'Fatal error: check_password() is a TODO' : st < 3 ? 'Test accounts only. You are not a test.' : "You're in. You were always going to be in.") }}>
    <label>{raw ? 'user: ' : `${COLLEGE.short} username`}<input name="who" autoComplete="off" /></label>{raw && ' '}
    <label>{raw ? 'pass: ' : 'Password'}<input name="word" className="mask" autoComplete="off" /></label>{raw && ' '}
    <button>{raw ? 'go' : 'Enter'}</button>{msg && <p role="status"><b>{msg}</b></p>}
  </form>
}
const Who = ({ p }: { p: Person }) => <A to={U + 'person/' + p.id}>{p.name}</A>

/** Asking for an open door: a card you slide under it, and an answer that comes back in its own time. */
function Ask({ p }: { p: Person }) {
  const asked = useStory(s => s.asked.includes(p.id)), ask = useStory(s => s.ask)
  const [card, setCard] = useState(false), [wait, setWait] = useState(false)
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(false), 4500); return () => clearTimeout(t) }, [wait])
  const [looks, setLooks] = useState(0)
  const first = p.name.split(' ')[0]
  if (p.id === ERICA.id) return asked
    ? <div role="status" className="ans">The card is under {first}'s door. No answer yet. <button onClick={() => setLooks(looks + 1)}>Reload</button> {looks > 0 && <small>{looks < 3 ? 'No answer yet.' : looks < 8 ? `No answer yet. You have looked ${looks} times.` : 'No answer yet. The server is fine.'}</small>}</div>
    : <div><button onClick={() => ask(p.id)}>Ask {first} to leave the door open</button></div>
  const a = answers[p.id]
  if (!a) return null
  if (asked) return <div role="status" className="ans">{wait ? `The card is under ${first}'s door. Footsteps.` : <><b>{a.open ? 'Open.' : 'Still shut.'}</b> “{a.text}”</>}</div>
  if (!card) return <div><button onClick={() => setCard(true)}>Ask {first} to leave the door open</button></div>
  return <form className="card" autoComplete="off" onSubmit={e => { e.preventDefault(); ask(p.id); setWait(true) }}>
    <p>To: {p.name}, {p.hall}<br />From: {OWNER.first}, who built the door</p>
    <label>Say why (nobody does)<input maxLength={80} autoFocus autoComplete="off" /></label>
    <button>Slide it under</button> <button type="button" onClick={() => setCard(false)}>Walk away</button></form>
}

function Profile({ p }: { p: Person }) {
  const launched = useStory(s => s.launched), expanded = useStory(s => s.expanded), asked = useStory(s => s.asked)
  const pair: string[] = [OWNER.id, PARTNER.id]   // these two stop leaving doors open for each other
  const own = !launched ? p.doors.filter(d => pair.includes(d)) : expanded && pair.includes(p.id) ? p.doors.filter(d => !pair.includes(d)) : p.doors
  const doors = p.id === OWNER.id ? [...own, ...asked.filter(x => answers[x]?.open)] : answers[p.id]?.open && asked.includes(p.id) ? [...own, OWNER.id] : own
  const [n, setN] = useState(0)
  return <><div className="bx"><h3>{p.name}</h3><div className="prof">
    <div className="face" aria-hidden style={{ background: `hsl(${p.id.length * 47 + p.id.charCodeAt(0) * 9} 22% 62%)` }}>{p.name.split(' ').map(x => x[0]).join('')}</div>
    <table><tbody>{[['Hall', p.hall], ['Class of', p.year], ['Studies', p.studies], ['Into', p.into], ['Looking for', p.looking], ['Relationship status', status[p.id]]].map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div>
    <div>“{p.says}”</div>
    <div><button onClick={() => setN(n + 1)}>Knock on {p.name.split(' ')[0]}'s door</button> <span role="status">{['', 'You knocked.', 'You knocked again. They heard.', 'Somewhere, a door stays closed.'][Math.min(n, 3)]}</span></div>{launched && <Ask p={p} />}</div>
    {launched && <div className="bx"><h3>Lately, on this door</h3><div>{own.length ? own.slice(0, 2).map((d, i) => <div key={d}><small>{(expanded ? ['4:50', '4:41'] : ['10:04', '10:03'])[i]}</small> left open for <Who p={everyone.find(x => x.id === d)!} /></div>) : <><small>{expanded ? '4:52' : '10:04'}</small> checked the lock</>}</div></div>}
    <div className="bx"><h3>Open doors ({doors.length})</h3><div>{doors.length ? doors.map((d, i) => <span key={d}>{i > 0 && ', '}<Who p={everyone.find(x => x.id === d)!} /></span>) : 'None. It is a choice.'}</div></div></>
}

function Main({ path, st }: { path: string; st: number }) {
  const people = everyone.filter(p => st > 3 ? true : st > 2 ? p.id !== ERICA.id : [OWNER.id, PARTNER.id].includes(p.id))
  const [a, b] = path.split('/')
  const empty = <div className="bx"><h3>TODO</h3><div>Nobody lives here yet. They have to want to.</div></div>
  if (a === 'about') return <div className="bx"><h3>About</h3><div>The people you already know, where you can find them. They write their own pages.<br />The software is by <A to={U + 'person/' + OWNER.id}>{OWNER.first}</A>. The first thousand dollars and the business end are by <A to={U + 'person/' + PARTNER.id}>{PARTNER.first}</A>.{st > 3 && <p>(This page has not been tidied yet.)</p>}</div></div>
  if (['people', 'halls', 'awake', 'person'].includes(a) && st < 2) return empty
  if (a === 'person') { const p = people.find(x => x.id === b); return p ? <Profile key={p.id} p={p} /> : <div className="bx"><h3>No such door</h3><div>Try the <A to={U + 'people'}>people</A> page.</div></div> }
  if (a === 'people') return <div className="bx"><h3>People, sorted</h3><div>{people.map(p => <div key={p.id}><Who p={p} /> — {p.hall}, {p.year}</div>)}{st === 2 && <div>test test — nowhere, 1900<br />asdf — please delete</div>}{st > 2 && <p>…and {st > 3 ? 'a million more, most of whom have never met' : 'more every time you reload'}.</p>}</div></div>
  if (a === 'halls') return <>{halls.map(h => <div className="bx" key={h}><h3>{h}</h3><div>{people.filter(p => p.hall === h).map((p, i) => <span key={p.id}>{i > 0 && ', '}<Who p={p} /></span>)}{!people.some(p => p.hall === h) && 'Nobody yet.'}</div></div>)}</>
  if (a === 'awake') return <div className="bx"><h3>Who's awake</h3><div>{people.filter(p => ![STUDENTS.anselm.id, ERICA.id].includes(p.id)).map(p => <div key={p.id}><Who p={p} />{p.id === PARTNER.id ? st > 3 ? ' — idle' : ' — reading the footer' : ''}</div>)}</div></div>
  return <><div className="bx"><h3>What is this</h3><div>{st > 3 ? 'The people you know, and the people they know, at more schools than fit on this page.' : `The people you know at ${COLLEGE.short}. You need a ${COLLEGE.short} address to come in. That is what makes it worth coming into.`}
    <ul><li>Find the person from your section whose name you missed</li><li>See who shares your timetable, and whether they are single</li><li>Knock on a door without leaving your chair</li></ul>You choose what your page says. Spelling is your responsibility.</div></div>
    {st > 2 && <div className="bx"><h3>Newest doors</h3><div>{[STUDENTS.imogen, STUDENTS.desmond, STUDENTS.tobias].map(x => x.id).map(id => people.find(p => p.id === id)!).map(p => <div key={p.id}><Who p={p} /> ({p.hall}) — looking for: {p.looking}</div>)}</div></div>}</>
}

export default function Commons({ path }: { path: string }) {
  const s = useStory(), st = stageOf(s), n = useMembers()
  if (st === 1) return <div className="pg raw"><h1>{PROJECT} (name later)</h1>
    <p><b>Warning</b>: lookup(): something is missing in <b>/home/{OWNER.id}/{PROJECT}/profile.php</b> on line <b>6</b></p>
    <ComeIn raw /><p><A to={U + 'people'}>people</A> | <A to={U + 'halls'}>halls</A> | TODO write the rest</p>{path && <p>/{path}: TODO</p>}<hr />if you can read this you are in my room. go read the note in index.php instead</div>
  return <div className="cm">
    <div className="hd">{st > 2 ? <pre aria-hidden>{tower}</pre> : <span className="noimg">[logo.gif]</span>}<h1>{st > 3 ? SITES.thefb.name.replace(/^the/, '') : SITES.thefb.name}</h1><span>{st > 3 ? 'everyone, eventually' : st > 2 ? `${COLLEGE.name}, after hours` : 'TODO tagline'}</span></div>
    <div className="nav"><A to={U}>front door</A><A to={U + 'people'}>people</A><A to={U + 'halls'}>halls</A><A to={U + 'awake'}>who's awake</A><A to={U + 'about'}>about</A></div>
    <div className="cols"><div className="side"><div className="bx"><h3>Come in</h3><div><ComeIn /></div></div>
      <div className="bx"><h3>Right now</h3><div><b>{n.toLocaleString('en')}</b> members<br /><b>{st > 2 ? Math.max(everyone.length - 2, Math.floor(n * .31)).toLocaleString('en') : 2}</b> awake<br /><b>{st > 3 ? 1 : 2}</b> administrator{st > 3 ? '' : 's'}</div></div></div>
      <div className="main"><Main path={path} st={st} /></div></div>
    <div className="foot">about · halls · rules, such as they are<br />{creditLine(s).map(l => <div key={l}>{l}</div>)}</div>
  </div>
}
