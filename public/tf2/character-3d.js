/* TankFarm — original editable, anatomically proportioned studio character. */
import * as T from './three.module.js';
import {ITEM_MAP,APPEARANCE} from './character-data.js?v=20261222-hero-v5';
const PI=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const col=(c,k)=>new T.Color(c).multiplyScalar(k);
function mat(c,rough=.7,metal=0){return new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal})}
function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a}
function ball(g,x,y,z,sx,sy,sz,m){let a=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);a.scale.set(sx,sy,sz);return a}
function tube(g,pts,r,m,segments=12){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return mesh(g,new T.TubeGeometry(c,segments,r,7,false),m)}
function rod(g,a,b,r1,r2,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);let o=mesh(g,new T.CylinderGeometry(r2,r1,v.length(),18),m,...A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function surface(g,rings,m,detail=48,warp=null){const pos=[],idx=[],uv=[];for(let j=0;j<rings.length;j++){let [y,rx,rz,z=0,x=0]=rings[j];for(let i=0;i<detail;i++){const a=i/detail*PI*2,p=[x+Math.sin(a)*rx,y,z+Math.cos(a)*rz];if(warp)warp(p,a,j);pos.push(...p);uv.push(i/detail,j/Math.max(1,rings.length-1))}}for(let j=0;j<rings.length-1;j++)for(let i=0;i<detail;i++){let a=j*detail+i,b=j*detail+(i+1)%detail,c=a+detail,d=b+detail;idx.push(a,b,c,b,d,c)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,m)}
function seam(g,points,m,width=.0016){tube(g,points,width,m,Math.max(4,points.length*3))}
function torus(g,x,y,z,rx,ry,r,m){let a=mesh(g,new T.TorusGeometry(1,r/Math.max(rx,ry),10,48),m,x,y,z);a.scale.set(rx,ry,Math.max(rx,ry));return a}
function texture(seed){const c=document.createElement('canvas');c.width=c.height=128;let q=c.getContext('2d'),d=q.createImageData(128,128);for(let i=0;i<128*128;i++){let v=210+Math.floor((Math.sin(i*12.9898+seed)*43758.5453%1+1)*16);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}q.putImageData(d,0,0);let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);t.colorSpace=T.SRGBColorSpace;return t}
function cloth(c,seed){let a=new T.MeshPhysicalMaterial({color:c,roughness:.79,sheen:0.22,sheenColor:new T.Color(c).multiplyScalar(.65),sheenRoughness:.85});a.map=texture(seed);a.bumpMap=a.map;a.bumpScale=.0014;return a}
function dispose(obj){const gs=new Set(),ms=new Set(),ts=new Set();obj.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(let m of Array.isArray(o.material)?o.material:[o.material]){ms.add(m);if(m.map)ts.add(m.map)}});gs.forEach(g=>g.dispose());ts.forEach(t=>t.dispose());ms.forEach(m=>m.dispose())}
function clothes(x,k){return ITEM_MAP.get(x.equipped?.[k])||ITEM_MAP.get(k+'-0-0')}
export function createCharacter(x){
 const ap={...APPEARANCE,...x.appearance},hero=new T.Group(),body=new T.Group();hero.add(body);
 const female=x.gender==='female',scaleH=(female?.965:1)*(.90+ap.height*.20),frame=.87+ap.body*.25;body.scale.set(frame,scaleH,1);
 const skin=new T.MeshPhysicalMaterial({color:ap.skin,roughness:.59,clearcoat:.06,clearcoatRoughness:.8}),skinShadow=mat(col(ap.skin,.75),.75),skinLight=mat(col(ap.skin,1.08),.72),lip=mat(col(ap.skin,female?.63:.68),.52),hair=mat(ap.hairColor,.77),hairHi=mat(col(ap.hairColor,1.25),.67),white=mat('#e7e2da',.32),iris=mat(ap.eye,.3),pupil=mat('#161b1b',.25),steel=mat('#b4b8b2',.25,.78),gold=mat('#c5a15e',.27,.72),black=mat('#20272a',.75);
 const top=clothes(x,'top'),bottom=clothes(x,'bottom'),shoes=clothes(x,'shoes'),ht=clothes(x,'hair'),glass=clothes(x,'glasses'),hat=clothes(x,'hat'),beard=clothes(x,'beard'),neck=clothes(x,'neck'),watch=clothes(x,'watch'),bag=clothes(x,'bag'),ear=clothes(x,'ear'),dress=clothes(x,'dress'),hosiery=clothes(x,'hosiery'),clip=clothes(x,'hairClip'),ring=clothes(x,'ring'),bracelet=clothes(x,'bracelet'),belt=clothes(x,'belt');
 const wearingDress=female&&dress.style>0,upper=wearingDress?dress:top,k=upper.kind,old=upper.kind==='legacy',shirt=cloth(upper.color,upper.style+upper.variant),pants=cloth(bottom.color,bottom.style+20),shoe=mat(shoes.color,.47),shade=mat(col(upper.color,.66),.75),stitch=mat(col(upper.color,1.24),.83),denimSeam=mat(col(bottom.color,1.18),.8);
 const shoulderW=female?.152:.185,hipW=female?.176:.155,waistW=female?.116:.147,hipZ=female?.112:.098,chestZ=female?.118:.098,torsoZ=female?.092:.091;
 const coat=!wearingDress&&(old?[7,8,9,10,11,13,14,15].includes(top.style):['cardigan','windbreaker','tracksuit','beltCoat','bomber','tuxedo'].includes(k)),long=!wearingDress&&(old?[10,11,13].includes(top.style):['beltCoat','tunic'].includes(k)),short=old?[0,2,3,12].includes(top.style):['fittedTee','blouse','puffBlouse','shortShirt','vest','silkShirt','shirtDress','wrapDress','fitFlareDress','laceDress'].includes(k),sleeveless=['cami','tankTop','knitTop','corset','sundress','sheath','cocktail','maxiDress','offshoulder','eveningDress','ballDress','asymDress','vest'].includes(k),straps=['cami','sundress','knitTop','maxiDress','cocktail','eveningDress','asymDress'].includes(k),wide=coat?.014:.001;
 const hem=wearingDress?1.06:long?.87:['cami','knitTop','corset'].includes(k)?1.12:1.04;
 // Separate shoulder, bust, waist and hip contours; garments are ring meshes, not decals.
 surface(body,[[1.36,.063,.052],[1.405,.063,.057],[1.46,.057,.058],[1.50,.057,.05]],skin);
 const torsoRings=[[hem,hem<1.10?hipW:waistW,hem<1.10?hipZ:torsoZ,-.010],[Math.max(hem+.016,1.105),waistW,torsoZ],[1.23,female?.145:.158,chestZ],[1.31,shoulderW,chestZ-.006],[1.365,shoulderW*.92,.083],[1.405,.100,.067],[1.416,.060,.055]];
 if(sleeveless){
  surface(body,[[1.22,female?.15:.159,chestZ-.005],[1.31,shoulderW-.007,chestZ-.008],[1.365,shoulderW*.88,.081],[1.405,.098,.067],[1.416,.061,.055]],skin,48);
  const neckline=['offshoulder','corset','ballDress'].includes(k)?1.305:1.348;
  surface(body,[[hem,hem<1.10?hipW:waistW,hem<1.10?hipZ:torsoZ,-.01],[Math.max(hem+.016,1.11),waistW,torsoZ],[1.21,female?.147:.16,chestZ],[1.285,female?.157:.174,chestZ],[neckline,shoulderW*.93,.096]],shirt,56,(p,a,j)=>{if(j===4)p[1]-=.028*Math.max(0,Math.cos(a));});
  if(straps||k==='tankTop'||k==='vest')for(let d of [-1,1])tube(body,[[d*.106,1.305,.098],[d*.106,1.39,.046],[d*.108,1.376,-.047],[d*.111,1.31,-.087]],k==='tankTop'||k==='vest'?.018:.007,shirt,14);
  if(k==='offshoulder')for(let d of [-1,1])ball(body,d*shoulderW,1.302,0,.050,.034,.052,shirt);
 }else{
  surface(body,torsoRings.map(([y,rx,rz,z=0])=>[y,rx+wide,rz+wide,z]),shirt,56,(p,a,j)=>{if(j>0&&j<7)p[2]+=.002*Math.sin(a*9+j*2)});
 }
 const collar=coat||(old&&[1,2,3,14].includes(top.style))||['blouse','denimShirt','shortShirt','shirtDress','silkShirt','tuxedo','cardigan'].includes(k);
 if(collar&&!sleeveless){
  const inner=mat(k==='tuxedo'?'#f0ece0':old&&top.style===8?'#d4d0c0':'#ded9cd',.82);
  surface(body,[[1.27,.07,.092,.008],[1.335,.078,.09],[1.39,.068,.071],[1.415,.060,.055]],inner);
  for(let side of [-1,1]){
   let pts=[[side*.062,1.403,.062],[side*.106,1.36,.09],[side*.051,1.24,chestZ+.011],[side*.017,1.35,.105]];
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();let m=shade.clone();m.side=T.DoubleSide;mesh(body,geom,m);
   seam(body,[pts[0],pts[1],pts[2]],stitch,.0018);
  }
  seam(body,[[0,1.26,chestZ+.01],[0,1.16,torsoZ+.01],[0,hem+.025,hipZ+.005]],shade,.0025);
  for(let i=0;i<5;i++)ball(body,.009,1.265-i*.039,Math.max(torsoZ+.012,chestZ-.01),.005,.005,.0028,k==='tuxedo'||old&&[14,15].includes(top.style)?gold:shade)
 }else if(!sleeveless)torus(body,0,1.398,.002,.07,.055,.005,shade).rotation.x=PI/2;
 if(coat||old&&top.style===12||['vest','denimShirt','shirtDress'].includes(k))for(let d of [-1,1]){seam(body,[[d*.068,1.17,.109],[d*.13,1.17,.097],[d*.125,1.11,.098],[d*.067,1.11,.108],[d*.068,1.17,.109]],stitch,.0015);seam(body,[[d*.07,1.178,.11],[d*.132,1.178,.099]],shade,.004)}
 if(old&&top.style===6||['windbreaker','bomber','tracksuit'].includes(k)){ball(body,0,1.385,-.078,.103,.08,.063,shirt);for(let d of [-1,1])seam(body,[[d*.044,1.39,.074],[d*.033,1.30,.106]],stitch,.0025)}
 if(old&&[4,5].includes(top.style)||k==='jumper')for(let i=0;i<14;i++){let a=i*PI/7;seam(body,[[Math.sin(a)*.062,1.41,.054*Math.cos(a)],[Math.sin(a)*.062,1.455,.054*Math.cos(a)]],shade,.0018)}
 if(k==='wrapDress'||k==='corset'){seam(body,[[-.10,1.34,.101],[.06,1.23,chestZ+.014],[.02,1.11,torsoZ+.009]],stitch,.004);if(k==='corset')for(let d of [-1,1])seam(body,[[d*.07,1.28,.101],[d*.05,1.15,.095],[d*.07,1.12,.099]],stitch,.003)}
 if(k==='beltCoat'||k==='wrapDress'||k==='fitFlareDress'||k==='ballDress'){torus(body,0,1.12,-.005,waistW+.002,torsoZ+.004,.008,shade).rotation.x=PI/2}
 // Articulated arms and hands; actual sleeve lengths and puffs.
 const armX=female?.225:.252,elbowX=female?.211:.235,armR=female?.052:.064;
 for(let d of [-1,1]){
  const shoulder=[d*(shoulderW-.006),1.337,0],elbow=[d*elbowX,1.105,.015],wrist=[d*armX,.91,.025];
  ball(body,...shoulder,armR+.007,.076,armR+.005,sleeveless?skin:shirt);
  rod(body,shoulder,elbow,armR,.040+wide,(short||sleeveless)?skin:shirt);
  if(short&&!sleeveless){let end=k==='puffBlouse'?[d*(shoulderW+.029),1.235,.006]:[d*(shoulderW+.037),k==='sleevedDress'?1.17:1.23,.006];rod(body,shoulder,end,armR+.006,armR*.82,shirt);if(k==='puffBlouse')ball(body,d*(shoulderW+.023),1.285,.007,.063,.067,.059,shirt)}
  if(short||sleeveless)rod(body,elbow,wrist,.039,.025,skin);else {rod(body,elbow,wrist,.043+wide,.030+wide,shirt);rod(body,[d*(armX-.003),.944,.024],wrist,.034,.032,shade);rod(body,wrist,[d*armX,.89,.025],.025,.024,skin)}
  ball(body,d*armX,.866,.029,.026,.049,.019,skin);for(let i=0;i<4;i++){let x0=d*(armX-.016+i*.010),y=.835-i*.001,dx=d*i*.001;rod(body,[x0,y+.016,.034],[x0+dx,y-.016+(i===0?.009:0),.038],.0058,.0043,skin);ball(body,x0+dx,y-.016+(i===0?.009:0),.038,.0047,.007,.0048,skin)}
  rod(body,[d*(armX-.016),.881,.037],[d*(armX-.031),.851,.048],.008,.006,skin);
 }
 // Skirts and dresses have real cloth hems with pleats / slits / layering.
 const bk=bottom.kind,skirtKind=bk.endsWith('Skirt')||bk==='skort',isSkirt=wearingDress||skirtKind;
 const skirtStyle=wearingDress?k:bk,skirtMat=wearingDress?shirt:pants;
 const skirtHems={miniSkirt:.76,kneeSkirt:.54,pleatedSkirt:.68,pencilSkirt:.52,denimSkirt:.67,midiSkirt:.35,maxiSkirt:.12,wrapSkirt:.47,skort:.72,sundress:.54,sheath:.53,fitFlareDress:.56,cocktail:.67,shirtDress:.53,maxiDress:.13,sleevedDress:.43,offshoulder:.54,eveningDress:.13,wrapDress:.48,ballDress:.12,laceDress:.38,asymDress:.29};
 if(isSkirt){
  const sy=skirtHems[skirtStyle]??.60,full=['ballDress','fitFlareDress','pleatedSkirt'].includes(skirtStyle),slim=['sheath','pencilSkirt'].includes(skirtStyle),longSkirt=sy<.40,wideHem=slim?hipW*.99:full?(longSkirt?.36:.258):longSkirt?.245:hipW+.037,depth=slim?hipZ*.95:full?(longSkirt?.25:.17):hipZ+.038,pleats=['ballDress','pleatedSkirt','fitFlareDress','laceDress','sundress'].includes(skirtStyle);
  const skirtRings=[[sy,wideHem,depth,-.006],[sy+.08,wideHem*.97,depth*.96,-.007],[(sy+1.05)*.5,(wideHem+hipW)*.5,(depth+hipZ)*.5,-.008],[.98,hipW,hipZ,-.008],[1.07,waistW+.006,torsoZ+.008,-.006],[1.12,waistW+.002,torsoZ+.004,-.003]].sort((a,b)=>a[0]-b[0]);
  surface(body,skirtRings,skirtMat,80,(p,a,j)=>{if(j===0&&skirtStyle==='asymDress')p[1]+=.15*Math.sin(a);if(pleats&&j<4){let r=.007*Math.cos(a*18)*(1-j*.2);p[0]+=Math.sin(a)*r;p[2]+=Math.cos(a)*r}});
  const trim=mat(col(wearingDress?dress.color:bottom.color,.67),.77);
  if(pleats)for(let i=0;i<18;i++){let a=i*PI/9;seam(body,[[wideHem*Math.sin(a),sy+.012,depth*Math.cos(a)-.006],[(wideHem+hipW)*.5*Math.sin(a),(sy+1.05)*.5,(depth+hipZ)*.5*Math.cos(a)-.008],[hipW*Math.sin(a),.98,hipZ*Math.cos(a)-.008]],trim,.0014)}
  if(['wrapSkirt','wrapDress','shirtDress','denimSkirt','pencilSkirt'].includes(skirtStyle)){seam(body,[[.064,1.09,.084],[.09,.91,.11],[.02,sy+.015,depth+.003]],trim,.003);if(skirtStyle==='shirtDress')for(let j=0;j<4;j++)ball(body,0,1.01-j*.08,.108,.005,.005,.004,trim)}
  if(skirtStyle==='laceDress'){for(let i=0;i<28;i++){let a=i*2*PI/28;ball(body,Math.sin(a)*wideHem,sy+.025,Math.cos(a)*depth-.006,.007,.010,.007,stitch)}}
  // Fitted opaque undershorts at the pelvis, no exposed anatomy beneath garments.
  const lining=mat(col(wearingDress?dress.color:bottom.color,.55),.85);
  surface(body,[[.83,hipW*.87,hipZ*.88,-.009],[.89,hipW*.96,hipZ*.96,-.007],[.97,hipW*.98,hipZ],[1.04,waistW,torsoZ]],lining);
 }else surface(body,[[.83,hipW*.89,hipZ*.94,-.009],[.89,hipW,hipZ,-.007],[.97,hipW*.96,hipZ],[1.04,waistW,torsoZ]],pants);
 const shortHem={denimShort:.73,summerShort:.71,bermuda:.57,sportShort:.76,cargoShort:.64,highShort:.77,capri:.33};
 const pantHem=isSkirt?.81:shortHem[bk]??.105,legX=female?.086:.082,legScale=female?.93:1;
 const shoeK=shoes.kind,heels=['lowHeel','heel','stiletto','heelSandals','platform','heelBoot','pumps'].includes(shoeK),heelHeight=heels?({lowHeel:.04,heel:.08,stiletto:.105,heelSandals:.085,platform:.09,heelBoot:.079,pumps:.074}[shoeK]):0;
 for(let d of [-1,1]){
  const xx=d*legX;
  const legRings=[[.105,.040,.045,0,xx],[.20,.048,.052,-.003,xx],[.34,.056,.060,-.009,xx],[.48,.052,.054,.011,xx],[.57,.062,.066,.005,xx],[.73,.074,.080,-.006,xx],[.87,.079,.081,-.005,xx]].map(([y,rx,rz,z,x])=>[y,rx*legScale,rz*legScale,z,x]);
  function cut(y,end=.87){const take=(v)=>{for(let i=1;i<legRings.length;i++){let lo=legRings[i-1],hi=legRings[i];if(v<=hi[0]){let t=clamp((v-lo[0])/(hi[0]-lo[0]),0,1);return lo.map((n,j)=>j===0?v:n+(hi[j]-n)*t)}}return [...legRings.at(-1)]};return [take(y),...legRings.filter(r=>r[0]>y&&r[0]<end),take(end)]}
  if(pantHem>.106)surface(body,legRings,skin,36);
  // Socks, stockings and tights are layers on the actual lower leg; trousers cover them.
  let hk=hosiery.kind,hEnd={ankleSock:.145,crewSock:.235,sportSock:.26,kneeSock:.47,stocking:.73,sheerTights:.87,opaqueTights:.87,stripeSock:.46,laceStocking:.74}[hk];
  if(hosiery.style&&hEnd&&pantHem>.106){let cap=Math.min(pantHem+.008,hEnd),tint=hk==='sheerTights'?new T.Color(ap.skin).lerp(new T.Color(hosiery.color),.43):hosiery.color,hm=cloth(tint,hosiery.style+150);if(cap>.111){surface(body,cut(.105,cap).map(([y,rx,rz,z,x])=>[y,rx+.002,rz+.002,z,x]),hm,36);if(cap<hEnd+.001&&hk!=='sheerTights'){let rr=cut(cap,cap)[0];torus(body,xx,cap-.003,rr[3],rr[1]+.003,rr[2]+.003,.003,mat(col(hosiery.color,.72))).rotation.x=PI/2}if(['sportSock','stripeSock','laceStocking'].includes(hk))for(let j=0;j<3;j++){let y=cap-.015-j*.009;if(y>.108){let rr=cut(y,y)[0];torus(body,xx,y,rr[3],rr[1]+.004,rr[2]+.004,.0024,white).rotation.x=PI/2}}}}
  if(!isSkirt){let leg= cut(pantHem).map(([y,rx,rz,z,x])=>{let e=bk==='flare'?.030*Math.max(0,1-(y-.105)/.43):bk==='wideLeg'?.026:bk==='leggings'?-.002:bk==='joggers'?.008:.004;return [y,rx+e,rz+e*.7,z,x]});surface(body,leg,pants,40);seam(body,leg.map(([y,rx,rz,z,x])=>[x+d*(rx+.001),y,z]),denimSeam,.0016);
   if([2,4,10].includes(bottom.style)&&bk==='legacy'||bk==='cargoShort'){ball(body,d*(legX+.027),Math.max(pantHem+.045,.68),.069,.043,.053,.012,pants);seam(body,[[d*(legX-.004),Math.max(pantHem+.08,.716),.079],[d*(legX+.061),Math.max(pantHem+.08,.716),.068],[d*(legX+.058),Math.max(pantHem+.043,.645),.069]],denimSeam,.002)}
   if(pantHem>.106){let rr=leg[0];torus(body,xx,pantHem+.004,rr[3],rr[1],rr[2],.003,denimSeam).rotation.x=PI/2}
  }
  // Anatomical feet with visibly different closed shoes, open shoes, soles and heel shapes.
  const bare=shoeK==='bare',openShoe=['slides','sandals','heelSandals','mules','slippers'].includes(shoeK),footSkin=hosiery.style&&['ankleSock','crewSock','sportSock','kneeSock','stocking','sheerTights','opaqueTights','stripeSock','laceStocking'].includes(hosiery.kind)&&bare?mat(hosiery.color):skin;
  if(bare||openShoe||heels){ball(body,xx,.063+heelHeight*.42,.044,.043,.038,.086,footSkin);for(let j=0;j<5;j++)ball(body,xx+(j-2)*.014,.042,.116-(j>2?(j-2)*.009:0),.010,.012,.018-j*.001,footSkin);ball(body,xx,.086+heelHeight*.45,-.005,.039,.047,.046,footSkin)}
  if(bare){if(pantHem<=.106)ball(body,xx,.117,0,.041,.035,.043,skin)}
  else if(heels){const platform=shoeK==='platform',sole=mat(col(shoes.color,.55),.51,.1);
   ball(body,xx,.031+(platform?.025:0),.065,.047,platform?.023:.012,.093,sole);const toe=ball(body,xx,.054+(platform?.025:0),.075,.045,.024,.073,shoe);toe.rotation.x=.12;
   if(shoeK==='heelSandals'){tube(body,[[xx-.039,.062,.086],[xx,.078,.085],[xx+.039,.062,.086]],.009,shoe,12);tube(body,[[xx-.037,.11,-.022],[xx,.133,-.028],[xx+.037,.11,-.022]],.008,shoe,12)}
   else {let q=ball(body,xx,.082+heelHeight*.42,-.01,.041,.034,.046,shoe);q.rotation.x=-.38}
   const r=shoeK==='stiletto'?.0055:shoeK==='platform'?.033:shoeK==='lowHeel'?.021:.014;rod(body,[xx,.012,-.048],[xx,.029+heelHeight,-.037],r,r*1.35,sole);
   if(shoeK==='heelBoot')surface(body,[[.12,.045,.050,0,xx],[.23,.054,.056,0,xx],[.39,.061,.060,0,xx]],shoe,32);
   else if(shoeK!=='heelSandals')tube(body,[[xx-.043,.080,.021],[xx,.094,.035],[xx+.043,.080,.021]],.004,shoe,12)
  }else if(openShoe){ball(body,xx,.025,.048,.053,.016,.105,shoe);const sm=cloth(shoes.color,231+shoes.style);if(shoeK==='slippers'||shoeK==='mules')ball(body,xx,.061,.084,.052,.040,.068,sm);else {tube(body,[[xx-.043,.048,.070],[xx,.083,.061],[xx+.043,.048,.070]],shoeK==='slides'?.018:.010,shoe,14);if(shoeK==='sandals')tube(body,[[xx-.040,.086,-.029],[xx,.104,-.041],[xx+.040,.086,-.029]],.009,shoe,14)}}
  else {const boot=shoeK==='legacy'?[1,3,4,7,8].includes(shoes.style):['ankleBoot','westernBoot','highSneaker'].includes(shoeK);if(boot){let h=shoeK==='westernBoot'?.31:shoeK==='highSneaker'?.18:shoes.style===4?.25:.18;rod(body,[xx,.085,.003],[xx,h,0],.053,.048,shoe);torus(body,xx,h-.006,0,.05,.05,.005,mat(col(shoes.color,.72))).rotation.x=PI/2}
   const flat=['flats','moccasins'].includes(shoeK);ball(body,xx,.030,.052,.055,.022,.105,black);ball(body,xx,.056,.058,.052,flat?.026:.038,.096,shoe);ball(body,xx,.077,.015,.048,flat?.028:.049,.057,shoe);
   if(['flats','moccasins'].includes(shoeK))tube(body,[[xx-.029,.082,.041],[xx,.088,.068],[xx+.029,.082,.041]],.003,white,12);
   else if(shoeK==='brogue'||shoeK==='oxford'||shoeK==='derby'){for(let j=0;j<8;j++){ball(body,xx-.04+j*.012,.081,.099,.003,.002,.002,black)}for(let j=0;j<3;j++)seam(body,[[xx-.023,.105-j*.007,.016+j*.014],[xx+.023,.105-j*.007,.017+j*.014]],shade,.002)}
   else if(!(shoeK==='legacy'&&[2,6,9].includes(shoes.style)))for(let j=0;j<4;j++)seam(body,[[xx-.025,.115-j*.006,.019+j*.013],[xx+.025,.116-j*.006,.024+j*.013]],steel,.0017);
  }
 }
 if(belt.style){
  let bm=cloth(belt.color,belt.style+87),r=belt.kind==='wideBelt'?.014:belt.kind==='slimBelt'?.005:.009,y=wearingDress?1.115:1.045;torus(body,0,y,-.007,wearingDress?waistW+.007:waistW+.018,wearingDress?torsoZ+.012:hipZ+.004,r,bm).rotation.x=PI/2;
  if(belt.kind==='bowBelt'){for(let d of [-1,1])ball(body,d*.038,y,.119,.040,.021,.012,bm);ball(body,0,y,.126,.016,.016,.011,bm)}
  else {let q=mesh(body,new T.BoxGeometry(.04,r*2.7,.008),gold,0,y,.12);let o=mesh(body,new T.BoxGeometry(.024,r*1.4,.009),bm,0,y,.125)}
 }
 // Smooth sculpted head; distinct jaw, skull, chin and cheeks.
 const head=new T.Group();head.position.y=1.485;body.add(head);let faceW=(female?.079:.082)+ap.face*.022,jaw=(female?.052:.061)+ap.jaw*.024,nose=(female?.019:.022)+ap.nose*.02,eyeSize=(female?.0155:.0145)+ap.eyes*.004,eyeY=.142;
 surface(head,[[-.007,.043,.043,.002],[.01,jaw*.78,.059,.008],[.043,jaw,.073,.003],[.075,faceW*.94,.079,.0],[.112,faceW,.081,-.005],[.15,faceW,.075,-.006],[.19,faceW*.94,.076,-.008],[.22,faceW*.75,.065,-.011],[.244,.035,.038,-.012],[.253,.001,.001,-.012]],skin,72,(p,a,j)=>{let front=Math.max(0,Math.cos(a));if(j===3||j===4)p[2]+=.008*front*Math.sin(a)**2;if(j===5)p[2]-=.005*front*Math.sin(a)**2;});
 for(let d of [-1,1]){
  ball(head,d*faceW*.99,.114,-.006,.018,.036,.018,skin);ball(head,d*(faceW+.005),.116,.007,.0085,.022,.006,skinShadow);ball(head,d*(faceW+.008),.093,.009,.009,.011,.008,skin);
  let cx=d*.036,ez=.066;
  ball(head,cx,eyeY,ez,eyeSize+.004,.010,.008,skinShadow);ball(head,cx,eyeY,ez+.004,eyeSize,.0082,.009,white);
  ball(head,cx,eyeY,ez+.012,.0064,.0066,.0023,iris);ball(head,cx,eyeY,ez+.014,.0029,.0033,.0013,pupil);ball(head,cx-.002,eyeY+.0025,ez+.015,.0016,.0016,.0007,white);
  tube(head,[[cx-eyeSize,eyeY,ez+.004],[cx-eyeSize*.5,eyeY+.007,ez+.012],[cx,eyeY+.008,ez+.014],[cx+eyeSize*.62,eyeY+.005,ez+.011],[cx+eyeSize,eyeY,ez+.004]],.0022,skinShadow,18);
  tube(head,[[cx-eyeSize,eyeY,ez+.003],[cx,eyeY-.0065,ez+.011],[cx+eyeSize,eyeY,ez+.003]],.0018,skin,12);
  for(let k=0;k<15;k++){let xx=cx-eyeSize+2*eyeSize*k/14,yy=eyeY+.020+.005*Math.sin(k*PI/14)+ap.brow*.003;rod(head,[xx,yy,.074],[xx+d*.004,yy+.003,.075],.0007,.00045,hair)}
  if(female)for(let q=0;q<5;q++){let lx=cx+d*(eyeSize*.15+q*.0025);tube(head,[[lx,eyeY+.005,.081],[lx+d*.003,eyeY+.012+(q*.0004),.084]],.0009,hair,4)}
  if(ap.age>.55){seam(head,[[cx-.013,.122,.073],[cx,.119,.078],[cx+.012,.122,.073]],skinShadow,.0008)}
 }
 // Bridge / tip / wings of nose, mouth and philtrum.
 ball(head,0,.122,.077,.010,.029,nose*.42,skin);ball(head,0,.096,.081+nose*.36,.015,.013,nose*.59,skinLight);
 for(let d of [-1,1]){ball(head,d*.012,.091,.087+nose*.30,.009,.007,.009,skin);ball(head,d*.009,.087,.089+nose*.40,.0045,.0029,.004,skinShadow)}
 const mouthW=.024+ap.lips*.009;
 tube(head,[[-mouthW,.060,.065],[-mouthW*.45,.062,.078],[0,.059,.083],[mouthW*.45,.062,.078],[mouthW,.060,.065]],.0036+ap.lips*.001,lip,24);
 tube(head,[[-mouthW,.059,.066],[0,.053,.081],[mouthW,.059,.066]],.0048+ap.lips*.0015,mat(col(ap.skin,.81),.55),16);
 seam(head,[[-mouthW,.059,.071],[0,.058,.086],[mouthW,.059,.071]],skinShadow,.0009);
 // Hair cap and locks following scalp; hair and beard change topology rather than just paint.
 let style=ht.style;if(ht.kind==='legacy'&&style!==15){
  const upper=.252+([2,14,12].includes(style)?.024:.006);
  surface(head,[[.132,faceW*1.03,.076,-.019],[.17,faceW*1.04,.083,-.011],[.206,faceW*1.02,.08,-.013],[.24,faceW*.77,.06,-.012],[upper,.025,.028,-.012],[upper+.004,.001,.001,-.012]],hair,64,(p,a,j)=>{if(j===0||j===1){const front=Math.max(0,Math.cos(a));p[1]+=.052*front+(style===1?.015*Math.sin(a):0);p[2]-=front*.012}});
  for(let k=0;k<44;k++){let a=k*2*PI/44,front=Math.max(0,Math.cos(a)),rad=faceW*1.02,h=.182+.024*front;let x1=rad*Math.sin(a),z1=.075*Math.cos(a)-.011;
   let sweep=[1,2,9,13].includes(style)?.037:style===3?.008:0;
   let len=[6,7,8,10].includes(style)?.055:0;
   let pts=[[x1,h-len,z1],[x1*.96+sweep*.32,.221,z1*.9],[x1*.56+sweep,.249+(style===2?.014:0),z1*.55],[sweep*.64,upper-.004,-.01]];
   tube(head,pts,[4,5,12].includes(style)?.006:.0032,k%3?hair:hairHi,12)
  }
  if([4,5,12].includes(style))for(let i=0;i<26;i++){let a=i*2.399,r=.07*Math.sqrt((i+.5)/26);ball(head,Math.sin(a)*r,.245+Math.cos(r*9)*.01,-.014+Math.cos(a)*r,.012+(i%3)*.002,.013,.012,i%4?hair:hairHi)}
  if([6,7,8,10,14].includes(style)){for(let i=0;i<12;i++){let a=PI*.5+i*PI/11;let x1=Math.sin(a)*faceW*.92,z1=Math.cos(a)*.075-.026;tube(head,[[x1,.19,z1],[x1*.98,.13,z1-.01],[x1*.9,.065,z1-.012],[x1*.72,style===6?-.10:.015,z1-.023]],.009,i%3?hair:hairHi,18)}if(style===7||style===8||style===14){ball(head,0,style===14?.245:.20,-.085,.040,.034,.045,hair);if(style===7)tube(head,[[0,.20,-.085],[.002,.14,-.11],[.014,.06,-.105],[-.008,-.03,-.12]],.022,hair,18)}}
 }
 // Distinct longer cuts: shaped hair shells, strands, ties, sculpted braids and curls.
 const hk=ht.kind,hs=ht.style,isNewHair=hk!=='legacy';
 if(isNewHair){
  const frontShort=['pixie','fade','quiff','crop','spikes','slick','waveUndercut'].includes(hk);
  const height=['quiff','spikes','updo','waveUndercut'].includes(hk)?.285:.265;
  // A scalloped hairline and individual directional locks on the crown.
  surface(head,[[.132,faceW*1.04,.082,-.022],[.178,faceW*1.06,.086,-.013],[.211,faceW*1.04,.083,-.012],[.248,faceW*.77,.061,-.012],[height,.026,.034,-.012],[height+.004,.001,.001,-.012]],hair,72,(p,a,j)=>{if(j<=1)p[1]+=.044*Math.max(0,Math.cos(a));if(j===0&&frontShort)p[1]+=.014*Math.abs(Math.sin(a))});
  for(let i=0;i<32;i++){let a=i*PI/16,rad=faceW*1.045,front=Math.max(0,Math.cos(a)),sw=hk==='slick'?-.036:['quiff','waveUndercut'].includes(hk)?.042:hk==='pixie'?.022:0;let x1=Math.sin(a)*rad,z1=Math.cos(a)*.078-.014;let tip=height+(hk==='spikes'?.018*Math.sin(i*2):0);
   tube(head,[[x1,.174+front*.026,z1],[x1*.98+sw*.3,.221,z1*.9],[x1*.57+sw,.248+Math.max(0,tip-.264)*.6,z1*.51],[sw*.57,tip,-.014]],hk==='spikes'?.005:.0035,i%4?hair:hairHi,10)}
  const length={bob:.005,bangBob:.002,lob:-.10,straight:-.37,waves:-.29,ringlets:-.20,longCurl:-.38,halfUp:-.23,dreads:-.19}[hk];
  if(length!==undefined){
   const curly=['waves','ringlets','longCurl'].includes(hk),bob=['bob','bangBob'].includes(hk);
   // Curtain of back hair and side locks, open around the face. The shape follows the head and shoulders.
   for(let i=0;i<21;i++){let a=.70+i*(2*PI-1.40)/20,s=Math.sin(a),z=Math.cos(a),r=faceW*1.04;
    let pts=[];for(let j=0;j<=9;j++){let t=j/9,y=.205+(length-.205)*t,spread=bob?.91:1+.32*Math.sin(t*PI*.65),wave=curly?.013*Math.sin(t*PI*(hk==='waves'?3:7)+i*.8):0;
     let xx=s*r*spread+wave,zz=z*.084-.021-(t>.42&&!bob?.027*t:0)+(curly?.010*Math.cos(t*PI*5+i):0);
     if(hk==='ringlets'||hk==='longCurl'){xx+=.009*Math.sin(t*PI*14+i);zz+=.009*Math.cos(t*PI*14+i)}
     pts.push([xx,y,zz]);
    }tube(head,pts,bob?.012:hk==='dreads'?.011:.011,i%4?hair:hairHi,22);
   }
   for(let side of [-1,1]){let y=length+(bob?.012:.02);tube(head,[[side*.051,.232,.050],[side*.091,.156,.036],[side*.103,.065,.016],[side*(bob?.074:.137),y,-.006]],bob?.014:.015,hair,18)}
  }
  if(['bangBob','crop','pixie','quiff','spikes','waveUndercut'].includes(hk))for(let i=0;i<9;i++){let xx=-.066+i*.016;let y=hk==='bangBob'?.159:hk==='crop'?.178:.195+Math.sin(i*.65)*.012;tube(head,[[xx*.6,.242,.051],[xx,.207,.079],[xx+(hk==='pixie'?.012:0),y,.078]],.012,i%3?hair:hairHi,12)}
  function braid(pts,thickness=.018){
   const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
   // Three interwoven strands along the curved path with a narrowing tail.
   for(let s=0;s<3;s++){let strand=[];for(let i=0;i<=42;i++){let t=i/42,p=curve.getPoint(t),a=t*PI*13+s*2*PI/3,r=thickness*(.57-.26*t);strand.push([p.x+Math.sin(a)*r,p.y,p.z+Math.cos(a)*r])}tube(head,strand,thickness*.46,s===1?hairHi:hair,48)}
   const p=curve.getPoint(.94);torus(head,p.x,p.y,p.z,thickness*.64,thickness*.64,.003,mat('#b28b68')).rotation.x=PI/2;
  }
  if(hk==='braids'||hk==='sideBraid'){for(let d of hk==='sideBraid'?[1]:[-1,1])braid([[d*.075,.145,-.052],[d*.098,.055,-.035],[d*.12,-.061,.012],[d*.125,-.17,.045],[d*.12,-.30,.025]],.020)}
  if(hk==='frenchBraid')braid([[0,.216,-.076],[0,.12,-.105],[.01,-.02,-.11],[0,-.18,-.127],[.015,-.32,-.11]],.023);
  if(['highPony','lowPony','manPony','pigtails','halfUp'].includes(hk)){
   const sides=hk==='pigtails'?[-1,1]:[0],ty=hk==='highPony'||hk==='pigtails'?.223:hk==='halfUp'?.173:.11;
   for(let d of sides){let xx=d*.078,zz=-.086;ball(head,xx,ty,zz,.032,.030,.037,hair);torus(head,xx,ty-.017,zz-.025,.022,.021,.005,mat('#dbb29a')).rotation.x=PI/2;
    for(let i=0;i<8;i++){let off=(i-3.5)*.006;tube(head,[[xx+off,ty,zz],[xx+off+d*.03,ty-.06,zz-.055],[xx+off+d*.045,-.03,zz-.044],[xx+off+d*.04,hk==='halfUp'?-.16:-.26,zz-.035]],.009,i%3?hair:hairHi,20)}
   }
  }
  if(['spaceBuns','lowBun','updo'].includes(hk)){
   for(let d of hk==='spaceBuns'?[-1,1]:[0]){let xx=d*.075,yy=hk==='spaceBuns'?.254:hk==='updo'?.276:.155,zz=hk==='updo'?-.052:-.09;
    ball(head,xx,yy,zz,.045,.043,.045,hair);for(let i=0;i<9;i++){let a=i*PI*2/9;tube(head,[[xx+.041*Math.cos(a),yy-.02,zz+.031*Math.sin(a)],[xx+.028*Math.cos(a+.6),yy+.036,zz+.029*Math.sin(a+.6)],[xx,yy+.043,zz]],.005,i%3?hair:hairHi,12)}}
  }
 }
 if(!female&&beard.style){let bs=beard.style,thick=bs===1?.002:bs===7?.011:.005;for(let k=0;k<40;k++){let a=-1.24+k*2.48/39;let xx=Math.sin(a)*jaw*.96,z=.061+Math.cos(a)*.013,y=.027+(Math.abs(a)/1.24)*.056;if([2,9].includes(bs))break;if(bs===4&&Math.abs(xx)>.028)continue;tube(head,[[xx,y,z],[xx*.96,y-(bs===7?.035:.011),z+.001]],thick,hair,5)}if([2,3,4,5,7,8,9].includes(bs))for(let d of [-1,1])tube(head,[[d*.003,.077,.083],[d*.015,.073,.082],[d*.028,.066,.074],[d*.034,.065+(bs===9?.006:0),.07]],.0046,hair,15)}
 if(glass.style){const round=[2,4].includes(glass.style),frameM=glass.style===8?gold:glass.variant===1?black:mat(glass.color,.24,.55),lens=new T.MeshPhysicalMaterial({color:glass.style>=7?'#283942':'#cbdbdc',transparent:true,opacity:glass.style>=7?.58:.10,roughness:.08,metalness:.1,depthWrite:false,side:T.DoubleSide});
  for(let d of [-1,1]){let cx=d*.037,z=.091;let rx=.031,ry=round?.025:.017;if(glass.style===4)ry=.026;
   torus(head,cx,.142,z,rx,ry,.0022,frameM);ball(head,cx,.142,z-.001,rx-.002,ry-.002,.002,lens);
   seam(head,[[cx+d*rx,.145,z],[d*faceW,.146,.060],[d*(faceW+.008),.145,-.005]],frameM,.0024)
  }seam(head,[[-.006,.145,.091],[0,.150,.096],[.006,.145,.091]],frameM,.0025)
 }
 if(hat.style&&hat.kind==='legacy'){const hm=cloth(hat.color,hat.style+50),h=hat.style;let brim=[1,4,5,7,8,10,11].includes(h);surface(head,[[.216,.107,.094,-.01],[.24,.106,.091,-.016],[.278,h===5?.085:.096,.081,-.014],[.30,.065,.059,-.012],[.31,.001,.001,-.012]],hm,48);if(brim){let bb=mesh(head,new T.CylinderGeometry(h===1||h===8||h===11?.09:.14,h===1||h===8||h===11?.09:.14,.007,48),hm,0,.224,h===1||h===8||h===11?.047:-.01);bb.scale.z=h===1||h===8||h===11?.76:.85}if(h===2||h===9)torus(head,0,.228,-.01,.108,.094,.009,hm).rotation.x=PI/2;if([8,11].includes(h))ball(head,0,.257,.081,.013,.009,.005,gold)}
 if(ear.style&&ear.kind==='legacy')for(let d of [-1,1]){if(ear.style===1||ear.style===4||ear.style===7)ball(head,d*(faceW+.010),.092,.022,.0045,.0045,.003,ear.style===7?mat('#57a27e',.2,.3):gold);else torus(head,d*(faceW+.010),.087,.016,.009,.013,.0017,ear.style===2?steel:gold)}
 if(neck.style&&neck.kind==='legacy'){if([2,8].includes(neck.style)){const m=cloth(neck.color,84);const pts=[[0,1.367,.093],[.023,1.314,.11],[.017,1.161,.11],[0,1.138,.108],[-.018,1.161,.11],[-.018,1.311,.11]];const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));q.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);q.computeVertexNormals();m.side=T.DoubleSide;mesh(body,q,m);ball(body,0,1.354,.102,.018,.018,.005,m)}else if(neck.style===3){for(let d of [-1,1])ball(body,d*.025,1.38,.079,.026,.015,.013,cloth(neck.color,88));ball(body,0,1.38,.091,.01,.01,.008,shade)}else if([4,6,9].includes(neck.style)){const m=cloth(neck.color,86);torus(body,0,1.407,0,.077,.066,.015,m).rotation.x=PI/2;surface(body,[[1.19,.018,.012,.104,.051],[1.28,.031,.015,.098,.047],[1.39,.041,.018,.066,.025]],m)}else {let pts=[];for(let j=0;j<=32;j++){let a=j*PI*2/32;pts.push([.078*Math.sin(a),1.37-.067*Math.max(0,Math.cos(a)),.068*Math.cos(a)])}tube(body,pts,.0028,neck.style===1?steel:gold,44);if(neck.style===5)ball(body,0,1.299,.073,.011,.016,.004,gold)}}
 if(watch.style){let m=watch.style>=5?gold:steel,xx=-armX,slim=watch.kind==='slimWatch',smart=watch.kind==='smartWatch';torus(body,xx,.929,.024,.030,.026,slim?.0025:.004,mat(watch.color,.5)).rotation.x=PI/2;if(smart){mesh(body,new T.BoxGeometry(.031,.039,.012),m,xx,.931,.054);mesh(body,new T.BoxGeometry(.026,.034,.013),black,xx,.931,.060)}else {ball(body,xx,.931,.053,slim?.013:.019,slim?.013:.019,.006,m);ball(body,xx,.931,.059,slim?.011:.015,slim?.011:.015,.002,black);seam(body,[[xx,.931,.062],[xx,.940,.062]],white,.0009);seam(body,[[xx,.931,.062],[xx+.008,.928,.062]],gold,.0009)}}
 if(bag.style&&bag.kind==='legacy'){let m=cloth(bag.color,92),back=[2,4,7].includes(bag.style);if(back){ball(body,0,1.18,-.147,.14,.18,.074,m);ball(body,0,1.10,-.207,.10,.079,.025,shade);for(let d of [-1,1])tube(body,[[d*.10,1.34,-.14],[d*.13,1.35,.042],[d*.13,1.19,.107],[d*.12,1.08,.04]],.013,m,20)}else{ball(body,.19,.98,-.02,.09,.11,.053,m);tube(body,[[-.12,1.35,.035],[.015,1.23,.108],[.16,1.02,.03]],.012,m,20)}}
 // Distinct accessories, independently equipped and rendered on the same anatomical anchors.
 if(clip.style){
  let h=clip.kind,cm=mat(clip.color,.36,.25),xx=faceW*.65,yy=.203,zz=.060;
  if(h==='band'||h==='tiara'){
   let pts=[];for(let i=0;i<=24;i++){let a=i*PI/24;pts.push([.095*Math.cos(a),.183+.091*Math.sin(a),.033-.014*Math.sin(a)])}tube(head,pts,h==='tiara'?.0045:.0075,h==='tiara'?gold:cm,26);
   if(h==='tiara')for(let i=0;i<5;i++){let q=-.052+i*.026,cy=.260+(2-Math.abs(i-2))*.012;rod(head,[q,.254,.036],[q,cy,.037],.0025,.0018,gold);mesh(head,new T.OctahedronGeometry(.007),mat('#a8d7dc',.2,.35),q,cy,.040)}
  }else if(h==='bow'||h==='ribbon'){let bx=h==='ribbon'?0:xx,by=h==='ribbon'?.22:yy,bz=h==='ribbon'?-.09:zz;for(let d of [-1,1]){let q=ball(head,bx+d*.028,by,bz,.030,.020,.010,cm);q.rotation.z=d*.35;tube(head,[[bx,by,bz],[bx+d*.017,by-.033,bz+.006],[bx+d*.030,by-.052,bz+.005]],.005,cm,9)}ball(head,bx,by,bz+.008,.010,.012,.007,cm)}
  else if(h==='flowerClip'){for(let i=0;i<6;i++){let a=i*PI/3;ball(head,xx+.014*Math.sin(a),yy+.014*Math.cos(a),zz,.012,.012,.006,cm)}ball(head,xx,yy,zz+.006,.009,.009,.006,gold)}
  else {let q=mesh(head,new T.BoxGeometry(.046,.009,.008),h==='pearlClip'||h==='gemClip'?gold:cm,xx,yy,zz);q.rotation.z=.55;if(h==='pearlClip'||h==='gemClip')for(let i=0;i<5;i++){let x=xx-.015+i*.007,y=yy-.010+i*.004;if(h==='pearlClip')ball(head,x,y,zz+.008,.005,.005,.005,white);else mesh(head,new T.OctahedronGeometry(.006),mat(clip.color,.22,.48),x,y,zz+.008)}}
 }
 if(ear.style&&ear.kind!=='legacy')for(let d of [-1,1]){let xx=d*(faceW+.011),y=.092,z=.022;ball(head,xx,y,z,.004,.004,.004,gold);let len=ear.kind==='longEar'?.065:ear.kind==='tasselEar'?.055:ear.kind==='chandelier'?.043:.028;rod(head,[xx,y-.003,z],[xx,y-len*.75,z+.005],.0018,.0018,gold);if(ear.kind==='pearlEar')ball(head,xx,y-.025,z+.005,.008,.010,.008,white);else if(ear.kind==='tasselEar'){for(let i=0;i<5;i++)tube(head,[[xx,y-len*.4,z+.005],[xx+(i-2)*.003,y-len,z+.006]],.0018,mat(ear.color),8)}else if(ear.kind==='chandelier'){for(let i=0;i<3;i++){let x=xx+(i-1)*.009;seam(head,[[xx,y-.013,z],[x,y-.027,z+.005],[x,y-len,z+.005]],gold,.0015);mesh(head,new T.OctahedronGeometry(.006),mat(ear.color,.22,.55),x,y-len,z+.007)}}else mesh(head,new T.OctahedronGeometry(.010),mat(ear.color,.2,.4),xx,y-len,z+.005)}
 if(neck.style&&neck.kind!=='legacy'){
  const nk=neck.kind,metal=neck.variant%2?steel:gold;
  function chain(level,rad=.0025){let pts=[];for(let j=0;j<=40;j++){let a=j*PI*2/40;pts.push([(.074+level*.045)*Math.sin(a),1.405-level*Math.max(0,Math.cos(a))-.007,.061*Math.cos(a)+Math.max(0,Math.cos(a))*level*.33])}tube(body,pts,rad,metal,48);return [0,1.405-level-.007,.061+level*.33]}
  if(nk==='choker')torus(body,0,1.431,0,.063,.056,.008,mat(neck.color,.65)).rotation.x=PI/2;
  else if(nk==='pearls'||nk==='gems'||nk==='necklace'){let dep=nk==='necklace'?.080:.067;chain(dep,.002);for(let i=0;i<19;i++){let a=-1.52+i*3.04/18,x=.078*Math.sin(a),y=1.398-dep*Math.cos(a),z=(.061+dep*.33)*Math.cos(a);if(nk==='pearls')ball(body,x,y,z,.005,.005,.005,white);else mesh(body,new T.OctahedronGeometry(nk==='gems'?.008:.0045),mat(neck.color,.17,.48),x,y,z+.004)}}
  else if(nk==='layers'){chain(.073);chain(.115);let p=chain(.168);ball(body,...p,.006,.010,.005,metal)}
  else {let p=chain(.135);if(nk==='heart'){for(let d of [-1,1])ball(body,d*.005,p[1]-.005,p[2]+.004,.008,.009,.005,metal);let q=mesh(body,new T.OctahedronGeometry(.010),metal,0,p[1]-.012,p[2]+.005);q.scale.y=1.3}else mesh(body,new T.OctahedronGeometry(.011),mat(neck.color,.17,.50),p[0],p[1]-.006,p[2]+.006)}
 }
 if(ring.style){let rk=ring.kind,rm=rk==='silverRing'?steel:gold,xx=armX-.005,yy=.841,zz=.038;
  torus(body,xx,yy,zz,.0067,.0067,.0016,rm).rotation.x=PI/2;
  if(rk==='stackRing')torus(body,xx,yy+.005,zz,.0067,.0067,.0014,steel).rotation.x=PI/2;
  if(['signet','gemRing','diamondRing'].includes(rk)){let m=rk==='signet'?gold:mat(rk==='diamondRing'?'#dcebf1':ring.color,.15,.6);mesh(body,new T.OctahedronGeometry(.005),m,xx,yy,zz+.008)}
 }
 if(bracelet.style){let bk=bracelet.kind,metal=bk==='chainBracelet'||bk==='gemBracelet'||bk==='charmBracelet'?gold:bk==='bangle'?steel:mat(bracelet.color,.56);let xx=armX,yy=.925;
  torus(body,xx,yy,.025,.030,.026,bk==='leatherBracelet'?.006:.003,metal).rotation.x=PI/2;
  if(bk==='pearlBracelet'||bk==='gemBracelet')for(let j=0;j<14;j++){let a=j*2*PI/14;ball(body,xx+.030*Math.sin(a),yy,.025+.027*Math.cos(a),.0044,.0044,.0044,bk==='pearlBracelet'?white:mat(bracelet.color,.2,.5))}
  if(bk==='charmBracelet')for(let j=0;j<4;j++)ball(body,xx-.012+j*.008,yy-.010,.051,.0035,.006,.0025,j%2?gold:steel)
 }
 if(bag.style&&bag.kind!=='legacy'){
  const bk=bag.kind,m=cloth(bag.color,bag.style+300),trim=mat(col(bag.color,.58),.5,.15),small=['miniBag','clutch','eveningBag','baguette','chainBag'].includes(bk),clutch=bk==='clutch',beltBag=bk==='beltBag',tote=bk==='tote',duffel=bk==='duffel',bucket=bk==='bucket',cross=['chainBag','miniBag','beltBag','briefcase'].includes(bk);
  let bx=clutch?armX+.065:beltBag?.075:armX+.047,by=clutch?.835:beltBag?1.06:tote?.91:duffel?.81:1.00,bz=clutch?.085:beltBag?.108:.028,wx=small?.084:tote?.105:duffel?.14:.112,hy=small?.054:tote?.128:bucket?.117:.088,dz=small?.034:.061;
  if(bucket){surface(body,[[by-hy,wx*.75,dz*.8,bz,bx],[by+hy*.3,wx,dz,bz,bx],[by+hy,wx*.88,dz*.92,bz,bx]],m,40);torus(body,bx,by+hy,bz,wx*.88,dz*.92,.005,trim).rotation.x=PI/2}
  else {ball(body,bx,by,bz,wx,hy,dz,m);ball(body,bx,by+hy*.32,bz+dz*.75,wx*.84,hy*.38,.015,trim);ball(body,bx,by+hy*.07,bz+dz*.96,.012,.008,.004,gold)}
  if(clutch){torus(body,bx+.018,by,bz+.015,.026,.032,.003,gold)}
  else if(tote||duffel||bk==='baguette'){for(let d of [-1,1])tube(body,[[bx-.05,by+hy*.53,bz+d*dz*.4],[bx-.065,by+hy+.071,bz+d*dz*.45],[bx+.038,by+hy+.065,bz+d*dz*.45],[bx+.052,by+hy*.54,bz+d*dz*.4]],.008,trim,18)}
  else if(beltBag)torus(body,0,1.06,-.008,hipW+.01,hipZ+.01,.008,trim).rotation.x=PI/2;
  else {let path=cross?[[-.11,1.36,.055],[.025,1.23,.118],[bx-.02,by+hy*.92,bz]]:[[armX*.57,1.36,-.03],[armX*.8,1.36,.035],[bx,by+hy*.80,bz]];if(bk==='chainBag'){const c=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)));for(let i=0;i<=22;i++){let p=c.getPoint(i/22),o=torus(body,p.x,p.y,p.z,.008,.010,.0018,gold);o.rotation.y=i%2?PI/2:0}}else tube(body,path,.009,trim,21)}
 }
 if(hat.style&&hat.kind!=='legacy'){
  let hm=cloth(hat.color,hat.style+131),h=hat.kind;
  if(h==='headband'){let p=[];for(let i=0;i<=28;i++){let a=i*PI/28;p.push([.099*Math.cos(a),.165+.10*Math.sin(a),.002])}tube(head,p,.012,hm,28)}
  else if(h==='headScarf'){surface(head,[[.174,.100,.085,-.009],[.22,.104,.09,-.014],[.27,.064,.06,-.010],[.274,.002,.003,-.010]],hm,48);for(let d of [-1,1])tube(head,[[d*.076,.17,-.038],[d*.081,.07,-.068],[d*.064,-.09,-.045]],.018,hm,15)}
  else {let straw=h==='strawHat';surface(head,[[.217,.108,.096,-.01],[.248,.101,.091,-.016],[.290,.075,.061,-.012],[.306,.002,.002,-.012]],hm,48);let q=mesh(head,new T.CylinderGeometry(straw?.166:.12,straw?.166:.12,.008,64),hm,0,.222,-.01);q.scale.z=.85;torus(head,0,.233,-.01,.108,.093,.008,mat(col(hat.color,.65))).rotation.x=PI/2}
 }
 return hero
}
export function mountCharacter(host,initial){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 host.replaceChildren(renderer.domElement);const canvas=renderer.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';const scene=new T.Scene();scene.background=new T.Color('#20343c');scene.fog=new T.Fog('#20343c',5,9);let camera=new T.PerspectiveCamera(33,1,.05,30);
 scene.add(new T.HemisphereLight('#f8ebdb','#365360',2.45));const key=new T.DirectionalLight('#fff0dd',3.3);key.position.set(2.7,4.3,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-1.5;key.shadow.camera.right=1.5;key.shadow.camera.top=2.2;key.shadow.camera.bottom=-1.7;key.shadow.normalBias=.015;scene.add(key);let fill=new T.DirectionalLight('#b4d8ff',1.8);fill.position.set(-2,2,3);scene.add(fill);let rim=new T.DirectionalLight('#d3b78b',2.8);rim.position.set(1,2,-3);scene.add(rim);
 const floor=mesh(scene,new T.CylinderGeometry(.63,.67,.09,96),mat('#354d51',.4,.15),0,-.055,0);mesh(scene,new T.CylinderGeometry(.67,.67,.015,96),mat('#b69a66',.38,.66),0,-.105,0);let podiumBand=mesh(scene,new T.TorusGeometry(.635,.008,10,96),mat('#d1bd8f',.36,.62),0,-.02,0);podiumBand.rotation.x=PI/2;const ground=mesh(scene,new T.PlaneGeometry(200,200),mat('#263b43',.92),0,-.125,0);ground.rotation.x=-PI/2;
 let hero=createCharacter(initial);scene.add(hero);let dead=false,raf=0,yaw=.20,pitch=.03,zoom=1,portrait=false,drag=null,dirty=true,last=0;
 const resize=()=>{const w=Math.max(2,host.clientWidth),h=Math.max(2,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;request()};const ro=new ResizeObserver(resize);ro.observe(host);
 function frame(t){raf=0;if(dead||!host.isConnected){if(!dead)destroy();return}if(!host.clientWidth)return;let dist=(portrait?1.13:3.85)/zoom,target=portrait?1.60*(hero.children[0]?.scale.y||1):.90;camera.position.set(Math.sin(yaw)*dist, target+.12+pitch*dist,Math.cos(yaw)*dist);camera.lookAt(0,target,0);hero.rotation.y=0;renderer.render(scene,camera);dirty=false;last=t}
 function request(){if(!dead&&!raf)raf=requestAnimationFrame(frame)}
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture?.(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.012;pitch=clamp(pitch+(e.clientY-drag.y)*.005,-.35,.4);drag.x=e.clientX;drag.y=e.clientY;request()};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.65,1.9);request()},{passive:false});
 function destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();dispose(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove()}
 resize();return {setCharacter(x){scene.remove(hero);dispose(hero);hero=createCharacter(x);scene.add(hero);request()},portrait(v){portrait=!!v;zoom=1;pitch=.03;request()},rotate(d){yaw+=d;request()},zoom(d){zoom=clamp(zoom*d,.65,1.9);request()},reset(){yaw=.20;pitch=.03;zoom=1;request()},dispose:destroy}
}
