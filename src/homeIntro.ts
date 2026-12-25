import './homeIntro.css'

export function homeIntro(reveal: () => void) {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const internal = document.referrer && new URL(document.referrer).origin === location.origin
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (location.pathname !== '/' || location.hash || location.search ||
      navigation?.type === 'back_forward' || (internal && navigation?.type !== 'reload') ||
      reduced.matches || !Element.prototype.animate) {
    reveal()
    return
  }

  const root = document.getElementById('root')!
  const curtain = document.createElement('div')
  curtain.id = 'home-intro'
  curtain.setAttribute('data-lenis-prevent','')
  curtain.setAttribute('role','status')
  curtain.setAttribute('aria-label','Loading')
  curtain.innerHTML = '<div class="introClip" aria-hidden="true"><div class="introMark"><div class="introLabel"></div><div class="introLine"></div></div></div>'
  const mark = curtain.querySelector('.introMark')!
  const label = mark.querySelector('.introLabel')!
  label.textContent='Loading'
  document.body.append(curtain)
  root.inert = true
  document.documentElement.classList.add('introducing')

  let started = false
  let done = false

  const show = () => {
    if (!started) { started = true; reveal() }
  }
  function finish() {
    if (done) return
    done = true

    clearTimeout(safety)
    window.removeEventListener('pagehide',finish)
    reduced.removeEventListener('change',finish)
    document.documentElement.classList.remove('introducing')
    root.inert = false
    curtain.remove()
    show()
  }
  const safety = window.setTimeout(finish, 8500)
  window.addEventListener('pagehide',finish)
  reduced.addEventListener('change',finish)


  const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms))
  async function play() {
    await Promise.race([document.fonts.load('500 14px "DM Sans Variable"','Loading').catch(()=>{}),wait(1250)])
    if(done)return
    curtain.classList.add('running')
    await wait(2900)
    if (done) return
    await mark.animate(
      [{transform:'translateY(0)'}, {transform:'translateY(-110%)'}],
      {duration:480, easing:'cubic-bezier(.66,0,.23,1)', fill:'forwards'}
    ).finished
    if(done)return
    show()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    if(done)return
    await curtain.animate(
      [{transform:'translateY(0)'}, {transform:'translateY(-100%)'}],
      {duration:680, easing:'cubic-bezier(.76,0,.2,1)', fill:'forwards'}
    ).finished
  }
  play().then(finish, finish)
}
