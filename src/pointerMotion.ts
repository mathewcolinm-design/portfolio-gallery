// Many mice dispatch several events per display frame. Keep only the newest.
export function framePointer(render:(x:number,y:number)=>void){
 let frame=0,x=0,y=0
 function draw(){
   frame=0
   render(x,y)
 }
 return {
   move(clientX:number,clientY:number){
     x=clientX
     y=clientY
     if(!frame)frame=requestAnimationFrame(draw)
   },
   cancel(){cancelAnimationFrame(frame);frame=0}
 }
}
