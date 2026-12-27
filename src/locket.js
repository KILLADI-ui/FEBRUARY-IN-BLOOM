import {Vector3,Group,Shape,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,ExtrudeGeometry,SphereGeometry,DoubleSide,CanvasTexture,EquirectangularReflectionMapping,SRGBColorSpace,DirectionalLight,HemisphereLight,Color,MeshBasicMaterial,IcosahedronGeometry} from 'three'
// Hand-built studio environment with long rectangular softboxes reflected in the metal.
function studio(){
 const el=document.createElement('canvas');el.width=512;el.height=256
 const c=el.getContext('2d'),g=c.createLinearGradient(0,0,0,256)
 for(const [k,v] of [[0,'#ffe3cf'],[.26,'#424aa4'],[.45,'#ffdfb8'],[.5,'#252448'],[.72,'#240a20'],[1,'#ffa67b']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(0,0,512,256)
 for(const [x,y,w,h,color] of [[1,16,68,133,'#fff5e0'],[102,59,5,128,'#ffc780'],[143,4,80,104,'white'],[280,14,40,180,'#ffbb91'],[349,16,38,160,'#ffe2cc'],[415,32,10,203,'#ffffff'],[440,28,57,122,'#092445']]){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 const tex=new CanvasTexture(el);tex.mapping=EquirectangularReflectionMapping;tex.colorSpace=SRGBColorSpace
 return tex
}
function edge(a){
 return [Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4)+2.2)/17.65]
}
export function jewel(scene){
 const root=new Group()
 scene.add(root)
 const env=studio();scene.environment=env
 const gold=new MeshStandardMaterial({color:0xffc477,roughness:.185,metalness:.94,envMapIntensity:2.15})
 const pearl=new MeshPhysicalMaterial({color:0xfff5df,roughness:.12,metalness:.25,clearcoat:1})
 const crystal=new MeshPhysicalMaterial({color:0xff507a,emissive:0x590e20,roughness:.11,metalness:.51,clearcoat:.79,flatShading:true,envMapIntensity:1.7})
 const inset=new MeshPhysicalMaterial({color:0xa51946,roughness:.19,clearcoat:1,metalness:.58})
 const shell=new Shape()
 for(let i=0;i<112;i++){
   const [x,y]=edge(i*Math.PI/56)
   if(!i)shell.moveTo(x,y);else shell.lineTo(x,y)
 }
 shell.closePath()
 const mount=(scale,z,mat,bevel)=>{
    const mesh=new Mesh(new ExtrudeGeometry(shell,{depth:.15,bevelEnabled:true,bevelSegments:5,bevelThickness:bevel,bevelSize:bevel,steps:1}),mat)
    mesh.position.z=z;mesh.scale.setScalar(scale);root.add(mesh)
 }
 mount(.95,-.086,gold,.069);mount(.9,.001,inset,.035);mount(.847,.053,gold,.035)
 const vertices=[],coords=[]
 let len=0
 for(let i=0;i<=200;i++){
   const [x,y]=edge(i*Math.PI/100)
   const p=new Vector3(x,y,0)
   if(i)len+=p.distanceTo(vertices.at(-1))
   vertices.push(p);coords.push(len)
 }
 const bead=new SphereGeometry(.034,10,8)
 for(let j=0;j<70;j++){
   const aim=(j+.5)*len/70,i=coords.findIndex(t=>t>=aim)
   const gem=new Mesh(bead,j%2?pearl:gold)
   gem.position.copy(vertices[i-1]).lerp(vertices[i],(aim-coords[i-1])/(coords[i]-coords[i-1]))
   gem.position.multiplyScalar(.945);gem.position.z=.158;root.add(gem)
 }
 const cut=new IcosahedronGeometry(1,3),vs=cut.attributes.position
 for(let i=0;i<vs.count;i++){
   const u=vs.getX(i),v=vs.getY(i),d=vs.getZ(i)
   const m=1-.24*Math.max(0,-v)
   vs.setXYZ(i,.81*u*m,.591*v+.32*Math.sqrt(Math.abs(u))-.102,.33*d+.18)
 }
 cut.computeVertexNormals()
 root.add(new Mesh(cut,crystal))
 const key=new DirectionalLight(0xfff8df,2.55);key.position.set(-2,3,4)
 const fill=new DirectionalLight(0xff9a87,1.75);fill.position.set(3,-3,2)
 scene.add(key,fill,new HemisphereLight(0xfff8e1,0xff8778,.92))
 return {
  pose(s,x,y){root.visible=s>.05;root.scale.setScalar(s);root.rotation.set(x,y,0,'XYZ')},
  close(){root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});env.dispose()}
 }
}
