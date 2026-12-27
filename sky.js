import {locket} from './gem.js'
const {PI,cos,sin,abs,floor,sqrt,exp,pow,min,max,hypot,random:R}=Math
const tau=PI*2,signed=()=>R()-.5,noise=()=>signed()+signed()+signed()
const clamp=v=>min(1,max(0,v)),lerp=(a,b,t)=>a+(b-a)*t
const dyes=[[255,91,135],[255,161,146],[255,209,133],[255,247,217],[185,153,255],[118,200,255]]
function mask(){
 const el=document.createElement('canvas');el.width=1000;el.height=380
 const pen=el.getContext('2d',{willReadFrequently:true})
 pen.font='300px Script,serif';pen.textAlign='center'
 const m=pen.measureText('Sithara'),y=190+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 pen.fillText('Sithara',500,y,928);pen.lineWidth=3;pen.strokeText('Sithara',500,y,928)
 const pixels=pen.getImageData(0,0,1000,380).data,pts=[]
 for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>55)pts.push(i/4)
 return pts
}
// Sample each surface once, then interpolate in object space.
export function samples(N,letters){
 const forms=Array.from({length:4},()=>new Float32Array(N*3))
 for(let i=0,j=0;i<N;i++,j+=3){
  let a=tau*R(),b=R(),r=R(),T=i%4===0?.045:.014
  const sx=sin(a),cy=cos(a)
  const rad=(.57+.45*sqrt(b))*(i%3?1:1.02)
  forms[0][j]=rad*sx**3+noise()*T
  forms[0][j+1]=rad*(13*cy-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.23)/17.65+noise()*T
  forms[0][j+2]=sqrt(max(0,1-rad**2))*(r>.5?1:-1)*(.28+.16*abs(sx))+noise()*.08
  const loc=letters[floor(R()*letters.length)]||0
  forms[1][j]=(loc%1000-500)/500+noise()*.008
  forms[1][j+1]=(190-floor(loc/1000))/500+noise()*.008
  forms[1][j+2]=noise()*.04
  let ring=i%3===0,phi=2*b-1
  let rr=ring?(1.06+.26*r**3+.07*sin(i)):.684*sqrt(1-phi**2)
  let x=rr*sx,y=ring?noise()*.026:.684*phi,z=rr*cy
  forms[2][j]=.94*x-.34*y
  forms[2][j+1]=.34*x+.94*y+.17*z
  forms[2][j+2]=z
  if(i%7){
   const t=PI*(.31+1.38*b)
   const x1=.84*cos(t),y1=.84*sin(t)
   const x2=.99-.51*sin(PI*b)-.492,y2=.706*cos(PI*b)
   const xx=lerp(x1,x2,r),yy=lerp(y1,y2,r)
   forms[3][j]=xx*.85-yy*.53+.13+noise()*T
   forms[3][j+1]=xx*.53+yy*.85+.045+noise()*T
   forms[3][j+2]=.14*sqrt(1-(2*r-1)**2)*(R()>.5?1:-1)*sin(PI*b)
  }else{
   const l=(.105+.17*pow(abs(cos(2.5*a)),4))*sqrt(b)
   forms[3][j]=l*sx+.41
   forms[3][j+1]=l*cy+.27
   forms[3][j+2]=noise()*.12
  }
 }
 return forms
}
function brush(rgb){
 const c=document.createElement('canvas');c.width=c.height=32
 const g=c.getContext('2d'),grad=g.createRadialGradient(16,16,0,16,16,16)
 for(let [r,alpha] of [[0,1],[.115,.84],[.25,.24],[.59,.058],[1,0]])grad.addColorStop(r,'rgba('+rgb.join(',')+','+alpha+')')
 g.fillStyle=grad;g.fillRect(0,0,32,32)
 return c
}
export function stardust(host,still,change){
 let shapes,points,from,xyz,lights,rnd,device,ctx,N=0,canvas,w,h,size,dist,portion=1,letterPoints,lag=0
 let form=0,elapsed=0,time=0,last=0,yaw=0,pitch=0,dy=0,dx=0,grab,velocity=0
 const brushes=dyes.map(brush)
 const attach=()=>{
   canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true')
   host.replaceChildren(canvas)
 }
 function allocate(n){
   N=n;shapes=samples(n,letterPoints);rnd=Float32Array.from({length:n},()=>R())
   points=Float32Array.from({length:n*3},()=>noise()*2.8);from=points.slice()
   xyz=new Float32Array(n*3);lights=new Float32Array(n*4);elapsed=still?5:0
 }
 function resize(){
   if(!N)return
   w=host.clientWidth;h=host.clientHeight
   if(!w||!h)return
   size=min(w*.395,h*.486);dist=size*4.2
   let px=min(devicePixelRatio||1,device?2:1.55)
   if(device)device.size(w,h,px,dist)
   else if(ctx){
     canvas.width=w*px;canvas.height=h*px
     ctx.setTransform(px,0,0,px,w*px/2,h*px/2)
   }
 }
 function fallback(){
  device?.dispose();device=null;attach()
  ctx=canvas.getContext('2d');allocate(innerWidth<650?2460:3820);resize()
 }
 async function start(){
   await document.fonts.load('84px Script').catch(()=>{})
   letterPoints=mask();attach()
   try{
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:true,powerPreference:'low-power'})
    if(gl){
     const {create}=await import('./spatial.js')
     allocate(innerWidth<640?7500:12800)
     device=create(canvas,gl,xyz,lights)
     canvas.addEventListener('webglcontextlost',fallback,{once:true});resize();return
    }
   }catch{}
   fallback()
 }
 function set(next){
   form=next;if(N)from.set(points)
   elapsed=still?5:0;dx=dy=velocity=0;grab=null;change(next)
 }
 host.onpointerdown=e=>{
  if(!e.isPrimary||!N)return
  host.setPointerCapture(e.pointerId)
  grab={x:e.clientX,y:e.clientY,a:dx,b:dy,u:e.clientX,t:e.timeStamp,travel:0};velocity=0
 }
 host.onpointermove=e=>{
   if(!grab||!e.isPrimary)return
   let x=e.clientX-grab.x,y=e.clientY-grab.y
   grab.travel=max(grab.travel,hypot(x,y))
   dx=grab.a+x/size*2;dy=grab.b+y/size*1.4
   velocity=min(4,max(-4,4*(e.clientX-grab.u)/max(10,e.timeStamp-grab.t)))
   grab.t=e.timeStamp;grab.u=e.clientX
 }
 host.onpointercancel=()=>{grab=null;velocity=0}
 host.onpointerup=e=>{
   if(!grab)return
   last=time
   if(still||e.timeStamp-grab.t>90)velocity=0
   if(grab.travel<7)set((form+1)%4)
   grab=null
 }
 host.onclick=e=>{if(e.detail===0)set((form+1)%4)}
 function draw(dt){
   if(!N||(!ctx&&!device)||!size)return
   elapsed+=dt;time+=dt
   if(!grab){
     if(time-last>1.4){dx*=exp(-dt*3);dy*=exp(-dt*3)}
     else{dx+=velocity*dt;velocity*=exp(-dt*3)}
   }
   const f=1-exp(-dt*13);yaw=lerp(yaw,dx,f);pitch=lerp(pitch,dy,f)
   const t=still?0:time
   let a=yaw+sin(.89*t)*(form===1?.08:.26),b=pitch+sin(t*1.22)*.115
   const ax=cos(a),az=sin(a),by=cos(b),bz=sin(b),target=shapes[form]
   const scale=size*(form===1?min(1.86,w*.485/size):form===2?.75:form===0?.97+.04*pow(sin(3.4*t),8):1)
   if(ctx){ctx.clearRect(-w/2,-h/2,w,h);ctx.globalCompositeOperation='lighter'}
   if(!still&&dt>.039&&elapsed>1&&++lag>23){portion=max(.59,portion*.87);lag=0}
   const n=floor(N*portion),weight=(device?.91:1.18)*min(1.59,max(.72,size/176))
   for(let i=0,j=0,k=0;i<n;i++,j+=3,k+=4){
     const r=rnd[i],phase=r*79,c=cos(phase+t),s=sin(phase*2+t*1.38)
     let v=clamp((elapsed-r*.33)/1.03)
     v=v*v*(3-2*v)
     let d=sin(v*PI)
     const x=points[j]=lerp(from[j],target[j],v)+d*c*.55
     const y=points[j+1]=lerp(from[j+1],target[j+1],v)+d*s*.47
     const z=points[j+2]=lerp(from[j+2],target[j+2],v)+d*(r-.5)*2
     const xx=(ax*x+az*z+c*.007)*scale,z0=(ax*z-az*x)*scale
     const yy=(y*by+s*.008)*scale-z0*bz,zz=y*scale*bz+z0*by
     const tone=r<.166?3:r<.3?2:form===0?(r<.72?0:1):form===1?(r<.8?1:2):form===2?(i%3?(r>.62?4:5):2):i%7?2:3
     const glow=weight*(i%41===0?17:i%8===0?11:6.8)*(1+.25*s)
     const bright=(.61+.29*c+.1*s)*(.92+.32*zz/scale)
     if(device){
       const rgb=dyes[tone];xyz[j]=xx;xyz[j+1]=yy;xyz[j+2]=zz
       lights[k]=rgb[0]*bright/255;lights[k+1]=rgb[1]*bright/255;lights[k+2]=rgb[2]*bright/255;lights[k+3]=glow
     }else{
       let ratio=dist/max(1,dist-zz),side=glow*ratio
       ctx.globalAlpha=clamp(bright*1.43)
       ctx.drawImage(brushes[tone],xx*ratio-side/2,-yy*ratio-side/2,side,side)
     }
   }
   const gemSize=scale*.504*(form===0?clamp(elapsed*1.65):clamp(1-elapsed*3))
   if(device)device.draw(n,gemSize,b,a)
   else locket(ctx,gemSize,b,a,t,dist)
 }
 return {start,resize,draw,set}
}
