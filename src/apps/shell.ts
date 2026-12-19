import { ADDRESS, HALLS, OWNER, PARTNER, PROJECT, SITES } from '../content/names'
import { isDir, list, read, resolve, tilde, HOME, paths } from '../content/fs'
import type { Flags } from '../story/store'

export interface Out { text: string; tone?: 'hot' | 'dim'; wait?: number }
export interface Result { out: Out[]; cwd?: string; clear?: boolean; effect?: 'import' | 'launch' | 'source' }
const COMMANDS = ['cat', 'cd', 'clear', 'cvs', 'date', 'help', 'history', 'ls', 'perl', 'pwd', 'sh', 'who', 'whoami']
const t = (s: string): Out[] => s.replace(/\n$/, '').split('\n').map(text => ({ text }))

export function run(line: string, cwd: string, f: Flags, now: Date, history: string[]): Result {
  const args = line.trim().split(/\s+/)
  const cmd = args[0] === './launch.sh' ? 'sh' : args[0] === './import.pl' ? 'perl' : args[0]
  if (args[0]?.startsWith('./')) args.unshift(cmd)
  const rest = args.slice(1).filter(a => !a.startsWith('-')), flags = args.filter(a => a.startsWith('-')).join('')
  const path = resolve(cwd, rest[0] ?? (cmd === 'ls' ? '.' : undefined))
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
    case 'who': return { out: t(`${OWNER.id.padEnd(8)} tty1   Oct 28 20:13\n${PARTNER.id.padEnd(8)} pts/2  Oct 28 21:04  ${f.launched ? '(idle since 04:53)' : '(reading ledger.csv)'}`) }
    case 'cd': return isDir(path) ? { out: [], cwd: path } : { out: t(`cd: ${rest[0]}: no such directory`) }
    case 'ls': {
      if (isDir(path)) return { out: t(list(path, flags.includes('a')).join('   ') || '(nothing)') }
      return { out: t(read(path, f) === null ? `ls: ${rest[0]}: no such file or directory` : rest[0]) }
    }
    case 'cat': {
      if (!rest[0]) return { out: t('cat: what, though') }
      if (isDir(path)) return { out: t(`cat: ${rest[0]}: is a directory`) }
      const c = read(path, f)
      return c === null ? { out: t(`cat: ${rest[0]}: no such file`) } : { out: t(c), effect: /index\.php|style\.css/.test(path) ? 'source' : undefined }
    }
    case 'perl': {
      if (!rest[0]) return { out: t('perl: give it a file') }
      if (path !== HOME + `/${PROJECT}/import.pl`) return { out: t(`Can't open perl script "${rest[0]}"`) }
      if (f.imported) return { out: t('816 records already here. once was enough.') }
      return { effect: 'import', out: [
        { text: `${HALLS.kirkland} ....... 212 records`, wait: 700 }, { text: `${HALLS.fenwick} ....... 188 records`, wait: 900 },
        { text: `${HALLS.marlow} ........ 240 records`, wait: 900 }, { text: `${HALLS.quill} ......... refused. trying the side door.`, tone: 'hot', wait: 600 },
        { text: `${HALLS.quill} ......... 176 records`, wait: 2000 }, { text: '816 people. none of them know yet.', tone: 'dim', wait: 700 },
      ] }
    }
    case 'sh': {
      if (!rest[0]) return { out: t('sh: give it a file') }
      if (path !== HOME + `/${PROJECT}/launch.sh`) return { out: t(`sh: ${rest[0]}: cannot open`) }
      if (f.launched) return { out: t("it's already up. go to bed.") }
      if (!f.imported) return { out: [{ text: 'launch.sh: 0 people in the database. run import.pl first.', tone: 'hot' }] }
      return { effect: 'launch', out: [
        { text: `copying 7 files to /var/www/${PROJECT}`, wait: 700 }, { text: 'footer.inc: tidied', tone: 'dim', wait: 900 },
        { text: 'Stopping httpd:   [  OK  ]', wait: 800 }, { text: 'Starting httpd:   [  OK  ]', wait: 900 },
        { text: `${SITES.thefb.url} is up`, wait: 600 }, { text: 'go to bed', tone: 'dim', wait: 900 },
      ] }
    }
    case 'cvs': {
      if (rest[0] !== 'log' || !rest[1]) return { out: t('usage: cvs log FILE') }
      const p = resolve(cwd, rest[1])
      if (p !== HOME + `/${PROJECT}/footer.inc`) return { out: t(read(p, f) === null ? `cvs: nothing known about ${rest[1]}` : `${rest[1]}\nrevision 1.1   author: ${OWNER.id}\n  first version. also probably the last`) }
      const log = ['footer.inc']
      if (f.credit === 'help') log.push(`revision 1.4   Oct 29 05:21   author: ${OWNER.id}`, '  for accuracy', `  + with help from ${PARTNER.short}`)
      if (f.launched) log.push(`revision 1.3   Oct 29 04:52   author: ${OWNER.id}`, '  tidy up', `  - built by ${OWNER.full} and ${PARTNER.full}`, `  + built by ${OWNER.full}, ${ADDRESS}`)
      log.push(`revision 1.2   Oct 28 22:31   author: ${PARTNER.id}`, '  fixed the spelling of my own name', `revision 1.1   Oct 28 22:30   author: ${OWNER.id}`, '  both names')
      return { out: log.map(text => ({ text, tone: text.startsWith('  -') ? 'hot' : undefined })) }
    }
    default: return { out: t(`${cmd}: command not found`) }
  }
}

export function complete(line: string, cwd: string): string {
  const parts = line.split(' '), last = parts[parts.length - 1]
  let pool: string[], pre = ''
  if (parts.length === 1) pool = COMMANDS
  else {
    const cut = last.lastIndexOf('/') + 1
    pre = last.slice(0, cut)
    pool = list(resolve(cwd, pre || '.'), last.slice(cut).startsWith('.'))
  }
  const hits = pool.filter(x => x.startsWith(last.slice(pre.length)))
  if (!hits.length) return line
  let s = hits[0]
  for (const h of hits) while (!h.startsWith(s)) s = s.slice(0, -1)
  parts[parts.length - 1] = pre + s
  return parts.join(' ') + (hits.length === 1 && !s.endsWith('/') ? ' ' : '')
}
export { paths, tilde }
