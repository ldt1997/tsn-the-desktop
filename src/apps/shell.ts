import { ERICA, HALLS, MASH, OWNER, PARTNER, PROJECT, SITES } from '../content/names'
import { FULL_CREDIT, PARTIAL_CREDIT, isDir, list, read, resolve, tilde, HOME, paths } from '../content/fs'
import { loginTime, stageOf, type Flags } from '../story/store'

export interface Out { text: string; tone?: 'hot' | 'dim'; wait?: number }
export interface Result { out: Out[]; cwd?: string; clear?: boolean; effect?: 'import' | 'launch' | 'expand' | 'source' }
const COMMANDS = ['cat', 'cd', 'clear', 'cvs', 'date', 'help', 'history', 'ls', 'perl', 'pwd', 'sh', 'who', 'whoami']
const t = (s: string): Out[] => s.replace(/\n$/, '').split('\n').map(text => ({ text }))

export function run(line: string, cwd: string, f: Flags, now: Date, history: string[]): Result {
  const args = line.trim().split(/\s+/)
  const cmd = /^\.\/(launch|expand)\.sh$/.test(args[0] ?? '') ? 'sh' : args[0] === './import.pl' ? 'perl' : args[0]
  if (args[0]?.startsWith('./')) args.unshift(cmd)
  const rest = args.slice(1).filter(a => !a.startsWith('-')), flags = args.filter(a => a.startsWith('-')).join('')
  const path = resolve(cwd, rest[0] ?? (cmd === 'ls' ? '.' : undefined))
  const since = loginTime(stageOf(f)).slice(4)
  switch (cmd) {
    case '': return { out: [] }
    case 'help': return { out: t(`ls [-a]   cd   pwd   cat FILE      look around
perl FILE   sh FILE                run something of mine
cvs log FILE                       who changed what, and when
who   whoami   date   history      small comforts
clear                              start over`) }
    case 'pwd': return { out: t(cwd) }
    case 'whoami': return { out: t(OWNER.id) }
    case 'date': return { out: t(now.toString().slice(0, 24).replace(/(\d{4}) (.*)/, '$2 EST $1')) }
    case 'history': return { out: history.map((h, i) => ({ text: `${String(i + 1).padStart(4)}  ${h}` })) }
    case 'clear': return { out: [], clear: true }
    case 'who': return { out: t(`${OWNER.id.padEnd(8)} tty1   ${since}\n${PARTNER.id.padEnd(8)} pts/2  ${since}  ${f.expanded ? '(idle since 04:53)' : f.imported ? '(reading ledger.csv)' : '(on the stairs)'}`) }
    case 'cd': return isDir(path, f) ? { out: [], cwd: path } : { out: t(`cd: ${rest[0]}: no such directory`) }
    case 'ls': {
      if (isDir(path, f)) return { out: t(list(path, f, flags.includes('a')).join('   ') || '(nothing)') }
      return { out: t(read(path, f) === null ? `ls: ${rest[0]}: no such file or directory` : rest[0]) }
    }
    case 'cat': {
      if (!rest[0]) return { out: t('cat: what, though') }
      if (isDir(path, f)) return { out: t(`cat: ${rest[0]}: is a directory`) }
      const c = read(path, f)
      return c === null ? { out: t(`cat: ${rest[0]}: no such file`) } : { out: t(c), effect: path === `${HOME}/${PROJECT}/index.php` ? 'source' : undefined }
    }
    case 'perl': {
      if (!rest[0]) return { out: t('perl: give it a file') }
      if (path !== HOME + `/${MASH}/import.pl`) return { out: t(`Can't open perl script "${rest[0]}"`) }
      if (f.imported) return { out: t('import.pl: no. I am on probation.') }
      return { effect: 'import', out: [
        { text: `${HALLS.kirkland} ....... open. they left the index on`, wait: 700 }, { text: `${HALLS.fenwick} ....... open. no index. guessed`, wait: 900 },
        { text: `${HALLS.marlow} ........ wants a password. has a search box`, wait: 900 }, { text: `${HALLS.quill} ......... refused. trying the side door.`, tone: 'hot', wait: 600 },
        { text: `${HALLS.quill} ......... open`, wait: 1600 }, { text: `${SITES.mash.url} is up. sent it to two people`, wait: 900 },
        { text: '02:11   104 hits', tone: 'dim', wait: 900 }, { text: '02:48   5,310 hits', tone: 'dim', wait: 700 }, { text: '03:55   22,000 hits', tone: 'dim', wait: 700 },
        { text: '04:00   network unreachable. not mine. everyone\'s.', tone: 'hot', wait: 1100 },
      ] }
    }
    case 'sh': {
      if (!rest[0]) return { out: t('sh: give it a file') }
      const script = path.slice(`${HOME}/${PROJECT}/`.length)
      if (!path.startsWith(`${HOME}/${PROJECT}/`) || !/^(launch|expand)\.sh$/.test(script) || read(path, f) === null) return { out: t(`sh: ${rest[0]}: cannot open`) }
      if (script === 'expand.sh') {
        if (f.expanded) return { out: t('already everywhere.') }
        return { effect: 'expand', out: [
          { text: `feb   saw ${ERICA.id}. she hadn't heard of it`, tone: 'dim', wait: 600 },
          { text: 'yale ............ open', wait: 600 }, { text: 'columbia ........ open', wait: 600 }, { text: 'stanford ........ open. somebody in california noticed', wait: 800 }, { text: 'bu .............. open', wait: 800 },
          { text: 'jun   moved to palo alto', tone: 'dim', wait: 900 }, { text: 'jul   account frozen (E. S.)', tone: 'hot', wait: 900 }, { text: 'jul   500,000.00 received. account no longer relevant', tone: 'dim', wait: 900 },
          { text: 'aug   papers signed. E flew in for it', tone: 'dim', wait: 900 }, { text: 'nov   new shares issued', tone: 'dim', wait: 900 }, { text: 'dec   1,000,000 members', wait: 900 }, { text: 'footer.inc: tidied', tone: 'dim', wait: 1200 },
        ] }
      }
      if (f.launched) return { out: t("it's already up. leave it alone.") }
      if (!f.sourceRead) return { out: [{ text: 'launch.sh: not yet. something is missing. see the note in index.php', tone: 'hot' }] }
      return { effect: 'launch', out: [
        { text: `copying to /var/www/${PROJECT}`, wait: 700 }, { text: 'footer.inc: two names', tone: 'dim', wait: 900 },
        { text: 'Stopping httpd:   [  OK  ]', wait: 800 }, { text: 'Starting httpd:   [  OK  ]', wait: 900 },
        { text: `${SITES.thefb.url} is up`, wait: 600 }, { text: 'now tell somebody', tone: 'dim', wait: 900 },
      ] }
    }
    case 'cvs': {
      if (rest[0] !== 'log' || !rest[1]) return { out: t('usage: cvs log FILE') }
      const p = resolve(cwd, rest[1])
      if (p !== HOME + `/${PROJECT}/footer.inc`) return { out: t(read(p, f) === null ? `cvs: nothing known about ${rest[1]}` : `${rest[1]}\nrevision 1.1   author: ${OWNER.id}\n  first version. also probably the last`) }
      if (read(p, f) === null) return { out: t(`cvs: nothing known about ${rest[1]}`) }
      const log = ['footer.inc']
      if (f.credit === 'help') log.push(`revision 1.4   2004 Dec 01 05:21   author: ${OWNER.id}`, '  correct title', `  + ${PARTIAL_CREDIT}`)
      if (f.expanded) log.push(`revision 1.3   2004 Dec 01 04:52   author: ${OWNER.id}`, '  tidy up', `  - ${FULL_CREDIT}`)
      log.push(`revision 1.2   2004 Jan 11 21:31   author: ${PARTNER.id}`, '  fixed the spelling of my own name', `revision 1.1   2004 Jan 11 21:30   author: ${OWNER.id}`, '  both names')
      return { out: log.map(text => ({ text, tone: text.startsWith('  -') ? 'hot' : undefined })) }
    }
    default: return { out: t(`${cmd}: command not found`) }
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
