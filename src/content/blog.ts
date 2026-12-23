import { COLLEGE, DUSTIN, ERICA, HOUSES, MASH, PARTNER, SEAN, SITES } from './names'
import type { Stage } from '../story/stage'
export interface Post { time: string; day: string; title: string; body: string[]; stage: Stage; ending?: boolean; link?: { text: string; url: string } }
/** Newest last. `stage` is the first story stage at which the post exists. The first night is written live; after the hearing he gives nothing away. */
export const posts: Post[] = [
  { stage: 'start', day: 'Oct 28, 2003', time: '8:13pm', title: 'For the record', body: [
    `${ERICA.full} broke up with me about an hour ago. Then she said she had to go study. She goes to BU. She doesn't have to go study.`,
    'For the record, I was explaining the final clubs and she asked me which one is the easiest to get into. She says she was just asking. Nobody just asks that.',
    "She also said dating me is like dating a StairMaster, which doesn't even mean anything. She has a nice face. I need something to take my mind off it."] },
  { stage: 'start', day: 'Oct 28, 2003', time: '9:48pm', title: 'Still Tuesday', body: [
    "I've had a few beers, I'm not going to pretend I haven't. It's not even ten and it's a Tuesday. So what.",
    `The ${HOUSES.kirkland} facebook is open on my desktop and some of these people should have asked for a second picture. The guy on my couch wants to put them next to farm animals and have people vote. It's not the worst idea.`,
    'Not the farm animals. The voting.'] },
  { stage: 'start', day: 'Oct 28, 2003', time: '11:40pm', title: "Yeah, it's on", body: [
    "OK, no farm animals. Two people, side by side, you pick one. That's better than a number out of ten, because nobody knows what a 7 is but everybody knows left or right. I still need a way to turn that into a ranking. I know who to ask.",
    `${COLLEGE.short} doesn't have one facebook for the whole school, which is stupid, so I'm getting the pictures one house at a time. ${HOUSES.kirkland} has everything open and indexes on in Apache. That's one wget. It took longer to type this. ${HOUSES.elliot} is open but no indexes, except if you search for nothing it gives you everybody on one page. So I searched for nothing. Thank you, ${HOUSES.elliot}.`,
    `${HOUSES.lowell} wants a username and password. They think that helps. ${HOUSES.adams} has no security, it just only shows you twenty at a time, so that's the same script in a loop.`,
    "It's all in import.pl. One more beer and I'm running it."], link: { text: 'It goes here.', url: SITES.mash.url } },
  { stage: 'imported', day: 'Nov 19, 2003', time: '4:30pm', title: 'Six months', body: [
    'Academic probation. They had this page printed out at the hearing, so this will be short.',
    'I already apologized in the paper. If you were insulted, that was the apology.',
    "Their head of security was proud that it took him under four hours to find me. I'd been posting about it since 9:48."] },
  { stage: 'imported', day: 'Jan 11, 2004', time: '10:05pm', title: 'No', body: [
    `People keep asking if ${MASH} is coming back. No.`,
    'Everybody thinks it was the pictures. You can get pictures anywhere. People went because they knew who was in them.',
    "So I'm working on something else, where you put up your own page. It isn't done."], link: { text: "It really isn't done.", url: SITES.thefb.url } },
  { stage: 'sourceRead', day: 'Feb 4, 2004', time: '6:40pm', title: 'Boyfriend', body: [
    `${DUSTIN.first} just found me in the lab to ask if a girl in my art history class has a boyfriend. How would I know. People don't walk around with a sign on.`,
    'Ran home. Added it. Going up tonight.'] },
  { stage: 'launched', day: 'Feb 4, 2004', time: '10:02pm', title: 'Up', body: [
    `It's up. You need a ${COLLEGE.short} address. If you have one, make a page.`,
    `If you got the link off the Phoenix list, that was ${PARTNER.first}.`,
    "If something's broken, tell me. If you don't like the blue, don't."], link: { text: SITES.thefb.host, url: SITES.thefb.url } },
  { stage: 'expanded', day: 'Apr 9, 2004', time: '1:15am', title: 'New York', body: [
    '29 schools. A little over 75,000 people.',
    `Back from New York. Had some meetings about ads. Then dinner with ${SEAN.full}. Yes, that one.`,
    `He thinks we should drop the "the". He's right.`] },
  { stage: 'expanded', day: 'Jul 30, 2004', time: '3:33am', title: 'Palo Alto', body: [
    '300,000 people, 160 schools, five of them in Europe.',
    "We're in Palo Alto. The house has a pool. It used to have a chimney.",
    "Somebody asked if we were going down this week. No. We don't go down."] },
  { stage: 'tidied', day: 'Dec 1, 2004', time: '4:55am', title: '1,000,000', body: [
    '1,000,046 as of a minute ago.',
    "There's a party. I'm at the office."], link: { text: SITES.thefb.host, url: SITES.thefb.url } },
  { stage: 'tidied', ending: true, day: 'Dec 1, 2004', time: '5:21am', title: 'Profile pages', body: [
    'Some people said profile pages were loading slowly. Testing one.'], link: { text: ERICA.full, url: SITES.thefb.url + 'person/' + ERICA.id } },
]
