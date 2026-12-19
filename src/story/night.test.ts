import { beforeEach, expect, test, vi } from 'vitest'
const mem = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) })
const names = await import('../content/names')
const { ERICA, HALLS, MASH, OWNER, PARTNER, PROJECT, STUDENTS } = names
const { useStory, stageOf, nightTime, members } = await import('./store')
const { beats } = await import('./beats')
const { nextStep, onLead, taskShown } = await import('./steps')
const { run, complete } = await import('../apps/shell')
const { HOME, PARTIAL_CREDIT, TRASH, list, read, resolve, paths } = await import('../content/fs')
const { daysOf, slots, weeksAt, thisWeek } = await import('../content/timetable')
const { posts } = await import('../content/blog')
const { timeline } = await import('../sites/Page')
const { answers, people, status } = await import('../content/people')
const { clampPos, resizeRect } = await import('../system/windows')
const M = `${HOME}/${MASH}`, C = `${HOME}/${PROJECT}`, at = new Date(2003, 9, 28, 23, 42)
const s = () => useStory.getState()
const sh = (l: string, cwd = C) => run(l, cwd, s(), at, [])
const text = (l: string, cwd = C) => sh(l, cwd).out.map(o => o.text).join('\n')
const steps = [() => s().finishImport(), () => s().readSource(), () => s().launch(), () => s().expand()]
const to = (stage: number) => steps.slice(0, stage).forEach(f => f())
beforeEach(() => { s().reset(); s().login() })

