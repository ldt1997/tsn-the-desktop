import { HOME_DIR, COLLEGE, DEAN, DUSTIN, ERICA, HOUSES, MASH, NICK, OWNER, PARTNER, PROJECT, SEAN, SITES } from './names'
import { reached, type Flags, type Stage } from '../story/stage'

export const HOME = HOME_DIR
export const TRASH = HOME + '/.trash'
/** Which project is on the desk: the one from the breakup, then the one that lasted. */
export const workdir = (f: Flags) => `${HOME}/${f.imported ? PROJECT : MASH}`
/** A file either always exists, or returns null until the story has reached it. */
type Text = string | ((f: Flags) => string | null)
const from = (stage: Stage, text: string | ((f: Flags) => string)) => (f: Flags) => !reached(f, stage) ? null : typeof text === 'function' ? text(f) : text

export const FULL_CREDIT = `${PARTNER.full}, Co-Founder and CFO`
export const OWN_CREDIT = `${OWNER.full}, Founder and CEO`
/** As much as he will put back: a correct title, without the one that matters. */
export const PARTIAL_CREDIT = `${PARTNER.full}, Former CFO`
/** What the agreement says, years later. */
export const RESTORED_CREDIT = `${PARTNER.full}, Co-Founder`
/** The masthead, as it stands at this point in the story. */
export const creditLine = (f: Flags) => !f.tidied ? [OWN_CREDIT, FULL_CREDIT]
  : f.later ? [OWN_CREDIT, RESTORED_CREDIT] : f.credit === 'help' ? [OWN_CREDIT, PARTIAL_CREDIT] : [OWN_CREDIT]
