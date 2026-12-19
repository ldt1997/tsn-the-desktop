import { COLLEGE, HALLS, OWNER, PARTNER, PROJECT, SITES, STUDENTS } from '../content/names'
import { useEffect, useState } from 'react'
import { creditLine } from '../content/fs'
import { answers, halls, people, type Person } from '../content/people'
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
  return members(s.launched, s.stageAt)
}
/** A form that goes nowhere: nothing is stored or sent. */
function ComeIn({ raw }: { raw?: boolean }) {
  const [msg, setMsg] = useState('')
  const st = useStory(stageOf)
  return <form autoComplete="off" onSubmit={e => { e.preventDefault(); e.currentTarget.reset(); setMsg(raw ? 'Fatal error: check_password() is a TODO' : st < 2 ? 'Nobody lives here yet.' : st < 3 ? 'Test accounts only. You are not a test.' : "You're in. You were always going to be in.") }}>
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
  const a = answers[p.id], first = p.name.split(' ')[0]
  if (!a) return null
  if (asked) return <div role="status" className="ans">{wait ? `The card is under ${first}'s door. Footsteps.` : <><b>{a.open ? 'Open.' : 'Still shut.'}</b> “{a.text}”</>}</div>
  if (!card) return <div><button onClick={() => setCard(true)}>Ask {first} to leave the door open</button></div>
  return <form className="card" autoComplete="off" onSubmit={e => { e.preventDefault(); ask(p.id); setWait(true) }}>
    <p>To: {p.name}, {p.hall}<br />From: {OWNER.first}, who built the door</p>
    <label>Say why (nobody does)<input maxLength={80} autoFocus autoComplete="off" /></label>
    <button>Slide it under</button> <button type="button" onClick={() => setCard(false)}>Walk away</button></form>
}

