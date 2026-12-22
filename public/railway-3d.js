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
function wheel(p,x,r,z,spokes=false){let q=new T.Group();q.position.set(x,r+.12,z);p.add(q);q.userData.motion={kind:'wheel'};cy(q,0,0,0,r,.20,rubber(),'z');cy(q,0,0,Math.sign(z)*.12,r*.88,.06,steel(),'z');cy(q,0,0,Math.sign(z)*.16,r*.72,.055,spokes?dark():iron(),'z');if(spokes){for(let i=0;i<8;i++){const a=i*Math.PI/4;beam(q,[0,0,Math.sign(z)*.21],[Math.cos(a)*r*.77,Math.sin(a)*r*.77,Math.sign(z)*.21],.036,steel())}}cy(q,0,0,Math.sign(z)*.23,r*.25,.09,brass(),'z');return q}
function chassis(p,L,W,positions,r=.36,spokes=false,coupler=1){
 const bottom=2*r+.17;bevel(p,0,bottom+.05,0,L,.23,W,dark(),.045);
 for(let x of positions){bevel(p,x,bottom-.11,0,.62,.22,W*.83,iron(),.045);for(let z of [-W*.36,W*.36]){wheel(p,x,r,z,spokes);cy(p,x,bottom-.14,z*1.17,.085,.20,steel());}}
 for(let x of [-L/2,L/2]){bevel(p,x,bottom+.12,0,.18,.27,W*.94,iron(),.04);for(let z of [-W*.33,W*.33]){beam(p,[x,bottom+.11,z],[x+Math.sign(x)*.20,bottom+.11,z],.05,steel());cy(p,x+Math.sign(x)*.21,bottom+.11,z,.13,.06,dark(),'x')}bevel(p,x+Math.sign(x)*.28,bottom-.02,0,.32,.16,.22,coupler>=8?brass():steel(),.025)}
 return bottom+.17;
}
export function familyOf(id){return id<=20?'steam':id<=50||(id>=71&&id<=74)||[86,90].includes(id)?'diesel':id>=93?'speed':'electric'}
function level(t,k){return Math.max(1,Number(t.upgrades?.[k])||1)}
const tier=(lv,max=20)=>Math.min(4,Math.floor((Math.max(1,lv)-1)*4/Math.max(1,max-1)));
const skins=['#b8815b','#e2b78a','#e9c2a2','#ad7857','#966442'];
const cloth=['#445e71','#8f542e','#53664a','#796381','#294553','#866b49'];
const white=()=>M('#f1eee1',.18,.38);
const blackGlass=()=>M('#243e4d',.5,.15);
function dynamic(o,kind,data={}){o.userData.motion={kind,...data};return o}
function joint(p,x,y,z,len,r,m,rot=0){let a=cy(p,x,y-len/2,z,r,len,m);a.rotation.x=rot;return a}
function human(p,x,y,z,{role='passenger',color='#4d6c7d',seed=0,seated=false,scale=1,rank=0}={}){
 const q=new T.Group();q.position.set(x,y,z);q.scale.setScalar(scale);p.add(q);
 const flesh=M(skins[seed%skins.length],.01,.57),uniform=M(color,.025,.75),trousers=M(role==='driver'?'#293940':'#464d50',.02,.85),boot=M('#242b2c',.06,.7),hair=M(['#302d26','#5e4430','#847052'][seed%3],.02,.83);
 bevel(q,0,.91,0,.36,.49,.25,uniform,.09);ball(q,0,1.26,0,.143,flesh,.91,1.13,.91);ball(q,0,1.37,-.014,.139,hair,1,.46,1);cy(q,0,1.11,0,.073,.12,flesh);
 for(let z of [-1,1]){ball(q,z*.133,1.26,0,.037,flesh);ball(q,z*.051,1.28,.115,.013,M('#343231'))}
 if(role!=='passenger'){bevel(q,0,1.414,0,.32,.115,.28,uniform,.045);bevel(q,0,1.372,.105,.27,.034,.17,boot,.012);bevel(q,0,1.41,.148,.085,.055,.022,brass(),.007);box(q,0,1.015,.134,.075,.22,.022,role==='driver'?M('#e1ddc6'):brass());for(let side of [-1,1])box(q,side*.132,1.11,0,.095,.028,.22,rank>=3?brass():steel())}
 for(let side of [-1,1]){
  const arm=new T.Group();arm.position.set(side*.24,1.06,0);q.add(arm);joint(arm,0,0,0,.32,.07,uniform,seated?-.56:0);joint(arm,0,-.29,seated?.12:0,.14,.065,flesh,seated?-.6:0);if(!seated)dynamic(arm,'swing',{phase:side*Math.PI/2,amount:.29,axis:'x'});
  const leg=new T.Group();leg.position.set(side*.104,.67,0);q.add(leg);if(seated){joint(leg,0,0,.12,.33,.083,trousers,-Math.PI/2);joint(leg,0,-.03,.30,.34,.075,trousers);bevel(leg,0,-.36,.35,.15,.13,.28,boot,.035)}else{joint(leg,0,0,0,.58,.082,trousers);bevel(leg,0,-.59,.05,.16,.12,.28,boot,.035);dynamic(leg,'swing',{phase:-side*Math.PI/2,amount:.36,axis:'x'})}
 }
 return q
}
function seat(p,x,y,z,m,back=true){const q=new T.Group();q.position.set(x,y,z);p.add(q);for(let dx of [-.15,.15])box(q,dx,.16,0,.04,.32,.30,iron());bevel(q,0,.34,0,.40,.13,.43,m,.04);if(back)bevel(q,0,.58,-.16,.40,.44,.12,m,.04);for(let dx of [-.23,.23])bevel(q,dx,.47,0,.045,.055,.37,steel(),.015);return q}
function table(p,x,y,z,w=.66,d=.48,m=plank()){cy(p,x,y+.31,z,.054,.62,steel());bevel(p,x,y+.64,z,w,.08,d,m,.035);return p}
function ringPoint(row,a,power=.72,offset=0){const [x,cy,ry,rz]=row;const c=Math.cos(a),s=Math.sin(a);return [x,cy+Math.sign(c)*Math.pow(Math.abs(c),power)*(ry+offset),Math.sign(s)*Math.pow(Math.abs(s),power)*(rz+offset)]}
function loft(p,rows,m,power=.72,start=0,end=Math.PI*2,offset=0){
 const k=['loft',JSON.stringify(rows),power,start,end,offset].join();const geom=G(k,()=>{let vs=[],ix=[],N=48;for(let row of rows)for(let i=0;i<=N;i++)vs.push(...ringPoint(row,start+(end-start)*i/N,power,offset));
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();return g});
 // Cross-sections use one continuous surface; double-sided avoids missing rounded caps.
 m.side=T.DoubleSide;return put(p,geom,m,0,0,0)
}
function pantograph(p,x,y,z,stage){bevel(p,x,y,0,.92,.16,.88,iron(),.06);for(let zz of [-.32,.32]){for(let dx of [-.28,.28]){cy(p,x+dx,y+.15,zz,.07,.22,M('#916b4c'));for(let i=0;i<3;i++)cy(p,x+dx,y+.07+i*.07,zz,.105,.035,M('#ad9167'))}beam(p,[x-.31,y+.25,zz],[x+.22,y+.60+stage*.045,zz],.037,steel());beam(p,[x+.22,y+.60+stage*.045,zz],[x-.03,y+.95+stage*.05,zz],.039,stage>=3?M('#cad1c9',.7,.32):iron())}beam(p,[x-.03,y+.95+stage*.05,-.57],[x-.03,y+.95+stage*.05,.57],.050,dark())}
const legacyPaint={bronze:['#714c34','#d2a46c'],silver:['#526471','#dce9ec'],gold:['#263e3a','#d7ad4c'],aurora:['#30294e','#63c7c7'],royal:['#563b50','#e4c875'],cosmic:['#223d63','#83d9e7']};
function modernPalette(id,cos,livery){let j=Math.max(0,id-93), body=['#7b9b8e','#d1d1b3','#e6e2d5','#e7e4dc','#d0e7e9','#d9e3e5','#dce5e9','#f2f2eb'][j]||'#e3e7e6',stripe=['#286851','#3c7b5c','#b14438','#447b69','#4b7295','#cf5b46','#b94746','#2c6eae'][j]||'#376c87';if(cos>=3)body='#f0eee3';if(cos>=4)stripe='#b19a59';if(legacyPaint[livery]){[body,stripe]=legacyPaint[livery]}return {body:M(body,.32,cos>=2?.29:.48),stripe:M(stripe,.32,.34),roof:M('#697b81',.38,.42),win:blackGlass()}}
function streamlinedHead(t,{tail=false}={}){
 const id=t.model||100,cos=tier(level(t,'cosmetics')),eng=tier(level(t,'engine')),gear=tier(level(t,'gears')),fuel=tier(level(t,'fuel')),br=tier(level(t,'brakes'),15),rel=tier(level(t,'reliability')),auto=tier(level(t,'automation'),10),couple=tier(level(t,'coupler'),15);
 const p=new T.Group(),older=id<=95,commuter=id<=97,L=(older?6.6:id===98?7.2:id===99?8.2:9.05)+eng*.16,W=(commuter?1.77:1.88)+rel*.025,R=.30+gear*.012;
 const ax=[-L*.19,-L*.11,L*.30,L*.39],base=2*R+.25,y=base+.72,H=.78+cos*.022,rx=W/2;
 bevel(p,L*.04,base-.17,0,L*.78,.24,W*.83,iron(),.06);for(let x of ax){for(let z of [-W*.34,W*.34])wheel(p,x,R,z,false)}
 for(let x of [-L*.15,L*.345])bevel(p,x,base-.24,0,1.30+gear*.09,.24,W*.84,iron(),.07);
 const nose=older?.66:id===96?1.0:id===97?1.42:id===98?1.60:id===99?2.16:2.86,tip=-L/2,shoulder=tip+nose,rows=[[tip,y-.29,.06,.10],[tip+.07,y-.25,.12,.24],[tip+nose*.17,y-.21,.24,rx*.48],[tip+nose*.42,y-.11,.47,rx*.80],[tip+nose*.74,y-.035,H*.85,rx*.98],[shoulder,y,H,rx],[L/2-.16,y,H,rx],[L/2-.03,y,H*.94,rx*.94],[L/2,y,.04,.04]];
 const {body,stripe,roof,win}=modernPalette(id,cos,t.livery);loft(p,rows,body,older?.48:.73);
 // Real curved front windscreen: lies exactly on the taper, not a flat coach window.
 loft(p,rows.slice(3,6),win,older?.48:.73,-.80,.80,.018);loft(p,rows.slice(1,8),stripe,older?.48:.73,1.87,2.13,.014);loft(p,rows.slice(1,8),stripe,older?.48:.73,4.15,4.41,.014);
 // The entire lower nose is a seamless aerodynamic skirt; unlike a classic locomotive, no visible buffers.
 const skirt=[[tip+.06,base-.015,.12,.20],[tip+nose*.30,base-.035,.20,rx*.75],[tip+nose*.60,base-.02,.34,rx*.98],[shoulder,base-.005,.35,rx],[L/2-.20,base-.015,.34,rx],[L/2,base,.22,rx*.87]];
 loft(p,skirt,body,.58,Math.PI/2,Math.PI*1.5,.018);loft(p,skirt,stripe,.58,1.58,1.77,.046);loft(p,skirt,stripe,.58,4.51,4.70,.046);
 if(!older){let band=rows.slice(5,8);loft(p,band,win,.73,1.24,1.62,.023);loft(p,band,win,.73,4.66,5.04,.023)}

 for(let side of [-1,1]){
  const z=side*(rx+.014);let start=shoulder+.18,end=L/2-.48;
  bevel(p,start+.19,y+.14,z,.45,.46,.045,win,.013);bevel(p,start+.72,y-.12,z,.47,1.13,.055,body,.015);plate(p,start+.72,y+.20,z*1.03,.27,.43,win);
  let usable=end-start-1.10,n=Math.max(3,Math.floor(usable/.53));for(let i=0;i<n;i++){let x=start+1.09+usable*(i+.5)/n;bevel(p,x,y+.15,z,usable/n*.88,.45,.055,win,.015);if(cos>=2)bevel(p,x,y+.35,z*.999,usable/n*.75,.04,.04,M('#7199af',.35,.2),.01)}
  // Covered underfloor modules and bogie fairings actually change the profile.
  bevel(p,0,base-.12,side*(rx*.82),L*.67,.28+fuel*.07,.23,stripe,.065);
  for(let x of [-L*.15,L*.345]){bevel(p,x,base-.20,side*rx*.88,1.15+gear*.18,.35+gear*.055,.22,gear>=3?body:iron(),.055);if(br>=2)for(let dx of [-.25,.25])cy(p,x+dx,base-.12,side*rx*.99,.135,.04,brass(),'z')}
  if(rel>=2)beam(p,[start,base+.14,side*rx],[L*.46,base+.14,side*rx],.043,rel>=4?brass():steel());
  // Triangular headlights follow the tip's sloped cheeks.
  const row=rows[3];let light=ringPoint(row,side*1.83,.72,.035);ball(p,...light,.15,M('#f1f8ea',.05,.20,1),.68,.37,1.13)
  if(cos>=3){bevel(p,tip+nose*.56,y-.23,side*rx*.79,.42,.09,.08,M('#eafaff',.15,.18,.6),.02)}
 }
 // Roof cooling array, hidden power electronics, telescopic coupler and roof automation.
 bevel(p,L*.13,y+H-.015,0,1.6+eng*.27,.12+eng*.018,W*.67,body,.05);for(let i=0;i<7+eng*2;i++)box(p,L*.13-(1.4+eng*.24)/2+i*(1.4+eng*.24)/(6+eng*2),y+H+.06+eng*.011,0,.035,.025,W*.53,dark());
 if(id<99||eng>=1)pantograph(p,L*.26,y+H+.11,0,auto);if(auto>=2){bevel(p,-L*.02,y+H+.09,0,.64,.15,W*.44,roof,.055);for(let z of [-.23,.23])ball(p,-L*.02,y+H+.19,z,.09,M('#6a9fac',.45,.32))}
 bevel(p,L*.49,y-.01,0,.17,1.18,W*.78,dark(),.05);bevel(p,L*.49+.08,y-.04,0,.14+couple*.03,.98,W*.63,iron(),.04);
 p.userData.length=L+.12;p.userData.trainStyle=id;return p
}
function dieselElectricSection(t,section=0){
 const p=new T.Group(),id=t.model,f=familyOf(id),cos=tier(level(t,'cosmetics')),eng=tier(level(t,'engine')),gear=tier(level(t,'gears')),fuel=tier(level(t,'fuel')),br=tier(level(t,'brakes'),15),rel=tier(level(t,'reliability')),auto=tier(level(t,'automation'),10),couple=tier(level(t,'coupler'),15);
 const shunter=id>=21&&id<=30,hood=shunter||[48,90].includes(id),modern=id>=70,L=(shunter?4.7:modern?6.15:5.25)+eng*.16+(id%3)*.10,W=(modern?1.83:1.65)+rel*.035,R=.32+gear*.017,ax=shunter?[-L*.32,-L*.16,L*.15,L*.31]:[-L*.34,-L*.25,-L*.16,L*.16,L*.25,L*.34],base=chassis(p,L*.94,W,ax,R,false,level(t,'coupler'));
 const paint=legacyPaint[t.livery]?.[0]||palette[(id*7+Math.floor(id/4))%palette.length],c=M(t.livery&&legacyPaint[t.livery]?paint:cos>=3?modern?'#dce4df':paint:paint,.23+cos*.055,.62-cos*.075),stripe=M(legacyPaint[t.livery]?.[1]||(cos>=4?'#d8c184':modern||cos>=2?'#e4d9b8':'#a9a293'),.35,.38),lower=base+.06,height=1.38+eng*.06;
 if(hood){
  let cab=shunter?L*.21:-L*.24;bevel(p,cab,base+.82,0,L*.26,1.62,W,c,.13);bevel(p,cab,base+1.64,0,L*.29,.16,W*1.07,iron(),.07);bevel(p,shunter?-L*.14:L*.12,base+.54+eng*.04,0,L*.58,.97+eng*.12,W*.70,c,.12);
  for(let side of [-1,1]){let z=side*W*.52;plate(p,cab,base+1.13,z,.59,.56,glass());bevel(p,cab+.32,base+.52,z,.23,.70,.06,c,.02);for(let x of [-L*.44,L*.44])beam(p,[x,base+.18,z],[x,base+.88,z],.035,steel());beam(p,[-L*.46,base+.78,z],[L*.46,base+.78,z],.036,steel());for(let i=0;i<6;i++)beam(p,[-L*.43+i*L*.17,base+.20,z],[-L*.43+i*L*.17,base+.78,z],.025,steel());for(let i=0;i<9+eng*3;i++)box(p,-L*.32+i*.10,base+.59,z*.74,.035,.50,.05,dark())}
 }else{
  const face=modern?.42+cos*.09:.16+cos*.04,rows=[[-L/2,base+.67,.60,W*.42],[-L/2+face,base+.73,height*.51,W*.49],[-L/2+face+.20,base+.73,height*.51,W*.5],[L/2-face-.20,base+.73,height*.51,W*.5],[L/2-face,base+.73,height*.51,W*.49],[L/2,base+.67,.60,W*.42]];
  loft(p,rows,c,modern?.40:.26);for(let x of [-L*.496,L*.496])bevel(p,x,base+.82,0,.065,.51,W*.76,blackGlass(),.018);for(let side of [-1,1]){let z=side*(W*.507);for(let x of [-L*.34,L*.34]){plate(p,x,base+.96,z,.54,.51,blackGlass());bevel(p,x+Math.sign(x)*-.35,base+.46,z,.29,.69,.055,c,.015)}bevel(p,0,base+.68,z,L*.40,.65+eng*.07,.07,iron(),.02);for(let j=0;j<11+eng*4;j++)box(p,-L*.19+j*L*.38/(10+eng*4),base+.70,z*1.025,.045,.53+eng*.07,.045,dark());if(rel>=1)for(let x of [-L*.22,L*.22])bevel(p,x,base+.30,z,.65,.31,.095,c,.035)}
 }
 for(let side of [-1,1]){let z=side*(W*.52);box(p,0,base+.17,z,L*.92,.12+cos*.024,.065,stripe);bevel(p,0,base-.21,z*.82,.87+fuel*.54,.35+fuel*.055,.22,M(f==='electric'?'#596a70':'#655b49',.35,.5),.05);for(let x of [-L*.27,L*.27]){bevel(p,x,base-.15,z*.84,.86+gear*.17,.32+gear*.05,.19,iron(),.07);if(br>=1)for(let dx of [-.22,.22])cy(p,x+dx,base-.13,z*.98,.12+br*.02,.055,br>=3?brass():steel(),'z');if(gear>=2){for(let dx of [-.30,.30])cy(p,x+dx,base-.01,z*.91,.06,.24,steel())}}if(rel>=3)beam(p,[-L*.43,base+.30,z],[L*.43,base+.30,z],.037,steel());if(cos>=2)plate(p,L*.18,base+.40,z,.55,.16,stripe)}
 for(let side of [-1,1])for(let z of [-W*.25,W*.25]){cy(p,side*L*.50,base+.36,z,.13,.085,steel(),'x');cy(p,side*L*.515,base+.36,z,.097,.06,M(side===-1?'#fff5ce':'#c94536',.08,.22,cos>=2?.85:.30),'x')}
 if(!hood){bevel(p,0,base+height+.03,0,L*.70,.15+eng*.045,W*.83,iron(),.065);for(let i=0;i<4+eng;i++)bevel(p,-L*.20+i*L*.39/(3+eng),base+height+.15,0,.28,.10,W*.52,steel(),.033)}
 if(f==='electric'){pantograph(p,-L*.24,base+height+.15,0,auto);if(!hood)pantograph(p,L*.24,base+height+.15,0,auto);if(fuel>=2)bevel(p,0,base+height+.27,0,.85+fuel*.20,.17,.62,iron(),.04)}else{for(let i=0;i<2+eng;i++)cy(p,-L*.20+i*.32,base+(hood?1.12:height+.20),0,.14+eng*.013,.13,dark())}
 if(auto>=1){bevel(p,L*.32,base+height+.15,0,.40,.17,.30,iron(),.05);beam(p,[L*.32,base+height+.20,0],[L*.32,base+height+.45+auto*.04,0],.024,steel())}if(couple>=2){bevel(p,L*.51,base+.08,0,.23,.32,W*.54,iron(),.065)}
 p.userData.length=L+.15;return p
}
function steamLocomotive(t){
 const p=new T.Group(),id=t.model,cos=tier(level(t,'cosmetics')),eng=tier(level(t,'engine')),gear=tier(level(t,'gears')),fuel=tier(level(t,'fuel')),br=tier(level(t,'brakes'),15),rel=tier(level(t,'reliability')),auto=tier(level(t,'automation'),10),couple=tier(level(t,'coupler'),15);
 const compact=[1,11,12,13,14,15].includes(id),stream=id===18||id===10,L=(compact?3.75:id===20?6.3:4.7)+eng*.24+(id%3)*.12,W=1.60+rel*.035,R=(compact?.39:.49)+gear*.029,ax=compact?[-L*.30,-L*.02,L*.26]:[-L*.35,-L*.16,L*.02,L*.20,L*.37],base=chassis(p,L,W,ax,R,true,level(t,'coupler'));
 const finish=legacyPaint[t.livery]?M(legacyPaint[t.livery][0],.48,.4):cos===0?M('#484a43',.25,.83):M(palette[(id*5)%palette.length],.25+cos*.10,.62-cos*.085),accent=legacyPaint[t.livery]?M(legacyPaint[t.livery][1],.62,.35):cos>=3?brass():M('#a34c3b',.25,.58),r=.46+eng*.055+(id%3)*.02,by=base+r+.15,bL=L*.63,bX=-L*.125,cabX=L*.29;
 // Replacement boiler, smokebox, expansion of the steam circuit and cab.
 cy(p,bX,by,0,r,bL,finish,'x');for(let i=0;i<4;i++)cy(p,bX-bL*.44+i*bL*.27,by,0,r+.032,.07,cos>=2?accent:iron(),'x');
 cy(p,-L*.441,by,0,r*.96,.34,iron(),'x');cy(p,-L*.48,by,0,r*.88,.09,dark(),'x');cy(p,-L*.492,by,0,r*.76,.055,finish,'x');beam(p,[-L*.53,by-.14,0],[-L*.53,by+.14,0],.042,steel());for(let i=0;i<8;i++){let a=i*Math.PI/4;ball(p,-L*.51,by+r*.81*Math.sin(a),r*.81*Math.cos(a),.035,steel())}
 let chim=.34+eng*.085;cy(p,-L*.32,by+r+chim*.38,0,.14+eng*.017,chim,dark(),'y',.19+eng*.02);cy(p,-L*.32,by+r+chim*.91,0,.23+eng*.02,.12,iron());p.userData.smoke=[-L*.32,by+r+chim,0];
 for(let i=0;i<Math.min(4,1+eng);i++){cy(p,-L*.12+i*.31,by+r*.92,0,.17+eng*.017,.17,accent);ball(p,-L*.12+i*.31,by+r+.105,0,.18+eng*.018,cos>=2?brass():finish,.9,.70,.9)}
 const cabinH=1.23+rel*.11;bevel(p,cabX,base+cabinH*.48,0,L*.27,cabinH,W,finish,.12);bevel(p,cabX,base+cabinH,0,L*.30,.16,W*1.12,cos>=3?accent:dark(),.065);for(let z of [-W*.52,W*.52]){plate(p,cabX,base+cabinH*.63,z,L*.17,.49+cos*.06,glass());bevel(p,cabX+.38,base+.28,z,.18,.51,.08,iron(),.02);for(let i=0;i<3;i++)bevel(p,cabX+.28,base-.21+i*.13,z*1.08,.28,.07,.28,iron(),.015);beam(p,[cabX-.33,base+.20,z*1.04],[cabX-.33,base+.88,z*1.04],.035,cos>=2?brass():steel())}
 for(let z of [-W*.52,W*.52]){
  // Oversized steam cylinders, long connecting rods and different brake gear at every major stage.
  cy(p,-L*.29,base-.09,z*.87,.18+eng*.053,.56+eng*.11,finish,'x');cy(p,-L*.36,base-.09,z*.87,.19+eng*.052,.09,steel(),'x');beam(p,[-L*.28,base-.10,z],[ax[1],R+.14,z],.055+gear*.012,steel());
  beam(p,[ax[0],R+.12,z*1.06],[ax.at(-1),R+.12,z*1.06],.054+gear*.015,gear>=3?steel():iron());
  if(gear>=1)for(let x of ax)cy(p,x,R+.12,z*1.10,.105+gear*.012,.065,accent,'z');
  if(br>=1)for(let x of ax)bevel(p,x+.15,R+.10,z*.83,.15+br*.045,.32,.15,iron(),.03);
  beam(p,[-L*.39,by-.08,z*.70],[L*.17,by-.08,z*.70],.034+eng*.006,cos>=2?brass():steel());if(rel>=2){beam(p,[-L*.37,base+.20,z],[L*.19,base+.20,z],.065,steel());bevel(p,-L*.1,base+.09,z,.64+rel*.1,.26,.23,finish,.045)}
 }
 cy(p,-L*.52,by+.05,0,.17+auto*.015,.13,steel(),'x');cy(p,-L*.55,by+.05,0,.11+auto*.015,.075,M('#ffe2a6',.08,.2,.3+auto*.22),'x');if(auto>=2)for(let z of [-W*.32,W*.32]){cy(p,-L*.51,base+.24,z,.095,.10,iron(),'x');cy(p,-L*.55,base+.24,z,.064,.05,M('#fff1bc',.1,.2,.7),'x')}
 if(compact){for(let z of [-W*.39,W*.39])bevel(p,-L*.04,base+.39, z,L*.44,.52+fuel*.12,.43,finish,.065);bevel(p,L*.49,base+.32,0,.70+fuel*.17,.6+fuel*.12,W*.83,finish,.08)}
 else{let tender=new T.Group(),TL=1.8+fuel*.38;chassis(tender,TL,W,[-TL*.35,0,TL*.35],.30+gear*.01,false,couple);bevel(tender,0,.99,0,TL*.94,.70+fuel*.10,W*.95,finish,.07);for(let i=0;i<15+fuel*9;i++){let x=-TL*.40+(i%6)*TL*.15,z=((Math.floor(i/6)%3)-1)*W*.23;ball(tender,x,1.35+fuel*.065+(i%3)*.045,z,.11,rubber(),1.1,.72,1.1)}tender.position.x=L/2+TL/2+.24;p.add(tender);p.userData.extra=TL+.24}
 if(stream||cos>=3){profile(p,-L*.35,base,0,[[-.70,.02],[.64,.02],[.64,.87+eng*.08],[-.12,.87],[-.70,.45]],W*.93,finish,.07);box(p,-L*.32,base+.22,0,L*.46,.10,W*.94,accent)}
 if(couple>=2)bevel(p,-L*.54,base-.02,0,.35,.30,W*.52,accent,.055);
 p.userData.length=L+(p.userData.extra||.5)+.12;p.userData.frontLength=L/2+.35;return p
}
function rawLocomotive(t){
 if(familyOf(t.model)==='speed')return streamlinedHead(t);
 if(familyOf(t.model)==='steam')return steamLocomotive(t);
 const double=[32,33,36,37,38,40,43,53,54,55,56,58,59,60,66,67,68,69,71,72,73,75,76,78,79,80].includes(t.model),triple=[74,77].includes(t.model);
 if(!double&&!triple)return dieselElectricSection(t);
 const p=new T.Group(),first=dieselElectricSection(t),L=first.userData.length,n=triple?3:2;
 for(let i=0;i<n;i++){let q=i===0?first:dieselElectricSection(t,i);q.position.x=(i-(n-1)/2)*(L+.10);if(i===n-1)q.rotation.y=Math.PI;p.add(q);if(i<n-1)bevel(p,q.position.x+L*.51,1.40,0,.25,1.12,1.15,dark(),.04)}
 p.userData.length=L*n+.10*(n-1);return p
}
export function createLocomotive(t){const body=rawLocomotive(t),wrap=new T.Group(),b=new T.Box3().setFromObject(body),c=b.getCenter(new T.Vector3());body.position.x=-c.x;wrap.add(body);wrap.userData.length=b.max.x-b.min.x;wrap.userData.height=b.max.y;wrap.userData.smoke=body.userData.smoke?.map((q,i)=>i===0?q-c.x:q);return wrap}
const tankStyles=['tank','oil','gas','chemical','cryogenic'];
const passengerStyles=['pass','platz','coupe','lux','restaurant','doubledeck','panorama','express','business','buffet','premium','observation','royal'];
const serviceStyles=['mail','service'];
const modernWagonStyles=['express','business','buffet','premium','observation','royal'];
function container(p,x,y,z,L,W,H,c){bevel(p,x,y+H/2,z,L,H,W,c,.035);for(let side of [-1,1])for(let j=0;j<Math.ceil(L/.21);j++)box(p,x-L*.45+j*L*.9/Math.max(1,Math.ceil(L/.21)-1),y+H*.5,z+side*W*.51,.035,H*.84,.035,iron());for(let z2 of [-W*.35,W*.35])beam(p,[x+L*.51,y+.08,z+z2],[x+L*.51,y+H-.08,z+z2],.023,steel())}
function miniCar(p,x,y,z,c){bevel(p,x,y+.11,z,.55,.22,.34,c,.06);bevel(p,x+.03,y+.26,z,.29,.15,.29,glass(),.05);for(let dx of [-.17,.17])for(let dz of [-.17,.17])cy(p,x+dx,y+.065,z+dz,.075,.055,rubber(),'z')}
export function createWagon(w,trainModel=0){
 const p=new T.Group(),id=w.id,v=Math.max(1,w.level||1),s=tier(v),pass=passengerStyles.includes(id),service=serviceStyles.includes(id),modern=modernWagonStyles.includes(id)||trainModel>=93&&(pass||service),freight=!pass&&!service;
 let L=(pass?modern?6.0:id==='doubledeck'?5.4:4.7:service?3.9:id==='heavy'?4.8:3.0)+s*.24,W=(modern?1.83:pass?1.69:1.48)+s*.035,R=(v<6?.27:.30)+s*.008;
 const paint={coal:'#464c4c',cement:'#b8b2a1',oil:'#56737d',gas:'#d0c0a1',chemical:'#bd8b52',cryogenic:'#dce3db',covered:'#537267',heavy:'#5c7574',intermodal:'#96744d',carcarrier:'#a3a89a',autoexpress:'#95abb0',doubledeck:'#3c788f',panorama:'#648799',service:'#8e7556',express:'#d4e5e9',business:'#d5d7d0',buffet:'#a16d58',premium:'#d4bd87',observation:'#8da7b7',royal:'#d9c18c'}[id]||wagonPaint[id]||'#967359';
 const body=modern?modernPalette(trainModel>=93?trainModel:99,s).body:M(paint,.18+s*.06,.66-s*.075),trim=modern?modernPalette(trainModel>=93?trainModel:99,s).stripe:M(s>=3?'#d8bc76':'#bcb8a4',.43,.39),base=chassis(p,L,W,freight&&s===0&&['box','open','flat'].includes(id)?[-L*.30,L*.30]:[-L*.36,-L*.22,L*.22,L*.36],R,false,v);
 if(tankStyles.includes(id)){
  let rad=.50+s*.044,TL=L*.76;
  cy(p,0,base+rad+.075,0,rad,TL,body,'x');for(let x of [-TL/2,TL/2])ball(p,x,base+rad+.075,0,rad,body,.35,1,1);
  for(let x of [-TL*.37,TL*.37]){cy(p,x,base+rad+.075,0,rad+.032,.09,iron(),'x');bevel(p,x,base+.06,0,.45,.17,W*.92,iron(),.04)}
  if(s>=2)cy(p,0,base+rad+.075,0,rad+.024,.15,trim,'x');
  cy(p,0,base+2*rad+.15,0,.17+s*.018,.22,steel());bevel(p,0,base+2*rad+.23,0,.88,.09,.5,iron(),.025);
  for(let k=0;k<5+s;k++){let yy=base+.12+k*(2*rad+.11)/(4+s);beam(p,[-.17,yy,W*.52],[.17,yy,W*.52],.027,steel())}
  for(let x of [-.20,.20])beam(p,[x,base+.06,W*.52],[x,base+2*rad+.25,W*.39],.035,steel());
  if(id==='gas'||id==='cryogenic'||s>=3){for(let z of [-W*.43,W*.43]){beam(p,[-TL*.47,base+.27,z],[TL*.47,base+.27,z],.047,trim);for(let x of [-TL*.32,TL*.32])cy(p,x,base+.21,z,.11,.14,steel())}}
 }else if(['grain','cement','coal'].includes(id)){
  let H=.85+s*.10;profile(p,0,base,0,[[-L*.46,H],[-L*.30,.05],[-.36,.05],[-.22,H*.36],[.22,H*.36],[.36,.05],[L*.30,.05],[L*.46,H]],W*.95,body,.045);
  bevel(p,0,base+H,0,L*.95,.12,W,trim,.04);for(let side of [-1,1])for(let x of [-L*.35,-L*.15,L*.15,L*.35]){beam(p,[x,base+.13,side*W*.48],[x,base+H,side*W*.51],.037,iron())}
  for(let x of [-L*.28,0,L*.28]){if(id==='coal'){for(let j=0;j<6+s*2;j++)ball(p,x+(j%3-1)*.19,base+H+.04+(j%2)*.07,(Math.floor(j/3)%3-1)*.29,.17,rubber(),1.10,.65,1)}else bevel(p,x,base+H+.08,0,.50,.12,.68,iron(),.03);bevel(p,x,base+.10,0,.53,.18,.46,steel(),.03)}
 }else if(['flat','open','wood','container','intermodal','heavy','carcarrier','autoexpress'].includes(id)){
  bevel(p,0,base+.12,0,L*.97,.20,W,plank(),.045);
  if(id==='open'){for(let z of [-W*.49,W*.49])bevel(p,0,base+.39+s*.07,z,L*.96,.68+s*.14,.12,body,.04);for(let x of [-L*.47,L*.47])bevel(p,x,base+.39+s*.07,0,.13,.68+s*.14,W,body,.04);if(s>=1)for(let i=0;i<12+s*4;i++)ball(p,-L*.38+(i%6)*L*.15,base+.42+Math.floor(i/12)*.17,((i%3)-1)*.28,.16,M('#635e50'),1,.55,1)}
  if(id==='wood'){for(let i=0;i<8+s*4;i++)cy(p,0,base+.33+Math.floor(i/4)*.24,((i%4)-1.5)*.28,.15,L*.89,plank(),'x')}
  if(id==='flat'||id==='heavy'){for(let i=0;i<2+s;i++)bevel(p,-L*.35+i*L*.70/(1+s),base+.32,0,.38+s*.08,.31+s*.16,W*.73,body,.05);if(id==='heavy'){cy(p,0,base+.68+s*.06,0,.42+s*.04,L*.60,steel(),'x');for(let x of [-L*.30,L*.30])bevel(p,x,base+.32,0,.32,.4,W*.87,iron(),.03)}}
  if(id==='container'||id==='intermodal'){let n=id==='intermodal'||s>=2?2:1,CL=L*.90/n;for(let i=0;i<n;i++)container(p,(i-(n-1)/2)*CL,base+.24,0,CL-.07,W*.98,.82+s*.045,i%2?M('#a85e42'):body);if(s>=4)container(p,0,base+1.13,0,L*.45,W*.97,.72,trim)}
  if(['carcarrier','autoexpress'].includes(id)){let decks=s>=2||id==='autoexpress'?2:1;for(let k=0;k<decks;k++){let y=base+.24+k*.65;box(p,0,y,0,L*.94,.045,W,steel());for(let x of [-L*.38,-L*.13,L*.13,L*.38])miniCar(p,x,y+.05,0,M(['#9b5548','#718b94','#d5d3c7'][Math.floor((x+L)*10)%3]));for(let side of [-1,1])for(let x of [-L*.46,-L*.18,L*.18,L*.46])beam(p,[x,base+.18,side*W*.46],[x,y+.55,side*W*.46],.036,iron())}if(s>=3)bevel(p,0,base+decks*.65+.18,0,L*.94,.13,W,body,.04)}
  for(let z of [-W*.50,W*.50])for(let i=0;i<5+s;i++){let x=-L*.44+i*L*.88/(4+s);bevel(p,x,base+.30+s*.07,z,.085,.32+s*.14,.11,iron(),.026)}
 }else{
  let H=(id==='doubledeck'?1.68:pass?1.22:1.05)+s*.035;
  if(pass||service){
   const rows=[[-L*.48,base+H*.50,H*.5,W*.47],[-L*.43,base+H*.50,H*.54,W*.50],[L*.43,base+H*.50,H*.54,W*.50],[L*.48,base+H*.50,H*.5,W*.47]];loft(p,rows,body,modern?.65:.42);for(let x of [-L*.49,L*.49])bevel(p,x,base+H*.48,0,.17,H*.78,W*.68,iron(),.045);
   for(let z of [-W*.51,W*.51]){let panor=['panorama','observation','royal'].includes(id),count=panor?4:Math.max(4,Math.floor(L/.62));for(let i=0;i<count;i++){let x=-L*.37+i*L*.74/(count-1),ww=panor?L*.74/count*.92:.43;plate(p,x,base+H*.65,z,ww,panor?.58:.40,glass());if(id==='doubledeck')plate(p,x,base+H*.28,z,ww,.30,glass())}box(p,0,base+.18,z,L*.91,.10+s*.025,.055,trim);for(let x of [-L*.42,L*.42]){bevel(p,x,base+H*.49,z,.31,H*.80,.045,body,.015);plate(p,x,base+H*.65,z*1.03,.18,.30,glass())}if(s>=2)box(p,0,base+H*.88,z,L*.87,.065,.05,trim)}
   bevel(p,0,base+H+.045,0,L*.67,.13+s*.035,W*.66,iron(),.05);for(let i=0;i<3+s;i++)bevel(p,-L*.26+i*L*.52/(2+s),base+H+.13+s*.023,0,.30+s*.05,.10,W*.50,steel(),.035)
  }else{
   bevel(p,0,base+H/2,0,L*.97,H,W,body,.095);bevel(p,0,base+H+.05,0,L*.99,.17,W*1.04,iron(),.065);
   for(let z of [-W*.51,W*.51]){
    if(id==='box'&&s<2){for(let i=0;i<10;i++)box(p,-L*.44+i*L*.88/9,base+H*.5,z,.026,H*.93,.025,plank());for(let x of [-L*.32,L*.32])beam(p,[x-.30,base+.11,z],[x+.30,base+H-.10,z],.037,iron())}
    else for(let i=0;i<7+s*2;i++)box(p,-L*.44+i*L*.88/(6+s*2),base+H*.5,z,.045,H*.89,.035,iron());
    bevel(p,0,base+H*.47,z,.75+s*.16,H*.80,.085,body,.04);beam(p,[0,base+.16,z*1.05],[0,base+H*.86,z*1.05],.035,steel());
    if(id==='animal')for(let i=0;i<5;i++)plate(p,-L*.37+i*L*.74/4,base+H*.83,z,.23,.15,dark());
   }
   if(id==='cold'||s>=3){bevel(p,-L*.50,base+H*.57,0,.23,.66,.85,white(),.04);for(let i=0;i<7;i++)box(p,-L*.54,base+H*.33+i*.055,0,.065,.026,.64,iron())}
  }
 }
 if(s>=1)for(let z of [-W*.52,W*.52]){beam(p,[-L*.43,base+.10,z],[L*.43,base+.10,z],.04,trim);if(s>=2){bevel(p,-L*.25,base-.14,z*.86,.50+s*.16,.23,.18,steel(),.045);bevel(p,L*.25,base-.14,z*.86,.50+s*.16,.23,.18,steel(),.045)}if(s>=3)bevel(p,0,base+.25,z,.55,.14,.05,trim,.02)}
 p.userData.length=L+.13;return p
}
function rail(p,L,z=0,cx=0,lv=1){box(p,cx,.025,z,L,.13,2.38,M('#9c9788',.02,.9));for(let x=-L/2+.18;x<L/2;x+=.43)box(p,cx+x,.10,z,.22,.11,2.03,lv>=15?M('#c1c3ba',.12,.62):lv>=8?M('#ada79b',.08,.77):plank());for(let dz of [-.65,.65]){box(p,cx,.19,z+dz,L,.12+Math.floor(lv/5)*.009,.13+Math.floor(lv/5)*.012,steel());box(p,cx,.12,z+dz,L,.06,.24,iron());if(lv>=12)for(let x=-L/2+.18;x<L/2;x+=.86)box(p,cx+x,.19,z+dz+.10,.12,.065,.11,M('#d1bd8c',.25,.55))}}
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
function modernTerminal(p,x,z,stage,lv){
 const q=new T.Group();q.position.set(x,0,z);p.add(q);let W=stage===5?9.8:8.0,D=3.8,H=stage===5?3.4:2.7;
 const stone=M('#c6c6b5',.08,.62), metal=M('#657b81',.4,.42), blue=M('#638f9e',.31,.24),roofMat=M('#d3ded7',.35,.27),darkRoof=M('#466772',.3,.32);
 bevel(q,0,.14,0,W+.45,.26,D+.48,stone,.075);bevel(q,0,H*.50+.26,0,W,H,D,blue,.11);for(let x2=-W*.46;x2<=W*.47;x2+=.58)for(let side of [-1,1])box(q,x2,H*.5+.26,side*(D*.5+.04),.055,H,.07,metal);
 for(let y=.45;y<H+.1;y+=.75)for(let side of [-1,1])box(q,0,y,side*(D*.5+.06),W,.075,.09,metal);
 for(let side of [-1,1]){bevel(q,side*(W*.46),H*.5+.23,0,.50,H,D,stone,.07);bevel(q,side*(W*.43),H+.25,0,.78,.20,D+.19,roofMat,.06)}
 const rows=[[-W*.51,H+.14,.97,D*.62],[-W*.47,H+.14,.99,D*.64],[W*.47,H+.14,.99,D*.64],[W*.51,H+.14,.97,D*.62]];loft(q,rows,roofMat,.82,-1.37,1.37,.025);for(let xx=-W*.44;xx<=W*.47;xx+=.71){let rr=[[xx-.03,H+.14,1.0,D*.644],[xx+.03,H+.14,1.0,D*.644]];loft(q,rr,metal,.82,-1.37,1.37,.036)}
 if(stage===5){loft(q,rows,blue,.82,-.38,.38,.045);bevel(q,0,1.0,D*.55,2.38,1.95,.22,metal,.07);for(let x2 of [-.61,0,.61])bevel(q,x2,1.0,D*.59,.54,1.74,.06,blue,.025);bevel(q,0,2.11,D*.66,3.8,.22,1.4,darkRoof,.07);for(let x2 of [-1.6,1.6])cy(q,x2,1.06,D*.99,.058,2.05,steel());}
 return q
}
export function createStationModel(s,t){
 const p=new T.Group(),lv=s.stationLevel||1,stage=Math.min(5,Math.floor((lv-1)/5)),L=19+stage*2.35,tracks=Math.min(5,1+Math.floor(((s.tracks||1)-1)/4)),W=Math.max(13+stage*1.8,2*(1.8+(tracks-1)*2.7+1.65));
 bevel(p,0,-.28,0,L+.6,.53,W+.6,M('#74624e'),.18);bevel(p,0,-.045,0,L,.13,W,M('#729265',.01,.95),.05);
 const mainZ=1.8;for(let i=0;i<tracks;i++)rail(p,L-.9,mainZ+i*2.7,0,s.tracks);
 // Small paved walkways, public plaza and raised platform.
 box(p,0,.053,-.58,L-.6,.12,1.8,M('#bcb1a0'));for(let i=1;i<Math.floor(L/.8);i++)box(p,-L/2+i*.8,.119,-.58,.025,.014,1.8,M('#968e80'));
 box(p,0,.17,.26,L-.8,.25,.68,M('#a8a095'));box(p,0,.306,.54,L-.9,.025,.065,M('#f1d398'));
 const station=stage>=4?modernTerminal(p,-1.7,-3.8,stage,lv):building(p,-1.7,-3.3,3.8+stage*1.12,2.3+stage*.25,1.52+stage*.37,'station',lv);
 if(stage>=2&&stage<4){for(let side of [-1,1]){const xx=-1.7+side*(2.15+stage*.66);building(p,xx,-3.65,2.25+stage*.30,2.0,1.42+stage*.34,'station',lv);if(stage>=3){bevel(p,xx,2.75+stage*.28,-3.65,1.25,1.5,1.32,wall(),.06);profile(p,xx,3.4+stage*.28,-3.65,[[-.84,0],[.84,0],[0,.60]],1.47,roof());}}}
 if(stage>=4){const width=8.5+stage*1.0,d=2.75;for(let side of [-1,1]){let panel=new T.Group();panel.position.set(-1.7,3.65+stage*.25,side*d*.28-.68);p.add(panel);panel.rotation.x=side*.19;bevel(panel,0,0,0,width,.19,d*.60,M('#6b938d',.25,.38),.05);for(let x=-width*.46;x<width*.48;x+=.78)box(panel,x,.13,0,.05,.075,d*.63,steel())}for(let x=-width*.45;x<width*.48;x+=width*.23){for(let z of [-1.6,.18]){cy(p,x-1.7,2.32,z,.09,3.8,iron());beam(p,[x-1.7,2.75,z],[x-1.7+.39,3.85,z],.05,steel())}}}
 if(stage===5){for(let x of [-L*.34,L*.30]){bevel(p,x,.15,-W*.27,2.4,.16,2.6,M('#bab9aa'),.04);for(let zz of [-W*.27-.78,-W*.27+.78]){bevel(p,x,.28,zz,1.20,.27,.68,M('#688a60'),.07);tree(p,x,zz,.95)}}}
 if(stage>0){if(stage<2)building(p,2.9,-2.95,1.7+stage*.35,1.65,1.25+stage*.15,'station',lv);for(let i=0;i<Math.min(12,2+stage+Math.floor((s.platforms||1)/3));i++){let x=-4+i*.80;cy(p,x,.76,-.22,.046,1.10,iron());box(p,x,1.35,-.20,.85,.085,.75,M('#52736b'))}}
 const theme=s.legacy?.stationTheme,themeColors={heritage:['#a57652','#d3ac74'],silver:['#8298a7','#e2ece9'],gold:['#314f48','#d9b469'],aurora:['#50617d','#62bab7'],royal:['#674763','#e6cb81'],cosmic:['#273d60','#77cbdc']};
 if(themeColors[theme]){let [base,trim]=themeColors[theme];bevel(p,-1.7,.26,-.77,Math.min(L-1,5.7+stage),.34,1.08,M(base,.18,.55),.09);bevel(p,-1.7,.45,-.77,Math.min(L-1,5.7+stage),.06,1.11,M(trim,.4,.4),.04);for(let dx of [-1,1]){cy(p,-1.7+dx*(2.3+stage*.22),.93,-.77,.075,1.35,M(base));ball(p,-1.7+dx*(2.3+stage*.22),1.63,-.77,.19,M(trim,.3,.45,.22))}bevel(p,-1.7,1.17,-.37,1.10,.44,.10,M(base,.3,.5),.05);box(p,-1.7,1.17,-.31,.87,.19,.018,M(trim,.55,.3));}
 const a=s.incremental?.buildings||{};
 if((s.platforms||1)>=3){for(let j=0;j<Math.min(5,Math.floor(s.platforms/3));j++){let z=mainZ+1.36+j*2.7;if(z>W/2-.4)break;box(p,0,.25,z,L-.9,.24,.50,M('#bcb1a0'));box(p,0,.385,z,L-.95,.025,.048,M('#e5c95d'));}}
 if((s.warehouse||1)>1||a.freight){building(p,-L/2+1.85,-W/2+1.15,2.8,1.50,1.15+Math.min(4,Math.floor((s.warehouse||1)/4))*.19,'warehouse',s.warehouse);crates(p,-L/2+1.05,-W/2+2.35,Math.min(9,2+Math.floor((s.warehouse||1)/3)))}
 if((s.repair||1)>1||stage>=1){building(p,L/2-2.0,-W/2+1.10,2.6,1.50,1.17+Math.min(4,Math.floor((s.repair||1)/4))*.16,'repair',s.repair);box(p,L/2-2,.35,-W/2+1.89,1.4,.60,.05,dark())}
 if((s.depot||1)>1||stage>=2)building(p,L/2-1.6,-.9,1.8,1.18,1.15+Math.floor((s.depot||1)/5)*.24,'repair',s.depot);
 if(a.yard)crates(p,-L/2+1.1,-.85,Math.min(9,2+Math.floor(a.yard/10)));
 if(a.mail)building(p,-.6,-W/2+.80,1.5,1.1,.95+Math.min(3,Math.floor(a.mail/15))*.15,'warehouse',a.mail);
 if(a.express){let n=2+Math.min(6,Math.floor(a.express/10));for(let j=0;j<n;j++){let x=-L/2+1.1+j*1.15;container(p,x,.08,W/2-.65,1.05,.72,.64,M(j%2?'#a16c43':'#527c8c'));if(a.express>=100&&j%2===0)container(p,x,.73,W/2-.65,1.05,.72,.64,M('#82976e'))}}
 if(a.network){cy(p,L/2-.85,.86,-W/2+.85,.15,1.72,steel());for(let i=0;i<3;i++)beam(p,[L/2-.85,.75+i*.3,-W/2+.85],[L/2-.47,.75+i*.3,-W/2+.85],.025,steel());ball(p,L/2-.85,1.76,-W/2+.85,.09,M('#f3c35f',.2,.4,.7))}
 if(s.electric){for(let x=-L/2+1;x<L/2;x+=3.1){cy(p,x,1.55,mainZ-1.1,.055,3.10,steel());beam(p,[x,2.91,mainZ-1.1],[x,2.91,mainZ+.8],.05,steel())}beam(p,[-L/2+.3,2.88,mainZ],[L/2-.3,2.88,mainZ],.021,iron())}
 for(let i=0;i<7;i++){const x=-L/2+.55+i*(L-1.1)/6;tree(p,x,-W/2+.44,.66+(i%3)*.09)}for(let i=0;i<3;i++)tree(p,-L/2+.6,W/2-.55-i*.6,.75)
 for(let i=0;i<4+stage;i++){let x=-L/2+1+i*(L-2)/(3+stage);cy(p,x,.99,.0,.035,1.72,iron());ball(p,x,1.88,0,.115,M('#f2d89d',.02,.3,.32));}
 // The developed yards acquire actual cranes, docks, traffic shelters and moving people.
 if((s.incremental?.buildings?.freight||0)>=10 || s.warehouse>=6){let cx=-L*.39,cz=-W*.18,hh=1.8+Math.min(5,Math.floor((s.warehouse||1)/4))*.23;for(let dx of [-.64,.64])for(let dz of [-.44,.44]){beam(p,[cx+dx,.14,cz+dz],[cx+dx,hh,cz+dz],.068,M('#b38949'));beam(p,[cx+dx,.18,cz-dz],[cx+dx,hh,cz+dz],.038,steel())}bevel(p,cx,hh,cz,2.0,.25,1.22,M('#c49a46'),.04);let hoist=new T.Group();hoist.position.set(cx,hh-.18,cz);p.add(hoist);dynamic(hoist,'crane',{x:cx,range:.5});beam(hoist,[0,0,0],[0,-.77,0],.025,steel());bevel(hoist,0,-.84,0,.38,.16,.42,iron(),.035)}
 if(s.tracks>=7){for(let k=0;k<tracks;k++)for(let x of [-L*.38,L*.36]){cy(p,x,1.0,mainZ+k*2.7-1.07,.06,1.66,iron());bevel(p,x,1.90,mainZ+k*2.7-1.07,.32,.47,.29,iron(),.055);ball(p,x,1.98,mainZ+k*2.7-.91,.082,M('#d9b66f',.05,.30,.45))}}
 for(let i=0;i<Math.min(16,3+stage*2+(s.workers?.loader||0));i++){let x=-L*.40+i*L*.8/Math.max(1,Math.min(16,3+stage*2+(s.workers?.loader||0))-1),z=-.18-(i%2)*.34;const man=human(p,x,.30,z,{role:i%4===0?'staff':'passenger',seed:i,color:cloth[i%cloth.length],scale:.60,rank:stage>=4?3:0});man.rotation.y=i%2?Math.PI/2:-Math.PI/2;dynamic(man,'walk',{x,z,range:.65+stage*.09,phase:i*1.21,speed:.41+i%3*.04})}
 const signal=new T.Group();signal.position.set(L/2-1,0,mainZ-1);p.add(signal);cy(signal,0,.85,0,.06,1.5,steel());bevel(signal,0,1.65,0,.24,.46,.21,dark(),.035);ball(signal,0,1.75,.12,.075,M('#e06d54',.1,.3,t?.status==='running'?0.1:.7));ball(signal,0,1.57,.12,.075,M('#9ac977',.1,.3,t?.status==='running'?.7:0.1));
 if(t){let consist=new T.Group();p.add(consist);let train=createLocomotive(t),left=-L*.45;train.position.set(left+train.userData.length/2,.14,mainZ);consist.add(train);left+=train.userData.length+.15;for(let w of t.wagons||[]){let o=createWagon(w,t.model);if(left+o.userData.length>L/2-.45)break;o.position.set(left+o.userData.length/2,.14,mainZ);consist.add(o);left+=o.userData.length+.15}if(t.model>=93){const tail=createLocomotive(t);tail.rotation.y=Math.PI;if(left+tail.userData.length<L/2-.45){tail.position.set(left+tail.userData.length/2,.14,mainZ);consist.add(tail);left+=tail.userData.length}}
 if(t.status==='running'){let room=Math.max(0,L*.45-left);dynamic(consist,'train',{x:0,range:Math.min(1.0,room)})}
 if(train.userData.smoke){smoke(p,train.position.x+train.userData.smoke[0],train.userData.smoke[1]+.14,mainZ)}
 if(tracks>=2&&stage>=2&&Array.isArray(s.trains)){const another=s.trains.find(x=>x.uid!==t.uid);if(another){let q=createLocomotive(another);q.position.set(L*.24-q.userData.length*.5,.14,mainZ+2.7);if(q.userData.length<L*.75)p.add(q)}}
 }
 return p
}
function createInterior(subject){
 const w=subject.wagon||{id:'pass',level:1},id=w.id,v=w.level||1,s=tier(v),p=new T.Group(),L=9.3+s*.45,W=3.0,H=2.65,modern=modernWagonStyles.includes(id),lux=['lux','royal','premium','business','observation'].includes(id),restaurant=['restaurant','buffet'].includes(id),sleeper=['platz','coupe','lux'].includes(id),service=serviceStyles.includes(id),floorMat=M(s>=3?'#7b6251':s>=1?'#8f8271':'#a39075',.03,.82),upholstery=M(lux?'#4b6478':s>=2?'#386779':'#6d7565',.01,.82);
 // A full-size open cutaway, with roof and front wall removed to allow inspection.
 bevel(p,0,-.17,0,L+.30,.32,W+.26,iron(),.08);box(p,0,.03,0,L,.13,W,floorMat);
 for(let i=0;i<Math.floor(L/.25);i++)box(p,-L/2+.11+i*.25,.102,0,.015,.013,W,M('#615b50',.01,.9));
 box(p,0,.45,-W/2,L,.78,.13,M(s>=2?'#d9d6c6':'#b4a48a'));box(p,0,2.38,-W/2,L,.52,.13,white());box(p,0,.08,W/2,L,.13,.15,iron());
 for(let i=0;i<8;i++){let x=-L*.448+i*L*.896/7;box(p,x,1.43,-W/2,.12,1.42,.16,white());bevel(p,x+L*.055,1.47,-W/2-.022,L*.104,1.21,.055,glass(),.025)}
 for(let x of [-L/2,L/2]){box(p,x,1.38,0,.14,2.54,W,wall());bevel(p,x+Math.sign(x)*-.08,1.16,0,.06,2.20,.84,iron(),.04);bevel(p,x+Math.sign(x)*-.12,1.52,0,.025,.66,.55,glass(),.015)}
 for(let x of [-L*.46,L*.46]){bevel(p,x,2.48,0,.66,.18,W,white(),.06)}
 // A continuous ceiling-side light, reading lamps and upper luggage racks.
 for(let i=0;i<7;i++){let x=-L*.42+i*L*.14;bevel(p,x,2.32,-1.03,.74,.075,.15,M('#f9e4b7',.01,.4,.7),.018);if(!restaurant&&!service){box(p,x,2.12,-1.14,.91,.08,.56,iron());beam(p,[x-.42,2.13,-.86],[x+.42,2.13,-.86],.026,steel());if(i%2===0)bevel(p,x,2.27,-1.13,.37,.22,.33,M(cloth[i%cloth.length]),.04)}}
 if(restaurant){
  for(let i=0;i<4;i++){let x=-L*.35+i*L*.18,z=-.65;table(p,x,.1,z,.82,.74,s>=2?white():plank());for(let side of [-1,1]){let q=seat(p,x+side*.62,.10,z,upholstery);q.rotation.y=-side*Math.PI/2;if(i%2===0||s>=2){let guest=human(p,x+side*.62,.1,z,{seated:true,seed:i+side+3,color:cloth[(i+side+6)%cloth.length],scale:.84});guest.rotation.y=-side*Math.PI/2}}for(let dx of [-.21,.21]){cy(p,x+dx,.755,z,.125,.025,white());cy(p,x+dx,.79,z+.18,.044,.10,M('#e5e2d7'));if(s>=1)ball(p,x+dx,.79,z,.068,M('#b87846'),1,.5,1)}if(s>=2){cy(p,x,.76,z-.24,.055,.16,glass());ball(p,x,.92,z-.24,.075,M('#e1c170'))}}
  if(s>=2){for(let i=0;i<3;i++){let x=-L*.32+i*L*.22,z=.96;table(p,x,.10,z,.61,.54,white());for(let side of [-1,1]){let q=seat(p,x+side*.49,.10,z,upholstery);q.rotation.y=-side*Math.PI/2;if(i!==1||side===1){const person=human(p,x+side*.49,.10,z,{seated:true,seed:4+i,color:cloth[(i+2)%cloth.length],scale:.80});person.rotation.y=-side*Math.PI/2}}cy(p,x,.755,z,.105,.025,white());cy(p,x,.79,z+.12,.041,.08,glass());}}
  bevel(p,L*.39,.64,.65,1.43,1.10,1.05,M(s>=3?'#615a4d':'#8c775d'),.05);bevel(p,L*.39,1.20,.65,1.50,.09,1.12,steel(),.035);for(let i=0;i<3;i++){cy(p,L*.31+i*.25,1.34,.73,.11,.24,steel());cy(p,L*.31+i*.25,1.46,.73,.14,.035,dark())}human(p,L*.35,.10,-.04,{role:'staff',color:'#f0ede1',seed:2,scale:.91,rank:s});let waiter=human(p,-L*.15,.1,.24,{role:'staff',color:'#3a4b56',seed:1,scale:.91,rank:s});dynamic(waiter,'walk',{x:-L*.15,z:.24,range:L*.23,phase:.8,speed:.42})
 }else if(sleeper){
  let n=id==='lux'?3:4,span=L*.86/n;
  for(let i=0;i<n;i++){let x=-L*.43+(i+.5)*span;box(p,x-span*.5,1.02,-.64,.075,1.92,1.57,wall());for(let side of [-1,1]){let bx=x+side*span*.25;bevel(p,bx,.32,-.83,span*.42,.23,1.05,plank(),.05);bevel(p,bx,.48,-.83,span*.40,.12,.98,upholstery,.04);bevel(p,bx,.57,-1.18,span*.36,.11,.30,white(),.04);if(id!=='lux'){bevel(p,bx,1.41,-.83,span*.42,.16,1.02,iron(),.035);bevel(p,bx,1.54,-.83,span*.40,.13,.96,upholstery,.03)}}
   if(s>=1){for(let j=0;j<4;j++)beam(p,[x-span*.39,.47+j*.21,-.19],[x-span*.22,.47+j*.21,-.19],.026,steel());bevel(p,x,.67,-1.30,.42,.09,.43,plank(),.03)}
   if(s>=3){bevel(p,x,1.28,-1.36,.41,.30,.075,blackGlass(),.018);ball(p,x,1.83,-1.34,.08,M('#f8dfaf',.03,.3,.5));}
   if(i%2===0){let guest=human(p,x+span*.23,.21,-.63,{seated:true,seed:i,color:cloth[i],scale:.86});guest.rotation.y=-Math.PI/2}
  }
 }else if(service){
  for(let i=0;i<4;i++){let x=-L*.4+i*L*.21;for(let y of [.28,.91,1.52]){box(p,x,y,-.94,1.18,.08,.82,iron());for(let j=0;j<3;j++)bevel(p,x-.36+j*.36,y+.20,-.94,.30,.32,.49,M(j%2?'#a98455':'#a3a29a'),.03)}for(let xx of [-.56,.56])beam(p,[x+xx,.13,-1.33],[x+xx,1.90,-1.33],.035,steel())}
  bevel(p,L*.29,.61,.59,1.4,.95,.8,plank(),.05);human(p,L*.25,.1,.04,{role:'staff',seed:2,color:'#4b6570',rank:s})
 }else{
  let n=lux?4:6;for(let i=0;i<n;i++){let x=-L*.39+i*L*.78/(n-1);for(let z of [-1.03,.93]){let q=seat(p,x,.09,z,upholstery);q.rotation.y=Math.PI/2;if(!lux&&!['panorama','doubledeck'].includes(id)&&z<0){let q2=seat(p,x,.09,z+.43,upholstery);q2.rotation.y=Math.PI/2}if(i%2===0||s>=2){let passenger=human(p,x,.09,z,{seated:true,seed:i,color:cloth[i%cloth.length],scale:.82});passenger.rotation.y=Math.PI/2}if(s>=2&&lux)table(p,x+.47,.09,z,.38,.38,white());if(s>=3){bevel(p,x-.20,1.07,z,.05,.22,.30,blackGlass(),.016);bevel(p,x,.73,z,.32,.08,.37,trimForInterior(s),.027)}}}
  if(id==='doubledeck'){for(let i=0;i<7;i++)box(p,L*.38, .20+i*.17,.32-i*.10,.53,.10,.27,iron());box(p,L*.18,1.55,-.84,L*.48,.12,1.10,plank());for(let i=0;i<3;i++){const q=seat(p,L*.04+i*.87,1.62,-.84,upholstery);q.rotation.y=Math.PI/2}}
  if(['panorama','observation'].includes(id)){bevel(p,0,2.45,-1.10,L*.72,.14,.75,glass(),.045);for(let i=0;i<5;i++)box(p,-L*.31+i*L*.155,2.51,-1.1,.07,.07,.75,white())}
 }
 // Purchased services are visible as equipment in the cutaway.
 const svc=w.service||0;
 if(svc>=1){for(let x of [-L*.385,L*.385]){bevel(p,x,1.97,-1.34,.40,.22,.07,M('#263e48'),.02);for(let n=0;n<3;n++)box(p,x-.12+n*.1,1.97,-1.292,.045,.045,.018,M(n===1?'#96dce5':'#e9cc83',.08,.35,.6))}}
 if(svc>=2){for(let i=0;i<5;i++){let x=-L*.36+i*L*.16;if(restaurant){cy(p,x,1.14,-.65,.065,.13,white());cy(p,x+.13,1.08,-.65,.10,.018,steel());}else if(!service){bevel(p,x,1.13,-1.30,.25,.19,.09,M('#768f87'),.04);}}}
 if(svc>=3){bevel(p,L*.41,.72,.90,.38,1.14,.42,M('#3d515a'),.05);bevel(p,L*.41,1.19,.665,.28,.18,.035,blackGlass(),.018);box(p,L*.41,.96,.665,.22,.045,.042,steel());cy(p,L*.41,.88,.62,.055,.12,white())}
 if(svc>=4){for(let i=0;i<6;i++)bevel(p,-L*.38+i*L*.152,2.25,-.94,.76,.045,.10,M('#e2f2ff',.02,.35,.85),.012)}
 if(svc>=5){for(let x of [-L*.43,L*.43]){bevel(p,x,.81,.97,.45,1.22,.55,plank(),.05);bevel(p,x,1.46,.97,.49,.09,.58,brass(),.03);for(let n=0;n<5;n++)bevel(p,x-.14+n*.069,1.57,.96,.051,.16,.28,M(cloth[n]),.012)}}
 if(s>=4){box(p,0,.11,.20,L*.88,.035,.52,M('#8d5342'));for(let x of [-L*.36,L*.36])bevel(p,x,2.12,-.96,.28,.11,.31,brass(),.025)}
 return p
}
function trimForInterior(s){return s===4?brass():steel()}
function driverScene(subject){const p=new T.Group(),d=subject.driver||{level:1},spec=subject.spec||{},rank=tier(d.level||1);bevel(p,0,-.15,0,3.8,.29,3.3,M('#9b9281'),.09);bevel(p,0,.09,0,1.5,.20,1.26,M('#c3b39a'),.05);
 const person=human(p,0,.2,0,{role:'driver',color:spec.uniform||'#5e7768',seed:(d.uid||3)%4,rank,scale:1.55});
 // The upgraded uniform is a different cut and equipment set: formal jacket, badge, gloves, cap and radio.
 if(rank>=1){bevel(person,0,.86,.14,.34,.12,.09,M('#313c44'),.035);bevel(person,0,.86,.20,.10,.09,.035,steel(),.012)}
 if(rank>=2){bevel(person,-.16,1.02,.16,.13,.12,.04,brass(),.02);bevel(person,.15,.93,.16,.13,.25,.07,iron(),.025);beam(person,[.15,1.06,.16],[.15,1.24,.16],.017,steel())}
 if(rank>=3){bevel(person,0,1.41,.148,.14,.085,.025,brass(),.014);for(let x of [-.13,.13])for(let i=0;i<3;i++)box(person,x,1.128,-.06+i*.05,.09,.03,.035,brass())}if(rank>=4){bevel(person,0,1.03,.145,.32,.20,.035,M('#cebd83'),.015);bevel(person,0,1.46,0,.34,.095,.32,M('#c6ad72'),.05)}
 bevel(p,-1.17,.54,-.74,.64,.97,.55,iron(),.05);bevel(p,-1.17,1.07,-.74,.71,.12,.62,M('#526d77'),.03);for(let i=0;i<3;i++)ball(p,-1.35+i*.17,1.15,-.74,.055,M(['#9ccc8e','#e7c675','#bd6357'][i],.05,.3,.5));bevel(p,1.15,.42,-.75,.69,.74,.58,plank(),.04);bevel(p,1.15,.83,-.75,.77,.10,.66,iron(),.03);cy(p,1.12,.96,-.75,.16,.16,steel());if(rank>=2){bevel(p,.72,.74,-.35,.32,.48,.12,blackGlass(),.03)}
 return p
}
function stopScene(subject){
 const lv=Math.max(1,subject.level||1),s=tier(lv),id=subject.stop||0,p=new T.Group(),L=10+s*2,W=6.9+s*.7;
 bevel(p,0,-.30,0,L+.45,.56,W+.5,M('#74624e'),.15);bevel(p,0,-.05,0,L,.14,W,M(id%5===0?'#889568':'#6f936f'),.06);rail(p,L-.5,1.0,0,lv);
 const w=2.5+s*1.1;building(p,-L*.13,-W*.28,w,1.8+s*.20,1.2+s*.37,'station',lv);box(p,0,.17,-.22,L-.65,.26,1.0,M(s>=2?'#aeb4b1':'#b7ac95'));box(p,0,.32,.22,L-.71,.04,.055,M('#ecd68f'));
 if(s>=1){for(let x of [-L*.32,L*.12]){for(let dx of [-.7,.7])cy(p,x+dx,.9,-.35,.05,1.25,steel());bevel(p,x,1.55,-.35,1.78,.14,1.24,M('#57766c'),.045);bevel(p,x,.58,-.54,1.25,.12,.32,plank(),.03)}}
 if(s>=2){rail(p,L-.5,3.14,0,lv);building(p,L*.29,-W*.28,2.0,1.4,1.4+s*.15,'warehouse',lv);crates(p,L*.26,-W*.08,6)}
 if(s>=3){for(let x=-L*.41;x<L*.42;x+=2.6){cy(p,x,1.62,.35,.055,3.2,steel());beam(p,[x,3.0,.35],[x,3.0,1.79],.05,steel())}beam(p,[-L*.47,2.91,1.0],[L*.47,2.91,1.0],.021,iron());}
 if(s>=4){bevel(p,0,1.94,-.66,L*.86,.18,1.75,glass(),.065);for(let x of [-L*.39,-L*.12,L*.12,L*.39])for(let z of [-1.25,-.08])cy(p,x,1.02,z,.061,1.91,iron());for(let x of [-L*.39,L*.39])bevel(p,x,.85,-W*.39,.72,1.65,.76,glass(),.07)}
 for(let i=0;i<4+s;i++){let x=-L*.36+i*L*.72/(3+s),person=human(p,x,.31,-.23,{role:i===0?'staff':'passenger',color:cloth[i%cloth.length],seed:i,scale:.60,rank:s});person.rotation.y=Math.PI/2;if(i%2===0)dynamic(person,'walk',{x,z:-.23,range:.55,phase:i,speed:.43})}
 for(let i=0;i<5;i++)tree(p,-L*.42+i*L*.84/4,-W*.44,.65);return p
}
function prestigeScene(subject){
 const p=new T.Group(),rank=subject.prestige||0;bevel(p,0,-.20,0,5.1,.37,3.65,M('#59756b'),.11);cy(p,0,.16,0,1.19,.28,M('#ab9476'));cy(p,0,.38,0,.94,.18,brass());
 const medal=new T.Group();medal.position.set(0,1.35,0);p.add(medal);dynamic(medal,'trophy',{y:1.35});cy(medal,0,0,0,.76,.14,brass(),'z');cy(medal,0,0,.09,.64,.10,M(subject.ready?'#e7c469':'#a5bac1',.58,.35),'z');let star=[];for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.28:.49;star.push([Math.cos(a)*r,Math.sin(a)*r])}profile(medal,0,0,.18,star,.07,brass(),.022);
 for(let i=0;i<Math.min(10,rank+1);i++){let a=i*Math.PI*2/Math.min(10,rank+1);cy(p,Math.cos(a)*1.48,.20,Math.sin(a)*1.18,.095,.32,rank>0?brass():steel());ball(p,Math.cos(a)*1.48,.42,Math.sin(a)*1.18,.095,M('#f4d18c',.35,.25,.2))}
 return p
}
function smoke(p,x,y,z){for(let i=0;i<5;i++){let m=new T.MeshStandardMaterial({color:'#adb6b4',transparent:true,opacity:.23,roughness:1,depthWrite:false}),o=ball(p,x,y,z,.15,m);o.castShadow=false;dynamic(o,'smoke',{x,y,z,phase:i/5});}}
function trainScene(t){const p=new T.Group(),consist=new T.Group(),loc=createLocomotive(t);p.add(consist);consist.add(loc);let x=loc.userData.length/2;for(let w of t.wagons||[]){const o=createWagon(w,t.model);o.position.x=x+.16+o.userData.length/2;consist.add(o);x+=o.userData.length+.16}
 if(t.model>=93){const tail=createLocomotive(t);tail.rotation.y=Math.PI;tail.position.x=x+.16+tail.userData.length/2;consist.add(tail);x+=tail.userData.length+.16}
 const left=-loc.userData.length/2-1.2,right=x+1.2,L=right-left;rail(p,L,0,(left+right)/2,14);bevel(p,(left+right)/2,-.12,0,L+.35,.25,3.05,M('#867c6a',.02,.88),.09);
 consist.position.y=.12;p.userData.locomotiveLength=loc.userData.length;p.userData.locomotiveHeight=loc.userData.height;dynamic(consist,'studioTrain',{x:0,range:.66});if(loc.userData.smoke){const [xx,yy,zz]=loc.userData.smoke;smoke(p,xx,yy+.12,zz)}return p
}
function wagonScene(subject){let p=new T.Group(),o=createWagon(subject.wagon,subject.model);o.position.y=.12;p.add(o);let L=o.userData.length+1.4;rail(p,L,0,0,Math.max(1,subject.wagon.level||1));bevel(p,0,-.12,0,L+.35,.25,3.05,M('#867c6a',.02,.88),.09);return p}
export {createInterior,driverScene,stopScene,prestigeScene,trainScene,wagonScene};
function studioEnvironment(renderer){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,0,384);g.addColorStop(0,'#c7e4f4');g.addColorStop(.42,'#60727e');g.addColorStop(.62,'#393c39');g.addColorStop(1,'#a8a099');ctx.fillStyle=g;ctx.fillRect(0,0,768,384);for(let [x,y,w,h,c] of [[60,44,150,110,'#fff5da'],[370,78,100,150,'#d7efff'],[620,40,90,120,'#fff0c8']]){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(tx);tx.dispose();pm.dispose();return rt}
function batchStatic(root){
 root.updateMatrixWorld(true);const groups=new Map();
 root.traverse(o=>{if(!o.isMesh||o.userData.motion||o.material.transparent)return;let anchor=o.parent;while(anchor!==root&&!anchor.userData.motion)anchor=anchor.parent;let k=anchor.uuid+o.geometry.uuid+o.material.uuid,items=groups.get(k);if(!items){items={anchor,list:[]};groups.set(k,items)}items.list.push(o)});
 for(const {anchor,list:items}of groups.values()){if(items.length<4)continue;const mesh=new T.InstancedMesh(items[0].geometry,items[0].material,items.length),inv=anchor.matrixWorld.clone().invert();mesh.castShadow=mesh.receiveShadow=true;items.forEach((o,i)=>{mesh.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();anchor.add(mesh)}
}
export function mount(host,t,{mode='train',state={}}={}){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const root=mode==='station'?createStationModel(state,t):mode==='interior'?createInterior(t):mode==='wagon'?wagonScene(t):mode==='driver'?driverScene(t):mode==='stop'?stopScene(t):mode==='prestige'?prestigeScene(t):trainScene(t);
 const scene=new T.Scene();scene.add(root);const modelBounds=new T.Box3().setFromObject(root);batchStatic(root);const animated=[];root.traverse(o=>{if(o.userData.motion)animated.push(o)});let env;try{env=studioEnvironment(renderer);scene.environment=env.texture}catch(e){console.warn('Railway light studio unavailable',e)}
 const size=modelBounds.getSize(new T.Vector3()),center=modelBounds.getCenter(new T.Vector3()),isDiorama=['station','stop'].includes(mode);
 scene.add(new T.HemisphereLight('#e2f2ff','#766d5e',2.05));
 for(let [color,int,x,y,z]of [['#fff0d6',3.3,-4,9,5],['#a9d6f9',2.0,5,6,-5],['#fff2dc',.75,4,3,7]]){let l=new T.DirectionalLight(color,int);l.position.set(x,y,z);if(int===3.3){l.castShadow=true;const e=Math.max(6,Math.min(75,isDiorama?Math.max(size.x,size.z)*.73:Math.max(size.x*.60,6)));l.shadow.camera.left=-e;l.shadow.camera.right=e;l.shadow.camera.top=e;l.shadow.camera.bottom=-e;l.shadow.camera.near=.1;l.shadow.camera.far=240;l.position.set(center.x-e*.48,e*1.25,center.z+e*.72);l.shadow.mapSize.set(devicePixelRatio>1.5?1024:2048,devicePixelRatio>1.5?1024:2048);l.shadow.normalBias=.045;l.shadow.bias=-.0005;l.target.position.copy(center);scene.add(l.target)}scene.add(l)}
 const camera=new T.PerspectiveCamera(36,1,.08,700),canvas=renderer.domElement;
 let focus=mode==='train'?'loco':'all',yaw=mode==='interior'?-.42:-.65,pitch=mode==='interior'?.68:isDiorama?.51:.31,zoom=mode==='train'?1.25:1,pan=0,dead=false,drag=null,observer,visibility,frame=0,lastDraw=0,dirty=true,visible=true,playing=true,demo=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce)playing=false;
 canvas.className='rail3DCanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','Интерактивная объёмная модель. Перетащи для поворота, колесо мыши для приближения.');host.replaceChildren(canvas);
 function setupCamera(){const w=Math.max(240,host.clientWidth||600),h=Math.max(285,Math.min(620,w*(isDiorama?.72:mode==='interior'?.65:.54)));renderer.setPixelRatio(Math.min(1.75,Math.max(1.25,devicePixelRatio||1)));renderer.setSize(w,h,false);canvas.style.width=w+'px';canvas.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();const target=center.clone(),extent=size.clone();
  if(focus==='loco'&&mode==='train'){target.set(0,Math.max(1.1,(root.userData.locomotiveHeight||2.6)*.52),0);extent.set(root.userData.locomotiveLength+1.1,root.userData.locomotiveHeight||3.2,3.0)}
  if(mode==='interior'&&pan!==0){target.x=pan;target.y=.85;extent.set(3.9,2.4,3.1)}
  const dist=Math.max(extent.y+extent.z*.38,extent.z*.72,extent.x/Math.min(camera.aspect,2.15))*1.78/zoom+1.45;camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*dist,target.y+Math.sin(pitch)*dist,target.z+Math.cos(yaw)*Math.cos(pitch)*dist);camera.lookAt(target)
 }
 function animate(ms){let time=ms*.001;for(let o of animated){let a=o.userData.motion;
  if(a.kind==='wheel'){if(demo||t.status==='running')o.rotation.z=-time*2.7;else o.rotation.z=0}
  else if(a.kind==='swing'){let pace=a.amount;let walk=false;for(let parent=o.parent;parent;parent=parent.parent)if(parent.userData.motion?.kind==='walk'){walk=true;break}o.rotation[a.axis||'x']=Math.sin(time*(walk?3.5:1.6)+a.phase)*(walk?pace:pace*.035)}
  else if(a.kind==='walk'){let theta=time*a.speed+a.phase;o.position.x=a.x+Math.sin(theta)*a.range;o.position.z=a.z;o.rotation.y=Math.cos(theta)>=0?Math.PI/2:-Math.PI/2}
  else if(a.kind==='crane')o.position.x=a.x+Math.sin(time*.7)*a.range;
  else if(a.kind==='smoke'){let ph=(time*.26+a.phase)%1;o.position.set(a.x+ph*.65,a.y+ph*.93,a.z+ph*.16);o.scale.setScalar(.85+ph*2.5);o.material.opacity=(1-ph)*.30}
  else if(a.kind==='train'||a.kind==='studioTrain'){o.position.x=a.x+(a.kind==='train'||demo?Math.sin(time*.57)*a.range:0)}
  else if(a.kind==='trophy'){o.position.y=a.y+Math.sin(time*1.6)*.11;o.rotation.y=Math.sin(time*.60)*.40}
 }}
 function draw(ms){frame=0;if(dead||!canvas.isConnected)return;if(!visible||document.hidden)return;if(dirty||ms-lastDraw>=48){if(dirty){setupCamera();dirty=false}if(playing)animate(ms);else if(demo)animate(0);renderer.render(scene,camera);lastDraw=ms}
  if(playing&&animated.length)frame=requestAnimationFrame(draw)
 }
 function update(){dirty=true;if(!dead&&!frame&&visible)frame=requestAnimationFrame(draw)}
 const down=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)},move=e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(.06,Math.min(1.23,pitch+(e.clientY-drag.y)*.006));drag.x=e.clientX;drag.y=e.clientY;update()},up=()=>drag=null;
 const wheel=e=>{e.preventDefault();zoom=Math.max(.55,Math.min(2.75,zoom-e.deltaY*.001));update()};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);canvas.addEventListener('wheel',wheel,{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')yaw-=.22;if(e.key==='ArrowRight')yaw+=.22;if(e.key==='ArrowUp')pitch=Math.min(1.23,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(.06,pitch-.12);if(e.key==='+')zoom=Math.min(2.75,zoom+.2);if(e.key==='-')zoom=Math.max(.55,zoom-.2);update()});
 function onVisibility(){if(!document.hidden)update()}
 document.addEventListener('visibilitychange',onVisibility);
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(update);observer.observe(host)}
 if(typeof IntersectionObserver!=='undefined'){visibility=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;if(visible)update();else if(frame){cancelAnimationFrame(frame);frame=0}},{rootMargin:'60px'});visibility.observe(host)}update();
 return {rotate(d){yaw+=d;update()},zoom(d){zoom=Math.max(.55,Math.min(2.75,zoom+d));update()},focus(v){if(mode!=='train')return;focus=v;zoom=v==='loco'?1.25:1;update()},pan(d){if(mode!=='interior')return;pan=Math.max(-size.x*.40,Math.min(size.x*.40,pan+d));zoom=1.3;update()},play(){playing=!playing;update();return playing},demo(){if(mode!=='train')return;demo=!demo;playing=true;update();return demo},reset(){yaw=mode==='interior'?-.42:-.65;pitch=mode==='interior'?.68:isDiorama?.51:.31;zoom=focus==='loco'?1.25:1;pan=0;update()},dispose(){if(dead)return;dead=true;cancelAnimationFrame(frame);observer?.disconnect();visibility?.disconnect();document.removeEventListener('visibilitychange',onVisibility);env?.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.material?.transparent)o.material.dispose()});renderer.dispose();renderer.forceContextLoss();canvas.remove();for(let g of caches.g.values())g.dispose();for(let m of caches.m.values())m.dispose();caches.g.clear();caches.m.clear()}}
}
