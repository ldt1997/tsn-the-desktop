import { COLLEGE, ERICA, OWNER, PARTNER, PROJECT, SITES, STUDENTS } from '../content/names'
import { useEffect, useState } from 'react'
import { creditLine, siteName } from '../content/fs'
import { answers, houses, people as everyone, status, type Person } from '../content/people'
import { members } from '../story/clock'
import { reached, stageOf, type Flags, type Stage } from '../story/stage'
import { useStory } from '../story/store'
import { EricaPage, EricaSide, ericaApps } from './Erica'
import { A } from './link'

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
  const open = useStory(s => reached(s, 'launched'))
  return <form autoComplete="off" onSubmit={e => { e.preventDefault(); e.currentTarget.reset(); setMsg(raw ? 'Fatal error: Call to undefined function: check_password()' : open ? 'That username and password do not match.' : 'Registration is not open yet.') }}>
    <label>{raw ? 'user: ' : `${COLLEGE.short} username`}<input name="who" autoComplete="off" /></label>{raw && ' '}
    <label>{raw ? 'pass: ' : 'Password'}<input name="word" className="mask" autoComplete="off" /></label>{raw && ' '}
    <button>{raw ? 'go' : 'Log in'}</button>{msg && <p role="status"><b>{msg}</b></p>}
  </form>
}
const Who = ({ p }: { p: Person }) => <A to={U + 'person/' + p.id}>{p.name}</A>

/** A friend request. Most people just click yes or no. */
function AddFriend({ p }: { p: Person }) {
  const asked = useStory(s => s.asked.includes(p.id)), ask = useStory(s => s.ask)
  const [wait, setWait] = useState(false)
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(false), 4500); return () => clearTimeout(t) }, [wait])
  const first = p.name.split(' ')[0], a = answers[p.id]
  if (!a) return null
  if (!asked) return <div><button onClick={() => { ask(p.id); setWait(true) }}>Add {first} as a friend</button></div>
  return <div role="status" className="ans">{wait ? `Friend request sent. Waiting for ${first} to confirm.` : <>{a.yes ? `${first} is now your friend.` : `${first} has not confirmed you as a friend.`}{a.text && <> “{a.text}”</>}</>}</div>
}

