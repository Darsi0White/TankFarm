/* TankFarm 2.0 — locally rendered working field and reusable plot artwork.
 * Scene geometry and textures are original; the actual farm save drives plot stages. */
export async function createFieldRenderer({reducedMotion=false}={}){
 const T=await import('/tf2/three.module.js');
 const size=640,logicalSize=500,worldPixels=Math.SQRT2*31;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);renderer.setClearColor(0,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let disposed=false,seed=17721,width=0,height=0,lastYaw=NaN,lastPitch=NaN,lastSize=0,lastTime=-Infinity,lastSignature='',lastWinter=null;
 const resources=new Set(),track=v=>(resources.add(v),v),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(base,spread,soil=false){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);
  for(let i=0;i<im.data.length;i+=4){const n=(rand()-.5)*spread;for(let j=0;j<3;j++)im.data[i+j]=base[j]+n;im.data[i+3]=255}g.putImageData(im,0,0);
  for(let i=0;i<1000;i++){g.fillStyle=soil?(i%3?'#3e2a2333':'#d7a77744'):(i%3?'#30552d44':'#d1cd7b33');const x=rand()*256,y=rand()*256;g.fillRect(x,y,1+rand()*3,1+rand()*3)}
  const t=track(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const mat=(color,roughness=.85,extra={})=>track(new T.MeshStandardMaterial({color,roughness,...extra}));
 const grassMap=tex([101,142,65],47),soilMap=tex([111,74,45],63,true),dryMap=tex([153,117,73],42,true),woodMap=tex([140,107,63],36,true);
 const grass=mat(0xffffff,.96,{map:grassMap}),soil=mat(0xffffff,.95,{map:soilMap,bumpMap:soilMap,bumpScale:.027}),dry=mat(0xffffff,.96,{map:dryMap,bumpMap:dryMap,bumpScale:.018});
 const soilSide=mat(0x725037),wood=mat(0xffffff,.85,{map:woodMap}),path=mat(0xb4a07b,.98,{map:dryMap}),snow=mat(0xe5eef0,.92);
 const green=mat(0x4c853b),leaf=mat(0x619c41),lightLeaf=mat(0x91b75b),darkLeaf=mat(0x386438),seedMat=mat(0xd0ae6d);
 const cropMats=[mat(0xe1b94c),mat(0xe98538),mat(0xb97eae),mat(0xb94f41),mat(0xf0dc9c),mat(0x76a749)];
 const tractorPaint=mat(0xa34b35,.57,{metalness:.22}),tractorDark=mat(0x363c36,.7),rubber=mat(0x222522,1),rim=mat(0xbcb19a,.54,{metalness:.52});
 const glass=mat(0x78999f,.35,{metalness:.12}),roofMat=mat(0x5b6254,.75,{metalness:.25}),cream=mat(0xe5d6ac),steel=mat(0x6d7773,.48,{metalness:.58});
 const boardMat=mat('#a67a4b',.72,{map:woodMap}),stoneMat=mat('#bba48c',.85),irrigation=mat('#769b9b',.54,{metalness:.45}),premium=mat('#426b53',.44,{metalness:.28}),goldTrim=mat('#daa95a',.43,{metalness:.42}),fertileEarth=mat('#36271d',.94,{map:soilMap,bumpMap:soilMap,bumpScale:.035}),fertilizer=mat('#a8d575',.44,{emissive:'#5b9327',emissiveIntensity:.48}),greenhouseGlass=mat('#9bd8c7',.3,{transparent:true,opacity:.48});
 const boxGeo=track(new T.BoxGeometry(1,1,1)),ball=track(new T.SphereGeometry(1,9,7)),cylinder=track(new T.CylinderGeometry(1,1,1,16)),taper=track(new T.CylinderGeometry(.63,1,1,9));
 const dummy=new T.Object3D();
 function mesh(p,g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o
 }
 function box(p,w,h,d,x,y,z,m,rx=0,ry=0,rz=0){return mesh(p,boxGeo,m,x,y,z,w,h,d,rx,ry,rz)}
 function cyl(p,r,h,x,y,z,m,rx=0,ry=0,rz=0){return mesh(p,cylinder,m,x,y,z,r,h,r,rx,ry,rz)}
 function ell(p,x,y,z,sx,sy,sz,m,rx=0,ry=0,rz=0){return mesh(p,ball,m,x,y,z,sx,sy,sz,rx,ry,rz)}
 function batch(p,g,m,items){
  if(!items.length)return;
  const o=new T.InstancedMesh(g,m,items.length);items.forEach((v,i)=>{dummy.position.set(...v.slice(0,3));dummy.scale.set(...v.slice(3,6));dummy.rotation.set(v[6]||0,v[7]||0,v[8]||0);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)});
  o.instanceMatrix.needsUpdate=true;o.castShadow=true;o.receiveShadow=true;o.computeBoundingSphere();p.add(o);
 }
 function lighting(scene,range){
  scene.add(new T.HemisphereLight(0xe3efff,0x897658,1.9));
  const sun=new T.DirectionalLight(0xffe6bc,3.3);sun.position.set(5,9,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.1,far:25});sun.shadow.normalBias=.014;sun.shadow.bias=-.00015;scene.add(sun);
  const fill=new T.DirectionalLight(0xb9d8ec,.8);fill.position.set(-5,5,-4);scene.add(fill);return sun;
 }
 // One bed (one real save cell) — textured earth, rounded furrows, clods, roots and cultivated plants.
 // State: 0 untouched, 1 plowed, 2 seeded, 3 sprout, 4 growing, 5 ripe. Crop form 0 grain, 1 roots, 2 flowers, 3 fruit, 4 cabbage, 5 leafy.
 function bed(state=0,kind=0,level=0,improved=false){
  const p=new T.Group();
  box(p,1.06,.105,1.06,0,.052,0,soilSide);
  box(p,1.07,.052,1.07,0,.128,0,improved?fertileEarth:state?soil:dry);
  // Raised beds evolve independently from the plants on top. Only purchased
  // fertilized plots have green soil granules and gilded trim.
  if(level>=1){const edge=improved?premium:level>=4?stoneMat:level>=2?boardMat:wood,ht=level>=4?.12:.065;
   for(const q of [-1,1]){box(p,1.10,ht,.064,0,.14,q*.53,edge);box(p,.064,ht,1.03,q*.53,.14,0,edge)}
   if(level>=2)for(const x of [-.50,.50])for(const z of [-.50,.50])box(p,.102,.13,.102,x,.132,z,stoneMat);
   if(level>=3){for(const z of [-.32,0,.32]){box(p,1.04,.018,.018,0,.215,z,irrigation);for(let j=0;j<4;j++)cyl(p,.017,.025,-.39+j*.26,.225,z,steel)}}
   if(level>=4){for(const q of [-1,1]){box(p,1.12,.025,.085,0,.212,q*.53,cream);box(p,.086,.025,1.04,q*.53,.212,0,cream)}}
   if(level>=5){for(const q of [-1,1]){box(p,1.12,.020,.030,0,.236,q*.53,improved?goldTrim:irrigation);box(p,.030,.020,1.05,q*.53,.236,0,improved?goldTrim:irrigation)}}
  }
  if(improved){let grains=[];for(let j=0;j<38;j++){let x=Math.sin(j*23.37)*.46,z=Math.cos(j*11.83)*.46;grains.push([x,.196,z,.016+(j%3)*.003,.009,.014])}batch(p,ball,fertilizer,grains)}
  const furrows=[],clods=[],tiny=[];
  for(let row=0;row<3;row++){
   const z=(row-1)*.32;
   if(state)furrows.push([0,.146,z,.49,.055,.116]);
   for(let j=0;j<10;j++){const x=-.46+j*.1;clods.push([x,.15+(state?.035:0),z+(Math.sin(j*17+row)*.06),.026+(j%3)*.008,.013+(j%2)*.012,.025,0,j*.9,0])}
  }
  batch(p,ball,improved?fertileEarth:state?soil:dry,furrows);batch(p,ball,improved?fertileEarth:state?soil:dry,clods);
  if(state===0){
   for(let i=0;i<13;i++)tiny.push([Math.sin(i*12.7)*.49,.16,Math.cos(i*29.1)*.49,.023,.019,.016,0,i,0]);
   batch(p,ball,grass,tiny);return p
  }
  if(state===1)return p;
  const stems=[],leaves=[],leaves2=[],tops=[],produce=[],seeds=[];
  const growth=state===3?.42:state===4?.76:1;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
   const x=(c-1)*.31+.015*Math.sin(r*9+c),z=(r-1)*.32+.014*Math.cos(c*8+r);
   const y=.186,h=(.20+(Math.sin(c*4+r*3)+1)*.035)*growth;
   if(state===2){seeds.push([x,y,z,.021,.012,.014,0,c+r,0]);continue}
   if(kind===4||kind===5){
    for(let k=0;k<6;k++){const a=k*Math.PI/3;leaves.push([x+Math.cos(a)*h*.30,y+h*.17,z+Math.sin(a)*h*.30,h*.32,h*.13,h*.21,.28*Math.sin(a),a,-.25*Math.cos(a)])}
    leaves2.push([x,y+h*.27,z,h*.32,h*.24,h*.32]);if(state===5&&kind===4)produce.push([x,y+h*.28,z,h*.29,h*.24,h*.28]);
   }else{
    stems.push([x,y+h*.51,z,.015,h,.015,0,0,(c%2?1:-1)*.06]);
    for(let k=0;k<4;k++){
     const a=k*Math.PI/2+c*.54,yy=y+h*(.25+k*.11);
     const v=[x+Math.cos(a)*h*.23,yy,z+Math.sin(a)*h*.23,h*.28,h*.055,h*.105,0,-a,.39];
     (k%2?leaves:leaves2).push(v);
    }
    if(kind===0){
     for(let q=0;q<3;q++)tops.push([x+(q-1)*.013,y+h*(.83+q*.14),z,.024*growth,.044*growth,.024*growth,0,0,(q-1)*.28]);
    }else if(kind===1){if(state>=4)produce.push([x,y+.025,z,h*.22,.041*growth,h*.22])}
    else if(kind===2){if(state>=4){for(let q=0;q<5;q++){const a=q*2*Math.PI/5;produce.push([x+Math.cos(a)*.045*growth,y+h,z+Math.sin(a)*.045*growth,.044*growth,.013,.027*growth,0,a,0])}tops.push([x,y+h+.012,z,.03,.016,.03])}}
    else if(kind===3&&state>=4){produce.push([x-h*.23,y+h*.62,z,h*.20,h*.20,h*.20]);produce.push([x+h*.24,y+h*.48,z,h*.17,h*.17,h*.17])}
   }
  }
  batch(p,ball,seedMat,seeds);batch(p,cylinder,green,stems);batch(p,ball,leaf,leaves);batch(p,ball,lightLeaf,leaves2);
  batch(p,ball,state===5?cropMats[0]:lightLeaf,tops);batch(p,ball,state===5?cropMats[kind]:darkLeaf,produce);
  return p
 }
 const mapScene=new T.Scene(),mapRoot=new T.Group(),level1=new T.Group(),level2=new T.Group(),level4=new T.Group(),level5=new T.Group();mapScene.add(mapRoot);mapRoot.add(level1,level2,level4,level5);const mapSun=lighting(mapScene,5);
 const half=logicalSize/(2*worldPixels),mapCamera=new T.OrthographicCamera(-half,half,half,-half,.1,65);
 const sprite=document.createElement('canvas');sprite.width=sprite.height=size;const spriteCtx=sprite.getContext('2d');
 box(mapRoot,6.12,.15,5.50,0,.075,0,soilSide);
 const lawn=box(mapRoot,6.15,.06,5.53,0,.18,0,grass);
 const snowLayer=box(mapRoot,6.15,.024,5.53,0,.217,0,snow);snowLayer.visible=false;
 box(mapRoot,5.93,.038,.88,0,.225,1.90,path);
 box(mapRoot,.66,.035,3.46,-2.62,.224,-.30,path);
 box(mapRoot,.66,.035,3.46,2.62,.224,-.30,path);
 box(mapRoot,5.81,.035,.40,0,.224,-2.23,path);
 // Boundary fencing, timber posts, gate opening, irrigation supply and stacked produce crates.
 for(const z of [-2.57,2.57]){
  for(let i=0;i<=10;i++){const x=-2.95+i*.59;if(z>0&&i>=4&&i<=6)continue;box(level1,.085,.38,.085,x,.38,z,wood)}
  for(const y of [.34,.48]){if(z<0)box(level1,5.90,.07,.058,0,y,z,wood);else{box(level1,2.02,.07,.058,-1.94,y,z,wood);box(level1,2.02,.07,.058,1.94,y,z,wood)}}
 }
 for(const x of [-2.95,2.95]){
  for(let i=1;i<9;i++)box(level1,.085,.38,.085,x,.38,-2.57+i*.57,wood);
  for(const y of [.34,.48])box(level1,.057,.07,5.12,x,y,0,wood)
 }
 // Pump reservoir and a compact tool shed.
 cyl(level2,.25,.49,2.55,.47,-2.05,steel);cyl(level2,.27,.055,2.55,.74,-2.05,roofMat);cyl(level2,.05,.22,2.55,.85,-2.05,steel);
 box(level2,.54,.49,.55,-2.49,.47,-2.04,wood);box(level2,.67,.085,.67,-2.49,.77,-2.04,roofMat,0,0,.10);
 box(level2,.24,.31,.025,-2.49,.44,-1.75,soilSide);box(level2,.032,.04,.034,-2.42,.44,-1.728,steel);
 for(let i=0;i<3;i++){const x=2.04+i*.28;box(level2,.25,.21,.32,x,.34,2.25,wood);for(const dx of [-.095,.095])box(level2,.052,.23,.33,x+dx,.34,2.25,cream)}
 // High-tier irrigation and protected seedling shelter in the headland.
 const shelter=new T.Group();shelter.position.set(1.46,.24,-2.14);level4.add(shelter);
 box(shelter,1.10,.10,.53,0,.05,0,stoneMat);for(const q of [-1,1]){for(const r of [-1,1])box(shelter,.045,.58,.045,q*.52,.32,r*.24,steel);box(shelter,1.11,.042,.044,0,.61,q*.24,steel)}
 box(shelter,1.06,.40,.035,0,.35,-.24,greenhouseGlass);for(const q of [-1,1]){box(shelter,.035,.40,.48,q*.52,.35,0,greenhouseGlass);box(shelter,1.13,.027,.33,0,.69,q*.16,greenhouseGlass,q*.47)}
 for(let i=0;i<4;i++){box(shelter,.20,.14,.32,-.37+i*.24,.15,0,wood);ell(shelter,-.37+i*.24,.28,0,.07,.09,.08,leaf)}
 const pump=new T.Group();pump.position.set(-1.45,.24,-2.15);level5.add(pump);
 box(pump,.54,.10,.46,0,.05,0,stoneMat);cyl(pump,.18,.38,0,.29,0,premium);cyl(pump,.20,.05,0,.50,0,goldTrim);
 const rotor=new T.Group();rotor.position.set(0,.57,0);pump.add(rotor);for(let j=0;j<4;j++){let a=j*Math.PI/2;box(rotor,.26,.04,.075,Math.cos(a)*.12,.04,Math.sin(a)*.12,goldTrim,0,-a,0)}
 let spray=[];for(let j=0;j<12;j++){let o=ell(pump,0,.6,0,.015,.022,.015,greenhouseGlass);spray.push(o)}
 function releaseInstances(obj){obj?.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 const plotGroups=Array(12).fill(null),plotKeys=Array(12).fill('');
 function updatePlots(states){
  for(let i=0;i<12;i++){
   const value=states[i]||null,key=value?value.join(':'):'locked';if(plotKeys[i]===key)continue;
   if(plotGroups[i]){releaseInstances(plotGroups[i]);mapRoot.remove(plotGroups[i])}
   plotKeys[i]=key;plotGroups[i]=null;
   if(value){const p=bed(value[0],value[1],value[2]||0,!!value[3]);p.position.set(-1.78+(i%4)*1.18,.208,-1.57+Math.floor(i/4)*1.18);mapRoot.add(p);plotGroups[i]=p}
  }
 }
 // Original small red farm tractor working along the headland (visual only).
 const tractor=new T.Group();mapRoot.add(tractor);
 box(tractor,.62,.15,.34,0,.22,0,tractorDark);box(tractor,.39,.25,.30,.15,.39,0,tractorPaint);
 box(tractor,.038,.18,.27,.36,.38,0,steel);for(let i=0;i<5;i++)box(tractor,.041,.018,.24,.383,.315+i*.028,0,tractorDark);
 box(tractor,.24,.39,.31,-.18,.49,0,glass);box(tractor,.35,.075,.39,-.18,.735,0,tractorPaint);
 for(const x of [-.30,-.055])for(const z of [-.16,.16])box(tractor,.028,.44,.028,x,.49,z,tractorDark);
 box(tractor,.22,.025,.32,-.18,.28,0,steel);
 cyl(tractor,.026,.29,.12,.65,-.10,tractorDark);cyl(tractor,.038,.04,.12,.81,-.10,steel);
 for(const z of [-.12,.12])box(tractor,.044,.055,.06,.355,.49,z,cream);
 const wheels=[];
 for(const [x,r] of [[-.23,.22],[.24,.145]])for(const z of [-.23,.23]){
  const wheel=new T.Group();wheel.position.set(x,r+.005,z);tractor.add(wheel);wheels.push(wheel);
  cyl(wheel,r,.11,0,0,0,rubber,Math.PI/2);cyl(wheel,r*.55,.125,0,0,0,rim,Math.PI/2);
  for(let i=0;i<14;i++){const a=i*Math.PI/7;box(wheel,.065,.028,.114,Math.cos(a)*r,Math.sin(a)*r,0,rubber,0,0,a-Math.PI/2)}
 }
 const implement=new T.Group();tractor.add(implement);box(implement,.40,.05,.55,-.56,.18,0,steel);box(implement,.40,.045,.065,-.51,.22,0,tractorPaint);
 for(const z of [-.18,0,.18])for(const x of [-.48,-.69])cyl(implement,.065,.025,x,.10,z,steel,Math.PI/2);
 function pose(now){const t=reducedMotion?.36:(now%18000)/18000;
  const phase=t<.5?t*2:(1-t)*2;tractor.position.set(-1.94+phase*3.88,.237,1.91);
  tractor.rotation.y=t<.5?0:Math.PI;for(const w of wheels)w.rotation.z=(t<.5?-1:1)*phase*26;
 }
 // Single shared WebGL context: cache tile rasters for the interactive legacy board.
 const tileScene=new T.Scene(),tileRoot=new T.Group();tileScene.add(tileRoot);const tileSun=lighting(tileScene,1.5);
 const tileCamera=new T.OrthographicCamera(-1.12,1.12,.68,-.68,.1,15);tileCamera.position.set(2.4,2.25,2.4);tileCamera.lookAt(0,.15,0);
 const cache=new Map();
 function setSize(w,h){if(width!==w||height!==h){renderer.setSize(w,h,false);width=w;height=h}}
 function tileImage(state,kind,level=0,improved=false){
  if(disposed)return '';
  state=Math.max(0,Math.min(5,state|0));kind=state<3?0:((kind|0)%6+6)%6;
  level=Math.max(0,Math.min(5,level|0));const key=state+':'+kind+':'+level+':'+!!improved;if(cache.has(key))return cache.get(key);
  tileRoot.clear();tileRoot.add(bed(state,kind,level,improved));
  setSize(360,220);renderer.render(tileScene,tileCamera);
  const data=renderer.domElement.toDataURL('image/png');cache.set(key,data);releaseInstances(tileRoot);tileRoot.clear();return data
 }
 return {
  logicalSize,
  renderMap(yaw,winter,states,now=performance.now(),upgrade=0,pitch=Math.asin(16/31),pixels=size){
   if(disposed)return null;pixels=Math.max(size,Math.min(2048,Math.round(pixels)||size));const sig=JSON.stringify(states)+'|'+upgrade;
   const dirty=pixels!==lastSize||sig!==lastSignature||winter!==lastWinter||Math.abs(yaw-lastYaw)>.002||Math.abs(pitch-lastPitch)>.002;
   if(dirty||(!reducedMotion&&upgrade>=3&&now-lastTime>=60)){
    if(!dirty&&now-lastTime<38&&!Number.isNaN(lastYaw))return sprite;
    updatePlots(states);snowLayer.visible=!!winter;lawn.visible=!winter;level1.visible=upgrade>=1;level2.visible=upgrade>=2;tractor.visible=upgrade>=3;level4.visible=upgrade>=4;level5.visible=upgrade>=5;pose(now);rotor.rotation.y=now*.003;for(let j=0;j<spray.length;j++){let t=(now*.00056+j/12)%1,a=j*2.39;let r=t*.54;spray[j].position.set(Math.cos(a)*r,.60+Math.sin(t*Math.PI)*.24,Math.sin(a)*r);spray[j].scale.setScalar(.017*(1-.5*t))}fertilizer.emissiveIntensity=.33+.24*(1+Math.sin(now*.0025));
    const a=yaw+Math.PI/4,e=pitch,r=20;
    mapCamera.position.set(r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a));mapCamera.lookAt(0,0,0);
    if(sprite.width!==pixels)sprite.width=sprite.height=pixels;
    setSize(pixels,pixels);renderer.render(mapScene,mapCamera);spriteCtx.clearRect(0,0,pixels,pixels);spriteCtx.drawImage(renderer.domElement,0,0);
    lastYaw=yaw;lastPitch=pitch;lastSize=pixels;lastTime=now;lastSignature=sig;lastWinter=winter;
   }return sprite
  },tileImage,
  dispose(){if(disposed)return;disposed=true;cache.clear();releaseInstances(mapRoot);releaseInstances(tileRoot);mapSun.shadow.map?.dispose();tileSun.shadow.map?.dispose();for(const r of resources)r.dispose?.();renderer.dispose()}
 }
}
