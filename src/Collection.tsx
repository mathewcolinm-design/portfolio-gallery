import {paintPointer} from './paintPointer'
﻿import {useEffect,useRef,useState} from 'react'
import {Columns as Columns2,Square,Rows as Rows3,SquaresFour as LayoutGrid,CaretRight,CaretLeft} from '@phosphor-icons/react'
import {projects,experiments,profile,type Project} from './data/content'
import {framePointer} from './pointerMotion'
import './editions.css'

export const indexed=document.documentElement.dataset.edition==='index'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const groups=['All','Case study','Motion','Playground','UI design']
const keys=['all','case-studies','motion','exploration','ui']
type Item={id:string;name:string;title:string;category:number;url:string;poster?:string;alt?:string;movie?:string;p?:Project}
const entries:Item[]=projects.map(p=>{
 const file=(n:string)=>p.shots.find(s=>s.src?.includes(n))?.src
 const poster=p.slug==='certinal-brand'?file('09-website'):p.slug==='pricepal'?file('08-overview'):p.cover
 return {id:p.slug,name:p.name,title:p.projectTitle,category:p.categories.includes('Case studies')?1:p.categories.includes('Motion')?2:3,url:'/work/'+p.slug,p,
 poster:p.poster||poster||p.cover,alt:p.poster?undefined:p.slug==='certinal-brand'?file('08-stationery'):p.slug==='pricepal'?p.cover:undefined,
 movie:p.thumbnail||p.shots.find(s=>/\.(mp4|webm)($|\?)/.test(s.src||''))?.src}
})
entries.push({id:'type-study',name:'Play',title:'Variable type study',category:3,url:'/playground#type-study'})
experiments.forEach((e,i)=>{if(e.src)entries.push({id:'study-'+i,name:e.title,title:e.note,category:3,url:'/playground#study-'+i,poster:e.src})})

function Artwork({item,live=false}:{item:Item;live?:boolean}){
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(!item.poster)paintPointer(box.current)},[item])
 const [inside,setInside]=useState(false)
 useEffect(()=>{
   if(!box.current||!window.IntersectionObserver)return
   let seen=false
   const sync=()=>setInside(seen&&!document.hidden&&!motion.matches)
   const obs=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()})
   obs.observe(box.current)
   document.addEventListener('visibilitychange',sync)
   motion.addEventListener('change',sync)
   return ()=>{obs.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync)}
 },[])
 const [warmed,warm]=useState(false)
 const playing=inside&&(live||!!item.p?.thumbnail)
 const movie=useRef<HTMLVideoElement>(null)
 const src=inside&&(playing||warmed)?item.movie:undefined
 useEffect(()=>{
   if(playing&&item.movie&&!warmed)warm(true)
   const video=movie.current
   if(!video)return
   if(playing)void video.play().catch(()=>{})
   else video.pause()
 },[playing,src])
 const [tilt]=useState(()=>framePointer((x,y)=>{
   const el=box.current
   if(!el||motion.matches)return
   const r=el.getBoundingClientRect()
   el.style.setProperty('--x',((x-r.left)/r.width-.5)*12+'px')
   el.style.setProperty('--y',((y-r.top)/r.height-.5)*12+'px')
 }))
 useEffect(()=>()=>tilt.cancel(),[tilt])
 return <div ref={box} className="mount" data-art={item.id} aria-hidden="true"
  onPointerMove={e=>{if(e.pointerType==='mouse')tilt.move(e.clientX,e.clientY)}}
  onPointerLeave={e=>{tilt.cancel();e.currentTarget.style.removeProperty('--x');e.currentTarget.style.removeProperty('--y')}}>
   <div className="print">
    {item.poster?<img onLoad={e=>paintPointer(box.current,e.currentTarget)} className="still" src={item.poster} alt="" loading="lazy" decoding="async"/>:
     item.id==='type-study'?<div className="typeCard"><span>Play</span></div>:
     <div className="filmPoster"><span>Certinal</span><span>Product films</span><small>4K &nbsp; / &nbsp; 2026</small></div>}
    {item.alt&&<img className="alternate" src={item.alt} alt="" loading="lazy"/>}
    {src&&(/\.gif($|\?)/i.test(src)?<img className={playing?"reel ready": "reel"} src={src} alt="" onLoad={e=>paintPointer(box.current,e.currentTarget,true)}/>:
      <video ref={movie} className={playing?"reel active":"reel"} key={src} src={src} playsInline loop muted onPlaying={e=>{
        const clip=e.currentTarget
        clip.dataset.ready="true"
        if(!item.p?.thumbnail||clip.dataset.sampled)return
        clip.dataset.sampled="true"
        paintPointer(box.current,clip,true)
        // Try again after an opening black frame without sampling every frame.
        clip.addEventListener('timeupdate',()=>{
          if(clip.isConnected)paintPointer(box.current,clip,true)
        },{once:true})
      }}/>)}
   </div>
 </div>
}

