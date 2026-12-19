import { APPS, OS, OWNER, PARTNER } from '../content/names'
import { lazy, type ComponentType } from 'react'
import type { AppId } from '../system/windows'
export interface App { id: AppId; label: string; title: string; desk: boolean; View: ComponentType }
export const apps: App[] = [
  { id: 'files', label: APPS.files, title: `${OWNER.id} — Files`, desk: true, View: lazy(() => import('./Files')) },
  { id: 'browser', label: APPS.browser, title: APPS.browser, desk: true, View: lazy(() => import('./Browser')) },
  { id: 'terminal', label: APPS.terminal, title: `${OWNER.id}@${OS.id} — ${APPS.terminal}`, desk: true, View: lazy(() => import('./Terminal')) },
  { id: 'editor', label: APPS.editor, title: APPS.editor, desk: true, View: lazy(() => import('./Editor')) },
  { id: 'timetable', label: APPS.timetable, title: `${APPS.timetable} — ${OWNER.id} — Fall 2003`, desk: true, View: lazy(() => import('./Timetable')) },
  { id: 'chat', label: APPS.chat, title: `${PARTNER.id} — ${APPS.chat}`, desk: true, View: lazy(() => import('./Chat')) },
  { id: 'trash', label: APPS.trash, title: APPS.trash, desk: true, View: lazy(() => import('./Files').then(m => ({ default: m.Trash }))) },
  { id: 'about', label: APPS.about, title: 'About this machine', desk: false, View: lazy(() => import('./About')) },
]
export const appOf = (id: AppId) => apps.find(a => a.id === id)!
