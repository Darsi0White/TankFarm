/* True 3D exterior rendered into the existing isometric estate canvas.
 * Camera projection exactly matches tf2.js (31 horizontal / 16 vertical).
 * Original procedural architecture, local Three.js and the user's existing GLB.
 */
export async function createMapHangarSprite({onReady=()=>{},reducedMotion=false}={}){
 const THREE=await import('/tf2/three.module.js');
 const size=768,logicalSize=620,worldPixels=Math.SQRT2*31;
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setSize(size,size,false);renderer.setPixelRatio(1);
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const sprite=document.createElement('canvas');sprite.width=sprite.height=size;
 const spriteCtx=sprite.getContext('2d',{alpha:true});
 const scene=new THREE.Scene(),half=logicalSize/(2*worldPixels);
 const camera=new THREE.OrthographicCamera(-half,half,half,-half,.1,65);
 const root=new THREE.Group();scene.add(root);
 const resources=new Set(),track=v=>(resources.add(v),v);
 let seed=28191,disposed=false,model=null,abort=new AbortController();
 const upgradeGroups=[];let lastUpgrade=-1,upgradeRotor=null;
 let lastYaw=NaN,lastPitch=NaN,lastSize=0,lastWinter=null,lastRender=-Infinity,lastMotion=NaN,dirty=true;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(w,h,paint,repeat=[1,1],color=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');paint(g,w,h);
  const t=track(new THREE.CanvasTexture(c));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);
  t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t
 }
 function grain(g,w,h,base,range){
  const im=g.createImageData(w,h);
  for(let i=0;i<im.data.length;i+=4){const n=(rand()-.5)*range;im.data[i]=base[0]+n;im.data[i+1]=base[1]+n;im.data[i+2]=base[2]+n;im.data[i+3]=255}
  g.putImageData(im,0,0)
 }
 function stains(g,w,h,n,colors){
  for(let i=0;i<n;i++){const x=rand()*w,y=rand()*h,r=12+rand()*65;const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,colors[i%colors.length]);p.addColorStop(1,'#0000');g.fillStyle=p;g.fillRect(x-r,y-r,r*2,r*2)}
 }
 const concrete=tex(512,512,(g,w,h)=>{
  grain(g,w,h,[131,132,124],34);stains(g,w,h,90,['#615d4d55','#d2d0b93b','#3e423937']);
  for(let i=0;i<2;i++){const p=i*256;g.fillStyle='#56594f';g.fillRect(p,0,3,h);g.fillRect(0,p,w,3);g.fillStyle='#b1b2a1';g.fillRect(p+3,0,2,h);g.fillRect(0,p+3,w,2)}
  for(let i=0;i<22;i++){let x=rand()*w,y=rand()*h;g.strokeStyle='#353b3460';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);for(let n=0;n<5;n++){x+=(rand()-.2)*21;y+=(rand()-.5)*19;g.lineTo(x,y)}g.stroke()}
 },[2,2]);
 const wallMap=tex(512,256,(g,w,h)=>{
  grain(g,w,h,[144,148,135],23);stains(g,w,h,35,['#453b3250','#d3cbbb33']);
  // Streaks underneath panel joints and fittings.
  for(let i=0;i<40;i++){g.fillStyle=i%3?'#3e4b4240':'#a0a79560';g.fillRect(rand()*w,rand()*h*.3,.4+rand()*2,22+rand()*128)}
 });
 const steelMap=tex(512,256,(g,w,h)=>{
  grain(g,w,h,[111,126,118],28);stains(g,w,h,40,['#7b583a55','#bdc6b733','#343d3744']);
  for(let i=0;i<100;i++){g.strokeStyle=i%2?'#c2cac12e':'#333c362d';g.lineWidth=1;const x=rand()*w,y=rand()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+2+rand()*24,y+rand()*4);g.stroke()}
 });
 const woodMap=tex(256,128,(g,w,h)=>{
  grain(g,w,h,[135,102,69],31);
  for(let i=0;i<75;i++){let y=rand()*h;g.strokeStyle=i%2?'#4b382d66':'#e2cb9466';g.beginPath();g.moveTo(0,y);g.bezierCurveTo(60,y+rand()*6,180,y-rand()*6,w,y);g.stroke()}
  for(let y=0;y<h;y+=32){g.fillStyle='#554032';g.fillRect(0,y,w,2)}
 });
 const mat=(color,metalness=0,roughness=.8,extra={})=>track(new THREE.MeshStandardMaterial({color,metalness,roughness,...extra}));
 const floorMat=mat(0xffffff,.07,.87,{map:concrete,bumpMap:concrete,bumpScale:.012});
 const plaster=mat(0xffffff,.03,.91,{map:wallMap,bumpMap:wallMap,bumpScale:.011});
 const baseTrim=mat(0x727d6c,.17,.85,{map:wallMap});
 const steel=mat(0xffffff,.49,.63,{map:steelMap,bumpMap:steelMap,bumpScale:.008});
 const roofMat=mat(0x8c9b8e,.52,.57,{map:steelMap});
 const roofRib=mat(0x76877a,.54,.56);
 const frameMat=mat(0x46534d,.59,.63);
 const galvanized=mat(0xabb9b5,.64,.41);
 const dark=mat(0x28312e,.38,.86),black=mat(0x161a17,.04,.98);
 const brass=mat(0xc9a44d,.31,.59);
 const red=mat(0x944f39,.4,.57);
 const glass=mat(0x779598,.32,.28,{emissive:0x567c87,emissiveIntensity:.20});
 const frost=mat(0xe4f0e9,.02,.94);
 const wood=mat(0xffffff,.02,.92,{map:woodMap,bumpMap:woodMap,bumpScale:.012});
 const lamp=mat(0xffead1,.06,.37,{emissive:0xffe6b9,emissiveIntensity:1.55});
 const boxGeo=track(new THREE.BoxGeometry(1,1,1)),cylGeo=track(new THREE.CylinderGeometry(1,1,1,16)),boltGeo=track(new THREE.CylinderGeometry(1,1,1,6));
 // Group same-geometry-and-material meshes to keep this asset cheap when the map rotates.
 const batches=new Map(),tmp=new THREE.Object3D();
 function inst(parent,geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,shadow=true){
  const key=parent.uuid+'|'+geo.uuid+'|'+m.uuid+'|'+shadow;
  if(!batches.has(key))batches.set(key,{parent,geo,m,shadow,matrices:[]});
  tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
  batches.get(key).matrices.push(tmp.matrix.clone())
 }
 function box(w,h,d,x,y,z,m,rx=0,ry=0,rz=0,shadow=true,p=root){inst(p,boxGeo,m,x,y,z,w,h,d,rx,ry,rz,shadow)}
 function cyl(r,h,x,y,z,m,rx=0,ry=0,rz=0,small=false,p=root){inst(p,small?boltGeo:cylGeo,m,x,y,z,r,h,r,rx,ry,rz,true)}
 function pipe(a,b,r,m,p=root){
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),v=vb.clone().sub(va);
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);
  const mid=va.add(vb).multiplyScalar(.5);cyl(r,v.length(),mid.x,mid.y,mid.z,m,e.x,e.y,e.z,false,p)
 }
 function mesh(geo,m,x,y,z,rx=0,ry=0,rz=0){
  const o=new THREE.Mesh(track(geo),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;root.add(o);return o
 }
 // Lot stays entirely inside its 11-unit district, with a paved ramp toward the road.
 const L=3.10,W=2.58,E=2.28,R=3.16,ground=.13;
 box(7.92,.13,5.72,.47,.065,0,floorMat);
 box(6.32,.12,5.29,0,.19,0,baseTrim);
 // A shallow ramp at the open gate and realistic concrete joints.
 box(1.52,.12,2.58,3.70,.19,0,plaster);
 for(let i=0;i<4;i++)box(.026,.013,5.45,-2.62+i*1.83,.139,0,dark,0,0,0,false);
 for(const z of [-2.7,2.7])box(7.7,.035,.075,.46,.15,z,galvanized,0,0,0,false);
 const tireMark=tex(256,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);
  for(const yy of [35,87])for(let x=0;x<w;x+=7){g.fillStyle='rgba(36,38,33,'+(.10+rand()*.16)+')';g.fillRect(x,yy+rand()*5,4,15+rand()*4)}
 },[1,1]);
 const markings=mesh(new THREE.PlaneGeometry(2.42,1.51),mat(0xffffff,0,.88,{map:tireMark,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),3.18,.258,0,-Math.PI/2);
 markings.castShadow=false;
 // Concrete-and-metal service building. Walls, portal, and rear face match the
 // industrial interior; the entry faces positive estate X as before.
 const doorHalf=1.15,doorH=1.79;
 for(const z of [-W,W]){
  box(2*L,1.99,.16,0,1.20,z,plaster);
  box(2*L,.41,.19,0,.43,z,baseTrim);
  box(2*L,.06,.21,0,.66,z,galvanized);
  for(let i=0;i<7;i++){
   const x=-2.88+i*.96;
   box(.09,2.02,.12,x,1.22,z+(z>0?.11:-.11),frameMat);
   box(.17,.08,.23,x,.26,z+(z>0?.08:-.08),galvanized);
   for(const y of [.29,2.08])cyl(.019,.025,x,y,z+(z>0?.19:-.19),galvanized,Math.PI/2,0,0,true)
  }
  // Recessed industrial windows with individual mullions and sill lips.
  for(let i=0;i<5;i++){
   const x=-2.36+i*1.18,front=z+(z>0?.098:-.098),face=z+(z>0?.129:-.129);
   box(.87,.64,.065,x,1.57,front,frameMat);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++)box(.244,.267,.032,x+(j-1)*.267,1.57+(k-.5)*.291,face,glass,0,0,0,false);
   box(.94,.055,.15,x,1.225,z+(z>0?.135:-.135),galvanized)
  }
  box(2*L,.13,.21,0,2.19,z,frameMat)
 }
 // Rear wall, service access and ventilation grilles.
 box(.18,2.02,2*W,-L,1.23,0,plaster);
 box(.22,.40,2*W,-L,.44,0,baseTrim);
 box(.055,1.43,.84,-L-.12,1.00,-1.23,frameMat);
 box(.047,1.30,.72,-L-.16,.98,-1.23,steel);
 box(.035,.045,.11,-L-.193,.96,-1.03,galvanized);
 for(const z of [-1.96,1.64]){
  box(.09,.56,.91,-L-.115,1.63,z,dark);
  for(let i=0;i<6;i++)box(.09,.052,.82,-L-.17,1.41+i*.083,z,galvanized,0,0,.15)
 }
 for(let z=-2.35;z<2.5;z+=.94)box(.13,2.12,.08,-L-.09,1.23,z,frameMat);
 // Front gate wing walls, lintel and corrugated roller shutter visibly raised.
 const wing=(W-doorHalf)/2;
 for(const sign of [-1,1]){
  const z=sign*(doorHalf+wing);
  box(.20,2.05,W-doorHalf,L,1.23,z,plaster);
  box(.25,.39,W-doorHalf,L,.43,z,baseTrim);
  box(.26,2.06,.14,L+.07,1.23,sign*doorHalf,frameMat);
  box(.29,.11,.21,L+.07,.27,sign*doorHalf,galvanized);
  // Warning-painted edge of the wide tank portal.
  box(.035,.62,.13,L+.225,.58,sign*doorHalf,brass);
  for(let i=0;i<4;i++)box(.039,.065,.13,L+.246,.38+i*.14,sign*doorHalf,black,.55)
  box(.055,.48,.69,L+.115,1.58,sign*1.83,dark);
  for(let k=0;k<2;k++)for(let j=0;j<2;j++)box(.027,.195,.30,L+.156,1.58+(k-.5)*.221,sign*1.83+(j-.5)*.323,glass,0,0,0,false)
 }
 box(.27,.48,2*doorHalf+.27,L+.025,2.00,0,frameMat);
 box(.10,.30,2*doorHalf-.10,L+.17,1.94,0,steel);
 for(let k=0;k<8;k++)box(.032,.025,2*doorHalf-.12,L+.231,1.81+k*.038,0,galvanized);
 cyl(.11,2*doorHalf,L+.10,2.095,0,steel,Math.PI/2);
 // Dark workshop interior recessed well behind the entry rather than a black decal.
 box(.075,1.79,2*doorHalf,-.52,1.15,0,dark);
 for(const z of [-doorHalf-.02,doorHalf+.02])box(3.55,1.78,.09,1.31,1.15,z,steel);
 box(3.72,.045,2.34,1.22,.263,0,floorMat,0,0,0,false);
 for(const z of [-1.02,1.02])box(2.98,.014,.025,1.58,.294,z,brass,0,0,0,false);
 box(.12,.05,.33,L+.34,1.88,0,lamp,0,0,0,false);
 // Gable walls are actual triangular meshes, not an overlay that changes with angle.
 function triangleWall(x){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([x,E,-W,x,E,W,x,R,0],3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));
  geo.computeVertexNormals();mesh(geo,mat(0xffffff,.42,.68,{map:steelMap,side:THREE.DoubleSide}),0,0,0)
 }
 triangleWall(-L);triangleWall(L);
 // Gabled corrugated steel roof with individual standing seams, ridge and gutters.
 const roofHalf=W+.18,overhang=L+.17,roofRise=R-E,roofLen=Math.hypot(roofHalf,roofRise);
 const pitch=Math.atan2(roofRise,roofHalf);
 const snow=new THREE.Group();root.add(snow);
 for(const sign of [-1,1]){
  const rx=sign*pitch;
  box(2*overhang,.085,roofLen,0,(R+E)/2,sign*roofHalf/2,roofMat,rx);
  for(let i=0;i<=36;i++){
   const x=-overhang+i*2*overhang/36;
   box(.024,.041,roofLen+.04,x,(R+E)/2+.052,sign*roofHalf/2,roofRib,rx)
  }
  for(const x of [-overhang,overhang]){
   box(.095,.093,roofLen+.12,x,(R+E)/2+.007,sign*roofHalf/2,galvanized,rx);
   for(let i=0;i<7;i++){
    const t=i/7,z=sign*roofHalf*t,y=R-roofRise*t+.08;
    cyl(.016,.017,x,y,z,frameMat,0,0,0,true)
   }
  }
  // Gutter and rainwater downpipes.
  box(2*overhang+.12,.105,.18,0,E-.025,sign*(roofHalf+.055),galvanized);
  for(const x of [-2.8,2.8]){
   const z=sign*(roofHalf+.04);
   pipe([x,E-.04,z],[x,1.91,z],.05,galvanized);
   pipe([x,1.91,z],[x,.38,z],.048,galvanized);
   pipe([x,.38,z],[x+.16,.28,z],.05,galvanized);
   for(let i=0;i<3;i++)box(.11,.035,.095,x,.68+i*.53,z,frameMat)
  }
  // Winter cover, hidden outside the existing seasonal event.
  box(2*overhang-.035,.035,roofLen-.04,0,(R+E)/2+.079,sign*roofHalf/2,frost,rx,0,0,false,snow);
  // Roof vents and translucent skylight windows remain visible on snow.
  for(const x of [-1.55,1.55]){
   const z=sign*.98,y=R-roofRise*(.98/roofHalf)+.106;
   box(.85,.085,.58,x,y,z,frameMat,rx);
   for(let i=0;i<3;i++)box(.23,.04,.46,x+(i-1)*.255,y+.046,z,glass,rx,0,0,false)
  }
 }
 box(2*overhang+.08,.11,.22,0,R+.055,0,galvanized);
 for(const x of [-1.0,1.04]){
  const z=-.43,y=R-roofRise*(.43/roofHalf)+.13;
  box(.43,.11,.43,x,y,z,steel);
  cyl(.14,.28,x,y+.13,z,galvanized);
  cyl(.21,.045,x,y+.29,z,frameMat)
 }
 snow.visible=false;
 // Front painted metal sign, physically located on the facade.
 const signMap=tex(512,128,(g,w,h)=>{
  g.fillStyle='#323f39';g.fillRect(0,0,w,h);
  g.strokeStyle='#c2b694';g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0e3c3';g.font='bold 54px Arial';g.fillText('TANKFARM',w/2,53);g.font='bold 20px Arial';g.fillText('РЕМОНТНЫЙ БОКС 01',w/2,98,w-40)
 });
 const plaque=mesh(new THREE.PlaneGeometry(1.50,.375),mat(0xffffff,.12,.76,{map:signMap,side:THREE.DoubleSide}),L+.12,2.53,0,0,Math.PI/2);
 plaque.castShadow=false;
 // External electrical panel, lights, safety posts, stacked crates and drums.
 box(.18,.56,.35,L+.1,.87,-2.12,steel);
 box(.065,.44,.28,L+.22,.86,-2.12,frameMat);
 box(.075,.08,.08,L+.27,1.00,-2.12,brass);
 pipe([L+.13,1.1,-2.12],[L+.13,1.66,-2.12],.027,galvanized);
 for(const z of [-1.46,1.46]){
  box(.31,.03,.31,3.57,.22,z,frameMat);
  cyl(.052,.51,3.57,.48,z,brass);
  for(let k=0;k<3;k++)cyl(.054,.055,3.57,.31+k*.14,z,black)
  box(.14,.13,.19,L+.17,1.83,z,lamp,0,0,0,false)
 }
 function crate(x,y,z,w=.63,h=.42,d=.58){
  box(w,h,d,x,y+h/2,z,wood);
  for(const dx of [-w*.36,w*.36])for(const dz of [-d*.49,d*.49])box(.065,h+.012,.05,x+dx,y+h/2,z+dz,wood);
  for(const dz of [-d*.36,d*.36])box(w+.016,.055,.075,x,y+h-.02,z+dz,wood)
 }
 crate(2.49,.22,2.01);crate(2.49,.64,2.01,.48,.33,.41);
 for(const z of [-2.11,-1.73]){
  cyl(.155,.46,3.26,.45,z,z < -2 ? red:steel);
  for(const y of [.24,.35,.55,.67])cyl(.163,.035,3.26,y,z,frameMat);
  cyl(.14,.022,3.26,.69,z,galvanized)
 }
 // Five persistent visual improvements to the repair yard.
 for(let l=1;l<=5;l++){const g=new THREE.Group();root.add(g);upgradeGroups.push(g);g.visible=false;
  const B=(w,h,d,x,y,z,m)=>box(w,h,d,x,y,z,m,0,0,0,true,g);
  const C=(r,h,x,y,z,m)=>cyl(r,h,x,y,z,m,0,0,0,false,g);
  if(l===1)for(let i=0;i<8;i++)B(.48,.04,.32,-1.85+i*.53,.20,2.57,galvanized);
  if(l===2)for(const x of [-2.72,2.72]){C(.045,.9,x,.66,2.63,dark);B(.25,.18,.18,x,1.18,2.63,lamp);B(.29,.06,.22,x,1.3,2.63,galvanized)}
  if(l===3)for(const x of [-2.05,-1.52]){B(.47,.52,.35,x,.45,2.30,dark);for(let j=0;j<3;j++)B(.38,.035,.035,x,.29+j*.15,2.49,galvanized)}
  if(l===4){for(const x of [-.88,.88])B(.08,1.08,.08,x,.78,2.5,galvanized);B(1.95,.10,.65,0,1.34,2.50,dark);for(let i=0;i<4;i++)B(.31,.04,.11,-.66+i*.44,1.28,2.78,lamp)}
  if(l===5){C(.10,.85,0,1.85,2.50,galvanized);upgradeRotor=new THREE.Group();upgradeRotor.position.set(0,2.3,2.50);g.add(upgradeRotor);box(.78,.08,.15,0,0,0,dark,0,0,0,true,upgradeRotor);for(const x of [-.29,.29])box(.13,.12,.18,x,.02,0,lamp,0,0,0,true,upgradeRotor)}
 }
 for(const {parent,geo,m,shadow,matrices} of batches.values()){
  const batch=new THREE.InstancedMesh(geo,m,matrices.length);matrices.forEach((v,i)=>batch.setMatrixAt(i,v));
  batch.instanceMatrix.needsUpdate=true;batch.castShadow=shadow;batch.receiveShadow=true;batch.computeBoundingSphere();parent.add(batch)
 }
 batches.clear();
 // Transparent soft contact shadow extends slightly beyond the foundation.
 const shadowMap=tex(256,256,(g,w,h)=>{
  g.clearRect(0,0,w,h);const p=g.createRadialGradient(w/2,h/2,w*.22,w/2,h/2,w*.50);p.addColorStop(0,'#1b281b62');p.addColorStop(.7,'#1b281b22');p.addColorStop(1,'#0000');g.fillStyle=p;g.fillRect(0,0,w,h)
 });
 const contact=new THREE.Mesh(track(new THREE.PlaneGeometry(10.3,8.0)),mat(0xffffff,0,1,{map:shadowMap,transparent:true,depthWrite:false}));
 contact.rotation.x=-Math.PI/2;contact.position.set(.32,-.008,0);scene.add(contact);
 // Bright outdoor studio lighting matched to the material palette in the interior.
 scene.add(new THREE.HemisphereLight(0xe7f2ff,0x928369,2.15));
 const sun=new THREE.DirectionalLight(0xffe8c1,3.65);
 sun.position.set(6,11,7);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:28});
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;sun.shadow.radius=3;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xb4d5eb,1.10);fill.position.set(-5,5,-4);scene.add(fill);
 function setTankPosition(progress){
  if(!model)return;
  model.position.x=1.90+progress*1.73;
  model.visible=true
 }
 function motion(now){
  if(reducedMotion)return .56;
  const phase=now%11500/11500,smooth=t=>t*t*(3-2*t);
  if(phase<.22)return 1-smooth(phase/.22);
  if(phase<.44)return 0;
  if(phase<.73)return smooth((phase-.44)/.29);
  return 1
 }
 function releaseModel(obj){
  const owned=new Set();
  obj?.traverse(o=>{if(o.geometry)owned.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){owned.add(m);for(const v of Object.values(m))if(v?.isTexture)owned.add(v)}});
  for(const v of owned)v.dispose?.()
 }
 async function loadTank(){
  let candidate=null;
  try{
   const {GLTFLoader}=await import('/tf2/GLTFLoader.js');
   if(disposed)return;
   const response=await fetch('/tf2/assets/MS-1.glb',{cache:'force-cache',signal:abort.signal});
   if(!response.ok)throw Error('MS-1 asset '+response.status);
   const gltf=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'');
   candidate=gltf.scene;if(disposed){releaseModel(candidate);return}
   candidate.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(candidate),s=bounds.getSize(new THREE.Vector3());
   if(bounds.isEmpty())throw Error('Empty MS-1 model');
   if(s.z>s.x*1.12)candidate.rotation.y=Math.PI/2;
   candidate.updateMatrixWorld(true);
   const aligned=new THREE.Box3().setFromObject(candidate).getSize(new THREE.Vector3());
   candidate.scale.multiplyScalar(1.82/Math.max(aligned.x,aligned.z,.01));candidate.updateMatrixWorld(true);
   const fitted=new THREE.Box3().setFromObject(candidate),center=fitted.getCenter(new THREE.Vector3());
   candidate.position.x-=center.x;candidate.position.y+=.293-fitted.min.y;candidate.position.z-=center.z;
   candidate.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   // Preserve the model's normalized X offset inside a separate moving group.
   model=new THREE.Group();model.add(candidate);scene.add(model);
   setTankPosition(motion(performance.now()));dirty=true;onReady()
  }catch(err){
   if(candidate&&!model)releaseModel(candidate);
   if(!disposed)console.warn('TankFarm map MS-1 unavailable; no placeholder tank:',err)
  }
 }
 loadTank();
 return {
  logicalSize,
  // Sprite anchor is the exact center of the model's ground footprint.
  render(yaw,winter=false,now=performance.now(),pitch=Math.asin(16/31),pixels=size,upgradeLevel=0){
   if(disposed)return null;
   pixels=Math.max(size,Math.min(2048,Math.round(pixels)||size));
   const p=model?motion(now):0;
   if(lastUpgrade!==upgradeLevel){lastUpgrade=upgradeLevel;upgradeGroups.forEach((g,i)=>g.visible=upgradeLevel>i);dirty=true}
   const upgradeMotion=upgradeLevel>=5&&!reducedMotion&&now-lastRender>=100; if(upgradeRotor)upgradeRotor.rotation.y=reducedMotion?0:now*.0015;
   // At most 20 renders/s during rotation or animated travel, cached at rest.
   const changed=dirty||upgradeMotion||pixels!==lastSize||Math.abs(yaw-lastYaw)>.003||Math.abs(pitch-lastPitch)>.003||winter!==lastWinter||Math.abs(p-lastMotion)>.014;
   if(changed&&(dirty||pixels!==lastSize||winter!==lastWinter||Math.abs(yaw-lastYaw)>.003||Math.abs(pitch-lastPitch)>.003||now-lastRender>=40)){
    const a=yaw+Math.PI/4,e=pitch,r=20;
    camera.position.set(r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a));camera.lookAt(0,0,0);
    snow.visible=!!winter;setTankPosition(p);
    if(sprite.width!==pixels){sprite.width=sprite.height=pixels;renderer.setSize(pixels,pixels,false)}
    renderer.shadowMap.needsUpdate=dirty||winter!==lastWinter||Math.abs(p-lastMotion)>.014||!Number.isFinite(lastMotion);renderer.render(scene,camera);
    spriteCtx.clearRect(0,0,pixels,pixels);spriteCtx.drawImage(renderer.domElement,0,0);
    lastYaw=yaw;lastPitch=pitch;lastSize=pixels;lastWinter=winter;lastMotion=p;lastRender=now;dirty=false
   }
   return sprite
  },
  dispose(){
   if(disposed)return;disposed=true;abort.abort();releaseModel(model);sun.shadow.map?.dispose();
   for(const r of resources)r.dispose?.();
   renderer.dispose()
  }
 }
}
