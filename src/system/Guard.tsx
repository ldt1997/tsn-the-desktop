import { Component, type ReactNode } from 'react'
import { OS } from '../content/names'
import { SAVE } from '../story/store'

/** Goes through storage, not the store: the saved story may be the thing that is broken. */
function startOver() {
  if (!confirm('Start over from October? Your progress will be cleared.')) return
  localStorage.removeItem(SAVE); location.reload()
}

/** Keeps a program that breaks inside its own window. The `whole` one stands around everything else, and offers a way out when a reload does not help. */
export class Guard extends Component<{ children: ReactNode; whole?: boolean }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    const { children, whole } = this.props
    if (!this.state.broken) return children
    const reload = <button className="btn" onClick={() => location.reload()}>Reload</button>
    if (!whole) return <div className="status" role="alert"><p>This program stopped.</p>{reload}</div>
    return <main className="login"><div className="win active" role="alert">
      <div className="bar"><b>{OS.name}</b></div>
      <div className="lg"><p>{OS.name} stopped.</p><div>{reload} <button className="btn" onClick={startOver}>Start over</button></div></div>
    </div></main>
  }
}
