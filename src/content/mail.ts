import { COLLEGE, DEAN, DIVYA, HOUSES, OS, OWNER, PARTNER, PROJECT, ROOM, TWIN, TWINS_SITE } from './names'
import { reached, type Flags, type Stage } from '../story/stage'

export interface Letter { stage: Stage; at: string; from: string; subject: string; body: string }
const campus = (who: string) => `${who}@${COLLEGE.id}`
/** Oldest first, so a number keeps its letter as more arrive. He has opened none of them. Nothing here is from her. */
export const letters: Letter[] = [
  { stage: 'start', at: '2003-10-27T09:14', from: campus('kirkland-office'), subject: 'your photograph', body: `Mark,

We still have no photograph of you for the House facebook. Everyone
else in ${ROOM} has sent theirs. The space over your name will be left blank
until you do.

${HOUSES.kirkland} House Office` },
  { stage: 'imported', at: '2003-10-29T04:26', from: campus('network'), subject: `${HOUSES.kirkland} ${ROOM}: port disabled`, body: `The network port in your room was turned off at 4:00 this morning. The
traffic was coming from there.

Please call us when we open at 9. You will be able to read this once the
port is back on, so we have also put a note under your door.

Network Services` },
  { stage: 'imported', at: '2003-11-12T11:02', from: campus('adboard'), subject: 'Administrative Board, November 19', body: `Dear Mr. ${OWNER.last}:

You are asked to appear before the Administrative Board on Wednesday,
November 19, at 3:00 p.m. You may bring a written statement. Please dress
as you would for an interview.

Office of Dean ${DEAN.last}` },
  { stage: 'imported', at: '2003-11-30T22:47', from: campus(TWIN.id), subject: `Re: ${TWINS_SITE}`, body: `Mark,

That's great news. We didn't expect anything that fast. We're on the
water until 8 tomorrow, so call any time after that.

${TWIN.first}` },
  { stage: 'imported', at: '2004-01-08T16:31', from: campus(DIVYA.id), subject: `Re: Re: Re: Re: ${TWINS_SITE}`, body: `Hi Mark,

Hope you had a good break. Last we heard you were free after that
Wednesday. Is there anything we can look at? It's fine if it's broken.

${DIVYA.first}` },
  { stage: 'sourceRead', at: '2004-02-03T13:20', from: campus(DIVYA.id), subject: 'can you pick up your phone', body: `Mark,

You wrote in January that you weren't sure there was enough there. Enough
of what? You said that in November it didn't look hard.

I went back and counted. We've sent you 36 of these and you've answered
16. Just tell us if you're not doing it.

${DIVYA.first}` },
  { stage: 'launched', at: '2004-02-04T22:03', from: `MAILER-DAEMON@${OS.id}`, subject: 'Returned mail: User unknown', body: `The following address had permanent fatal errors:

  <phoenix-treasurer-2002@${COLLEGE.id}>
  550 User unknown. He graduated.

  ----- Original message follows -----
  From: ${PARTNER.id}
  Subject: my friend made something, please look at it` },
  { stage: 'expanded', at: '2004-06-11T10:05', from: campus('kirkland-office'), subject: `${ROOM}, checkout`, body: `Mark,

Your room was inspected after you left. There is writing on the inside of
the window, some kind of equation. It does not come off with what we have.
$25 has been added to your term bill.

We never did get the photograph.

${HOUSES.kirkland} House Office` },
  { stage: 'expanded', at: '2004-09-20T08:30', from: campus('registrar'), subject: 'fall registration', body: `You have not registered for the fall term. If you are taking a leave of
absence, please complete the attached form. If you have already left,
there is a different form.

Office of the Registrar` },
  { stage: 'expanded', at: '2004-11-24T23:52', from: PARTNER.id, subject: 'Re: millionth member party', body: `booked. see you then

you said there's a business meeting too. fine. i'll come straight from the
airport, so tell them i'm the one with the suitcase

i told my father about the million. he asked me to say congratulations
to you. he's never asked me to say that to anybody

${PARTNER.initial.toLowerCase()}` },
  { stage: 'tidied', at: '2004-12-01T04:02', from: `root@${OS.id}`, subject: `Cron <root@${OS.id}> nightly backup`, body: `/home/${OWNER.id} ............ ok
/var/www/${PROJECT} ......... ok
/home/${PARTNER.id} ......... no such user. skipped` },
]
export const inbox = (f: Flags) => letters.filter(l => reached(f, l.stage))
