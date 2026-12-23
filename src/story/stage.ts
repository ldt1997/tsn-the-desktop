import { COLLEGE, OWNER, PARTNER, PROJECT } from '../content/names'
import type { WeekId } from '../content/timetable'

/** The stages of the story, in order. Every date has a stage of its own: the clock, the card that announces the day and the date over his messages all read it from `stages` below. Each one after the first is named after the flag that starts it. A new stage goes in here at its place, and into `stages` below; the compiler asks for the rest. */
export const STAGES = ['start', 'imported', 'sourceRead', 'launched', 'expanded', 'served', 'landed', 'counting', 'tidied', 'later'] as const
export type Stage = typeof STAGES[number]
/** Where an entry in the journal belongs: a stage, or after the final choice, which has no stage of its own. */
export type Place = Stage | 'ending'

/** What has happened so far. Everything the story shows follows from these. */
export interface Flags extends Record<Exclude<Stage, 'start'>, boolean> {
  loggedIn: boolean
  /** Years on. Nothing leads here but staying with her page, or reloading it, long after there is any reason to. */
  later: boolean
  credit: null | 'help' | 'left'
}
/** The furthest stage whose flag is up. */
export const stageOf = (f: Flags): Stage => STAGES.filter(s => s === 'start' || f[s]).at(-1)!
export const isAfter = (a: Stage, b: Stage) => STAGES.indexOf(a) > STAGES.indexOf(b)
/** Whether the story has come to this stage, or gone past it. */
export const reached = (f: Flags, s: Stage) => !isAfter(s, stageOf(f))

interface Row {
  /** The clock when the stage begins, and how many minutes it runs before it stops. */
  clock: [year: number, month: number, day: number, hour: number, minute: number]; cap: number
  /** When he last sat down at this machine, always earlier than the clock. */
  login: string
  /** How many are on the site, by the number of ticks since the stage began. */
  members: (ticks: number) => number
  /** What stands across from the name of the site. */
  tagline: string
  /** The end of the server log. */
  log: string
  /** The page the timetable falls open at. */
  week: WeekId
}
export const stages: Record<Stage, Row> = {
  start: { clock: [2003, 9, 28, 23, 42], cap: 59, login: '20:13', members: () => 2, week: 'oct27', tagline: 'TODO tagline',
    log: '[23:41:07] httpd: started' },
  imported: { clock: [2004, 0, 11, 22, 10], cap: 59, login: '21:02', members: () => 2, week: 'jan12', tagline: 'TODO tagline',
    log: `[22:09:40] httpd: ${PROJECT}: 1 session (${OWNER.id})` },
  sourceRead: { clock: [2004, 1, 4, 18, 45], cap: 59, login: '16:20', members: () => 2, week: 'feb2', tagline: 'TODO tagline',
    log: `[18:44:12] httpd: ${PROJECT}: 2 sessions (${OWNER.id}, ${PARTNER.id})` },
  launched: { clock: [2004, 1, 4, 22, 5], cap: 59, login: '16:20', members: n => Math.min(650, 12 + n * 4), week: 'feb2', tagline: COLLEGE.name,
    log: '[22:01:31] httpd: accepting connections' },
  expanded: { clock: [2004, 1, 4, 23, 10], cap: 39, login: '16:20', members: n => Math.min(900, 652 + n * 2), week: 'feb2', tagline: '5 schools',
    log: `[23:09:31] httpd: ${PROJECT}: 5 schools. all normal` },
  served: { clock: [2004, 1, 19, 21, 30], cap: 59, login: '13:05', members: n => Math.min(4900, 4012 + n * 2), week: 'feb2', tagline: '5 schools',
    log: '[21:29:14] httpd: 4,012 members. all normal' },
  landed: { clock: [2004, 6, 24, 22, 40], cap: 59, login: '15:45', members: n => Math.min(296000, 291380 + n * 3), week: 'feb2', tagline: '160 schools',
    log: '[22:39:02] httpd: 291,380 members. all normal' },
  counting: { clock: [2004, 10, 30, 18, 10], cap: 29, login: '09:20', members: n => Math.min(999950, 998204 + n * 3), week: 'nov29', tagline: '160 schools',
    log: '[18:09:12] httpd: 998,204 members. all normal' },
  tidied: { clock: [2004, 11, 1, 4, 55], cap: 26, login: '02:13', members: n => 1000046 + Math.min(4000, n) * 3, week: 'nov29', tagline: '160 schools',
    log: '[04:54:58] httpd: 1,000,046 members. all normal' },
  later: { clock: [2009, 0, 13, 23, 42], cap: 17, login: '21:30', members: n => 150000000 + Math.min(4000, n) * 7, week: 'nov29', tagline: 'every continent',
    log: '[23:41:07] httpd: 150,000,000 members. all normal' },
}
