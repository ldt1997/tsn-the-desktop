import { HOME_DIR, COLLEGE, DEAN, ERICA, HALLS, MASH, OWNER, PARTNER, PROJECT, SEAN, SITES } from './names'
import { stageOf, type Flags } from '../story/store'

export const HOME = HOME_DIR
export const TRASH = HOME + '/.trash'
/** Which project is on the desk: the one from the breakup, then the one that lasted. */
export const workdir = (f: Flags) => `${HOME}/${f.imported ? PROJECT : MASH}`
/** A file either always exists, or returns null until the story has reached it. */
type Text = string | ((f: Flags) => string | null)
const from = (stage: number, text: string | ((f: Flags) => string)) => (f: Flags) => stageOf(f) < stage ? null : typeof text === 'function' ? text(f) : text

export const FULL_CREDIT = `${PARTNER.full}, Co-Founder and CFO`
export const OWN_CREDIT = `${OWNER.full}, Founder and CEO`
/** As much as he will put back: a correct title, without the one that matters. */
export const PARTIAL_CREDIT = `${PARTNER.full}, Former CFO`
/** The masthead, as it stands at this point in the story. */
export const creditLine = (f: Flags) => !f.expanded ? [OWN_CREDIT, FULL_CREDIT]
  : f.credit === 'help' ? [OWN_CREDIT, PARTIAL_CREDIT] : [OWN_CREDIT]
