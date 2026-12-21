import { createContext, useContext, type ReactNode } from 'react'

/** Goes to an address in the browser the site is shown in. */
export const Nav = createContext<(u: string) => void>(() => {})
export function A({ to, children }: { to: string; children: ReactNode }) {
  const go = useContext(Nav)
  return <a href="#" title={to} onClick={e => { e.preventDefault(); go(to) }}>{children}</a>
}
