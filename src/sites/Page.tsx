import { APPS, COLLEGE, DEAN, MASH, OWNER, SITES } from '../content/names'
import { createContext, useContext, type ReactNode } from 'react'
import { stageOf, useStory } from '../story/store'
import Commons from './Commons'
import { journalPage } from './Journal'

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
  const journal = host === SITES.journal.host && journalPage(path)
  if (journal) return journal
  if (host === SITES.board.host) return <Board />
  if (host === SITES.mash.host) return <Mash />
  if (host === SITES.thefb.host && st > 0) return <Commons path={path} />
  return <div className="pg lost"><h1>{APPS.browser} couldn't find that</h1><p><b>{host}</b>{path && '/' + path} is not answering. Either it doesn't exist, or it doesn't exist yet. It's {st ? 2004 : 2003}. Give it time.</p><p><A to={SITES.start.url}>Back to the start page</A></p></div>
}
