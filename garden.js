// A flower grows in three whorls. Each petal follows a bowed centre line,
// with the two edges folding inward while the bud is closed.
const {cos,sin,pow,PI,sqrt,max,min,random}=Math
const tau=PI*2, smooth=x=>x*x*(3-2*x)
export function mesh(age,seed,rows=13,columns=8){
  const draw=[]
  for(let l=0;l<3;l++){
    let n=9-l*2,amount=smooth(min(1,max(0,(age-l*.12)/.76)))
    const length=amount*(1-l*.17),angle=.12+amount*(1.64-l*.39)
    if(!length)continue
    for(let i=0;i<n;i++){
      let phase=(i/n+.07*l)*tau+seed,c=cos(phase),s=sin(phase)
      const open=angle+.108*sin(phase*7+l+seed)
      const pts=[]
      for(let u=0;u<=rows;u++){
        let t=u/rows,v=sin(t*PI*.945)
        let bow=(t-.37)*1.07
        let width=.39*pow(max(0,v),.63)*(.49+t*.74)
        for(let w=0;w<=columns;w++){
          let j=2*w/columns-1
          let rib=.076*v*j*j+.024*j*sin(4*phase+3*t)+.018*cos(7*j+phase)*t*t
          let out=t*sin(open-bow*.46)-rib*cos(open)
          let high=t*cos(open-bow*.51)+rib*sin(open)+.02*sin(j*9)*t*t
          const x=length*(out*c-width*j*s),z=length*(out*s+width*j*c),y=length*high
          const tilt=.72+.25*sin(seed*3)
          const depth=z*cos(tilt)+y*sin(tilt),k=4.9/(4.9-depth)
          pts.push([x*k,(z*sin(tilt)-y*cos(tilt))*k,depth,j,t])
        }
      }
      draw.push({pts,layer:l,depth:pts[~~(rows*.63)*(columns+1)+columns/2][2]+l*.1})
    }
  }
  return draw.sort((a,b)=>a.depth-b.depth)
}
function renderBud(age,seed,color){
  const el=document.createElement('canvas'),n=age===1?460:240
  el.width=el.height=n
  const pen=el.getContext('2d')
  const a=color===0?[248,105,143]:color===1?[255,180,88]:[182,139,245]
  const rows=age===1?19:10,cols=age===1?14:8
  pen.setTransform(n*.43,0,0,n*.43,n*.5,n*.52)
  pen.lineJoin='round'
  for(const {pts,layer} of mesh(age,seed,rows,cols)){
    for(let j=0;j<rows;j++){
      for(let k=0;k<cols;k++){
        let idx=j*(cols+1)+k
        const p=pts[idx],q=pts[idx+1],r=pts[idx+cols+2],s=pts[idx+cols+1]
        let ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=s[0]-p[0],vy=s[1]-p[1],vz=s[2]-p[2]
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
        let size=sqrt(nx*nx+ny*ny+nz*nz)||1
        nx/=size;ny/=size;nz/=size
        const lit=Math.abs(-nx*.35-ny*.64+nz*.68)
        const sparkle=pow(Math.abs(-nx*.18-ny*.34+nz*.92),26)
        const fresnel=pow(1-Math.abs(nz),3)
        const t=p[4]
        const fade=.4+.36*lit+.22*t+.04*layer
        const light=42*lit*t+65*sparkle+45*fresnel+65*pow(t,4)+17*layer
        const paint='rgb('+~~(a[0]*fade+light)+','+~~(a[1]*fade+light)+','+~~(a[2]*fade+light)+')'
        pen.beginPath();pen.moveTo(p[0],p[1]);pen.lineTo(q[0],q[1]);pen.lineTo(r[0],r[1]);pen.lineTo(s[0],s[1]);pen.closePath()
        pen.fillStyle=pen.strokeStyle=paint;pen.lineWidth=1.3/n;pen.fill();pen.stroke()
      }
    }
    for(let col=0;col<=cols;col++){
      pen.beginPath()
      for(let i=1;i<=rows;i++){
        let p=pts[i*(cols+1)+col]
        pen.lineTo(p[0],p[1])
      }
      pen.strokeStyle=col%cols?'#fff6df40':'#ffdfa68f'
      pen.lineWidth=col%cols?.002:.006;pen.stroke()
    }
  }
  pen.scale(age,age)
  const core=pen.createRadialGradient(0,0,0,0,0,.32)
  core.addColorStop(0,'#fffdc3');core.addColorStop(.34,'#ffcd61dd');core.addColorStop(1,'#ff986400')
  pen.fillStyle=core;pen.fillRect(-.32,-.32,.64,.64)
  for(let j=0;j<33;j++){
    let t=j*2.399,x=.176*sin(t)*sqrt(j/33),y=.124*cos(t)*sqrt(j/33)-.025
    pen.beginPath();pen.moveTo(0,.01);pen.lineTo(x,y)
    pen.lineWidth=.004;pen.strokeStyle='#ffdd81';pen.stroke()
    pen.beginPath();pen.arc(x,y,.012,0,tau);pen.fillStyle=j%2?'#ffec9e':'#fffadf';pen.fill()
  }
  return el
}
const petals=new Map()
function petalFrame(step,kind){
  const id=kind*32+step
  if(!petals.has(id))petals.set(id,renderBud(step/18,kind*1.85,kind))
  return petals.get(id)
}
export function grow(ctx,blooms,time,w,h,still){
  const size=min(w*(w<h?.25:.158),h*.233)
  for(let b of blooms){
    const age=still?5:time-b.t
    if(age<0)continue
    let x=b.x*w,y=b.y*h
    const phase=b.t*3
    const lean=sin(time*.83+phase)
    x+=lean*5
    let leanY=cos(time*.76+phase)*3;y+=leanY
    const p=smooth(min(1,age*2.8)),by=h*1.04,base=w*(.5+(b.x-.5)*.66)
    const end=by+(y-by)*p,ex=base+(x-base)*p
    const curve=(b.x>.5?1:-1)*size*.38
    ctx.save()
    const gradient=ctx.createLinearGradient(x,y,base,by)
    gradient.addColorStop(0,'#fce5a2');gradient.addColorStop(.41,'#b49853');gradient.addColorStop(1,'#15284400')
    ctx.strokeStyle=gradient;ctx.lineWidth=2.3
    ctx.beginPath();ctx.moveTo(base,by);ctx.bezierCurveTo(base+curve,.8*by,ex-curve,end+size*.55,ex,end);ctx.stroke()
    if(p>=.99){
      const branch=min(1,max(0,(age-.34)*3))
      for(let k of [-1,1]){
        ctx.save();ctx.translate(x,y+size*(k===1?.64:.48))
        ctx.rotate(k*.37);ctx.scale(k*size*branch,size*branch)
        const g=ctx.createLinearGradient(0,0,.32,-.52)
        g.addColorStop(0,'#081927');g.addColorStop(.5,'#23646b');g.addColorStop(.72,'#234055');g.addColorStop(1,'#f5d481')
        ctx.fillStyle=g;ctx.strokeStyle='#efc6819c';ctx.lineWidth=.004
        ctx.beginPath();ctx.moveTo(-.09,.045);ctx.bezierCurveTo(.18,.018,.4,.04,.52,-.39)
        ctx.quadraticCurveTo(.23,-.4,-.09,.045);ctx.fill();ctx.stroke()
        ctx.beginPath();ctx.moveTo(-.09,.045);ctx.quadraticCurveTo(.28,-.14,.52,-.39);ctx.stroke()
        ctx.restore()
      }
    }
    const step=Math.floor(18*min(1,max(0,(age-.28)/1.18)))
    if(step){
      const rad=size*b.s
      ctx.translate(x,y);ctx.rotate(.062*lean)
      ctx.drawImage(petalFrame(step,b.i%3),-rad/2,-rad*.52,rad,rad)
    }
    ctx.restore()
  }
}
