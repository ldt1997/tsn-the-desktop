import { beforeEach, expect, test, vi } from 'vitest'
import type { Stage } from './stage'
const mem = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) })
vi.stubGlobal('innerWidth', 1280); vi.stubGlobal('innerHeight', 800); vi.stubGlobal('window', globalThis)
const names = await import('../content/names')
const { ERICA, HOUSES, MASH, OWNER, PARTNER, PROJECT, STUDENTS } = names
const { LONG, useStory } = await import('./store')
const { STAGES, stageOf, stages } = await import('./stage')
const { loginTime, nightTime, members } = await import('./clock')
const { beats, nextBeat } = await import('./beats')
const { after, leadOf, nextStep, onLead, pastLead, taskShown } = await import('./steps')
const { run, complete } = await import('../apps/shell')
const { HOME, PARTIAL_CREDIT, TRASH, list, read, resolve, paths } = await import('../content/fs')
const { daysOf, slots, weeksAt, thisWeek } = await import('../content/timetable')
const { posts } = await import('../content/blog')
const { inbox, letters } = await import('../content/mail')
const { mailCommand, openMail, unopened } = await import('../apps/mail')
const { friendsOf } = await import('../sites/Erica')
const { journalPage, timeline } = await import('../sites/Journal')
const { answers, people, status } = await import('../content/people')
const { clampPos, resizeRect, useWM } = await import('../system/windows')
const M = `${HOME}/${MASH}`, C = `${HOME}/${PROJECT}`, at = new Date(2003, 9, 28, 23, 42)
const s = () => useStory.getState()
const sh = (l: string, cwd = C) => run(l, cwd, s(), at, [])
const text = (l: string, cwd = C) => sh(l, cwd).out.map(o => o.text).join('\n')
const steps: Record<Stage, () => void> = { start: () => {}, imported: () => s().finishImport(), sourceRead: () => s().readSource(), launched: () => s().launch(), expanded: () => s().expand(), tidied: () => s().tidy(), later: () => { s().setCredit('left'); s().ask(ERICA.id); for (let i = 0; i < LONG; i++) s().look() } }
/** The letter and the airport have come in. */
const heard = () => useStory.setState({ seen: [...s().seen, 'letter', 'summer'], pending: [] })
const upTo = (stage: Stage) => STAGES.slice(0, STAGES.indexOf(stage) + 1)
const to = (stage: Stage) => upTo(stage).forEach(n => steps[n]())
beforeEach(() => { s().reset(); s().login() })

