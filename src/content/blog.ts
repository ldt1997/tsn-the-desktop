import { COLLEGE, DUSTIN, ERICA, HOUSES, MASH, PARTNER, SEAN, SITES } from './names'
export interface Post { time: string; day: string; title: string; body: string[]; stage: number; ending?: boolean; link?: { text: string; url: string } }
/** Newest last. `stage` is the first story stage at which the post exists. The first night is written live; after the hearing he gives nothing away. */
export const posts: Post[] = [
  { stage: 0, day: 'Oct 28, 2003', time: '8:13pm', title: 'For the record', body: [
    `${ERICA.full} had to go study. On a Tuesday. At BU.`,
    'For the record, I was explaining the final clubs and she asked me which one is the easiest to get into. She says she was just asking. Nobody just asks that.',
    'She also says dating me is like dating a StairMaster. Fine. She has a nice face. I need something else to think about.'] },
  { stage: 0, day: 'Oct 28, 2003', time: '9:48pm', title: 'Still Tuesday', body: [
    "I've been drinking. It's not even ten. So what.",
    `The ${HOUSES.kirkland} facebook is open on my desktop and some of these people should have asked for a second picture. The guy on my couch wants to put them next to farm animals and have everybody vote.`,
    "I'm not doing the farm animals. The voting might work."] },
  { stage: 0, day: 'Oct 28, 2003', time: '11:40pm', title: "Yeah, it's on", body: [
    'Two pictures. Left or right. No scores out of ten, people are useless with numbers. I still need something to do the ranking.',
    `There's no facebook for the whole school, so I have to go house by house. ${HOUSES.kirkland} leaves everything open with indexes on. That's just wget. ${HOUSES.elliot} is open, no index, but an empty search gives you everybody on one page. Thank you, ${HOUSES.elliot}.`,
    `${HOUSES.lowell} wants a password. ${HOUSES.adams} only shows you twenty at a time. ${HOUSES.adams} goes last.`,
    "It's all in import.pl. Getting another beer and then running it."], link: { text: 'It goes here.', url: SITES.mash.url } },
  { stage: 1, day: 'Nov 19, 2003', time: '4:30pm', title: 'Six months', body: [
    'Academic probation. They had this page printed out at the hearing, so this will be short.',
    'I already apologized in the paper. If you were insulted, that was the apology.',
    "Their head of security was proud that it took him under four hours to find me. I'd been posting about it since 8:13."] },
  { stage: 1, day: 'Jan 11, 2004', time: '10:05pm', title: 'No', body: [
    `People keep asking if ${MASH} is coming back. No.`,
    'It was never the pictures anyway. You can get pictures anywhere. You went because you knew who was in them.',
    "I'm working on something else. You'd put up your own page this time. It isn't done."], link: { text: "It really isn't done.", url: SITES.thefb.url } },
  { stage: 2, day: 'Feb 4, 2004', time: '6:40pm', title: 'Boyfriend', body: [
    `${DUSTIN.first} just found me in the lab to ask if a girl in my art history class has a boyfriend. How would I know. People don't walk around with a sign on.`,
    'Ran home. Added it. Going up tonight.'] },
  { stage: 3, day: 'Feb 4, 2004', time: '10:02pm', title: 'Up', body: [
    `It's up. You need a ${COLLEGE.short} address. If you have one, make a page.`,
    `If you got the link off the Phoenix list, that was ${PARTNER.first}.`,
    "If something's broken, tell me. If you don't like the blue, don't."], link: { text: SITES.thefb.host, url: SITES.thefb.url } },
  { stage: 4, day: 'Apr 9, 2004', time: '1:15am', title: 'New York', body: [
    '29 schools. A little over 75,000 people.',
    `Back from New York. Had some meetings about ads. Then dinner with ${SEAN.full}. Yes, that one.`,
    `He thinks we should drop the "the". He's right.`] },
  { stage: 4, day: 'Jul 30, 2004', time: '3:33am', title: 'Palo Alto', body: [
    '300,000 people, 160 schools, five of them in Europe.',
    "We're in Palo Alto. The house has a pool. It used to have a chimney.",
    "Somebody asked if we were going down this week. No. We don't go down."] },
  { stage: 4, day: 'Dec 1, 2004', time: '4:55am', title: '1,000,000', body: [
    '1,000,046 as of a minute ago.',
    "There's a party. I'm at the office."], link: { text: SITES.thefb.host, url: SITES.thefb.url } },
  { stage: 4, ending: true, day: 'Dec 1, 2004', time: '5:21am', title: 'Profile pages', body: [
    'Some people said profile pages were loading slowly. Testing one.'], link: { text: ERICA.full, url: SITES.thefb.url + 'person/' + ERICA.id } },
]
