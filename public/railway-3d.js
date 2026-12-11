/* TankFarm staging: procedural realtime 3D railway renderer.
   All 100 slots produce distinct interactive 3D variants, not faithful scanned replicas.
   Uses real Three.js meshes and animated rolling stock. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const materials=new Map();
function material(color,metalness=.35,roughness=.55){
 const key=color+'_'+metalness+'_'+roughness;
 if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,metalness,roughness}));
 return materials.get(key);
}
const hull=material('#476d75',.7,.32),dark=material('#17262d',.5,.65),
  steel=material('#9eb1b5',.85,.25),gold=material('#d4a875',.55,.3),
  glass=material('#87b8c5',.3,.14),wood=material('#8b6952',.1,.85),
  asphalt=material('#354349',.2,.9),grass=material('#3e6754',.05,.95);
function box(parent,x,y,z,w,h,d,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function cyl(parent,x,y,z,r,depth,m,segments=16,axis='z'){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,depth,segments),m);
 o.rotation.set(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function sphere(parent,x,y,z,r,m){
 const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),m);
 o.position.set(x,y,z);parent.add(o);return o;
}
function makeWheels(group,baseX,number,radius,wheels){
 for(let side of [-.78,.78])for(let i=0;i<number;i++){
  const x=baseX+(i-(number-1)/2)*(number===6?1.05:1.55);
  const pivot=new THREE.Group();pivot.position.set(x,radius+.18,side);group.add(pivot);
  cyl(pivot,0,0,0,radius,.17,dark,20);
  cyl(pivot,0,0,(side<0?-.11:.11),radius*.74,.05,steel,20);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3;
   const spoke=box(pivot,Math.cos(a)*radius*.39,Math.sin(a)*radius*.39,(side<0?-.16:.16),radius*.7,.075,.045,steel);
   spoke.rotation.z=a;
  }
  wheels.push(pivot);
 }
}
function locomotive(group,t,wheels,smoke){
 const id=Math.max(1,Math.min(100,Number(t.model)||1)),type=id<=20?'steam':id<=50||id===90?'diesel':id>=93?'speed':'electric';
 const variant=id%9,size=1+(id%5)*.045,upgrade=Math.max(1,Number(t.upgrades?.cosmetics)||1);
 const palette=['#38566a','#8a493b','#45604b','#b8a188','#536b7d','#735548','#697f82','#4c4542','#80907b'];
 const paint=material(palette[id%palette.length],.45+Math.min(.4,upgrade*.012),.32);
 const loco=new THREE.Group();group.add(loco);
 box(loco,0,1.52,0,10.6,.48,2.25,dark);
 box(loco,0,1.83,0,10.2,.16,2.1,steel);
 if(type==='steam'){
  const barrel=cyl(loco,-.75,3.05,0,.92,6.65,paint,28,'x');
  barrel.rotation.z=Math.PI/2;
  for(let x=-3.8;x<2.1;x+=1.24){cyl(loco,x,3.05,0,.945,.09,gold,28,'x')}
  box(loco,3.65,3,0,2.5,2.5,2.3,paint);
  box(loco,3.67,4.35,0,2.95,.18,2.6,dark);
  for(let z of [-1.17,1.17])box(loco,3.42,3.34,z,1.04,.94,.06,glass);
  box(loco,-3.15,4.15,0,.7,1.6,.74,dark);
  cyl(loco,-3.15,4.95,0,.57,.18,steel,20);
  cyl(loco,-2.05,4.13,0,.38,.8,gold,18);
  const front=cyl(loco,-4.55,3.05,0,.95,.28,dark,24,'x');front.rotation.z=Math.PI/2;
  sphere(loco,-4.78,3.14,0,.35,gold);
  makeWheels(loco,-.45,5,.65,wheels);
  for(let i=0;i<9;i++){
   const puff=sphere(loco,-3.15,5.08+i*.1,0,.24+i*.085,material('#c5d0d1',.0,.95));
   puff.material=puff.material.clone();puff.material.transparent=true;puff.material.opacity=.13;
   smoke.push({mesh:puff,offset:i/9});
  }
 }else if(type==='speed'){
  box(loco,0,2.76,0,9.3,2.6,2.32,paint);
  const nose=sphere(loco,-4.55,2.75,0,1.35,paint);nose.scale.set(1.42,.82,.92);
  box(loco,-3.1,3.33,-1.19,1.9,.65,.05,glass);
  box(loco,-3.1,3.33,1.19,1.9,.65,.05,glass);
  for(let x=-1.2;x<=3.5;x+=1.15)for(let side of [-1.2,1.2])box(loco,x,3.2,side,.78,.62,.045,glass);
  box(loco,0,4.18,0,8.75,.15,2.05,dark);
  makeWheels(loco,0,4,.43,wheels);
 }else{
  box(loco,0,2.83,0,9.75,2.65,2.4,paint);
  box(loco,-3.78,3.25,0,2.12,2.2,2.41,paint);
  box(loco,-3.92,3.44,-1.23,1.25,1.0,.05,glass);
  box(loco,-3.92,3.44,1.23,1.25,1.0,.05,glass);
  for(let i=0;i<8;i++)for(let side of [-1.23,1.23]){
   const grill=box(loco,-1.7+i*.65,2.82,side,.1,1.2,.055,dark);
   grill.castShadow=false;
  }
  box(loco,0,4.24,0,9.7,.18,2.43,dark);
  if(type==='electric'){
   const pan=box(loco,1.2,4.85,0,2.2,.12,.95,steel);
   box(loco,.85,4.56,0,.12,.7,.14,steel).rotation.z=.5;
   box(loco,1.53,4.56,0,.12,.7,.14,steel).rotation.z=-.5;
   pan.position.y=4.94;
  }else{
   for(let i=0;i<3;i++)box(loco,1+i*.7,4.42,0,.44,.25,.7,dark);
  }
  makeWheels(loco,0,6,.49,wheels);
 }
 // Continuous decorative upgrades & per-model 3D geometry variations.
 for(let i=0;i<variant;i++){
  const x=-2.9+i*.7;
  box(loco,x,2.07,-1.25,.25,.13,.08,gold);
 }
 if(upgrade>=5)box(loco,0,2.1,1.27,5,.08,.08,gold);
 if(upgrade>=10)box(loco,0,2.1,-1.27,5,.08,.08,gold);
 sphere(loco,-5.35,2.85,0,.26,material('#fff3c4',.1,.2));
 const beam=new THREE.PointLight('#ffe3a2',type==='steam'?8:4,13);beam.position.set(-5.4,2.85,0);loco.add(beam);
 loco.scale.set(size,size,size);
 return loco;
}
function wagon(parent,w,index,wheels){
 const body=new THREE.Group();parent.add(body);
 const x=8.5+index*5.45;body.position.x=x;
 let colors=['#8c6750','#587986','#788761','#a39b85','#806779','#78958a'];
 const paint=material(colors[index%colors.length],.38,.55);
 box(body,0,1.25,0,4.8,.4,2,dark);
 box(body,0,2.5,0,4.35,2.0,2.25,paint);
 box(body,0,3.55,0,4.5,.18,2.32,steel);
 for(let side of [-1.13,1.13])for(let i=0;i<4;i++)box(body,-1.5+i,2.5,side,.12,1.4,.05,dark);
 box(body,-2.57,1.2,0,.5,.13,.35,steel);
 makeWheels(body,0,2,.48,wheels);
 return body;
}
function environment(scene,stationLevel){
 const sceneGroup=new THREE.Group();scene.add(sceneGroup);
 box(sceneGroup,0,-.45,0,125,.65,95,grass);
 const path=box(sceneGroup,0,-.1,-5.6,125,.14,7,asphalt);
 for(let z of [-.9,.9]){
  box(sceneGroup,0,.04,z,125,.14,.12,steel);
  for(let x=-63;x<=63;x+=.9)box(sceneGroup,x,-.06,0,.36,.15,2.4,wood);
 }
 for(let z of [2.4,3.7]){
  box(sceneGroup,0,.04,z,125,.14,.13,steel);
  for(let x=-63;x<=63;x+=1.2)box(sceneGroup,x,-.07,3,.44,.12,2.4,wood);
 }
 const building=new THREE.Group();building.position.set(6,0,-10);sceneGroup.add(building);
 const scale=1+Math.min(3,Math.floor(stationLevel/7))*.21;
 box(building,0,3.25,0,17*scale,6.5*scale,4.2,material('#c5b7a0',.1,.87));
 box(building,0,6.55*scale,0,19*scale,.4,4.9,dark);
 for(let x=-7;x<=7;x+=3.5){
  box(building,x*scale,3.8*scale,2.13,.95*scale,2.0*scale,.08,glass);
  box(building,x*scale,3.8*scale,2.18,.1*scale,2.0*scale,.09,dark);
 }
 for(let x=-52;x<53;x+=18){
  const pole=box(sceneGroup,x,3.2,6,.16,6.2,.16,steel);
  sphere(sceneGroup,x,6.4,6,.34,material('#fff0b0',.02,.19));
  const l=new THREE.PointLight('#ffdf9a',5,10);l.position.set(x,6.35,6);sceneGroup.add(l);
 }
 return sceneGroup;
}
function setup(container,t,opts={}){
 if(!container?.isConnected)return null;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.setSize(960,540,false);
 renderer.setClearColor(0x263e50,1);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.35;
 renderer.domElement.style.cssText='display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;touch-action:pan-y';
 renderer.domElement.setAttribute('aria-label','Интерактивная трёхмерная модель поезда');
 container.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#344f64');scene.fog=new THREE.Fog('#344f64',40,140);
 const camera=new THREE.PerspectiveCamera(42,16/9,.1,280);
 camera.position.set(6,9,25);camera.lookAt(4,2,0);
 const sun=new THREE.DirectionalLight('#ffdfb4',4.2);sun.position.set(-18,35,26);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const ambient=new THREE.HemisphereLight('#a9d2fa','#435144',2);scene.add(ambient);
 environment(scene,opts.stationLevel||1);
 const train=new THREE.Group();scene.add(train);
 const wheels=[],smoke=[];locomotive(train,t,wheels,smoke);
 (t.wagons||[]).slice(0,5).forEach((w,i)=>wagon(train,w,i,wheels));
 const running=t.status==='running';
 let yaw=.12,pitch=.12,zoom=25,hold=false,lastX=0,lastY=0,raf=0,disposed=false,prev=0;
 const canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{hold=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointerup',()=>{hold=false});
 canvas.addEventListener('pointermove',e=>{if(!hold)return;yaw+=(e.clientX-lastX)*.006;pitch=Math.max(-.1,Math.min(.57,pitch+(e.clientY-lastY)*.005));lastX=e.clientX;lastY=e.clientY});
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(13,Math.min(42,zoom+Math.sign(e.deltaY)*1.6))},{passive:false});
 const resize=()=>{
  const rect=container.getBoundingClientRect();
  const width=Math.max(320,Math.round(rect.width||960));
  const height=Math.round(width*9/16);
  // 1920×1080 display on desktop, with sensible mobile GPU scaling.
  renderer.setPixelRatio(Math.min(2,1920/width,window.devicePixelRatio||1));
  renderer.setSize(width,height,false);
  camera.aspect=width/height;camera.updateProjectionMatrix();
 };
 const observer=new ResizeObserver(resize);observer.observe(container);resize();
 let active=true;
 const onVisibility=()=>{active=!document.hidden};
 document.addEventListener('visibilitychange',onVisibility);
 function frame(ts){
  if(disposed)return;
  raf=requestAnimationFrame(frame);
  if(!container.isConnected||!active)return;
  const dt=Math.min(.05,(ts-prev)/1000||.016);prev=ts;
  if(running){
   for(const pivot of wheels)pivot.rotation.z-=dt*5.5;
   train.position.x=Math.sin(ts*.00032)*1.3;
   train.position.y=Math.sin(ts*.012)*.018;
  }
  for(const p of smoke){
   const progress=(ts*.00018+p.offset)%1;
   p.mesh.position.y=5.1+progress*4;
   p.mesh.position.x=-3.15-progress*1.1;
   p.mesh.scale.setScalar(.6+progress*2.7);
   p.mesh.material.opacity=running?(1-progress)*.22:0;
  }
  const focusX=(t.wagons||[]).length?4.5:0;
  camera.position.set(focusX+Math.sin(yaw)*zoom*.62,5+Math.sin(pitch)*zoom*.6,Math.cos(yaw)*zoom);
  camera.lookAt(focusX,2.3,0);
  renderer.render(scene,camera);
 }
 raf=requestAnimationFrame(frame);
 return {
  setRunning(value){t.status=value?'running':'idle'},
  dispose(){
   disposed=true;cancelAnimationFrame(raf);observer.disconnect();
   document.removeEventListener('visibilitychange',onVisibility);
   scene.traverse(o=>{if(o.isMesh)o.geometry?.dispose();if(o.material?.isMaterial&&!Array.from(materials.values()).includes(o.material))o.material.dispose()});
   renderer.dispose();canvas.remove();
  }
 };
}
window.tankFarmRail3D={mount:setup};
export {setup as mount};