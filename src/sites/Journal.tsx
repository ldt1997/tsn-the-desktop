import { useContext, useRef, useState, type ReactNode } from 'react'
import { posts, type Post } from '../content/blog'
import { OWNER, SITES } from '../content/names'
import { stageOf, useStory, type Entry } from '../story/store'
import { A, Nav } from './Page'

const J = SITES.journal.url
const LIMIT = 600
const name = <i>{SITES.journal.name}</i>

/** The page furniture: a pale strip, a navy bar of links, a big blue heading. */
function Frame({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <div className="zk">
    <div className="zkbar">
      <A to={J + 'journal'}>Welcome</A><A to={J + 'search'}>Search</A><A to={J + 'help'}>Help</A><A to={J + 'about'}>About</A>
    </div>
    <div className="zkbody"><h1>{title}</h1>{children}</div>
  </div>
}

/** The owner's posts and the visitor's own entries, oldest first. */
export function timeline(st: number, done: boolean, entries: Entry[]): (Post | Entry)[] {
  const out: (Post | Entry)[] = []
  for (let i = 0; i <= st; i++) out.push(...posts.filter(p => p.stage === i && !p.ending), ...entries.filter(x => x.stage === i))
  if (done) out.push(...posts.filter(p => p.ending), ...entries.filter(x => x.stage === 5))
  return out
}

/** Bold, italics and links, as typed. Anything else stays text. Links only lead to addresses on this machine. */
function markup(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(/<(b|i)>([^]*?)<\/\1>|<a href="([^"]*)">([^]*?)<\/a>/g)) {
    out.push(text.slice(at, m.index))
    const Tag = m[1] as 'b' | 'i' | undefined
    out.push(Tag ? <Tag key={m.index}>{markup(m[2])}</Tag> : <A key={m.index} to={m[3]}>{m[4]}</A>)
    at = m.index + m[0].length
  }
  return [...out, text.slice(at)]
}

function Article({ post }: { post: Post | Entry }) {
  return <article>
    <h2>{post.title}</h2>
    <small>{post.day} {post.time}</small>
    {typeof post.body === 'string' ? <p className="own">{markup(post.body)}</p> : post.body.map(b => <p key={b}>{b}</p>)}
    {'link' in post && post.link && <p><A to={post.link.url}>{post.link.text}</A></p>}
  </article>
}

function Journal() {
  const st = useStory(stageOf), done = useStory(s => !!s.credit), entries = useStory(s => s.entries)
  return <Frame title={name}>
    <p className="sub">corrections welcome. they will be corrected. <A to={J + 'write'}>write something</A></p>
    {timeline(st, done, entries).reverse().map((p, i, all) => <Article key={all.length - i} post={p} />)}
  </Frame>
}

function Write() {
  const go = useContext(Nav), write = useStory(s => s.write)
  const [title, setTitle] = useState(''), [body, setBody] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)
  const left = LIMIT - body.length
  const wrap = (open: string, close: string) => {
    const el = area.current!, { selectionStart: a, selectionEnd: b } = el
    if (body.length + open.length + close.length > LIMIT) return
    setBody(body.slice(0, a) + open + body.slice(a, b) + close + body.slice(b))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + open.length, b + open.length) })
  }
  const submit = () => { if (body.trim()) { write(title, body); go(J + 'sent') } }
  return <Frame title={<>Post to {name}</>}>
    <form className="write" autoComplete="off" onSubmit={e => { e.preventDefault(); submit() }}>
      <label>Subject <input maxLength={60} value={title} onChange={e => setTitle(e.target.value)} /></label>
      <div className="tools">
        <button type="button" aria-label="Bold" onClick={() => wrap('<b>', '</b>')}><b>B</b></button>
        <button type="button" aria-label="Italic" onClick={() => wrap('<i>', '</i>')}><i>I</i></button>
        <button type="button" aria-label="Link" onClick={() => wrap('<a href="">', '</a>')}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <circle cx="7" cy="6.5" r="5.5" fill="#3f78b5" stroke="#16304f" /><path d="M1.5 6.5h11M7 1q-4 5.5 0 11M7 1q4 5.5 0 11" fill="none" stroke="#cfe3f2" />
          <path d="M7 12.5h3M11 12.5h4" stroke="#16304f" strokeWidth="3" /><path d="M8.5 12.5h5" stroke="#d8d8d8" />
        </svg></button>
        <button className="post" disabled={!body.trim()}><svg width="20" height="16" viewBox="0 0 20 16" aria-hidden><path d="M10 1l9 8h-5v6H6V9H1z" fill="#4d8fc9" stroke="#2c6396" /></svg>Post</button>
      </div>
      <textarea ref={area} aria-label="Entry" rows={11} maxLength={LIMIT} value={body} onChange={e => setBody(e.target.value)} />
      <div className="row"><A to={J + 'journal'}>Think better of it</A><small>{left > 80 ? `${left} characters of rope` : `${left}. wrap it up`}</small></div>
    </form>
  </Frame>
}

function Sent() {
  const last = useStory(s => s.entries[s.entries.length - 1])
  return <Frame title={last ? 'Well. You said it.' : 'You have not said anything.'}>
    <small>{last ? `${last.day} ${last.time}` : 'not yet'}</small>
    <p>{last ? 'There is no button for taking it back. I looked. I also wrote this software, so that one is on me.' : 'This may be the wiser choice.'}</p>
    <p><A to={J + 'journal'}>See how it looks from outside</A> &nbsp;/&nbsp; <A to={J + 'write'}>{last ? 'Keep going, apparently' : 'Start'}</A></p>
  </Frame>
}

const pages: Record<string, () => ReactNode> = {
  '': Journal, journal: Journal, write: Write, sent: Sent,
  search: () => <Frame title="Search"><p>It's one page. Scroll.</p></Frame>,
  help: () => <Frame title="Help"><p>&lt;b&gt;, &lt;i&gt; and links work. Nothing else does. If you need something else, shorten it.</p></Frame>,
  about: () => <Frame title={<>About {name}</>}><p>Written, hosted and proofread by {OWNER.first}. Comments are off. They were on for a day.</p></Frame>,
}
/** The page at this path, or null if the journal has no such page. */
export function journalPage(path: string) {
  const View = Object.hasOwn(pages, path) ? pages[path] : undefined
  return View ? <View key={path} /> : null
}
