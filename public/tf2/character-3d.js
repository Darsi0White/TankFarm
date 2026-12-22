/* TankFarm — original editable, anatomically proportioned studio character. */
import * as T from './three.module.js';
import {ITEM_MAP,APPEARANCE} from './character-data.js';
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
function cloth(c,seed){let a=mat(c,.88);a.map=texture(seed);return a}
function dispose(obj){const gs=new Set(),ms=new Set(),ts=new Set();obj.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(let m of Array.isArray(o.material)?o.material:[o.material]){ms.add(m);if(m.map)ts.add(m.map)}});gs.forEach(g=>g.dispose());ts.forEach(t=>t.dispose());ms.forEach(m=>m.dispose())}
function clothes(x,k){return ITEM_MAP.get(x.equipped?.[k])||ITEM_MAP.get(k+'-0-0')}
export function createCharacter(x){
 const ap={...APPEARANCE,...x.appearance},hero=new T.Group(),body=new T.Group();hero.add(body);
 let scaleH=.90+ap.height*.20,frame=.87+ap.body*.25;body.scale.set(frame,scaleH,1);
 const skin=mat(ap.skin,.69),skinShadow=mat(col(ap.skin,.75),.75),skinLight=mat(col(ap.skin,1.08),.72),lip=mat(col(ap.skin,.68),.52),hair=mat(ap.hairColor,.77),hairHi=mat(col(ap.hairColor,1.25),.67),white=mat('#e7e2da',.32),iris=mat(ap.eye,.3),pupil=mat('#161b1b',.25),steel=mat('#b4b8b2',.25,.78),gold=mat('#c5a15e',.27,.72),black=mat('#20272a',.75);
 const top=clothes(x,'top'),bottom=clothes(x,'bottom'),shoes=clothes(x,'shoes'),ht=clothes(x,'hair'),glass=clothes(x,'glasses'),hat=clothes(x,'hat'),beard=clothes(x,'beard'),neck=clothes(x,'neck'),watch=clothes(x,'watch'),bag=clothes(x,'bag'),ear=clothes(x,'ear');
 const shirt=cloth(top.color,top.style+top.variant),pants=cloth(bottom.color,bottom.style+20),shoe=mat(shoes.color,.47),shade=mat(col(top.color,.66),.75),stitch=mat(col(top.color,1.24),.83),denimSeam=mat(col(bottom.color,1.18),.8);
 const coat=[7,8,9,10,11,13,14,15].includes(top.style),long=[10,11,13].includes(top.style),short=[0,2,3,12].includes(top.style),wide=coat?.018:.002;
 // Neck, torso, waist, tailored garment with layered mesh and woven surface.
 surface(body,[[1.36,.063,.052],[1.405,.063,.057],[1.46,.057,.058],[1.50,.057,.05]],skin);
 const hem=long?.87:1.04;
 surface(body,[[hem,.158+wide,.102+wide,-.012],[1.05,.159+wide,.097+wide],[1.12,.148+wide,.091+wide],[1.23,.158+wide,.098+wide],[1.31,.185+wide,.097+wide],[1.365,.174+wide,.083],[1.405,.100,.067],[1.416,.060,.055]],shirt,56,(p,a,j)=>{if(j>0&&j<7)p[2]+=.002*Math.sin(a*9+j*2)});
 // Collar and inner layer. Lapels, raised stitching, front opening and real pockets.
 if(coat||[1,2,3,14].includes(top.style)){
  const inner=mat(top.style===8?'#d4d0c0':'#ded9cd',.82);
  surface(body,[[1.27,.07,.092,.008],[1.335,.078,.09],[1.39,.068,.071],[1.415,.060,.055]],inner);
  for(let side of [-1,1]){
   let pts=[[side*.062,1.403,.062],[side*.106,1.36,.09],[side*.051,1.24,.108],[side*.017,1.35,.105]];
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();let m=shade.clone();m.side=T.DoubleSide;mesh(body,geom,m);
   seam(body,[pts[0],pts[1],pts[2]],stitch,.0018);
  }
  seam(body,[[0,1.26,.111],[0,1.16,.101],[0,hem+.025,.112]],shade,.0025);
  for(let i=0;i<(coat?4:5);i++)ball(body,.009,1.265-i*.039,.109,.005,.005,.0028,[14,15].includes(top.style)?gold:shade)
 }else torus(body,0,1.398,.002,.07,.055,.005,shade).rotation.x=PI/2;
 if(coat||top.style===12)for(let d of [-1,1]){seam(body,[[d*.068,1.17,.109],[d*.13,1.17,.097],[d*.125,1.11,.098],[d*.067,1.11,.108],[d*.068,1.17,.109]],stitch,.0015);seam(body,[[d*.07,1.178,.11],[d*.132,1.178,.099]],shade,.004)}
 if(top.style===6){ball(body,0,1.385,-.078,.103,.08,.063,shirt);for(let d of [-1,1])seam(body,[[d*.044,1.39,.074],[d*.033,1.30,.106]],stitch,.0025)}
 if(top.style===5||top.style===4){for(let i=0;i<14;i++){let a=i*PI/7;seam(body,[[Math.sin(a)*.062,1.41,.054*Math.cos(a)],[Math.sin(a)*.062,1.455,.054*Math.cos(a)]],shade,.0018)}}
 // Arms with natural slope and articulated fingers.
 for(let d of [-1,1]){
  const shoulder=[d*.168,1.337,0],elbow=[d*.235,1.105,.015],wrist=[d*.252,.91,.025];
  ball(body,...shoulder,.072+wide,.084,.064+wide,shirt);rod(body,shoulder,elbow,.064+wide,.046+wide,short?skin:shirt);
  if(short){rod(body,shoulder,[d*.207,1.23,.006],.068,.055,shirt);rod(body,elbow,wrist,.042,.026,skin)}else {rod(body,elbow,wrist,.046+wide,.032+wide,shirt);rod(body,[d*.249,.944,.024],wrist,.037,.036,shade);rod(body,wrist,[d*.253,.894,.025],.025,.024,skin)}
  ball(body,d*.253,.866,.029,.028,.052,.020,skin);for(let k=0;k<4;k++){let x0=d*(.236+k*.011),y=.835-k*.001,dx=d*(k*.001);rod(body,[x0,y+.016,.034],[x0+dx,y-.016+(k===0?.009:0),.038],.006,.0044,skin);ball(body,x0+dx,y-.016+(k===0?.009:0),.038,.0047,.007,.0048,skin)}
  rod(body,[d*.236,.881,.037],[d*.222,.851,.048],.008,.006,skin);
 }
 // Pelvis, trousers with crease lines and realistic shoes.
 surface(body,[[.83,.148,.096,-.009],[.89,.161,.102,-.007],[.97,.154,.101],[1.04,.151,.093]],pants);
 for(let d of [-1,1]){const xx=d*.082;
  surface(body,[[.105,.043,.049,0,xx],[.20,.05,.058,-.003,xx],[.34,.058,.065,-.009,xx],[.48,.055,.059,.011,xx],[.57,.065,.069,.005,xx],[.73,.076,.084,-.006,xx],[.87,.083,.086,-.005,xx]],pants,36);
  seam(body,[[d*.152,.85,.005],[d*.145,.67,.011],[d*.14,.5,.005],[d*.13,.26,-.003],[d*.124,.15,0]],denimSeam,.0016);
  if([2,4,10].includes(bottom.style)){ball(body,d*.109,.68,.069,.043,.064,.012,pants);seam(body,[[d*.078,.716,.079],[d*.143,.716,.068],[d*.14,.645,.069]],denimSeam,.002)}
  const boot=[1,3,4,7,8].includes(shoes.style);if(boot)rod(body,[xx,.085,.003],[xx,shoes.style===4?.25:.17,0],.053,.048,shoe);
  ball(body,xx,.044,.052,.056,.031,.105,black);ball(body,xx,.071,.058,.052,.041,.096,shoe);ball(body,xx,.088,.015,.048,.052,.057,shoe);
  if(![2,6,9].includes(shoes.style))for(let k=0;k<4;k++)seam(body,[[xx-.025,.115-k*.006,.019+k*.013],[xx+.025,.116-k*.006,.024+k*.013]],steel,.0017);
 }
 // Smooth sculpted head; distinct jaw, skull, chin and cheeks.
 const head=new T.Group();head.position.y=1.485;body.add(head);let faceW=.082+ap.face*.022,jaw=.061+ap.jaw*.024,nose=.022+ap.nose*.02,eyeSize=.0145+ap.eyes*.004,eyeY=.142;
 surface(head,[[-.007,.043,.043,.002],[.01,jaw*.78,.059,.008],[.043,jaw,.073,.003],[.075,faceW*.94,.079,.0],[.112,faceW,.081,-.005],[.15,faceW,.075,-.006],[.19,faceW*.94,.076,-.008],[.22,faceW*.75,.065,-.011],[.244,.035,.038,-.012],[.253,.001,.001,-.012]],skin,72,(p,a,j)=>{let front=Math.max(0,Math.cos(a));if(j===3||j===4)p[2]+=.008*front*Math.sin(a)**2;if(j===5)p[2]-=.005*front*Math.sin(a)**2;});
 for(let d of [-1,1]){
  ball(head,d*faceW*.99,.114,-.006,.018,.036,.018,skin);ball(head,d*(faceW+.005),.116,.007,.0085,.022,.006,skinShadow);ball(head,d*(faceW+.008),.093,.009,.009,.011,.008,skin);
  let cx=d*.036,ez=.066;
  ball(head,cx,eyeY,ez,eyeSize+.004,.010,.008,skinShadow);ball(head,cx,eyeY,ez+.004,eyeSize,.0082,.009,white);
  ball(head,cx,eyeY,ez+.012,.0064,.0066,.0023,iris);ball(head,cx,eyeY,ez+.014,.0029,.0033,.0013,pupil);ball(head,cx-.002,eyeY+.0025,ez+.015,.0016,.0016,.0007,white);
  tube(head,[[cx-eyeSize,eyeY,ez+.004],[cx-eyeSize*.5,eyeY+.007,ez+.012],[cx,eyeY+.008,ez+.014],[cx+eyeSize*.62,eyeY+.005,ez+.011],[cx+eyeSize,eyeY,ez+.004]],.0022,skinShadow,18);
  tube(head,[[cx-eyeSize,eyeY,ez+.003],[cx,eyeY-.0065,ez+.011],[cx+eyeSize,eyeY,ez+.003]],.0018,skin,12);
  for(let k=0;k<15;k++){let xx=cx-eyeSize+2*eyeSize*k/14,yy=eyeY+.020+.005*Math.sin(k*PI/14)+ap.brow*.003;rod(head,[xx,yy,.074],[xx+d*.004,yy+.003,.075],.0007,.00045,hair)}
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
 let style=ht.style;if(style!==15){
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
 if(beard.style){let bs=beard.style,thick=bs===1?.002:bs===7?.011:.005;for(let k=0;k<40;k++){let a=-1.24+k*2.48/39;let xx=Math.sin(a)*jaw*.96,z=.061+Math.cos(a)*.013,y=.027+(Math.abs(a)/1.24)*.056;if([2,9].includes(bs))break;if(bs===4&&Math.abs(xx)>.028)continue;tube(head,[[xx,y,z],[xx*.96,y-(bs===7?.035:.011),z+.001]],thick,hair,5)}if([2,3,4,5,7,8,9].includes(bs))for(let d of [-1,1])tube(head,[[d*.003,.077,.083],[d*.015,.073,.082],[d*.028,.066,.074],[d*.034,.065+(bs===9?.006:0),.07]],.0046,hair,15)}
 if(glass.style){const round=[2,4].includes(glass.style),frameM=glass.style===8?gold:glass.variant===1?black:mat(glass.color,.24,.55),lens=new T.MeshPhysicalMaterial({color:glass.style>=7?'#283942':'#cbdbdc',transparent:true,opacity:glass.style>=7?.58:.10,roughness:.08,metalness:.1,depthWrite:false,side:T.DoubleSide});
  for(let d of [-1,1]){let cx=d*.037,z=.091;let rx=.031,ry=round?.025:.017;if(glass.style===4)ry=.026;
   torus(head,cx,.142,z,rx,ry,.0022,frameM);ball(head,cx,.142,z-.001,rx-.002,ry-.002,.002,lens);
   seam(head,[[cx+d*rx,.145,z],[d*faceW,.146,.060],[d*(faceW+.008),.145,-.005]],frameM,.0024)
  }seam(head,[[-.006,.145,.091],[0,.150,.096],[.006,.145,.091]],frameM,.0025)
 }
 if(hat.style){const hm=cloth(hat.color,hat.style+50),h=hat.style;let brim=[1,4,5,7,8,10,11].includes(h);surface(head,[[.216,.107,.094,-.01],[.24,.106,.091,-.016],[.278,h===5?.085:.096,.081,-.014],[.30,.065,.059,-.012],[.31,.001,.001,-.012]],hm,48);if(brim){let bb=mesh(head,new T.CylinderGeometry(h===1||h===8||h===11?.09:.14,h===1||h===8||h===11?.09:.14,.007,48),hm,0,.224,h===1||h===8||h===11?.047:-.01);bb.scale.z=h===1||h===8||h===11?.76:.85}if(h===2||h===9)torus(head,0,.228,-.01,.108,.094,.009,hm).rotation.x=PI/2;if([8,11].includes(h))ball(head,0,.257,.081,.013,.009,.005,gold)}
 if(ear.style)for(let d of [-1,1]){if(ear.style===1||ear.style===4||ear.style===7)ball(head,d*(faceW+.010),.092,.022,.0045,.0045,.003,ear.style===7?mat('#57a27e',.2,.3):gold);else torus(head,d*(faceW+.010),.087,.016,.009,.013,.0017,ear.style===2?steel:gold)}
 if(neck.style){if([2,8].includes(neck.style)){const m=cloth(neck.color,84);const pts=[[0,1.367,.093],[.023,1.314,.11],[.017,1.161,.11],[0,1.138,.108],[-.018,1.161,.11],[-.018,1.311,.11]];const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));q.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);q.computeVertexNormals();m.side=T.DoubleSide;mesh(body,q,m);ball(body,0,1.354,.102,.018,.018,.005,m)}else if(neck.style===3){for(let d of [-1,1])ball(body,d*.025,1.38,.079,.026,.015,.013,cloth(neck.color,88));ball(body,0,1.38,.091,.01,.01,.008,shade)}else if([4,6,9].includes(neck.style)){const m=cloth(neck.color,86);torus(body,0,1.407,0,.077,.066,.015,m).rotation.x=PI/2;surface(body,[[1.19,.018,.012,.104,.051],[1.28,.031,.015,.098,.047],[1.39,.041,.018,.066,.025]],m)}else {let pts=[];for(let j=0;j<=32;j++){let a=j*PI*2/32;pts.push([.078*Math.sin(a),1.37-.067*Math.max(0,Math.cos(a)),.068*Math.cos(a)])}tube(body,pts,.0028,neck.style===1?steel:gold,44);if(neck.style===5)ball(body,0,1.299,.073,.011,.016,.004,gold)}}
 if(watch.style){let m=watch.style>=5?gold:steel;torus(body,-.251,.929,.024,.030,.026,.004,mat(watch.color,.5)).rotation.x=PI/2;ball(body,-.251,.931,.053,.019,.019,.006,m);ball(body,-.251,.931,.059,.015,.015,.002,black);seam(body,[[-.251,.931,.062],[-.251,.942,.062]],white,.0009);seam(body,[[-.251,.931,.062],[-.243,.928,.062]],gold,.0009)}
 if(bag.style){let m=cloth(bag.color,92),back=[2,4,7].includes(bag.style);if(back){ball(body,0,1.18,-.147,.14,.18,.074,m);ball(body,0,1.10,-.207,.10,.079,.025,shade);for(let d of [-1,1])tube(body,[[d*.10,1.34,-.14],[d*.13,1.35,.042],[d*.13,1.19,.107],[d*.12,1.08,.04]],.013,m,20)}else{ball(body,.19,.98,-.02,.09,.11,.053,m);tube(body,[[-.12,1.35,.035],[.015,1.23,.108],[.16,1.02,.03]],.012,m,20)}}
 return hero
}
export function mountCharacter(host,initial){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 host.replaceChildren(renderer.domElement);const canvas=renderer.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';const scene=new T.Scene();scene.background=new T.Color('#1e3037');scene.fog=new T.Fog('#1e3037',4,8);let camera=new T.PerspectiveCamera(33,1,.05,30);
 scene.add(new T.HemisphereLight('#f8ebdb','#365360',2.45));const key=new T.DirectionalLight('#fff0dd',3.3);key.position.set(2.7,4.3,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-1.5;key.shadow.camera.right=1.5;key.shadow.camera.top=2.2;key.shadow.camera.bottom=-1.7;key.shadow.normalBias=.015;scene.add(key);let fill=new T.DirectionalLight('#b4d8ff',1.8);fill.position.set(-2,2,3);scene.add(fill);let rim=new T.DirectionalLight('#d3b78b',2.8);rim.position.set(1,2,-3);scene.add(rim);
 const floor=mesh(scene,new T.CylinderGeometry(.63,.67,.09,96),mat('#354d51',.4,.15),0,-.055,0);mesh(scene,new T.CylinderGeometry(.67,.67,.015,96),mat('#9a8159',.48,.52),0,-.105,0);const ground=mesh(scene,new T.PlaneGeometry(200,200),mat('#263b43',.92),0,-.125,0);ground.rotation.x=-PI/2;
 let hero=createCharacter(initial);scene.add(hero);let dead=false,raf=0,yaw=.20,pitch=.03,zoom=1,portrait=false,drag=null,dirty=true,last=0;
 const resize=()=>{const w=Math.max(2,host.clientWidth),h=Math.max(2,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;request()};const ro=new ResizeObserver(resize);ro.observe(host);
 function frame(t){raf=0;if(dead||!host.isConnected){if(!dead)destroy();return}if(!host.clientWidth)return;let dist=(portrait?1.13:3.85)/zoom,target=portrait?1.60:.90;camera.position.set(Math.sin(yaw)*dist, target+.12+pitch*dist,Math.cos(yaw)*dist);camera.lookAt(0,target,0);hero.rotation.y=0;renderer.render(scene,camera);dirty=false;last=t}
 function request(){if(!dead&&!raf)raf=requestAnimationFrame(frame)}
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture?.(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.012;pitch=clamp(pitch+(e.clientY-drag.y)*.005,-.35,.4);drag.x=e.clientX;drag.y=e.clientY;request()};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.65,1.9);request()},{passive:false});
 function destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();dispose(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove()}
 resize();return {setCharacter(x){scene.remove(hero);dispose(hero);hero=createCharacter(x);scene.add(hero);request()},portrait(v){portrait=!!v;zoom=1;pitch=.03;request()},rotate(d){yaw+=d;request()},zoom(d){zoom=clamp(zoom*d,.65,1.9);request()},reset(){yaw=.20;pitch=.03;zoom=1;request()},dispose:destroy}
}
