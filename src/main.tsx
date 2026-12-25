import {paintPointer} from './paintPointer'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {useState, useEffect, useLayoutEffect, useRef} from 'react'
import {BehanceLogo,LinkedinLogo,CaretDown,IconContext,SquaresFour as LayoutGrid,List,Check,Play,FilmSlate as Clapperboard,Pause,Moon,Sun} from '@phosphor-icons/react'
import {projects, experiments, profile, education, toolkit, skills, type Project, type Block, type Shot} from './data/content'
import '@fontsource-variable/dm-sans'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {Experience,Process} from './AboutParts'
import './style.css'
import {Collection,Opening,NextProjects,indexed} from './Collection'
import {startPageMotion} from './pageMotion'
import {homeIntro} from './homeIntro'
import {framePointer} from './pointerMotion'

const path=location.pathname.replace(/\/$/,'')||'/'
const current=projects.find(p=>path==='/work/'+p.slug)
const link=(p:Project)=>'/work/'+p.slug
const video=(s:string)=>/\.(mp4|webm)($|\?)/.test(s)
const tabs=[
 {href:'/',name:'Home'},
 {href:'/work',name:'Work'},
 {href:'/playground',name:'Playground'},
 {href:'/about',name:'About'}
]
const activePage=current||path==='/ui'||path==='/motion'?'/work':path
const tab=tabs.find(t=>t.href===activePage)
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
function ProjectCursor(){
 const label=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
   const node=label.current!
   const enabled=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)')
   const pointer=framePointer((x,y)=>{
     const left=Math.max(4,Math.min(x+15,innerWidth-node.offsetWidth-14))
     const top=Math.min(y+22,innerHeight-node.offsetHeight-6)
     node.style.translate=left+'px '+top+'px'
   })
   let active:HTMLAnchorElement|null=null
   const hide=()=>{active=null;pointer.cancel();node.hidden=true}
   function syncColor(event?:Event){
     if(!active||(event&&event.target!==active))return
     for(const key of ['--chip','--label'])node.style.setProperty(key,active.style.getPropertyValue(key))
   }
   let last:PointerEvent|undefined
   function update(e:PointerEvent,hit=e.target){
     last=e
     const target=hit instanceof Element?hit.closest<HTMLAnchorElement>('.tile h2 a,a.next,a[data-label]'):null
     if(!target||!enabled.matches||reduced.matches||e.pointerType!=='mouse'||e.buttons){if(!node.hidden)hide();return}
     const text=target.dataset.label||(target.matches('.next')?'Next project':'View project')
     if(active!==target||node.textContent!==text){
       active=target
       node.textContent=text
       syncColor()
     }
     if(node.hidden)node.hidden=false
     pointer.move(e.clientX,e.clientY)
   }
   const track=framePointer((x,y)=>{if(last)update(last,document.elementFromPoint(x,y))})
   const refresh=()=>{if(last&&enabled.matches&&!reduced.matches)track.move(last.clientX,last.clientY)}
   const reset=()=>{last=undefined;track.cancel();hide()}
   document.addEventListener('projectcolor',syncColor)
   document.addEventListener('pointermove',update)
   document.addEventListener('pointerleave',reset)
   document.addEventListener('pointerdown',reset)
   document.addEventListener('keydown',reset)
   window.addEventListener('scroll',refresh)
   window.addEventListener('blur',reset)
   return ()=>{
     reset()
     document.removeEventListener('projectcolor',syncColor)
     document.removeEventListener('pointermove',update)
     document.removeEventListener('pointerleave',reset)
     document.removeEventListener('pointerdown',reset)
     document.removeEventListener('keydown',reset)
     window.removeEventListener('scroll',refresh)
     window.removeEventListener('blur',reset)
   }
 },[])
 return <span className="cursorLabel" ref={label} hidden aria-hidden="true"/>
}

function switchTheme(change:()=>void){
 const html=document.documentElement
 html.classList.add('changingTheme')
 const commit=()=>{flushSync(change); void html.offsetWidth}
 const clear=()=>html.classList.remove('changingTheme')
 if(!document.startViewTransition||reduced.matches){
   commit();clear()
   return
 }
 const transition=document.startViewTransition(commit)
 transition.finished.then(clear,clear)
}

