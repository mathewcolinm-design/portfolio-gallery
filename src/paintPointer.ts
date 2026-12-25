import pointer from './pointer.svg?raw'

// Sample the poster once on load. Ignore paper and near-black pixels,
// then give larger, more saturated color clusters more influence.
export function paintPointer(el:HTMLElement|null,image?:HTMLImageElement){
 const link=el?.closest<HTMLElement>('a[data-label]')
 if(!link)return
 let rgb=el?.dataset.art==='type-study'?[213,203,255]:[69,200,114]
 if(image){
  const canvas=document.createElement('canvas')
  canvas.width=48;canvas.height=27
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  ctx.drawImage(image,0,0,48,27)
  const pixels=ctx.getImageData(0,0,48,27).data
  const clusters=new Map<number,number[]>()
  for(let i=0;i<pixels.length;i+=4){
   const [r,g,b,a]=pixels.subarray(i,i+4)
   const high=Math.max(r,g,b),low=Math.min(r,g,b)
   if(a<128||low>225||high<42)continue
   const key=(r>>5)*64+(g>>5)*8+(b>>5)
   const c=clusters.get(key)||[0,0,0,0,0]
   c[0]+=r;c[1]+=g;c[2]+=b;c[3]++;c[4]+=1+((high-low)/30)**2
   clusters.set(key,c)
  }
  const best=[...clusters.values()].sort((a,b)=>b[4]-a[4])[0]
  rgb=best?best.slice(0,3).map(x=>Math.round(x/best[3])):[55,55,60]
 }
 const [r,g,b]=rgb.map(v=>v<11?v/3294.6:((v/255+.055)/1.055)**2.4)
 const ink=.2126*r+.7152*g+.0722*b>.179?'black':'white'
 const color='rgb('+rgb.join(',')+')'
 const svg=pointer.replace('stroke="white"','stroke="'+ink+'"').replace('fill="black"','fill="'+color+'"')
 link.style.setProperty('--project-pointer','url("data:image/svg+xml,'+encodeURIComponent(svg)+'") 4 4')
 link.style.setProperty('--chip',color)
 link.style.setProperty('--label',ink)
}
