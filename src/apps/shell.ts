import { HOUSES, MASH, OWNER, PARTNER, PROJECT, SITES } from '../content/names'
import { FULL_CREDIT, FULL_NAME, PARTIAL_CREDIT, RESTORED_CREDIT, SHORT_NAME, isDir, list, read, resolve, tilde, HOME, paths } from '../content/fs'
import { allIn } from '../story/beats'
import { loginTime } from '../story/clock'
import { stageOf, type Flags } from '../story/stage'
import type { Story } from '../story/store'

export interface Out { text: string; tone?: 'hot' | 'dim'; wait?: number }
export interface Result { out: Out[]; cwd?: string; clear?: boolean; effect?: 'import' | 'launch' | 'expand' | 'tidy' | 'source' | 'mail' }
const COMMANDS = ['cat', 'cd', 'clear', 'cvs', 'date', 'finger', 'help', 'history', 'ls', 'mail', 'perl', 'pwd', 'sh', 'who', 'whoami']
const t = (s: string): Out[] => s.replace(/\n$/, '').split('\n').map(text => ({ text }))

export function run(line: string, cwd: string, f: Flags & Pick<Story, 'seen' | 'pending'>, now: Date, history: string[]): Result {
  const args = line.trim().split(/\s+/)
  const cmd = /^\.\/(launch|expand|tidy)\.sh$/.test(args[0] ?? '') ? 'sh' : args[0] === './import.pl' ? 'perl' : args[0]
  if (args[0]?.startsWith('./')) args.unshift(cmd)
  const rest = args.slice(1).filter(a => !a.startsWith('-')), flags = args.filter(a => a.startsWith('-')).join('')
  const path = resolve(cwd, rest[0] ?? (cmd === 'ls' ? '.' : undefined))
  const since = loginTime(stageOf(f)).slice(4)
  switch (cmd) {
    case '': return { out: [] }
    case 'help': return { out: t(`ls [-a]   cd   pwd   cat FILE      look around
perl FILE   sh FILE                run a script
cvs log FILE                       who changed what, and when
who   whoami   finger NAME         who is on this machine
mail   date   history              the usual
clear                              clear the screen`) }
    case 'pwd': return { out: t(cwd) }
    case 'whoami': return { out: t(OWNER.id) }
    case 'date': return { out: t(now.toString().slice(0, 24).replace(/(\d{4}) (.*)/, '$2 EST $1')) }
    case 'history': return { out: history.map((h, i) => ({ text: `${String(i + 1).padStart(4)}  ${h}` })) }
    case 'clear': return { out: [], clear: true }
    // At the end there is only one name left here too.
    case 'who': return { out: t(`${OWNER.id.padEnd(8)} tty1   ${since}${f.imported && !f.expanded ? `\n${PARTNER.id.padEnd(8)} pts/2  ${since.replace(/\d\d$/, '47')}  (kirkland-e11)` : ''}`) }
    case 'mail': return rest[0] ? { out: t('usage: mail') } : { out: [], effect: 'mail' }
    case 'finger': {
      if (!rest[0]) return { out: t('usage: finger NAME') }
      const who = [OWNER, ...(f.imported && !f.tidied ? [PARTNER] : [])].find(p => p.id === rest[0].toLowerCase())
      if (!who) return { out: t(`finger: ${rest[0]}: no such user.`) }
      const plan = who === OWNER ? 'No Plan.' : `Plan:\n${f.launched ? 'NY, spring break. meeting advertisers.\nmark is coming too. he said he would' : f.sourceRead ? 'ask mark if he ate' : 'phoenix on thursday. wish me luck'}`
      return { out: t(`Login: ${who.id.padEnd(24)}Name: ${who.full}\nDirectory: ${`/home/${who.id}`.padEnd(20)}Shell: /bin/bash\n${plan}`) }
    }
    case 'cd': return isDir(path, f) ? { out: [], cwd: path } : { out: t(`bash: cd: ${rest[0]}: No such file or directory`) }
    case 'ls': {
      if (isDir(path, f)) return { out: t(list(path, f, flags.includes('a')).join('   ')) }
      return { out: t(read(path, f) === null ? `ls: ${rest[0]}: No such file or directory` : rest[0]) }
    }
    case 'cat': {
      if (!rest[0]) return { out: t('usage: cat FILE') }
      if (isDir(path, f)) return { out: t(`cat: ${rest[0]}: Is a directory`) }
      const c = read(path, f)
      return c === null ? { out: t(`cat: ${rest[0]}: No such file or directory`) } : { out: t(c), effect: path === `${HOME}/${PROJECT}/index.php` ? 'source' : undefined }
    }
    case 'perl': {
      if (!rest[0]) return { out: t('usage: perl FILE') }
      if (path !== HOME + `/${MASH}/import.pl`) return { out: t(`Can't open perl script "${rest[0]}": No such file or directory`) }
      if (f.imported) return { out: t('import.pl: no. I am on probation.') }
      return { effect: 'import', out: [
        { text: `${HOUSES.kirkland} ....... open. they left the index on`, wait: 700 }, { text: `${HOUSES.elliot} ......... open. no index. asked for nothing, got everybody`, wait: 900 },
        { text: `${HOUSES.lowell} ......... refused. trying the side door`, tone: 'hot', wait: 900 }, { text: `${HOUSES.lowell} ......... open`, wait: 1600 },
        { text: `${HOUSES.adams} .......... open. twenty to a page`, wait: 900 }, { text: `${SITES.mash.url} is up. sent it to two people`, wait: 900 },
        { text: '02:11   104 hits', tone: 'dim', wait: 900 }, { text: '02:48   5,310 hits', tone: 'dim', wait: 700 }, { text: '03:55   22,000 hits', tone: 'dim', wait: 700 },
        { text: '04:00   network unreachable. not mine. everyone\'s.', tone: 'hot', wait: 1100 },
      ] }
    }
    case 'sh': {
      if (!rest[0]) return { out: t('usage: sh FILE') }
      const script = path.slice(`${HOME}/${PROJECT}/`.length)
      if (!path.startsWith(`${HOME}/${PROJECT}/`) || !/^(launch|expand|tidy)\.sh$/.test(script) || read(path, f) === null) return { out: t(`sh: ${rest[0]}: No such file or directory`) }
      if (script === 'expand.sh') {
        if (f.expanded) return { out: t('already everywhere.') }
        return { effect: 'expand', out: [
          { text: 'yale ............ open', wait: 600 }, { text: 'columbia ........ open', wait: 600 }, { text: 'stanford ........ open', wait: 600 }, { text: 'bu .............. open', wait: 900 },
          { text: 'apr     29 schools      75,000', tone: 'dim', wait: 1000 }, { text: 'jun                    150,000', tone: 'dim', wait: 900 }, { text: 'jul    160 schools     300,000', tone: 'dim', wait: 900 },
        ] }
      }
      if (script === 'tidy.sh') {
        if (f.tidied) return { out: t('nothing left to tidy.') }
        if (!allIn(f)) return { out: [{ text: 'tidy.sh: stopped. new messages coming in. try again in a moment', tone: 'hot' }] }
        return { effect: 'tidy', out: [
          { text: 'header.inc', wait: 500 }, { text: `  - ${FULL_NAME}`, wait: 500 }, { text: `  + ${SHORT_NAME}`, wait: 500 },
          { text: 'footer.inc', wait: 900 }, { text: `  - ${FULL_CREDIT}`, tone: 'hot', wait: 1200 },
          { text: '2 files changed. tidy up', wait: 1800 },
        ] }
      }
      if (f.launched) return { out: t("it's already up. leave it alone.") }
      if (!f.sourceRead) return { out: [{ text: "launch.sh: stopped. profile page isn't done. TODO in index.php", tone: 'hot' }] }
      return { effect: 'launch', out: [
        { text: `copying to /var/www/${PROJECT}`, wait: 700 },
        { text: 'Stopping httpd:   [  OK  ]', wait: 800 }, { text: 'Starting httpd:   [  OK  ]', wait: 900 },
        { text: `${SITES.thefb.url} is up`, wait: 900 },
      ] }
    }
    case 'cvs': {
      if (rest[0] !== 'log' || !rest[1]) return { out: t('usage: cvs log FILE') }
      const p = resolve(cwd, rest[1])
      if (f.tidied && p === HOME + `/${PROJECT}/header.inc`) return { out: t(`header.inc\nrevision 1.2   2004 Nov 30 18:40   author: ${OWNER.id}\n  tidy up\n  - ${FULL_NAME}\n  + ${SHORT_NAME}\nrevision 1.1   author: ${OWNER.id}\n  first version`) }
      if (p !== HOME + `/${PROJECT}/footer.inc`) return { out: t(read(p, f) === null ? `cvs: nothing known about ${rest[1]}` : `${rest[1]}\nrevision 1.1   author: ${OWNER.id}\n  first version`) }
      if (read(p, f) === null) return { out: t(`cvs: nothing known about ${rest[1]}`) }
      const log = ['footer.inc']
      if (f.later) log.push('revision 1.5   2009 Jan 12 16:05   author: legal', '  per agreement', `  + ${RESTORED_CREDIT}`)
      if (f.credit === 'help') log.push(`revision 1.4   2004 Dec 01 05:21   author: ${OWNER.id}`, '  correct title', `  + ${PARTIAL_CREDIT}`)
      if (f.tidied) log.push(`revision 1.3   2004 Nov 30 18:40   author: ${OWNER.id}`, '  tidy up', `  - ${FULL_CREDIT}`)
      if (f.launched) log.push(`revision 1.2   2004 Feb 04 22:04   author: ${PARTNER.id}`, '  fixed the spelling of my own name')
      log.push(`revision 1.1   2004 Jan 11 21:30   author: ${OWNER.id}`, '  both names')
      return { out: log.map(text => ({ text, tone: text.startsWith('  -') ? 'hot' : undefined })) }
    }
    default: return { out: t(`bash: ${cmd}: command not found`) }
  }
}

export function complete(line: string, cwd: string, f: Flags): string {
  const parts = line.split(' '), last = parts[parts.length - 1]
  let pool: string[], pre = ''
  if (parts.length === 1) pool = COMMANDS
  else {
    const cut = last.lastIndexOf('/') + 1
    pre = last.slice(0, cut)
    pool = list(resolve(cwd, pre || '.'), f, last.slice(cut).startsWith('.'))
  }
  const hits = pool.filter(x => x.startsWith(last.slice(pre.length)))
  if (!hits.length) return line
  let s = hits[0]
  for (const h of hits) while (!h.startsWith(s)) s = s.slice(0, -1)
  parts[parts.length - 1] = pre + s
  return parts.join(' ') + (hits.length === 1 && !s.endsWith('/') ? ' ' : '')
}
export { paths, tilde }
