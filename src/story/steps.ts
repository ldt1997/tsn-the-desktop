import { APPS, ERICA, HOME_DIR, MASH, NICK, PROJECT, SEAN, SITES } from '../content/names'
import { allIn } from './beats'
import { stageOf, type Flags } from './stage'
import type { Story } from './store'

export type Go = { app: 'terminal' | 'chat' } | { file: string } | { url: string }
/** Something worth seeing before the task. `site` is the address that counts as having seen it; `dwell` is how many seconds. With `until`, looking is not enough: the seconds only start once it is true. Whoever is already at `past` has found the way without the note, and gets the task at once. With `hold`, neither patience nor asking brings the task sooner: it could not be done yet. */
export interface Lead { id: string; note: string[]; label: string; go: Go; site?: string; dwell: number; until?: (s: Story) => boolean; past?: string; hold?: boolean }
/** The next thing to do, as he would scribble it to himself. `go` says what a click on the note opens. */
export interface Step { id: string; leads?: Lead[]; note: string[]; label: string; go: Go; dir: string; cmd?: string }
/** With no interest in the lead, the task turns up by itself after this many seconds. */
export const PATIENCE = 90
const journal = (note: string[]): Lead => ({ id: 'journal', note, label: 'open my journal', go: { url: SITES.journal.url + 'journal' }, site: SITES.journal.url, dwell: 12 })
const site = (id: string, note: string[], label: string, path = '', dwell = 8): Lead => ({ id, note, label, go: { url: SITES.thefb.url + path }, site: SITES.thefb.url + path, dwell })
/** A talk that has to be over, answers and all, before the note moves on. */
const talk = (id: string, note: string[], beat: string): Lead => ({ id, note, label: `open ${APPS.chat}`, go: { app: 'chat' }, dwell: 6, until: s => s.seen.includes(beat) && s.awaiting !== beat && !s.pending.length })
const hers = `${SITES.thefb.url}person/${ERICA.id}`
const leads: Record<string, Lead[]> = {
  import: [journal(["journal's still open.", 'three posts. probably enough.'])],
  // The site before the code, so there is something to compare it with later.
  read: [{ id: 'letter', note: ['ad board letter.', 'it has full sentences.'], label: 'open the letter', go: { url: SITES.board.url }, site: SITES.board.url, dwell: 12 },
    site('site', ['look at the site.', 'most of it says TODO.'], 'open fb')],
  // She is not on it, and cannot be. That is the reason for the next command.
  expand: [{ ...site('people', ['see who signed up.', 'check the footer shows on every page.'], 'see who signed up', 'people', 10), site: SITES.thefb.url }, site('erica', ['test the lookup.', `try ${ERICA.id}.`], 'look her up', `person/${ERICA.id}`, 5), talk('tell', [`tell ${NICK}.`], 'expand')],
  // The tidying is refused until he has said it all, so the note does not ask for it before.
  tidy: [{ ...site('members', ['160 schools.', 'watch the member count.'], 'open fb', '', 1), until: allIn, hold: true }],
  // Whoever ran it sees what it did before he writes about it.
  credit: [site('site', ['see how it looks.'], 'open fb'), talk('messages', [`${NICK} messaged again.`, 'answer him.'], 'out')],
  // The post links to her page, so he may well be there before the note is.
  ask: [{ ...journal(['5:21. posted.']), past: hers }],
}
/** Is the visitor looking at the lead right now? */
export const onLead = (l: Lead, active: string | undefined, at: string) => l.site ? active === 'browser' && at.startsWith(l.site) : active === 'chat'
export const pastLead = (l: Lead, active: string | undefined, at: string) => !!l.past && active === 'browser' && at.startsWith(l.past)
/** The task stays off the note and out of the shell until the lead has had its turn. It never blocks the command itself. */
export const taskShown = (step: Step, revealed: string | null) => !leadOf(step, revealed)
/** The lead on the note now. `revealed` holds the step's id once they are done, or `step:lead` on the way there. */
export function leadOf(step: Step, revealed: string | null): Lead | undefined {
  if (revealed === step.id) return
  return step.leads?.find(l => `${step.id}:${l.id}` === revealed) ?? step.leads?.[0]
}
/** What to reveal when this lead has had its turn. */
export function after(step: Step, lead: Lead): string {
  const next = step.leads![step.leads!.indexOf(lead) + 1]
  return next ? `${step.id}:${next.id}` : step.id
}
const main = `${HOME_DIR}/${PROJECT}`, shell = { app: 'terminal' } as const
export function nextStep(f: Flags & { asked: string[] }): Step {
  const s = task(f)
  return { ...s, leads: leads[s.id] }
}
function task(f: Flags & { asked: string[] }): Step {
  switch (stageOf(f)) {
    case 'start': return { id: 'import', note: ['pictures.', 'run import.pl.'], label: `open ${APPS.terminal}`, go: shell, dir: `${HOME_DIR}/${MASH}`, cmd: 'perl import.pl' }
    case 'imported': return { id: 'read', note: ["profile page isn't done.", 'see the TODO, bottom of index.php.'], label: 'open index.php', go: { file: `${main}/index.php` }, dir: main, cmd: 'cat index.php' }
    case 'sourceRead': return { id: 'launch', note: ['it\'s ready.', 'run launch.sh.'], label: `open ${APPS.terminal}`, go: shell, dir: main, cmd: 'sh launch.sh' }
    case 'launched': return { id: 'expand', note: ['we have to expand.', 'run expand.sh.'], label: `open ${APPS.terminal}`, go: shell, dir: main, cmd: 'sh expand.sh' }
    case 'expanded': return { id: 'tidy', note: [`${SEAN.initial}. says drop the "the".`, 'run tidy.sh.'], label: `open ${APPS.terminal}`, go: shell, dir: main, cmd: 'sh tidy.sh' }
    case 'tidied': case 'later':
      if (!f.credit) return { id: 'credit', note: ['put him back?', "it's one line."], label: 'open footer.inc', go: { file: `${main}/footer.inc` }, dir: main, cmd: 'cvs log footer.inc' }
      return f.asked.includes(ERICA.id)
        ? { id: 'wait', note: ['reload.'], label: 'open the page again', go: { url: hers }, dir: main }
        : { id: 'ask', note: [`${ERICA.first}'s on it.`, 'add her.'], label: 'open her page', go: { url: hers }, dir: main }
  }
}