function Sheet({item}:{item:Item}){
 const [live,set]=useState(false)
 return <a className="sheet" data-project={item.id} data-label={item.name} href={item.url} onPointerEnter={()=>set(true)} onPointerLeave={()=>set(false)} onFocus={()=>set(true)} onBlur={()=>set(false)}>
  <Artwork item={item} live={live}/>
  <div className="legend"><span>{item.title}</span><span>{groups[item.category]}</span></div>
 </a>
}

export function NextProjects({current}:{current:Project}){
 const work=entries.filter(item=>item.p)
 const i=work.findIndex(item=>item.id===current.slug)
 if(i<0||work.length<2)return null
 const next=work.slice(i+1).concat(work.slice(0,i)).slice(0,2)
 return <section className="nextProjects" aria-labelledby="next-projects">
   <h2 id="next-projects">{next.length===1?'Next project':'Next projects'}</h2>
   <div className="sheets">{next.map(item=><Sheet key={item.id} item={item}/>)}</div>
 </section>
}

function IndexView({items}:{items:Item[]}){
 const [i,set]=useState(0)
 const item=items[i]||items[0]
 if(!item)return null
 const step=(d:number)=>set((i+d+items.length)%items.length)
 return <div className="directory">
   <div className="entries">
   {items.map((it,n)=><a href={it.url} key={it.id} data-selected={n===i} onFocus={()=>set(n)} onPointerEnter={e=>{if(e.pointerType==='mouse')set(n)}}>
    <span>{String(n+1).padStart(2,'0')}</span><span>{it.name}</span><span>{it.p?.year||'Study'}</span>
   </a>)}
   </div>
   <div className="stage">
    <a className="focusArt" key={item.id} href={item.url} aria-label={item.title} data-label={item.name}><Artwork item={item} live/></a>
    <div className="stageLine"><a href={item.url}>{item.title}</a><div><button aria-label="Previous preview" onClick={()=>step(-1)}><CaretLeft weight="regular" size={17}/></button><button aria-label="Next preview" onClick={()=>step(1)}><CaretRight weight="regular" size={17}/></button></div></div>
   </div>
 </div>
}

function activeFilter(){
 const path=location.pathname.replace(/\/$/,'')
 const slug=path==='/motion'||path==='/ui'?path.slice(1):new URLSearchParams(location.search).get('show')
 return Math.max(0,keys.slice(0,3).indexOf(slug||'all'))
}
export function Collection({archive=false}:{archive?:boolean}){
 const [filter,choose]=useState(activeFilter)
 const [alt,change]=useState(false)
 const [small,compact]=useState(innerWidth<760)
 const directory=indexed&&!alt&&!small
 const options=groups.slice(0,3)
 const items=entries.filter(e=>!filter||e.category===filter||(filter===4&&e.p?.categories.includes('UI design')))
 useEffect(()=>{
   const resize=()=>compact(innerWidth<760)
   const restore=()=>choose(activeFilter())
   addEventListener('resize',resize);addEventListener('popstate',restore)
   return ()=>{removeEventListener('resize',resize);removeEventListener('popstate',restore)}
 },[])
 const views=indexed?['Index','Grid']:['Two columns','One column']
 const icons=indexed?[Rows3,LayoutGrid]:[Columns2,Square]
 return <section className="collection" id="work" aria-label="Projects">

  <div className="switchboard">
   <div className="choices" role="group" aria-label="Project categories">
    {options.map((label,n)=><button type="button" key={label} aria-pressed={n===filter} onClick={()=>{
     if(n===filter)return
     const base=archive?'/work':'/'
     history.pushState(null,'',base+(n?'?show='+keys[n]:'')+(archive?'':'#work'))
     choose(n)
    }}><span>{label}</span></button>)}
   </div>
   {!small&&<div className="viewOptions">{icons.map((Icon,n)=><button key={n} title={views[n]} aria-label={views[n]} aria-pressed={alt===!!n} onClick={()=>change(!!n)}><Icon size={16}/></button>)}</div>}
  </div>
  <div aria-live="polite" className="sr">{items.length} items in {groups[filter]}</div>
  <div className="collectionBody" key={filter+'-'+alt}>
   {directory?<IndexView items={items}/>:<div className={'sheets'+(!indexed&&alt?' single':'')}>{items.map(item=><Sheet key={item.id} item={item}/>)}</div>}
  </div>
 </section>
}

export function Opening(){
 return <section className="opening">
  <h1>{profile.statement[0].replaceAll('**','')}</h1>
  <div className="openingNote"><p>{profile.statement[1]}</p></div>
 </section>
}
