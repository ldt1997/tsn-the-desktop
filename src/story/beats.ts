import { ERICA, OWNER, PARTNER } from '../content/names'
import { stageOf, type Flags, type Stage } from './stage'
import type { Story } from './store'

/** A plain string is the partner's; `me` marks one the owner types by himself. */
export type Line = string | { me: string }
export interface Reply { me: string; them: Line[] }
export interface Beat { id: string; stage: Stage; date?: string; when: (f: Flags & { revealed?: string | null }) => boolean; delay: number; lines: Line[]; replies: Reply[] }
const at = (s: Stage) => (f: Flags) => f.loggedIn && stageOf(f) === s

/** The partner's side of the story. He only writes before they meet, or after. The film's best-known exchanges are the exception: the algorithm, word for word, and what is said over the papers. Directions belong to the note. Each beat fires once, while its stage lasts. An unanswered beat gives way when the stage moves on. */
export const beats: Beat[] = [
  { id: 'open', stage: 'start', date: 'Oct 28, 2003', when: at('start'), delay: 3000,
    lines: [`you and ${ERICA.id} split up`],
    replies: [
      { me: 'How did you know that?', them: ["it's on your blog"] },
      { me: 'She had to go study.', them: ["that's not what it says on your blog"] },
    ] },
  // The same conversation, so it carries no date of its own.
  { id: 'algorithm', stage: 'start', when: at('start'), delay: 1400,
    lines: ['are you all right?'],
    replies: [
      { me: 'I need you.', them: ["i'm here for you", { me: 'No, I need the algorithm you used for the oil futures.' }, 'are you okay?', { me: "We're ranking girls." },
        'you think this is such a good idea?', { me: 'I need the algorithm.' }] },
      { me: "I'm fine. I'm building something.", them: ["that's not what i asked", 'is this the two pictures thing', "don't do anything until i get there. i'm serious"] },
    ] },
  { id: 'january', stage: 'imported', date: 'Jan 11, 2004', when: at('imported'), delay: 5000,
    lines: ['the thousand should be in the account by now', 'also i made another cut at the phoenix. you can say congratulations'],
    replies: [
      { me: 'Congratulations. They had to take somebody.', them: ["i'll take the congratulations", "did you figure out what's missing yet"] },
      { me: 'Is it in the account or should it be in the account?', them: ["it's in. i checked", 'did you see the other thing i wrote', "never mind. did you figure out what's missing"] },
    ] },
  { id: 'launched', stage: 'launched', date: 'Feb 4, 2004', when: at('launched'), delay: 5000,
    lines: ['i called my father. i read him the bottom of the page', `${PARTNER.full.toLowerCase()}, co-founder and cfo`, "also i think it's time to monetize the thing"],
    replies: [
      { me: "It's a footer. Nobody reads footers.", them: ['i did', "come have a drink. it'll still be up in an hour"] },
      { me: 'You paid for it.', them: ["i'll take it", "also i'm setting up meetings with advertisers. you have to wear shoes"] },
    ] },
  // Waits until the owner has looked for her on the site and not found her.
  { id: 'expand', stage: 'launched', when: f => at('launched')(f) && ['expand:tell', 'expand'].includes(f.revealed ?? ''), delay: 2000,
    lines: ['everybody down here has it open. are you coming'],
    replies: [
      { me: 'We have to expand.', them: ['it came out tonight', 'are you mad about something?', { me: 'Yale and Columbia. Stanford.' }, { me: 'And BU.' }, 'oh'] },
      { me: 'Not everybody is on it.', them: ['everybody here is', { me: 'Here.' }, { me: 'We have to expand. Yale, Columbia, Stanford. BU.' }, 'oh'] },
    ] },
  { id: 'letter', stage: 'expanded', date: 'Feb 19, 2004', when: at('expanded'), delay: 30000,
    lines: ['it was on your desk for ten days', "i don't care who it was addressed to. if a lawyer writes to you, you show me", "just tell me if we're in trouble"], replies: [] },
  { id: 'summer', stage: 'expanded', date: 'Jul 24, 2004', when: at('expanded'), delay: 30000,
    lines: ["i'm at the airport", "it's been an hour", 'did you forget?'], replies: [] },
  // Waits until the owner has looked at the site without his name.
  { id: 'out', stage: 'tidied', date: 'Dec 1, 2004', when: f => at('tidied')(f) && ['credit:messages', 'credit'].includes(f.revealed ?? ''), delay: 2000,
    lines: ["my name's not on the site", `my father has seen that page, ${OWNER.id}`, 'is this because i froze the account?'],
    replies: [
      { me: 'You signed the papers.', them: ['i thought they were my lawyers', 'put my name back'] },
      { me: "You're going to blame me because you made a bad business deal with your own company?", them: ["it's going to be like i'm not part of it", 'put my name back'] },
    ] },
  { id: 'help', stage: 'tidied', date: 'Dec 1, 2004', when: f => f.credit === 'help', delay: 3000,
    lines: ['"former cfo"', "you couldn't just write co-founder", 'i meant what i said tonight. lawyer up'], replies: [] },
  { id: 'left', stage: 'tidied', date: 'Dec 1, 2004', when: f => f.credit === 'left', delay: 3000,
    lines: ['i reloaded it for half an hour. in case it was a mistake', 'i was your only friend. you had one friend', "you're going to get a letter"], replies: [] },
]

/** The message to send next. One at a time: an open question holds the rest back until it is answered or its stage has passed. */
export function nextBeat(s: Story): Beat | undefined {
  const open = beats.find(b => b.id === s.awaiting)
  if (s.pending.length || (open && open.stage === stageOf(s) && !s.credit)) return
  return beats.find(b => !s.seen.includes(b.id) && b.when(s) && !(s.credit && b.id === 'out'))
}
/** Whether everything he has to say at this stage without waiting for an answer has come in. Moving on before that would lose it. */
export const allIn = (s: Flags & Pick<Story, 'seen' | 'pending'>) =>
  !s.pending.length && beats.every(b => b.stage !== stageOf(s) || b.replies.length > 0 || s.seen.includes(b.id))