function Profile({ p }: { p: Person }) {
  const launched = useStory(s => s.launched), tidied = useStory(s => s.tidied), asked = useStory(s => s.asked)
  const pair: string[] = [OWNER.id, PARTNER.id]   // these two drop each other at the end
  const own = !launched ? p.friends.filter(d => pair.includes(d)) : tidied && pair.includes(p.id) ? p.friends.filter(d => !pair.includes(d)) : p.friends
  const friends = p.id === OWNER.id ? [...own, ...asked.filter(x => answers[x]?.yes)] : answers[p.id]?.yes && asked.includes(p.id) ? [...own, OWNER.id] : own
  const [knocked, setKnocked] = useState(false)
  const first = p.name.split(' ')[0]
  const rows = [['House', p.house], ['Class of', p.year], ['Concentration', p.studies], ['Interests', p.into], ['Looking for', p.looking], ['Relationship status', status[p.id]], ['Member since', launched && 'Feb 4, 2004']].filter(([, v]) => v)
  return <><div className="bx"><h3>{p.name}</h3><div className="prof">
    <div className="face" aria-hidden style={{ background: `hsl(${p.id.length * 47 + p.id.charCodeAt(0) * 9} 22% 62%)` }}>{p.name.split(' ').map(x => x[0]).join('')}</div>
    <table><tbody>{rows.map(([k, v]) => <tr key={String(k)}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div>
    {p.says && <div>“{p.says}”</div>}
    <div><button onClick={() => setKnocked(true)}>Knock</button> <span role="status">{knocked && `You have knocked on ${first}.`}</span></div>
    {launched && <AddFriend p={p} />}
    {tidied && p.id === OWNER.id && !friends.length && <div><button disabled>Add {first} as a friend</button></div>}</div>
    <div className="bx"><h3>Friends ({friends.length})</h3><div>{friends.length ? friends.map((d, i) => <span key={d}>{i > 0 && ', '}<Who p={everyone.find(x => x.id === d)!} /></span>) : 'No friends listed.'}</div></div></>
}

function Main({ path, f, n }: { path: string; f: Flags; n: number }) {
  const at = (s: Stage) => reached(f, s)
  const people = everyone.filter(p => at('tidied') ? true : at('launched') ? p.id !== ERICA.id : [OWNER.id, PARTNER.id].includes(p.id))
  const [a, b] = path.split('/')
  const empty = <div className="bx"><h3>TODO</h3><div>Nothing here yet.</div></div>
  if (a === 'about') return <div className="bx"><h3>About</h3><div>{`An online directory for people at ${at('expanded') ? 'your school' : COLLEGE.short}. You write your own page.`}<br /><br />
    <A to={U + 'person/' + OWNER.id}>{OWNER.full}</A>: code, everything else<br /><A to={U + 'person/' + PARTNER.id}>{PARTNER.full}</A>: business stuff</div></div>
  if (['people', 'houses', 'online', 'person'].includes(a) && !at('sourceRead')) return empty
  if (at('tidied') && ericaApps.some(x => x.toLowerCase() === a)) return <div className="bx"><h3>{ericaApps.find(x => x.toLowerCase() === a)}</h3><div>Nothing here yet.</div></div>
  if (a === 'person' && b === ERICA.id && at('tidied')) return <EricaPage />
  if (a === 'person') { const p = people.find(x => x.id === b); return p ? <Profile key={p.id} p={p} /> : <div className="bx"><h3>User not found</h3><div>{b === ERICA.id && !at('expanded') && `You need a ${COLLEGE.short} address to be listed here. `}Try the <A to={U + 'people'}>people</A> page.</div></div> }
  if (a === 'people') return <div className="bx"><h3>People</h3><div>{people.map(p => <div key={p.id}><Who p={p} /> — {p.house}, {p.year}</div>)}{stageOf(f) === 'sourceRead' && <div>test test — nowhere, 1900<br />asdf — please delete</div>}{at('launched') && <p>Displaying {people.length} of {n.toLocaleString('en')}.</p>}</div></div>
  if (a === 'houses') return <>{houses.map(h => <div className="bx" key={h}><h3>{h}</h3><div>{people.filter(p => p.house === h).map((p, i) => <span key={p.id}>{i > 0 && ', '}<Who p={p} /></span>)}{!people.some(p => p.house === h) && 'Nobody yet.'}</div></div>)}</>
  if (a === 'online') return <div className="bx"><h3>Online now</h3><div>{people.filter(p => ![STUDENTS.anselm.id, ERICA.id].includes(p.id)).map(p => <div key={p.id}><Who p={p} /></div>)}</div></div>
  return <><div className="bx"><h3>Welcome</h3><div>{at('expanded') ? 'An online directory that connects people at their schools.' : `An online directory for people at ${COLLEGE.short}. You need a ${COLLEGE.short} address to register.`} You can:
    <ul><li>Look up people at your school</li><li>Find the person from your section whose name you missed</li><li>See who your friends' friends are</li></ul></div></div>
    {at('launched') && <div className="bx"><h3>Newest members</h3><div>{[STUDENTS.imogen, STUDENTS.desmond, STUDENTS.tobias].map(x => x.id).map(id => people.find(p => p.id === id)!).map(p => <div key={p.id}><Who p={p} /> ({p.house})</div>)}</div></div>}</>
}

export default function Commons({ path }: { path: string }) {
  const s = useStory(), at = (x: Stage) => reached(s, x), n = useMembers(), hers = at('tidied') && path === 'person/' + ERICA.id
  if (stageOf(s) === 'imported') return <div className="pg raw"><h1>{PROJECT} (name later)</h1>
    <p><b>Warning</b>: lookup(): empty result in <b>/home/{OWNER.id}/{PROJECT}/profile.php</b> on line <b>6</b></p>
    <ComeIn raw /><p><A to={U + 'people'}>people</A> | <A to={U + 'houses'}>houses</A> | TODO write the rest</p>{path && <p>/{path}: TODO</p>}<hr />if you can read this you are in my room</div>
  return <div className="cm">
    <div className="hd">{at('launched') ? <pre aria-hidden>{tower}</pre> : <span className="noimg">[logo.gif]</span>}<h1>{siteName(s)}</h1><span>{at('later') ? 'every continent' : at('expanded') ? '160 schools' : at('launched') ? COLLEGE.name : 'TODO tagline'}</span></div>
    <div className="nav"><A to={U}>home</A><A to={U + 'people'}>people</A><A to={U + 'houses'}>houses</A><A to={U + 'online'}>online now</A><A to={U + 'about'}>about</A></div>
    <div className="cols">{hers ? <EricaSide /> : <div className="side"><div className="bx"><h3>Log in</h3><div><ComeIn /></div></div>
      <div className="bx"><h3>Right now</h3><div><b>{n.toLocaleString('en')}</b> members<br /><b>{at('launched') ? Math.max(everyone.length - 2, Math.floor(n * .31)).toLocaleString('en') : 2}</b> online<br /><b>{at('tidied') ? 1 : 2}</b> administrator{at('tidied') ? '' : 's'}</div></div></div>}
      <div className="main"><Main path={path} f={s} n={n} /></div></div>
    <div className="foot">about · contact · terms · privacy<br />{creditLine(s).map(l => <div key={l}>{l}</div>)}</div>
  </div>
}
