/* Original procedural 3D houses and furniture for TankFarm. One reusable renderer.
 * All 150 house stages are generated from the existing 30 architectural styles. */
export async function createHouseRenderer(){
 const T=await import('/tf2/three.module.js'),renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let disposed=false,seed=31517,ww=0,hh=0;const owned=new Set(),track=v=>(owned.add(v),v),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(w,h,style){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h);
  for(let i=0;i<im.data.length;i+=4){const n=168+(rand()-.5)*38;im.data[i]=n;im.data[i+1]=n;im.data[i+2]=n;im.data[i+3]=255}g.putImageData(im,0,0);
  if(style==='wood'){for(let i=0;i<360;i++){let y=rand()*h;g.strokeStyle=i%2?'#3f3f3f44':'#f0f0f03f';g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.32,y+rand()*12,w*.7,y-rand()*12,w,y+4);g.stroke()}for(let y=0;y<h;y+=32){g.fillStyle='#353535';g.fillRect(0,y,w,2)}}
  if(style==='brick')for(let y=0;y<h;y+=20){g.fillStyle='#656565';g.fillRect(0,y,w,2);for(let x=(y/20)%2?0:24;x<w;x+=48)g.fillRect(x,y,2,20)}
  if(style==='roof')for(let y=0;y<h;y+=22){g.fillStyle='#555555';g.fillRect(0,y,w,2);for(let x=(y/22)%2?0:12;x<w;x+=24)g.fillRect(x,y,2,22)}
  if(style==='fabric')for(let x=0;x<w;x+=3){g.fillStyle='#fff2';g.fillRect(x,0,1,h);g.fillRect(0,x,w,1)}
  const t=track(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
 }
 const woodMap=tex(256,256,'wood'),brickMap=tex(256,256,'brick'),roofMap=tex(256,256,'roof'),plasterMap=tex(256,256,'plaster'),fabricMap=tex(128,128,'fabric');
 const mats=new Map(),M=(c,map=null,metal=0,rough=.8)=>{const key=[c,map?.uuid,metal,rough].join('|');if(!mats.has(key))mats.set(key,track(new T.MeshStandardMaterial({color:c,map,metalness:metal,roughness:rough,bumpMap:map,bumpScale:map?.uuid ? .01 : 0})));return mats.get(key)};
 const boxG=track(new T.BoxGeometry(1,1,1)),sphere=track(new T.SphereGeometry(1,16,10)),cylG=track(new T.CylinderGeometry(1,1,1,16)),coneG=track(new T.ConeGeometry(1,1,24)),ringG=track(new T.TorusGeometry(1,.12,8,24));
 const dark=M(0x332b23),iron=M(0x424945,null,.62,.48),brass=M(0xbd995a,null,.62,.43),glass=M(0x83a9b5,null,.2,.3),white=M(0xe4ddca),black=M(0x222522),soil=M(0x655143,plasterMap),grass=M(0x82a85d,plasterMap),stone=M(0xbab5a4,brickMap),water=M(0x72aab8,null,.11,.25),green=M(0x578044),leaf=M(0x8caa60);
 function mesh(p,g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function B(p,w,h,d,x,y,z,m,rx=0,ry=0,rz=0){return mesh(p,boxG,m,x,y,z,w,h,d,rx,ry,rz)}
 function C(p,r,h,x,y,z,m,rx=0,ry=0,rz=0){return mesh(p,cylG,m,x,y,z,r,h,r,rx,ry,rz)}
 function E(p,x,y,z,sx,sy,sz,m,rx=0,ry=0,rz=0){return mesh(p,sphere,m,x,y,z,sx,sy,sz,rx,ry,rz)}
 function cone(p,r,h,x,y,z,m){return mesh(p,coneG,m,x,y,z,r,h,r)}
 function ring(p,r,x,y,z,m,rx=0,ry=0,rz=0){return mesh(p,ringG,m,x,y,z,r,r,r,rx,ry,rz)}
 function beam(p,a,b,r,m){const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),o=C(p,r,d.length(),...v.addScaledVector(d,.5).toArray(),m);o.quaternion.copy(q);return o}
 function lighting(scene,range){scene.add(new T.HemisphereLight(0xe9eff5,0xa18b71,1.8));const sun=new T.DirectionalLight(0xffe7c2,3.2);sun.position.set(6,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.1,far:28});sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;scene.add(sun);const fill=new T.DirectionalLight(0xb2d5ee,1.05);fill.position.set(-5,5,-4);scene.add(fill);return sun}
 const extScene=new T.Scene(),extRoot=new T.Group();extScene.add(extRoot);const extSun=lighting(extScene,6);
 const logicalSize=540,half=logicalSize/(2*Math.SQRT2*31),extCam=new T.OrthographicCamera(-half,half,half,-half,.1,65);
 const extCanvas=document.createElement('canvas');extCanvas.width=extCanvas.height=768;const extCtx=extCanvas.getContext('2d');let extKey='',extYaw=NaN,extPitch=NaN,extSize=0,extWinter=null,extSnow=null,extFountain=[],extWaterTick=-1;
 const extTransient=new Set();function clearExt(){extRoot.clear();for(const g of extTransient)g.dispose();extTransient.clear()}
 function gable(w,d,y,rise,wall,roof,x=0,z=0){
  const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,rise);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});extTransient.add(g);
  mesh(extRoot,g,wall,x,y,z-d/2,1,1,1);
  const ang=Math.atan2(rise,w/2),len=Math.hypot(w/2,rise)+.24;
  for(const sign of [-1,1]){B(extRoot,len,.10,d+.38,x+sign*w/4,y+rise/2+.055,z,roof,0,0,-sign*ang);
   for(let j=0;j<7;j++){const zz=z-d/2-.15+j*(d+.3)/6;B(extRoot,len,.018,.024,x+sign*w/4,y+rise/2+.114,zz,iron,0,0,-sign*ang)}}
  C(extRoot,.058,d+.42,x,y+rise+.10,z,roof,Math.PI/2)
 }
 function windowAt(p,x,y,z,a,w,h,trim,sill=true){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;p.add(g);
  B(g,w+.13,h+.13,.09,0,0,0,trim);B(g,w,h,.10,0,0,.053,dark);B(g,w-.075,h-.075,.022,0,0,.114,glass);
  B(g,.039,h,.039,0,0,.13,trim);B(g,w,.035,.038,0,0,.13,trim);if(sill)B(g,w+.18,.075,.22,0,-h/2-.07,.09,trim)
 }
 function external(v,winter){
  clearExt();extFountain=[];extWaterTick=-1;const type=Math.max(0,Math.min(29,v.type|0)),step=Math.max(0,Math.min(4,v.step|0));
  const rough=type<4?'wood':type===5||type===12?'brick':type===7||type===15||type===24?'stone':'plaster';
  const map=rough==='wood'?woodMap:rough==='brick'||rough==='stone'?brickMap:plasterMap;
  const wall=M(v.wall||'#bba48c',map),roof=M(v.roof||'#645747',roofMap,.08,.72),trim=M(type<4?0x9b8060:0xe1d5bc,woodMap),accent=M(type<6?0x72583c:0x9a8b72,woodMap),door=M(type<6?0x694e37:0x594a40,woodMap);
  const w=Math.min(5.5,2.50+type*.075+step*.12),d=Math.min(4.3,1.95+type*.057+step*.09),floors=type>=23?3:type>=10?2:1,story=.97+Math.min(type,15)*.025+step*.024,h=floors*story,base=.19;
  B(extRoot,6.7,.15,5.75,0,.075,0,soil);B(extRoot,6.73,.038,5.78,0,.17,0,grass);extSnow=B(extRoot,6.73,.015,5.78,0,.196,0,M(0xe1edf3,plasterMap));extSnow.visible=winter;
  B(extRoot,w+.22,.15,d+.22,0,base+.075,0,stone);B(extRoot,w,h,d,0,base+.15+h/2,0,wall);
  const y=base+.15+h,flat=[16,19,22,26,27,28,29].includes(type),mansion=type>=17;
  for(let n=1;n<floors;n++)B(extRoot,w+.10,.07,d+.10,0,base+.15+n*story,0,trim);
  if(rough==='wood')for(let n=0;n<Math.floor(h/.16);n++){B(extRoot,w+.012,.018,.020,0,base+.19+n*.16,d/2+.016,accent);B(extRoot,.02,.018,d+.012,w/2+.016,base+.19+n*.16,0,accent)}
  if(type===8)for(const x of [-w*.40,0,w*.40]){B(extRoot,.085,h,.05,x,base+.15+h/2,d/2+.04,accent);for(let j=0;j<floors;j++)B(extRoot,.07,story*1.14,.055,x,base+.15+(j+.5)*story,d/2+.045,accent,0,0,.35)}
  if(flat){B(extRoot,w+.32,.16,d+.30,0,y+.04,0,roof);for(const x of [-w/2,w/2])B(extRoot,.13,.28,d+.22,x,y+.21,0,trim);for(const z of [-d/2,d/2])B(extRoot,w+.25,.28,.13,0,y+.21,z,trim)}
  else{const rise=type===9?1.12:type===10?.92:.58+type*.012+step*.026;gable(w,d,y,rise,wall,roof);if(type===10||type===18){B(extRoot,.72,.44,.55,-w*.22,y+.18,d*.23,wall);gable(.82,.72,y+.40,.32,wall,roof,-w*.22,d*.24)}}
  if(type===15||type===24||type===25||type>=28){for(const x of [-w*.43,w*.43]){const r=.32+type*.003;C(extRoot,r,h+.43,x,base+(h+.43)/2,d*.37,wall);cone(extRoot,r+.13,.66,x,base+h+.76,d*.37,roof);for(let j=0;j<3;j++)B(extRoot,.13,.22,.025,x,base+.63+j*story,d*.37+r+.01,glass)}}
  const trimH=base+.15;
  for(let fl=0;fl<floors;fl++){
   const yy=trimH+(fl+.53)*story,cols=Math.min(5,2+Math.floor(type/9)+(step>=2?1:0));
   for(let j=0;j<cols;j++){const x=-w*.39+j*w*.78/(cols-1);if(fl===0&&Math.abs(x)<.31)continue;windowAt(extRoot,x,yy,d/2+.009,0,.32+type*.004,.40+type*.004,trim);windowAt(extRoot,x,yy,-d/2-.009,Math.PI,.32,.40,trim)}
   for(const z of [-d*.26,d*.26])for(const x of [-w/2,w/2])windowAt(extRoot,x+(x>0?.009:-.009),yy,z,x>0?Math.PI/2:-Math.PI/2,.32+step*.018,.42,trim)
  }
  B(extRoot,.62,.88,.08,0,trimH+.44,d/2+.06,door);B(extRoot,.71,.05,.17,0,trimH+.02,d/2+.13,stone);C(extRoot,.035,.04,.22,trimH+.44,d/2+.12,brass,Math.PI/2);
  if(type>=9||step>=1){B(extRoot,1.20,.12,.65,0,.24,d/2+.32,stone);B(extRoot,1.33,.09,.43,0,.16,d/2+.71,stone);for(const x of [-.50,.50]){B(extRoot,.13,.95,.13,x,.77,d/2+.48,trim)}B(extRoot,1.33,.105,.76,0,1.27,d/2+.39,roof)}
  if(mansion){for(const x of [-w*.37,-w*.22,w*.22,w*.37])C(extRoot,.08,Math.min(2.1,h),x,trimH+Math.min(2.1,h)/2,d/2+.22,trim);B(extRoot,w*.88,.12,.52,0,trimH+Math.min(2.1,h),d/2+.22,stone)}
  if(type<19&&type!==16){const x=-w*.29,z=-d*.24;B(extRoot,.29,.88,.30,x,y+.46,z,M(type<6?0x785347:0x9b7564,brickMap));B(extRoot,.36,.065,.37,x,y+.90,z,iron)}
  if(step>=3&&floors>1){B(extRoot,w*.55,.10,.53,0,trimH+story,d/2+.25,stone);for(let j=0;j<7;j++)B(extRoot,.035,.34,.035,-w*.24+j*w*.48/6,trimH+story+.17,d/2+.48,iron);B(extRoot,w*.55,.055,.05,0,trimH+story+.36,d/2+.48,iron)}
  if(step>=2){for(const x of [-w*.42,w*.42]){C(extRoot,.16,.17,x,.27,d/2+.24,M(0xa67247,plasterMap));for(let j=0;j<5;j++)E(extRoot,x+Math.sin(j*3)*.10,.42+j*.02,d/2+.24+Math.cos(j*2)*.08,.14,.12,.14,j%2?green:leaf)}}
  if(step>=4){for(const x of [-2.92,2.92]){B(extRoot,.08,.38,.08,x,.37,2.60,trim);B(extRoot,.08,.38,.08,x,.37,-2.60,trim);for(const yy of [.27,.43])B(extRoot,.045,.055,5.2,x,yy,0,trim)}}
  for(let i=0;i<4;i++)B(extRoot,.62,.045,.35,0,.21,Math.min(2.63,d/2+.66+i*.36),stone)
  const level=Number(v.upgradeLevel)||0,front=2.63;
  if(level>=1)for(let j=0;j<11;j++)B(extRoot,.47,.045,.26,-2.5+j*.50,.225,front,stone);
  if(level>=2)for(const x of [-2.95,2.95]){C(extRoot,.045,.78,x,.62,front-.22,iron);B(extRoot,.20,.21,.20,x,1.08,front-.22,M(0xffdba0));cone(extRoot,.17,.13,x,1.25,front-.22,iron)}
  if(level>=3)for(const x of [-1.8,1.8]){B(extRoot,.75,.19,.29,x,.31,front-.2,stone);for(let j=0;j<6;j++){const xx=x-.29+j*.115;E(extRoot,xx,.48,front-.2,.09,.13,.09,green);E(extRoot,xx,.57,front-.2,.065,.045,.065,M(j%2?0xf6c482:0xd986a9))}}
  if(level>=4){for(const x of [-1.02,1.02]){B(extRoot,.09,.78,.09,x,.62,front-.20,trim);B(extRoot,.10,.08,.28,x,1.03,front-.20,brass)}for(let j=0;j<8;j++)B(extRoot,.12,.08,.42,-.98+j*.28,1.07,front-.20,trim)}
  if(level>=5){const x=1.02,z=front+.01;C(extRoot,.32,.12,x,.36,z,stone);C(extRoot,.28,.045,x,.43,z,water);C(extRoot,.08,.26,x,.55,z,brass);C(extRoot,.17,.06,x,.69,z,stone);for(let j=0;j<8;j++){const angle=j*Math.PI/4,o=E(extRoot,x,.8,z,.025,.048,.025,water);extFountain.push({o,x,z,angle,j})}}

 }
 const cardScene=new T.Scene(),cardRoot=new T.Group();cardScene.add(cardRoot);const cardSun=lighting(cardScene,2.5);
 const cardCam=new T.OrthographicCamera(-1.85,1.85,1.14,-1.14,.1,20);cardCam.position.set(4,3.2,4.7);cardCam.lookAt(0,.52,0);
 const cardCache=new Map();
 function furniture(i,n,t){
  const p=new T.Group(),wood=M([0x77543b,0x956940,0xaf814d,0x77523d,0x573b2c][n-1],woodMap),cloth=M([0x90876d,0x6d9285,0x5482a1,0x9c5e65,0x74659b][n-1],fabricMap),linen=M(0xe4d9b8,fabricMap),stoneMat=M(t<5?0x82736a:0xb0a18a,brickMap);
  function legs(w,d,h){for(const x of [-w/2+.075,w/2-.075])for(const z of [-d/2+.075,d/2-.075])B(p,.09+ n*.004,h,.09+n*.004,x,h/2,z,wood)}
  function tabletop(w,d,h){legs(w,d,h);B(p,w+.08,.075+n*.007,d+.08,0,h+.04,0,wood)}
  function cabinet(w,d,h,drawers=2){B(p,w,h,d,0,h/2,0,wood);B(p,w+.065,.07,d+.05,0,h+.035,0,wood);for(let k=0;k<drawers;k++){const y=h*(k+.5)/drawers;B(p,w-.10,h/drawers-.035,.045,0,y,d/2+.025,wood);B(p,.14,.03,.045,0,y,d/2+.063,brass)}}
  function shelves(w,d,h,k,books=false){B(p,.08,h,d,-w/2,h/2,0,wood);B(p,.08,h,d,w/2,h/2,0,wood);B(p,w,.055,d,0,.028,0,wood);B(p,w,.055,d,0,h-.028,0,wood);for(let j=1;j<k;j++){const y=j*h/k;B(p,w,.055,d,0,y,0,wood);if(books)for(let q=0;q<5;q++)B(p,.11,.19+(q%3)*.045,d*.64,-w*.36+q*w*.18,y+.13,0,[cloth,linen,wood,iron,green][q])}}
  function seat(w,d,h,back=true){legs(w,d,h);B(p,w,.12,d,0,h+.06,0,cloth);if(back){B(p,w,.44,.12,0,h+.33,-d/2+.06,cloth);B(p,w,.07,.14,0,h+.53,-d/2+.06,wood)}}
  switch(i){
   case 0:{B(p,.70,.70,.64,0,.37,0,stoneMat);B(p,.78,.08,.72,0,.76,0,iron);B(p,.42,.34,.05,0,.36,.345,iron);B(p,.30,.23,.025,0,.36,.38,black);B(p,.09,.04,.06,.22,.36,.39,brass);C(p,.098,.62,.19,1.08,-.16,iron);B(p,.52,.085,.67,0,.07,0,iron);if(n>=3)for(let j=0;j<3;j++)B(p,.16,.06,.36,-.23+j*.20,.89,0,iron);break}
   case 1:{legs(.98,1.78,.26);B(p,1.05,.17,1.85,0,.31,0,wood);B(p,.94,.18,1.74,0,.48,0,linen);B(p,1.09,.77,.13,0,.48,-.89,wood);B(p,1.04,.36,.11,0,.23,.90,wood);B(p,.81,.11,1.10,0,.60,.29,cloth);for(const x of [-.22,.22])E(p,x,.64,-.60,.21,.08,.24,linen);if(n>=3)B(p,.93,.055,.21,0,.66,.68,linen);break}
   case 2:tabletop(1.34,.40,.39);if(n>=2){for(const x of [-.55,.55])B(p,.08,.43,.07,x,.61,-.18,wood);B(p,1.30,.16,.08,0,.78,-.18,wood)}if(n>=4)B(p,1.24,.06,.36,0,.48,0,cloth);break;
   case 3:tabletop(1.23,.76,.71);if(n>=3)B(p,.30,.06,.27,-.32,.81,-.12,linen);break;
   case 4:seat(.46,.48,.42);break;
   case 5:B(p,1.14,1.65,.53,0,.825,0,wood);for(const x of [-.28,.28]){B(p,.52,1.49,.045,x,.86,.29,wood);B(p,.035,.13,.035,x+(x<0?.16:-.16),.83,.33,brass)}B(p,1.20,.10,.58,0,1.68,0,wood);break;
   case 6:shelves(1.12,.32,1.35,4,true);break;
   case 7:cabinet(.91,.55,.44,1);B(p,.94,.13,.58,0,.47,0,wood);for(const x of [-.30,.30])B(p,.055,.48,.04,x,.25,.30,iron);B(p,.12,.10,.035,0,.31,.33,brass);break;
   case 8:B(p,1.44,.026,1.0,0,.025,0,cloth);B(p,1.30,.028,.87,0,.028,0,linen);B(p,1.12,.031,.69,0,.031,0,cloth);for(let k=0;k<7;k++)B(p,.025,.02,.16,-.56+k*.18,.026,0,linen);break;
   case 9:C(p,.23,.05,0,.025,0,brass);C(p,.035,1.10,0,.57,0,brass);cone(p,.30,.32,0,1.23,0,linen);E(p,0,1.12,0,.11,.10,.11,white);break;
   case 10:B(p,1.20,1.02,.58,0,.51,0,stoneMat);B(p,.67,.67,.032,0,.39,.31,black);B(p,1.28,.13,.65,0,1.04,0,wood);B(p,.66,.062,.28,0,.10,.40,stoneMat);for(let j=0;j<3;j++){C(p,.07,.26,-.18+j*.18,.19,.31,wood,0,0,Math.PI/2);cone(p,.105,.32,-.17+j*.17,.32,.31,M(0xdf9a42))}break;
   case 11:B(p,1.49,.82,.6,0,.41,0,wood);for(let j=0;j<3;j++){B(p,.45,.65,.045,-.49+j*.49,.42,.32,j===1?iron:wood);B(p,.16,.035,.05,-.49+j*.49,.65,.36,brass)}B(p,1.53,.08,.64,0,.85,0,stoneMat);for(const x of [-.45,-.18])C(p,.095,.025,x,.90,-.05,black);B(p,.33,.045,.30,.43,.90,0,iron);beam(p,[.43,.88,-.18],[.43,1.10,-.18],.021,iron);beam(p,[.43,1.10,-.18],[.43,1.10,.04],.021,iron);break;
   case 12:case 16:case 28:{const w=i===12?1.63:i===28?.74:.82;seat(w,.76,.34);for(const x of [-w/2+.075,w/2-.075])B(p,.15,.28,.73,x,.62,0,cloth);for(let j=0;j<(i===12?3:1);j++)E(p,(j-(i===12?1:0))*.45,.68,-.18,.19,.21,.10,linen);if(i===28){B(p,w,.8,.12,0,.98,-.38,wood);C(p,.06,.10,-w/2,1.39,-.36,brass);C(p,.06,.10,w/2,1.39,-.36,brass)}break}
   case 13:cabinet(1.05,.47,.86,4);break;
   case 14:tabletop(1.29,.62,.71);B(p,.38,.58,.52,.41,.38,0,wood);for(let j=0;j<3;j++){B(p,.34,.16,.025,.41,.18+j*.18,.283,wood);B(p,.13,.026,.04,.41,.18+j*.18,.31,brass)}B(p,.28,.04,.22,-.28,.80,0,linen);C(p,.065,.11,.40,.84,-.19,iron);break;
   case 15:shelves(1.10,.38,1.62,5,true);break;
   case 17:cabinet(.53,.32,1.55,1);C(p,.20,.062,0,1.18,.18,brass,Math.PI/2);C(p,.17,.065,0,1.18,.189,white,Math.PI/2);beam(p,[0,1.18,.23],[0,1.29,.23],.012,black);beam(p,[0,1.18,.23],[.10,1.14,.23],.012,black);B(p,.25,.36,.04,0,.60,.19,glass);break;
   case 18:B(p,.68,.10,.38,0,.05,0,wood);for(const x of [-.27,.27])B(p,.06,1.36,.06,x,.72,0,wood);B(p,.57,1.02,.08,0,.89,0,brass);B(p,.50,.94,.035,0,.89,.06,glass);break;
   case 19:shelves(1.00,.38,1.48,4,true);for(const x of [-.25,.25]){B(p,.45,1.33,.015,x,.75,.22,glass);B(p,.04,1.35,.04,x-.22,.75,.25,wood)}break;
   case 20:tabletop(.99,.52,.59);B(p,.92,.55,.48,0,.91,0,water);for(const x of [-.46,.46])B(p,.04,.58,.51,x,.92,0,iron);B(p,.98,.05,.52,0,1.20,0,iron);for(let j=0;j<3;j++)E(p,-.22+j*.21,.92+(j%2)*.12,.13,.095,.043,.022,M(0xd39650));break;
   case 21:case 26:tabletop(1.23,.56,.63);B(p,1.25,i===21?.54:.17,.42,0,i===21?.96:.77,-.10,wood);B(p,1.15,.055,.22,0,.73,.30,white);for(let j=0;j<13;j++)B(p,.038,.06,.12,-.52+j*.086,.78,.25,black);if(i===26)B(p,1.14,.08,.65,0,1.02,-.10,wood,0,0,.22);break;
   case 22:cabinet(1.25,.53,.78,3);shelves(.96,.28,.64,2,true);p.children.slice(-6).forEach(o=>o.position.y+=.86);break;
   case 23:E(p,0,.42,0,.80,.36,.43,white);E(p,0,.55,0,.62,.15,.33,water);for(const x of [-.52,.52])for(const z of [-.25,.25])C(p,.065,.15,x,.075,z,brass);beam(p,[.62,.48,0],[.62,.77,0],.028,iron);beam(p,[.62,.77,0],[.48,.77,0],.028,iron);break;
   case 24:tabletop(.86,.48,.69);C(p,.13,.18,0,.84,0,brass);C(p,.20,.075,0,.96,0,brass);E(p,0,1.13,0,.20,.19,.18,brass);for(const x of [-.25,.25])ring(p,.13,x,1.15,0,brass);break;
   case 25:for(let j=0;j<3;j++){const a=j*Math.PI*2/3;beam(p,[Math.sin(a)*.38,.03,Math.cos(a)*.38],[0,.88,0],.045,wood)}beam(p,[-.39,.90,.2],[.39,1.32,-.19],.10,brass);E(p,.39,1.32,-.19,.12,.12,.12,glass);break;
   case 27:C(p,.58,.15,0,.075,0,stoneMat);C(p,.52,.07,0,.175,0,water);C(p,.09,.76,0,.43,0,stoneMat);C(p,.32,.085,0,.81,0,brass);E(p,0,.91,0,.12,.23,.12,water);break;
   case 29:B(p,.55,.17,.55,0,.085,0,stoneMat);C(p,.18,.55,0,.44,0,stoneMat);E(p,0,.94,0,.26,.29,.19,white);E(p,0,1.29,0,.15,.20,.15,white);break;
   case 30:C(p,.14,.10,0,1.45,0,brass);C(p,.026,.48,0,1.19,0,brass);ring(p,.34,0,.93,0,brass,Math.PI/2);for(let j=0;j<6;j++){const a=j*Math.PI/3;beam(p,[0,1.02,0],[Math.cos(a)*.34,.94,Math.sin(a)*.34],.024,brass);E(p,Math.cos(a)*.34,1.01,Math.sin(a)*.34,.064,.11,.064,white)}break;
   case 31:B(p,.92,1.22,.035,0,.73,0,cloth);for(let j=0;j<4;j++)B(p,.70,.055,.042,0,.28+j*.27,.025,linen);B(p,1.01,.07,.08,0,1.38,0,wood);break;
   default:tabletop(.7,.5,.5)
  }
  if(n>=4&&i!==8&&i!==30){const bounds=new T.Box3().setFromObject(p),w=bounds.getSize(new T.Vector3()).x;B(p,Math.max(.15,w*.7),.018,.034,0,Math.max(.10,bounds.min.y+.12),bounds.max.z+.013,brass)}
  return p
 }
 function setSize(w,h){if(ww!==w||hh!==h){renderer.setSize(w,h,false);ww=w;hh=h}}
 function animateFountain(now){if(!extFountain.length)return false;const tick=Math.floor(now/110);if(tick===extWaterTick)return false;extWaterTick=tick;for(const f of extFountain){const t=(now/900+f.j/8)%1;f.o.position.set(f.x+Math.cos(f.angle)*t*.25,.69+Math.sin(t*Math.PI)*.21,f.z+Math.sin(f.angle)*t*.25)}return true}
 function exterior(v,yaw,winter=false,pitch=Math.asin(16/31),pixels=768){
  if(disposed)return null;pixels=Math.max(768,Math.min(2048,Math.round(pixels)||768));const key=v.stage+':'+v.wall+':'+v.roof+':'+(v.upgradeLevel||0);
  if(key!==extKey){external(v,winter);extKey=key;extYaw=NaN}
  if(animateFountain(performance.now())||pixels!==extSize||Math.abs(yaw-extYaw)>.0005||Math.abs(pitch-extPitch)>.0005||!Number.isFinite(extYaw)||extWinter!==winter){const a=yaw+Math.PI/4,e=pitch,r=20;extCam.position.set(r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a));extCam.lookAt(0,0,0);extSnow.visible=winter;if(extCanvas.width!==pixels)extCanvas.width=extCanvas.height=pixels;setSize(pixels,pixels);renderer.render(extScene,extCam);extCtx.clearRect(0,0,pixels,pixels);extCtx.drawImage(renderer.domElement,0,0);extYaw=yaw;extPitch=pitch;extSize=pixels;extWinter=winter}return extCanvas
 }
 function card(i,n,t){if(!n||disposed)return null;const key=[i,n,t].join(':');if(cardCache.has(key))return cardCache.get(key);
  cardRoot.clear();cardRoot.add(furniture(i,n,t));setSize(360,220);renderer.render(cardScene,cardCam);const img=renderer.domElement.toDataURL('image/png');cardCache.set(key,img);cardRoot.clear();if(cardCache.size>100)cardCache.delete(cardCache.keys().next().value);return img
 }
 function mountExterior(host,info,winter=false){
  if(disposed)return null;
  let dead=false,raf=0,yaw=.78,pitch=.50,zoom=1,drag=null,pinch=0;
  const pointers=new Map(),canvas=document.createElement('canvas');canvas.width=960;canvas.height=600;canvas.className='tf2HousePreview tf2HouseOrbit';canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Осмотр дома: перетаскивание для поворота, колесо для приближения');
  const controls=document.createElement('div');controls.className='tf2HouseOrbitControls';
  const reset=document.createElement('button');reset.type='button';reset.textContent='⟳ Сбросить вид';
  const hint=document.createElement('span');hint.textContent='Потяни дом для вращения · колесо или два пальца для масштаба';
  controls.append(reset,hint);host.replaceChildren(canvas,controls);
  const g=canvas.getContext('2d'),cam=new T.PerspectiveCamera(35,960/600,.1,120);
  const refreshModel=()=>{const key=info.stage+':'+info.wall+':'+info.roof+':'+(info.upgradeLevel||0);if(key!==extKey){external(info,winter);extKey=key;extYaw=NaN}extSnow.visible=winter;extWinter=winter};
  function render(){raf=0;if(dead||disposed||!host.isConnected)return;refreshModel();animateFountain(performance.now());extRoot.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(extRoot),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());center.y*=.87;
   const radius=Math.max(2.4,Math.hypot(size.x,size.y,size.z)*.5),dist=radius/(Math.tan(cam.fov*Math.PI/360))*1.12*zoom;
   cam.position.set(center.x+dist*Math.cos(pitch)*Math.sin(yaw),center.y+dist*Math.sin(pitch),center.z+dist*Math.cos(pitch)*Math.cos(yaw));cam.lookAt(center);cam.updateMatrixWorld(true);
   setSize(960,600);renderer.render(extScene,cam);g.clearRect(0,0,960,600);g.drawImage(renderer.domElement,0,0);if(extFountain.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)schedule()
  }
  function schedule(){if(!raf&&!dead)raf=requestAnimationFrame(render)}
  function resetView(){yaw=.78;pitch=.50;zoom=1;schedule()}
  function down(e){if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return;e.preventDefault();e.stopPropagation();canvas.focus({preventScroll:true});pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   try{canvas.setPointerCapture(e.pointerId)}catch{};drag=pointers.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;if(pointers.size===2){let [a,b]=pointers.values();pinch=Math.hypot(a.x-b.x,a.y-b.y)}}
  function move(e){if(!pointers.has(e.pointerId))return;e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size>=2){let [a,b]=pointers.values(),dist=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>8&&dist>8)zoom=Math.max(.70,Math.min(1.65,zoom*pinch/dist));pinch=dist}
   else if(drag){yaw-=(e.clientX-drag.x)*.012;pitch=Math.max(.15,Math.min(1.24,pitch+(e.clientY-drag.y)*.009));drag.x=e.clientX;drag.y=e.clientY}
   schedule()
  }
  function end(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(canvas.hasPointerCapture?.(e.pointerId))try{canvas.releasePointerCapture(e.pointerId)}catch{};if(pointers.size===1){const [id,p]=pointers.entries().next().value;drag={id,...p}}else drag=null;pinch=0}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.70,Math.min(1.65,zoom*Math.exp(e.deltaY*.0012)));schedule()},{passive:false});
  canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();yaw+=(e.key==='ArrowLeft'?-.20:.20);schedule()}else if(e.key.toLowerCase()==='r'){e.preventDefault();resetView()}});reset.onclick=resetView;render();
  return {host,reset:resetView,dispose(){dead=true;cancelAnimationFrame(raf);pointers.clear()}}
 }
 function mountRoom(host,info,items,positions,savePose,options={}){
  if(disposed)return null;
  const room=Math.max(1,Math.min(3,Number(options.room)||1)),count=Math.max(room,Math.min(3,Number(options.count)||room));
  const scene=new T.Scene(),root=new T.Group();scene.add(root);const sun=lighting(scene,6);
  const type=info.type|0,wall=M(room===1?(info.wall||'#a99880'):room===2?0xa9b8a0:0xc2b09b,type<4?woodMap:plasterMap),floor=M(room===2?0xb7a17c:room===3?0x967851:type<5?0x997450:0xc2a37d,woodMap),trim=M(0x6c523e,woodMap);
  B(root,8.0,.22,6.5,0,-.11,0,soil);B(root,8.0,.035,6.5,0,.006,0,floor);for(let j=0;j<25;j++)B(root,8.0,.008,.015,0,.03,-3.18+j*.26,trim);
  B(root,8,1.12,.15,0,.56,-3.25,wall);B(root,.15,1.12,6.5,-4,.56,0,wall);B(root,8,.07,.22,0,1.16,-3.25,trim);B(root,.22,.07,6.5,-4,1.16,0,trim);B(root,8,.11,.10,0,.055,-3.14,trim);
  for(const x of [-2,1.7])windowAt(root,x,.63,-3.14,0,.75,.53,white,false);
  // Architectural doorway and trim distinguish the additional rooms.
  if(room>1){B(root,.78,1.06,.08,2.95,.56,-3.14,trim);B(root,.62,.94,.045,2.95,.51,-3.08,M(0xa18562,woodMap));C(root,.028,.04,3.15,.58,-3.03,brass,Math.PI/2)}
  const objects=[],byName=new Map(),canvas=document.createElement('canvas');canvas.width=960;canvas.height=600;canvas.className='tf2RoomCanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','Комната '+room+'. Перетащите установленный предмет, чтобы изменить положение.');host.append(canvas);const g=canvas.getContext('2d');
  const label=document.createElement('p');label.textContent='Выбери предмет и перетащи его. R — повернуть.';label.className='tf2RoomStatus';
  const controls=document.createElement('div');controls.className='tf2RoomTools';const rotate=document.createElement('button');rotate.type='button';rotate.textContent='⟳ Повернуть предмет';rotate.disabled=true;
  const choose=document.createElement('select');choose.setAttribute('aria-label','Выбрать предмет');let placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Выбрать предмет';choose.append(placeholder);
  const moveTo=document.createElement('select');moveTo.setAttribute('aria-label','Перенести выбранный предмет');let empty=document.createElement('option');empty.value='';empty.textContent='Перенести в комнату…';moveTo.append(empty);
  for(let i=1;i<=count;i++)if(i!==room){let opt=document.createElement('option');opt.value=String(i);opt.textContent='Комната '+i;moveTo.append(opt)}
  moveTo.disabled=true;controls.append(choose,rotate);if(count>1)controls.append(moveTo);controls.append(label);host.append(controls);
  const cam=new T.OrthographicCamera(-6.20,6.20,3.875,-3.875,.1,60);cam.position.set(10,12,12);cam.lookAt(0,.22,0);cam.updateMatrixWorld(true);
  for(const it of items){if(!it.level)continue;const p=furniture(it.index,it.level,type);p.userData.name=it.name;
   const box=new T.Box3().setFromObject(p),dim=box.getSize(new T.Vector3()),max=Math.max(dim.x,dim.z,dim.y*.7),scale=Math.min(1,1.13/Math.max(.05,max));p.scale.setScalar(scale);
   const v=positions[it.name],col=objects.length%6,row=Math.floor(objects.length/6);
   p.position.set(v?.x??(-3.1+col*1.24),.036,v?.z??(-2.6+row*1.02));p.rotation.y=v?.rotation||0;root.add(p);objects.push(p);byName.set(it.name,p);
   // A slightly padded invisible picking volume also handles stools, narrow lamps and flat rugs.
   p.userData.footprint={size:dim.clone(),center:box.getCenter(new T.Vector3())};
   p.userData.pickLocal={size:new T.Vector3(Math.max(.45,dim.x+.12),Math.max(.27,dim.y+.08),Math.max(.45,dim.z+.12)),center:box.getCenter(new T.Vector3())};
   let opt=document.createElement('option');opt.value=it.name;opt.textContent=it.name;choose.append(opt)
  }
  // The actual projected furniture footprint is checked at every step. A blocked
  // drag slides along the free axis instead of jumping through other furniture.
  function footprint(o,x=o.position.x,z=o.position.z,angle=o.rotation.y){
   const f=o.userData.footprint,sc=o.scale.x,c=Math.cos(angle),sn=Math.sin(angle),xx=x+(f.center.x*c+f.center.z*sn)*sc,zz=z+(-f.center.x*sn+f.center.z*c)*sc;
   const hx=(Math.abs(c)*f.size.x+Math.abs(sn)*f.size.z)*sc/2,hz=(Math.abs(sn)*f.size.x+Math.abs(c)*f.size.z)*sc/2;
   return {x1:xx-hx,x2:xx+hx,z1:zz-hz,z2:zz+hz}
  }
  function fits(o,x,z,angle=o.rotation.y,others=objects){
   const a=footprint(o,x,z,angle),gap=.035;
   if(a.x1< -3.90||a.x2>3.90||a.z1< -3.12||a.z2>3.12)return false;
   return !others.some(p=>{if(p===o)return false;const b=footprint(p);return a.x1<b.x2+gap&&a.x2>b.x1-gap&&a.z1<b.z2+gap&&a.z2>b.z1-gap})
  }
  const placed=[],repairs={};
  for(const obj of objects){
   if(!fits(obj,obj.position.x,obj.position.z,obj.rotation.y,placed)){
    let best=null,dist=Infinity;
    for(let z=-2.8;z<=2.8001;z+=.20)for(let x=-3.55;x<=3.5501;x+=.20)if(fits(obj,x,z,obj.rotation.y,placed)){let d=(x-obj.position.x)**2+(z-obj.position.z)**2;if(d<dist){dist=d;best={x,z}}}
    if(!best){ // Dense legacy rooms: reduce this display scale only until a valid location exists.
     for(let q=0;q<5&&!best;q++){obj.scale.multiplyScalar(.86);for(let z=-2.8;z<=2.8001;z+=.20)for(let x=-3.55;x<=3.5501;x+=.20)if(fits(obj,x,z,obj.rotation.y,placed)){let d=(x-obj.position.x)**2+(z-obj.position.z)**2;if(d<dist){dist=d;best={x,z}}}}
    }
    if(best){obj.position.x=best.x;obj.position.z=best.z;repairs[obj.userData.name]={room,x:best.x,z:best.z,rotation:obj.rotation.y}}
   }placed.push(obj)
  }
  if(Object.keys(repairs).length&&typeof options.repair==='function'){const result=options.repair(repairs);if(result?.ok)Object.assign(positions,repairs)}
  function moveSafely(o,x,z){
   x=Math.max(-3.55,Math.min(3.55,x));z=Math.max(-2.8,Math.min(2.8,z));
   const sx=o.position.x,sz=o.position.z,n=Math.max(1,Math.ceil(Math.hypot(x-sx,z-sz)/.07));
   for(let j=1;j<=n;j++){const xx=sx+(x-sx)*j/n,zz=sz+(z-sz)*j/n;
    if(Math.abs(xx-o.position.x)<=.09&&Math.abs(zz-o.position.z)<=.09&&fits(o,xx,zz)){o.position.x=xx;o.position.z=zz}
    else {if(Math.abs(xx-o.position.x)<=.09&&fits(o,xx,o.position.z))o.position.x=xx;if(Math.abs(zz-o.position.z)<=.09&&fits(o,o.position.x,zz))o.position.z=zz}
   }
   o.updateMatrixWorld(true);return Math.abs(o.position.x-sx)+Math.abs(o.position.z-sz)>.0001
  }
  let selected=null,drag=null,dirty=true,dead=false,raf=0;
  const markerG=new T.RingGeometry(.43,.48,32),marker=new T.Mesh(markerG,M(0xe2bc63));marker.rotation.x=-Math.PI/2;marker.position.y=.045;marker.visible=false;root.add(marker);
  function redraw(){raf=0;if(dead||disposed||!host.isConnected||!dirty)return;dirty=false;scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);setSize(960,600);renderer.render(scene,cam);g.clearRect(0,0,960,600);g.drawImage(renderer.domElement,0,0)}
  function requestDraw(){dirty=true;if(!raf)raf=requestAnimationFrame(redraw)}
  function select(o){selected=o;marker.visible=!!o;rotate.disabled=!o;moveTo.disabled=!o;moveTo.value='';choose.value=o?.userData.name||'';
   if(o){marker.position.x=o.position.x;marker.position.z=o.position.z;label.textContent=o.userData.name+' — перетащи или поверни'}else label.textContent=objects.length?'Выбери предмет и перетащи его. R — повернуть.':'Комната пока пуста. Установи предмет или перенеси его из другой комнаты.';requestDraw()}
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.035);
  function rayAt(e){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return false;scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam);return true}
  function pick(){
   for(const hit of ray.intersectObjects(objects,true)){let obj=hit.object;while(obj&&!objects.includes(obj))obj=obj.parent;if(obj)return obj}
   let best=null,dist=Infinity;
   for(const obj of objects){const local=obj.userData.pickLocal,inv=new T.Matrix4().copy(obj.matrixWorld).invert(),localRay=ray.ray.clone().applyMatrix4(inv),half=local.size.clone().multiplyScalar(.5),box=new T.Box3(local.center.clone().sub(half),local.center.clone().add(half));
    const hit=localRay.intersectBox(box,new T.Vector3());if(hit){const world=hit.applyMatrix4(obj.matrixWorld),d=world.distanceTo(ray.ray.origin);if(d<dist){best=obj;dist=d}}
   }return best
  }
  function commit(obj){if(!obj||dead)return;const value={room,x:obj.position.x,z:obj.position.z,rotation:obj.rotation.y};const result=savePose(obj.userData.name,value);if(result?.ok){positions[obj.userData.name]=result.pose||value;label.textContent=obj.userData.name+' · расположение сохранено. Можно двигать снова.'}else label.textContent=result?.error||'Не удалось сохранить';}
  function down(e){if(dead||drag||e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();canvas.focus({preventScroll:true});if(!rayAt(e))return;const picked=pick();
   if(!picked){select(null);return}select(picked);const pt=ray.ray.intersectPlane(plane,new T.Vector3());if(!pt)return;drag={id:e.pointerId,obj:picked,x:picked.position.x-pt.x,z:picked.position.z-pt.z,before:picked.position.clone(),moved:false};try{canvas.setPointerCapture(e.pointerId)}catch{}
  }
  function move(e){if(!drag||drag.id!==e.pointerId)return;e.preventDefault();if(!rayAt(e))return;const pt=ray.ray.intersectPlane(plane,new T.Vector3());if(!pt)return;const o=drag.obj;const moved=moveSafely(o,pt.x+drag.x,pt.z+drag.z);marker.position.x=o.position.x;marker.position.z=o.position.z;drag.moved=drag.moved||moved;if(!moved)label.textContent='Занято — перемести предмет в свободное место';requestDraw()}
  function up(e){if(!drag||drag.id!==e.pointerId)return;const state=drag;drag=null; // Clear first, including capture loss, before save callbacks refresh UI.
   if(canvas.hasPointerCapture?.(e.pointerId))try{canvas.releasePointerCapture(e.pointerId)}catch{}
   if(e.type==='pointercancel'){state.obj.position.copy(state.before);state.obj.updateMatrixWorld(true);select(state.obj)}
   else if(state.moved){state.obj.updateMatrixWorld(true);commit(state.obj);requestDraw()}
  }
  function turn(){if(!selected||drag)return false;const angle=(selected.rotation.y+Math.PI/4)%(2*Math.PI);if(!fits(selected,selected.position.x,selected.position.z,angle)){label.textContent='Недостаточно места для поворота';return false}selected.rotation.y=angle;selected.updateMatrixWorld(true);requestDraw();commit(selected);return true}
  function nudge(dx,dz){if(!selected||drag)return false;if(!moveSafely(selected,selected.position.x+dx,selected.position.z+dz)){label.textContent='Это место занято';return false}marker.position.x=selected.position.x;marker.position.z=selected.position.z;requestDraw();commit(selected);return true}
  choose.onchange=()=>select(byName.get(choose.value)||null);
  moveTo.onchange=()=>{if(!selected||!moveTo.value)return;const dest=Number(moveTo.value),r=options.transfer?.(selected.userData.name,dest);if(!r?.ok){label.textContent=r?.error||'Не удалось перенести';moveTo.value=''}};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
  canvas.addEventListener('keydown',e=>{if(e.defaultPrevented)return;const k=e.code||e.key;if(k==='KeyR'||e.key.toLowerCase()==='r'){e.preventDefault();turn()}else if(selected&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();nudge(e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0,e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0)}});
  rotate.onclick=turn;redraw();if(!objects.length)select(null);
  return {host,redraw,turn,nudge,dispose(){dead=true;cancelAnimationFrame(raf);drag=null;sun.shadow.map?.dispose();markerG.dispose();scene.clear()}}
 }
 return {logicalSize,exterior,card,mountExterior,mountRoom,dispose(){if(disposed)return;disposed=true;clearExt();extSun.shadow.map?.dispose();cardSun.shadow.map?.dispose();for(const r of owned)r.dispose?.();renderer.dispose()}}
}
