import { HALLS, PARTNER, PROJECT, SITES } from './names'
export interface Post { time: string; day: string; title: string; body: string[]; stage: number; ending?: boolean; link?: { text: string; url: string } }
/** Newest last. `stage` is the first story stage at which the post exists. */
export const posts: Post[] = [
  { stage: 0, day: 'Tue', time: '8:13pm', title: 'An outage', body: ["The registrar's site went down eleven minutes after registration opened. Nineteen hundred students, one server, and by the sound of it, one hamster.", 'The official advice is to remain patient. I have never seen that work on a computer.'] },
  { stage: 0, day: 'Tue', time: '9:40pm', title: 'On being told to wait', body: ['Went downstairs. Forty people in the lounge, all refreshing. Nobody knew who else was in their sections. They live on the same staircase.', `${PARTNER.initial} pointed this out. I had noticed it first but he said it first, which people seem to think is the same thing.`] },
  { stage: 0, day: 'Tue', time: '11:42pm', title: 'By breakfast', body: ['I could wait for them to fix it, or I could be finished by breakfast.', `There's a directory on this machine called ${PROJECT}. The front page is index.php and it is not pretty. Yet.`], link: { text: 'It is technically a website.', url: SITES.thefb.url } },
  { stage: 1, day: 'Wed', time: '12:58am', title: 'Tables', body: ['It has a layout now. Anyone who says design is hard has never tried stopping.', 'It also has nobody in it. Every hall keeps its own list. There are four halls. There is one Perl script, import.pl, and it is sitting right there.'] },
  { stage: 2, day: 'Wed', time: '3:20am', title: 'Eight hundred and sixteen', body: [`Three halls opened the door. ${HALLS.quill} had opinions. ${HALLS.quill} also had a side door.`, `${PARTNER.initial} asked if we should have asked. That is a good question for the daytime. All that is left is launch.sh.`] },
  { stage: 3, day: 'Wed', time: '4:55am', title: 'Up', body: ["It's live. I told three people. Three people do not stay three people.", 'I built a thing to show who is awake. It turns out to be everyone.'], link: { text: 'Come in.', url: SITES.thefb.url } },
  { stage: 3, ending: true, day: 'Wed', time: '5:21am', title: 'Quiet', body: ['You would think it would be louder.'] },
]
