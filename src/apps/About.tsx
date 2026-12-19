import { OS } from '../content/names'
export default function About() {
  return <div className="about sunk scroll">
    <h2>{OS.full}</h2><p>One dorm computer, one long night in October 2003.</p><hr />
    <p>An unofficial, non-commercial tribute to the mood of <i>The Social Network</i> (2010) and to the software of its era. Not affiliated with the film, its makers, or any real company. Every person, school, website and line of text here is invented. Nothing you type leaves this page.</p>
    <p lang="zh-CN">这是一个非官方、非盈利的致敬作品，献给电影《社交网络》（2010）的气质和那个年代的软件。与影片、制作方及任何真实公司无关。站内的人物、学校、网站和文字均为虚构。你输入的内容不会离开本页面。</p>
  </div>
}
