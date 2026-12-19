import { useState } from 'react'
import { HOME, TRASH, isDir, list, tilde } from '../content/fs'
import { useStory } from '../story/store'
import { useWM } from '../system/windows'
import { Icon } from '../system/icons'

export function Browse({ root }: { root: string }) {
  const [dir, setDir] = useState(root)
  const openFile = useWM(w => w.openFile)
  const s = useStory(), items = list(dir, s)
  return <div className="fm">
    <div className="menu"><button className="btn" disabled={dir === root} onClick={() => setDir(dir.slice(0, dir.lastIndexOf('/')))}>▴ Up</button><span className="sunk loc">{root === TRASH ? 'Trash' : tilde(dir)}</span></div>
    <div className="sunk grid">{items.map(n => {
      const p = dir + '/' + n.replace(/\/$/, ''), d = isDir(p, s)
      return <button key={n} onClick={() => d ? setDir(p) : openFile(p)}><Icon name={d ? 'files' : 'editor'} />{n.replace(/\/$/, '')}</button>
    })}</div>
    <div className="status">{items.length} items{root === TRASH && ' · emptied: never'}</div>
  </div>
}
export default function Files() { return <Browse root={HOME} /> }
export function Trash() { return <Browse root={TRASH} /> }
