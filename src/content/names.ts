/** Every invented name in the project lives here. Other files only refer to it. */
export interface Named { id: string; first: string; last: string; full: string; short: string; initial: string }
const person = (first: string, last: string): Named => ({
  id: first.toLowerCase(), first, last, full: `${first} ${last}`, short: `${first[0]}. ${last}`, initial: first[0],
})

/** Whose computer it is. */
export const OWNER = person('Mark', 'Zuck')
/** The friend who paid for the server. */
export const PARTNER = person('Eduardo', 'Saver')
export const DEAN = person('Edith', 'Hollis')

export const STUDENTS = {
  imogen: person('Imogen', 'Vale'), desmond: person('Desmond', 'Achebe'), tobias: person('Tobias', 'Renn'),
  june: person('June', 'Okafor'), walt: person('Walt', 'Brannigan'), marisol: person('Marisol', 'Etxeberria'),
  kit: person('Kit', 'Sorensen'), anselm: person('Anselm', 'Price'), noor: person('Noor', 'Haddad'), gil: person('Gil', 'Abernathy'),
}

export const COLLEGE = { name: 'Harward University', short: 'Harward', id: 'harward' }
export const HALLS = { kirkland: 'Kirkland', fenwick: 'Fenwick', marlow: 'Marlow', quill: 'Quill' }
export const ROOM = '3F'
export const ADDRESS = `${HALLS.kirkland} ${ROOM}`

export const OS = { name: 'Lantern', id: 'lantern', full: 'Lantern Linux 3', pocket: 'Lantern Pocket' }
export const APPS = {
  files: 'Home', browser: 'Firebox', terminal: 'Shell', editor: 'Scribe',
  timetable: 'Timetable', chat: 'Messages', trash: 'Trash', about: 'About',
}

const site = (name: string, host: string) => ({ name, host, url: `http://${host}/` })
export const SITES = {
  start: site(APPS.browser, `start.${OS.id}`),
  journal: site(`${OWNER.last.toUpperCase()}, ${OWNER.initial}.`, `${OWNER.id}.${COLLEGE.id}`),
  thefb: site('the[faceb00k]', `thefb.${COLLEGE.id}`),
  registrar: site('Registrar', `registrar.${COLLEGE.id}`),
}
/** The campus site's working name: its folder, bookmark and first draft. */
export const PROJECT = 'thefb'
