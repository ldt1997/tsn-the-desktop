/** Every name in the project lives here, invented or borrowed. Other files only refer to it. */
export interface Named { id: string; first: string; last: string; full: string; short: string; initial: string }
const person = (first: string, last: string): Named => ({
  id: first.toLowerCase(), first, last, full: `${first} ${last}`, short: `${first[0]}. ${last}`, initial: first[0],
})

/** Whose computer it is. */
export const OWNER = person('Mark', 'Zuck')
export const HOME_DIR = `/home/${OWNER.id}`
/** The friend who put up the money. */
export const PARTNER = person('Eduardo', 'Saver')
/** What the owner calls him. Pages other people read use the full name. */
export const NICK = 'Wardo'
export const DEAN = person('Edith', 'Hollis')
/** The breakup that starts it. She never answers. */
export const ERICA = person('Erica', 'Albright')
export const SEAN = person('Sean', 'Park')
export const DUSTIN = person('Dustin', 'Mosk')
/** One of the two rowers, and their friend. They only ever write. */
export const TWIN = person('Cameron', 'Voss')
export const DIVYA = person('Divya', 'Naren')

export const STUDENTS = {
  imogen: person('Imogen', 'Vale'), desmond: person('Desmond', 'Achebe'), tobias: person('Tobias', 'Renn'),
  june: person('June', 'Okafor'), walt: person('Walt', 'Brannigan'), marisol: person('Marisol', 'Etxeberria'),
  kit: person('Kit', 'Sorensen'), anselm: person('Anselm', 'Price'), noor: person('Noor', 'Haddad'), gil: person('Gil', 'Abernathy'),
}

export const COLLEGE = { name: 'Harward University', short: 'Harward', id: 'harward' }
/** The four the film names, spelled as its screenplay spells them. */
export const HOUSES = { kirkland: 'Kirkland', elliot: 'Elliot', lowell: 'Lowell', adams: 'Adams' }
export const ROOM = 'H33'
export const ADDRESS = `${HOUSES.kirkland} ${ROOM}`

/** The film shows KDE 3 on Linux and never says whose Linux. */
export const OS = { name: 'KDE', full: 'Linux, KDE 3', kernel: '2.4.22' }
/** What the machine is called on the network. */
export const HOST = ADDRESS.toLowerCase().replace(' ', '-')
export const APPS = {
  files: 'Home', browser: 'Firebox', terminal: 'Shell', editor: 'Scribe',
  timetable: 'Schedule', chat: 'Messages', trash: 'Trash', about: 'About',
}

const site = (name: string, host: string) => ({ name, host, url: `http://${host}/` })
export const SITES = {
  start: site(APPS.browser, 'localhost'),
  journal: site('Zuckonit', `${OWNER.id}.${COLLEGE.id}`),
  thefb: site('the[faceb00k]', 'fb.com'),
  mash: site('facemash', `facemash.${COLLEGE.id}`),
  board: site('Ad Board', `adboard.${COLLEGE.id}`),
}
/** What the rowers call theirs. */
export const TWINS_SITE = `${COLLEGE.short} Connection`
/** The campus site's working name: its folder, bookmark and first draft. */
export const PROJECT = 'thefb'
/** What he built first, the night she left. */
export const MASH = 'facemash'
