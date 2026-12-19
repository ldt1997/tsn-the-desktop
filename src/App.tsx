import { useEffect, useState } from 'react'
import { beats } from './story/beats'
import { useStory } from './story/store'
import { Desktop, Handheld } from './system/Desktop'
import { Login } from './system/Login'
import { useWM } from './system/windows'

const query = matchMedia('(max-width: 767px)')
export default function App() {
  const s = useStory()
  const [small, setSmall] = useState(query.matches)
  useEffect(() => { const f = () => setSmall(query.matches); query.addEventListener('change', f); return () => query.removeEventListener('change', f) }, [])
  const next = s.loggedIn && !s.awaiting ? beats.find(b => !s.seen.includes(b.id) && b.when(s)) : undefined
  const id = next?.id, delay = next?.delay, { playBeat } = s
  useEffect(() => {
    if (!id) return
    const t = setTimeout(() => { playBeat(id); if (id === 'open' && !query.matches) useWM.getState().open('chat') }, delay)
    return () => clearTimeout(t)
  }, [id, delay, playBeat])
  return <div className={`root ${s.large ? 'large' : ''} ${s.crt ? 'crt' : ''}`}>{!s.loggedIn ? <Login /> : small ? <Handheld /> : <Desktop />}</div>
}
