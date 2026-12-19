import { OWNER, SEAN } from '../content/names'
import { stageOf, type Flags, type Story } from './store'

export interface Reply { me: string; them: string[] }
export interface Beat { id: string; stage: number; date: string; when: (f: Flags) => boolean; delay: number; lines: string[]; replies: Reply[] }
const at = (n: number) => (f: Flags) => f.loggedIn && stageOf(f) === n

/** The partner's side of the story. Each beat fires once, while its stage lasts. An unanswered beat gives way when the stage moves on. */
export const beats: Beat[] = [
  { id: 'open', stage: 0, date: 'Oct 28, 2003', when: at(0), delay: 3000,
    lines: ['i read the journal', 'are you ok'],
    replies: [
      { me: "I'm fine. I need the thing you use to rank chess players.", them: ['i asked about you', "ok. it's in rank.txt. i'll put it on your window too, i'm already on the stairs", `who are we ranking. ${OWNER.id}. who are we ranking`] },
      { me: "She misquoted me. I'm building something.", them: ["that's not what i asked", 'building what', "the journal says two pictures, pick one. i don't love that. i'm coming over anyway"] },
    ] },
  { id: 'january', stage: 1, date: 'Jan 11, 2004', when: at(1), delay: 5000,
    lines: ['the thousand is in the account. seventy thirty, like we said', 'also i got through another round at the phoenix. you can say congratulations'],
    replies: [
      { me: "Congratulations. They had to take somebody.", them: ["i'm going to hear the first word of that and stop", 'so what does a cfo do tonight', "you said there's a note in index.php. go read your own note"] },
      { me: 'Is the thousand in the account or going in the account?', them: ['in. i said in', 'you could try the congratulations one more time', "never mind. you left a note in index.php. start there"] },
    ] },
  { id: 'launched', stage: 3, date: 'Feb 4, 2004', when: at(3), delay: 5000,
    lines: ["it's up. i'm looking at it", 'i scrolled all the way to the bottom', "co-founder. cfo. it's my whole name. i'm going to show my father this"],
    replies: [
      { me: "It's a footer. Nobody reads footers.", them: ['i did', "i've sent it to everyone at the phoenix. now can we talk about advertisers"] },
      { me: 'You paid for it. It would be inaccurate to leave you out.', them: ["that's the nicest thing you've ever said to me and it was about accuracy", "i can get us meetings. advertisers. you'd have to wear shoes"] },
    ] },
  { id: 'letter', stage: 4, date: 'Feb 19, 2004', when: at(4), delay: 1500,
    lines: ["there's a lawyer's letter on your desk. it's ten days old", 'who are the twins and why do they think this is theirs', 'i am the cfo. you have to tell me these things'], replies: [] },
  { id: 'summer', stage: 4, date: 'Jul 29, 2004', when: at(4), delay: 2500,
    lines: ['i landed an hour ago. it is raining. you said you would be here', `${SEAN.id} opened the door. ${SEAN.id} told me how the company is doing. my company`, "i've put eighteen thousand more in and i found out about a meeting from a houseguest", 'i froze the account. now you have a reason to call me'], replies: [] },
  { id: 'out', stage: 4, date: 'Dec 1, 2004', when: at(4), delay: 3500,
    lines: ['they told me to come out for the party. then they handed me a piece of paper', 'i had thirty-four percent. now it says point zero three', 'nobody else went down. i checked every line. just me', "and i'm not at the bottom of the page anymore"],
    replies: [
      { me: 'You signed the papers.', them: ['i thought they were our lawyers', "i didn't read it like a stranger because i didn't think i was one", "footer.inc. it's one line. you know what it used to say"] },
      { me: 'You froze the account.', them: ['for a day. so you would pick up the phone', 'you could have been angry at me. you had it notarized instead', "footer.inc. it's one line. you know what it used to say"] },
    ] },
  { id: 'help', stage: 4, date: 'Dec 1, 2004', when: f => f.credit === 'help', delay: 3000,
    lines: ['"former cfo"', 'you had co-founder typed. the page was open. i watched you take it out', 'my lawyer says you cannot be the former anything of a company you were never part of. so thank you for putting it in writing'], replies: [] },
  { id: 'left', stage: 4, date: 'Dec 1, 2004', when: f => f.credit === 'left', delay: 3000,
    lines: ['i reloaded it for half an hour. in case it was a mistake', 'i was the one person in that building who was there for you and not for it', "the next thing you get from me will be on letterhead. read that one"], replies: [] },
]

/** The message to send next. One at a time: an open question holds the rest back until it is answered or its stage has passed. */
export function nextBeat(s: Story): Beat | undefined {
  const open = beats.find(b => b.id === s.awaiting)
  if (s.pending.length || (open && open.stage === stageOf(s) && !s.credit)) return
  return beats.find(b => !s.seen.includes(b.id) && b.when(s) && !(s.credit && b.id === 'out'))
}