function Profile({ p }: { p: Person }) {
  const launched = useStory(s => s.launched), asked = useStory(s => s.asked)
  const doors = p.id === OWNER.id ? [...p.doors, ...asked.filter(x => answers[x]?.open)] : answers[p.id]?.open && asked.includes(p.id) ? [...p.doors, OWNER.id] : p.doors
  const [n, setN] = useState(0)
  return <><div className="bx"><h3>{p.name}</h3><div className="prof">
    <div className="face" aria-hidden style={{ background: `hsl(${p.id.length * 47 + p.id.charCodeAt(0) * 9} 22% 62%)` }}>{p.name.split(' ').map(x => x[0]).join('')}</div>
    <table><tbody>{[['Hall', p.hall], ['Class of', p.year], ['Studies', p.studies], ['Into', p.into], ['Looking for', p.looking]].map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div>
    <div>“{p.says}”</div>
    <div><button onClick={() => setN(n + 1)}>Knock on {p.name.split(' ')[0]}'s door</button> <span role="status">{['', 'You knocked.', 'You knocked again. They heard.', 'Somewhere, a door stays closed.'][Math.min(n, 3)]}</span></div>{launched && <Ask p={p} />}</div>
    {launched && <div className="bx"><h3>Lately, on this door</h3><div>{p.doors.length ? p.doors.slice(0, 2).map((d, i) => <div key={d}><small>{['4:58', '4:56'][i]}</small> left open for <Who p={people.find(x => x.id === d)!} /></div>) : <><small>4:57</small> checked the lock</>}</div></div>}
    <div className="bx"><h3>Open doors ({doors.length})</h3><div>{doors.length ? doors.map((d, i) => <span key={d}>{i > 0 && ', '}<Who p={people.find(x => x.id === d)!} /></span>) : 'None. It is a choice.'}</div></div></>
}

function Main({ path, st }: { path: string; st: number }) {
  const [a, b] = path.split('/')
  const empty = <div className="bx"><h3>TODO</h3><div>Nobody lives here yet. The lists are still in the halls.</div></div>
  if (a === 'about') return <div className="bx"><h3>About</h3><div>A directory, except the people in it get a say.<br />The software is by <A to={U + 'person/' + OWNER.id}>{OWNER.first}</A>. The server, the name, and the sentence above are by <A to={U + 'person/' + PARTNER.id}>{PARTNER.first}</A>.{st === 3 && <p>(This page has not been tidied yet.)</p>}</div></div>
  if (['people', 'halls', 'awake', 'person'].includes(a) && st < 2) return empty
  if (a === 'person') { const p = people.find(x => x.id === b); return p ? <Profile key={p.id} p={p} /> : <div className="bx"><h3>No such door</h3><div>Try the <A to={U + 'people'}>people</A> page.</div></div> }
  if (a === 'people') return <div className="bx"><h3>People, sorted</h3><div>{people.map(p => <div key={p.id}><Who p={p} /> — {p.hall}, {p.year}</div>)}{st === 2 && <div>test test — nowhere, 1900<br />asdf — please delete</div>}<p>…and several hundred who have not written anything yet.</p></div></div>
  if (a === 'halls') return <>{halls.map(h => <div className="bx" key={h}><h3>{h}</h3><div>{people.filter(p => p.hall === h).map((p, i) => <span key={p.id}>{i > 0 && ', '}<Who p={p} /></span>)}</div></div>)}</>
  if (a === 'awake') return <div className="bx"><h3>Who's awake</h3><div>{people.filter(p => p.id !== STUDENTS.anselm.id).map(p => <div key={p.id}><Who p={p} />{p.id === PARTNER.id ? ' — here the whole time' : ''}</div>)}</div></div>
  return <><div className="bx"><h3>What is this</h3><div>Every hall at {COLLEGE.short} keeps a list of the people in it. None of the lists talk to each other. {st < 2 ? 'TODO: make them.' : 'Now they do.'}
    <ul><li>Find the person from your section whose name you missed</li><li>See who shares your timetable</li><li>Knock on a door without leaving your chair</li></ul>You choose what your page says. Spelling is your responsibility.</div></div>
    {st > 1 && <div className="bx"><h3>Newest doors</h3><div>{[STUDENTS.imogen, STUDENTS.desmond, STUDENTS.tobias].map(x => x.id).map(id => people.find(p => p.id === id)!).map(p => <div key={p.id}><Who p={p} /> ({p.hall}) — looking for: {p.looking}</div>)}</div></div>}</>
}

export default function Commons({ path }: { path: string }) {
  const s = useStory(), st = stageOf(s), n = useMembers()
  if (st === 0) return <div className="pg raw"><h1>{PROJECT} (name later)</h1>
    <p><b>Warning</b>: photo_path(): no such hall "{HALLS.quill.toLowerCase()}" in <b>/home/{OWNER.id}/{PROJECT}/profile.php</b> on line <b>18</b></p>
    <ComeIn raw /><p><A to={U + 'people'}>people</A> | <A to={U + 'halls'}>halls</A> | TODO write the rest</p>{path && <p>/{path}: TODO</p>}<hr />if you can read this you are in my room. go read index.php instead</div>
  return <div className="cm">
    <div className="hd">{st > 1 ? <pre aria-hidden>{tower}</pre> : <span className="noimg">[logo.gif]</span>}<h1>{SITES.thefb.name}</h1><span>{st > 1 ? `${COLLEGE.name}, after hours` : 'TODO tagline'}</span></div>
    <div className="nav"><A to={U}>front door</A><A to={U + 'people'}>people</A><A to={U + 'halls'}>halls</A><A to={U + 'awake'}>who's awake</A><A to={U + 'about'}>about</A></div>
    <div className="cols"><div className="side"><div className="bx"><h3>Come in</h3><div><ComeIn /></div></div>
      <div className="bx"><h3>Right now</h3><div><b>{n.toLocaleString('en')}</b> members<br /><b>{st === 3 ? Math.floor(n * .31) : 2}</b> awake<br /><b>{st === 3 ? 1 : 2}</b> administrator{st === 3 ? '' : 's'}</div></div></div>
      <div className="main"><Main path={path} st={st} /></div></div>
    <div className="foot">about · halls · rules, such as they are<br />{creditLine(s).map(l => <div key={l}>{l}</div>)}</div>
  </div>
}
