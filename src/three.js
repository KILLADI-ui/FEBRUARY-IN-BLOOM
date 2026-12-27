import {jewel} from './locket.js'
import {PerspectiveCamera,Scene,BufferGeometry,BufferAttribute,DynamicDrawUsage,Points,ShaderMaterial,WebGLRenderer,AdditiveBlending} from 'three'
export function create(canvas,context,vertices,lights){
 const renderer=new WebGLRenderer({canvas,context,antialias:false,alpha:true,depth:true,powerPreference:'low-power'})
 const camera=new PerspectiveCamera(36,1,1,12000)
 const scene=new Scene(),geo=new BufferGeometry()
 geo.setAttribute('position',new BufferAttribute(vertices,3).setUsage(DynamicDrawUsage))
 geo.setAttribute('shine',new BufferAttribute(lights,4).setUsage(DynamicDrawUsage))
 const shader=new ShaderMaterial({
    blending:AdditiveBlending,transparent:true,depthTest:false,depthWrite:false,
    uniforms:{ratio:{value:1}},
    vertexShader:`uniform float ratio;
      attribute vec4 shine;
      varying vec3 outLight;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(shine.w*ratio*cameraPosition.z/max(-p.z,1.),1.,64.);
        outLight=shine.xyz;
      }`,
    fragmentShader:`varying vec3 outLight;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float r=dot(p,p);
        if(r>=1.)discard;
        float star=exp(-r*44.)+.19*exp(-r*5.);
        gl_FragColor=vec4(outLight,star);
      }`
 })
 const points=new Points(geo,shader)
 points.frustumCulled=false
 scene.add(points);const charm=jewel(scene)
 return {
  size(w,h,ratio,dist){
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
   camera.fov=Math.atan(.5*h/dist)*360/Math.PI;camera.aspect=w/h;camera.position.z=dist
   camera.updateProjectionMatrix();shader.uniforms.ratio.value=ratio
  },
  draw(count,s,x,y){charm.pose(s,x,y);
   geo.attributes.position.needsUpdate=true;geo.attributes.shine.needsUpdate=true
   geo.setDrawRange(0,count);renderer.render(scene,camera)
  },
  dispose(){charm.close();geo.dispose();shader.dispose();renderer.dispose()}
 }
}