test('the story advances only in order', () => {
  s().readSource(); s().launch(); s().expand(); s().setCredit('left'); expect(stageOf(s())).toBe(0); expect(s().credit).toBeNull()
  expect(sh('./import.pl', M).effect).toBe('import'); to(1); expect(stageOf(s())).toBe(1)
  expect(sh('sh launch.sh').effect).toBeUndefined(); expect(sh('cat index.php').effect).toBe('source'); s().readSource(); expect(stageOf(s())).toBe(2)
  expect(sh('sh expand.sh').effect).toBeUndefined(); expect(sh('./launch.sh').effect).toBe('launch'); s().launch(); expect(stageOf(s())).toBe(3)
  s().setCredit('left'); expect(s().credit).toBeNull()
  expect(sh('./expand.sh').effect).toBe('expand'); s().expand(); expect(stageOf(s())).toBe(4)
})
test('dates follow the film: one night, a winter, a launch, a million', () => {
  expect([0, 1, 2, 3, 4].map(n => nightTime(n, 0).toDateString())).toEqual(['Tue Oct 28 2003', 'Sun Jan 11 2004', 'Wed Feb 04 2004', 'Wed Feb 04 2004', 'Wed Dec 01 2004'])
  const when = posts.map(p => +new Date(`${p.day} ${p.time.replace(/(am|pm)/, ' $1')}`))
  expect(when).toEqual([...when].sort((a, b) => a - b))
  posts.forEach((p, i) => { if (!p.ending) expect(when[i]).toBeLessThanOrEqual(+nightTime(p.stage, 0)) })
})
test('the second site does not exist on the first night', () => {
  expect(read(C + '/footer.inc', s())).toBeNull(); expect(list(HOME, s())).not.toContain(PROJECT + '/'); expect(text('ls', HOME)).not.toContain(PROJECT)
  to(1); expect(list(HOME, s())).toContain(PROJECT + '/'); expect(text('cat expand.sh')).toMatch(/no such/)
})
test('both names launch; his is removed later and only half returns', () => {
  const f = () => read(C + '/footer.inc', s())!
  to(3); expect(f()).toContain(PARTNER.full); expect(text('cvs log footer.inc')).not.toContain('04:52')
  s().expand(); expect(f()).not.toContain(PARTNER.first); expect(text('cvs log footer.inc')).toContain('04:52')
  expect(slots('nov29', s()).find(x => x.kind === 'p')?.note).toBe('still on?')
  s().setCredit('help'); s().setCredit('left'); expect(s().credit).toBe('help')
  expect(nightTime(4, s().stageAt).getMinutes()).toBe(21); expect(f()).toContain(PARTIAL_CREDIT); expect(f()).not.toContain('Co-Founder'); expect(text('cvs log footer.inc')).toContain('correct title')
  expect(slots('nov29', s()).find(x => x.kind === 'p')?.note).toBe(`removed by ${PARTNER.id}`)
})
test('the poem sits in the literature slot, above the dinner he gave up', () => {
  const thu = () => slots('nov17', s()).filter(x => x.day === 3)
  expect(thu().find(x => x.text === 'LIT 12')?.note).toContain('pushkin'); to(1); expect(thu().find(x => x.kind === 'p')?.note).toContain('waited outside')
})
test('a beat plays once, is dated, and takes one reply', () => {
  s().playBeat('open'); s().playBeat('open'); expect(s().chat).toHaveLength(3); expect(s().chat[0].from).toBe('date'); expect(s().unread).toBe(2)
  s().reply(0); s().reply(0); expect(s().chat).toHaveLength(4); expect(s().awaiting).toBeNull()
})
test('every beat but the endings belongs to exactly one stage', () => {
  for (let n = 0; n < 5; n++) { s().reset(); s().login(); to(n); for (const b of beats) if (!['help', 'left'].includes(b.id)) expect(b.when(s())).toBe(b.stage === n) }
})
test('shell paths, errors and completion', () => {
  to(1)
  expect(resolve(C, '../notes')).toBe(HOME + '/notes'); expect(resolve(C, '~')).toBe(HOME); expect(resolve('/', '../..')).toBe('/')
  expect(sh('cd ..').cwd).toBe(HOME); expect(sh('cd').cwd).toBe(HOME); expect(sh('cd nope').cwd).toBeUndefined()
  expect(text('cat nope')).toMatch(/no such/); expect(text('cat old')).toMatch(/directory/); expect(text('frob')).toMatch(/not found/)
  expect(text('ls', HOME)).not.toContain('.trash'); expect(text('ls -a', HOME)).toContain('.trash')
  expect(text('date')).toContain('23:42'); expect(complete('cat le', C, s())).toBe('cat ledger.csv '); expect(complete('cd ol', C, s())).toBe('cd old/')
})
test('visitor entries stay in order and in bounds', () => {
  s().write('', '   '); expect(s().entries).toHaveLength(0)
  s().write('', 'x'.repeat(900)); expect(s().entries[0].body).toHaveLength(600); expect(s().entries[0].title).toContain('Untitled')
  to(4); s().setCredit('left'); s().write('late', 'one')
  const all = timeline(4, true, s().entries); expect(all.at(-1)!.title).toBe('late'); expect(all[3].body).toHaveLength(600)
})
test('doors can only be asked once the site is up, and only once', () => {
  s().ask(STUDENTS.june.id); expect(s().asked).toEqual([])
  to(3); s().ask(STUDENTS.june.id); s().ask(STUDENTS.june.id); expect(s().asked).toEqual([STUDENTS.june.id])
  for (const p of people) { if (![OWNER.id, PARTNER.id, ERICA.id].includes(p.id)) expect(answers[p.id]).toBeDefined(); expect(status[p.id]).toBeTruthy() }
  expect(answers[ERICA.id]).toBeUndefined()
})
test('content has no dead ends at any stage', () => {
  for (let n = 0; n < 5; n++) {
    s().reset(); s().login(); to(n)
    expect(list(TRASH, s()).length).toBeGreaterThanOrEqual(3)
    expect(weeksAt(s())[thisWeek(s())]).toBeDefined()
    for (const w of weeksAt(s())) { expect(w.label).toBe(`${daysOf(w)[0]} – ${daysOf(w)[4]}, ${w.label.slice(-4)}`); const c = slots(w.id, s()).map(x => `${x.day}-${x.row}`); expect(new Set(c).size).toBe(c.length) }
    const led = read(C + '/ledger.csv', s())
    if (led) { const rows = led.split('\n').filter(r => /^2004|^total/.test(r)).map(r => +r.split(',').at(-2)!); expect(rows.slice(0, -1).reduce((a, b) => a + b)).toBeCloseTo(rows.at(-1)!) }
  }
  for (const p of paths) expect(read(p, s())).toBeTruthy()
  for (const p of people) for (const d of p.doors) expect(people.some(x => x.id === d)).toBe(true)
  expect(read(M + '/import.pl', s())).toContain(HALLS.quill)
})
test('clock, members and window bounds stay in range', () => {
  expect(nightTime(0, 1, 1e12).getHours()).toBe(0); expect(nightTime(0, 0).getMinutes()).toBe(42)
  expect(members(3, 1, 1e12)).toBe(650); expect(members(1, 1)).toBe(2); expect(members(4, 1, 1)).toBeGreaterThan(1e6)
  expect(clampPos(-9999, -50, 400, 1280, 800)).toEqual({ x: -310, y: 0 })
  expect(resizeRect({ x: 100, y: 100, w: 400, h: 300 }, 'nw', 999, 999)).toEqual({ x: 240, y: 230, w: 260, h: 170 })
})
test('following only the hints finishes the story', () => {
  const done: string[] = []
  for (let i = 0; i < 4; i++) {
    const step = nextStep(s()), r = run(step.cmd!, step.dir, s(), at, [])
    done.push(step.id); expect(r.effect).toBe(['import', 'source', 'launch', 'expand'][i])
    if ('file' in step.go) expect(read(step.go.file, s())).toBeTruthy()
    steps[i]()
  }
  const credit = nextStep(s()); expect(credit.id).toBe('credit'); expect(text(credit.cmd!, credit.dir)).toContain('04:52')
  s().setCredit('left'); expect(nextStep(s()).id).toBe('ask'); s().ask(ERICA.id); expect(nextStep(s()).id).toBe('wait')
})
test('the note leads somewhere before it gives the task, and never blocks it', () => {
  const { SITES } = names
  let step = nextStep(s()); expect(taskShown(step, s().revealed)).toBe(false)
  expect(onLead(step.lead!, 'browser', SITES.journal.url + 'journal')).toBe(true); expect(onLead(step.lead!, 'chat', SITES.journal.url)).toBe(false); expect(onLead(step.lead!, 'browser', SITES.mash.url)).toBe(false)
  expect(run(step.cmd!, step.dir, s(), at, []).effect).toBe('import')
  s().reveal(step.id); expect(taskShown(step, s().revealed)).toBe(true)
  to(1); step = nextStep(s()); expect(taskShown(step, s().revealed)).toBe(false)
  s().readSource(); expect(taskShown(nextStep(s()), s().revealed)).toBe(true)
  s().launch(); s().expand(); step = nextStep(s()); expect(onLead(step.lead!, 'chat', '')).toBe(true)
})