function ThemeToggle(){
 const [dark,setDark]=useState(document.documentElement.dataset.theme==='dark')
 function apply(next:boolean){
   document.documentElement.dataset.theme=next?'dark':'light'
   setDark(next)
 }
 useEffect(()=>{
   function sync(){
     try{apply((localStorage.getItem('theme')||(indexed?'dark':'light'))==='dark')}catch{}
   }
   window.addEventListener('pageshow',sync)
   window.addEventListener('storage',sync)
   return ()=>{
     window.removeEventListener('pageshow',sync)
     window.removeEventListener('storage',sync)
   }
 },[])
 const Icon=dark?Sun:Moon
 return <button className="themeToggle" type="button" aria-label={dark?'Switch to light mode':'Switch to dark mode'}
   onClick={()=>{
     switchTheme(()=>apply(!dark))
     try{localStorage.setItem('theme',dark?'light':'dark')}catch{}
   }}>
   <Icon size={19} aria-hidden="true"/>
 </button>
}

function MobileToggle({chapters=false}:{chapters?:boolean}){
 const [open,setOpen]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 const id=chapters?'chapter-menu':'site-menu'
 useEffect(()=>{
   if(!open)return
   const panel=document.getElementById(id)!
   const outside=(e:Event)=>{
     const target=e.target as Node
     if(!panel.contains(target)&&!trigger.current?.contains(target))setOpen(false)
   }
   const close=()=>setOpen(false)
   const escape=(e:KeyboardEvent)=>{
     if(e.key==='Escape'){close();trigger.current?.focus()}
   }
   const desktop=matchMedia('(min-width:760px)')
   desktop.addEventListener('change',close)
   document.addEventListener('pointerdown',outside)
   document.addEventListener('focusin',outside)
   document.addEventListener('keydown',escape)
   panel.addEventListener('click',close)
   window.addEventListener('pagehide',close)
   return ()=>{
     desktop.removeEventListener('change',close)
     document.removeEventListener('pointerdown',outside)
     document.removeEventListener('focusin',outside)
     document.removeEventListener('keydown',escape)
     panel.removeEventListener('click',close)
     window.removeEventListener('pagehide',close)
   }
 },[id,open])
 return <button ref={trigger} type="button" className={chapters?'mobileToggle chapterToggle':'mobileToggle menuToggle'}
   aria-label={chapters?'Project sections':'Menu'} aria-controls={id} aria-expanded={open} onClick={()=>setOpen(!open)}>
   {chapters?<>Sections <CaretDown size={14} weight="bold"/></>:<span aria-hidden="true"/>}
 </button>
}

