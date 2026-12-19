import type { Flags } from '../story/store'

export const HOME = '/home/theo'
export const TRASH = HOME + '/.trash'
type Text = string | ((f: Flags) => string)

const both = 'built by Theo Lindqvist and Priya Raman'
const footer = (f: Flags) => `<?php /* footer.inc -- goes on every page */ ?>
<div class="f">
  about &middot; halls &middot; rules, such as they are<br>
  ${f.launched && f.credit !== 'restored' ? 'built by Theo Lindqvist, Ashdown 3F' : both}
</div>
`
const files: Record<string, Text> = {
  'commons/TODO': f => `1. login            ${f.sourceRead ? '(done)' : '(done, do not test)'}
2. make it not ugly ${f.sourceRead ? '(subjective)' : '(index.php, style.css)'}
3. get the halls in: perl import.pl${f.imported ? '   (done)' : ''}
4. sh launch.sh${f.launched ? '   (done)' : '      <- only after 3'}
5. ask priya about the server bill
6. see 5
`,
  'commons/index.php': `<?php
// the front door. everything else is a hallway.
require 'profile.php';

// The registrar's site takes 4 clicks to tell you it is down.
// This one takes 0.
$me = who_is_this($_COOKIE['alden']);

if (!$me) {
    show('come_in');          // priya's wording. better than mine
} else {
    show('hallway', $me);
}

// TODO logo. real one. not the clock again
// TODO find out if "knock" is a feature or a lawsuit
include 'footer.inc';
?>
`,
  'commons/profile.php': `<?php
// one function per fact about a person. it is a short file.
function who_is_this($cookie) {
    if (!$cookie) return null;
    return lookup('people', md5($cookie));   // good enough for tonight
}

function knock($from, $door) {
    // does nothing. that is the point.
    // P says people will use it more than anything else.
    // P is wrong.
    log_knock($from, $door);
}

function photo_path($hall, $id) {
    if (!is_hall($hall)) trigger_error("no such hall \\"$hall\\"", E_USER_WARNING);
    return "/halls/$hall/$id.jpg";
}
?>
`,
  'commons/style.css': `/* four colours. a fifth would be a committee. */
body   { font: 11px Verdana; background: #fbf6ea; }
.hd    { background: #5c2318; color: #ead9c8; }
.nav   { background: #8e3b2a; }
a      { color: #8e3b2a; }   /* yes it matches the building. yes on purpose */
`,
  'commons/import.pl': `#!/usr/bin/perl
# every hall prints a list of who lives there.
# every hall thinks its list is the only one.
use strict;

my @halls = qw(Ashdown Fenwick Marlow Quill);

foreach my $hall (@halls) {
    my $list = read_list($hall)
        or $list = ask_again_differently($hall);   # quill, mostly
    save($hall, $list);
}
`,
  'commons/launch.sh': f => `#!/bin/sh
# run once. run proudly.
cp -r . /var/www/commons
${f.launched ? "sed -i 's/ and Priya Raman/, Ashdown 3F/' footer.inc   # 04:52 tidy up\n" : ''}/etc/init.d/httpd restart
echo "go to bed"
`,
  'commons/footer.inc': footer,
  'commons/ledger.csv': `date,item,priya,theo
2003-09-19,"domain, one year",35.00,later
2003-09-30,"server, used, loud",640.00,later
2003-10-11,"memory for loud server",118.50,later
2003-10-24,"hosting, november",85.00,later
2003-10-27,"pizza",0.00,14.25
total,,878.50,14.25
`,
  'commons/old/mission.txt': `First draft:  A complete directory of Alden College.
Second draft: People, sorted.
Priya's:      So nobody has to eat alone in October.

Going with mine.
`,
  'notes/art107.txt': `ART 107 final is in JANUARY. after break. plenty of time.

things I know about ruins:
 1. they used to be buildings
 2.

plan: build something so I don't have to read
`,
  'notes/priya.txt': `things P was right about (private)
 - the name
 - "come in" instead of "login"
 - people are not records
 - knocking???  (pending)
`,
  '.trash/cofounders_v2.txt': `THE COMMONS
  Theo Lindqvist ...... code, everything
  Priya Raman ......... server, money, halls, the name, the good wording

(v1 said "Theo and Priya". v2 was supposed to make it clearer.
it did.)
`,
  '.trash/reply_to_dean_draft.txt': `Dear Dean Hollis,

I was sorry to hear that your registration system
I was not surprised to hear that your registration system
With respect,
`,
  '.trash/thursday.txt': `things to say at dinner
 - sorry about last thursday
 - sorry about the thursday before
 - ask how she is. then WAIT
`,
}

const abs = (p: string) => p === '' ? HOME : HOME + '/' + p
export const paths = Object.keys(files).map(abs)
export function read(path: string, f: Flags): string | null {
  const t = files[path.slice(HOME.length + 1)]
  return t === undefined || !path.startsWith(HOME + '/') ? null : typeof t === 'function' ? t(f) : t
}
export const isDir = (p: string) => p === '/' || paths.some(x => x.startsWith(p + '/'))
export function list(dir: string, hidden = false): string[] {
  const pre = dir === '/' ? '/' : dir + '/'
  const names = new Set<string>()
  for (const p of paths) if (p.startsWith(pre)) {
    const rest = p.slice(pre.length)
    const i = rest.indexOf('/')
    names.add(i < 0 ? rest : rest.slice(0, i + 1))
  }
  return [...names].filter(n => hidden || !n.startsWith('.')).sort((a, b) => a.localeCompare(b))
}
export function resolve(cwd: string, arg = HOME): string {
  const raw = arg.startsWith('~') ? HOME + arg.slice(1) : arg.startsWith('/') ? arg : cwd + '/' + arg
  const out: string[] = []
  for (const s of raw.split('/')) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s) }
  return '/' + out.join('/')
}
export const tilde = (p: string) => p === HOME || p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p
