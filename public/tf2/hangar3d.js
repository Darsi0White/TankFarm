/* TankFarm 2.0 — procedural 3D MS-1 / T-18.
 * Geometry is authored here, independent of the legacy 2D game canvas.
 * Three.js MIT, pinned version. No fetched unlicensed tank assets.
 */
export async function mountHangar3D(host,options={}){
 const THREE=await import('/tf2/three.module.js');
 if(!host?.isConnected)throw Error('3D container removed');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.48;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.domElement.className='tf2Hangar3DCanvas';
 renderer.domElement.setAttribute('aria-label','Вращаемая трёхмерная модель танка МС-1');
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0x1b2625);
 scene.fog=new THREE.Fog(0x263531,20,45);
 const camera=new THREE.PerspectiveCamera(42,1,.08,120);
 const target=new THREE.Vector3(-.12,1.54,0);
 let az=0.76,el=0.31,dist=8.6;
 const mat=(color,metalness=.5,roughness=.74)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const olive=mat(0x687666,.35,.82),top=mat(0x839084,.4,.72),side=mat(0x57685e,.38,.84),
 dark=mat(0x343d39,.44,.84),iron=mat(0x444c4a,.76,.53),steel=mat(0x8e9890,.74,.39),
 rubber=mat(0x202827,.12,.91),black=mat(0x101915,.05,.97),
 rivet=mat(0xb3b6a8,.8,.44),bronze=mat(0xaca17b,.53,.52);
 const tank=new THREE.Group();scene.add(tank);
 // X forward (gun points +X), Y up. Length about 4.65 m, track gauge 2.0 m.
 const box=(parent,w,h,d,x,y,z,material)=>{
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 };
 const cylinder=(parent,rt,rb,h,segments,x,y,z,material,rx=0,rz=0)=>{
  const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments,1),material);
  o.position.set(x,y,z);o.rotation.set(rx,0,rz);
  o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 };
 const sphere=(parent,r,x,y,z,material,sw=12,sh=8)=>{
  const o=new THREE.Mesh(new THREE.SphereGeometry(r,sw,sh),material);
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 };
 const poly=(parent,radius,height,segments,x,y,z,material,topRadius=radius)=>{
  const o=cylinder(parent,topRadius,radius,height,segments,x,y,z,material);
  o.rotation.y=Math.PI/segments;return o;
 };
 const beam=(parent,a,b,radius,material,segments=8)=>{
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start);
  const o=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,dir.length(),segments),material);
  o.position.copy(start.add(end).multiplyScalar(.5));
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  o.castShadow=true;parent.add(o);return o;
 };
 // Detailed running gear, 8 small road wheels on each side + roller carriers.
 const tracks=new THREE.Group();tank.add(tracks);
 const wheel=(x,y,z,outer,material=steel)=>{
  const tire=cylinder(tracks,outer,outer,.105,18,x,y,z,rubber,Math.PI/2);
  const disk=cylinder(tracks,outer*.73,outer*.73,.125,18,x,y,z+(z>0?.004:-.004),material,Math.PI/2);
  cylinder(tracks,outer*.21,outer*.21,.13,12,x,y,z+(z>0?.008:-.008),dark,Math.PI/2);
  for(let i=0;i<8;i++){
   const a=i/8*Math.PI*2;
   sphere(tracks,.022,x+Math.cos(a)*outer*.54,y+Math.sin(a)*outer*.54,z+(z>0?.075:-.075),rivet,6,5)
  }
  return {tire,disk}
 };
 for(const sign of [-1,1]){
  const z=sign*.98;
  // Cylindrical discs and articulated suspension typical of interwar light tanks.
  const positions=[-1.42,-1.08,-.74,-.40,-.06,.28,.62,.96];
  for(let i=0;i<positions.length;i++){
   wheel(positions[i],.44,z,.218);
   const p=positions[i];
   beam(tracks,[p,.76,z-sign*.10],[p,.51,z],.045,iron);
   if(i%2===0)box(tracks,.52,.085,.12,p+.18,.79,z-sign*.10,side);
  }
  wheel(-1.83,.63,z,.39);
  wheel(1.38,.68,z,.49);
  for(let i=0;i<5;i++)wheel(-1.12+i*.48,.92,z,.105,dark);
  // Individual linked track shoes follow a true rounded closed track circuit.
  const path=[];
  const point=(x,y)=>{path.push([x,y])};
  // top run
  for(let i=0;i<=26;i++)point(-1.85+3.26*i/26,1.086);
  // forward arc
  for(let i=0;i<=17;i++){const a=Math.PI/2-i/17*Math.PI;point(1.38+.49*Math.cos(a),.68+.49*Math.sin(a))}
  // bottom run
  for(let i=0;i<=26;i++)point(1.38-3.21*i/26,.235);
  // rear arc
  for(let i=0;i<=15;i++){const a=-Math.PI/2-i/15*Math.PI;point(-1.83+.39*Math.cos(a),.63+.39*Math.sin(a))}
  const trackMat=mat(0x343d39,.63,.85);
  for(let i=0;i<path.length;i++){
   const p=path[i],q=path[(i+1)%path.length];
   const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
   const shoe=box(tracks,.18,.085,.34,p[0],p[1],z,trackMat);
   shoe.rotation.z=angle;
   const cleat=box(tracks,.025,.11,.41,p[0],p[1],z,iron);cleat.rotation.z=angle;
  }
  // Hull-side tracks, segmented armored side skirts and brackets.
  box(tank,3.10,.13,.28,-.22,1.09,z-sign*.09,side);
  for(let i=0;i<7;i++)box(tank,.06,.20,.10,-1.45+i*.43,1.13,z-sign*.09,dark);
 }
 // Hull profile: lower bathtub, upper bevel and prominent forward glacis.
 box(tank,3.55,.47,1.50,-.22,1.18,0,side);
 box(tank,3.20,.32,1.36,-.30,1.58,0,olive);
 const glacis=box(tank,.79,.53,1.36,1.32,1.60,0,top);glacis.rotation.z=-.42;
 const nose=box(tank,.33,.32,1.40,1.63,1.35,0,side);nose.rotation.z=-.16;
 box(tank,.50,.30,1.44,-1.73,1.55,0,olive);
 // Distinctive long tail / trench-crossing skid at the rear.
 for(const sign of [-1,1]){
  beam(tank,[-1.72,1.27,sign*.67],[-2.63,1.78,sign*.51],.085,iron);
  beam(tank,[-2.63,1.78,sign*.51],[-2.80,2.25,sign*.49],.076,iron);
  beam(tank,[-2.80,2.25,sign*.49],[-2.57,2.35,sign*.49],.07,iron);
  beam(tank,[-2.57,2.35,sign*.49],[-2.38,1.94,sign*.51],.066,iron);
  box(tank,.95,.055,.16,-2.16,1.68,sign*.53,steel).rotation.z=-.36;
 }
 // Fenders and structural seams.
 for(const sign of [-1,1]){
  box(tank,3.55,.09,.26,-.21,1.69,sign*.86,top);
  box(tank,.55,.09,.32,1.30,1.66,sign*.87,side).rotation.z=-.32;
  for(let i=0;i<13;i++)sphere(tank,.022,-1.6+i*.255,1.75,sign*.86,rivet);
  for(let i=0;i<11;i++)sphere(tank,.022,-1.48+i*.265,1.25,sign*.755,rivet);
 }
 // Engine deck and engine-side ventilation slats.
 box(tank,1.04,.075,1.23,-1.13,1.83,0,top);
 for(let i=0;i<10;i++)box(tank,.036,.012,.93,-1.56+i*.095,1.879,0,dark);
 const turretPivot=new THREE.Group();turretPivot.position.set(.13,1.92,0);tank.add(turretPivot);
 poly(turretPivot,.78,.15,12,0,.03,0,dark);
 // MS-1 faceted vertical riveted turret with raised shoulder and eight angled faces.
 const turret=poly(turretPivot,.76,.85,8,0,.54,0,olive,.70);
 turret.rotation.y=Math.PI/8;
 poly(turretPivot,.69,.085,8,0,1.015,0,top,.64).rotation.y=Math.PI/8;
 // Roof hatch; prominent large shallow hemispherical commander dome.
 const dome=cylinder(turretPivot,.55,.55,.15,24,-.05,1.10,0,dark);
 const cupola=new THREE.Mesh(new THREE.SphereGeometry(.56,28,12,0,Math.PI*2,0,Math.PI/2),top);
 cupola.position.set(-.05,1.16,0);
 cupola.castShadow=true;turretPivot.add(cupola);
 cylinder(turretPivot,.45,.45,.03,24,-.05,1.17,0,steel);
 for(let i=0;i<24;i++){
  const a=i/24*Math.PI*2;
  sphere(turretPivot,.017,-.05+Math.cos(a)*.5,1.13,Math.sin(a)*.5,rivet,7,5)
 }
 // Eight turret facets have rivet rows, slits and plate seams.
 for(let i=0;i<8;i++){
  const a=(i+.5)/8*Math.PI*2+Math.PI/8,rad=.73;
  for(let j=0;j<7;j++){
   const yy=.25+j*.115;
   const rad2=rad-(yy-.25)*.065;
   sphere(turretPivot,.017,Math.cos(a)*rad2,yy,Math.sin(a)*rad2,rivet,6,5)
  }
 }
 for(const sign of [-1,1]){
  box(turretPivot,.28,.31,.035,-.05,.65,sign*.715,dark);
  box(turretPivot,.17,.025,.045,-.05,.74,sign*.745,black)
 }
 // True short 37mm gun, distinct rectangular mantlet and muzzle opening.
 box(turretPivot,.22,.33,.48,.72,.69,0,iron);
 beam(turretPivot,[.78,.70,0],[1.68,.70,0],.112,steel,20);
 beam(turretPivot,[1.68,.70,0],[1.83,.70,0],.139,iron,20);
 beam(turretPivot,[1.835,.70,0],[1.854,.70,0],.076,black,20);
 // Upper hull hatch and bevelled front driver vision opening.
 box(tank,.45,.05,.42,.90,1.79,0,top).rotation.z=-.12;
 box(tank,.20,.04,.32,1.50,1.81,0,dark).rotation.z=-.42;
 for(let i=0;i<5;i++)sphere(tank,.027,1.66,1.33+i*.09,.53,rivet);

 // MS-1-specific details: irregular armored nose, access hatches,
 // separate co-axial machine gun and riveted radiator/cylinder fasteners.
 // Built as real meshes that follow the tank during camera orbit.
 function plateFromLoops(parent,loops,material){
  const vertices=[],indices=[];
  for(const loop of loops)for(const v of loop)vertices.push(...v);
  const count=loops[0].length;
  for(let j=0;j<count-2;j++)indices.push(0,j+2,j+1);
  const cap=(loops.length-1)*count;
  for(let j=0;j<count-2;j++)indices.push(cap,cap+j+1,cap+j+2);
  for(let i=0;i<loops.length-1;i++)for(let j=0;j<count;j++){
   const k=(j+1)%count,a=i*count+j,b=i*count+k,d=(i+1)*count+j,e=(i+1)*count+k;
   indices.push(a,b,d,b,e,d)
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh
 }
 // Beveled irregular front plate instead of a conventional toy tank nose.
 plateFromLoops(tank,[
  [[1.12,1.96,-.69],[1.68,1.70,-.60],[1.76,1.38,-.58],[1.12,1.43,-.75]],
  [[1.12,1.96,.69],[1.68,1.70,.60],[1.76,1.38,.58],[1.12,1.43,.75]]
 ],top);
 // Separate driver's inspection visor and cover plate.
 box(tank,.19,.085,.38,1.44,1.84,.01,dark).rotation.z=-.42;
 box(tank,.14,.03,.24,1.48,1.84,.01,black).rotation.z=-.42;
 for(const sign of [-1,1]){
  const z=sign*.63;
  box(tank,.27,.12,.17,.97,1.94,z,steel).rotation.z=-.12;
  for(let i=0;i<6;i++)sphere(tank,.019,.88+i*.09,1.90,z+sign*.09,rivet,7,5);
  // Double bogie suspension rocker arms and shock absorbers.
  for(let i=0;i<4;i++){
   const x=-1.24+i*.67;
   beam(tracks,[x,.73,sign*.91],[x+.23,.52,sign*.95],.044,iron);
   beam(tracks,[x+.23,.52,sign*.95],[x+.45,.77,sign*.91],.044,iron);
   cylinder(tracks,.062,.062,.26,12,x+.2,.65,sign*1.01,side);
  }
  // Hull perimeter has real fasteners, not texture-only dots.
  for(let i=0;i<17;i++)sphere(tank,.016,-1.62+i*.19,1.57,sign*.76,rivet,6,5);
 }
 // Independent machine-gun ball socket offset on the turret face.
 sphere(turretPivot,.115,.64,.59,-.34,iron,14,9);
 beam(turretPivot,[.67,.59,-.34],[.91,.59,-.34],.044,steel);
 sphere(turretPivot,.068,.92,.59,-.34,dark,10,7);
 // Hinged side access hatch and recessed ventilation.
 for(const sign of [-1,1]){
  box(turretPivot,.33,.31,.035,-.23,.54,sign*.746,top);
  box(turretPivot,.22,.025,.045,-.20,.60,sign*.766,black);
  for(let i=0;i<6;i++)sphere(turretPivot,.017,-.37+i*.065,.72,sign*.767,rivet,6,5)
 }
 // Rear engine grill, reinforcing strips and visible bolts.
 for(let i=0;i<12;i++){
  const z=-.55+i*.1;
  box(tank,.024,.021,.078,-1.21,1.888,z,iron)
 }
 box(tank,.33,.09,.55,-1.58,1.91,0,olive);

 // Environment: wet concrete, wall ribs and real shadows.
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(34,34),mat(0x5b625b,.16,.91));
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 // Walls must NEVER obscure the tank during a complete 360° inspection.
 // Group the rear wall/ribs; hide it dynamically when the camera travels behind.
 const backWall=new THREE.Group();scene.add(backWall);
 const wall=box(backWall,17,7,.25,0,3,-9.5,mat(0x506660,.18,.92));wall.castShadow=false;
 for(let i=-7;i<=7;i++)box(backWall,.055,6,.22,i*1.1,3.0,-9.32,iron);
 // Side walls deliberately omitted in the free-orbit viewer.

 for(let z=-6;z<=3;z+=2.2){
  const line=box(scene,17,.012,.025,0,.012,z,mat(0x7d817c,.24,.89));
  line.castShadow=false
 }
 // Decorative workshop props respond to saved improvements.
 const upgrades=options.decor||{};
 const propMat=mat(0x72746c,.72,.63);
 if((upgrades.shelves||0)>0){
  for(let i=0;i<Math.min(3,upgrades.shelves);i++){
   const x=-4+i*.86;
   for(let h of [1.1,1.8,2.5])box(scene,.75,.07,.45,x,h,-4.9,propMat);
   for(let z of [-5.12,-4.68])box(scene,.05,2,.05,x-.3,1.65,z,iron)
  }
 }
 if((upgrades.gears||0)>0){
  for(let i=0;i<Math.min(3,upgrades.gears);i++){
   const cog=new THREE.Mesh(new THREE.TorusGeometry(.24+i*.04,.07,8,12),steel);
   cog.position.set(3.2+i*.55,1.45+i*.5,-5.7);scene.add(cog);
  }
 }
 if((upgrades.tools||0)>0){
  box(scene,1.5,.12,.8,3.9,.95,-3.3,propMat);
  for(let x of [3.25,4.52])for(let z of [-3.6,-3.0])box(scene,.09,.95,.09,x,.48,z,iron);
 }
 scene.add(new THREE.HemisphereLight(0xe5f2eb,0x39463d,3.0));
 const main=new THREE.DirectionalLight(0xffedcd,4.4);
 main.position.set(3,11,7);main.castShadow=true;
 main.shadow.mapSize.set(1024,1024);main.shadow.camera.left=-8;
 main.shadow.camera.right=8;main.shadow.camera.top=8;main.shadow.camera.bottom=-8;
 main.shadow.normalBias=.025;scene.add(main);
 const fill=new THREE.DirectionalLight(0x8cadbd,1.1);fill.position.set(-6,4,-3);scene.add(fill);
 let disposed=false,frame=0,lastPinch=0;
 function updateCamera(){
  el=Math.max(.10,Math.min(1.36,el));
  dist=Math.max(5.5,Math.min(16,dist));
  camera.position.set(target.x+dist*Math.cos(el)*Math.cos(az),
   target.y+dist*Math.sin(el),target.z+dist*Math.cos(el)*Math.sin(az));
  camera.lookAt(target);
  // When the viewer orbits behind the tank, never render the wall in front of it.
  backWall.visible=camera.position.z>0;
 }
 updateCamera();
 const canvas=renderer.domElement;
 const pointers=new Map();
 function down(e){e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId)}catch{}}
 function move(e){if(!pointers.has(e.pointerId))return;e.preventDefault();
  const prev=pointers.get(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){az-=(e.clientX-prev.x)*.0085;el+=(e.clientY-prev.y)*.0065}
  if(pointers.size===2){
   const pts=[...pointers.values()];const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
   if(lastPinch>0)dist*=lastPinch/Math.max(1,d);lastPinch=d
  }
  updateCamera()
 }
 function up(e){pointers.delete(e.pointerId);if(pointers.size<2)lastPinch=0}
 function wheelEvent(e){e.preventDefault();dist*=Math.exp(e.deltaY*.0011);updateCamera()}
 canvas.addEventListener('pointerdown',down);
 canvas.addEventListener('pointermove',move);
 canvas.addEventListener('pointerup',up);
 canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',wheelEvent,{passive:false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 const resize=()=>{if(disposed||!host.isConnected)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let t=0;
 function tick(){
  if(disposed||!host.isConnected)return;
  frame=requestAnimationFrame(tick);
  t+=.012;
  // slow light sweep only; player controls camera and turret remains stationary.
  if((upgrades.lamps||0)>0)main.intensity=3.55+.18*Math.sin(t*.8);
  renderer.render(scene,camera)
 }
 tick();
 return {dispose(){
  if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();
  canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);
  canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);
  canvas.removeEventListener('wheel',wheelEvent);
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){
   for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();
  }});
  renderer.dispose();renderer.domElement.remove()
 }}
}
