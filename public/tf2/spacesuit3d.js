import * as T from './three.module.js';

// Original modular suit with procedural fabric, machined fittings and a reflective visor.
const C=(v)=>new T.Color(v);
export function createSuitModel(parts=[0,1,2,3,4], fabricTexture=null){
 const root=new T.Group(),owned=new Set(parts),mat={
  fabric:new T.MeshStandardMaterial({color:'#e4e6df',roughness:.88,map:fabricTexture}),
  lining:new T.MeshStandardMaterial({color:'#969e9c',roughness:.92,map:fabricTexture}),
  white:new T.MeshStandardMaterial({color:'#f0f0e9',roughness:.39,metalness:.08}),
  plastic:new T.MeshStandardMaterial({color:'#d2dbd8',roughness:.55}),
  dark:new T.MeshStandardMaterial({color:'#23343d',roughness:.65}),
  graphite:new T.MeshStandardMaterial({color:'#454f54',roughness:.7,metalness:.24}),
  silver:new T.MeshStandardMaterial({color:'#9aaeb5',roughness:.28,metalness:.8}),
  gold:new T.MeshStandardMaterial({color:'#d4a84e',roughness:.17,metalness:.86,envMapIntensity:1.55}),
  amber:new T.MeshStandardMaterial({color:'#d78b37',roughness:.48}),
  red:new T.MeshStandardMaterial({color:'#b5523b',roughness:.55}),
  blue:new T.MeshStandardMaterial({color:'#416f8a',roughness:.58}),
  glass:new T.MeshStandardMaterial({color:'#203a50',roughness:.19,metalness:.48}),
  led:new T.MeshStandardMaterial({color:'#9de7ef',emissive:'#5ed9ee',emissiveIntensity:1.7,roughness:.3}),
  stand:new T.MeshStandardMaterial({color:'#263946',metalness:.6,roughness:.42}),
 };
 const mesh=(g,geo,m,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a};
 const grp=(g,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);g.add(a);return a};
 const sphGeo=new T.SphereGeometry(1,40,28),boxGeo=new T.BoxGeometry(1,1,1);
 const ell=(g,m,x,y,z,sx,sy,sz)=>{let o=mesh(g,sphGeo,m,x,y,z);o.scale.set(sx,sy,sz);return o};
 const box=(g,m,x,y,z,w,h,d)=>{let o=mesh(g,boxGeo,m,x,y,z);o.scale.set(w,h,d);return o};
 const cyl=(g,m,x,y,z,rt,rb,h,s=48)=>mesh(g,new T.CylinderGeometry(rt,rb,h,s),m,x,y,z);
 const tor=(g,m,x,y,z,r,thick,axis='z')=>{let o=mesh(g,new T.TorusGeometry(r,thick,12,56),m,x,y,z);if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;return o};
 const rounded=(g,m,x,y,z,w,h,d,r=.075)=>{
  r=Math.min(r,w*.23,h*.23,d*.45);
  let s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  let geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r,curveSegments:8});geo.translate(0,0,-(d-2*r)/2);return mesh(g,geo,m,x,y,z)
 };
 const lathe=(g,m,x,y,z,profile,depth=1)=>{let o=mesh(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),m,x,y,z);o.scale.z=depth;return o};
 const pipe=(g,m,points,r=.035)=>{const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)));return mesh(g,new T.TubeGeometry(curve,48,r,12,false),m)};
 const fastener=(g,x,y,z,r=.024)=>{let a=cyl(g,mat.silver,x,y,z,r,r,.015,16);a.rotation.x=Math.PI/2;box(g,mat.dark,x,y,z+.01,r*1.1,.008,.006)};
 const belt=(g,x,y,z,r,depth=1,m=mat.graphite,th=.05)=>{let o=tor(g,m,x,y,z,r,th,'y');o.scale.y=depth;return o};
 function bellows(g,x,y,z,r,h,depth=1){let o=cyl(g,mat.dark,x,y,z,r*.92,r*.92,h);o.scale.z=depth;for(let j=0;j<7;j++){let ring=tor(g,j%2?mat.lining:mat.graphite,x,y-h/2+j*h/6,z,r,.016,'y');ring.scale.y=depth}}
 // Machined exhibit platform: only earned components are present.
 cyl(root,mat.stand,0,-.07,0,1.18,1.24,.15,64);cyl(root,mat.graphite,0,.012,0,1.08,1.18,.065,64);tor(root,mat.led,0,.049,0,1.08,.009,'y');
 for(let i=0;i<16;i++){let a=i*Math.PI/8,part=box(root,mat.silver,1.13*Math.cos(a),.019,1.13*Math.sin(a),.08,.025,.025);part.rotation.y=-a}
 if(owned.has(1)){
  // Pressure torso, layered fabric panels and integrated undergarment.
  lathe(root,mat.fabric,0,1.49,0,[[.27,0],[.34,.08],[.38,.26],[.43,.57],[.40,.82],[.28,.97],[.16,1.0]],.69);
  ell(root,mat.fabric,0,1.49,0,.37,.22,.28);belt(root,0,1.56,0,.365,.72,mat.graphite,.037);belt(root,0,1.62,0,.372,.72,mat.silver,.018);
  rounded(root,mat.white,0,2.08,.30,.64,.65,.16,.085);rounded(root,mat.graphite,0,2.06,.395,.46,.39,.09,.04);
  rounded(root,mat.glass,0,2.17,.449,.28,.13,.025,.018);for(let j=0;j<5;j++)box(root,j<4?mat.led:mat.amber,-.108+j*.054,2.17,.468,.033,.031,.009);
  for(let j=0;j<4;j++){let x=-.138+j*.092;cyl(root,j===0?mat.red:mat.silver,x,2.01,.46,.027,.027,.022,20).rotation.x=Math.PI/2}
  for(let q of [-1,1]){rounded(root,mat.blue,q*.22,2.31,.30,.115,.11,.047,.018);for(let j=0;j<4;j++)fastener(root,q*.19,1.91+j*.12,.452,.012);
   let p=pipe(root,mat.graphite,[[q*.26,2.39,.24],[q*.35,2.17,.32],[q*.33,1.83,.28],[q*.23,1.60,.24]],.035);pipe(root,mat.silver,[[q*.26,2.39,.275],[q*.35,2.17,.355],[q*.33,1.83,.315],[q*.23,1.60,.275]],.008);
   rounded(root,mat.fabric,q*.27,1.75,.267,.18,.20,.10,.045);box(root,mat.graphite,q*.27,1.80,.325,.125,.018,.02);
   // Upper arm and articulated forearm.
   let shoulder=grp(root,q*.43,2.34,0);shoulder.rotation.z=q*.25;ell(shoulder,mat.fabric,0,0,0,.205,.22,.235);rounded(shoulder,mat.white,q*.065,.075,.075,.27,.25,.31,.06);
   lathe(shoulder,mat.fabric,0,-.44,0,[[.13,0],[.167,.05],[.181,.19],[.177,.35],[.14,.42]],.92);
   for(let j=0;j<3;j++)belt(shoulder,0,-.07-j*.08,0,.17,.94,mat.lining,.013);bellows(shoulder,0,-.46,0,.151,.21,.92);
   let arm=grp(shoulder,0,-.54,0);arm.rotation.x=-.13;arm.rotation.z=q*-.045;
   lathe(arm,mat.fabric,0,-.36,0,[[.10,0],[.14,.045],[.155,.17],[.145,.32]],.96);rounded(arm,mat.white,0,-.16,.135,.235,.22,.09,.04);
   belt(arm,0,-.31,0,.125,.96,mat.silver,.021);belt(arm,0,-.35,0,.122,.96,mat.dark,.024);
   // Thighs and shin with knee hard shells and bellows.
   let leg=grp(root,q*.19,1.45,0);leg.rotation.z=q*.055;
   lathe(leg,mat.fabric,0,-.55,0,[[.135,0],[.165,.08],[.18,.30],[.17,.48],[.14,.55]],.99);
   ell(leg,mat.white,0,-.51,.115,.143,.165,.078);bellows(leg,0,-.66,0,.145,.22,1);
   lathe(leg,mat.fabric,0,-1.13,0,[[.105,0],[.145,.08],[.15,.22],[.142,.42]],.96);
   rounded(leg,mat.white,0,-.94,.115,.20,.22,.07,.04);belt(leg,0,-1.10,0,.125,.95,mat.silver,.024);
   for(let k=0;k<6;k++)belt(leg,0,-.95+k*.043,0,.14,.95,mat.lining,.008);
  }
  cyl(root,mat.graphite,0,2.49,0,.24,.25,.12,56);cyl(root,mat.silver,0,2.56,0,.25,.24,.056,56);tor(root,mat.dark,0,2.60,0,.235,.022,'y');
 }
 if(owned.has(0)){
  let g=grp(root,0,2.94,0);
  ell(g,mat.white,0,0,0,.455,.45,.43);ell(g,mat.plastic,0,-.18,.015,.44,.27,.39);
  // Shaped forward-opening visor plus dark seal, outer frame and gold-coated glass.
  let mask=mesh(g,new T.SphereGeometry(1,64,40,.34,Math.PI-.68,.54,1.86),mat.dark,0,.014,.036);mask.scale.set(.459,.425,.443);
  let frame=mesh(g,new T.SphereGeometry(1,64,36,.40,Math.PI-.80,.62,1.70),mat.silver,0,.026,.057);frame.scale.set(.455,.414,.443);
  let visor=mesh(g,new T.SphereGeometry(1,64,40,.47,Math.PI-.94,.69,1.56),mat.gold,0,.04,.078);visor.scale.set(.451,.403,.439);
  cyl(g,mat.dark,0,-.375,0,.263,.247,.080,56);cyl(g,mat.silver,0,-.413,0,.247,.247,.035,56);
  for(let q of [-1,1]){let ear=cyl(g,mat.graphite,q*.421,-.02,0,.115,.115,.075);ear.rotation.z=Math.PI/2;let outer=cyl(g,mat.silver,q*.47,-.02,0,.079,.079,.037);outer.rotation.z=Math.PI/2;tor(g,mat.amber,q*.492,-.02,0,.057,.014,'x');
    rounded(g,mat.white,q*.30,-.31,.225,.15,.13,.09,.039);rounded(g,mat.glass,q*.30,-.31,.278,.081,.055,.021,.01);
    rounded(g,mat.graphite,q*.24,.279,.283,.145,.075,.065,.025);rounded(g,mat.led,q*.24,.279,.319,.088,.035,.01,.009);
  }
  for(let j=0;j<5;j++)box(g,mat.lining,-.09+j*.045,.364,-.13,.027,.012,.09);
  rounded(g,mat.blue,0,-.31,.32,.12,.038,.015,.008);
 }
 if(owned.has(3))for(let q of [-1,1]){
  const g=grp(root,q*.25,.19,.04);rounded(g,mat.white,0,.06,.025,.29,.26,.39,.08);rounded(g,mat.plastic,0,-.035,.13,.32,.17,.50,.07);
  rounded(g,mat.graphite,0,-.108,.14,.34,.087,.52,.025);
  for(let j=0;j<8;j++){box(g,mat.dark,0,-.144,-.08+j*.06,.308,.028,.031);box(g,mat.silver,q*.154,-.075,-.07+j*.059,.015,.036,.034)}
  rounded(g,mat.graphite,0,.047,.23,.27,.09,.095,.025);for(let k=0;k<3;k++)box(g,mat.lining,-.08+k*.08,.09,.256,.039,.037,.04);belt(g,0,.19,-.01,.125,.94,mat.graphite,.027);
 }
 if(owned.has(2))for(let q of [-1,1]){
  let glove=grp(root,q*.695,1.42,.09);glove.rotation.z=q*.20;glove.rotation.x=-.11;belt(glove,0,.14,0,.124,.97,mat.silver,.026);
  ell(glove,mat.fabric,0,.005,.01,.119,.155,.091);rounded(glove,mat.graphite,0,.045,-.066,.15,.16,.045,.03);
  for(let j=0;j<4;j++){let x=-.07+j*.045,y=-.13-Math.sin(j*.9)*.026;ell(glove,mat.fabric,x,y,.015,.032,.087,.034);ell(glove,mat.graphite,x,y-.044,.027,.026,.043,.028);for(let k=0;k<2;k++)box(glove,mat.lining,x,y+.015+k*.025,.047,.046,.010,.012)}
  ell(glove,mat.fabric,-q*.112,-.023,.036,.046,.075,.037).rotation.z=q*.35;ell(glove,mat.graphite,-q*.128,-.068,.049,.035,.040,.032);
 }
 if(owned.has(4)){
  let pack=grp(root,0,1.99,-.35);rounded(pack,mat.white,0,.07,-.12,.83,1.06,.40,.09);rounded(pack,mat.graphite,0,.10,-.35,.67,.87,.10,.05);
  rounded(pack,mat.plastic,0,.31,-.42,.51,.22,.09,.04);for(let j=0;j<10;j++)box(pack,mat.silver,-.207+j*.046,.31,-.48,.018,.17,.021);
  rounded(pack,mat.blue,0,-.04,-.42,.49,.30,.08,.04);for(let k=0;k<2;k++)for(let j=0;j<4;j++)box(pack,k?mat.led:mat.dark,-.16+j*.106,-.03-k*.06,-.47,.065,.017,.007);
  for(let q of [-1,1]){
   cyl(pack,mat.white,q*.40,.02,-.16,.105,.105,.69);ell(pack,mat.silver,q*.40,.37,-.16,.105,.078,.105);ell(pack,mat.silver,q*.40,-.33,-.16,.105,.078,.105);
   for(let y of [-.24,.24])belt(pack,q*.40,y,-.16,.107,1,mat.graphite,.018);
   rounded(pack,mat.amber,q*.25,-.33,-.37,.17,.095,.07,.015);
   for(let j=0;j<4;j++)fastener(pack,q*.27,-.23+j*.17,-.41,.016);
   let curve=[[q*.39,2.30,-.49],[q*.59,2.33,-.07],[q*.29,2.12,.35],[q*.29,1.86,.39]];pipe(root,mat.dark,curve,.055);
   const cv=new T.CatmullRomCurve3(curve.map(v=>new T.Vector3(...v)));for(let k=0;k<22;k++){let p=cv.getPoint(k/21),d=cv.getTangent(k/21),o=tor(root,mat.lining,p.x,p.y,p.z,.053,.009);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d)}
  }
  cyl(pack,mat.silver,.24,.67,-.17,.018,.022,.28,20);ell(pack,mat.red,.24,.83,-.17,.034,.04,.034);
 }
 return root
}
function fabricTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;let g=canvas.getContext('2d');g.fillStyle='#eeeeeb';g.fillRect(0,0,128,128);for(let i=0;i<128;i++){g.fillStyle=i%4===0?'#d2d5d288':'#fff2';g.fillRect(i,0,1,128);g.fillRect(0,i,128,1)}let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(4,4);return tx
}
function studioEnvironment(renderer){
 const env=document.createElement('canvas');env.width=1024;env.height=512;let ctx=env.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,'#a8c8dd');g.addColorStop(.42,'#364656');g.addColorStop(.57,'#1d2933');g.addColorStop(1,'#737679');ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
 for(const [x,y,w,h,c] of [[65,95,170,155,'#fff5dc'],[460,92,112,220,'#d7f0ff'],[810,175,155,100,'#f3dbb7']]){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.fillStyle='#c9d5d6';ctx.fillRect(x,y+h+6,w,3)}
 const tx=new T.CanvasTexture(env);tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;const gen=new T.PMREMGenerator(renderer);const rt=gen.fromEquirectangular(tx);tx.dispose();gen.dispose();return rt
}
export function mountSpacesuit(host,parts){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 let scene=new T.Scene(),fabric=fabricTexture(),model=createSuitModel(parts,fabric),env=null;scene.add(model);try{env=studioEnvironment(renderer);scene.environment=env.texture}catch(e){console.warn('Suit environment unavailable',e)}
 scene.add(new T.HemisphereLight('#d9f0ff','#6d7279',2.2));
 const light=(color,power,x,y,z)=>{let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)};light('#fff2d6',3.3,4,8,6);light('#98ceff',2.75,-4,4,-3);light('#d8efff',1.45,-4,3,5);
 const camera=new T.PerspectiveCamera(36,1,.1,80);let yaw=.20,pitch=.08,zoom=1,dead=false,drag=null,observer,frame=0;
 const canvas=renderer.domElement;canvas.className='festSuitCanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','Трёхмерная модель скафандра. Перетащи для поворота либо используй стрелки.');host.replaceChildren(canvas);
 function draw(){frame=0;if(dead||!canvas.isConnected)return;let w=Math.max(200,host.clientWidth||480),h=Math.max(280,Math.min(600,w*1.03)),dpr=Math.min(2.4,Math.max(1.5,window.devicePixelRatio||1));renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);canvas.style.width=w+'px';canvas.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();let dist=6.9/zoom;camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,1.74+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);camera.lookAt(0,1.69,0);renderer.render(scene,camera)}
 const update=()=>{if(!dead&&!frame)frame=requestAnimationFrame(draw)};
 const down=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)};
 const move=e=>{if(!drag||e.pointerId!==drag.id)return;yaw+=(e.clientX-drag.x)*.011;pitch=Math.max(-.35,Math.min(.6,pitch+(e.clientY-drag.y)*.007));drag.x=e.clientX;drag.y=e.clientY;update()};
 const up=()=>drag=null,key=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')yaw-=.26;if(e.key==='ArrowRight')yaw+=.26;if(e.key==='ArrowUp')pitch=Math.min(.6,pitch+.10);if(e.key==='ArrowDown')pitch=Math.max(-.35,pitch-.10);update()};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);canvas.addEventListener('keydown',key);if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(update);observer.observe(host)}update();
 return {rotate(delta){yaw+=delta;update()},zoom(delta){zoom=Math.max(.85,Math.min(1.6,zoom+delta));update()},reset(){yaw=.20;pitch=.08;zoom=1;update()},dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer?.disconnect();const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material)});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());fabric.dispose();env?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}}
}