function Header(){
 useEffect(()=>{
   let scroll:Lenis|undefined
   function sync(){
     scroll?.destroy()
     scroll=reduced.matches?undefined:new Lenis({autoRaf:true,lerp:.13,syncTouch:false})
   }
   function navigate(e:MouseEvent){
     if(!scroll||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
     const a=e.target instanceof Element?e.target.closest('a'):null
     if(!a?.hash||a.origin!==location.origin||a.pathname!==location.pathname||a.search!==location.search||a.target)return
     const target=document.getElementById(a.hash.slice(1))
     if(!target)return
     e.preventDefault()
     if(location.hash!==a.hash)history.pushState(null,'',a.hash)
     // Sync with native scrolling (focus, history and cross-page transitions).
     scroll.resize()
     scroll.scrollTo(target,{onComplete:()=>{
       target.tabIndex=-1
       target.focus({preventScroll:true})
     }})
   }
   sync()
   reduced.addEventListener('change',sync)
   document.addEventListener('click',navigate)
   return ()=>{scroll?.destroy();reduced.removeEventListener('change',sync);document.removeEventListener('click',navigate)}
 },[])
 return <header><div className="wrap top">
   {current?<><Contents p={current}/><ThemeToggle/></>:<>
     <a className="signature" href="/" aria-label={profile.name+' home'}>{profile.monogram}</a>
     <MobileToggle/>
     <nav id="site-menu" className="siteLinks" aria-label="Portfolio">
     {tabs.slice(1).map(({href,name})=><a href={href} key={href} aria-current={activePage===href?'page':undefined}>{name}</a>)}
     </nav>
     <a className="resumeLink" href="/Mathew-Colin-Resume.pdf" target="_blank" rel="noopener">Resume</a>
     <ThemeToggle/>
   </>}
 </div></header>
}

// Rounded variation of Phosphor's filled Copy icon (MIT).
function RoundedCopy(){
 return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M8 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4V11a5 5 0 0 0-5-5Z"/>
  <rect x="2" y="8" width="14" height="14" rx="4"/>
 </svg>
}
function Email(){
 const [copied,set]=useState(false)
 async function copy(){
   try{await navigator.clipboard.writeText(profile.email);set(true);setTimeout(()=>set(false),2000)}
   catch{window.location.href='mailto:'+profile.email}
 }
 return <div className="email"><a href={'mailto:'+profile.email}>{profile.email}</a><button aria-label="Copy email address" onClick={copy}>{copied?<Check/>:<RoundedCopy/>}<span aria-live="polite">{copied?'Copied':''}</span></button></div>
}
function Footer(){
 return <footer><div className="wrap">
 {path!=='/contact'&&<><a href="/contact" className="talk">Contact</a><Email/></>}
 <div className="bottom"><small>© {new Date().getFullYear()} {profile.name}</small><a className="social" aria-label="LinkedIn" href={profile.linkedin}><LinkedinLogo size={24} aria-hidden="true"/><span>LinkedIn</span></a>{profile.behance&&<a className="social" aria-label="Behance" href={profile.behance}><BehanceLogo size={26} aria-hidden="true"/><span>Behance</span></a>}<a href="#top" aria-label="Back to top">Back to top</a></div></div></footer>
}
function Contact(){
 return <div className="detail contact chapter"><div className="status">{profile.availability}</div><h1>Let’s talk.</h1><p className="lead">Have a <strong>product role</strong> or <strong>project</strong> in mind? Send me a note.</p><Email/><a className="back" href="/#work">Back to projects</a></div>
}
function Cover({p,preview=false,card=false}:{p:Project,preview?:boolean,card?:boolean}){
 const poster=card?p.cardImage||p.cover:p.cover
 const clip=preview&&p.shots.find(s=>s.src&&video(s.src))?.src
 const ref=useRef<HTMLVideoElement>(null)
 const [playing,set]=useState(false)
 useEffect(()=>{
   const el=ref.current
   if(!el||!window.IntersectionObserver)return
   const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)el.pause()})
   observer.observe(el)
   return ()=>observer.disconnect()
 },[clip])
 function toggle(){
   if(!ref.current)return
   if(playing)ref.current.pause()
   else ref.current.play().catch(()=>set(false))
 }
 return <div className={card?"cover thumbnail":"cover"}>
 {poster?<img loading={card?"lazy":"eager"} decoding="async" src={poster} onLoad={e=>{const img=e.currentTarget;img.classList.toggle("upright",img.naturalHeight>=img.naturalWidth)}} alt={p.name+' project cover'}/>:<div className="film"><Clapperboard/>{p.name}</div>}
 {clip&&<><video className={playing?'preview playing':'preview'} src={clip} ref={ref} muted playsInline preload="none" onPlaying={()=>set(true)} onEnded={()=>set(false)} onPause={()=>set(false)} />
 <button className="play" aria-label={(playing?'Pause ':'Play ')+p.name+' preview'} onClick={toggle}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button></>}
 </div>
}

function emphasis(text=""){
 return text.split(/\*\*(.+?)\*\*/g).map((part,i)=>i%2?<strong key={i}>{part}</strong>:part)
}

function usePackedGrid(category?:string,list=false){
 const grid=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
   const gallery=grid.current!
   if(list){gallery.classList.remove("packed");return}
   if(!window.ResizeObserver)return
   const tiles=gallery.querySelectorAll<HTMLElement>('.tile')
   const resize=()=>{
     const heights=Array.from(tiles,tile=>tile.offsetHeight)
     tiles.forEach((tile,i)=>tile.style.setProperty('--rows',String(heights[i]+16)))
     gallery.classList.add('packed')
   }
   resize()
   const transition=category&&!reduced.matches&&gallery.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
   const observer=new ResizeObserver(resize)
   tiles.forEach(tile=>observer.observe(tile))
   return ()=>{observer.disconnect();if(transition)transition.cancel()}
 },[category,list])
 return grid
}

function paintPointerRef(el:HTMLAnchorElement|null){paintPointer(el)}
function PlaygroundGrid(){
 const grid=usePackedGrid()
 const studies=experiments.flatMap((item,i)=>item.src?[{
   id:'study-'+i,title:item.title,note:item.note,image:item.src,href:item.src
 }]:[])
 // Use work from the portfolio until dedicated Playground images are added.
 if(!studies.length){
   for(const [slug,file,title,note] of [
     ['certinal-brand','13-event-badge','Event badge','Identity'],
     ['pricepal','04-app-icon','PricePal icon','App design']
   ]){
     const project=projects.find(p=>p.slug===slug)
     const image=project?.shots.find(shot=>shot.src?.includes(file))?.src
     if(project&&image)studies.push({id:slug,title,note,image,href:link(project)})
   }
 }
 return <div className="playGrid" ref={grid}>
   <div className="tile">
     <div className="cover typeCard" aria-hidden="true"><span>Play</span></div>
     <div className="cardLine"><h2><a data-label="Play" data-art="type-study" ref={paintPointerRef} href="#type-study">Variable type study</a></h2><span>Interactive</span></div>
   </div>
   {studies.map(item=><div className="tile" id={item.id} key={item.id}>
     <div className="cover"><img onLoad={e=>paintPointer(e.currentTarget.closest(".tile")?.querySelector("a[data-label]")||null,e.currentTarget)} src={item.image} alt="" loading="lazy"/></div>
     <div className="cardLine"><h2><a data-label={item.title} href={item.href}>{item.title}</a></h2><span>{item.note}</span></div>
   </div>)}
 </div>
}

