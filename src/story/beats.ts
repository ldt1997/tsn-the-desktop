import { OWNER, PARTNER, SEAN } from '../content/names'
import { stageOf, type Flags, type Story } from './store'

export interface Reply { me: string; them: string[] }
export interface Beat { id: string; stage: number; date: string; when: (f: Flags) => boolean; delay: number; lines: string[]; replies: Reply[] }
const at = (n: number) => (f: Flags) => f.loggedIn && stageOf(f) === n

/** The partner's side of the story. What the film has them say face to face stays out of here: he only writes before they meet, or after. Directions belong to the note. Each beat fires once, while its stage lasts. An unanswered beat gives way when the stage moves on. */
export const beats: Beat[] = [
  { id: 'open', stage: 0, date: 'Oct 28, 2003', when: at(0), delay: 3000,
    lines: ['i read your blog', 'are you ok'],
    replies: [
      { me: 'I need you.', them: ["i'm here for you", "i'm coming over", `${OWNER.id}. stop posting`] },
      { me: "I'm fine. I'm building something.", them: ["that's not what i asked", 'is this the two pictures thing', "don't do anything until i get there. i'm serious"] },
    ] },
  { id: 'january', stage: 1, date: 'Jan 11, 2004', when: at(1), delay: 5000,
    lines: ['the thousand should be in the account by now', 'also i made another cut at the phoenix. you can say congratulations'],
    replies: [
      { me: 'Congratulations. They had to take somebody.', them: ["i'm going to hear the first word of that and stop", "did you figure out what's missing yet"] },
      { me: 'Is it in the account or should it be in the account?', them: ["it's in. i checked", 'did you see the other thing i wrote', "never mind. did you figure out what's missing"] },
    ] },
  { id: 'launched', stage: 3, date: 'Feb 4, 2004', when: at(3), delay: 5000,
    lines: ['i called my father. i read him the bottom of the page', `${PARTNER.full.toLowerCase()}, co-founder and cfo. out loud`, "he didn't say anything for a second. then he asked how it makes money"],
    replies: [
      { me: "It's a footer. Nobody reads footers.", them: ['i did', "come have a drink. it'll still be up in an hour"] },
      { me: 'You paid for it. It would be inaccurate to leave you out.', them: ["that's the nicest thing you've ever said to me", "i can get us meetings. advertisers. you'd have to wear shoes"] },
    ] },
  { id: 'letter', stage: 4, date: 'Feb 19, 2004', when: at(4), delay: 1500,
    lines: ['it was on your desk for ten days', "i don't care who it was addressed to. if a lawyer writes to you, you show me", "just tell me if we're in trouble"], replies: [] },
  { id: 'summer', stage: 4, date: 'Jul 29, 2004', when: at(4), delay: 2500,
    lines: [`i've called the house four times. ${SEAN.id} keeps answering`, "he says you're in a meeting. what meeting", 'i froze the account', 'now you have a reason to call me'], replies: [] },
  { id: 'out', stage: 4, date: 'Dec 1, 2004', when: at(4), delay: 3500,
    lines: [`${SEAN.id} told me to check again. so i checked again`, "my name's not on the site", `my father has seen that page, ${OWNER.id}`],
    replies: [
      { me: 'You signed the papers.', them: ['i thought they were my lawyers', 'put my name back'] },
      { me: 'You froze the account.', them: ['for a day. so you would pick up the phone', 'put my name back'] },
    ] },
  { id: 'help', stage: 4, date: 'Dec 1, 2004', when: f => f.credit === 'help', delay: 3000,
    lines: ['"former cfo"', "you couldn't just write co-founder", 'i meant what i said tonight. get a lawyer'], replies: [] },
  { id: 'left', stage: 4, date: 'Dec 1, 2004', when: f => f.credit === 'left', delay: 3000,
    lines: ['i reloaded it for half an hour. in case it was a mistake', `i was your only friend, ${OWNER.id}`, "you're going to get a letter. don't leave it on your desk for ten days"], replies: [] },
]

/** The message to send next. One at a time: an open question holds the rest back until it is answered or its stage has passed. */
export function nextBeat(s: Story): Beat | undefined {
  const open = beats.find(b => b.id === s.awaiting)
  if (s.pending.length || (open && open.stage === stageOf(s) && !s.credit)) return
  return beats.find(b => !s.seen.includes(b.id) && b.when(s) && !(s.credit && b.id === 'out'))
}
