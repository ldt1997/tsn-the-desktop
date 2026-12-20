import { ERICA, HOUSES, OWNER, PARTNER, STUDENTS, type Named } from './names'
/** Fields people left blank are empty strings, and the page leaves them out. */
export interface Person { id: string; name: string; house: string; year: string; studies: string; into: string; looking: string; says: string; friends: string[] }
const p = (who: Named, house: string, year: string, studies: string, into: string, looking: string, says: string, friends: string[]): Person => ({ id: who.id, name: who.full, house, year, studies, into, looking, says, friends })
export const people: Person[] = [
  p(OWNER, HOUSES.kirkland, '2006', 'Computer Science', 'PHP, Apache, fencing', "people to tell me what's broken", 'It works. You can stop checking.', [PARTNER.id]),
  p(PARTNER, HOUSES.kirkland, '2006', 'Economics', 'weather, chess, the Phoenix', 'Friendship', 'Ask me about advertising.', [OWNER.id, STUDENTS.imogen.id, STUDENTS.desmond.id, STUDENTS.june.id]),
  p(STUDENTS.imogen, HOUSES.elliot, '2005', 'History', 'crew, the Pogues, sleeping', 'Friendship', "if you want breakfast after practice i'm in the dining hall at 7:15", [PARTNER.id, STUDENTS.june.id]),
  p(STUDENTS.desmond, HOUSES.lowell, '2004', 'Physics', 'trombone, band, Feynman', 'Friendship', 'Does anyone have a printer that works. Thesis is due in March.', [PARTNER.id, STUDENTS.walt.id]),
  p(STUDENTS.tobias, HOUSES.adams, '2006', 'Philosophy', '', '', 'Please take my picture down.', []),
  p(STUDENTS.june, HOUSES.elliot, '2006', 'Undeclared', 'dancing, Outkast, The O.C.', 'Friendship, Dating', 'hiiii i love this!! someone tell me what knocking does', [STUDENTS.imogen.id, PARTNER.id, STUDENTS.marisol.id]),
  p(STUDENTS.walt, HOUSES.lowell, '2004', 'Earth Sciences', 'hiking, maps, Red Sox', 'Friendship', 'This is the year.', [STUDENTS.desmond.id]),
  p(STUDENTS.marisol, HOUSES.adams, '2005', 'English', 'theater, Sondheim, Almodóvar', 'Friendship', "come see Company on the mainstage, i'm in the chorus but still", [STUDENTS.june.id, STUDENTS.kit.id]),
  p(STUDENTS.kit, HOUSES.kirkland, '2006', 'Music', 'piano, Radiohead', 'Whatever', "to whoever complained about the piano: it's a common room", [STUDENTS.marisol.id]),
  p(STUDENTS.anselm, HOUSES.elliot, '2004', 'Classics', 'Latin, squash', 'Friendship', '', []),
  p(STUDENTS.noor, HOUSES.lowell, '2006', 'Chemistry', 'pre-med, soccer, The West Wing', 'Study group', 'I have orgo until May. Do not ask me to do things.', [STUDENTS.walt.id, STUDENTS.june.id]),
  p(ERICA, 'BU', '2006', '', '', '', '', []),
  p(STUDENTS.gil, HOUSES.adams, '2005', 'Mathematics', 'poker, Rounders, problem sets', 'Friendship', 'Home game Thursdays, Adams basement. $5 buy-in.', [STUDENTS.tobias.id]),
]
/** What happens when the owner sends someone a friend request. Hardly anybody writes back. */
export const answers: Record<string, { yes: boolean; text?: string }> = {
  [STUDENTS.imogen.id]: { yes: true },
  [STUDENTS.desmond.id]: { yes: true, text: 'Do you own a printer?' },
  [STUDENTS.tobias.id]: { yes: false, text: 'You already came in once without asking.' },
  [STUDENTS.june.id]: { yes: true, text: 'sure!! who is this?' },
  [STUDENTS.walt.id]: { yes: true },
  [STUDENTS.marisol.id]: { yes: true },
  [STUDENTS.kit.id]: { yes: true },
  [STUDENTS.anselm.id]: { yes: false },
  [STUDENTS.noor.id]: { yes: true },
  [STUDENTS.gil.id]: { yes: false },
}
/** The field that was missing until February. Not everybody fills it in. */
export const status: Record<string, string> = {
  [OWNER.id]: 'Next question', [PARTNER.id]: 'Single',
  [STUDENTS.imogen.id]: 'In a relationship', [STUDENTS.desmond.id]: 'Single',
  [STUDENTS.june.id]: 'Single', [STUDENTS.walt.id]: 'In a relationship', [STUDENTS.marisol.id]: 'Single', [STUDENTS.kit.id]: 'Single',
  [STUDENTS.noor.id]: "It's complicated", [STUDENTS.gil.id]: 'Single',
}
export const houses = Object.values(HOUSES)