test('the story advances only in order', () => {
  s().readSource(); s().launch(); s().expand(); s().tidy(); s().setCredit('left'); expect(stageOf(s())).toBe('start'); expect(s().credit).toBeNull()
  expect(sh('./import.pl', M).effect).toBe('import'); to('imported'); expect(stageOf(s())).toBe('imported')
  expect(sh('sh launch.sh').effect).toBeUndefined(); expect(sh('cat index.php').effect).toBe('source'); s().readSource(); expect(stageOf(s())).toBe('sourceRead')
  expect(sh('sh expand.sh').effect).toBeUndefined(); expect(sh('./launch.sh').effect).toBe('launch'); s().launch(); expect(stageOf(s())).toBe('launched')
  s().setCredit('left'); expect(s().credit).toBeNull()
  expect(sh('./expand.sh').effect).toBe('expand'); s().expand(); expect(stageOf(s())).toBe('expanded')
  s().setCredit('left'); expect(s().credit).toBeNull(); heard(); expect(sh('./tidy.sh').effect).toBe('tidy'); s().tidy(); expect(stageOf(s())).toBe('tidied'); expect(sh('sh tidy.sh').effect).toBeUndefined()
})
test('dates follow the film: one night, a winter, a launch, a million', () => {
  expect(STAGES.map(n => nightTime(n, 0).toDateString())).toEqual(['Tue Oct 28 2003', 'Sun Jan 11 2004', 'Wed Feb 04 2004', 'Wed Feb 04 2004', 'Tue Nov 30 2004', 'Wed Dec 01 2004', 'Tue Jan 13 2009'])
  const when = posts.map(p => +new Date(`${p.day} ${p.time.replace(/(am|pm)/, ' $1')}`))
  expect(when).toEqual([...when].sort((a, b) => a - b))
  posts.forEach((p, i) => { if (!p.ending) expect(when[i]).toBeLessThanOrEqual(+nightTime(p.stage, 0)) })
})
test('the second site does not exist on the first night', () => {
  expect(read(C + '/footer.inc', s())).toBeNull(); expect(list(HOME, s())).not.toContain(PROJECT + '/'); expect(text('ls', HOME)).not.toContain(PROJECT)
  to('imported'); expect(list(HOME, s())).toContain(PROJECT + '/'); expect(text('cat expand.sh')).toMatch(/No such/)
})
test('both names launch; his is removed later and only half returns', () => {
  const f = () => read(C + '/footer.inc', s())!
  to('launched'); expect(f()).toContain(PARTNER.full); expect(text('cvs log footer.inc')).not.toContain('18:40')
  s().expand(); expect(f()).toContain(PARTNER.full); expect(text('cvs log footer.inc')).not.toContain('18:40')
  s().tidy(); expect(f()).not.toContain(PARTNER.first); expect(text('cvs log footer.inc')).toContain('18:40')
  expect(slots('nov29', s()).find(x => x.kind === 'p')?.note).toBe('still on?')
  s().setCredit('help'); s().setCredit('left'); expect(s().credit).toBe('help')
  expect(nightTime('tidied', s().stageAt).getMinutes()).toBe(21); expect(f()).toContain(PARTIAL_CREDIT); expect(f()).not.toContain('Co-Founder'); expect(text('cvs log footer.inc')).toContain('correct title')
  expect(slots('nov29', s()).find(x => x.kind === 'p')?.note).toBe(`removed by ${PARTNER.id}`)
})
test('the poem sits in the literature slot, above the dinner he gave up', () => {
  const thu = () => slots('nov17', s()).filter(x => x.day === 3)
  expect(thu().find(x => x.text === 'LIT 12')?.note).toContain('Alexander Pushkin'); to('imported'); expect(thu().find(x => x.kind === 'p')?.note).toBe('moved')
})
const land = () => { while (s().pending.length) s().deliver() }
test('a beat plays once, is dated, and takes one reply', () => {
  s().playBeat('open'); s().playBeat('open'); expect(s().chat).toHaveLength(2); expect(s().chat[0].from).toBe('date'); expect(s().unread).toBe(1)
  s().reply(0); s().reply(0); expect(s().chat).toHaveLength(3); expect(s().awaiting).toBeNull()
})
test('every beat but the endings belongs to exactly one stage', () => {
  for (const n of STAGES) { s().reset(); s().login(); to(n); for (const b of beats) if (!['help', 'left', 'expand', 'out'].includes(b.id)) expect(b.when(s())).toBe(b.stage === n) }
})
test('the film keeps its order: formula, name, request', () => {
  expect(read(M + '/rank.txt', s())).toBeNull(); to('imported'); expect(read(M + '/rank.txt', s())).toContain('window')
  const spelled = 'spelling of my own name'; expect(text('cvs log footer.inc')).not.toContain(spelled)
  s().readSource(); s().launch(); expect(text('cvs log footer.inc')).toContain(spelled); expect(text('who')).toContain(PARTNER.id)
  s().expand(); expect(text('who')).not.toContain(PARTNER.id)
  for (const b of beats) for (const l of [...b.lines, ...b.replies.flatMap(r => r.them)]) expect(typeof l === 'string' ? l : l.me).not.toMatch(/\.(php|inc|txt|sh|pl)\b/)   // directions belong to the note
})
test('small finds turn up when they should and not before', () => {
  expect(text('finger eduardo')).toMatch(/no such user/); expect(text('finger mark')).toContain('No Plan')
  to('imported'); const early = text('finger eduardo'); expect(early).toContain('Plan:'); to('launched'); expect(text('finger eduardo')).not.toBe(early)
  const gates = () => slots('feb2', s()).some(x => x.text.includes('Gates'))
  expect(read(HOME + '/notes/crimson.txt', s())).toBeNull(); expect(read(C + '/ledger.csv', s())).not.toContain('not cashed'); expect(gates()).toBe(false)
  s().expand(); s().tidy(); expect(text('finger eduardo')).toMatch(/no such user/); expect(read(HOME + '/notes/crimson.txt', s())).toContain('he fed it chicken')
  expect(read(C + '/ledger.csv', s())).toContain('not cashed'); expect(gates()).toBe(true)
})
test('the mailbox fills with the story and he has read none of it', () => {
  expect(sh('mail').effect).toBe('mail'); expect(letters.map(l => l.at)).toEqual(letters.map(l => l.at).sort())
  for (const n of STAGES) {
    s().reset(); s().login(); to(n); const box = inbox(s())
    expect(box.length).toBe(letters.filter(l => upTo(n).includes(l.stage)).length); expect(box.length).toBeGreaterThan(0)
    for (const l of box) { expect(+new Date(l.at)).toBeLessThan(+nightTime(n, 0)); expect(l.from + l.body).not.toContain(ERICA.first) }
    const before = upTo(n).at(-2)
    if (before) for (const l of box.filter(l => l.stage === n)) expect(+new Date(l.at)).toBeGreaterThan(+nightTime(before, 0))
  }
  let r = openMail(s(), unopened); expect(r.out[1]).toContain(`${letters.length} unread`)
  r = mailCommand('', s(), r.next); expect(r.out[0]).toBe('Message 1:'); r = mailCommand('', s(), r.next); expect(r.out[0]).toBe('Message 2:')
  expect(mailCommand('99', s(), r.next).out[0]).toMatch(/Invalid/); expect(mailCommand('ls', s(), r.next).out[0]).toMatch(/Unknown/)
  r = mailCommand('q', s(), r.next); expect(r.next.open).toBe(false); expect(openMail(s(), r.next).out[1]).toContain(`${letters.length - 2} unread`)
})
test('her friend count moves by one, only for someone who keeps looking', () => {
  to('tidied'); s().look(); expect(s().looks).toBe(0); s().ask(ERICA.id)
  expect(friendsOf(s().looks)).toBe(570); for (let i = 0; i < LONG / 2; i++) s().look(); expect(friendsOf(s().looks)).toBe(571)
})
test('years go by only for someone who never stops looking, and only once the story is over', () => {
  const paper = () => read(TRASH + '/lit12_pushkin.txt', s()), foot = () => read(C + '/footer.inc', s())!
  to('tidied'); s().ask(ERICA.id); for (let i = 0; i < LONG * 2; i++) s().look(); expect(stageOf(s())).toBe('tidied')
  s().reset(); s().login(); to('tidied'); s().setCredit('help'); s().write('late', 'one'); s().ask(ERICA.id)
  for (let i = 1; i < LONG; i++) s().look()
  expect(friendsOf(s().looks)).toBe(571); expect(stageOf(s())).toBe('tidied'); expect(paper()).toBeNull(); const kept = list(TRASH, s()).length
  s().look(); expect(stageOf(s())).toBe('later'); expect(list(TRASH, s())).toHaveLength(kept + 1); expect(paper()).toContain('Sorry this is late.'); expect(paper()).not.toMatch(new RegExp(`${PARTNER.first}|${ERICA.first}`, 'i'))
  expect(foot()).toContain(`${PARTNER.full}, Co-Founder`); expect(foot()).not.toContain('Former'); expect(text('cvs log footer.inc')).toContain('per agreement')
  expect(nextStep(s()).id).toBe('wait'); expect(timeline('later', true, s().entries).filter(e => e.title === 'late')).toHaveLength(1)
})
test('staying on her page does the same as reloading it, and no sooner', () => {
  to('tidied'); s().ask(ERICA.id); s().moveOn(); expect(stageOf(s())).toBe('tidied')
  s().reset(); s().login(); to('tidied'); s().setCredit('left'); s().moveOn(); expect(stageOf(s())).toBe('tidied')
  s().ask(ERICA.id); s().moveOn(); expect(stageOf(s())).toBe('later')
})
test('shell paths, errors and completion', () => {
  to('imported')
  expect(resolve(C, '../notes')).toBe(HOME + '/notes'); expect(resolve(C, '~')).toBe(HOME); expect(resolve('/', '../..')).toBe('/')
  expect(sh('cd ..').cwd).toBe(HOME); expect(sh('cd').cwd).toBe(HOME); expect(sh('cd nope').cwd).toBeUndefined()
  expect(text('cat nope')).toMatch(/No such/); expect(text('cat old')).toMatch(/directory/); expect(text('frob')).toMatch(/not found/)
  expect(text('ls', HOME)).not.toContain('.trash'); expect(text('ls -a', HOME)).toContain('.trash')
  expect(text('date')).toContain('23:42'); expect(complete('cat le', C, s())).toBe('cat ledger.csv '); expect(complete('cd ol', C, s())).toBe('cd old/')
})
test('visitor entries stay in order and in bounds', () => {
  s().write('', '   '); expect(s().entries).toHaveLength(0)
  s().write('', 'x'.repeat(900)); expect(s().entries[0].body).toHaveLength(600); expect(s().entries[0].title).toBe('(no subject)')
  to('tidied'); s().setCredit('left'); s().write('late', 'one')
  const all = timeline('tidied', true, s().entries); expect(all.at(-1)!.title).toBe('late'); expect(all[3].body).toHaveLength(600)
})
test('friend requests only go out once the site is up, and only once', () => {
  s().ask(STUDENTS.june.id); expect(s().asked).toEqual([])
  to('launched'); s().ask(STUDENTS.june.id); s().ask(STUDENTS.june.id); expect(s().asked).toEqual([STUDENTS.june.id])
  for (const p of people) { if (![OWNER.id, PARTNER.id, ERICA.id].includes(p.id)) expect(answers[p.id]).toBeDefined(); if (status[p.id] !== undefined) expect(status[p.id]).toBeTruthy() }
  expect(answers[ERICA.id]).toBeUndefined()
})
test('content has no dead ends at any stage', () => {
  for (const n of STAGES) {
    s().reset(); s().login(); to(n)
    expect(list(TRASH, s()).length).toBeGreaterThanOrEqual(3)
    expect(weeksAt(s()).map(w => w.id)).toContain(thisWeek(s()))
    for (const w of weeksAt(s())) { expect(w.label).toBe(`${daysOf(w)[0]} – ${daysOf(w)[4]}, ${w.label.slice(-4)}`); const c = slots(w.id, s()).map(x => `${x.day}-${x.row}`); expect(new Set(c).size).toBe(c.length) }
    const led = read(C + '/ledger.csv', s())
    if (led) { const rows = led.split('\n').filter(r => /^2004|^total/.test(r)).map(r => +r.split(',').at(-2)!); expect(rows.slice(0, -1).reduce((a, b) => a + b)).toBeCloseTo(rows.at(-1)!) }
  }
  for (const p of paths) expect(read(p, s())).toBeTruthy()
  for (const p of people) for (const d of p.friends) expect(people.some(x => x.id === d)).toBe(true)
  expect(read(M + '/import.pl', s())).toContain(HOUSES.adams)
})
test('clock, members and window bounds stay in range', () => {
  expect(nightTime('start', 1, 1e12).getHours()).toBe(0); expect(nightTime('start', 0).getMinutes()).toBe(42)
  expect(members('launched', 1, 1)).toBe(people.length - 1); expect(members('launched', 1, 1e12)).toBe(650); expect(members('imported', 1)).toBe(2); expect(members('expanded', 1, 1e12)).toBeLessThan(1e6); expect(members('tidied', 1, 1)).toBeGreaterThan(1e6)
  expect(clampPos(-9999, -50, 400, 1280, 800)).toEqual({ x: -310, y: 0 })
  expect(resizeRect({ x: 100, y: 100, w: 400, h: 300 }, 'nw', 999, 999)).toEqual({ x: 240, y: 230, w: 260, h: 170 })
})
test('following only the hints finishes the story', () => {
  const done: string[] = []
  for (let i = 0; i < 5; i++) {
    if (i === 4) heard()
    const step = nextStep(s()), r = run(step.cmd!, step.dir, s(), at, [])
    done.push(step.id); expect(r.effect).toBe(['import', 'source', 'launch', 'expand', 'tidy'][i])
    if ('file' in step.go) expect(read(step.go.file, s())).toBeTruthy()
    steps[STAGES[i + 1]]()
  }
  const credit = nextStep(s()); expect(credit.id).toBe('credit'); expect(text(credit.cmd!, credit.dir)).toContain('18:40')
  s().setCredit('left'); expect(nextStep(s()).id).toBe('ask'); s().ask(ERICA.id); expect(nextStep(s()).id).toBe('wait')
})
test('the note leads somewhere before it gives the task, and never blocks it', () => {
  const { SITES } = names
  let step = nextStep(s()); expect(taskShown(step, s().revealed)).toBe(false)
  expect(onLead(step.leads![0], 'browser', SITES.journal.url + 'journal')).toBe(true); expect(onLead(step.leads![0], 'chat', SITES.journal.url)).toBe(false); expect(onLead(step.leads![0], 'browser', SITES.mash.url)).toBe(false)
  expect(run(step.cmd!, step.dir, s(), at, []).effect).toBe('import')
  s().reveal(step.id); expect(taskShown(step, s().revealed)).toBe(true)
  to('imported'); step = nextStep(s()); expect(taskShown(step, s().revealed)).toBe(false)
  s().readSource(); expect(taskShown(nextStep(s()), s().revealed)).toBe(true)
  s().launch(); expect(onLead(nextStep(s()).leads!.at(-1)!, 'chat', '')).toBe(true); s().expand(); expect(taskShown(nextStep(s()), s().revealed)).toBe(false)
})
const turn = () => { const step = nextStep(s()); s().reveal(after(step, leadOf(step, s().revealed)!)) }
test('getting to her page before the note does is enough', () => {
  to('tidied'); s().setCredit('left'); const step = nextStep(s()), lead = leadOf(step, s().revealed)!, hers = names.SITES.thefb.url + 'person/' + ERICA.id
  expect(step.id).toBe('ask'); expect(pastLead(lead, 'browser', hers)).toBe(true); expect(pastLead(lead, 'chat', hers)).toBe(false); expect(pastLead(lead, 'browser', names.SITES.journal.url)).toBe(false)
  expect(pastLead(leadOf(nextStep({ ...s(), expanded: false, tidied: false, credit: null }), null)!, 'browser', hers)).toBe(false)
})
test('several leads take their turns, then the task', () => {
  to('imported'); expect(leadOf(nextStep(s()), s().revealed)?.site).toBe(names.SITES.board.url)
  turn(); expect(leadOf(nextStep(s()), s().revealed)?.site).toBe(names.SITES.thefb.url); turn(); expect(taskShown(nextStep(s()), s().revealed)).toBe(true)
})
test('leads have names of their own, and an unknown one starts the step again', () => {
  for (const n of STAGES) { s().reset(); s().login(); to(n); const ids = (nextStep(s()).leads ?? []).map(l => l.id); expect(new Set(ids).size).toBe(ids.length) }
  s().reset(); s().login(); to('launched'); const step = nextStep(s()); expect(leadOf(step, 'expand:2')).toBe(step.leads![0]); expect(leadOf(step, 'expand:tell')?.id).toBe('tell')
})
test('expanding comes from not finding her', () => {
  to('launched'); s().playBeat('launched'); land(); s().reply(0); land(); turn(); expect(nextBeat(s())).toBeUndefined()
  expect(leadOf(nextStep(s()), s().revealed)?.site).toContain('person/' + ERICA.id); turn(); expect(nextBeat(s())?.id).toBe('expand')
  const talk = leadOf(nextStep(s()), s().revealed)!; expect(talk.until!(s())).toBe(false)
  s().playBeat('expand'); expect(talk.until!(s())).toBe(false); land(); s().reply(0); expect(talk.until!(s())).toBe(false); land(); expect(talk.until!(s())).toBe(true)
})
test('the footer waits for him to finish', () => {
  to('expanded'); s().playBeat('letter'); land(); s().playBeat('summer'); land(); expect(nextStep(s()).note.join()).toContain('"the"'); expect(nextBeat(s())).toBeUndefined()
  s().tidy(); expect(nextBeat(s())).toBeUndefined(); expect(leadOf(nextStep(s()), s().revealed)?.site).toBe(names.SITES.thefb.url); turn(); expect(nextBeat(s())?.id).toBe('out')   // he looks before he hears about it
  const talk = leadOf(nextStep(s()), s().revealed)!
  s().playBeat('out'); land(); expect(talk.until!(s())).toBe(false); s().reply(1); land(); expect(talk.until!(s())).toBe(true)
  turn(); expect(taskShown(nextStep(s()), s().revealed)).toBe(true)
})
test('nothing is tidied before the letter and the airport have come in', () => {
  const held = () => { const r = sh('sh tidy.sh'); expect(r.effect).toBeUndefined(); expect(r.out[0].text).toContain('new messages') }
  to('expanded'); held(); expect(nextBeat(s())?.id).toBe('letter'); s().playBeat('letter'); held(); land(); held()
  expect(nextBeat(s())?.id).toBe('summer'); s().playBeat('summer'); held(); land(); expect(sh('sh tidy.sh').effect).toBe('tidy')
})
test('the note does not ask for the tidying before he has said it all', () => {
  to('expanded'); const lead = leadOf(nextStep(s()), s().revealed)!, waiting = () => expect(lead.until!(s())).toBe(false)
  expect(lead.hold).toBe(true); waiting(); s().playBeat('letter'); waiting(); land(); waiting()
  s().playBeat('summer'); waiting(); s().deliver(); waiting(); s().deliver(); expect(s().chat.at(-1)!.text).toBe('did you forget?'); expect(lead.until!(s())).toBe(true)
  turn(); expect(taskShown(nextStep(s()), s().revealed)).toBe(true); expect(nextStep(s()).cmd).toBe('sh tidy.sh')
})
test('tidying up drops the "the" and, two lines later, a name', () => {
  to('expanded'); heard(); expect(read(C + '/header.inc', s())).toContain(names.SITES.thefb.name); const out = sh('sh tidy.sh').out
  expect(out.filter(o => o.tone === 'hot').map(o => o.text.trim())).toEqual([`- ${PARTNER.full}, Co-Founder and CFO`])
  s().tidy(); expect(read(C + '/header.inc', s())).not.toContain(names.SITES.thefb.name); expect(text('cvs log header.inc')).toContain('18:40')
})
test('a save from before the tidying keeps its place', async () => {
  to('tidied'); s().setCredit('left'); s().write('late', 'one'); const { tidied: _, ...old } = JSON.parse(mem.get('lantern-night')!).state
  mem.set('lantern-night', JSON.stringify({ version: 4, state: { ...old, entries: [{ ...old.entries[0], stage: 5 }] } })); await useStory.persist.rehydrate()
  expect(stageOf(s())).toBe('tidied'); expect(s().credit).toBe('left'); expect(timeline('tidied', true, s().entries).at(-1)!.title).toBe('late')
  mem.set('lantern-night', JSON.stringify({ version: 4, state: { ...old, expanded: false, credit: null, entries: [] } })); await useStory.persist.rehydrate(); expect(stageOf(s())).toBe('launched')
})
test('there is a row for every stage, and the clock never runs into the next one', () => {
  expect(Object.keys(stages)).toEqual([...STAGES])
  STAGES.forEach((n, i) => {
    const row = stages[n], end = nightTime(n, 1, 1e12), next = STAGES[i + 1]
    expect(+end - +nightTime(n, 0)).toBe(row.cap * 60000); if (next) expect(+end).toBeLessThan(+nightTime(next, 0))
    expect(row.log).toMatch(/^\[\d\d:\d\d:\d\d\] httpd: /); expect(row.login).toMatch(/^\d\d:\d\d$/); expect(row.members(1e6)).toBeGreaterThanOrEqual(row.members(0))
    s().reset(); s().login(); to(n); expect(stageOf(s())).toBe(n); expect(weeksAt(s()).map(w => w.id)).toContain(row.week)
  })
})
test('entries saved by number find the same place by name', async () => {
  to('tidied'); s().setCredit('left'); s().write('x', 'one'); const now = JSON.parse(mem.get('lantern-night')!); expect(now.version).toBe(9); expect(now.state.entries[0].stage).toBe('ending')
  const load = async (version: number, stage: unknown[], state = {}) => {
    mem.set('lantern-night', JSON.stringify({ version, state: { ...now.state, ...state, entries: stage.map(n => ({ ...now.state.entries[0], stage: n, title: `n${n}` })) } })); await useStory.persist.rehydrate()
    return s().entries.map(e => e.stage)
  }
  const five = ['start', 'imported', 'sourceRead', 'launched', 'expanded', 'tidied', 'ending']
  expect(await load(5, [0, 1, 2, 3, 4, 5, 6])).toEqual(five); expect(JSON.parse(mem.get('lantern-night')!).version).toBe(9)
  expect(timeline(stageOf(s()), true, s().entries).filter(e => /^n\d$/.test(e.title)).map(e => e.title)).toEqual(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'])
  expect(await load(5, [0, 6], { later: true })).toEqual(['start', 'ending']); expect(stageOf(s())).toBe('later')
  expect(await load(5, [0, 1], { launched: false, expanded: false, tidied: false, credit: null })).toEqual(['start', 'imported']); expect(stageOf(s())).toBe('sourceRead')
  // Version 4 went straight from expanding to the choice, and its flag for the tidying did not exist.
  expect(await load(4, [0, 1, 2, 3, 4, 5], { tidied: undefined })).toEqual(['start', 'imported', 'sourceRead', 'launched', 'tidied', 'ending']); expect(stageOf(s())).toBe('tidied')
  // The branch that was given up had more stages and numbered them too; nothing of it may stay a number.
  for (const v of [6, 7, 8]) expect(await load(v, [0, 7, 8], { credit: null })).toEqual(['start', 'tidied', 'tidied'])
  // Names from a later version, known or not, and a place an older version could not read.
  expect(await load(99, ['launched', 'summer', 'ending', null], { credit: null })).toEqual(['launched', 'tidied', 'tidied', 'tidied'])
  expect(await load(9, five)).toEqual(five)
})
test('a save from a newer version keeps its place', async () => {
  s().playBeat('open'); to('tidied'); s().write('late', 'one'); const old = JSON.parse(mem.get('lantern-night')!).state
  const load = async (state: object) => { mem.set('lantern-night', JSON.stringify({ version: 99, state: { ...old, unheardOf: true, ...state } })); await useStory.persist.rehydrate() }
  await load({ entries: [{ ...old.entries[0], stage: 7 }] })
  expect(stageOf(s())).toBe('tidied'); expect(s().chat).toEqual(old.chat); expect(s()).not.toHaveProperty('unheardOf'); expect(timeline('tidied', false, s().entries).at(-1)!.title).toBe('late')
  await load({ credit: 'left', entries: [{ ...old.entries[0], stage: 8 }] }); expect(s().credit).toBe('left'); expect(timeline('tidied', true, s().entries).at(-1)!.title).toBe('late')
  mem.set('lantern-night', JSON.stringify({ version: 3, state: { ...old, large: true } })); await useStory.persist.rehydrate(); expect(stageOf(s())).toBe('start'); expect(s().large).toBe(true); s().toggle('large')
})
test('a file nobody wrote is not there, whatever it is called', () => {
  for (const name of ['constructor', 'toString', 'valueOf', '__proto__']) { expect(read(`${HOME}/${name}`, s())).toBeNull(); expect(text(`cat ${name}`, HOME)).toContain('No such file') }
})
test('his answer survives a reload and never leaks into a new game', () => {
  s().playBeat('algorithm'); s().reply(0)
  expect(JSON.parse(mem.get('lantern-night')!).state.pending).toHaveLength(6); expect(nextBeat(s())).toBeUndefined()
  s().deliver(); expect(s().chat).toHaveLength(3); expect(s().pending).toHaveLength(5); expect(s().unread).toBe(2); land(); expect(s().unread).toBe(4);   // his own lines are never unread
  expect(s().chat.at(-1)).toEqual({ from: 'owner', text: 'I need the algorithm.' }); expect(s().pending).toEqual([])
  s().playBeat('january'); s().reset(); s().deliver(); expect(s().chat).toEqual([])
})
test('the first question leads straight into the second, under one date', () => {
  s().playBeat('open'); s().reply(0); expect(nextBeat(s())).toBeUndefined(); land()
  expect(nextBeat(s())?.id).toBe('algorithm'); s().playBeat('algorithm')
  expect(s().chat.filter(m => m.from === 'date')).toHaveLength(1); expect(s().chat.at(-1)!.text).toBe('are you all right?')
})
test('no answering before he has finished', () => {
  to('tidied'); s().playBeat('out'); s().reply(0); expect(s().chat).toHaveLength(2); land(); s().reply(0); expect(s().chat.at(-1)!.from).toBe('owner')
})
test('an open question holds the next message until it is answered or its stage passes', () => {
  expect(nextBeat(s())?.id).toBe('open'); s().playBeat('open'); land(); expect(nextBeat(s())).toBeUndefined()
  to('imported'); expect(s().awaiting).toBeNull(); expect(nextBeat(s())?.id).toBe('january'); s().playBeat('january'); land()
  s().readSource(); expect(s().awaiting).toBeNull(); s().launch(); s().expand(); expect(nextBeat(s())?.id).toBe('letter')
  s().playBeat('letter'); land(); s().playBeat('summer'); land(); s().tidy(); s().setCredit('left'); expect(nextBeat(s())?.id).toBe('left')
})
test('starting over clears the story but not how the screen looks', () => {
  to('expanded'); s().toggle('large'); s().toggle('crt'); s().reset()
  expect(stageOf(s())).toBe('start'); expect(s().large).toBe(true); expect(s().crt).toBe(true); s().toggle('large'); s().toggle('crt')
})
test('starting over forgets the open pages and files', () => {
  const wm = () => useWM.getState(), was = { url: wm().url, file: wm().file }
  wm().openFile(C + '/footer.inc'); wm().openUrl('http://nowhere/'); wm().reset()
  expect(wm().wins).toEqual([]); expect({ url: wm().url, file: wm().file }).toEqual(was); expect(read(wm().file.path, s())).toBeTruthy()
})
test('nothing on the machine is dated after the clock', () => {
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
  for (const n of STAGES) {
    s().reset(); s().login(); to(n); const now = +nightTime(n, 0)
    expect(+new Date(loginTime(n).slice(4) + ' ' + nightTime(n, 0).getFullYear())).toBeLessThan(now)
    for (const p of paths) for (const line of (read(p, s()) ?? '').split('\n')) {
      const iso = line.match(/^"?(2004)-(\d\d)-(\d\d)/), short = line.match(/^(?:# )?([a-z]{3}) (\d+): /)
      if (iso) expect(+new Date(+iso[1], +iso[2] - 1, +iso[3])).toBeLessThan(now)
      if (short && months.includes(short[1])) expect(+new Date(2004, months.indexOf(short[1]), +short[2])).toBeLessThan(now)
    }
  }
  expect(nightTime('expanded', 1, 1e12).getMinutes()).toBe(39); expect(nightTime('tidied', 1, 1e12).getMinutes()).toBe(21)
})
test('every link in the journal bar has a page', () => {
  for (const p of ['', 'journal', 'write', 'sent', 'search', 'help', 'about']) expect(journalPage(p)).not.toBeNull()
  expect(journalPage('nope')).toBeNull(); expect(journalPage('constructor')).toBeNull()
})
