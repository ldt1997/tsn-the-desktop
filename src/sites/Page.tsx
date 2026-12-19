import { APPS, COLLEGE, DEAN, MASH, OWNER, SITES } from '../content/names'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { posts, type Post } from '../content/blog'
import { stageOf, useStory, type Entry } from '../story/store'
import Commons from './Commons'

export const Nav = createContext<(u: string) => void>(() => {})
export function A({ to, children }: { to: string; children: ReactNode }) {
  const go = useContext(Nav)
  return <a href="#" title={to} onClick={e => { e.preventDefault(); go(to) }}>{children}</a>
}
export function normalize(u: string) {
  const x = u.trim().replace(/^(?!https?:\/\/)/i, 'http://')
  return /^https?:\/\/[^/]+$/i.test(x) ? x + '/' : x
}
function Start() {
  const st = useStory(stageOf), home = st ? SITES.thefb : SITES.mash
  return <div className="pg hello"><h1>{SITES.start.name}</h1><p>Good evening, {OWNER.id}. You are connected at 10 megabits, which is more than you need.</p>
  <ul><li><A to={SITES.journal.url + 'journal'}>{SITES.journal.host}/journal</A> — visited 4 times today</li><li><A to={home.url}>{home.host}</A> — visited 61 times today</li><li><A to={SITES.board.url}>{SITES.board.host}</A> — {st ? 'visited once. was asked to' : 'never visited'}</li></ul></div>
}

/** The owner's posts and the visitor's own entries, oldest first. */
export function timeline(st: number, done: boolean, entries: Entry[]): (Post | Entry)[] {
  const out: (Post | Entry)[] = []
  for (let i = 0; i <= st; i++) out.push(...posts.filter(p => p.stage === i && !p.ending), ...entries.filter(x => x.stage === i))
  if (done) out.push(...posts.filter(p => p.ending), ...entries.filter(x => x.stage === 5))
  return out
}
const J = SITES.journal.url
function Write() {
  const go = useContext(Nav), write = useStory(s => s.write)
  const [title, setTitle] = useState(''), [body, setBody] = useState('')
  const left = 600 - body.length
  return <form className="pg journal write" autoComplete="off" onSubmit={e => { e.preventDefault(); if (body.trim()) { write(title, body); go(J + 'sent') } }}>
    <p className="sub">new entry. nobody is making you.</p>
    <input aria-label="Title" placeholder="what it's about" maxLength={60} value={title} onChange={e => setTitle(e.target.value)} />
    <textarea aria-label="Entry" placeholder="what it's actually about" rows={9} maxLength={600} value={body} onChange={e => setBody(e.target.value)} />
    <div className="row"><button disabled={!body.trim()}>Say it</button><button type="button" onClick={() => go(J + 'journal')}>Think better of it</button><small>{left > 80 ? `${left} characters of rope` : `${left}. wrap it up`}</small></div>
  </form>
}
function Sent() {
  const last = useStory(s => s.entries[s.entries.length - 1])
  return <div className="pg journal sent"><small>{last ? `${last.day} ${last.time}` : 'not yet'}</small><h1>{last ? 'Well. You said it.' : 'You have not said anything.'}</h1>
    <p>{last ? 'There is no button for taking it back. I looked. I also wrote this software, so that one is on me.' : 'This may be the wiser choice.'}</p>
    <p><A to={J + 'journal'}>See how it looks from outside</A> &nbsp;/&nbsp; <A to={J + 'write'}>{last ? 'Keep going, apparently' : 'Start'}</A></p></div>
}
function Journal() {
  const st = useStory(stageOf), done = useStory(s => !!s.credit), entries = useStory(s => s.entries)
  return <div className="pg journal"><h1><i>Zuckonit</i></h1><p className="sub">corrections welcome. they will be corrected. <A to={J + 'write'}>write something</A></p>
    {timeline(st, done, entries).reverse().map((p, i, all) => <article key={all.length - i}><h2>{p.title}</h2><small>{p.day} {p.time}</small>{typeof p.body === 'string' ? <p className="own">{p.body}</p> : p.body.map(b => <p key={b}>{b}</p>)}{'link' in p && p.link && <p><A to={p.link.url}>{p.link.text}</A></p>}</article>)}</div>
}
/** The first site. There is nothing to vote on here, before or after. */
function Mash() {
  const st = useStory(stageOf)
  if (st) return <div className="pg raw"><h1>{MASH}</h1><p>This page has been taken down. It was up for one night.</p><p>I did not think it would go this far this fast. I should have thought about the people in it first. Somebody told me to.</p><hr /><i>{SITES.mash.host}, port 80</i></div>
  return <div className="pg raw"><h1>{MASH}</h1><p>Left or right?</p><p><b>Warning</b>: two_at_random(): 0 photos in <b>/home/{OWNER.id}/{MASH}/index.php</b> on line <b>5</b></p><p>TODO run import.pl. then decide if this is a good idea</p><hr /><i>{SITES.mash.host}, port 80. if you can read this you are in my room</i></div>
}
function Board() {
  const st = useStory(stageOf)
  return <div className="pg raw"><h1>Administrative Board</h1><p>{COLLEGE.name}</p>{st
    ? <><p>November 19, 2003<br />To: {OWNER.full}</p><p>The Board has considered the matter of the website. It finds a breach of security, a breach of copyright, and a breach of the privacy of individuals, all between dinner and breakfast.</p><p>The Board notes your suggestion that it owes you some recognition. It is pleased to provide it. You are placed on academic probation for six months.</p><p>The Board also notes that you found the weaknesses in our network in a single evening. So, now, have we.</p><p>{DEAN.full}<br />Dean</p></>
    : <><p>There are no matters before the Board this evening.</p><p>Students who believe they may shortly become a matter are encouraged to go to bed.</p></>}<hr /><i>{SITES.board.host}, port 80</i></div>
}

export function Page({ url }: { url: string }) {
  const st = useStory(stageOf)
  const [, , host, ...rest] = url.split('/')
  const path = rest.join('/').replace(/\/$/, '')
  if (host === SITES.start.host) return <Start />
  if (host === SITES.journal.host && (path === '' || path === 'journal')) return <Journal />
  if (host === SITES.journal.host && path === 'write') return <Write />
  if (host === SITES.journal.host && path === 'sent') return <Sent />
  if (host === SITES.board.host) return <Board />
  if (host === SITES.mash.host) return <Mash />
  if (host === SITES.thefb.host && st > 0) return <Commons path={path} />
  return <div className="pg lost"><h1>{APPS.browser} couldn't find that</h1><p><b>{host}</b>{path && '/' + path} is not answering. Either it doesn't exist, or it doesn't exist yet. It's {st ? 2004 : 2003}. Give it time.</p><p><A to={SITES.start.url}>Back to the start page</A></p></div>
}
