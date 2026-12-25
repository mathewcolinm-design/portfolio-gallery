const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// Group related text and media so a whole screen settles in one short sequence.
const targets = [
  '.opening > *', '.switchboard', '.sheet', '.directory', '.tile',
  '.projectIntro > div:first-child > *', '.projectIntro > .cover', '.numbers',
  'article section > :not(.gallery)', '.gallery figure', '.next',
  '.about > section > *', '.rows section > :is(h2,p)', '.jobLine', '.processRail h2',
  '.lab > p', '#type-study > *', '.contact > *', 'footer .wrap > *'
].join(',')

export function startPageMotion(){
  if(!('IntersectionObserver' in window)) return
  const seenProjects = new Set<string>()
  const observer = new IntersectionObserver(entries => {
    let order = 0
    for(const entry of entries){
      if(!entry.isIntersecting || !entry.target.isConnected) continue
      const el = entry.target as HTMLElement
      observer.unobserve(el)
      if(el.dataset.project) seenProjects.add(el.dataset.project)
      el.style.setProperty('--entrance-delay', Math.min(order++, 3)*35+'ms')
      el.dataset.entrance=el.matches(':focus-within')?'focused':'visible'
    }
  },{rootMargin:'0px 0px 48px'})

  function watch(el:HTMLElement){
    // React can move an existing node when the filter changes its order.
    // Removing the animation selector prevents a fresh CSS animation on reinsert.
    if(el.dataset.project && seenProjects.has(el.dataset.project)){
      delete el.dataset.entrance
      return
    }
    el.dataset.entrance='waiting'
    observer.observe(el)
  }

  // Filters can remove and recreate tiles. Keep their identity for this visit.
  const changes = new MutationObserver(records => {
    for(const record of records){
      record.removedNodes.forEach(n => {
        if(n instanceof HTMLElement){observer.unobserve(n);n.querySelectorAll('.sheet').forEach(el=>observer.unobserve(el))}
      })
      record.addedNodes.forEach(n => {
        if(n instanceof HTMLElement && n.matches('.collectionBody')) n.querySelectorAll<HTMLElement>('.sheet').forEach(watch)
      })
    }
  })

  function reset(){
    observer.disconnect()
    changes.disconnect()
    seenProjects.clear()
    document.querySelectorAll<HTMLElement>('[data-entrance]').forEach(el => {
      delete el.dataset.entrance
    })
    if(reduced.matches) return
    document.querySelectorAll<HTMLElement>(targets).forEach(watch)
    const grid=document.querySelector('#work')
    if(grid) changes.observe(grid,{childList:true,subtree:true})
  }
  reset()
  document.addEventListener('focusin',event => {
    if(event.target instanceof Element){
      const el=event.target.closest<HTMLElement>('[data-entrance="visible"]')
      if(el) el.dataset.entrance='focused'
    }
  })
  reduced.addEventListener('change',reset)
  // Back/Forward can restore a complete document without re-running React.
  window.addEventListener('pageshow',event => {
    if(event.persisted) reset()
  })
}