function Playground(){
 return <>
 <section className="lab">
 <p>Experiments in <strong>type</strong>, <strong>motion</strong> and <strong>interaction</strong>.</p>
 <PlaygroundGrid/>
 </section>
 <TypeStudy/>
 </>
}
function TypeStudy(){
 const [position,move]=useState(52)
 const [word,change]=useState('Play')
 const [pointer]=useState(()=>framePointer(x=>move(Math.min(100,Math.max(0,Math.round(x))))))
 useEffect(()=>()=>pointer.cancel(),[pointer])
 return (
 <section id="type-study" aria-label="Variable type study" className="chapter">
 <div className="specimen" onPointerMove={e=>{
   if(e.pointerType==='touch'&&!e.buttons)return
   const rect=e.currentTarget.getBoundingClientRect()
   pointer.move(100*(e.clientX-rect.left)/rect.width,0)
 }}>
 <div aria-label={word} style={{fontSize:'min('+Math.min(25,128/word.length)+'vw, 25svh, 310px)'}}>
 {Array.from(word).map((letter,i)=><span aria-hidden="true" key={i} style={{fontWeight:Math.round(400+300*Math.exp(-Math.pow((i+.5)/word.length-position/100,2)*12))}}>{letter}</span>)}
 </div></div>
 <div className="controls"><label>Type study <input aria-label="Change word" maxLength={8} value={word} placeholder="Type here" onChange={e=>change(e.target.value)}/></label>
 <label>Shift weight <input type="range" min="0" max="100" value={position} onChange={e=>move(+e.target.value)}/></label></div>
 </section>
 )
}

function Blocks({items}:{items:Block[]}){
 const inline=(s:string)=>s.split(/(\*\*.+?\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g).map((t,i)=>{
   if(t.startsWith('**'))return <strong key={i}>{t.slice(2,-2)}</strong>
   const match=t.match(/^\[(.+?)\]\((https?:\/\/[^)]+)\)$/)
   return match?<a key={i} href={match[2]}>{match[1]}</a>:t
 })
 return items.map((b,i)=>b.type==='p'?<p key={i}>{inline(b.text)}</p>:<ul key={i}>{b.items.map(t=><li key={t}>{inline(t)}</li>)}</ul>)
}

function Gallery({shots}:{shots:Shot[]}){
 return <div className="gallery">{shots.map(s=><figure key={s.src}>
 <div className={video(s.src!)?"shotFrame movieFrame":s.height && s.width && s.height>=s.width?"shotFrame portraitFrame":"shotFrame"}>
 {video(s.src!)?<video controls playsInline preload="metadata" src={s.src+'#t=0.1'} aria-label={s.label}/>:<img loading="lazy" decoding="async" width={s.width} height={s.height} alt={s.label} src={s.src}/>}
 </div>
 <figcaption>{s.label}</figcaption></figure>)}</div>
}
// Distribute the ordered screens between the narrative chapters.
const placements:Record<string,number[]>={
 'certinal-brand':[0,0,1,2,3,4,4,5,5,5,5,5,5,5],
 pricepal:[1,2,2,2,3,3,3,3],avitus:[0,2,3,3],fxdx:[0,2,3],'avitus-motion':[0,2]
}
function projectOrigin(){
 const ref=document.referrer && new URL(document.referrer)
 if(ref && ref.origin===location.origin){
   if(ref.pathname==='/about')return '/about#experience'
   if(ref.pathname==='/'||ref.pathname==='/work')return ref.pathname+ref.search+'#work'
   if(ref.pathname==='/playground')return '/playground'
 }
 return '/work'
}

