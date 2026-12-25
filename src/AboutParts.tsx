import {useEffect, useRef, useState, type PointerEvent} from 'react'
import {MagnifyingGlass as ScanSearch,Crosshair as Focus,PencilRuler,Browser as PanelsTopLeft,Cursor as MousePointer2,Flask as FlaskConical,PaperPlaneTilt as Send} from '@phosphor-icons/react'
import {jobs,projects,designProcess,logoFor} from './data/content'
import {framePointer} from './pointerMotion'

function ExperienceRow({index}:{index:number}){
 const job=jobs[index]
 const project=projects.find(p=>p.slug===job.project)
 const logo=logoFor(job.company)
 const [open,setOpen]=useState(false)
 const preview=useRef<HTMLDivElement>(null)
 const [pointer]=useState(()=>framePointer((clientX,clientY)=>{
   const node=preview.current
   if(!node)return
   const x=Math.max(12,Math.min(clientX+18,innerWidth-node.offsetWidth-18))
   const y=Math.max(12,clientY-node.offsetHeight-18)
   node.style.transform='translate3d('+x+'px,'+Math.max(y,10)+'px,0)'
   node.classList.add('shown')
 }))
 const timer=useRef(0)
 const hovering=useRef(false)
 function hide(){pointer.cancel();preview.current?.classList.remove('shown')}
 function leave(){
   hovering.current=false
   clearTimeout(timer.current)
   hide()
   setOpen(false)
 }
 useEffect(()=>{
   window.addEventListener('blur',leave)

   return ()=>{clearTimeout(timer.current);pointer.cancel();window.removeEventListener('blur',leave)}
 },[])
 function follow(e:PointerEvent<HTMLDivElement>){
   const node=preview.current
   if(e.pointerType!=='mouse'||e.buttons)return
   if(!hovering.current){
     hovering.current=true
     timer.current=window.setTimeout(()=>setOpen(true),95)
   }
   if(!node)return
   pointer.move(e.clientX,e.clientY)
 }
 return <div className="job" onPointerMove={follow}
  onPointerLeave={e=>{if(e.pointerType==='mouse'&&!e.currentTarget.querySelector(':focus-visible'))leave();else hide()}}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)&&!e.currentTarget.matches(':hover'))leave()}}
  onKeyDown={e=>{hide();if(e.key==='Escape')leave()}}>
  <button className="jobLine" aria-expanded={open} aria-controls={'role-'+index} onClick={e=>{if(e.detail&&hovering.current)setOpen(true);else setOpen(!open)}}>
   <span className="company">{job.company}</span><span className="role">{job.role}</span>
   <span className="dates">{job.dates}</span>
  </button>
  <div className="fold" id={'role-'+index} inert={!open}>
   <div><div className="jobCopy">
    <p>{job.text}</p>
    {project&&<a href={'/work/'+project.slug}>View {project.name}</a>}
   </div></div>
  </div>
  {(project||job.preview)&&<div ref={preview} aria-hidden="true" className="jobFloat"><div>
   {project?.cover?<img src={project.cover} alt=""/>:<div className="previewText">
   {logo&&<img src={logo} alt=""/>}<strong>{job.preview}</strong></div>}
   <span>{project?.name||job.company}<small>{project?.focus||job.role}</small></span>
  </div></div>}
 </div>
}
export function Experience(){
 return <section className="chapter experience" id="experience"><h2>Experience</h2>
 {jobs.map((job,index)=><ExperienceRow key={job.company} index={index}/>)}</section>
}
const icons=[ScanSearch,Focus,PencilRuler,PanelsTopLeft,MousePointer2,FlaskConical,Send]
export function Process(){
 const [selected,select]=useState(0)
 const steps=useRef<HTMLDivElement>(null)
 useEffect(()=>{
   const root=steps.current
   if(!root)return
   const cards=Array.from(root.children)
   let frame=0,active=-1
   const measure=()=>{
     frame=0
     const middle=innerHeight*(innerWidth<760 ? .47 : .54)
     let nearest=Infinity,next=0
     cards.forEach((el,i)=>{
       const r=el.getBoundingClientRect()
       const distance=Math.abs(r.top+r.height/2-middle)
       if(distance<nearest){nearest=distance;next=i}
     })
     if(active!==next){active=next;select(next)}
   }
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)}
   const resize=new ResizeObserver(schedule)
   resize.observe(root)
   measure()
   window.addEventListener('scroll',schedule,{passive:true})
   window.addEventListener('resize',schedule)
   return ()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
 },[])
 return <section id="process" className="chapter process">
 <div className="processGrid">
 <div className="processRail">
 <h2>My process</h2>
 <ol className="timeline" aria-hidden="true">{designProcess.map((s,i)=>{
   const Icon=icons[i]||Focus
   return <li key={s.name} className={i<=selected?'reached':''}>
    <div className="stepName" data-current={selected===i}>
     <span><Icon size={18}/></span>{s.name}
    </div>
   </li>
 })}</ol></div>
 <div ref={steps} className="processSteps">
 {designProcess.map((stage,i)=><div key={stage.name} className="stageCopy" data-current={selected===i}>
   <div><small>Step {i+1} of {designProcess.length}</small>
   <h3>{stage.name}</h3><p>{stage.line}</p>
   <ul>{stage.methods.map(m=><li key={m}>{m}</li>)}</ul>
   {stage.loop&&<small className="iteration">Design, prototype and test again</small>}
   </div>
  </div>)}
 </div>
 </div></section>
}
