import pointer from './pointer.svg?raw'

type RGB = [number,number,number]
type Media = HTMLImageElement | HTMLVideoElement
const cache=new Map<string,RGB>()
const previewSource=new WeakMap<HTMLElement,string>()

// Combine related shades even if the artwork includes deep shadows or highlights.
function brightHue(pixels:Uint8ClampedArray):RGB|null{
 const weights=new Float64Array(36)
 for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
   const high=Math.max(r,g,b),low=Math.min(r,g,b),range=high-low
   if(pixels[i+3]<128||high<20||range<9)continue
   const hue=high===r?(g-b)/range:high===g?2+(b-r)/range:4+(r-g)/range
   const bin=(hue*6+36)%36
   const weight=Math.min(range/90,1)**1.5
   weights[Math.floor(bin)]+=weight*(1-bin%1)
   weights[(Math.floor(bin)+1)%36]+=weight*(bin%1)
 }
 let best=0,score=0
 for(let i=0;i<36;i++){
   const strength=weights[i]+.7*(weights[(i+35)%36]+weights[(i+1)%36])
   if(strength>score){best=i;score=strength}
 }
 if(score<1)return null
 let offset=0,total=0
 for(let i=-2;i<=2;i++){
   const weight=weights[(best+i+36)%36]
   offset+=i*weight
   total+=weight
 }
 // Keep the winning hue at full HSV brightness with a little white mixed in.
 const hue=(best+offset/total+36)/6
 const channel=(n:number)=>{
   const k=(hue+n)%6
   return Math.round(255*(1-.85*Math.max(0,Math.min(k,4-k,1))))
 }
 return [channel(5),channel(3),channel(1)]
}

function sample(media:Media):RGB|null{
 const canvas=document.createElement('canvas')
 canvas.width=64
 canvas.height=36
 const ctx=canvas.getContext('2d')
 if(!ctx)return null
 try{
   ctx.drawImage(media,0,0,64,36)
   return brightHue(ctx.getImageData(0,0,64,36).data)
 }catch{
   // External videos may play but disallow canvas access. Keep the poster color.
   return null
 }
}

export function paintPointer(el:HTMLElement|null,media?:Media,preview=false){
 const link=el?.closest<HTMLElement>('a[data-label]')
 if(!link)return
 const url=media?.currentSrc||media?.src
 const previous=previewSource.get(link)
 if(!preview&&previous&&link.querySelector<HTMLMediaElement|HTMLImageElement>('.reel')?.src===previous)return
 let rgb:RGB=el?.dataset.art==='type-study'?[105,38,255]:[38,255,132]
 if(media&&url){
   if(preview&&previous===url)return
   const sampled=cache.get(url)??sample(media)
   if(sampled)cache.set(url,sampled)
   if(preview){
     if(!sampled)return
     previewSource.set(link,url)
   }
   rgb=sampled??[240,240,240]
 }
 const [r,g,b]=rgb.map(v=>v<11?v/3294.6:((v/255+.055)/1.055)**2.4)
 const ink=.2126*r+.7152*g+.0722*b>.179?'black':'white'
 const color='rgb('+rgb.join(',')+')'
 const svg=pointer.replace('stroke="white"','stroke="'+ink+'"').replace('fill="black"','fill="'+color+'"')
 link.style.setProperty('--project-pointer','url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 4 4')
 link.style.setProperty('--chip',color)
 link.style.setProperty('--label',ink)
 link.dispatchEvent(new Event('projectcolor',{bubbles:true}))
}
