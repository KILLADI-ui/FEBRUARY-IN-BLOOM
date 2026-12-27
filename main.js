import {magic} from './atmosphere.js'
import {stardust} from './sky.js'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const world=$('#world'),header=$('header'),sound=$('#sound'),music=$('#music'),chapters=$('#chapters'),menu=$('#index')
const scene=all('.stage'),art=all('.set'),nav=all('nav button')
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
const {abs,sin,min,max,exp}=Math
const timeScale=still?.008:1
const air=magic(still), gs=window.gsap
let n=0,clock=0,timeline,sky,animating=false,prior,frame,mouseX=0,mouseY=0,bx=0,by=0,flowerCount=0
const box=$('#box'),lid=$('#lid'),treasure=$('#treasure'),unwrap=$('#unwrap')
const cake=$('#confection'),flames=all('#candles button'),blow=$('#blow')
const read=$('.read'),envelope=$('.envelope'),paper=$('article')
const buttons=all('.shape-bar button')
const clamp=(v,x,y)=>max(x,min(y,v))
all('.moth').forEach(el=>el.innerHTML='<i></i><i></i>')
flames.forEach(b=>{b.innerHTML='<i class="flame"></i>'})
const setSound=v=>{
  sound.setAttribute('aria-pressed',String(v))
  sound.querySelector('span').textContent=v?'Sound on':'Sound off'
}
music.volume=.64
sound.onclick=async()=>{
  if(!music.paused){music.pause();return}
  try{await music.play()}catch{sound.querySelector('span').textContent='Try sound'}
}
music.onplaying=()=>setSound(true)
music.onpause=()=>setSound(false)
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open))
 chapters.hidden=$('.scrim').hidden=!open
 $('main').inert=open
 $('footer').inert=open
 if(open){
   gs.fromTo(chapters,{opacity:0,y:-12},{opacity:1,y:0,duration:.3*timeScale,ease:'power2.out'})
   nav[n].focus({preventScroll:true})
 }else if(chapters.contains(document.activeElement))menu.focus()
}
menu.onclick=()=>toggleMenu(chapters.hidden)
$('#progress').onclick=()=>toggleMenu(true)
$('.scrim').onclick=()=>toggleMenu(false)
document.onkeydown=e=>{
 if(e.key==='Escape'&&!chapters.hidden)toggleMenu(false)
 if(e.key==='Tab'&&!chapters.hidden){
   if(e.shiftKey&&document.activeElement===$('#home')){e.preventDefault();nav.at(-1).focus()}
   if(!e.shiftKey&&document.activeElement===nav.at(-1)){e.preventDefault();$('#home').focus()}
 }
}
function resize(){
 air.resize(world.clientWidth,world.clientHeight)
 sky?.resize()
 hint()
}
new ResizeObserver(resize).observe(world)
window.addEventListener('orientationchange',resize)
function chapter(k,first=false){
 toggleMenu(false)
 if(timeline)timeline.kill()
 gs.killTweensOf([lid,box,treasure,unwrap,$('.hero'),$('#wash'),envelope,$('.flap'),$('.slip'),$('.envelope img')])
 gs.set([lid,box,treasure,unwrap,$('.hero'),$('#wash'),envelope,$('.flap'),$('.slip'),$('.envelope img')],{clearProps:'all'})
 if(!first&&!still){
   gs.fromTo('#wash',{opacity:.39},{opacity:0,duration:.77,ease:'power2.out'})
 }
 animating=false;pull=null;dragStart=null
 n=k
 scene.forEach((el,i)=>{el.inert=i!==n;el.classList.toggle('current',i===n)})
 world.dataset.act=n
 art.forEach((el,i)=>el.classList.toggle('here',i===[0,1,0,3,2,3][k]))
 nav.forEach((el,i)=>i===n?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'))
 $('#progress span').textContent='0'+(k+1)
 $('#progress').style.setProperty('--amount',100*(k+1)/6+'%')
 air.scene(k)
 if(k===1){
   flowerCount=0;$('#message').textContent=''
   $('#guidance').textContent='Tap anywhere to grow three flowers.'
   $('#buds').hidden=false;all('#buds b').forEach(e=>e.classList.remove('on'))
   $('.wishes .cta').hidden=true
 }
 if(k===2){
   flames.forEach(el=>{el.disabled=false;el.classList.remove('out')})
   $('#cakeHint').textContent='Tap the flames or swipe across all three.'
   blow.querySelector('span').textContent='Blow out the candles'
   $('#cake h2').innerHTML='Make a <em>wish</em>'
 }
 if(k===3){
   if(!sky){
      sky=stardust($('#space'),still,i=>buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i))))
      sky.start()
   }else{sky.resize();sky.set(0)}
 }
 if(k===4){
   read.hidden=true;envelope.hidden=$('#note .hint').hidden=$('#note .intro').hidden=false
 }
 if(!first)scene[n].querySelector('h1,h2').focus({preventScroll:true})
 if(!still){
  const enters=[['.date','h1','h1 span','#treasure','#unwrap'],['#blooms h2','#guidance','#buds'],['#cake h2','#cakeHint','#confection','#blow'],['#jewels .intro','.shape-bar','#jewels .cta'],['#note .intro','.envelope','#note .hint'],['.arabic','#finale h2','#finale em','.farewell p','.send']][k]
  const center=(i,el)=>el.matches('#treasure,.low,.intro,#confection,.shape-bar,.envelope')?-50:0
  const align={x:0,xPercent:center,yPercent:center}
  gs.fromTo(enters.map(s=>$(s)),{...align,opacity:0,y:18},{...align,opacity:1,y:0,stagger:.085,duration:.88,clearProps:'transform,opacity',ease:'power3.out',overwrite:true})
 }
}
all('[data-next]').forEach(el=>el.onclick=()=>chapter(Number(el.dataset.next)))
$('#home').onclick=$('#replay').onclick=()=>chapter(0)
let pull=null
box.onpointerdown=e=>{
 if(animating||!e.isPrimary)return
 gs.killTweensOf(lid)
 pull={y:e.clientY,x:e.clientX,lift:0}
 box.setPointerCapture(e.pointerId)
}
box.onpointermove=e=>{
 if(!pull||animating||!e.isPrimary)return
 const amount=pull.lift=clamp((pull.y-e.clientY)/treasure.offsetHeight,0,.52)
 gs.set(lid,{yPercent:-amount*100,rotation:-amount*15})
}
function drop(){
 pull=null
 if(!animating)gs.to(lid,{yPercent:0,rotation:0,duration:.4*timeScale,ease:'back.out'})
}
box.onpointerup=e=>{
 if(!pull)return
 if(pull.lift>.12||abs(e.clientY-pull.y)<13)unwrapGift()
 else drop()
}
box.onpointercancel=drop
box.onclick=e=>{if(!e.detail)unwrapGift()}
unwrap.onclick=unwrapGift
function unwrapGift(){
 if(animating||n!==0)return
 animating=true;pull=null
 const b=box.getBoundingClientRect()
 if(still){chapter(1);return}
 air.unbox(b.left+b.width*.5,b.top+b.height*.57,b.width)
 gs.killTweensOf([treasure,unwrap,$('.hero'),lid])
 timeline=gs.timeline({onComplete:()=>chapter(1)})
 timeline.to(unwrap,{opacity:0,duration:.24})
 .to('.hero',{opacity:0,yPercent:-50,y:-34,duration:.55},0)
 .to(lid,{yPercent:-61,z:70,rotation:-9,rotationY:16,duration:.71,ease:'power3.out'},0)
 .call(()=>air.burst(b.left+b.width*.5,b.top+b.height*.26,65),[],.41)
 .to(lid,{yPercent:-164,xPercent:37,z:230,rotation:29,rotationX:28,opacity:0,ease:'power2.in',duration:.63},.63)
 .to(treasure,{scale:1.28,opacity:0,ease:'power2.in',duration:.79},.56)
 .to('#wash',{opacity:1,duration:.56},.83)
}
const vows=[
 'For your mornings, a reason to wake up smiling.',
 'For your quiet days, a little more peace than you expected.',
 'For every dream you’ve whispered in a dua, an answer that makes you happy.'
]
let dragStart
function plant(clientX,clientY,automatic=false){
 const w=world.clientWidth,h=world.clientHeight
 let x=clamp(clientX,w*.08,w*.92),y=clamp(clientY,h*.363,h*.521)
 if(automatic){x=w*[.26,.5,.74][flowerCount%3];y=h*[.49,.4,.51][flowerCount%3]}
 air.plant(x,y,flowerCount)
 const b=$('#message')
 b.textContent=vows[flowerCount%3]
 if(!still)gs.fromTo(b,{opacity:.1,y:9},{opacity:1,y:0,duration:.6,ease:'power2.out',overwrite:true})
 flowerCount++
 if(flowerCount<=3)all('#buds b')[flowerCount-1].classList.add('on')
 if(flowerCount===3){
  $('#guidance').textContent='Each flower holds a wish for you.'
  $('#buds').hidden=true
  $('.wishes .cta').hidden=false
  if(!still)gs.fromTo('.wishes .cta',{opacity:.1,y:10},{opacity:1,y:0,duration:.7})
 }
}
$('#plant').onpointerdown=e=>{
 if(!e.isPrimary)return
 dragStart={x:e.clientX,y:e.clientY}
 e.currentTarget.setPointerCapture(e.pointerId)
 plant(e.clientX,e.clientY)
}
$('#plant').onpointermove=e=>{
 if(!dragStart||!e.isPrimary)return
 if(Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>min(innerWidth*.19,135)){
   dragStart={x:e.clientX,y:e.clientY};plant(e.clientX,e.clientY)
 }
}
$('#plant').onpointerup=$('#plant').onpointercancel=()=>dragStart=null
$('#plant').onclick=e=>{if(e.detail===0)plant(0,0,true)}
function extinguish(i){
 const b=flames[i]
 if(b.disabled)return
 const r=b.firstElementChild.getBoundingClientRect()
 air.smoke(r.x+r.width*.5,r.y+r.height)
 b.classList.add('out');b.disabled=true
 const left=flames.filter(f=>!f.disabled).length
 if(left)$('#cakeHint').textContent=left===1?'One more flame.':'Two more flames.'
 else{
   $('#cake h2').innerHTML='May it <em>come true.</em>'
   $('#cakeHint').textContent='Keep that wish between you and Allah.'
   blow.querySelector('span').textContent='See the stars'
   air.launch(innerWidth*.22,innerHeight*.29)
   air.launch(innerWidth*.79,innerHeight*.27,true,.37)
   blow.focus({preventScroll:true})
 }
}
flames.forEach((b,i)=>b.onclick=()=>extinguish(i))
let swipe
cake.onpointerdown=e=>{
 if(!e.isPrimary)return
 swipe={x:e.clientX,y:e.clientY,first:e.target.closest('button')};cake.setPointerCapture(e.pointerId)
}
cake.onpointermove=e=>{
 if(!swipe||!e.isPrimary)return
 const r=cake.getBoundingClientRect()
 if(abs(swipe.x-e.clientX)<5||swipe.y>r.y+r.height*.38)return
 flames.forEach((b,i)=>{
   const x=b.getBoundingClientRect().x+b.offsetWidth*.5
   if(x>=min(swipe.x,e.clientX)-10&&x<=max(swipe.x,e.clientX)+10)extinguish(i)
 })
}
cake.onpointerup=e=>{
 if(!swipe)return
 if(swipe.first)extinguish(flames.indexOf(swipe.first))
 swipe=null
}
cake.onpointercancel=()=>swipe=null
blow.onclick=()=>{
 if(flames.every(f=>f.disabled)){chapter(3);return}
 for(let i=0;i<3;i++)extinguish(i)
}
buttons.forEach((b,i)=>b.onclick=()=>sky?.set(i))
function hint(){
 if(!read.hidden)$('.keep').hidden=paper.scrollTop+paper.clientHeight+4>=paper.scrollHeight
}
paper.onscroll=hint
new ResizeObserver(hint).observe(paper)
function reveal(){
 envelope.hidden=$('#note .hint').hidden=true;read.hidden=false;paper.scrollTop=0
 paper.focus({preventScroll:true});hint()
 animating=false
 if(!still)gs.fromTo(read,{opacity:0,scale:.82,yPercent:-50,y:52,rotation:-3},{opacity:1,yPercent:-50,y:0,scale:1,rotation:0,duration:.84,ease:'power3.out',clearProps:'transform,opacity'})
}
envelope.onclick=()=>{
 if(animating)return
 animating=true
 $('#note .intro').hidden=true
 air.burst(innerWidth*.5,innerHeight*.5,31,3)
 if(still){reveal();return}
 timeline=gs.timeline({onComplete:reveal})
 timeline.to('.envelope img',{scale:1.32,opacity:0,duration:.34})
 .to('.flap',{rotationX:-179,duration:.61,ease:'power2.inOut'},.18)
 .set('.flap',{zIndex:-1},.49)
 .to('.slip',{yPercent:-41,duration:.57,ease:'power2.out'},.57)
 .to(envelope,{opacity:0,yPercent:-50,y:91,duration:.39},.94)
}
$('#release').onclick=e=>{
 const x=e.detail?e.clientX:innerWidth*.28,y=e.detail?e.clientY:innerHeight*.28
 air.launch(x,y,Math.random()<.5);air.festival(x,still?y:innerHeight*.96)
}
world.addEventListener('pointermove',e=>{
 if(!chapters.hidden)return
 mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5
 air.pointer(e.clientX,e.clientY)
},{passive:true})
world.addEventListener('pointerdown',e=>{
 if(n===0&&!e.target.closest('button'))air.burst(e.clientX,e.clientY,14)
},{passive:true})
function tick(now){
 if(still&&now-prior<66){frame=requestAnimationFrame(tick);return}
 const dt=min((now-prior)*.001,.05);clock+=dt;prior=now
 air.draw(dt)
 if(n===0&&!still&&!animating){
   bx+=(mouseX-bx)*(1-exp(-dt*4));by+=(mouseY-by)*(1-exp(-dt*4))
   box.style.transform='translateY('+sin(clock*1.64)*5+'px) rotateY('+bx*14+'deg) rotateX('+(-by*9)+'deg)'
 }
 if(n===3)sky?.draw(dt)
 frame=requestAnimationFrame(tick)
}
function resume(){
 cancelAnimationFrame(frame)
 if(!document.hidden){prior=performance.now();frame=requestAnimationFrame(tick)}
}
document.addEventListener('visibilitychange',resume)
chapter(0,true);resize();resume()
