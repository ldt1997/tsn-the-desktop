import { useContext, useEffect, useState } from 'react'
import { ERICA, SITES } from '../content/names'
import { LONG, STAY, useStory } from '../story/store'
import { activeOf, useWM } from '../system/windows'
import photo from '../assets/erica.png'
import { A, Nav } from './link'

/** The last page of the film, laid out as the film shows it: a later design than the rest of this site, on purpose. */
const U = SITES.thefb.url, HERS = U + 'person/' + ERICA.id
const facts = [['Networks', 'New York City, Boston University'], ['Sex', 'Female'], ['Birthday', 'August 8'], ['Hometown', 'Albany, NY'], ['Political Views', 'Liberal']]
/** The desktop clock reads 5:21 in the morning, so the film's "today" is yesterday here. */
const feed: [string, [string, string][]][] = [
  ['Yesterday', [['Jodi Arlington', '5:40 pm'], ['Anna Kingston', '3:12 pm']]],
  ['November 29', [['Susie Smith', '9:59 pm'], ['Albert Smith', '9:08 pm']]],
]
/** After this many looks she has one more friend. Nothing points it out. */
export const friendsOf = (looks: number) => looks < LONG / 2 ? 570 : 571
export const ericaApps = ['Photos', 'Groups', 'Events']

export function EricaSide() {
  const go = useContext(Nav)
  return <div className="side eside">
    <form autoComplete="off" onSubmit={e => { e.preventDefault(); go(U + 'people') }}><label><b>Search</b><input autoComplete="off" /></label></form>
    <b>Applications</b>
    <ul>{ericaApps.map(a => <li key={a}><A to={U + a.toLowerCase()}>{a}</A></li>)}</ul>
  </div>
}

export function EricaPage() {
  const asked = useStory(s => s.asked.includes(ERICA.id)), ask = useStory(s => s.ask), go = useContext(Nav)
  const look = useStory(s => s.look), later = useStory(s => s.later), [friends] = useState(() => friendsOf(useStory.getState().looks)), [said, setSaid] = useState('')
  useEffect(() => { if (asked) look() }, [asked, look])
  const waiting = useStory(s => asked && !!s.credit && !s.later), moveOn = useStory(s => s.moveOn)
  useEffect(() => {
    if (!waiting) return
    let stayed = 0   // only while the page is in front of him
    const t = setInterval(() => { if (!document.hidden && activeOf(useWM.getState().wins) === 'browser' && ++stayed >= STAY) moveOn() }, 1000)
    return () => clearInterval(t)
  }, [waiting, moveOn])
  const first = ERICA.first, closed = () => setSaid(`You have to be ${first}'s friend to do that.`)
  return <div className="erica">
    <div>
      <img src={photo} width={220} height={308} alt={`${first}, in an evening dress, looking away from the camera`} />
      <ul className="acts">
        <li>{asked ? <span role="status">Friend request sent. Waiting for {first} to confirm. <button onClick={() => go(HERS)}>Reload</button></span>
          : <button className="lk" onClick={() => ask(ERICA.id)}>Add {first} as a Friend</button>}</li>
        <li><button className="lk" onClick={closed}>View Photos of {first} (312)</button></li>
        <li><button className="lk" onClick={closed}>View {first}'s Friends ({friends})</button></li>
        <li><button className="lk" onClick={closed}>Send {first} a Message</button></li>
      </ul>
      <p role="status">{said}</p>
    </div>
    <div>
      <h2>{ERICA.full}</h2>
      <table><tbody>{facts.map(([k, v]) => <tr key={k}><th>{k}:</th><td>{v}</td></tr>)}</tbody></table>
      <h3>▾ Mini-Feed</h3>
      <div className="count">Displaying 4 of 10 stories <button className="lk" onClick={closed}>See All</button></div>
      {feed.map(([day, rows]) => <section key={day}><h4>{later ? `${day === 'Yesterday' ? 'November 30' : day}, 2004` : day}</h4>{rows.map(([who, at]) => <p key={who}><i aria-hidden>+1</i><span>{first} and <span className="nm">{who}</span> are now friends. <small>{at}</small></span></p>)}</section>)}
    </div>
  </div>
}
