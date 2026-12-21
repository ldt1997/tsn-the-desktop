import { OS } from '../content/names'
export default function About() {
  return <div className="about sunk scroll">
    <h2>{OS.full}</h2><p>One dorm computer, October 2003 to December 2004.</p><hr />
    <p>An unofficial, non-commercial tribute to <i>The Social Network</i> (2010) and to the software of its era. Not affiliated with the film, its makers, or any real company. The story follows the film, which is itself a dramatization. The dialogue, journal entries, code and websites were written for this page; some lines stay deliberately close to the film, and a few short exchanges are quoted from it. None of it quotes a real person. Nothing you type leaves this page.</p>
    <p lang="zh-CN">这是一个非官方、非盈利的致敬作品，献给电影《社交网络》（2010）和那个年代的软件。与影片、制作方及任何真实公司无关。剧情依照影片，而影片本身是戏剧化改编；站内的台词、日记、代码和网站均为本站所写，其中部分台词有意贴近影片，另有少量对白直接引自影片；均非任何真实人物的原话。你输入的内容不会离开本页面。</p>
  </div>
}
