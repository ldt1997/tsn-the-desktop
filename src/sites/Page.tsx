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
  return <div className="pg hello"><h1>{SITES.start.name}</h1><p>Welcome to {APPS.browser}.</p>
  <ul><li><A to={SITES.journal.url + 'journal'}>{SITES.journal.host}/journal</A> — visited 4 times today</li><li><A to={home.url}>{home.host}</A> — visited 61 times today</li><li><A to={SITES.board.url}>{SITES.board.host}</A> — {st ? 'visited once' : 'never visited'}</li></ul></div>
}

/** The first site. There is nothing to vote on here, before or after. */
function Mash() {
  const st = useStory(stageOf)
  if (st) return <div className="pg raw"><h1>{MASH}</h1><p>This page has been taken down. It was up for one night.</p><p>It was not supposed to go to that many people. I sent it to two.</p><hr /><i>{SITES.mash.host}, port 80</i></div>
  return <div className="pg raw"><h1>{MASH}</h1><p>Left or right?</p><p><b>Warning</b>: two_at_random(): 0 photos in <b>/home/{OWNER.id}/{MASH}/index.php</b> on line <b>5</b></p><p>TODO photos</p><hr /><i>{SITES.mash.host}, port 80. if you can read this you are in my room</i></div>
}
function Board() {
  const st = useStory(stageOf)
  return <div className="pg raw"><h1>Administrative Board</h1><p>{COLLEGE.name}</p>{st
    ? <><p>November 19, 2003</p><p>Dear Mr. {OWNER.last}:</p>
      <p>I write to inform you of the decision of the Administrative Board in your case. The Board found that on the night of October 28 you obtained photographs of students from the House facebooks without authorization and posted them on a website. The Board considers this a breach of security, a violation of copyright, and a violation of individual privacy.</p>
      <p>The Board has voted to place you on academic probation for a period of six months. Any further violation during this time may result in a requirement to withdraw from the College.</p>
      <p>The Board has also considered your statement that you deserve some recognition for identifying weaknesses in the network. It did not find this relevant to the charges.</p>
      <p>Please arrange to see me before the end of the term.</p><p>Sincerely,</p><p>{DEAN.full}<br />Dean</p></>
    : <><p>The Administrative Board meets weekly during term.</p><p>Students with questions about Board procedure should contact the office of the Dean.</p></>}<hr /><i>{SITES.board.host}, port 80</i></div>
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
  return <div className="pg lost"><h1>{APPS.browser} cannot find the server</h1><p><b>{host}</b>{path && '/' + path} could not be found. Please check the address and try again.</p><p><A to={SITES.start.url}>Back to the start page</A></p></div>
}
