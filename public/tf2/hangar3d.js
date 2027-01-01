/* TankFarm 2.0 — original 3D maintenance hangar.
 * The player-provided GLB is the only tank rendered. No placeholder vehicles.
 * All architecture, fixtures and material maps are generated locally.
 */
export async function mountHangar3D(host,options={}){
 const THREE=await import('/tf2/three.module.js');
 if(!host?.isConnected)throw Error('3D container removed');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const mobile=matchMedia('(pointer:coarse)').matches;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.4:1.75));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.15;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.domElement.className='tf2Hangar3DCanvas';
 renderer.domElement.setAttribute('aria-label','Трёхмерный ангар. Вращение мышью или пальцем, масштаб колесом или двумя пальцами.');
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0x171d1e);
 scene.fog=new THREE.Fog(0x252a29,22,44);
 const camera=new THREE.PerspectiveCamera(42,1,.08,85);
 const target=new THREE.Vector3(0,1.35,0);
 let az=.91,el=.32,dist=9.0,disposed=false,frame=0,lastPinch=0,dirty=true;
 const status=options.onModelStatus||(()=>{});
 const upgrades=options.decor||{};
 const level=id=>Math.max(0,Math.min(3,Math.floor(Number(upgrades[id])||0)));
 const lampLevel=level('lamps'),toolLevel=level('tools');
 const resources=new Set();
 const track=r=>(resources.add(r),r);
 const material=(color,metalness=0,roughness=.8,extra={})=>track(new THREE.MeshStandardMaterial({color,metalness,roughness,...extra}));
 let seed=81491;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function canvasMap(w,h,paint,repeat=[1,1],color=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');paint(ctx,w,h);
  const tex=track(new THREE.CanvasTexture(c));
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(...repeat);
  tex.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
 }
 function grain(ctx,w,h,base,amount){
  const img=ctx.createImageData(w,h);
  for(let i=0;i<img.data.length;i+=4){
   const n=(rand()-.5)*amount;
   img.data[i]=base[0]+n;img.data[i+1]=base[1]+n;img.data[i+2]=base[2]+n;img.data[i+3]=255
  }
  ctx.putImageData(img,0,0)
 }
 function stains(ctx,w,h,num,colors){
  for(let i=0;i<num;i++){
   const x=rand()*w,y=rand()*h,r=12+rand()*120;
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colors[i%colors.length]);g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
 }
 const concrete=canvasMap(1024,1024,(ctx,w,h)=>{
  grain(ctx,w,h,[116,117,108],42);stains(ctx,w,h,200,['rgba(50,45,33,.26)','rgba(197,190,168,.21)','rgba(28,30,27,.16)']);
  // expansion joints, chipped edges and hairline cracks
  for(let i=0;i<2;i++){let p=i*512;ctx.fillStyle='#41433e';ctx.fillRect(p,0,4,h);ctx.fillRect(0,p,w,4);ctx.fillStyle='#a5a49a';ctx.fillRect(p+5,0,2,h);ctx.fillRect(0,p+5,w,2)}
  for(let i=0;i<26;i++){let x=rand()*w,y=rand()*h;ctx.strokeStyle='rgba(40,42,38,.22)';ctx.lineWidth=1+rand()*1.7;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<8;k++){x+=(rand()-.3)*26;y+=(rand()-.5)*32;ctx.lineTo(x,y)}ctx.stroke()}
 },[3,3]);
 const concreteBump=canvasMap(512,512,(ctx,w,h)=>{grain(ctx,w,h,[135,135,135],70);stains(ctx,w,h,80,['rgba(50,50,50,.2)','rgba(200,200,200,.22)']);},[6,6],false);
 const wallMap=canvasMap(512,512,(ctx,w,h)=>{
  grain(ctx,w,h,[129,133,126],24);stains(ctx,w,h,65,['rgba(47,45,37,.28)','rgba(185,181,160,.13)']);
  for(let i=0;i<22;i++){let x=rand()*w;let grad=ctx.createLinearGradient(x,0,x+7,0);grad.addColorStop(0,'#0000');grad.addColorStop(.5,'#5d503e66');grad.addColorStop(1,'#0000');ctx.fillStyle=grad;ctx.fillRect(x,0,7,h*(.35+rand()*.65))}
 },[1,1]);
 const steelMap=canvasMap(512,512,(ctx,w,h)=>{
  grain(ctx,w,h,[94,104,101],26);stains(ctx,w,h,36,['rgba(77,42,23,.32)','rgba(160,166,156,.22)']);
  for(let i=0;i<75;i++){ctx.strokeStyle='rgba(210,218,207,.14)';let x=rand()*w,y=rand()*h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rand()*34,y+rand()*4);ctx.stroke()}
 });
 const woodMap=canvasMap(512,256,(ctx,w,h)=>{
  grain(ctx,w,h,[133,99,65],32);for(let i=0;i<160;i++){ctx.strokeStyle=i%2?'#3e2a2355':'#e2bc8455';ctx.beginPath();let y=rand()*h;ctx.moveTo(0,y);ctx.bezierCurveTo(w*.25,y+rand()*9,w*.75,y-rand()*12,w,y+4);ctx.stroke()}
  for(let y=0;y<h;y+=64){ctx.fillStyle='#352a21';ctx.fillRect(0,y,w,3);ctx.fillStyle='#a98053';ctx.fillRect(0,y+3,w,2)}
 });
 const floorMat=material(0xffffff,.07,.87,{map:concrete,bumpMap:concreteBump,bumpScale:.055});
 const plaster=material(0xffffff,.02,.94,{map:wallMap,bumpMap:concreteBump,bumpScale:.024});
 const paintedSteel=material(0xffffff,.57,.65,{map:steelMap,bumpMap:concreteBump,bumpScale:.014});
 const frameMat=material(0x4d5657,.65,.66,{map:steelMap});
 const rusty=material(0x75543b,.58,.77,{map:steelMap});
 const galvanized=material(0x8e9da1,.69,.49);
 const dark=material(0x252c2d,.4,.79),black=material(0x111617,.08,.92);
 const trim=material(0x708477,.34,.72,{map:wallMap});
 const enamel=material(0x46635c,.55,.49), red=material(0x974737,.42,.55);
 const yellow=material(0xc5a24a,.26,.7), ivory=material(0xc6c8b7,.25,.64);
 const wood=material(0xffffff,.02,.91,{map:woodMap,bumpMap:woodMap,bumpScale:.025});
 const emissive=material(0xffebce,.05,.35,{emissive:0xffe6bc,emissiveIntensity:2});
 const coolLight=material(0xdcecf2,.05,.35,{emissive:0xc0e6ff,emissiveIntensity:2});
 const neutralLight=material(0xf8f5e8,.05,.35,{emissive:0xfff3d9,emissiveIntensity:2});
 const screen=material(0x244b4b,.18,.4,{emissive:0x227e73,emissiveIntensity:.75});
 const screenLines=material(0x9fe5c6,.1,.5,{emissive:0x4ca584,emissiveIntensity:.9});
 const rubber=material(0x222522,.02,.92);
 const glass=material(0x9caeb1,.22,.33,{emissive:0x788e96,emissiveIntensity:.32});
 const geometryCache=new Map();
 function geometry(key,make){if(!geometryCache.has(key))geometryCache.set(key,track(make()));return geometryCache.get(key)}
 const unitBox=geometry('box',()=>new THREE.BoxGeometry(1,1,1));
 // Repeat architectural fasteners, wall ribs and shelves with instanced meshes.
 const batches=new Map(), dummy=new THREE.Object3D();
 function instance(parent,geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,shadow=true){
  const key=parent.uuid+'|'+geo.uuid+'|'+mat.uuid+'|'+shadow;
  if(!batches.has(key))batches.set(key,{parent,geo,mat,shadow,matrices:[]});
  dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
  batches.get(key).matrices.push(dummy.matrix.clone())
 }
 function box(p,w,h,d,x,y,z,m,rx=0,ry=0,rz=0,shadow=true){instance(p,unitBox,m,x,y,z,w,h,d,rx,ry,rz,shadow)}
 function cyl(p,r,h,x,y,z,m,rx=0,ry=0,rz=0,segments=16){
  const geo=geometry('cyl'+segments,()=>new THREE.CylinderGeometry(1,1,1,segments));
  instance(p,geo,m,x,y,z,r,h,r,rx,ry,rz)
 }
 function beam(p,a,b,r,m,segments=8){
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),dir=vb.clone().sub(va);
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);
  const c=va.add(vb).multiplyScalar(.5);cyl(p,r,dir.length(),c.x,c.y,c.z,m,e.x,e.y,e.z,segments)
 }
 function panel(p,w,h,x,y,z,tex){
  const mesh=new THREE.Mesh(track(new THREE.PlaneGeometry(w,h)),material(0xffffff,.04,.81,{map:tex,side:THREE.DoubleSide}));
  mesh.position.set(x,y,z);mesh.receiveShadow=true;p.add(mesh);return mesh
 }
 function sign(title,detail,bg='#343d3a',fg='#e8dfbc'){
  return canvasMap(512,256,(ctx,w,h)=>{
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.strokeStyle='#c1b99a';ctx.lineWidth=5;ctx.strokeRect(12,12,w-24,h-24);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.font='bold 61px Arial';ctx.fillText(title,w/2,104,w-52);ctx.font='bold 24px Arial';ctx.fillText(detail,w/2,179,w-48)
  })
 }
 // A lightly weathered concrete slab and painted workshop lane.
 const floor=new THREE.Mesh(track(new THREE.PlaneGeometry(34,34)),floorMat);
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const lane=canvasMap(1024,512,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#c6aa59';
  ctx.fillRect(20,25,w-40,9);ctx.fillRect(20,h-34,w-40,9);
  for(let i=0;i<8;i++){const x=20+i*124;ctx.fillRect(x,25,11,45);ctx.fillRect(x,h-70,11,45)}
  ctx.strokeStyle='#c6aa59';ctx.lineWidth=9;ctx.strokeRect(22,25,w-44,h-50);
  // chips interrupt the paint, not the concrete
  ctx.globalCompositeOperation='destination-out';for(let i=0;i<900;i++)ctx.fillRect(rand()*w,rand()*h,2+rand()*10,1+rand()*4)
 });
 const marking=new THREE.Mesh(track(new THREE.PlaneGeometry(6.7,3.8)),track(new THREE.MeshStandardMaterial({map:lane,transparent:true,opacity:.84,roughness:.89,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));
 marking.rotation.x=-Math.PI/2;marking.position.y=.006;marking.receiveShadow=true;scene.add(marking);
 const oilMap=canvasMap(512,512,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);for(let i=0;i<27;i++){const x=w*.5+(rand()-.5)*260,y=h*.5+(rand()-.5)*190,r=12+rand()*60;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#29271f45');g.addColorStop(.7,'#34322822');g.addColorStop(1,'#15150e00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
 });
 for(const [x,z,r] of [[0,0,2.4],[-5,4,1.6],[5,-4,1.8],[-4,-4,1.6]]){
  const mesh=new THREE.Mesh(track(new THREE.PlaneGeometry(r*2,r*2)),track(new THREE.MeshStandardMaterial({map:oilMap,transparent:true,depthWrite:false,roughness:.98})));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.004,z);scene.add(mesh)
 }
 // Four structural walls; the wall on the camera side disappears only when needed.
 const walls=[];
 const W=7.6,H=6.5;
 const caution=canvasMap(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#c6a346';ctx.fillRect(0,0,w,h);ctx.fillStyle='#302f29';for(let i=-128;i<384;i+=64){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+30,0);ctx.lineTo(i+158,h);ctx.lineTo(i+128,h);ctx.fill()}
 });
 const safety=material(0xffffff,.17,.72,{map:caution});
 for(let side=0;side<4;side++){
  const p=new THREE.Group();p.rotation.y=side*Math.PI/2;scene.add(p);walls.push(p);
  // Slate plinth and concrete panels with metal expansion joints.
  box(p,15.2,.26,.33,0,.13,-W,frameMat);
  box(p,15.2,1.52,.23,0,1.02,-W,trim);
  box(p,15.2,4.75,.22,0,4.16,-W,plaster);
  box(p,15.2,.10,.27,0,1.78,-W+.03,galvanized);
  for(let j=-3;j<=3;j++){
   const x=j*2.35;
   box(p,.21,6.35,.39,x,3.18,-W+.19,frameMat);
   box(p,.38,.14,.56,x,.11,-W+.3,rusty);
   box(p,.36,.15,.46,x,1.84,-W+.24,frameMat);
   for(const y of [.22,1.92,5.78])for(const dx of [-.115,.115])cyl(p,.028,.05,x+dx,y,-W+.44,galvanized,Math.PI/2,0,0,6);
  }
  for(const yy of [2.83,5.95])box(p,15.08,.12,.17,0,yy,-W+.17,frameMat);
  // Upper rows of frosted industrial windows; each pane has its own steel surround.
  if(side!==0)for(let k=-2;k<=2;k++){
   let x=k*2.35;
   box(p,1.92,1.35,.16,x,4.65,-W+.18,dark);
   for(let c=0;c<3;c++)for(let r=0;r<2;r++)box(p,.55,.56,.035,x+(c-1)*.605,4.65+(r-.5)*.605,-W+.28,glass,0,0,0,false);
   box(p,1.98,.11,.24,x,3.94,-W+.24,galvanized)
  }
  // Service conduit, pipe elbows, cable trays, switch boxes.
  beam(p,[-7.2,2.24,-W+.35],[7.2,2.24,-W+.35],.047,galvanized);
  for(let i=-3;i<=3;i++)box(p,.08,.22,.09,i*2.35,2.25,-W+.29,dark);
  beam(p,[5.95,2.24,-W+.35],[5.95,.76,-W+.35],.047,galvanized);
  box(p,.52,.65,.22,5.95,1.05,-W+.42,enamel);
  box(p,.40,.48,.025,5.95,1.05,-W+.55,paintedSteel);
  box(p,.1,.045,.045,6.09,1,-W+.58,black);
  box(p,.18,.20,.02,5.95,1.19,-W+.575,yellow);
 }
 // Main wall: functioning-looking sectional gate behind the maintenance bay.
 const rear=walls[0];
 box(rear,5.3,4.62,.36,0,2.35,-W+.38,dark);
 box(rear,4.8,4.22,.13,0,2.18,-W+.59,paintedSteel);
 for(let i=0;i<18;i++){
  const y=.18+i*.23;box(rear,4.72,.035,.075,0,y,-W+.69,galvanized);
  if(i%4===0)box(rear,4.72,.021,.085,0,y+.045,-W+.7,dark)
 }
 for(const x of [-2.49,2.49]){
  box(rear,.16,4.62,.29,x,2.34,-W+.66,galvanized);
  box(rear,.25,1.07,.31,x,.57,-W+.67,safety)
 }
 cyl(rear,.18,4.85,0,4.56,-W+.65,frameMat,0,0,Math.PI/2);
 panel(rear,2.67,.88,0,5.26,-W+.39,sign('TANKFARM','РЕМОНТНЫЙ БОКС 01'));
 for(const x of [-3.76,3.76]){
  box(rear,1.23,1.01,.16,x,4.50,-W+.22,dark);
  for(let i=0;i<4;i++)box(rear,1.12,.10,.07,x,4.19+i*.20,-W+.32,galvanized,-.3)
 }
 // Ceiling: real steel trusses, purlins, ducts and hanging industrial lights.
 const roof=new THREE.Group();scene.add(roof);
 box(roof,15.25,.18,15.25,0,H+.05,0,paintedSteel,0,0,0,false);
 for(let z=-6;z<=6;z+=3){
  box(roof,15.1,.19,.28,0,5.94,z,frameMat);
  box(roof,15.1,.10,.35,0,6.10,z,galvanized);
  for(let x=-7;x<7;x+=1.75){
   beam(roof,[x,5.96,z],[x+.875,6.43,z],.05,rusty);
   beam(roof,[x+.875,6.43,z],[x+1.75,5.96,z],.05,rusty)
  }
 }
 for(let x=-6;x<=6;x+=3)box(roof,.14,.16,15.15,x,6.34,0,frameMat);
 const ducts=new THREE.Group();roof.add(ducts);
 beam(ducts,[-6.3,5.51,-6.45],[6.3,5.51,-6.45],.31,galvanized,20);
 for(let x=-6;x<=6;x+=1.4)cyl(ducts,.33,.06,x,5.51,-6.45,rusty,0,0,Math.PI/2,20);
 // Each lighting upgrade has distinct physical fixtures and a matching light rig.
 const lampPoints=[],spotPoints=[];
 function strip(p,x,y,z,w,d,m,rot=0){
  box(p,w,.12,d,x,y,z,dark,0,rot);
  box(p,w-.12,.026,d-.09,x,y-.075,z,m,0,rot,0,false);
 }
 for(const z of [-4.6,0,4.6])for(const x of [-3.4,3.4]){
  if(lampLevel===0){
   beam(roof,[x,6.03,z],[x,5.48,z],.025,dark);
   const shade=geometry('pendantShade',()=>new THREE.CylinderGeometry(.13,.41,.30,24));
   instance(roof,shade,frameMat,x,5.36,z,1,1,1);
   cyl(roof,.36,.025,x,5.19,z,emissive,0,0,0,24);
   lampPoints.push([x,4.96,z,0xffd69a,27]);
  }else if(lampLevel===1){
   beam(roof,[x,6.03,z],[x,5.52,z],.025,dark);
   box(roof,2.1,.13,.52,x,5.45,z,galvanized);
   for(const dz of [-.14,.14])cyl(roof,.043,1.92,x,5.35,z+dz,neutralLight,0,0,Math.PI/2,12);
   for(const dx of [-.85,.85])box(roof,.09,.13,.52,x+dx,5.37,z,frameMat);
   lampPoints.push([x,5.10,z,0xfff3d9,25]);
  }else if(lampLevel===2){
   box(roof,2.05,.10,.15,x,5.75,z,frameMat);
   for(const dx of [-.48,.48]){
    const px=x+dx,tilt=x>0?-.47:.47;
    box(roof,.12,.19,.12,px,5.62,z,galvanized);
    cyl(roof,.16,.36,px,5.39,z,dark,0,0,tilt,20);
    const lensX=px+.19*Math.sin(tilt),lensY=5.39-.19*Math.cos(tilt);
    cyl(roof,.125,.026,lensX,lensY,z,neutralLight,0,0,tilt,20);
    spotPoints.push([lensX,lensY,z,x>0?1.1:-1.1,.55,z*.5,0xfff0d7,30,.56]);
   }
  }else{
   // Flush LED banks are wider, cooler, and split into luminous panels.
   box(roof,2.46,.15,.86,x,5.68,z,galvanized);
   for(const dz of [-.27,0,.27])strip(roof,x,5.55,z+dz,2.24,.19,coolLight);
   lampPoints.push([x,5.26,z,0xd1e9ff,23]);
  }
 }
 if(lampLevel===3){
  // Low guide lights frame the maintenance lane rather than raising ambient exposure.
  for(const z of [-2.26,2.26])for(const x of [-2.4,0,2.4]){
   box(scene,1.45,.025,.095,x,.018,z,frameMat,0,0,0,false);
   box(scene,1.21,.018,.042,x,.037,z,coolLight,0,0,0,false);
  }
  for(const wall of walls)for(const x of [-4.65,4.65]){
   box(wall,.12,1.5,.11,x,3.03,-W+.33,frameMat);
   box(wall,.055,1.37,.04,x,3.03,-W+.407,coolLight,0,0,0,false);
  }
 }
 // Overhead travelling crane and hoist.
 box(roof,.23,.31,14, -4.85,5.75,0,frameMat);
 box(roof,.23,.31,14, 4.85,5.75,0,frameMat);
 box(roof,10.2,.36,.46,0,5.52,-2.35,yellow);
 for(const x of [-4.7,4.7])box(roof,.7,.42,.7,x,5.56,-2.35,paintedSteel);
 box(roof,.52,.46,.58,-2.3,5.23,-2.35,dark);
 cyl(roof,.11,.52,-2.3,4.83,-2.35,galvanized);
 beam(roof,[-2.3,4.65,-2.35],[-2.3,4.08,-2.35],.025,dark);
 const hookGeo=geometry('hook',()=>new THREE.TorusGeometry(.14,.042,8,18,Math.PI*1.52));
 instance(roof,hookGeo,galvanized,-2.3,3.99,-2.35,1,1,1,0,0,-.8);
 // Props are real 3D meshes, placed outside the unobstructed central bay.
 function crate(p,x,y,z,w=.91,h=.68,d=.72){
  box(p,w,h,d,x,y+h/2,z,wood);
  for(const dx of [-w*.38,w*.38])for(const dz of [-d*.49,d*.49])box(p,.12,h+.035,.06,x+dx,y+h/2,z+dz,wood);
  for(const dz of [-d*.39,d*.39])box(p,w+.035,.09,.10,x,y+h-.035,z+dz,wood);
  for(const dx of [-w*.38,w*.38])for(const dz of [-d*.49,d*.49])for(const dy of [.09,h-.09])cyl(p,.019,.016,x+dx,y+dy,z+dz+(dz>0?.04:-.04),galvanized,Math.PI/2,0,0,6)
 }
 function barrel(p,x,z,m=red){
  cyl(p,.32,.88,x,.44,z,m,0,0,0,24);
  for(const yy of [.055,.23,.65,.83])cyl(p,.333,.045,x,yy,z,paintedSteel,0,0,0,24);
  cyl(p,.29,.035,x,.9,z,dark,0,0,0,24);
  cyl(p,.061,.023,x+.12,.927,z,galvanized,0,0,0,12)
 }
 function shelf(p,x,z){
  for(const dx of [-.72,.72])for(const dz of [-.31,.31]){
   box(p,.065,2.66,.065,x+dx,1.36,z+dz,frameMat);
   box(p,.12,.035,.13,x+dx,.02,z+dz,galvanized)
  }
  for(const y of [.22,.94,1.66,2.40]){
   box(p,1.50,.075,.68,x,y,z,paintedSteel);
   box(p,1.52,.075,.045,x,y+.05,z+.34,galvanized)
  }
  crate(p,x-.34,.98,z,.59,.48,.52);crate(p,x+.32,.26,z,.57,.54,.49);
  for(const dx of [-.45,-.08,.28])cyl(p,.13,.30,x+dx,1.85,z,enamel,0,0,0,16);
  box(p,.49,.28,.40,x+.33,2.58,z,red)
 }
 function drawer(p,x,y,z,w,h,m){
  box(p,w,h,.045,x,y,z,m);
  box(p,w*.37,.034,.055,x,y+.015,z+.047,galvanized);
 }
 function vise(p,x,y,z){
  box(p,.28,.09,.29,x,y+.045,z,galvanized);
  box(p,.28,.17,.10,x,y+.17,z+.085,dark);
  box(p,.28,.17,.10,x,y+.17,z-.085,dark);
  beam(p,[x-.19,y+.105,z],[x+.19,y+.105,z],.028,galvanized);
  cyl(p,.031,.20,x+.19,y+.10,z,galvanized,Math.PI/2,0,0,10);
 }
 function wrench(p,x,y,z,vertical=false){
  if(vertical){
   beam(p,[x,y-.15,z],[x,y+.11,z],.017,galvanized);
   instance(p,geometry('wrenchRing',()=>new THREE.TorusGeometry(.045,.013,6,12)),galvanized,x,y-.16,z,1,1,1);
   for(const dx of [-.036,.036])box(p,.024,.073,.028,x+dx,y+.13,z,galvanized,0,0,dx>0?-.25:.25);
  }else{
   beam(p,[x-.13,y,z-.06],[x+.12,y,z+.08],.018,galvanized);
   instance(p,geometry('wrenchRing',()=>new THREE.TorusGeometry(.045,.013,6,12)),galvanized,x+.12,y,z+.08,1,1,1,Math.PI/2);
  }
 }
 function workbench(p,x,z,tier=0){
  if(tier===0){
   // Timber repair table, hand tools and a worn lower shelf.
   box(p,2.03,.12,.76,x,1.06,z,wood);
   for(const dx of [-.88,.88])for(const dz of [-.29,.29])box(p,.115,.99,.105,x+dx,.5,z+dz,wood);
   box(p,1.78,.07,.63,x,.23,z,wood);
   crate(p,x-.50,.27,z,.63,.46,.49);
   vise(p,x+.65,1.12,z);
   for(let i=0;i<3;i++)wrench(p,x-.42+i*.24,1.14,z-.08+i*.08);
   return;
  }
  if(tier===1){
   // Enamel cabinet bench: drawers, a bench grinder and steel vise.
   box(p,2.03,.10,.80,x,1.075,z,galvanized);
   for(const dx of [-.62,.62]){
    box(p,.73,.96,.67,x+dx,.52,z,enamel);
    for(let i=0;i<4;i++)drawer(p,x+dx,.18+i*.22,z+.35,.65,.182,paintedSteel);
    box(p,.75,.07,.70,x+dx,.04,z,black);
   }
   vise(p,x+.66,1.13,z+.06);
   box(p,.48,.07,.35,x-.61,1.16,z,frameMat);
   cyl(p,.115,.34,x-.61,1.32,z,enamel,0,0,Math.PI/2);
   for(const dx of [-.21,.21]){
    cyl(p,.17,.095,x-.61+dx,1.32,z,dark,0,0,Math.PI/2,20);
    cyl(p,.138,.10,x-.61+dx,1.32,z,galvanized,0,0,Math.PI/2,20);
   }
   wrench(p,x+.02,1.14,z);
   return;
  }
  if(tier===2){
   // Industrial service station: pegboard, tools, task light, open worktop.
   box(p,2.03,.10,.80,x,1.08,z,wood);
   for(const dx of [-.88,.88])for(const dz of [-.29,.29])box(p,.09,1,.09,x+dx,.5,z+dz,frameMat);
   box(p,.72,.83,.62,x-.54,.55,z,red);
   for(let i=0;i<4;i++)drawer(p,x-.54,.24+i*.19,z+.34,.64,.16,dark);
   box(p,.86,.06,.6,x+.48,.24,z,paintedSteel);
   crate(p,x+.48,.27,z,.56,.45,.50);
   box(p,1.98,.83,.08,x,1.60,z-.32,galvanized);
   for(let row=0;row<6;row++)for(let col=0;col<13;col++)cyl(p,.012,.01,x-.84+col*.14,1.24+row*.14,z-.271,black,Math.PI/2,0,0,6);
   for(let i=0;i<5;i++)wrench(p,x-.75+i*.22,1.59+(i%2)*.10,z-.245,true);
   for(const dx of [.44,.61,.78]){
    beam(p,[x+dx,1.38,z-.23],[x+dx,1.68,z-.23],.013,galvanized);
    cyl(p,.04,.14,x+dx,1.36,z-.23,dx===.61?yellow:red,0,0,0,12);
   }
   box(p,2.02,.08,.28,x,2.06,z-.19,frameMat);
   strip(p,x,2.00,z-.19,1.62,.18,neutralLight);
   vise(p,x+.68,1.13,z+.11);
   return;
  }
  // Diagnostic workcell: console, articulated inspection arm, lower machines.
  box(p,2.03,.13,.81,x,1.09,z,galvanized);
  box(p,1.97,.94,.71,x,.51,z,dark);
  for(const dx of [-.63,.65]){
   box(p,.63,.83,.055,x+dx,.52,z+.38,enamel);
   box(p,.27,.045,.045,x+dx,.82,z+.43,galvanized);
   for(let i=0;i<5;i++)box(p,.35,.025,.03,x+dx,.26+i*.065,z+.42,black);
  }
  for(let i=0;i<3;i++)drawer(p,x,.28+i*.23,z+.38,.50,.19,paintedSteel);
  box(p,.80,.08,.37,x-.53,1.20,z-.14,frameMat);
  box(p,.84,.57,.10,x-.53,1.58,z-.24,dark,0,0,0);
  box(p,.73,.46,.025,x-.53,1.58,z-.177,screen,0,0,0,false);
  for(let i=0;i<5;i++)box(p,.09+i*.075,.024,.009,x-.80+(i*.075)/2,1.43+i*.073,z-.16,screenLines,0,0,0,false);
  for(let i=0;i<5;i++)box(p,.082,.026,.07,x-.75+i*.10,1.18,z+.20,i===0?red:i===4?screenLines:ivory);
  cyl(p,.15,.10,x+.71,1.20,z-.21,frameMat);
  const pts=[[x+.71,1.25,z-.21],[x+.71,1.78,z-.21],[x+.34,1.96,z-.13],[x+.18,1.58,z+.04]];
  for(let i=1;i<pts.length;i++){
   beam(p,pts[i-1],pts[i],.065,i===2?yellow:galvanized);
   cyl(p,.09,.12,...pts[i],dark,Math.PI/2,0,0,12);
  }
  box(p,.28,.11,.21,x+.18,1.53,z+.04,frameMat);
  box(p,.19,.025,.15,x+.18,1.46,z+.04,coolLight,0,0,0,false);
  vise(p,x+.65,1.16,z+.13);
 }
 // Three tangible upgrades replace the decorative gears. All stand clear of the tank lane.
 function serviceCart(p,x,z){
  for(const dx of [-.38,.38])for(const dz of [-.26,.26]){
   cyl(p,.10,.065,x+dx,.105,z+dz,rubber,Math.PI/2,0,0,16);
   cyl(p,.045,.073,x+dx,.105,z+dz,galvanized,Math.PI/2,0,0,12);
  }
  box(p,.91,.72,.65,x,.57,z,red);
  box(p,.95,.08,.69,x,.97,z,black);
  for(let i=0;i<4;i++)drawer(p,x,.31+i*.165,z+.34,.80,.139,paintedSteel);
  beam(p,[x-.46,.91,z-.23],[x-.63,.91,z-.23],.035,galvanized);
  beam(p,[x-.63,.91,z-.23],[x-.63,.91,z+.23],.035,galvanized);
  beam(p,[x-.63,.91,z+.23],[x-.46,.91,z+.23],.035,galvanized);
  for(let i=0;i<3;i++)wrench(p,x-.2+i*.19,1.02,z-.12+i*.07);
 }
 function weldStation(p,x,z){
  box(p,1.17,.10,.67,x,.14,z,frameMat);
  for(const dx of [-.47,.47])cyl(p,.14,.075,x+dx,.12,z+.31,rubber,Math.PI/2,0,0,16);
  for(const [dx,h,m] of [[-.35,1.13,enamel],[0,.91,red]]){
   cyl(p,.145,h,x+dx,.21+h/2,z,m,0,0,0,20);
   cyl(p,.102,.11,x+dx,.21+h+.04,z,m,0,0,0,16);
   cyl(p,.052,.11,x+dx,.21+h+.14,z,galvanized,0,0,0,12);
   cyl(p,.057,.032,x+dx,.21+h+.15,z+.05,ivory,Math.PI/2,0,0,16);
   box(p,.29,.065,.30,x+dx,.73,z,frameMat);
  }
  box(p,.45,.47,.56,x+.41,.43,z,yellow);
  box(p,.35,.32,.035,x+.41,.45,z+.30,dark);
  for(const dx of [-.08,.08])cyl(p,.045,.03,x+.41+dx,.51,z+.33,galvanized,Math.PI/2,0,0,12);
  const hose=[[x+.41,.29,z+.32],[x+.62,.18,z+.46],[x+.62,.08,z+.13],[x+.28,.08,z-.22],[x,.60,z-.14],[x,1.18,z]];
  for(let i=1;i<hose.length;i++)beam(p,hose[i-1],hose[i],.026,rubber);
 }
 function engineStand(p,x,z){
  // Steel wheeled frame with a serviceable six-cylinder engine, plumbing and belts.
  for(const dx of [-.61,.61]){
   box(p,.11,.11,.78,x+dx,.14,z,yellow);
   for(const dz of [-.34,.34])cyl(p,.11,.08,x+dx,.11,z+dz,rubber,Math.PI/2,0,0,16);
   box(p,.10,.80,.13,x+dx,.58,z-.22,frameMat);
   beam(p,[x+dx,.20,z+.30],[x+dx,.91,z-.22],.048,galvanized);
  }
  box(p,1.30,.12,.12,x,.25,z-.22,frameMat);
  box(p,1.12,.41,.56,x,.84,z,paintedSteel);
  box(p,1.01,.22,.52,x,1.13,z,enamel);
  box(p,.98,.12,.48,x,1.29,z,galvanized);
  for(let i=0;i<6;i++){
   const px=x-.42+i*.168;
   box(p,.055,.22,.60,px,1.11,z,frameMat);
   box(p,.11,.045,.30,px,1.36,z,galvanized);
   beam(p,[px,1.21,z+.28],[px,.94,z+.42],.031,rusty);
   beam(p,[px,.94,z+.42],[px,.84,z+.39],.035,rusty);
  }
  beam(p,[x-.48,.84,z+.39],[x+.48,.84,z+.39],.058,rusty);
  cyl(p,.26,.13,x+.62,.88,z,dark,0,0,Math.PI/2,24);
  cyl(p,.16,.14,x+.69,.88,z,galvanized,0,0,Math.PI/2,20);
  cyl(p,.07,.15,x+.70,.88,z,frameMat,0,0,Math.PI/2,12);
  cyl(p,.10,.36,x-.29,.68,z+.34,red,0,0,0,16);
 }
 const props=new THREE.Group();scene.add(props);
 // Rear service aisle: equipment is visible even at upgrade level zero.
 shelf(rear,-5.7,-6.58);workbench(rear,4.78,-6.55,toolLevel);
 barrel(rear,6.75,-6.38,red);barrel(rear,6.73,-5.59,enamel);
 crate(rear,-3.84,0,-6.9);crate(rear,-3.84,.68,-6.9,.76,.53,.65);
 panel(rear,1.45,.75,4.7,2.1,-W+.47,sign('МАСТЕРСКАЯ','ИНСТРУМЕНТЫ','#353e3c'));
 // Left/right service walls: additional shelving, stacked supplies and tool cabinet.
 shelf(walls[1],-4.9,-6.52);
 for(let i=0;i<3;i++)crate(walls[1],3.7+i*.95,0,-6.55,.83,.68,.77);
 crate(walls[1],4.65,.68,-6.55,.72,.54,.66);
 const cabinet=walls[3];box(cabinet,1.30,1.9,.66,-4.8,.99,-6.75,enamel);
 for(const dx of [-.33,.33]){
  box(cabinet,.59,1.78,.06,-4.8+dx,1,-6.39,paintedSteel);
  box(cabinet,.055,.2,.04,-4.8+dx+.14,1.05,-6.34,galvanized);
  for(let i=0;i<5;i++)box(cabinet,.37,.025,.03,-4.8+dx,1.47+i*.055,-6.34,dark)
 }
 for(let i=0;i<2;i++)barrel(cabinet,4.8+i*.77,-6.64,i?enamel:red);
 // Improve props as before: saved upgrades now add detailed workshop modules.
 for(let i=0;i<level('shelves');i++)shelf(walls[2],-5+i*2.02,-6.5);
 // Additional benches are different generations, never cloned copies.
 for(let i=0;i<toolLevel;i++)workbench(walls[3],-1.6+i*2.25,-6.51,i);
 const equipmentLevel=level('gears'); // Retain original save key for compatibility.
 if(equipmentLevel>=1)serviceCart(walls[2],1.28,-6.55);
 if(equipmentLevel>=2)weldStation(walls[2],3.18,-6.56);
 if(equipmentLevel>=3)engineStand(walls[2],5.24,-6.46);
 // Keep an extra obstacle-free border around the central tank position.
 for(const x of [-5.8,5.8])for(const z of [-5.2,5.2]){
  box(props,.56,.045,.56,x,.025,z,frameMat);
  cyl(props,.085,.77,x,.40,z,yellow,0,0,0,12);
  for(let i=0;i<3;i++)cyl(props,.087,.08,x,.22+i*.21,z,black,0,0,0,12)
 }
 for(const {parent,geo,mat,shadow,matrices} of batches.values()){
  const m=new THREE.InstancedMesh(geo,mat,matrices.length);
  matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;
  m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();parent.add(m)
 }
 batches.clear();
 // Match the lighting to the fixture type with comparable exposure across tiers.
 const rig=[
  {sky:0xe6e1d4,ground:0x6a6251,ambient:1.75,key:0xffe6c6,keyPower:3.1,keyPos:[3.2,9.4,4.8],fill:0xa6cde2,fillPower:1.25},
  {sky:0xe3e6e5,ground:0x676863,ambient:1.65,key:0xfff3df,keyPower:3.0,keyPos:[.5,9.4,4.8],fill:0xc0d9eb,fillPower:1.35},
  {sky:0xd9e4ec,ground:0x62625b,ambient:1.46,key:0xffeacb,keyPower:3.0,keyPos:[-3.8,8.5,3.9],fill:0xb6d5eb,fillPower:1.20},
  {sky:0xd5e9f6,ground:0x676b66,ambient:1.72,key:0xf5f9ff,keyPower:2.9,keyPos:[2.2,9.4,-3.6],fill:0xb1cfe5,fillPower:1.30}
 ][lampLevel];
 scene.add(new THREE.HemisphereLight(rig.sky,rig.ground,rig.ambient));
 const key=new THREE.DirectionalLight(rig.key,rig.keyPower);
 key.position.set(...rig.keyPos);key.castShadow=true;
 const shadowSize=mobile?1024:2048;
 key.shadow.mapSize.set(shadowSize,shadowSize);
 Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25});
 key.shadow.normalBias=.025;key.shadow.bias=-.00015;key.shadow.radius=3;
 scene.add(key);
 const fill=new THREE.DirectionalLight(rig.fill,rig.fillPower);fill.position.set(-5,5,-4);scene.add(fill);
 for(const [x,y,z,color,power] of lampPoints){
  const light=new THREE.PointLight(color,power,12,2);
  light.position.set(x,y,z);scene.add(light);
 }
 // One spotlight per track bank on mobile (six maximum); visual paired heads remain.
 for(let i=0;i<spotPoints.length;i+=mobile?2:1){
  const [x,y,z,tx,ty,tz,color,power,angle]=spotPoints[i];
  const light=new THREE.SpotLight(color,power*(mobile?2:1),13,angle,.45,2);
  light.position.set(x,y,z);light.target.position.set(tx,ty,tz);scene.add(light,light.target);
 }
 if(lampLevel===3){
  for(const z of [-2.4,2.4]){
   const light=new THREE.PointLight(0xb7e6ff,2.8,3,2);
   light.position.set(0,.35,z);scene.add(light);
  }
 }
 let model=null,loadAbort=new AbortController();
 function freeModel(obj){
  const items=new Set();
  obj?.traverse(o=>{if(o.geometry)items.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){
   items.add(m);for(const v of Object.values(m))if(v?.isTexture)items.add(v)
  }});
  for(const r of items)r.dispose?.()
 }
 async function loadModel(){
  let candidate=null;
  try{
   const url=options.modelUrl||'/tf2/assets/MS-1.glb';
   if(!url.startsWith('/tf2/assets/')||!url.endsWith('.glb'))throw Error('Invalid model asset URL');
   const {GLTFLoader}=await import('/tf2/GLTFLoader.js');
   if(disposed)return;
   const response=await fetch(url,{cache:'no-cache',signal:loadAbort.signal});
   if(!response.ok)throw Error('Model not published on TankFarm ('+response.status+')');
   const data=await response.arrayBuffer();
   if(data.byteLength<12||new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('Not a valid binary glTF asset');
   if(disposed)return;
   const gltf=await new GLTFLoader().parseAsync(data,'');
   candidate=gltf.scene;if(disposed){freeModel(candidate);return}
   candidate.updateMatrixWorld(true);
   const originalBounds=new THREE.Box3().setFromObject(candidate);
   if(originalBounds.isEmpty())throw Error('Empty GLB mesh');
   const size=originalBounds.getSize(new THREE.Vector3());
   if(size.z>size.x*1.12)candidate.rotation.y=Math.PI/2;
   candidate.updateMatrixWorld(true);
   const oriented=new THREE.Box3().setFromObject(candidate).getSize(new THREE.Vector3());
   candidate.scale.multiplyScalar(4.55/Math.max(oriented.x,oriented.z,.01));
   candidate.updateMatrixWorld(true);
   const fitted=new THREE.Box3().setFromObject(candidate),center=fitted.getCenter(new THREE.Vector3());
   candidate.position.x-=center.x;candidate.position.y-=fitted.min.y;candidate.position.z-=center.z;
   candidate.updateMatrixWorld(true);
   candidate.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   if(options.birthdayCamo){const skin=await import('/tf2/birthday-camo.js?v=20270101-v1');if(disposed){freeModel(candidate);return}const texture=track(skin.birthdayPaintTexture(THREE,renderer));skin.applyBirthdayPaint(THREE,candidate,texture);}
   model=candidate;scene.add(model);renderer.shadowMap.needsUpdate=true;dirty=true;
   // Publish a ready label only once the real tank has reached the rendered frame.
   renderer.render(scene,camera);status('loaded')
  }catch(err){
   if(candidate&&candidate!==model)freeModel(candidate);
   if(disposed)return;
   console.warn('TankFarm GLB unavailable:',err);
   status('error',err)
  }
 }
 function updateCamera(){
  el=Math.max(.12,Math.min(1.20,el));dist=Math.max(4.5,Math.min(12.0,dist));
  // Keep the eye inside the actual usable room, even at corners or on narrow screens.
  // Widen the field of view on portrait screens instead of moving beyond the room.
  const aspect=Math.max(.2,camera.aspect);
  const dx=Math.cos(el)*Math.cos(az),dy=Math.sin(el),dz=Math.cos(el)*Math.sin(az);
  const limit=Math.min((W-.60)/Math.max(.001,Math.abs(dx)),(W-.60)/Math.max(.001,Math.abs(dz)),(H-.62-target.y)/Math.max(.001,dy));
  const d=Math.min(dist,limit);
  const zoomScale=dist/Math.max(.5,d),portraitScale=Math.max(1,.92/aspect);
  camera.fov=Math.min(88,Math.max(42,2*Math.atan(Math.tan(42*Math.PI/360)*zoomScale*portraitScale)*180/Math.PI));
  camera.updateProjectionMatrix();
  camera.position.set(target.x+d*dx,target.y+d*dy,target.z+d*dz);
  camera.lookAt(target);
  // A camera inside the room does not need cutaway walls; eliminate exposed exterior textures.
  walls.forEach(w=>w.visible=true);roof.visible=true;
  dirty=true
 }
 const canvas=renderer.domElement,pointers=new Map();
 const down=e=>{e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId)}catch{}};
 const move=e=>{
  if(!pointers.has(e.pointerId))return;e.preventDefault();
  const prev=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){az-=(e.clientX-prev.x)*.0085;el+=(e.clientY-prev.y)*.0065}
  if(pointers.size===2){const p=[...pointers.values()];const len=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(lastPinch>0)dist*=lastPinch/Math.max(1,len);lastPinch=len}
  updateCamera()
 };
 const up=e=>{pointers.delete(e.pointerId);if(pointers.size<2)lastPinch=0};
 const wheel=e=>{e.preventDefault();dist*=Math.exp(e.deltaY*.0011);updateCamera()};
 const menu=e=>e.preventDefault();
 for(const [name,fn] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['contextmenu',menu]])canvas.addEventListener(name,fn);
 canvas.addEventListener('wheel',wheel,{passive:false});
 const resize=()=>{if(disposed||!host.isConnected)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();updateCamera();renderer.shadowMap.needsUpdate=true};
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function tick(){
  if(disposed||!host.isConnected)return;
  frame=requestAnimationFrame(tick);
  if(dirty){renderer.render(scene,camera);dirty=false}
 }
 tick();loadModel();
 return {dispose(){
  if(disposed)return;disposed=true;loadAbort.abort();cancelAnimationFrame(frame);observer.disconnect();
  for(const [name,fn] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['contextmenu',menu],['wheel',wheel]])canvas.removeEventListener(name,fn);
  freeModel(model);
  for(const r of resources)r.dispose?.();
  key.shadow.map?.dispose();
  renderer.dispose();canvas.remove()
 }}
}
