import type { Flags } from './store'

export interface Reply { me: string; them: string[] }
export interface Beat { id: string; when: (f: Flags) => boolean; delay: number; lines: string[]; replies: Reply[] }

/** Priya's side of the night. Each beat fires once, when its condition first holds. */
export const beats: Beat[] = [
  { id: 'open', when: f => f.loggedIn, delay: 3000,
    lines: ['registration is down for the whole school', "please tell me that isn't you"],
    replies: [
      { me: 'It fell over by itself. I only watched.', them: ['watched how closely', 'never mind. what are you building', 'your journal says "by breakfast" which is how i know to worry'] },
      { me: 'Define "you".', them: ['the person who owes me for a server', 'i read the journal. go to sleep or finish it, not the thing in between'] },
    ] },
  { id: 'imported', when: f => f.imported, delay: 3500,
    lines: ['a guy in quill says their hall server just made a noise', 'theo. did we ask them'],
    replies: [
      { me: 'Asking takes a week. It took twenty-five seconds.', them: ["that's not the argument you think it is", 'does it work though'] },
      { me: 'We?', them: ['yes. we. i paid for the box it runs on', 'does it work though'] },
    ] },
  { id: 'launched', when: f => f.launched, delay: 5000,
    lines: ["it's up. i'm looking at it", "it's good. it's actually really good", 'i scrolled all the way to the bottom'],
    replies: [
      { me: "It's a footer. Nobody reads footers.", them: ['i did'] },
      { me: 'I was tidying.', them: ['at 4:52 in the morning', "footer.inc is still open in your editor. i'm not going to ask twice"] },
    ] },
  { id: 'restored', when: f => f.credit === 'restored', delay: 2500,
    lines: ['refreshed', 'ok', "dinner thursday. you're paying"], replies: [] },
  { id: 'left', when: f => f.credit === 'left', delay: 2500,
    lines: ['i took thursday off the calendar so you don\'t have to move it', 'the server is paid through june. after that, ask whoever is in the footer'], replies: [] },
]
