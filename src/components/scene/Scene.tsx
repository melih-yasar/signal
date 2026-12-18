'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { AudioEngine } from '@/lib/audio/engine';
import { useSignal } from '@/store/useSignal';

const vertex = `uniform float uTime; uniform vec3 uAudio; uniform float uSize; varying float vLight;
void main(){ vec3 p=position; float n=sin(p.y*4.0+uTime*.5)*cos(p.x*3.0-uTime*.35)+sin(p.z*7.0+uTime*.6)*.35;
float ripple=sin(p.y*10.0+p.x*7.0+uTime*1.3); p *= 1.0 + .035*n + uAudio.x*.18 + uAudio.y*.10*n + uAudio.z*.025*ripple;
vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uSize*(4.5/-mv.z); vLight=.5+.5*sin(position.y*12.0+position.x*7.0+uTime); }`;
const fragment = `varying float vLight; uniform float uOpacity; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d); gl_FragColor=vec4(vec3(.68+.32*vLight),a*uOpacity); }`;

// Layer broad swells and finer travelling waves in object space. Derivative
// normals in the fragment shader follow the displaced surface without CPU work.
const liquidVertex = `
uniform float uTime; uniform vec3 uAudio;
varying vec3 vViewPosition; varying vec3 vObjectPosition;
void main() {
  vec3 p = normalize(position);
  float broad = sin(p.x*3.1 + uTime*.45) * sin(p.y*3.4 - uTime*.32)
              + .55*cos(p.z*4.2 + p.y*2.0 + uTime*.37);
  float waves = sin(p.y*9.0 + p.x*4.0 - uTime*1.1) * cos(p.z*6.0 + uTime*.6);
  float detail = sin(p.x*21.0+p.z*17.0+uTime*1.8)*sin(p.y*19.0-uTime);
  float radius = .95 + broad*(.075 + uAudio.x*.12) + waves*(.018 + uAudio.y*.075) + detail*uAudio.z*.012;
  vec3 displaced = p * radius;
  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = viewPosition.xyz; vObjectPosition = displaced;
  gl_Position = projectionMatrix * viewPosition;
}`;
const liquidFragment = `
uniform float uOpacity; varying vec3 vViewPosition; varying vec3 vObjectPosition;
void main() {
  vec3 normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
  if (!gl_FrontFacing) normal = -normal;
  vec3 view = normalize(-vViewPosition);
  vec3 reflected = reflect(-view, normal);
  float fresnel = pow(1.0-max(dot(normal, view),0.0), 2.5);
  // Soft virtual studio strips give the metal readable reflections without an environment texture.
  float strip1 = pow(max(0.0, 1.0-abs(reflected.y*.65+reflected.x*.3-.35)*2.1), 12.0);
  float strip2 = pow(max(0.0, 1.0-abs(reflected.y*.7-reflected.x*.45+.38)*2.0), 18.0);
  float rim = pow(max(0.0, 1.0-abs(reflected.x+.65)*2.0), 8.0);
  float shade = .12 + .18*max(normal.y,0.0) + strip1*.75 + strip2*.5 + rim*.22 + fresnel*.22;
  vec3 tint = mix(vec3(.52,.57,.63), vec3(.92,.92,.91), .55+.45*sin(vObjectPosition.y*2.0));
  gl_FragColor = vec4(tint * shade, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function Sculpture({ engine }: {engine: React.RefObject<AudioEngine | null>}) {
 const group=useRef<THREE.Group>(null!); const points=useRef<THREE.ShaderMaterial>(null!); const liquid=useRef<THREE.Mesh>(null!); const waves=useRef<THREE.Group>(null!); const drag=useRef({active:false,x:0,y:0,rx:0,ry:0});
 const settings=useSignal();
 const positions=useMemo(()=>{ const count=24000; const arr=new Float32Array(count*3); for(let i=0;i<count;i++){ const y=1-2*(i+.5)/count; const r=Math.sqrt(1-y*y); const a=i*2.399963; const shell=.83+((Math.sin(i*127.1)*43758.5453)%1+1)%1*.17; arr[i*3]=Math.cos(a)*r*shell; arr[i*3+1]=y*shell; arr[i*3+2]=Math.sin(a)*r*shell; } return arr; },[]);
 const uniforms=useMemo(()=>({uTime:{value:0},uAudio:{value:new THREE.Vector3()},uSize:{value:2.5},uOpacity:{value:1}}),[]);
 const liquidUniforms=useMemo(()=>({uTime:{value:0},uAudio:{value:new THREE.Vector3()},uOpacity:{value:0}}),[]);
 const curves=useMemo(()=>Array.from({length:25},(_,j)=>{const pts=[]; for(let i=0;i<140;i++){const x=(i/139-.5)*3.4; pts.push(new THREE.Vector3(x,Math.sin(x*2+j*.24)*.35+(j-12)*.047,Math.cos(x*1.5+j*.28)*.45));} return new THREE.BufferGeometry().setFromPoints(pts);}),[]);
 useFrame((state,delta)=>{ const l=engine.current?.update() ?? {bass:0,mid:0,high:0,amplitude:0}; const reduce=settings.reduced || (typeof window!=='undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches); const time=state.clock.elapsedTime*(reduce?.12:settings.motion); const mat=points.current; if(!mat)return; mat.uniforms.uTime.value=time; mat.uniforms.uAudio.value.set(l.bass*settings.sensitivity,l.mid*settings.sensitivity,l.high*settings.sensitivity); mat.uniforms.uSize.value=(settings.glow*.9+1.7)*Math.min(state.gl.getPixelRatio(),1.5); const target=settings.mode==='particle'?1:0; mat.uniforms.uOpacity.value=THREE.MathUtils.damp(mat.uniforms.uOpacity.value,target,reduce?100:4,delta); const expansion=1+Math.min(.55,l.amplitude*settings.sensitivity*(reduce?.15:.55)); group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x,expansion,expansion>group.current.scale.x?8:3,delta)); group.current.rotation.y=THREE.MathUtils.damp(group.current.rotation.y,drag.current.ry+(settings.autoRotate?time*.08:0)+state.pointer.x*.14,3,delta); group.current.rotation.x=THREE.MathUtils.damp(group.current.rotation.x,drag.current.rx-state.pointer.y*.1,3,delta); const lu=(liquid.current.material as THREE.ShaderMaterial).uniforms; lu.uTime.value=time; lu.uAudio.value.set(Math.min(1,l.bass*settings.sensitivity),Math.min(1,l.mid*settings.sensitivity),Math.min(1,l.high*settings.sensitivity)); lu.uOpacity.value=THREE.MathUtils.damp(lu.uOpacity.value,settings.mode==='liquid'?1:0,reduce?100:4,delta); liquid.current.visible=lu.uOpacity.value>.005; liquid.current.scale.setScalar(1+l.bass*.12*settings.sensitivity+Math.sin(time*.7)*.025); liquid.current.rotation.z=time*.1; waves.current.visible=settings.mode==='wave'; waves.current.rotation.z=Math.sin(time*.3)*.12; waves.current.scale.y=1+l.mid*.5*settings.sensitivity; waves.current.children.forEach((line,i)=>{ line.position.y=Math.sin(time*.8+i*.35)*(.05+l.high*.12); }); });
 return <><mesh onPointerDown={e=>{ e.stopPropagation(); drag.current.active=true; drag.current.x=e.clientX; drag.current.y=e.clientY; (e.target as Element).setPointerCapture(e.pointerId); }} onPointerMove={e=>{if(!drag.current.active)return; drag.current.ry+=(e.clientX-drag.current.x)*.008; drag.current.rx+=(e.clientY-drag.current.y)*.008; drag.current.x=e.clientX; drag.current.y=e.clientY;}} onPointerUp={e=>{drag.current.active=false; (e.target as Element).releasePointerCapture(e.pointerId)}} onPointerCancel={()=>{drag.current.active=false}} onDoubleClick={()=>{drag.current.rx=0;drag.current.ry=0}}><sphereGeometry args={[1.35, 12, 8]}/><meshBasicMaterial visible={false}/></mesh><group ref={group}>
 <points><bufferGeometry drawRange={{start:0,count:Math.floor(positions.length/3*settings.density)}}><bufferAttribute attach="attributes-position" args={[positions,3]} /></bufferGeometry><shaderMaterial ref={points} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
 <mesh ref={liquid} scale={1}><sphereGeometry args={[1,128,96]} /><shaderMaterial uniforms={liquidUniforms} vertexShader={liquidVertex} fragmentShader={liquidFragment} transparent depthWrite={false} /></mesh>
 <group ref={waves}>{curves.map((geometry,i)=><lineSegments key={i} geometry={geometry}><lineBasicMaterial color={i%3===0?'#ffffff':'#9da3aa'} transparent opacity={.38} /></lineSegments>)}</group>
 </group></>;
}
export default function Scene({engine}:{engine:React.RefObject<AudioEngine|null>}) { return <Canvas dpr={[1,1.5]} camera={{position:[0,0,4.2],fov:40}} gl={{antialias:true,preserveDrawingBuffer:true}} onCreated={({gl})=>{gl.setClearColor('#050505');}}><ambientLight intensity={.7}/><directionalLight position={[3,4,5]} intensity={3}/><directionalLight position={[-4,-2,1]} intensity={1.5} color="#8f9eaf"/><Sculpture engine={engine}/></Canvas>; }

