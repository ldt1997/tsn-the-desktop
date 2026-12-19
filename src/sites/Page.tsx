import { APPS, OWNER, SITES } from '../content/names'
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
const Start = () => <div className="pg hello"><h1>{SITES.start.name}</h1><p>Good evening, {OWNER.id}. You are connected at 10 megabits, which is more than you need.</p>
  <ul><li><A to={SITES.journal.url + 'journal'}>{SITES.journal.host}/journal</A> — visited 4 times today</li><li><A to={SITES.thefb.url}>{SITES.thefb.host}</A> — visited 61 times today</li><li><A to={SITES.registrar.url}>{SITES.registrar.host}</A> — did not answer 23 times today</li></ul></div>

/** The owner's posts and the visitor's own entries, oldest first. */
export function timeline(st: number, done: boolean, entries: Entry[]): (Post | Entry)[] {
  const out: (Post | Entry)[] = []
  for (let i = 0; i <= st; i++) out.push(...posts.filter(p => p.stage === i && !p.ending), ...entries.filter(x => x.stage === i))
  if (done) out.push(...posts.filter(p => p.ending), ...entries.filter(x => x.stage === 4))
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
  return <div className="pg journal"><h1>{SITES.journal.name}</h1><p className="sub">corrections welcome. they will be corrected. <A to={J + 'write'}>write something</A></p>
    {timeline(st, done, entries).reverse().map((p, i, all) => <article key={all.length - i}><h2>{p.title}</h2><small>{p.day} {p.time}</small>{typeof p.body === 'string' ? <p className="own">{p.body}</p> : p.body.map(b => <p key={b}>{b}</p>)}{'link' in p && p.link && <p><A to={p.link.url}>{p.link.text}</A></p>}</article>)}</div>
}
const Registrar = () => <div className="pg raw"><h1>503 Service Temporarily Unavailable</h1><p>The Office of the Registrar is experiencing a high volume of students.</p><p>Please remain patient. Do not press Reload. We can see you pressing Reload.</p><hr /><i>{SITES.registrar.host}, port 80</i></div>

export function Page({ url }: { url: string }) {
  const [, , host, ...rest] = url.split('/')
  const path = rest.join('/').replace(/\/$/, '')
  if (host === SITES.start.host) return <Start />
  if (host === SITES.journal.host && (path === '' || path === 'journal')) return <Journal />
  if (host === SITES.journal.host && path === 'write') return <Write />
  if (host === SITES.journal.host && path === 'sent') return <Sent />
  if (host === SITES.registrar.host) return <Registrar />
  if (host === SITES.thefb.host) return <Commons path={path} />
  return <div className="pg lost"><h1>{APPS.browser} couldn't find that</h1><p><b>{host}</b>{path && '/' + path} is not answering. Either it doesn't exist, or it doesn't exist yet. It's 2003. Give it time.</p><p><A to={SITES.start.url}>Back to the start page</A></p></div>
}
