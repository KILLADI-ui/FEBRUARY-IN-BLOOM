import {grow} from './garden.js'
const {PI,random:R,min,max,sin,cos,sqrt,exp,abs,pow}=Math
const tau=PI*2,colors=['#ffbd58','#ff8eb2','#ffa54d','#fff6ba','#d3b3ff','#ace7ff']
const one=x=>min(1,max(0,x))
function glow(color){
 const c=document.createElement('canvas');c.width=c.height=96
 let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(48,48,0,48,48,48)
 for(let [p,a] of [[0,'ff'],[.08,'ff'],[.165,'90'],[.4,'32'],[1,'00']])gr.addColorStop(p,color+a)
 ctx.fillStyle=gr;ctx.fillRect(0,0,96,96);return c
}
const lamps=colors.map(glow)
function spot(c,x,y,s,i,alpha){
 c.globalAlpha=one(alpha);c.drawImage(lamps[i],x-s,y-s,2*s,2*s)
}
function star(c,x,y,r,a){
 c.globalAlpha=one(a);c.fillStyle='#fff8d5';c.beginPath()
 c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.76,y);c.quadraticCurveTo(x,y,x,y+r)
 c.quadraticCurveTo(x,y,x-r*.76,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()
}
// A curled strip follows a spiral in 3D. Shade by tangent and normal.
function ribbon(c,x,y,side,u,scale){
 if(u<=0||u>=1)return
 const progress=1-pow(1-u,2.3)
 c.save();c.translate(x,y);c.scale(scale*side,scale);c.globalAlpha=one(4*(1-u))*one(11*u)
 let prev
 for(let i=0;i<=100;i++){
  const t=i/100,angle=t*7.9+u*5.2
  let px=progress*t*(2.25+sin(5*t)*.3)+progress*.19*sin(angle*2),py=-.24-1.9*u+progress*(t*.43+sin(angle)*.34)+.37*t*t
  let z=progress*(.4*cos(angle)+t*.66),f=3.9/(3.9-z),roll=1.48*angle,sh=sin(roll),hw=.071*f*(1-.25*t)*sh
  const a=[px*f+hw*.3,py*f-hw],b=[px*f-hw*.3,py*f+hw]
  if(prev){
    const light=pow(abs(cos(roll+.68)),6),g=100+sh*48+light*85
    c.beginPath();c.moveTo(...prev[0]);c.lineTo(...prev[1]);c.lineTo(...b);c.lineTo(...a);c.closePath()
    c.fillStyle=c.strokeStyle='rgb('+(219+sh*31+light*32)+','+g+','+(g+19)+')'
    c.lineWidth=.003;c.fill();c.stroke()
    c.beginPath();c.moveTo(...prev[0]);c.lineTo(...a);c.moveTo(...prev[1]);c.lineTo(...b)
    c.lineWidth=.005;c.strokeStyle='#ffe0aa';c.stroke()
  }
  prev=[a,b]
 }
 c.restore()
}
function lantern(){
 const el=document.createElement('canvas');el.width=172;el.height=232
 const c=el.getContext('2d')
 c.translate(86,95)
 const g=c.createRadialGradient(0,55,3,0,3,108)
 for(let [p,f] of [[0,'#fffcc4'],[.35,'#ffdc7b'],[.61,'#ff933d'],[.85,'#ef5941'],[1,'#961e26']])g.addColorStop(p,f)
 c.fillStyle=g;c.strokeStyle='#fda55d';c.lineWidth=1.9;c.beginPath()
 c.moveTo(-48,-76);c.quadraticCurveTo(0,-96,48,-76);c.bezierCurveTo(73,-59,65,16,39,74)
 c.quadraticCurveTo(0,87,-39,74);c.bezierCurveTo(-65,16,-73,-59,-48,-76);c.fill();c.stroke()
 c.save();c.clip()
 for(let i=0;i<2350;i++){
   c.fillStyle=i%2?'#fffad820':'#8a3e3418'
   c.fillRect(R()*150-75,R()*185-95,1+R()*3,.75+R())
 }
 for(let i=0;i<24;i++){
   let y=-78+i*6.8
   c.beginPath();c.moveTo(-70,y);c.quadraticCurveTo(0,y+17,70,y);c.strokeStyle='#aa352c26';c.stroke()
 }
 for(let j=-2;j<3;j++){
   c.beginPath();c.moveTo(j*20,-85);c.quadraticCurveTo(j*34,-31,j*17,80);c.strokeStyle='#fff2b376';c.stroke()
 }
 c.restore();c.fillStyle='#8f3025';c.beginPath();c.ellipse(0,75,39,6,0,0,tau);c.fill()
 c.fillStyle='#ffef96';c.beginPath();c.ellipse(0,75,33,3,0,0,tau);c.fill()
 c.beginPath();c.moveTo(0,75);c.lineTo(0,106);c.strokeStyle='#fa904c';c.stroke()
 star(c,0,113,7,1);return el
}
function leaf(c,x,y,r,roll,t){
 c.save();c.translate(x,y);c.rotate(roll);c.scale(r,r)
 const a=cos(t),b=sin(t),flop=.52*sin(1.7*t)
 const p=(u,v,z)=>{
   const q=u*b+z*a,k=4/(4+q)
   return [(u*a-z*b)*k,(v+q*flop)*k]
 }
 for(let d of [-1,1]){
   c.beginPath();c.moveTo(...p(-1,0,.19))
   c.bezierCurveTo(...p(-.46,d*.8,.6),...p(.83,d*.78,.4),...p(1,0,-.2))
   c.quadraticCurveTo(...p(.1,0,-.4),...p(-1,0,.19))
   c.fillStyle=a*d<0?'#ffafbc':'#ffdad6';c.fill()
 }
 c.restore()
}
export function magic(still){
 const back=document.querySelector('#drift').getContext('2d'),c=document.querySelector('#dust').getContext('2d')
 let w,h,dots=[],petals=[],bursts=[],rockets=[],flowers=[],skyLights=[],haze=[],t=0,stage=0,handX=0,handY=0,mx=0,my=0,lit=false,next=0,last=0,start=0
 const paper=lantern()
 let unbox=null
 const speed=()=>min(1.7,max(.72,h/810))
 function resize(width,height){
   w=width;h=height;const ratio=min(devicePixelRatio||1,1.7)
   for(let ctx of [c,back]){
    ctx.canvas.width=w*ratio;ctx.canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
   }
   dots=Array.from({length:min(146,Math.floor(w/13+41))},()=>({x:R(),y:R(),p:R()*tau,s:R(),z:R()}))
   petals=Array.from({length:min(17,~~(w/124)+6)},()=>({x:R(),y:R(),p:R()*tau,v:R()*.052+.045,d:R()}))
 }
 function spark(x,y,dx,dy,tint,span,g,sz,trail=false){
   bursts.push({x,y,dx,dy,tint,age:span,total:span,gravity:g,sz,trail})
 }
 function burst(x,y,n=32,hue=-1){
   for(let j=0;j<(still?7:n);j++){
     const a=R()*tau,s=speed()*(R()*168+53)
     spark(x,y,cos(a)*s,sin(a)*s-15,hue<0?j%5:hue,.55+R()*.91,82,5+R()*8)
   }
 }
 function pointer(x,y){
   handX=x/w-.5;handY=y/h-.5
   if(still||stage===3||stage===4||t-last<.022)return
   last=t
   spark(x,y,R()*50-25,R()*40-18,R()<.5?1:3,.4+.42*R(),56,R()*9+6)
 }
 function launch(x,y,heart=false,delay=0){
   if(still){burst(x,y,7);return}
   if(rockets.length>=6)return
   rockets.push({x,y,heart,delay,life:0,duration:.64+R()*.22,x0:x+(.5-R())*w*.28,y0:max(.83*h,y+80),hue:Math.floor(R()*6)})
 }
 function explode(s){
   const rad=min(w*.27,h*.226)
   for(let j=0;j<118;j++){
      const a=j/118*tau,f=rad*(s.heart?1.66:1.05+R()*.93)
      const x=s.heart?sin(a)**3:cos(a),y=s.heart?-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/17:sin(a)
      spark(s.x,s.y,x*f,y*f,j%8===0?3:s.heart?1:s.hue,1.18+R()*.8,60,5+R()*8,true)
   }
   burst(s.x,s.y,21,3)
 }
 function festival(x=R()*w,y=h+60,small=false){
   if(skyLights.length>32)skyLights.shift()
   skyLights.push({x,y,scale:(.63+R()*.5)*(small?R()*.66+.23:1),v:54+R()*26,k:R()*tau})
 }
 function drawLamps(dt){
   if(t>=next&&!still){next=t+.69;festival()}
   for(let i=skyLights.length-1;i>=0;i--){
     const l=skyLights[i]
     if(!still)l.y-=l.v*l.scale*dt
     if(l.y<-160){skyLights.splice(i,1);continue}
     const k=l.scale*min(1,w/1000+.15)*(.31+.57*l.y/h)
     const alpha=abs(l.x/w-.5)<(w<h?.43:.29)&&abs(l.y/h-.48)<.39?.17:.95
     back.save();back.translate(l.x+sin(t*.62+l.k)*22,l.y);back.scale(k,k);back.rotate(.115*sin(t*1.18+l.k))
     back.globalCompositeOperation='lighter';spot(back,0,0,190,0,alpha*.53)
     back.globalAlpha=alpha;back.globalCompositeOperation='source-over';back.drawImage(paper,-86,-95);back.restore()
   }
   if(t-start<14&&t-lastFire>1.73&&!still){lastFire=t;launch(w*(R()>.5?.79:.21),h*(.16+R()*.17),R()>.59)}
 }
 let lastFire=0
 function scene(n){
   stage=n;start=t;unbox=null;skyLights=[];bursts=[];haze=[];rockets=[];flowers=[]
   lastFire=t
   if(n===5){
    for(let i=0;i<18;i++)festival(R()*w,R()*h,true)
    launch(.22*w,.24*h,false,.13);launch(.77*w,.27*h,true,.51)
   }
 }
 function overlay(dt){
   if(lit)c.clearRect(0,0,w,h)
   lit=!!(rockets.length||bursts.length||haze.length||unbox)
   if(!lit)return
   if(unbox){
     let age=t-unbox.start
     for(let dir of [-1,1])ribbon(c,unbox.x,unbox.y,dir,age/1.27,unbox.s)
     if(age>1.3)unbox=null
   }
   for(let i=rockets.length-1;i>=0;i--){
    const a=rockets[i];a.life+=dt
    if(a.life<a.delay)continue
    const u=one((a.life-a.delay)/a.duration),x=a.x0+(a.x-a.x0)*u,y=a.y+(a.y0-a.y)*pow(1-u,1.5)
    spot(c,x,y,19,3,1);spark(x,y,0,18+R()*22,a.hue,.21,20,7)
    if(u>=1){explode(a);rockets.splice(i,1)}
   }
   for(let i=haze.length-1;i>=0;i--){
     const o=haze[i],u=t-o.t
     if(u>1.64){haze.splice(i,1);continue}
     c.strokeStyle='#ffeddd';c.lineCap='round'
     for(let j=0;j<15;j++){
       c.beginPath();c.globalAlpha=.1*one(1-u/1.64);c.lineWidth=1+u*4
       for(let a=0;a<24;a++){
         const v=max(0,u+a*.01-j*.02)
         c.lineTo(o.x+sin(v*6+j*.09)*v*14+v*17,o.y-62*v)
       }
       c.stroke()
     }
   }
   if(bursts.length>810)bursts.splice(0,bursts.length-810)
   c.globalCompositeOperation='lighter';let damping=exp(-1.57*dt)
   for(let i=bursts.length-1;i>=0;i--){
    const p=bursts[i];p.age-=dt
    if(p.age<=0){bursts.splice(i,1);continue}
    let a=p.age/p.total
    p.x+=p.dx*dt;p.y+=p.dy*dt;p.dx*=damping;p.dy=p.dy*damping+p.gravity*dt
    if(p.trail){
      c.globalAlpha=.69*a;c.lineWidth=1.2;c.strokeStyle=colors[p.tint];c.beginPath()
      c.moveTo(p.x,p.y);c.lineTo(p.x-p.dx*.105,p.y-p.dy*.105);c.stroke()
    }
    spot(c,p.x,p.y,p.sz*one(a*2.4),p.tint,1.45*a)
    if(!p.trail)star(c,p.x,p.y,p.sz*a*.6,a)
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 function draw(dt){
   t+=dt
   const z=still?0:t
   back.clearRect(0,0,w,h);back.globalCompositeOperation='lighter'
   mx+=(handX-mx)*(1-exp(-dt*3));my+=(handY-my)*(1-exp(-dt*3))
   for(const p of dots){
     const k=1/(1.46-p.z*.9)
     const x=((p.x+z*.003*p.z)%1)*w+16*sin(z*.42+p.p)*k+mx*36*k
     const y=(p.y+z*p.s*.018)%1*h+sin(z*.55+p.p*1.5)*9+my*21*k
     let intensity=(.55+.43*sin(2*p.p+z*(.65+p.s*1.22)))*(stage===4?.25:.96)
     if(stage===0&&y<h*.37&&abs(x-w/2)<w*.22)intensity*=.65
     if(p.s>.53){
       spot(back,x,y,(stage===1?16:9)*k,p.s>.91?1:0,intensity)
       if(p.s>.87)star(back,x,y,k*6.2,intensity)
     }else{
       back.globalAlpha=intensity;back.fillStyle='#ffdef1';back.beginPath();back.arc(x,y,k*1.06,0,tau);back.fill()
     }
   }
   back.globalAlpha=1;back.globalCompositeOperation='source-over'
   if(stage<=2&&!still){
     for(const p of petals){
       const r=p.p+z*(p.d+.85)
       p.y+=p.v*dt;p.x-=dt*(.05+.03*sin(r*.5))
       if(p.x<-.1||p.y>1.1){p.y=-.1;p.x=R()*1.28}
       back.globalAlpha=.35+p.d*.54
       leaf(back,p.x*w+sin(r)*22+mx*38,p.y*h+cos(r)*12,(.53+p.d)*min(11,w*.015),r*.8,r*.92)
     }
     back.globalAlpha=1
   }
   if(stage===1)grow(back,flowers,t,w,h,still)
   if(stage===5)drawLamps(dt)
   overlay(dt)
 }
 return {draw,scene,resize,burst,pointer,launch,festival,
   plant(x,y,i){
    if(flowers.length>15)flowers.shift()
    flowers.push({x:x/w,y:y/h,t:t-.01,i,s:R()*.21+1.1})
    burst(x,y,21,i%2?1:3)
   },
   unbox(x,y,s){unbox={x,y,s,start:t};burst(x,y,87)},
   smoke(x,y){burst(x,y,19,3);if(!still)haze.push({x,y,t})}
 }
}
