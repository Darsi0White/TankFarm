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
 for(let z of [-4.6,0,4.6])for(let x of [-3.4,3.4]){
  beam(roof,[x,6.02,z],[x,5.37,z],.025,dark);
  box(roof,1.95,.13,.47,x,5.34,z,dark);
  box(roof,1.78,.025,.32,x,5.255,z,emissive,0,0,0,false);
  for(let dx of [-.60,0,.60])box(roof,.035,.06,.47,x+dx,5.27,z,galvanized);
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
 function workbench(p,x,z){
  box(p,2.03,.12,.76,x,1.06,z,wood);
  for(const dx of [-.88,.88])for(const dz of [-.29,.29])box(p,.09,.99,.09,x+dx,.5,z+dz,frameMat);
  box(p,1.78,.055,.60,x,.23,z,paintedSteel);
  // Toolbox with drawers, pull handles, vise, spanners and work light.
  box(p,.74,.40,.57,x-.55,1.32,z,red);
  for(let i=0;i<3;i++){box(p,.69,.09,.025,x-.55,1.20+i*.115,z+.3,frameMat);box(p,.27,.025,.05,x-.55,1.20+i*.115,z+.33,galvanized)}
  box(p,.30,.15,.29,x+.68,1.20,z,galvanized);
  box(p,.28,.18,.10,x+.68,1.36,z+.08,dark);box(p,.28,.18,.10,x+.68,1.36,z-.08,dark);
  beam(p,[x+.55,1.29,z],[x+.85,1.29,z],.034,galvanized);
  for(let i=0;i<4;i++){const px=x-.08+i*.13;beam(p,[px,1.135,z-.20],[px+.08,1.135,z+.16],.018,galvanized);cyl(p,.04,.023,px+.08,1.14,z+.16,dark,0,0,0,10)}
  beam(p,[x+.91,1.1,z-.26],[x+.91,1.83,z-.26],.03,frameMat);
  beam(p,[x+.91,1.83,z-.26],[x+.59,1.94,z-.23],.025,frameMat);
  box(p,.25,.10,.30,x+.51,1.91,z-.18,emissive,0,0,.17,false)
 }
 const props=new THREE.Group();scene.add(props);
 // Rear service aisle: equipment is visible even at upgrade level zero.
 shelf(rear,-5.7,-6.58);workbench(rear,4.78,-6.55);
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
 for(let i=0;i<Math.min(3,upgrades.shelves||0);i++)shelf(walls[2],-5+i*2.02,-6.5);
 for(let i=0;i<Math.min(3,upgrades.tools||0);i++)workbench(walls[3],-1.6+i*2.25,-6.51);
 const gearMat=material(0x777e7a,.76,.45);
 for(let i=0;i<Math.min(3,upgrades.gears||0);i++){
  const x=2.3+i*.72,z=-6.93, y=1.18;
  cyl(walls[2],.29,.12,x,y,z,gearMat,Math.PI/2,0,0,20);
  cyl(walls[2],.10,.14,x,y,z+.03,dark,Math.PI/2,0,0,16);
  for(let k=0;k<12;k++){let a=k*Math.PI/6;box(walls[2],.12,.12,.14,x+.29*Math.cos(a),y+.29*Math.sin(a),z,gearMat,0,0,a)}
 }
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
 // Directional key simulates diffuse skylights. Warm overhead fixtures and blue
 // bounce from the windows reveal shape, rivets and material without flat lighting.
 scene.add(new THREE.HemisphereLight(0xd5e4ed,0x6a6251,1.85));
 const key=new THREE.DirectionalLight(0xffead1,3.6);
 key.position.set(3.2,9.4,4.8);key.castShadow=true;
 const shadowSize=mobile?1024:2048;
 key.shadow.mapSize.set(shadowSize,shadowSize);
 Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25});
 key.shadow.normalBias=.025;key.shadow.bias=-.00015;key.shadow.radius=3;
 scene.add(key);
 const fill=new THREE.DirectionalLight(0xa6cde2,1.30);fill.position.set(-5,5,-4);scene.add(fill);
 const lampLevel=Math.min(3,upgrades.lamps||0);
 for(let i=0;i<2+lampLevel;i++){
  const light=new THREE.PointLight(0xffe0b0,28+lampLevel*6,12,2);
  light.position.set(i%2?-3.4:3.4,4.9,i<2?0:(i%2?-4.6:4.6));scene.add(light)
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
  el=Math.max(.12,Math.min(1.34,el));dist=Math.max(5.5,Math.min(16,dist));
  // Preserve the model in portrait/narrow layouts; user zoom still works.
  const aspectScale=Math.max(1,Math.min(2.2,.97/Math.max(camera.aspect,.3)));
  const d=dist*aspectScale;
  camera.position.set(target.x+d*Math.cos(el)*Math.cos(az),target.y+d*Math.sin(el),target.z+d*Math.cos(el)*Math.sin(az));
  camera.lookAt(target);
  // Hide only the near cutaway walls, so camera motion never intersects opaque architecture.
  let visibilityChanged=false;
  walls.forEach((wall,i)=>{
   const a=i*Math.PI/2,localZ=Math.sin(a)*camera.position.x+Math.cos(a)*camera.position.z;
   const visible=localZ>-3.6;
   if(wall.visible!==visible){wall.visible=visible;visibilityChanged=true}
  });
  const roofVisible=camera.position.y<5.4&&el<.49;
  if(roof.visible!==roofVisible){roof.visible=roofVisible;visibilityChanged=true}
  if(visibilityChanged)renderer.shadowMap.needsUpdate=true;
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
