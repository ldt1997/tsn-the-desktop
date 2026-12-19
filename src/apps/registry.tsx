import { lazy, type ComponentType } from 'react'
import type { AppId } from '../system/windows'
export interface App { id: AppId; label: string; title: string; desk: boolean; View: ComponentType }
export const apps: App[] = [
  { id: 'files', label: 'Home', title: 'theo — Files', desk: true, View: lazy(() => import('./Files')) },
  { id: 'browser', label: 'Wayfarer', title: 'Wayfarer', desk: true, View: lazy(() => import('./Browser')) },
  { id: 'terminal', label: 'Shell', title: 'theo@lantern — Shell', desk: true, View: lazy(() => import('./Terminal')) },
  { id: 'editor', label: 'Scribe', title: 'Scribe', desk: true, View: lazy(() => import('./Editor')) },
  { id: 'timetable', label: 'Timetable', title: 'Timetable — theo — Fall 2003', desk: true, View: lazy(() => import('./Timetable')) },
  { id: 'chat', label: 'Messages', title: 'priya — Messages', desk: true, View: lazy(() => import('./Chat')) },
  { id: 'trash', label: 'Trash', title: 'Trash', desk: true, View: lazy(() => import('./Files').then(m => ({ default: m.Trash }))) },
  { id: 'about', label: 'About', title: 'About this machine', desk: false, View: lazy(() => import('./About')) },
]
export const appOf = (id: AppId) => apps.find(a => a.id === id)!
