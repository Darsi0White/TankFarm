/* Original TankFarm award reliefs, rendered once and shared by every award year. */
import * as T from './three.module.js';

export function renderMedals(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);renderer.setSize(540,660,false);renderer.setClearColor(0,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
 const camera=new T.OrthographicCamera(-1.88,1.88,2.30,-2.30,.1,50);camera.position.set(1.0,1.40,13);camera.lookAt(0,.27,0);
 // A neutral studio reflection map for the polished cast metal.
 const env=document.createElement('canvas');env.width=512;env.height=256;
 const e=env.getContext('2d'),g=e.createLinearGradient(0,0,0,256);g.addColorStop(0,'#e1e9ed');g.addColorStop(.50,'#647786');g.addColorStop(1,'#a5a29b');e.fillStyle=g;e.fillRect(0,0,512,256);
 e.fillStyle='#fff4dc';e.fillRect(42,25,55,167);e.fillStyle='#edf6ff';e.fillRect(267,18,24,189);e.fillStyle='#f9f6ec';e.fillRect(348,48,70,94);
 const envTex=new T.CanvasTexture(env);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromEquirectangular(envTex);
 const fabric=document.createElement('canvas');fabric.width=fabric.height=128;
 const f=fabric.getContext('2d');f.fillStyle='#ddd';f.fillRect(0,0,128,128);
 for(let i=0;i<128;i++){f.fillStyle=i%4===0?'#aaa':i%4===1?'#f0f0f0':'#d6d6d6';f.fillRect(i,0,1,128)}
 for(let i=0;i<128;i+=4){f.fillStyle='#fff2';f.fillRect(0,i,128,1)}
 const weave=new T.CanvasTexture(fabric);weave.colorSpace=T.SRGBColorSpace;weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(2,2);
 function make(kind){
  const love=kind==='love',scene=new T.Scene(),root=new T.Group();scene.add(root);scene.environment=environment.texture;scene.environmentIntensity=.95;
  scene.add(new T.HemisphereLight(0xfff1de,0x596a76,1.45));
  function light(color,intensity,x,y,z){let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
  light(0xffe6c1,3.8,-3,6,6);light(0xbdd9ff,1.65,5,1,3);light(0xffe6be,2,1,-1,-5);
  const materials=[];
  const mat=(color,metalness=0,roughness=.45,map=null)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,map});materials.push(m);return m};
  const gold=mat(love?0xe9a76b:0xe5b050,.83,.26),goldLight=mat(love?0xffd0ac:0xffdc83,.73,.23),dark=mat(love?0xa35547:0x9d6026,.76,.36);
  const enamel=mat(love?0x53203f:0x193c32,.25,.24),r1=mat(love?0xb22d58:0x972d32,.04,.84,weave),r2=mat(love?0x66356e:0x22466c,.04,.84,weave),r3=mat(love?0xdb6995:0xc55350,0,.78,weave),stitch=mat(0xe4c89d,.15,.65);
  const group=(parent,x=0,y=0,z=0)=>{let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o};
  const mesh=(parent,geo,m,x=0,y=0,z=0)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o};
  const poly=p=>{let sh=new T.Shape();p.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return sh};
  const extr=(parent,sh,m,z=0,depth=.055,bevel=.022)=>mesh(parent,new T.ExtrudeGeometry(sh,{depth,bevelEnabled:bevel>0,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:32}),m,0,0,z);
  const disk=(parent,r,h,m,z)=>{let o=mesh(parent,new T.CylinderGeometry(r,r,h,96),m,0,0,z);o.rotation.x=Math.PI/2;return o};
  const torus=(parent,r,t,m,z,x=0,y=0)=>mesh(parent,new T.TorusGeometry(r,t,12,96),m,x,y,z);
  const ball=(parent,r,m,x,y,z)=>mesh(parent,new T.SphereGeometry(r,18,12),m,x,y,z);
  const box=(parent,w,h,d,m,x,y,z)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function line(parent,a,b,r,m,z){const v=new T.Vector3(b[0]-a[0],b[1]-a[1],0),o=mesh(parent,new T.CylinderGeometry(r,r,v.length(),12),m,(a[0]+b[0])/2,(a[1]+b[1])/2,z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
  function star(parent,r,x,y,z,m){let p=[];for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,k=i%2?r*.43:r;p.push([Math.cos(a)*k,Math.sin(a)*k])}let o=extr(parent,poly(p),m,z,.06,.018);o.position.x=x;o.position.y=y;return o}
  function leaf(parent,x,y,a,scale,m){let sh=new T.Shape();sh.moveTo(0,-.15);sh.quadraticCurveTo(-.13,-.01,0,.17);sh.quadraticCurveTo(.12,-.01,0,-.15);let o=extr(parent,sh,m,.29,.038,.011);o.position.x=x;o.position.y=y;o.rotation.z=a;o.scale.setScalar(scale)}
  // Two woven ribbons with raised stitching and a polished metal clasp.
  extr(root,poly([[-1.02,2.24],[-.13,2.24],[.24,1.08],[-.35,.86]]),r1,-.18,.075,.025);
  extr(root,poly([[.13,2.24],[1.02,2.24],[.35,.86],[-.24,1.08]]),r2,-.21,.075,.025);
  extr(root,poly([[-.87,2.22],[-.70,2.22],[-.21,1.03],[-.34,.97]]),r3,-.063,.014,.006);
  for(let i=0;i<22;i++){let t=i/21;for(let sign of [-1,1]){let x=sign*(.94-(.94-.36)*t),y=2.2-1.17*t;let o=box(root,.04,.024,.015,stitch,x,y,-.066);o.rotation.z=sign*.47}}
  box(root,2.16,.135,.12,dark,0,2.27,-.11);box(root,2.14,.074,.12,goldLight,0,2.31,-.035);
  torus(root,.22,.07,goldLight,-.04,0,1.04);box(root,.27,.25,.13,gold,0,.94,.045);
  // Cast metal body, stepped polished rim and glossy enamel.
  const med=group(root,0,-.50,.03);
  disk(med,1.43,.22,dark,0);disk(med,1.40,.22,gold,.045);disk(med,1.34,.09,goldLight,.17);disk(med,1.22,.065,dark,.222);disk(med,1.155,.068,enamel,.251);
  torus(med,1.355,.051,goldLight,.22);torus(med,1.215,.034,gold,.269);torus(med,1.145,.021,goldLight,.284);
  for(let i=0;i<72;i++){let a=i*Math.PI/36;let o=box(med,.039,.10,.118,i%6===0?goldLight:dark,Math.cos(a)*1.411,Math.sin(a)*1.411,-.005);o.rotation.z=a-Math.PI/2}
  for(let i=0;i<44;i++){let a=i*Math.PI*2/44;ball(med,i%5===0?.025:.014,goldLight,Math.cos(a)*1.285,Math.sin(a)*1.285,.28)}
  for(let sign of [-1,1])for(let i=0;i<5;i++){let a=(216+i*12)*Math.PI/180,x=sign*Math.abs(Math.cos(a))*.88,y=Math.sin(a)*.94;leaf(med,x,y,sign*(-.45-i*.13),.71,goldLight);leaf(med,x*1.06,y+.105,sign*(.65-i*.10),.57,gold)}
  if(love){
   function heart(s){let sh=new T.Shape();sh.moveTo(0,-.69*s);sh.bezierCurveTo(-.18*s,-.48*s,-.90*s,-.04*s,-.90*s,.35*s);sh.bezierCurveTo(-.90*s,.78*s,-.35*s,.87*s,0,.43*s);sh.bezierCurveTo(.35*s,.87*s,.90*s,.78*s,.90*s,.35*s);sh.bezierCurveTo(.90*s,-.04*s,.18*s,-.48*s,0,-.69*s);sh.closePath();return sh}
   extr(med,heart(.93),goldLight,.288,.095,.044);extr(med,heart(.83),mat(0xb82a60,.35,.22),.39,.10,.045);
   let shine=mesh(med,new T.SphereGeometry(1,24,16),mat(0xf491b0,.14,.27),-.38,.36,.545);shine.scale.set(.12,.23,.023);shine.rotation.z=-.42;
   line(med,[-.88,-.65],[.82,.79],.035,goldLight,.61);extr(med,poly([[.90,.87],[.56,.76],[.78,.53]]),goldLight,.58,.063,.018);
   for(let i=0;i<3;i++){let x=-.82+i*.11,y=-.60+i*.093;line(med,[x,y],[x-.025,y+.18],.019,gold,.61);line(med,[x,y],[x+.19,y-.055],.019,gold,.61)}
   star(med,.105,-.73,.69,.32,goldLight);star(med,.08,.70,-.47,.33,goldLight);
  }else{
   const pineBack=mat(0x075238,.22,.32),pine=mat(0x16875a,.18,.27),pineLight=mat(0x46aa6d,.13,.35),snow=mat(0xe8f5ee,.06,.38);
   extr(med,poly([[-.10,-.78],[.10,-.78],[.10,-.52],[-.10,-.52]]),gold,.29,.07,.022);
   function tier(w,top,bottom,z,m){
    extr(med,poly([[0,top],[-w*.38,(top+bottom)/2],[-w*.48,bottom+.07],[-w*.23,bottom+.025],[0,bottom],[w*.23,bottom+.025],[w*.48,bottom+.07],[w*.38,(top+bottom)/2]]),pineBack,z,.075,.025);
    extr(med,poly([[0,top-.035],[-w*.37,(top+bottom)/2],[-w*.43,bottom+.1],[0,bottom+.045],[w*.43,bottom+.1],[w*.37,(top+bottom)/2]]),m,z+.067,.045,.02);
    extr(med,poly([[0,top-.045],[-w*.27,top-(top-bottom)*.55],[-w*.08,top-(top-bottom)*.48],[0,top-(top-bottom)*.58],[w*.09,top-(top-bottom)*.48],[w*.27,top-(top-bottom)*.55]]),snow,z+.115,.02,.012)
   }
   tier(1.46,.17,-.62,.29,pine);tier(1.14,.48,-.20,.365,pineLight);tier(.79,.74,.19,.44,pine);
   const ruby=mat(0xb02c37,.34,.19),ice=mat(0x67b9d1,.31,.23);
   for(let [x,y,z,m] of [[-.35,-.38,.49,ruby],[.34,-.38,.49,goldLight],[.01,-.54,.48,ice],[-.22,-.04,.55,goldLight],[.23,-.03,.55,ruby],[0,.31,.62,ruby]])ball(med,.066,m,x,y,z);
   star(med,.22,0,.81,.55,goldLight);
  }
  renderer.render(scene,camera);
  const canvas=document.createElement('canvas');canvas.width=540;canvas.height=660;canvas.getContext('2d').drawImage(renderer.domElement,0,0);
  scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()});materials.forEach(m=>m.dispose());
  return canvas;
 }
 try{return {winter:make('winter'),love:make('love')}}finally{weave.dispose();environment.dispose();envTex.dispose();pmrem.dispose();renderer.dispose();renderer.forceContextLoss()}
}