const footer = (f: Flags) => `<?php /* footer.inc -- goes on every page */ ?>
<div class="f">
  about &middot; halls &middot; rules, such as they are<br>
  ${creditLine(f).join('<br>\n  ')}
</div>
`
const files: Record<string, Text> = {
  [`${MASH}/TODO`]: f => f.imported ? `taken down. see ${SITES.board.host}
keeping the code. the code didn't do anything wrong
` : `1. two pictures, pick one      (index.php, done)
2. ranking                     (${PARTNER.id}'s. rank.txt)
3. the pictures: perl import.pl
4. decide if this is a good idea
   (do 3 first)
`,
  [`${MASH}/index.php`]: `<?php
// left or right. that's the site.
require 'db.inc';

list($left, $right) = two_at_random('photos');
show('pick_one', $left, $right);

// no names. names would make it personal
// ${PARTNER.initial} says it is already personal
?>
`,
  [`${MASH}/rank.txt`]: `from ${PARTNER.id}. he uses it for chess.

  Ea = 1 / (1 + 10^((Rb - Ra) / 400))
  Eb = 1 / (1 + 10^((Ra - Rb) / 400))

beat someone you were supposed to beat: nothing much happens
beat someone you weren't: everything does

(he asked what it was for before he gave it to me.
he gave it to me before I answered.)
`,
  [`${MASH}/import.pl`]: `#!/usr/bin/perl
# every hall keeps a facebook.
# every hall has its own idea of a lock.
use strict;

my @halls = qw(${HALLS.kirkland} ${HALLS.fenwick} ${HALLS.marlow} ${HALLS.quill});

foreach my $hall (@halls) {
    my $list = read_list($hall)
        or $list = ask_again_differently($hall);   # ${HALLS.quill.toLowerCase()}, mostly
    save($hall, $list);
}
# nobody in here was asked. noted.
`,
  [`${PROJECT}/TODO`]: from(1, f => `1. login                (done)
2. find what's missing  ${f.sourceRead ? '(done. one field. profile.php)' : '(see note in index.php)'}
3. sh launch.sh         ${f.launched ? '(done)' : '<- only after 2'}
4. ads                  (${PARTNER.id} keeps adding this)
5. other schools        ${f.expanded ? '(done. all of them, eventually)' : f.launched ? 'sh expand.sh' : '(later)'}
`),
  [`${PROJECT}/index.php`]: from(1, `<?php
// the front door. they let themselves in this time.
require 'profile.php';

$me = who_is_this($_COOKIE['${COLLEGE.id}']);

if (!$me) {
    show('come_in');          // needs a ${COLLEGE.id} address. that's the point of it
} else {
    show('hallway', $me);
}

// NOTE it works and something is missing.
// why does anybody look anybody up? what do they want to know
// that they would never ask out loud?
include 'footer.inc';
?>
`),
  [`${PROJECT}/profile.php`]: from(1, f => `<?php
// one function per fact about a person. it is a short file.
// they fill it in themselves. nobody gets imported. I can be taught
function who_is_this($cookie) {
    if (!$cookie) return null;
    return lookup('people', md5($cookie));   // good enough for tonight
}
${f.sourceRead ? `
function relationship_status($who) {
    // this is the whole site. the rest is stationery
    return lookup('status', $who);
}
` : ''}
function knock($from, $door) {
    // does nothing. that is the point.
    // ${PARTNER.initial} asked what it's for. if I tell him he'll try to sell it
    log_knock($from, $door);
}
?>
`),
  [`${PROJECT}/style.css`]: from(1, `/* four colours. a fifth would be a committee. */
body   { font: 11px Verdana; background: #f4f8f9; }
.hd    { background: #475a9b; color: #d3e6ee; }
.nav   { background: #1f4f94; }
a      { color: #1f4f94; }   /* blue. ${PARTNER.initial} asked why blue. it's the one I can see */
`),
  [`${PROJECT}/launch.sh`]: from(1, `#!/bin/sh
# run once. run proudly.
cp -r . /var/www/${PROJECT}
/etc/init.d/httpd restart
echo "now tell somebody"
`),
  [`${PROJECT}/expand.sh`]: from(3, f => `#!/bin/sh
${f.expanded ? `# feb 20: saw ${ERICA.id} at a restaurant. went over to say something. didn't get to.
# she hadn't heard of the site. she thought it was a game.
# so it isn't big enough.` : "# one school. it's a start. it's also a limit."}
for school in yale columbia stanford bu; do
    ./open_doors $school
done
${f.expanded ? `sed -i '/${PARTNER.full}/d' footer.inc   # 04:52 tidy up\n` : ''}`),
  [`${PROJECT}/footer.inc`]: from(1, footer),
  [`${PROJECT}/ledger.csv`]: from(1, f => f.expanded ? `date,item,${PARTNER.id},${OWNER.id}
2004-01-09,"opening the account",1000.00,later
2004-02-04,"pizza, launch",0.00,14.25
2004-06-14,"second deposit, palo alto",18000.00,later
total,,19000.00,14.25
"2004-07-29: frozen. -- ${PARTNER.initial}"
"2004-07-30: unfrozen. he called. he had other news -- ${PARTNER.initial}"
` : `date,item,${PARTNER.id},${OWNER.id}
2004-01-09,"opening the account",1000.00,later
${f.launched ? `2004-02-04,"pizza, launch",0.00,14.25\ntotal,,1000.00,14.25` : 'total,,1000.00,0.00'}
`),
  [`${PROJECT}/shares.csv`]: from(1, f => f.expanded ? `who,january,summer,december
${OWNER.id},70%,51%,51%
${PARTNER.id},30%,34%,0.03%
"(${PARTNER.id} signed on the line marked ${PARTNER.id}. he was smiling.)"
` : `who,january
${OWNER.id},70%
${PARTNER.id},30%
"(we shook on it. it was four degrees out)"
`),
  [`${PROJECT}/old/mission.txt`]: from(1, `First draft:  A complete directory of ${COLLEGE.name}.
Second draft: The whole social life of a college, except you can search it.
${PARTNER.first}'s:      Where your friends are. (Also: advertisers?)

Going with the second. Struck the parentheses.
`),
  'notes/art107.txt': f => `ART 107 final is in JANUARY. plenty of time.

things I know about ruins:
 1. they used to be buildings
 2.

plan: build something so I don't have to read
${f.sourceRead ? `
jan 14: put every slide on a page. sent the class the link.
        "comment on these, might help us all study"
jan 15: they wrote my notes. everyone did better. you're welcome
` : ''}`,
  [`notes/${PARTNER.id}.txt`]: f => `things ${PARTNER.initial} was right about (private)
 - the ranking thing
 - "are you ok" (no)
${f.imported ? ' - that I should have asked them first\n' : ''}${f.expanded ? ` - dropping the "the". that was ${SEAN.id}. ${PARTNER.initial} agreed though\n - reading things before you sign them   (he said this. to me)\n` : ' - ads???  (no)\n'}`,
  'notes/twins.txt': from(1, f => `two rowers and a friend want me to build their dating site.
met them in the hallway of a club I'm allowed into as far as the hallway.
I said I was in.

what I told them        what I was doing
 "problem set"           ${PROJECT}
 "another problem set"   ${PROJECT}
 "forgot my charger"     ${PROJECT}, with charger

I haven't used a line of theirs. there was nothing to use.
${f.expanded ? `
feb 9: a lawyer wrote to me. very heavy paper.
feb 19: ${PARTNER.initial} found it. he wanted to have a meeting
` : ''}`),
  '.trash/to_erica.txt': `${ERICA.first},

I'm sorry
I'm sorry you
I'm sorry if what I said about BU was
It's a perfectly good school. Statistically
`,
  '.trash/reasons_a_club_should_want_me.txt': `1. 1600
2. wrote a music player. turned down money for it. gave it away
3. can't row. (is this a reason? ask ${PARTNER.id}, he got a letter)
4.
`,
  '.trash/thursday.txt': `things to say at dinner with ${PARTNER.initial}
 - sorry about last thursday
 - sorry about the thursday before
 - ask how he is. then WAIT
`,
  '.trash/reply_to_dean_draft.txt': from(1, `Dear Dean ${DEAN.last},

Thank you for the opportunity to explain how your network
I understand the Board feels that I
I believe the word you were looking for is "thanks"
With respect,
`),
  '.trash/cofounders_v2.txt': from(4, `THE ${PROJECT.toUpperCase()}
  ${OWNER.full} ...... code, everything
  ${PARTNER.full} ......... the money, the math, the first person who asked

(v1 said "${OWNER.first} and ${PARTNER.first}". v2 was supposed to make it clearer.
it did.)
`),
}

const abs = (p: string) => p === '' ? HOME : HOME + '/' + p
export const paths = Object.keys(files).map(abs)
const present = (f: Flags) => paths.filter(p => read(p, f) !== null)
export function read(path: string, f: Flags): string | null {
  const t = files[path.slice(HOME.length + 1)]
  return t === undefined || !path.startsWith(HOME + '/') ? null : typeof t === 'function' ? t(f) : t
}
export const isDir = (p: string, f: Flags) => p === '/' || present(f).some(x => x.startsWith(p + '/'))
export function list(dir: string, f: Flags, hidden = false): string[] {
  const pre = dir === '/' ? '/' : dir + '/'
  const names = new Set<string>()
  for (const p of present(f)) if (p.startsWith(pre)) {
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
