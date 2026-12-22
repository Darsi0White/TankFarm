/* TankFarm — original stylized modular railway dioramas, in the estate's studio-lit 3D style. */
import * as T from './tf2/three.module.js';

const palette=['#315b53','#426579','#924d3c','#4f6551','#34556e','#827344','#783d3f','#517771','#335f80','#a17543','#56654a','#747e8a'];
const wagonPaint={box:'#9d6243',open:'#526c74',tank:'#c3c4b4',grain:'#c6a25c',flat:'#526b57',container:'#527b93',cold:'#d9ddd7',wood:'#926143',animal:'#a87355',mail:'#a14e4b',pass:'#467b8d',platz:'#68886c',coupe:'#77658f',lux:'#b39a61',restaurant:'#964e4d'};
const caches={g:new Map(),m:new Map()};
const M=(color,metalness=.1,roughness=.53,emissive=0)=>{const k=[color,metalness,roughness,emissive].join();if(!caches.m.has(k))caches.m.set(k,new T.MeshStandardMaterial({color,metalness,roughness,emissive:emissive?color:0,emissiveIntensity:emissive}));return caches.m.get(k)};
const G=(k,create)=>{if(!caches.g.has(k))caches.g.set(k,create());return caches.g.get(k)};
const dark=()=>M('#293438',.5,.5), steel=()=>M('#a0a9a8',.63,.32), iron=()=>M('#4f5553',.55,.55), brass=()=>M('#d4ad63',.5,.32), glass=()=>M('#416070',.3,.16), windowLight=()=>M('#eac486',.08,.44,.12), rubber=()=>M('#242c2e',.05,.82), plank=()=>M('#8d6244',.02,.91), wall=()=>M('#f0d7ae',.01,.8), roof=()=>M('#9d503b',.08,.65);
function put(p,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function box(p,x,y,z,w,h,d,m){const o=put(p,G('cube',()=>new T.BoxGeometry(1,1,1)),m,x,y,z);o.scale.set(w,h,d);return o}
function bevel(p,x,y,z,w,h,d,m,r=.08){
 r=Math.min(r,w*.22,h*.22,d*.22);const k=['bevel',w,h,d,r].join();
 return put(p,G(k,()=>{let s=new T.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();let g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1});g.translate(0,0,-d/2+r);g.computeVertexNormals();return g}),m,x,y,z);
}
function cy(p,x,y,z,r,len,m,axis='y',r2=r,n=32){const o=put(p,G(['cyl',r,r2,len,n].join(),()=>new T.CylinderGeometry(r2,r,len,n)),m,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
function ball(p,x,y,z,r,m,sx=1,sy=1,sz=1){const o=put(p,G('sphere',()=>new T.SphereGeometry(1,20,12)),m,x,y,z);o.scale.set(r*sx,r*sy,r*sz);return o}
function beam(p,a,b,r,m){const d=new T.Vector3(...b).sub(new T.Vector3(...a));let o=cy(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d.length(),m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function profile(p,x,y,z,pts,d,m,bevelSize=.045){const k=['profile',JSON.stringify(pts),d,bevelSize].join();return put(p,G(k,()=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*bevelSize,bevelEnabled:true,bevelSize,bevelThickness:bevelSize,bevelSegments:2,steps:1});g.translate(0,0,-d/2+bevelSize);g.computeVertexNormals();return g}),m,x,y,z)}
function plate(p,x,y,z,w,h,body){bevel(p,x,y,z,w,h,.035,dark(),.012);bevel(p,x,y,z+Math.sign(z)*.022,w*.87,h*.74,.024,body,.007)}
function bolts(p,x,y,z,w,count=5){for(let i=0;i<count;i++)ball(p,x-w/2+w*i/(count-1),y,z,.025,steel(),1,1,.48)}
function wheel(p,x,r,z,spokes=false){let q=new T.Group();q.position.set(x,r+.12,z);p.add(q);cy(q,0,0,0,r,.20,rubber(),'z');cy(q,0,0,Math.sign(z)*.12,r*.88,.06,steel(),'z');cy(q,0,0,Math.sign(z)*.16,r*.72,.055,spokes?dark():iron(),'z');if(spokes){for(let i=0;i<8;i++){const a=i*Math.PI/4;beam(q,[0,0,Math.sign(z)*.21],[Math.cos(a)*r*.77,Math.sin(a)*r*.77,Math.sign(z)*.21],.036,steel())}}cy(q,0,0,Math.sign(z)*.23,r*.25,.09,brass(),'z');return q}
function chassis(p,L,W,positions,r=.36,spokes=false,coupler=1){
 const bottom=2*r+.17;bevel(p,0,bottom+.05,0,L,.23,W,dark(),.045);
 for(let x of positions){bevel(p,x,bottom-.11,0,.62,.22,W*.83,iron(),.045);for(let z of [-W*.36,W*.36]){wheel(p,x,r,z,spokes);cy(p,x,bottom-.14,z*1.17,.085,.20,steel());}}
 for(let x of [-L/2,L/2]){bevel(p,x,bottom+.12,0,.18,.27,W*.94,iron(),.04);for(let z of [-W*.33,W*.33]){beam(p,[x,bottom+.11,z],[x+Math.sign(x)*.20,bottom+.11,z],.05,steel());cy(p,x+Math.sign(x)*.21,bottom+.11,z,.13,.06,dark(),'x')}bevel(p,x+Math.sign(x)*.28,bottom-.02,0,.32,.16,.22,coupler>=8?brass():steel(),.025)}
 return bottom+.17;
}
export function familyOf(id){return id<=20?'steam':id<=50||(id>=70&&id<=73)||id===88||id===89||id===90?'diesel':id>=93?'speed':'electric'}
function level(t,k){return Math.max(1,Number(t.upgrades?.[k])||1)}
export function createLocomotive(t){
 const p=new T.Group(),id=Math.max(1,Math.min(100,t.model||1)),f=familyOf(id),v=id%5,cos=level(t,'cosmetics'),motor=level(t,'engine'),gear=level(t,'gears'),fuel=level(t,'fuel'),brake=level(t,'brakes'),rel=level(t,'reliability'),auto=level(t,'automation');
 const hue=palette[(id*7+Math.floor(id/4))%palette.length],c=M(hue,.25,.40),trim=M(cos>=15?'#ead198':cos>=5?'#b9d1c5':'#e6d5aa',.36,.40);
 const W=f==='speed'?1.66:1.55+v*.055,L=f==='steam'?3.7+(id%10)*.18:f==='speed'?5.15+v*.22:4.15+v*.20+(id%7===0?.8:0),r=f==='steam'?.40+(id%4)*.045:.34;
 const ax=f==='steam'?[-L*.36,-L*.15,L*.10,L*.32]:[-L*.34,-L*.20,L*.20,L*.34],base=chassis(p,L,W,ax,r,f==='steam',level(t,'coupler'));
 if(f==='steam'){
  const cabX=L*.29,boilerR=.50+(id%4)*.035,boilerY=base+boilerR+.17,boilerL=L*.64,boilerX=-L*.125;
  cy(p,boilerX,boilerY,0,boilerR,boilerL,c,'x');for(let i=0;i<4;i++){cy(p,boilerX-boilerL*.44+i*boilerL*.27,boilerY,0,boilerR+.023,.055,cos>=7?brass():iron(),'x')}
  cy(p,-L*.43,boilerY,0,boilerR*.94,.34,dark(),'x');cy(p,-L*.47,boilerY,0,boilerR*.82,.065,steel(),'x');cy(p,-L*.484,boilerY,0,boilerR*.74,.045,dark(),'x');
  cy(p,-L*.50,boilerY,0,.16,.06,steel(),'x');cy(p,-L*.515,boilerY,0,.105,.05,M('#fff1bd',.07,.2,.7),'x');beam(p,[-L*.51,boilerY-.19,0],[-L*.51,boilerY-.29,0],.035,brass());
  cy(p,-L*.32,boilerY+boilerR+.18,0,.135,.38+motor*.014,dark(),'y',.16);cy(p,-L*.32,boilerY+boilerR+.40+motor*.007,0,.218,.10,iron());
  for(let i=0;i<2+Math.floor(motor/8);i++)ball(p,-L*.10+i*.32,boilerY+boilerR,0,.20,cos>=5?brass():c,.86,1.15,.88);
  bevel(p,cabX,base+.70,0,L*.26,1.35,W,c,.10);bevel(p,cabX,base+1.40,0,L*.30,.17,W*1.09,dark(),.065);
  for(let z of [-W*.5-.013,W*.5+.013]){plate(p,cabX,base+.85,z,L*.18,.55,glass());bevel(p,cabX+.38,base+.28,z,.18,.45,.06,iron(),.025);beam(p,[cabX-.18,base+.43,z*1.13],[cabX-.18,base-.12,z*1.13],.035,brass());}
  for(let z of [-W*.48,W*.48]){for(let i=0;i<7;i++)ball(p,-L*.38+i*L*.09,base+.22,z,.032,steel(),1,1,.55);for(let i=0;i<3;i++)ball(p,cabX-.21+i*.21,base+.15,z,.032,brass(),1,1,.55);beam(p,[-L*.40,boilerY-.15,z],[L*.16,boilerY-.15,z],.035,brass());beam(p,[ax[0],r+.16,z*1.08],[ax[3],r+.16,z*1.08],.055,rel>=10?steel():iron());for(let x of ax)cy(p,x,r+.16,z*1.12,.10,.05,brass(),'z')}
  if([11,12,13].includes(id)||id%5===0){for(let z of [-W*.38,W*.38])bevel(p,-L*.05,base+.45,z,L*.48,.6,.44,c,.07)}
  else{bevel(p,L*.56,base+.29,0,.72,.56,W*.91,c,.08);for(let i=0;i<9;i++)ball(p,L*.41+(i%3)*.17,base+.58+Math.floor(i/3)*.035,((i*3)%5-2)*.14,.12,rubber(),1,.7,1)}
  if(id===18||id===10){profile(p,-L*.35,base,0,[[-.55,.16],[.58,.16],[.58,.98],[-.18,.98],[-.55,.62]],W*.93,c);box(p,-L*.3,base+.26,0,L*.55,.16,W,trim)}
 }else{
  const speed=f==='speed',hood=f==='diesel'&&id%4===0,slant=speed?.65: .20+(id%3)*.12,H=speed?1.12:1.18+v*.045;
  if(hood){bevel(p,-L*.08,base+.54,0,L*.67,.98,W*.77,c,.11);bevel(p,L*.25,base+.73,0,L*.26,1.40,W,c,.1)}
  else profile(p,0,base,0,[[-L*.49,.04],[L*.49,.04],[L*.49,H*.52],[L*.49-slant,H],[-L*.49+slant,H],[-L*.49,H*.52]],W,c,.065);
  bevel(p,hood?L*.25:0,base+(hood?1.43:H+.02),0,hood?L*.3:L*.70,.14,W*.92,dark(),.055);
  for(const z of [-W*.5-.025,W*.5+.025]){
   const count=speed?7:hood?2:3;
   for(let i=0;i<count;i++){const x=speed?-L*.28+i*L*.093:hood?L*.16+i*.35:-L*.34+i*L*.34;plate(p,x,base+H*.69,z,speed?.34:.46,.38,glass());if(speed&&i%3===0)box(p,x,base+H*.69,z*1.012,.025,.35,.025,steel())}
   box(p,0,base+.22,z,L*.87,.10,.048,trim);if(cos>=8)box(p,0,base+.38,z,L*.81,.055,.047,brass());
   if(!speed)for(let k=0;k<6+Math.floor(motor/3);k++)box(p,-L*.13+k*.065,base+.47,z,.027,.29,.035,dark());
   bevel(p,L*.31,base+.34,z,.26,.45,.045,c,.02);bolts(p,0,base+.09,z,L*.69,7)
  }
  for(const sign of [-1,1]){
   const front=sign*(L*.46-slant*.34),fY=base+H*.66;
   for(const z of [-W*.23,W*.23]){const win=bevel(p,front,fY,z,.06,.36,W*.39,glass(),.018);win.rotation.z=sign*-.27;cy(p,sign*L*.497,base+.25,z,.099,.075,steel(),'x');cy(p,sign*L*.51,base+.25,z,.072,.077,M(sign===-1?'#ffe9ae':'#a33032',.12,.28,.7),'x')}
   bevel(p,sign*L*.49,base+.08,0,.12,.19,W*.81,dark(),.04);
  }
  if(f==='electric'||speed&&id%2===0){for(let pos of [-L*.26,L*.26]){bevel(p,pos,base+H+.12,0,.82,.16,.70,iron(),.04);for(let z of [-.24,.24]){beam(p,[pos-.29,base+H+.24,z],[pos+.06,base+H+.66,z],.034,steel());beam(p,[pos+.06,base+H+.66,z],[pos-.14,base+H+.92+(auto-1)*.008,z],.033,iron());beam(p,[pos+.29,base+H+.24,z],[pos+.06,base+H+.66,z],.028,steel())}beam(p,[pos-.14,base+H+.94,-.46],[pos-.14,base+H+.94,.46],.045,brass())}}
  else{for(let i=0;i<2+Math.floor(fuel/7);i++){cy(p,-L*.26+i*.29,base+H+.13,0,.105,.18,dark());cy(p,-L*.26+i*.29,base+H+.22,0,.14,.045,steel())}}
 }
 for(let z of [-W*.52,W*.52]){
  for(let i=0;i<1+Math.floor(gear/5);i++){bevel(p,-L*.29+i*.23,base-.12,z,.17,.17,.13,steel(),.025)}
  if(brake>=5)for(let x of ax)bevel(p,x+.13,r+.30,z,.19,.30,.13,brake>=12?brass():iron(),.025);
  if(rel>=5)beam(p,[-L*.40,base+.14,z],[L*.40,base+.14,z],.023,brass());
  if(fuel>=5)bevel(p,0,base-.14,z,.45+fuel*.023,.30,.15,iron(),.04);
  if(cos>=3)plate(p,L*.15,base+.48,z*1.008,.48,.18,cos>=12?brass():trim);
 }
 if(auto>=3){bevel(p,L*.29,base+1.51,0,.32,.12,.24,iron(),.03);beam(p,[L*.29,base+1.55,0],[L*.29,base+1.76,0],.024,steel());ball(p,L*.29,base+1.77,0,.055,M('#dbaf69',.2,.3,.5))}
 if(cos>=18)for(let z of [-W*.55,W*.55])beam(p,[-L*.40,base+.12,z],[L*.40,base+.12,z],.04,brass());
 p.userData.length=L+(f==='steam'?.9:.2);return p
}
export function createWagon(w){
 const p=new T.Group(),id=w.id,v=Math.max(1,w.level||1),body=M(wagonPaint[id]||'#8a7260',.18,.55),L=['pass','platz','coupe','lux','restaurant'].includes(id)?3.85:2.85,W=1.46,base=chassis(p,L,W,[-L*.35,-L*.20,L*.20,L*.35],.29,false,v),pass=L>3,trim=M(v>=10?'#d9b768':'#d8cdb5',.25,.5);
 if(id==='tank'){cy(p,0,base+.59,0,.56,L*.85,body,'x');for(let x of [-L*.46,L*.46])ball(p,x,base+.59,0,.55,body,.28,1,1);for(let x of [-L*.30,0,L*.30])cy(p,x,base+.59,0,.58,.075,iron(),'x');cy(p,0,base+1.18,0,.17,.19,steel());}
 else if(['flat','open','wood'].includes(id)){bevel(p,0,base+.13,0,L*.94,.18,W,plank());if(id==='wood')for(let i=0;i<9;i++)cy(p,0,base+.24+(Math.floor(i/3)*.21),((i%3)-1)*.34,.16,L*.8,plank(),'x');if(id==='flat')for(let i=0;i<3;i++)bevel(p,-L*.27+i*L*.27,base+.34,0,.58,.42,W*.75,body,.04);for(let z of [-W*.47,W*.47]){if(id==='open')bevel(p,0,base+.37,z,L*.94,.64,.12,body,.03);for(let i=0;i<5;i++)bevel(p,-L*.42+i*L*.21,base+.42,z,.09,id==='wood'?.77:.66,.13,iron(),.02)}}
 else{const H=pass?1.13:.98;bevel(p,0,base+H/2,0,L*.94,H,W,body,.085);bevel(p,0,base+H+.035,0,L*.96,.17,W*1.02,id==='container'?body:iron(),.07);
 for(let z of [-W*.51,W*.51]){if(pass){let count=id==='lux'?4:id==='coupe'?5:7;for(let i=0;i<count;i++)plate(p,-L*.36+i*L*.72/(count-1),base+.70,z,.36,.33,id==='restaurant'?windowLight():glass());box(p,0,base+.25,z,L*.9,.09,.04,trim);for(let x of [-L*.41,L*.41])bevel(p,x,base+.47,z,.20,.75,.045,body,.018)}else{for(let i=0;i<(id==='container'?13:7);i++)box(p,-L*.42+i*L*.84/((id==='container'?13:7)-1),base+.5,z,.04,.86,.04,iron());if(id==='animal'){for(let i=0;i<6;i++)plate(p,-L*.36+i*L*.144,base+.78,z,.21,.17,dark())}else bevel(p,0,base+.46,z,.73,.77,.07,body,.035);box(p,0,base+.17,z,L*.88,.055,.047,trim)}}
 if(id==='grain')for(let i=0;i<3;i++)bevel(p,-L*.30+i*L*.30,base+1.08,0,.42,.09,.68,iron(),.035);if(id==='cold')bevel(p,-L*.48,base+.65,0,.12,.6,.84,steel(),.03)}
 for(let z of [-W*.52,W*.52]){if(v>=5)box(p,0,base+.10,z,L*.91,.06,.065,trim);if(v>=10)for(let x of [-L*.36,L*.36])bevel(p,x,base-.1,z,.35,.18,.11,steel(),.03);if(v>=15)beam(p,[-L*.42,base+.17,z],[L*.42,base+.17,z],.035,brass());if(v>=20)plate(p,0,base+.35,z,.48,.17,brass())}
 p.userData.length=L+.12;return p
}
function rail(p,L,z=0,cx=0,lv=1){box(p,cx,.025,z,L,.13,2.38,M('#9c9788',.02,.9));for(let x=-L/2+.18;x<L/2;x+=.43)box(p,cx+x,.10,z,.22,.11,2.03,lv>=8?M('#ada79b',.08,.77):plank());for(let dz of [-.65,.65]){box(p,cx,.19,z+dz,L,.12,.13,steel());box(p,cx,.12,z+dz,L,.06,.24,iron())}}
function tree(p,x,z,s=1){cy(p,x,.47*s,z,.09*s,.94*s,plank());for(let i=0;i<3;i++)ball(p,x+(i-1)*.18*s,(.97+i*.2)*s,z,(.43-i*.025)*s,M(['#527b55','#698e5c','#7fa067'][i]),1,1.22,1)}
function building(p,x,z,w,d,h,kind='station',lv=1){
 const q=new T.Group();q.position.set(x,.04,z);p.add(q);const c=kind==='warehouse'?M('#b8a58d'):kind==='repair'?M('#ba8b66'):wall(),trim=M('#876a51'),r=kind==='station'?roof():M('#61706e',.12,.7);
 bevel(q,0,.12,0,w+.18,.20,d+.18,M('#a9a39a'),.04);bevel(q,0,h/2+.18,0,w,h,d,c,.05);box(q,0,.29,0,w+.045,.17,d+.045,trim);
 for(let s of [-1,1]){for(let i=0,n=Math.max(2,Math.floor(w/.85));i<n;i++){let px=-w*.42+w*.84*i/(n-1);if(s===1&&i===Math.floor(n/2)&&kind!=='warehouse'){bevel(q,px,.51,s*(d/2+.03),.45,.76,.07,trim,.025);bevel(q,px,.55,s*(d/2+.08),.29,.58,.03,glass(),.015)}else{let y=h*.58;bevel(q,px,y,s*(d/2+.035),.45,.60,.08,trim,.025);bevel(q,px,y,s*(d/2+.075),.32,.44,.025,windowLight(),.013);box(q,px,y,s*(d/2+.105),.035,.47,.03,trim);box(q,px,y-.29,s*(d/2+.105),.54,.065,.13,wall())}}for(let px of [-w*.48,w*.48])box(q,px,h/2+.18,s*(d*.5+.02),.12,h,.10,trim)}
 const roofH=.28+d*.13;
 for(let s of [-1,1]){let o=box(q,0,h+.23+roofH/2,s*d*.26,w+.28,.13,d*.58,r);o.rotation.x=s*Math.atan2(roofH,d*.53)}
 for(let i=0;i<Math.floor(w/.23);i++){let px=-w/2+i*.23;for(let s of [-1,1]){let o=box(q,px,h+.31+roofH/2,s*d*.26,.025,.028,d*.58,r);o.rotation.x=s*Math.atan2(roofH,d*.53)}}
 if(kind==='station'){let ww=Math.min(w*.38,1.45);bevel(q,0,h+.31,0,ww,.48,d*.67,c,.045);bevel(q,0,h+.58,0,ww+.2,.12,d*.73,roof(),.03);cy(q,0,h+.32,d*.34+.04,.19,.08,trim,'z');cy(q,0,h+.32,d*.34+.10,.14,.035,M('#faf0d7'),'z');beam(q,[0,h+.32,d*.34+.13],[0,h+.42,d*.34+.13],.012,dark());beam(q,[0,h+.32,d*.34+.13],[.075,h+.29,d*.34+.13],.012,dark())}
 if(lv>=5){cy(q,-w*.31,h+.70,-d*.20,.09,.63,trim);box(q,-w*.31,h+1.0,-d*.20,.25,.09,.25,roof())}
 return q
}
function crates(p,x,z,n){for(let i=0;i<n;i++){let xx=x+(i%3)*.52,zz=z+Math.floor(i/3)*.52;bevel(p,xx,.27,zz,.43,.45,.43,plank(),.025);for(let a of [-.15,.15])box(p,xx+a,.27,zz+.23,.04,.43,.035,M('#c69e68'))}}
export function createStationModel(s,t){
 const p=new T.Group(),lv=s.stationLevel||1,stage=Math.min(5,Math.floor((lv-1)/5)),L=15+stage*1.25,tracks=Math.min(4,1+Math.floor(((s.tracks||1)-1)/5)),W=Math.max(12+stage*.6,2*(1.4+(tracks-1)*2.15+1.5));
 bevel(p,0,-.28,0,L+.6,.53,W+.6,M('#74624e'),.18);bevel(p,0,-.045,0,L,.13,W,M('#729265',.01,.95),.05);
 const mainZ=1.4;for(let i=0;i<tracks;i++)rail(p,L-.9,mainZ+i*2.15,0,s.tracks);
 // Small paved walkways, public plaza and raised platform.
 box(p,0,.053,-.58,L-.6,.12,1.8,M('#bcb1a0'));for(let i=1;i<Math.floor(L/.8);i++)box(p,-L/2+i*.8,.119,-.58,.025,.014,1.8,M('#968e80'));
 box(p,0,.17,.26,L-.8,.25,.68,M('#a8a095'));box(p,0,.306,.54,L-.9,.025,.065,M('#f1d398'));
 building(p,-1.7,-2.62,3.8+stage*.58,2.1,1.55+stage*.21,'station',lv);
 if(stage>0){building(p,2.9,-2.95,1.7+stage*.35,1.65,1.25+stage*.15,'station',lv);for(let i=0;i<Math.min(12,2+stage+Math.floor((s.platforms||1)/3));i++){let x=-4+i*.80;cy(p,x,.76,-.22,.046,1.10,iron());box(p,x,1.35,-.20,.85,.085,.75,M('#52736b'))}}
 const a=s.incremental?.buildings||{};
 if((s.platforms||1)>=3){for(let j=0;j<Math.min(5,Math.floor(s.platforms/3));j++){let z=2.53+j*.96;if(z>W/2-.4)break;box(p,0,.25,z,L-.9,.24,.50,M('#bcb1a0'));box(p,0,.385,z,L-.95,.025,.048,M('#e5c95d'));}}
 if((s.warehouse||1)>1||a.freight){building(p,-L/2+1.85,-W/2+1.15,2.8,1.50,1.15+Math.min(4,Math.floor((s.warehouse||1)/4))*.19,'warehouse',s.warehouse);crates(p,-L/2+1.05,-W/2+2.35,Math.min(9,2+Math.floor((s.warehouse||1)/3)))}
 if((s.repair||1)>1||stage>=1){building(p,L/2-2.0,-W/2+1.10,2.6,1.50,1.17+Math.min(4,Math.floor((s.repair||1)/4))*.16,'repair',s.repair);box(p,L/2-2,.35,-W/2+1.89,1.4,.60,.05,dark())}
 if((s.depot||1)>1||stage>=2)building(p,L/2-1.6,-.9,1.8,1.18,1.15+Math.floor((s.depot||1)/5)*.24,'repair',s.depot);
 if(a.yard)crates(p,-L/2+1.1,-.85,Math.min(9,2+Math.floor(a.yard/10)));
 if(a.mail)building(p,-.6,-W/2+.80,1.5,1.1,.95+Math.min(3,Math.floor(a.mail/15))*.15,'warehouse',a.mail);
 if(a.express){for(let j=0;j<2+Math.min(4,Math.floor(a.express/10));j++){let x=-L/2+1.1+j*.68;bevel(p,x,.44,W/2-.63,.58,.72,.80,M(j%2?'#a16c43':'#527c8c'),.045)}}
 if(a.network){cy(p,L/2-.85,.86,-W/2+.85,.15,1.72,steel());for(let i=0;i<3;i++)beam(p,[L/2-.85,.75+i*.3,-W/2+.85],[L/2-.47,.75+i*.3,-W/2+.85],.025,steel());ball(p,L/2-.85,1.76,-W/2+.85,.09,M('#f3c35f',.2,.4,.7))}
 if(s.electric){for(let x=-L/2+1;x<L/2;x+=3.1){cy(p,x,1.55,mainZ-1.1,.055,3.10,steel());beam(p,[x,2.91,mainZ-1.1],[x,2.91,mainZ+.8],.05,steel())}beam(p,[-L/2+.3,2.88,mainZ],[L/2-.3,2.88,mainZ],.021,iron())}
 for(let i=0;i<7;i++){const x=-L/2+.55+i*(L-1.1)/6;tree(p,x,-W/2+.44,.66+(i%3)*.09)}for(let i=0;i<3;i++)tree(p,-L/2+.6,W/2-.55-i*.6,.75)
 for(let i=0;i<4+stage;i++){let x=-L/2+1+i*(L-2)/(3+stage);cy(p,x,.99,.0,.035,1.72,iron());ball(p,x,1.88,0,.115,M('#f2d89d',.02,.3,.32));}
 const signal=new T.Group();signal.position.set(L/2-1,0,mainZ-1);p.add(signal);cy(signal,0,.85,0,.06,1.5,steel());bevel(signal,0,1.65,0,.24,.46,.21,dark(),.035);ball(signal,0,1.75,.12,.075,M('#e06d54',.1,.3,t?.status==='running'?0.1:.7));ball(signal,0,1.57,.12,.075,M('#9ac977',.1,.3,t?.status==='running'?.7:0.1));
 if(t){let train=createLocomotive(t);train.position.set(-L*.24,.14,mainZ);p.add(train);let left=train.userData.length*.5-L*.24;for(let w of (t.wagons||[]).slice(0,Math.max(1,Math.floor((L-6)/3)))){let o=createWagon(w);o.position.set(left+.23+o.userData.length/2,.14,mainZ);if(o.position.x+o.userData.length/2>L/2-.4)break;p.add(o);left+=o.userData.length+.23}}
 return p
}
function trainScene(t){const p=new T.Group(),loc=createLocomotive(t);p.add(loc);let x=loc.userData.length/2;for(let w of t.wagons||[]){const o=createWagon(w);o.position.x=x+.24+o.userData.length/2;p.add(o);x+=o.userData.length+.24}
 const left=-loc.userData.length/2-.7,right=x+.7,L=right-left;rail(p,L,0,(left+right)/2);bevel(p,(left+right)/2,-.12,0,L+.35,.25,3.05,M('#867c6a',.02,.88),.09);
 // Raise rolling stock so the wheels contact the rail head.
 for(const o of p.children)if(o.isGroup)o.position.y=.12;
 p.userData.locomotiveLength=loc.userData.length;return p
}
function studioEnvironment(renderer){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,0,384);g.addColorStop(0,'#c7e4f4');g.addColorStop(.42,'#60727e');g.addColorStop(.62,'#393c39');g.addColorStop(1,'#a8a099');ctx.fillStyle=g;ctx.fillRect(0,0,768,384);for(let [x,y,w,h,c] of [[60,44,150,110,'#fff5da'],[370,78,100,150,'#d7efff'],[620,40,90,120,'#fff0c8']]){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(tx);tx.dispose();pm.dispose();return rt}
function batchStatic(root){
 root.updateMatrixWorld(true);const groups=new Map(),tmp=new T.Matrix4();root.traverse(o=>{if(!o.isMesh)return;let k=o.geometry.uuid+o.material.uuid,items=groups.get(k);if(!items){items=[];groups.set(k,items)}items.push(o)});
 for(const items of groups.values()){if(items.length<4)continue;const mesh=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);mesh.castShadow=mesh.receiveShadow=true;items.forEach((o,i)=>{tmp.copy(o.matrixWorld);mesh.setMatrixAt(i,tmp);o.removeFromParent()});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh)}
}
export function mount(host,t,{mode='train',state={}}={}){
 // One scene is mounted at a time; model objects reuse geometry/materials until disposal.
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),root=mode==='station'?createStationModel(state,t):trainScene(t);scene.add(root);const modelBounds=new T.Box3().setFromObject(root);batchStatic(root);let env;try{env=studioEnvironment(renderer);scene.environment=env.texture}catch(e){console.warn('Railway light studio unavailable',e)}
 scene.add(new T.HemisphereLight('#e2f2ff','#766d5e',2.05));for(let [color,int,x,y,z] of [['#fff0d6',3.3,-4,9,5],['#a9d6f9',2.0,5,6,-5],['#fff2dc',.75,4,3,7]]){let l=new T.DirectionalLight(color,int);l.position.set(x,y,z);if(int===3.3){l.castShadow=true;const e=mode==='station'?17:Math.min(60,Math.max(7,(t.wagons?.length||0)*2.4));l.shadow.camera.left=-e;l.shadow.camera.right=e;l.shadow.camera.top=e;l.shadow.camera.bottom=-e;l.shadow.camera.near=.1;l.shadow.camera.far=160;l.position.set(-e*.45,e*1.15,e*.55);l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.025;l.shadow.bias=-.0002;l.target.position.set(mode==='station'?0:Math.min(28,(t.wagons?.length||0)*1.5),0,0);scene.add(l.target)}scene.add(l)}
 // Fit complete train; a separate close-up lets users see the locomotive even with 30 wagons.
 let bounds=modelBounds,center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),focus=mode==='train'?'loco':'all';
 const camera=new T.PerspectiveCamera(36,1,.1,600);let yaw=-.53,pitch=.33,zoom=mode==='train'?1.25:1,dead=false,drag=null,observer,frame=0;
 const canvas=renderer.domElement;canvas.className='rail3DCanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','Объёмная модель. Перетащи для поворота, колесо мыши для приближения.');host.replaceChildren(canvas);
 function draw(){frame=0;if(dead||!canvas.isConnected)return;let w=Math.max(260,host.clientWidth||600),h=Math.max(280,Math.min(570,w*(mode==='station'?.65:.52)));renderer.setPixelRatio(Math.min(2,Math.max(1.25,devicePixelRatio||1)));renderer.setSize(w,h,false);canvas.style.width=w+'px';canvas.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();let target=center.clone(),extent=size.clone();if(focus==='loco'){target.set(0,1.1,0);extent.set(root.userData.locomotiveLength+1.1,3.2,3.1)}let dist=Math.max(extent.y+extent.z*.45,extent.z*.8,extent.x/Math.min(camera.aspect,2.15))*1.85/zoom+1.9;camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*dist,target.y+Math.sin(pitch)*dist,target.z+Math.cos(yaw)*Math.cos(pitch)*dist);camera.lookAt(target);renderer.render(scene,camera)}
 const update=()=>{if(!dead&&!frame)frame=requestAnimationFrame(draw)};
 const down=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)},move=e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(.06,Math.min(1.12,pitch+(e.clientY-drag.y)*.006));drag.x=e.clientX;drag.y=e.clientY;update()},up=()=>drag=null;
 const wheel=e=>{e.preventDefault();zoom=Math.max(.5,Math.min(2.5,zoom-e.deltaY*.001));update()};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);canvas.addEventListener('wheel',wheel,{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')yaw-=.22;if(e.key==='ArrowRight')yaw+=.22;if(e.key==='ArrowUp')pitch=Math.min(1.12,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(.06,pitch-.12);if(e.key==='+')zoom=Math.min(2.5,zoom+.2);if(e.key==='-')zoom=Math.max(.5,zoom-.2);update()});
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(update);observer.observe(host)}update();
 return {rotate(d){yaw+=d;update()},zoom(d){zoom=Math.max(.5,Math.min(2.5,zoom+d));update()},focus(v){focus=v;zoom=v==='loco'?1.25:1;update()},reset(){yaw=-.53;pitch=.33;zoom=focus==='loco'?1.25:1;update()},dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer?.disconnect();env?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();for(let g of caches.g.values())g.dispose();for(let m of caches.m.values())m.dispose();caches.g.clear();caches.m.clear()}}
}
