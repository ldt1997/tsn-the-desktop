import { Suspense, type PointerEvent } from 'react'
import { appOf } from '../apps/registry'
import { clampPos, resizeRect, useWM, type Win } from './windows'

export function Window({ win, active }: { win: Win; active: boolean }) {
  const wm = useWM(), { title, View } = appOf(win.id)
  const track = (e: PointerEvent, move: (dx: number, dy: number) => void) => {
    if (e.button) return
    const el = e.currentTarget as HTMLElement, sx = e.clientX, sy = e.clientY
    el.setPointerCapture(e.pointerId)
    const on = (m: globalThis.PointerEvent) => move(m.clientX - sx, m.clientY - sy)
    const off = () => { el.removeEventListener('pointermove', on); el.removeEventListener('pointerup', off); el.removeEventListener('pointercancel', off) }
    el.addEventListener('pointermove', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off)
  }
  const style = win.max ? { zIndex: win.z } : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }
  return <section className={`win ${active ? 'active' : ''} ${win.max ? 'max' : ''}`} style={style} hidden={win.min} aria-label={title} onPointerDownCapture={() => { if (!active) wm.focus(win.id) }}>
    <div className="bar">
      <b onDoubleClick={() => wm.maximize(win.id)} onPointerDown={e => { if (!win.max) track(e, (dx, dy) => wm.place(win.id, clampPos(win.x + dx, win.y + dy, win.w, innerWidth, innerHeight))) }}>{title}</b>
      <button aria-label={`Minimize ${title}`} onClick={() => wm.minimize(win.id)}>_</button>
      <button aria-label={`Maximize ${title}`} onClick={() => wm.maximize(win.id)}>□</button>
      <button aria-label={`Close ${title}`} onClick={() => wm.close(win.id)}>×</button>
    </div>
    <div className="body"><Suspense fallback={<p className="status">Loading…</p>}><View /></Suspense></div>
    {!win.max && ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => <i key={d} className={`rz ${d}`} onPointerDown={e => track(e, (dx, dy) => wm.place(win.id, resizeRect(win, d, dx, dy)))} />)}
  </section>
}