function Contents({p}:{p:Project}){
 const nav=useRef<HTMLElement>(null)
 const [active,set]=useState(-1)
 useLayoutEffect(()=>{
   const strip=nav.current!
   if(innerWidth<760)return
   const link=strip.querySelector<HTMLElement>('[aria-current]')
   if(!link)return
   const center=link.offsetLeft+(link.offsetWidth-strip.clientWidth)/2
   strip.scrollTo({left:center,behavior:reduced.matches?'instant':'smooth'})
 },[active])
 useEffect(()=>{
   const sections=Array.from(document.querySelectorAll('article section'))
   const header=nav.current!.closest('header')!
   let frame=0,previous=-1
   function measure(){
     frame=0
     const line=innerWidth<760 ? header.offsetHeight+42 : (innerHeight+header.offsetHeight)/2
     const next=sections.findIndex(el=>{
       const rect=el.getBoundingClientRect()
       return rect.top<=line && rect.bottom>line
     })
     if(next!==previous){previous=next;set(next)}
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
   const resize=new ResizeObserver(schedule)
   resize.observe(document.querySelector('article')!)
   measure()
   window.addEventListener('scroll',schedule,{passive:true})
   window.addEventListener('resize',schedule)
   return ()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
 },[])
 return <>
   <a className="projectBack" href={projectOrigin()}><Play size={12} aria-hidden="true"/>back</a>
   <MobileToggle chapters/>
   <nav id="chapter-menu" data-lenis-prevent className="sectionNav" ref={nav} aria-label="Project sections">
     {p.story.map((s,i)=><a key={s.id} aria-current={active===i?'location':undefined} href={'#'+s.id}>{s.title}</a>)}
   </nav>
 </>
}
function Case({p}:{p:Project}){
 const shots=p.shots.filter(s=>s.src)
 return <div className="detail study"><section className="chapter projectIntro"><div>
 <small>{p.name}</small><h1>{p.projectTitle}</h1><p className="lead">{emphasis(p.caption)}</p>
 <div className="facts">{[['Company',p.company],['Role',p.role],['Timeline',p.timeline],['Focus',p.focus]].map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}</div>
 </div><Cover p={p}/></section>
 {p.metrics&&<div className="numbers">{p.metrics.map(m=><div key={m.label}><h2>{m.value}</h2>{m.label}<small>{m.detail}</small></div>)}</div>}
 <div className="story">
 <article>{p.story.map((s,i)=><section id={s.id} key={s.id}><h2>{s.title}</h2>
 <Blocks items={s.blocks}/>{s.steps.map(step=><div key={step.title}><h3>{step.title}</h3><Blocks items={step.blocks}/></div>)}
 <Gallery shots={shots.filter((_,j)=>Math.min(placements[p.slug]?.[j]??p.story.length-1,p.story.length-1)===i)}/></section>)}</article></div>
 <NextProjects current={p}/></div>
}
function About(){
 return <div className="about"><section className="bio"><div className="status">{profile.availability}</div><h1>{profile.name}</h1><p className="lead">{emphasis(profile.about)}</p>
 <p className="lead">At <strong>Certinal</strong>, I led a brand redesign, produced product demos for hospital sales teams and built a Figma workflow for <strong>850+ assets across 13 website sections.</strong></p>
 <a className="cv" href="/Mathew-Colin-Resume.pdf" target="_blank" rel="noopener">Resume</a></section>
 <div className="rows"><Experience/><Process/><section className="chapter credentials"><h2>Tools</h2>
 <dl className="toolGroups">{toolkit.map(t=><div key={t.name}><dt>{t.name}</dt><dd>{t.use}</dd></div>)}</dl>
 <h2>Skills</h2><ul className="skillList">{skills.map(skill=><li key={skill}>{skill}</li>)}</ul>
 <h2>Education</h2>{education.map(e=><p key={e.name}>{e.name}<small>{e.place} · {e.dates}</small></p>)}</section></div></div>
}
function Page(){
 if(current)return <Case p={current}/>
 if(path==='/about')return <About/>
 if(path==='/contact')return <Contact/>
 if(path==='/playground')return <Playground/>
 if(path==='/')return <><Opening/><Collection/></>
 if(tab)return <Collection archive/>
 return <div className="detail"><h1>Page not found</h1><a href="/">All projects</a></div>
}
document.title=(current?.name||tab?.name||(path==='/contact'?'Contact':'Page not found'))+' — '+profile.name
const root=createRoot(document.getElementById('root')!)
flushSync(()=>root.render(<IconContext.Provider value={{weight:"fill",size:20}}><div id="top"/><Header/><main className="wrap"><Page/></main><Footer/><ProjectCursor/></IconContext.Provider>))
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
homeIntro(startPageMotion)
