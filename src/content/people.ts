import { ERICA, HALLS, OWNER, PARTNER, ROOM, STUDENTS, type Named } from './names'
export interface Person { id: string; name: string; hall: string; year: string; studies: string; into: string; looking: string; says: string; doors: string[] }
const p = (who: Named, hall: string, year: string, studies: string, into: string, looking: string, says: string, doors: string[]): Person => ({ id: who.id, name: who.full, hall, year, studies, into, looking, says, doors })
export const people: Person[] = [
  p(OWNER, HALLS.kirkland, '2006', 'Computer Science', 'being finished, being right', 'nothing, thank you', 'It works. You can stop checking.', [PARTNER.id]),
  p(PARTNER, HALLS.kirkland, '2006', 'Economics', 'weather, chess, the Phoenix', 'an advertiser. one', 'Co-founder. CFO. It says so at the bottom.', [OWNER.id, STUDENTS.imogen.id, STUDENTS.desmond.id, STUDENTS.june.id]),
  p(STUDENTS.imogen, HALLS.fenwick, '2005', 'History', 'rowing, not rowing', 'a fourth for anything', 'Up at five. Not by choice.', [PARTNER.id, STUDENTS.june.id]),
  p(STUDENTS.desmond, HALLS.marlow, '2004', 'Physics', 'brass bands', 'a working printer', 'If it is toner I will cry.', [PARTNER.id, STUDENTS.walt.id]),
  p(STUDENTS.tobias, HALLS.quill, '2006', 'Philosophy', 'doors, closed', 'whoever made the last one', 'I joined to check which photo you used.', []),
  p(STUDENTS.june, HALLS.fenwick, '2007', 'Undeclared, loudly', 'everything before noon', 'her section for LING 12', 'Is this thing for homework?', [STUDENTS.imogen.id, PARTNER.id, STUDENTS.marisol.id]),
  p(STUDENTS.walt, HALLS.marlow, '2004', 'Geology', 'rocks. yes, really', 'rocks', 'Ask me about the rocks.', [STUDENTS.desmond.id]),
  p(STUDENTS.marisol, HALLS.quill, '2005', 'Theatre', 'understudying', 'one person to get sick', 'Break a leg. I mean it.', [STUDENTS.june.id, STUDENTS.kit.id]),
  p(STUDENTS.kit, HALLS.kirkland, '2007', 'Music', `the ${ROOM} piano, 3am`, `forgiveness from ${ROOM}`, 'Sorry about the piano.', [STUDENTS.marisol.id]),
  p(STUDENTS.anselm, HALLS.fenwick, '2004', 'Classics', 'ruins', 'ART 107 notes to sell', 'Some of us did the reading.', []),
  p(STUDENTS.noor, HALLS.marlow, '2006', 'Chemistry', 'fire, supervised', 'a supervisor', 'The alarm was a drill. Mostly.', [STUDENTS.walt.id, STUDENTS.june.id]),
  p(ERICA, 'BU', '2006', 'Undecided. On purpose', 'finishing her sentences', 'nobody in particular', 'No, I would not say I know him.', []),
  p(STUDENTS.gil, HALLS.quill, '2005', 'Mathematics', 'odds', 'MATH 230 study group', 'You will probably like me.', [STUDENTS.tobias.id]),
]
/** What happens when the owner asks someone to leave their door open. */
export const answers: Record<string, { open: boolean; text: string }> = {
  [STUDENTS.imogen.id]: { open: true, text: 'Open after practice. Closed during practice. Practice is always.' },
  [STUDENTS.desmond.id]: { open: true, text: 'Yes. Do you own a printer?' },
  [STUDENTS.tobias.id]: { open: false, text: 'You already came in once without asking.' },
  [STUDENTS.june.id]: { open: true, text: 'Sure!! Who is this?' },
  [STUDENTS.walt.id]: { open: true, text: 'It is propped open with a rock.' },
  [STUDENTS.marisol.id]: { open: true, text: 'Enter, stage left.' },
  [STUDENTS.kit.id]: { open: true, text: 'You can hear the piano either way.' },
  [STUDENTS.anselm.id]: { open: false, text: 'Do the reading first.' },
  [STUDENTS.noor.id]: { open: true, text: 'Keep it open. For the smoke.' },
  [STUDENTS.gil.id]: { open: false, text: 'It was always going to be about fifty-fifty.' },
}
/** The field that was missing until February. */
export const status: Record<string, string> = {
  [OWNER.id]: 'Next question', [PARTNER.id]: 'Single (must remember to change this)', [ERICA.id]: 'Not your business',
  [STUDENTS.imogen.id]: 'Asleep by nine', [STUDENTS.desmond.id]: 'In a relationship, with a thesis', [STUDENTS.tobias.id]: 'Declined to state',
  [STUDENTS.june.id]: 'Single!!', [STUDENTS.walt.id]: 'Solid', [STUDENTS.marisol.id]: 'Understudy', [STUDENTS.kit.id]: "It's complicated (the piano)",
  [STUDENTS.anselm.id]: 'Unrequited', [STUDENTS.noor.id]: 'Volatile', [STUDENTS.gil.id]: 'Even odds',
}
export const halls = Object.values(HALLS)
