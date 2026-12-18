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
 // GLB provided by the player is preferred to our approximate procedural MS-1.
 // Both desktop and mobile Three.js support this self-hosted loader.
 const modelStatus=options.onModelStatus||(()=>{});
 let realTank=null;
 const modelPromise=(async()=>{
  try{
   const {GLTFLoader}=await import('/tf2/GLTFLoader.js');
   const loader=new GLTFLoader();
   const modelUrl=options.modelUrl||'/tf2/assets/MS-1.glb';
   if(!modelUrl.startsWith('/tf2/assets/')||!modelUrl.endsWith('.glb'))throw Error('Invalid model asset URL');
   const res=await fetch(modelUrl,{cache:'force-cache'});
   if(!res.ok)throw Error('Model not published on TankFarm ('+res.status+')');
   const data=await res.arrayBuffer();
   if(!data||new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('Not a valid binary glTF asset');
   const gltf=await loader.parseAsync(data,'');
   const obj=gltf.scene;
   obj.updateMatrixWorld(true);
   const originalBounds=new THREE.Box3().setFromObject(obj);
   if(originalBounds.isEmpty())throw Error('Empty MS-1 GLB mesh');
   const originalSize=originalBounds.getSize(new THREE.Vector3());
   // The supplied MS-1 is longitudinal along Z, unlike the prototype's X axis.
   // Always rotate it to face the hangar's +X direction.
   if(originalSize.z>originalSize.x*1.12)obj.rotation.y=Math.PI/2;
   obj.updateMatrixWorld(true);
   const orientedBounds=new THREE.Box3().setFromObject(obj);
   const size=orientedBounds.getSize(new THREE.Vector3());
   const scale=4.55/Math.max(size.x,size.z,.01);
   obj.scale.multiplyScalar(scale);
   obj.updateMatrixWorld(true);
   const fitted=new THREE.Box3().setFromObject(obj);
   const center=fitted.getCenter(new THREE.Vector3());
   obj.position.x-=center.x;
   obj.position.y-=fitted.min.y;
   obj.position.z-=center.z;
   obj.updateMatrixWorld(true);
   obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=true}});
   realTank=obj;
   if(!disposed){scene.add(obj);tank.visible=false;modelStatus('loaded')}
  }catch(err){
   console.warn('TankFarm MS-1 GLB unavailable; using procedural model:',err);
   modelStatus('fallback',err)
  }
 })();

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
 // T-18 hull: low, narrow, strongly faceted superstructure, no boxy car silhouette.
 // Armor uses continuous 8-sided sectional geometry, with a sharply sloped front plate.
 const hullArmor=mat(0x6d7b6d,.45,.75);
 hullArmor.side=THREE.DoubleSide;
 const polyHull=(sections,material)=>{
  const n=sections[0].length,pts=sections.flat();
  const geo=new THREE.BufferGeometry(),indices=[];
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n,a=i*n+j,b=i*n+k,d=(i+1)*n+j,e=(i+1)*n+k;
   indices.push(a,b,d,b,e,d)
  }
  for(let j=1;j<n-1;j++){indices.push(0,j,j+1);indices.push((sections.length-1)*n,(sections.length-1)*n+j+1,(sections.length-1)*n+j)}
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;tank.add(mesh);return mesh
 };
 polyHull([
  [[-1.72,.92,-.62],[-1.72,.92,.62],[-1.38,.88,.72],[1.08,.88,.72],[1.65,1.08,.56],[1.65,1.08,-.56],[1.08,.88,-.72],[-1.38,.88,-.72]],
  [[-1.72,1.43,-.56],[-1.72,1.43,.56],[-1.38,1.48,.67],[1.01,1.48,.67],[1.53,1.54,.48],[1.53,1.54,-.48],[1.01,1.48,-.67],[-1.38,1.48,-.67]]
 ],side);
 polyHull([
  [[-1.71,1.43,-.56],[-1.71,1.43,.56],[-1.38,1.48,.67],[.91,1.48,.67],[1.52,1.54,.48],[1.52,1.54,-.48],[.91,1.48,-.67],[-1.38,1.48,-.67]],
  [[-1.48,1.97,-.46],[-1.48,1.97,.46],[-1.08,1.97,.54],[.59,1.97,.54],[1.14,1.93,.36],[1.14,1.93,-.36],[.59,1.97,-.54],[-1.08,1.97,-.54]]
 ],hullArmor);
 // Ribbed engine deck and a long tapered frontal glacis between track guards.
 box(tank,.92,.055,1.04,-1.23,1.985,0,top);
 for(let i=0;i<10;i++)box(tank,.035,.015,.87,-1.62+i*.086,2.017,0,dark);
 const driver=box(tank,.34,.13,.43,1.03,1.91,0,top);driver.rotation.z=-.22;
 const vision=box(tank,.23,.04,.27,1.17,1.99,0,black);vision.rotation.z=-.24;
 for(const sign of [-1,1]){
  // Horizontal riveted fenders follow the actual upper track contour.
  box(tank,3.54,.072,.22,-.20,1.59,sign*.91,top);
  box(tank,.58,.07,.29,1.28,1.56,sign*.89,side).rotation.z=-.30;
 }
 // Welded-on trench crossing tail is a BROAD armor trough, NOT exposed handlebars.
 const tailMat=mat(0x68776e,.46,.74);tailMat.side=THREE.DoubleSide;
 // long sloped lower plate, flared upward rear panels, closing crosspiece
 polyHull([
  [[-1.53,1.10,-.58],[-1.53,1.10,.58],[-1.71,1.10,.57],[-1.71,1.10,.48],[-1.71,1.10,-.48],[-1.71,1.10,-.57]],
  [[-2.67,1.48,-.43],[-2.67,1.48,.43],[-2.67,1.48,.42],[-2.67,1.48,.32],[-2.67,1.48,-.32],[-2.67,1.48,-.42]]
 ],tailMat);
 for(const sign of [-1,1]){
  const z=sign*.49;
  // Tail is a continuous sheet armor side with triangular rising end.
  polyHull([
   [[-1.68,1.13,z],[-2.77,1.55,sign*.37],[-2.82,1.94,sign*.37],[-2.60,2.05,sign*.38]],
   [[-1.68,1.17,z+sign*.055],[-2.77,1.57,sign*.43],[-2.82,1.94,sign*.43],[-2.60,2.07,sign*.44]]
  ],tailMat);
  beam(tank,[-1.67,1.22,z],[-2.77,1.55,sign*.4],.037,dark);
  beam(tank,[-2.77,1.55,sign*.4],[-2.82,1.94,sign*.4],.036,dark);
  for(let i=0;i<9;i++)sphere(tank,.022,-1.80-i*.108,1.24+i*.039,z-sign*i*.009,rivet,7,5);
 }
 box(tank,.14,.10,.80,-2.76,1.92,0,iron);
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
 const turretPivot=new THREE.Group();turretPivot.position.set(.13,2.05,0);tank.add(turretPivot);
 const turretPlate=mat(0x748275,.45,.73),facetMetal=mat(0x66756a,.44,.77);
 // HIGH faceted turret: upright flat armored plates and polygonal shoulders,
 // NOT a round cylinder with an oversized sphere hat.
 poly(turretPivot,.77,.13,8,-.03,.04,0,dark,.72).rotation.y=Math.PI/8;
 const armorTurret=poly(turretPivot,.75,1.16,7,-.02,.67,0,turretPlate,.64);
 armorTurret.rotation.y=Math.PI/7;
 const roof=poly(turretPivot,.65,.14,7,-.02,1.31,0,facetMetal,.53);
 roof.rotation.y=Math.PI/7;
 // Small low commander's hatch, significantly narrower than the armored turret.
 cylinder(turretPivot,.34,.37,.075,20,-.08,1.42,0,iron);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.35,24,10,0,Math.PI*2,0,Math.PI/2),top);
 cap.scale.y=.35;cap.position.set(-.08,1.45,0);
 cap.castShadow=true;turretPivot.add(cap);
 cylinder(turretPivot,.33,.33,.045,20,-.08,1.44,0,steel);
 for(let i=0;i<18;i++){
  const theta=i*Math.PI*2/18;
  sphere(turretPivot,.014,-.08+Math.cos(theta)*.33,1.435,Math.sin(theta)*.33,rivet,6,5)
 }
 // Rows of bolts sit on corners of individual flat armor facets.
 for(let i=0;i<7;i++){
  const angle=(i+.5)*Math.PI*2/7+Math.PI/7;
  for(let j=0;j<10;j++){
   let yy=.22+j*.106;
   const radius=.748-(yy-.2)*.095;
   sphere(turretPivot,.016,Math.cos(angle)*radius-.02,yy,Math.sin(angle)*radius,rivet,6,5)
  }
 }
 for(const sign of [-1,1]){
  box(turretPivot,.18,.38,.032,-.10,.76,sign*.715,dark);
  box(turretPivot,.10,.024,.048,-.10,.84,sign*.74,black)
 }
 // Rectangular gun collar on the forward turret plate with short 37-mm barrel.
 const mantlet=box(turretPivot,.24,.31,.39,.69,.79,0,iron);
 mantlet.rotation.z=.08;
 beam(turretPivot,[.78,.79,0],[1.44,.79,0],.088,steel,20);
 beam(turretPivot,[1.44,.79,0],[1.55,.79,0],.104,iron,20);
 beam(turretPivot,[1.56,.79,0],[1.58,.79,0],.051,black,20);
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
 sphere(turretPivot,.105,.65,.67,-.34,iron,14,9);
 beam(turretPivot,[.71,.67,-.34],[.97,.67,-.34],.042,steel);
 sphere(turretPivot,.059,.98,.67,-.34,dark,10,7);
 // Hinged side access hatch and recessed ventilation.
 for(const sign of [-1,1]){
  box(turretPivot,.29,.34,.035,-.23,.72,sign*.70,top);
  box(turretPivot,.18,.025,.045,-.20,.78,sign*.72,black);
  for(let i=0;i<6;i++)sphere(turretPivot,.017,-.37+i*.065,.90,sign*.73,rivet,6,5)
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
