// The canvas renderer uses the same heart curve as the gold mount in the WebGL scene.
// Each ring of facets is projected independently, so the cut still catches light during a drag.
const {sin,cos,PI,hypot,max,min,pow,abs}=Math
const edge=a=>[sin(a)**3,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.2)/17.65]
const outline=Array.from({length:101},(_,i)=>edge(2*PI*i/100))
const cuts=24
const ring=(r,z,k=0)=>Array.from({length:cuts},(_,i)=>{
 const [x,y]=edge(PI*2*(i+k)/cuts)
 return [x*r,y*r,z]
})
const points=[...ring(.871,.11),...ring(.66,.338,.5),...ring(.445,.403),[0,0,.439]]
const facets=[]
for(let i=0;i<cuts;i++){
  const j=(i+1)%cuts,d=cuts*2
  facets.push([i,j,i+cuts],[j,j+cuts,i+cuts],[i+cuts,j+cuts,d+j],[i+cuts,d+j,d+i],[d+i,d+j,d+cuts])
}
const bezel=[[0,'#ffeeb9'],[.17,'#b45927'],[.29,'#fff2b0'],[.37,'#fffef4'],[.5,'#a55b21'],[.69,'#ffd575'],[.86,'#87391f'],[1,'#fff6d2']]
export function locket(g,s,b,a,time,dist){
 if(s<.03)return
 const ax=cos(a),az=sin(a),by=cos(b),bz=sin(b),side=ax*by>=0?1:-1
 const project=(x,y,z)=>{
  const u=(ax*x+az*z),z1=ax*z-az*x,v=by*y-bz*z1,q=bz*y+by*z1
  const k=s*dist/(dist-s*q)
  return [u*k,-v*k,q]
 }
 g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over'
 let metal=g.createLinearGradient(-s,-s*.45,s,s*.45)
 for(const [r,c] of bezel)metal.addColorStop(r,c)
 const layer=(r,z,c)=>{
   g.beginPath()
   for(const [x,y] of outline){const p=project(x*r,y*r,z*side);g.lineTo(p[0],p[1])}
   g.closePath();g.fillStyle=c;g.fill()
 }
 for(let i=-5;i<=4;i++)layer(1,i*.025,i==-5?'#ffc27b':i===4?metal:i===3?'#78372e':'#b46939')
 layer(.919,.109,'#7b163c')
 const v=points.map(([x,y,z])=>project(x,y,z*side))
 const order=facets.map(([i,j,k])=>[v[i],v[j],v[k],v[i][2]+v[j][2]+v[k][2],i,j])
 order.sort((a,b)=>a[3]-b[3])
 const light=.47*sin(time*1.3)
 g.lineJoin='round';g.lineWidth=.66
 for(const [p,q,r,,i,j] of order){
   const u=q[0]-p[0],z=(q[2]-p[2])*s,m=q[1]-p[1]
   const U=r[0]-p[0],Z=(r[2]-p[2])*s,M=r[1]-p[1]
   const A=m*Z-z*M,B=z*U-u*Z,C=u*M-m*U
   const len=max(.0001,hypot(A,B,C))
   const diffuse=abs((A*(-.46+light)+B*(-.5)+C*.63)/len)
   const sparkle=pow(min(1,abs((A*(-.41+light*.3)+B*(-.61)+C*.67)/len)),35)
   const reflect=sin(i*57+j*7+time*.68+3.6*(A-B)/len)
   const amt=23+35*diffuse+reflect*15+44*sparkle
   g.fillStyle=g.strokeStyle='hsl('+(340+10*reflect)+',93%,'+min(97,amt)+'%)'
   g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(r[0],r[1]);g.closePath();g.fill();g.stroke()
 }
 if(abs(ax*by)>.17){
  let prev
  for(let j=0;j<100;j++){
    const [x,y]=outline[j],p=project(x*.945,y*.945,.121*side)
    if(prev&&hypot(p[0]-prev[0],p[1]-prev[1])<s*.075)continue
    prev=p
    g.fillStyle=j%2?'#fff2df':'#ffe389';g.beginPath();g.arc(p[0],p[1],s*.022,0,PI*2);g.fill()
  }
  const [x,y]=project(-.44,.48,.33*side)
  const d=s*(.096+.074*sin(time*2.8))
  g.globalCompositeOperation='lighter'
  g.translate(x,y);g.rotate(.14+sin(time*.95)*.25)
  g.beginPath()
  for(let j=0;j<8;j++){
   let u=(j%2?.128:1)*d
   g.lineTo(cos(PI*j/4)*u,sin(PI*j/4)*u*1.55)
  }
  g.fillStyle='#ffefe2';g.fill()
 }
 g.restore()
}
