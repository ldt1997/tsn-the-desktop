/** The kind of soft curves a 2003 distribution shipped with. It never changes: he never opened that dialog. */
const bend = 'M0 660C380 640 720 470 1280 90V350C800 560 440 715 0 735z'
const shade = 'M0 735C480 705 840 535 1280 340V800H0z'
const low = 'M0 782C520 756 900 645 1280 495V590C900 715 540 792 120 800H0z'
export function Wallpaper() {
  return <svg className="wall" viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden>
    <defs>
      <linearGradient id="wall-base" x2="1" y2="1"><stop stopColor="#5b7da3" /><stop offset="1" stopColor="#2f4b6c" /></linearGradient>
      <linearGradient id="wall-light" x2="1"><stop stopColor="#93b1cf" stopOpacity="0" /><stop offset=".6" stopColor="#93b1cf" stopOpacity=".42" /><stop offset="1" stopColor="#93b1cf" stopOpacity=".1" /></linearGradient>
      <linearGradient id="wall-dark" x2="1"><stop stopColor="#1c314b" stopOpacity=".08" /><stop offset="1" stopColor="#1c314b" stopOpacity=".5" /></linearGradient>
    </defs>
    <path d="M0 0h1280v800H0z" fill="url(#wall-base)" />
    <path d={bend} fill="url(#wall-light)" /><path d={shade} fill="url(#wall-dark)" /><path d={low} fill="url(#wall-light)" opacity=".6" />
  </svg>
}