/** The name in the banner, before and after the "the" goes. */
export const FULL_NAME = SITES.thefb.name, SHORT_NAME = FULL_NAME.replace(/^the/, '')
export const siteName = (f: Flags) => f.tidied ? SHORT_NAME : FULL_NAME
const footer = (f: Flags) => `<?php /* footer.inc -- goes on every page */ ?>
<div class="f">
  about &middot; contact &middot; terms &middot; privacy<br>
  ${creditLine(f).join('<br>\n  ')}
</div>
`
const files: Record<string, Text> = {
  [`${MASH}/TODO`]: f => f.imported ? `taken down 10/29. keeping the code
` : `1. two pictures, pick one      (index.php, done)
2. ranking                     (need ${NICK.toLowerCase()})
3. the pictures: perl import.pl
4. decide if this is a good idea
   (do 3 first)
`,
  [`${MASH}/index.php`]: `<?php
// left or right
require 'db.inc';

list($left, $right) = two_at_random('photos');
show('pick_one', $left, $right);

// no names. just the pictures
?>
`,
  [`${MASH}/rank.txt`]: from('imported', `off the window, before somebody cleans it

  Ea = 1 / (1 + 10^((Rb - Ra) / 400))
  Eb = 1 / (1 + 10^((Ra - Rb) / 400))

everybody starts at 1400
`),
  [`${MASH}/import.pl`]: `#!/usr/bin/perl
# one case per house. no two of them agree on anything
use strict;

my @houses = qw(${HOUSES.kirkland} ${HOUSES.elliot} ${HOUSES.lowell} ${HOUSES.adams});

foreach my $house (@houses) {
    my $list = read_list($house)
        or $list = ask_again_differently($house);   # ${HOUSES.lowell.toLowerCase()}, mostly
    save($house, $list);
}
`,
  [`${PROJECT}/TODO`]: from('imported', f => `1. login                (done)
2. profile page         ${f.sourceRead ? '(done)' : '(see index.php)'}
3. sh launch.sh         ${f.launched ? '(done)' : '(after 2)'}
4. ads                  (${NICK.toLowerCase()} keeps adding this)
5. other schools        ${f.expanded ? '(done)' : f.launched ? 'sh expand.sh' : '(later)'}
`),
  [`${PROJECT}/index.php`]: from('imported', `<?php
// front page
require 'profile.php';

$me = who_is_this($_COOKIE['${COLLEGE.id}']);

if (!$me) {
    show('login');            // ${COLLEGE.id} address or nothing
} else {
    show('home', $me);
}

// TODO profile page. name, house, year, classes, interests. so what
// what do people actually look each other up for
include 'footer.inc';
?>
`),
  [`${PROJECT}/profile.php`]: from('imported', f => `<?php
// one function per fact about a person
// they type it in themselves this time
function who_is_this($cookie) {
    if (!$cookie) return null;
    return lookup('people', md5($cookie));   // good enough for tonight
}
${f.sourceRead ? `
function relationship_status($who) {
    // single, taken, whatever they put
    return lookup('status', $who);
}
` : ''}
function knock($from, $to) {
    // doesn't do anything. leave it
    log_knock($from, $to);
}
?>
`),
  [`${PROJECT}/style.css`]: from('imported', `body   { font: 11px Verdana; background: #f4f8f9; }
.hd    { background: #475a9b; color: #d3e6ee; }
.nav   { background: #1f4f94; }
a      { color: #1f4f94; }   /* blue. I can see blue */
`),
  [`${PROJECT}/launch.sh`]: from('imported', `#!/bin/sh
# run once
cp -r . /var/www/${PROJECT}
/etc/init.d/httpd restart
echo "up"
`),
  [`${PROJECT}/expand.sh`]: from('launched', f => `#!/bin/sh
${f.expanded ? '# it is not a video game\n' : ''}for school in yale columbia stanford bu; do
    ./open_site $school
done
`),
  [`${PROJECT}/tidy.sh`]: from('counting', `#!/bin/sh
sed -i 's/the\\[/[/' header.inc
sed -i '/${PARTNER.full}/d' footer.inc
cvs commit -m "tidy up" header.inc footer.inc
`),
  [`${PROJECT}/header.inc`]: from('sourceRead', f => `<?php /* header.inc -- goes on every page */ ?>
<div class="hd">
  <h1>${siteName(f)}</h1>
</div>
`),
  [`${PROJECT}/footer.inc`]: from('imported', footer),
  [`${PROJECT}/ledger.csv`]: from('imported', f => f.landed ? `date,item,${PARTNER.id},${OWNER.id}
2004-01-09,"opening the account",1000.00,later
2004-02-04,"pizza, launch",0.00,14.25
2004-04-02,"New York",,
2004-06-01,"second deposit, for the summer",18000.00,later
${f.counting ? '2004-07-28,"account frozen",,\n2004-07-30,"account reopened",,\n' : ''}${f.tidied ? '2004-11-30,"check for 19000.00, not cashed",,\n' : ''}total,,19000.00,14.25
` : `date,item,${PARTNER.id},${OWNER.id}
2004-01-09,"opening the account",1000.00,later
${f.launched ? `2004-02-04,"pizza, launch",0.00,14.25\ntotal,,1000.00,14.25` : 'total,,1000.00,0.00'}
`),
  [`${PROJECT}/shares.csv`]: from('imported', f => f.counting ? `who,january,april,august,december
${OWNER.id},70%,65%,51%,51%
${PARTNER.id},30%,30%,34.4%,0.03%
${DUSTIN.id},,5%,6.81%,6.81%
${SEAN.id},,,6.47%,6.47%
` : f.landed ? `who,january,april
${OWNER.id},70%,65%
${PARTNER.id},30%,30%
${DUSTIN.id},,5%
` : `who,january
${OWNER.id},70%
${PARTNER.id},30%
`),
  [`${PROJECT}/old/mission.txt`]: from('imported', `First draft:  A complete directory of ${COLLEGE.name}.
Second draft: The whole social life of a college, except you can search it.
${NICK}'s:       Where your friends are. (Also: advertisers?)

Going with the second. Struck the parentheses.
`),
  '.fetchmailrc': `# college mail, so I don't have to log in over there to not read it
poll mail.${COLLEGE.id} proto pop3
  user "${OWNER.id}" is ${OWNER.id} here
`,
  'notes/crimson.txt': from('served', `saved from the crimson

  STUDENT ACCUSED OF FEEDING CHICKEN TO CHICKEN

  ${PARTNER.full}, co-founder of the website ${PROJECT}, was seen in the
  ${HOUSES.kirkland} dining hall last week giving pieces of his dinner to a live
  chicken. The dinner was chicken. He said he had been told to look after
  the bird for a week, and declined to say by whom.

he fed it chicken
`),
  'notes/art107.txt': f => `ART 107. haven't done any of the reading. plenty of time

things I know about ruins:
 1. they used to be buildings
 2.
${f.landed ? `
final is on four paintings
may 10   put all four on a page. not under my name
may 11   disagreed with myself on two of them. now they're all answering
may 14   final. fine
` : ''}`,
  [`notes/${PARTNER.id}.txt`]: f => `${NICK.toLowerCase()}
 - oil formula. does it work for things that aren't oil
 - thursday.  move
${f.imported ? ` - linux box was 200 more. already bought it. tell him
 - phoenix mailing list. need the whole thing
 - ads  (no)
` : ''}${f.landed ? ` - jul 24 he lands at SFO, late. pick him up
` : ''}${f.counting ? ` - jul 30 get him on a plane. signature
` : ''}`,
  'notes/twins.txt': from('imported', f => `two rowers and a friend want a dating site. you need a ${COLLEGE.id} address to get in
met them in the bike room of their club. that's as far as I'm allowed
said I was in
${f.served ? `
feb 9     letter from their lawyer. very heavy paper
feb 12    guy at student legal says write back. wrote back

student legal wants everything I sent:
 nov 30   read your stuff. doesn't look hard. basics up tomorrow night
 dec 1    sorry, missed your calls. problem set
 dec 10   bad week. have to postpone
 dec 15   problem set, about 15 hours. not free till wednesday
 jan 14   not sure there's enough here to get people to show up
` : ''}`),
  '.trash/to_erica.txt': `${ERICA.first},

I'm sorry
I'm sorry you
I'm sorry if what I said about BU was
It's a perfectly good school. Statistically
`,
  '.trash/move_out_here.txt': from('landed', `you have to move out here. this is where it's all happening
the connections, the energy
you're going to get left behind

I want
I want
I need you out here
`),
  '.trash/reasons_a_club_should_want_me.txt': f => `1. 1600
2. wrote a music player. turned down money for it. gave it away
3. can't row. (is this a reason?)
4.${f.imported ? `\n\n${NICK.toLowerCase()} got punched. probably a diversity thing` : ''}
`,
  '.trash/thursday.txt': `things to say at dinner with ${NICK.toLowerCase()}
 - sorry about last thursday
 - sorry about the thursday before
 - ask how he is. then WAIT
`,
  '.trash/reply_to_dean_draft.txt': from('imported', `Dear Dean ${DEAN.last},

Thank you for the opportunity to explain how your network
I understand the Board feels that I
I believe the word you were looking for is "thanks"
With respect,
`),
  // Five years late, for a class he left. It is about a poem.
  '.trash/lit12_pushkin.txt': from('later', `LIT 12
Response: Alexander Pushkin, "I Loved You Once"
500 words. Due Thursday, Nov 20, 2003

It's eight lines. I don't know how you get 500 words out of it.

I skimmed it the week it was assigned and figured it was about a girl.
It probably is.

I read it again. He's not asking for anything. He doesn't try to get the
person back and he doesn't explain what happened. He just says he loved
them, and he was shy, and he was jealous, and he never said so at the time.

I don't know why he didn't. It's not that hard to say. I think he figured
the person knew.

Then at the end he hopes somebody else loves them that much. I didn't
understand that part the first time. I think he just wants the person to be
all right.

This isn't 500 words.

Sorry this is late.
`),
  '.trash/masthead.txt': from('launched', `${OWNER.full}, Founder

${PARTNER.full}, Co-Founder
${PARTNER.full}, CFO
${PARTNER.full}, Business
${FULL_CREDIT}     <- this
`),
}

const abs = (p: string) => p === '' ? HOME : HOME + '/' + p
export const paths = Object.keys(files).map(abs)
const present = (f: Flags) => paths.filter(p => read(p, f) !== null)
export function read(path: string, f: Flags): string | null {
  const key = path.slice(HOME.length + 1)
  if (!path.startsWith(HOME + '/') || !Object.hasOwn(files, key)) return null
  const t = files[key]
  return typeof t === 'function' ? t(f) : t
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
