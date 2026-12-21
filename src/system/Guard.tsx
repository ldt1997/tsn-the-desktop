import { Component, type ReactNode } from 'react'

/** Keeps a program that breaks inside its own window. Progress is saved, so a reload loses nothing. */
export class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return <div className="status" role="alert"><p>This program stopped.</p><button className="btn" onClick={() => location.reload()}>Reload</button></div>
  }
}
