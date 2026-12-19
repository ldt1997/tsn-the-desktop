export interface Person { id: string; name: string; hall: string; year: string; studies: string; into: string; looking: string; says: string; doors: string[] }
const p = (id: string, name: string, hall: string, year: string, studies: string, into: string, looking: string, says: string, doors: string[]): Person => ({ id, name, hall, year, studies, into, looking, says, doors })
export const people: Person[] = [
  p('theo', 'Theo Lindqvist', 'Ashdown', '2006', 'Computer Science', 'being finished', 'nothing, thank you', 'It works. You can stop checking.', ['priya']),
  p('priya', 'Priya Raman', 'Ashdown', '2006', 'Economics', 'long dinners, short emails', 'a receipt', 'Somebody has to read the bill.', ['theo', 'imogen', 'desmond', 'june']),
  p('imogen', 'Imogen Vale', 'Fenwick', '2005', 'History', 'rowing, not rowing', 'a fourth for anything', 'Up at five. Not by choice.', ['priya', 'june']),
  p('desmond', 'Desmond Achebe', 'Marlow', '2004', 'Physics', 'brass bands', 'a working printer', 'If it is toner I will cry.', ['priya', 'walt']),
  p('tobias', 'Tobias Renn', 'Quill', '2006', 'Philosophy', 'doors, closed', 'whoever did this', 'Who put me on here?', []),
  p('june', 'June Okafor', 'Fenwick', '2007', 'Undeclared, loudly', 'everything before noon', 'her section for LING 12', 'Is this thing for homework?', ['imogen', 'priya', 'marisol']),
  p('walt', 'Walt Brannigan', 'Marlow', '2004', 'Geology', 'rocks. yes, really', 'rocks', 'Ask me about the rocks.', ['desmond']),
  p('marisol', 'Marisol Etxeberria', 'Quill', '2005', 'Theatre', 'understudying', 'one person to get sick', 'Break a leg. I mean it.', ['june', 'kit']),
  p('kit', 'Kit Sorensen', 'Ashdown', '2007', 'Music', 'the 3F piano, 3am', 'forgiveness from 3F', 'Sorry about the piano.', ['marisol']),
  p('anselm', 'Anselm Price', 'Fenwick', '2004', 'Classics', 'ruins', 'ART 107 notes to sell', 'Some of us did the reading.', []),
  p('noor', 'Noor Haddad', 'Marlow', '2006', 'Chemistry', 'fire, supervised', 'a supervisor', 'The alarm was a drill. Mostly.', ['walt', 'june']),
  p('gil', 'Gil Abernathy', 'Quill', '2005', 'Mathematics', 'odds', 'MATH 230 study group', 'You will probably like me.', ['tobias']),
]
/** What happens when Theo asks someone to leave their door open. */
export const answers: Record<string, { open: boolean; text: string }> = {
  imogen: { open: true, text: 'Open after practice. Closed during practice. Practice is always.' },
  desmond: { open: true, text: 'Yes. Do you own a printer?' },
  tobias: { open: false, text: 'You already came in once without asking.' },
  june: { open: true, text: 'Sure!! Who is this?' },
  walt: { open: true, text: 'It is propped open with a rock.' },
  marisol: { open: true, text: 'Enter, stage left.' },
  kit: { open: true, text: 'You can hear the piano either way.' },
  anselm: { open: false, text: 'Do the reading first.' },
  noor: { open: true, text: 'Keep it open. For the smoke.' },
  gil: { open: false, text: 'It was always going to be about fifty-fifty.' },
}
export const halls = ['Ashdown', 'Fenwick', 'Marlow', 'Quill']
