/** Runs before first paint so the correct theme shows with no flash */
const code = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("mml-theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";d.setAttribute("data-theme",t);d.classList.add("js")})()`
/** Fallback for pages rendered as an error shell (404), where the head script does not run */
export function ensureTheme() {
  const d = document.documentElement
  if (d.hasAttribute('data-theme')) return
  let t: string | null = null
  try { t = localStorage.getItem('mml-theme') } catch {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  d.setAttribute('data-theme', t)
  d.classList.add('js')
}
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />
}
