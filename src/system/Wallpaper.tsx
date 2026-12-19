/** Original scene: the view from the dorm window. The sky follows the hour of each stage. */
const skies = [['#0b1f47', '#1d4f8c', '#4f9bc9'], ['#081938', '#153c70', '#2f74a8'], ['#17305e', '#3a5f92', '#8fa9bd'], ['#06142e', '#102f5a', '#235b8a'], ['#2a66a8', '#6fb0da', '#d3ecf5']]
export function Wallpaper({ stage }: { stage: number }) {
  const [a, b, c] = skies[stage], hand = [[-14, 5], [13, -8], [-15, 0], [7, -13], [-7, -13]][stage]
  return <svg className="wall" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient></defs>
    <rect width="1280" height="800" fill="url(#sky)" />
    {stage < 4 && <g fill="#e9e2cf">{[[210, 90], [420, 50], [700, 110], [930, 40], [1190, 130], [560, 30], [820, 190], [330, 180]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.2" />)}</g>}
    <path d="M0 640h150v-60h120v40h170v-70h60l40-50 40 50h150v60h180v-30h130v50h240v180H0z" fill="#10294a" />
    <path d="M1130 620V330h14v-60l36-80 36 80v60h14v290z" fill="#0c2140" /><circle cx="1180" cy="305" r="17" fill="#f0c677" /><path d={`M1180 305l${hand[0]} ${hand[1]}M1180 305l${[[0, -9], [-5, -7], [3, 8], [-5, -7], [4, 8]][stage].join(' ')}`} stroke="#0c2140" strokeWidth="2" />
    <g fill="#f0c677">{[[176, 600], [204, 600], [470, 580], [620, 590], [800, 640], [830, 640], [60, 665], [240, 600], [700, 590], [900, 640], [520, 570], [980, 650]].slice(0, stage >= 3 ? 12 : 6).map(([x, y]) => <path key={x} d={`M${x} ${y}h9v12h-9z`} />)}</g>
    <path d="M0 800V700q60-40 120 0 70-50 140 5 90-45 170 5 80-50 170 0 90-45 180 5 80-50 170 0 80-45 170 0 80-40 160 5v80z" fill="#081730" />
  </svg>
}
