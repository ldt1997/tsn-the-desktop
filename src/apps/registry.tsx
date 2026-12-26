import { APPS, HOST, OWNER, PARTNER } from '../content/names'
import type { ComponentType } from 'react'
import type { AppId } from '../system/windows'
import About from './About'
import Browser from './Browser'
import Chat from './Chat'
import Editor from './Editor'
import Files, { Trash } from './Files'
import Terminal from './Terminal'
import Timetable from './Timetable'

/** All in the main bundle on purpose: loaded on demand, one file that failed to arrive took the whole page down with it. */
export interface App { id: AppId; label: string; title: string; desk: boolean; View: ComponentType }
export const apps: App[] = [
  { id: 'files', label: APPS.files, title: `${OWNER.id} — Files`, desk: true, View: Files },
  { id: 'browser', label: APPS.browser, title: APPS.browser, desk: true, View: Browser },
  { id: 'terminal', label: APPS.terminal, title: `${OWNER.id}@${HOST} — ${APPS.terminal}`, desk: true, View: Terminal },
  { id: 'editor', label: APPS.editor, title: APPS.editor, desk: true, View: Editor },
  { id: 'timetable', label: APPS.timetable, title: `${APPS.timetable} — ${OWNER.id}`, desk: true, View: Timetable },
  { id: 'chat', label: APPS.chat, title: `${PARTNER.id} — ${APPS.chat}`, desk: true, View: Chat },
  { id: 'trash', label: APPS.trash, title: APPS.trash, desk: true, View: Trash },
  { id: 'about', label: APPS.about, title: 'About this machine', desk: false, View: About },
]
export const appOf = (id: AppId) => apps.find(a => a.id === id)!
