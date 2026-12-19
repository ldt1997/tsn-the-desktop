import { APPS, ERICA, HOME_DIR, MASH, PROJECT, SITES } from '../content/names'
import { stageOf, type Flags } from './store'

export type Go = { app: 'terminal' | 'chat' } | { file: string } | { url: string }
/** Something worth seeing before the task. `site` is the address that counts as having seen it; `dwell` is how many seconds. */
export interface Lead { note: string[]; label: string; go: Go; site?: string; dwell: number }
/** The next thing to do, as he would scribble it to himself. `go` says what a click on the note opens. */
export interface Step { id: string; lead?: Lead; note: string[]; label: string; go: Go; dir: string; cmd?: string }
/** With no interest in the lead, the task turns up by itself after this many seconds. */
export const PATIENCE = 90
const journal = (note: string[]): Lead => ({ note, label: 'open my journal', go: { url: SITES.journal.url + 'journal' }, site: SITES.journal.url, dwell: 12 })
const leads: Record<string, Lead> = {
  import: journal(['I wrote some things tonight.', 'read them back before doing anything else.']),
  read: { note: ['the Ad Board sent a letter.', 'it has full sentences.'], label: 'open the letter', go: { url: SITES.board.url }, site: SITES.board.url, dwell: 12 },
  expand: { note: ['people are coming in. go see who.', 'scroll all the way down. E did.'], label: 'see who came in', go: { url: SITES.thefb.url + 'people' }, site: SITES.thefb.url, dwell: 15 },
  credit: { note: ['E wrote. some of it months ago.', 'I should look.'], label: `open ${APPS.chat}`, go: { app: 'chat' }, dwell: 20 },
  ask: journal(['I posted something just now.', "it's short."]),
}
/** Is the visitor looking at the lead right now? */
export const onLead = (l: Lead, active: string | undefined, at: string) => l.site ? active === 'browser' && at.startsWith(l.site) : active === 'chat'
/** The task stays off the note and out of the shell until the lead has had its turn. It never blocks the command itself. */
export const taskShown = (step: Step, revealed: string | null) => !step.lead || revealed === step.id
const main = `${HOME_DIR}/${PROJECT}`, shell = { app: 'terminal' } as const
export function nextStep(f: Flags & { asked: string[] }): Step {
  const s = task(f)
  return { ...s, lead: leads[s.id] }
}
function task(f: Flags & { asked: string[] }): Step {
  switch (stageOf(f)) {
    case 0: return { id: 'import', note: ['get the pictures.', 'run import.pl. it does the rest.'], label: `open ${APPS.terminal}`, go: shell, dir: `${HOME_DIR}/${MASH}`, cmd: 'perl import.pl' }
    case 1: return { id: 'read', note: ['something is missing.', 'I left a note at the bottom of index.php. read it. don\'t rush.'], label: 'open index.php', go: { file: `${main}/index.php` }, dir: main, cmd: 'cat index.php' }
    case 2: return { id: 'launch', note: ['it\'s ready.', 'run launch.sh.'], label: `open ${APPS.terminal}`, go: shell, dir: main, cmd: 'sh launch.sh' }
    case 3: return { id: 'expand', note: ['one school isn\'t enough.', 'run expand.sh.'], label: `open ${APPS.terminal}`, go: shell, dir: main, cmd: 'sh expand.sh' }
  }
  if (!f.credit) return { id: 'credit', note: ['footer.inc.', 'one line shorter. keep it or fix it.'], label: 'open footer.inc', go: { file: `${main}/footer.inc` }, dir: main, cmd: 'cvs log footer.inc' }
  const url = `${SITES.thefb.url}person/${ERICA.id}`
  return f.asked.includes(ERICA.id)
    ? { id: 'wait', note: ['reload.'], label: 'open the page again', go: { url }, dir: main }
    : { id: 'ask', note: [`${ERICA.first} has a page now.`, 'just ask.'], label: 'open her page', go: { url }, dir: main }
}
