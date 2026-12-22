import * as T from './tf2/three.module.js';
const {PI,sin,cos}=Math;
const material=new Map(),geos=new Map();
const mat=(c,r=.68,metalness=0)=>{let k=[c,r,metalness].join('|');if(!material.has(k))material.set(k,new T.MeshStandardMaterial({color:c,roughness:r,metalness}));return material.get(k)};
const geom=(k,fn)=>{if(!geos.has(k))geos.set(k,fn());return geos.get(k)};
function mesh(p,g,c,x,y,z,sx=1,sy=1,sz=1){let o=new T.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const ball=(p,x,y,z,sx,sy,sz,c)=>mesh(p,geom('sphere',()=>new T.SphereGeometry(1,28,20)),c,x,y,z,sx,sy,sz);
const box=(p,x,y,z,sx,sy,sz,c)=>mesh(p,geom('box',()=>new T.BoxGeometry(1,1,1)),c,x,y,z,sx,sy,sz);
function tube(p,a,b,r,c){let v=new T.Vector3(...b).sub(new T.Vector3(...a));let o=mesh(p,geom('cyl',()=>new T.CylinderGeometry(1,1,1,12)),c,...a.map((n,i)=>(n+b[i])/2),r,v.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function cone(p,x,y,z,r,h,c){return mesh(p,geom('cone',()=>new T.ConeGeometry(1,1,16)),c,x,y,z,r,h,r)}
function curve(p,pts,r,c){let v=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));let o=new T.Mesh(new T.TubeGeometry(v,20,r,8,false),typeof c==='string'?mat(c):c);o.castShadow=true;p.add(o);return o}
function ear(p,x,y,z,sx,sy,sz,c,rot=0){let e=ball(p,x,y,z,sx,sy,sz,c);e.rotation.z=rot;return e}
function eye(p,x,y,z,r,c='#6b8255'){ball(p,x,y,z,r*1.12,r*.94,r*.60,'#2c201a');ball(p,x,y+.002,z+.019,r*.72,r*.70,r*.48,c);ball(p,x,y,z+.035,r*.36,r*.56,r*.25,mat('#111719',.13));ball(p,x-.014,y+.022,z+.048,r*.20,r*.20,r*.10,'#fbfff6')}
const fur=(p,c,x,y,z,sx,sy,sz,seed=1)=>{let dark=new T.Color(c).multiplyScalar(.83).getStyle();for(let i=0;i<17;i++){let a=(i*2.399+seed),b=(i*7%13)/13-.5;let o=ball(p,x+sx*.84*cos(a),y+sy*b,z+sz*.83*sin(a),.045,.075,.05,i%3?c:dark);o.rotation.z=sin(a)*.5}};
function mammal(spec){
 let g=new T.Group(),c=spec.color,a=spec.accent,kind=spec.kind,cat=kind==='cat',rabbit=kind==='rabbit',small=kind==='hamster',corgi=kind==='corgi',short=small||corgi||rabbit,bodyY=small?.43:short?.62:.87,L=small?.42:rabbit?.47:.68,W=small?.32:rabbit?.35:.32,H=small?.33:.38;
 let torso=ball(g,0,bodyY,0,W,H,L,c);ball(g,0,bodyY-.1,.20,W*.88,H*.82,L*.7,a);ball(g,0,bodyY+.02,-L*.43,W*1.02,H*.91,L*.48,c);
 const head=new T.Group();head.position.set(0,bodyY+(small?.24:rabbit?.43:.37),L*.73);g.add(head);
 let hr=small?.29:rabbit?.29:cat?.32:.34;ball(head,0,0,0,hr,hr*.93,hr*.90,c);
 ball(head,0,-hr*.43,.14,hr*.85,hr*.56,hr*.78,a);ball(head,-hr*.25,-.075,.20,hr*.47,hr*.37,hr*.46,a);ball(head,hr*.25,-.075,.20,hr*.47,hr*.37,hr*.46,a);
 if(!cat&&!rabbit&&!small)ball(head,0,-.055,hr*.76,hr*.57,hr*.39,hr*.74,a);let noseZ=cat||rabbit||small?hr*.96:hr*1.30;
 ball(head,0,-.045,noseZ,hr*.23,hr*.13,hr*.14,mat(cat||rabbit?'#9c605b':'#24221e',.36));
 curve(head,[[0,-.09,noseZ],[0,-.135,noseZ-.025],[-.10,-.15,noseZ-.045]],.009,'#4e423a');curve(head,[[0,-.135,noseZ-.025],[.10,-.15,noseZ-.045]],.009,'#4e423a');
 for(let sign of [-1,1]){eye(head,sign*hr*.53,.055,hr*.71,small?.052:.070,spec.id==='husky'?'#83c8df':cat?'#a6b75f':'#735139');
 if(cat||corgi||['husky','shiba','shepherd','samoyed'].includes(spec.id)){let o=cone(head,sign*hr*.62,hr*.99,-.015,hr*.39,hr*.85,c);o.rotation.z=-sign*.24;let n=cone(head,sign*hr*.61,hr*.93,.04,hr*.23,hr*.57,'#c38b80');n.rotation.z=-sign*.24}
 else if(rabbit){let d=spec.id==='rabbit';ear(head,sign*.205,d?.08:.48,-.01,.102,.32,.11,c,sign*(d?-.75:-.17));ear(head,sign*.217,d?.07:.49,.075,.057,.24,.035,'#c9a0a0',sign*(d?-.75:-.17))}
 else if(small){ear(head,sign*.23,.21,-.02,.105,.115,.065,c,sign*-.22);ear(head,sign*.23,.21,.028,.065,.076,.032,'#c58b85')}
 else{ear(head,sign*.31,-.015,-.01,.13,.28,.13,a,sign*-.18)}
 if(cat||rabbit||small)for(let i=0;i<3;i++){tube(head,[sign*.12,-.11-i*.026,.248],[sign*(.40+i*.018),-.045-i*.066,.30],.0045,'#ece8d8')}
 }
 let legs=[];for(let sx of [-1,1])for(let sz of [-1,1]){let l=new T.Group();l.position.set(sx*W*.72,bodyY-H*.46,sz*L*.59);g.add(l);let leng=bodyY-H*.46-.09;ball(l,0,-leng*.38,0,small?.13:.115,leng*.59,small?.13:.14,c);ball(l,0,-leng+.03,.045,small?.13:.13,.09,.18,a);for(let n=-1;n<=1;n++)ball(l,n*.053,-leng+.045,.16,.029,.035,.035,a);legs.push(l)}
 let tail=new T.Group();tail.position.set(0,bodyY+.17,-L*.88);g.add(tail);if(rabbit||small)ball(tail,0,-.03,-.08,.16,.16,.15,a);
 else if(cat)curve(tail,[[0,0,0],[.02,.17,-.35],[.13,.53,-.42],[.22,.75,-.25]],.077,c);else curve(tail,[[0,0,0],[0,.15,-.28],[.09,.37,-.43],[.19,.47,-.25]],spec.id==='samoyed'||spec.id==='husky'?.15:.102,a);
 if(cat&&spec.id==='tabby'){for(let i=0;i<6;i++)curve(g,[[-.27,bodyY+.16,-.51+i*.19],[0,bodyY+.37,-.53+i*.19],[.27,bodyY+.16,-.51+i*.19]],.027,a);for(let i=-1;i<=1;i++)curve(head,[[i*.08,.25,.10],[i*.075,.18,.23],[i*.052,.13,.27]],.019,a)}
 if(['maine','samoyed','ragdoll','husky','shepherd','chinchilla'].includes(spec.id)){fur(g,c,0,bodyY+.03,0,W,H,L);fur(head,c,0,0,0,hr,hr,hr)}
 if(!small&&!rabbit){let ring=mesh(g,geom('collar',()=>new T.TorusGeometry(1,.09,9,36)),mat('#466c73',.42,.12),0,bodyY+.17,L*.49,.28,.27,.25);ring.rotation.x=-.20;ball(g,0,bodyY-.075,L*.68,.06,.075,.025,mat('#d6b66e',.38,.55))}
 return {g,head,tail,legs}}
function bird(spec){let g=new T.Group(),c=spec.color,a=spec.accent;ball(g,0,.62,0,.24,.40,.25,c);ball(g,0,.72,.15,.205,.28,.17,a);let head=new T.Group();head.position.set(0,1.05,.08);g.add(head);ball(head,0,0,0,.235,.23,.22,c);ball(head,0,-.07,.20,.11,.08,.14,'#dc9c53');cone(head,0,-.12,.28,.093,.13,'#c18a48').rotation.x=PI;for(let k of [-1,1]){eye(head,k*.148,.035,.15,.052,'#7a5837');ball(head,k*.145,-.07,.15,.075,.06,.035,a);let wing=ball(g,k*.21,.65,-.035,.10,.29,.20,a);wing.rotation.z=k*.13;for(let i=0;i<6;i++)ball(g,k*.24,.31+i*.064,-.09-i*.014,.055,.16,.10,i%2?c:a).rotation.x=.20;for(let toe=-1;toe<=1;toe++)tube(g,[k*.09,.24,0],[k*.09+toe*.05,.10,.115],.022,'#a38c64')}
 let tail=new T.Group();tail.position.set(0,.40,-.18);g.add(tail);for(let i=-1;i<=1;i++)ball(tail,i*.065,-.1,-.28,.074,.11,.31,i===0?a:c).rotation.x=-.6;
 if(spec.id==='cockatiel')for(let i=0;i<5;i++)cone(head,0,.24+i*.025,-.1+i*.025,.026,.26-i*.025,a).rotation.x=-.55+i*.1;
 return {g,head,tail,legs:[]}}
function turtle(spec){let g=new T.Group(),c=spec.color,a=spec.accent;ball(g,0,.26,0,.47,.12,.65,c);ball(g,0,.39,-.04,.47,.39,.61,a);for(let i=0;i<9;i++){let phi=i*2.399;let x=.31*cos(phi),z=.41*sin(phi),y=.56+.07*cos(i);let o=ball(g,x,y,z,.17,.045,.18,i%2?'#8a8b53':'#647441');o.rotation.z=-x*1.8;o.rotation.x=z*1.4}let head=new T.Group();head.position.set(0,.27,.65);g.add(head);ball(head,0,0,0,.15,.14,.24,c);for(let k of [-1,1])eye(head,k*.1,.045,.14,.04);let legs=[];for(let k of [-1,1])for(let z of [-1,1]){let l=ball(g,k*.39,.15,z*.30,.20,.11,.14,c);legs.push(l)}return {g,head,tail:null,legs}}
export function petModel(spec){return spec.kind==='bird'?bird(spec):spec.kind==='turtle'?turtle(spec):mammal(spec)}
function buildHome(g,level){const n=Math.max(1,level),wood=['#987352','#a17e59','#ad8d65','#c4a484','#c2b9a2','#d1d1c0'][Math.min(5,Math.floor((n-1)/2))],roof=n>=7?'#44616d':n>=4?'#8c5749':'#6e594b';let x=-1.38,z=-.56,w=.85+n*.066,dep=.82+n*.035,h=.82+n*.055;box(g,x,.07,z,w*1.2,.14,dep*1.2,'#9b9481');box(g,x-w*.46,h*.5,z,.12,h,dep,wood);box(g,x+w*.46,h*.5,z,.12,h,dep,wood);box(g,x,h*.5,z-dep*.45,w,h,.10,wood);box(g,x-w*.34,h*.5,z+dep*.47,w*.25,h,.10,wood);box(g,x+w*.34,h*.5,z+dep*.47,w*.25,h,.10,wood);box(g,x,h*.91,z+dep*.47,w,.18,.10,wood);
 for(let d of [-1,1]){let panel=box(g,x+d*w*.27,h+.17,z,w*.67,.11,dep*1.25,roof);panel.rotation.z=-d*.49;for(let i=0;i<8;i++){let rib=box(g,x+d*w*.27,h+.227,z-dep*.59+i*dep*.165,w*.67,.021,.022,'#ab9b88');rib.rotation.z=-d*.49}}
 for(let i=0;i<7;i++)box(g,x-w*.45,.15+i*h/8,z,.024,.016,dep,roof);
 box(g,x,.17,z+.12,w*.48,.10,dep*.68,'#b28562');box(g,x,.236,z+.12,w*.47,.055,dep*.65,'#d7c6a9');
 if(n>=2){for(let i of [-1,1]){box(g,x+i*w*.42,.23,z+.49,.07,.45,.10,'#d8bd8e')}box(g,x,.61,z+.52,w*.40,.12,.09,'#dbbd85')}
 if(n>=3)for(let z2 of [-1.6,1.55]){for(let i=0;i<7;i++)box(g,-2.36+i*.76,.30,z2,.045,.59,.045,'#c9b998');box(g,-.10,.42,z2,4.52,.07,.06,'#bfac8a');box(g,-.10,.19,z2,4.52,.065,.06,'#bfac8a')}
 if(n>=4){box(g,1.63,.32,-1.03,.86,.10,.54,'#bf996b');for(let d of [-1,1]){tube(g,[1.32,.08,-1.03+d*.2],[1.32,.30,-1.03+d*.2],.039,'#746857');tube(g,[1.9,.08,-1.03+d*.2],[1.9,.30,-1.03+d*.2],.039,'#746857')}ball(g,1.65,.42,-.80,.12,.12,.12,'#ba6650')}
 if(n>=5){for(let i=0;i<3;i++){box(g,-.31+i*.44,.10,-1.21,.39,.19,.34,'#836454');for(let j=0;j<4;j++)ball(g,-.43+i*.44+j*.077,.30,-1.21,.10,.15,.10,j%2?'#86a36b':'#6d8b63')}}
 if(n>=7){box(g,-1.45,h*.50,-1.03,.61,h*.8,.10,mat('#9cbac1',.24,.15));box(g,x,h+.41,z,.15,.09,.15,mat('#d4b96e',.35,.4))}
 if(n>=9){box(g,1.37,.50,-1.27,1.0,.07,.57,roof);for(let k of [-1,1])for(let q of [-1,1])box(g,1.37+k*.44,.26,-1.27+q*.22,.065,.52,.065,'#e1cf9f')}
 for(let a=0;a<2;a++){let bx=.98+a*.43,bz=.73;mesh(g,geom('bowl',()=>new T.CylinderGeometry(1,.75,1,32)),mat(a?'#8aaeb9':'#b97956',.36,.2),bx,.10,bz,.18,.16,.18);ball(g,bx,.17,bz,.15,.023,.15,a?'#88c4da':'#77563b');if(!a)for(let i=0;i<12;i++)ball(g,bx+.105*cos(i*2.4),.185,bz+.105*sin(i*2.4),.035,.025,.035,'#a98151')}
}
export function mountPets(host,spec,home,{preview=false}={}){
 let renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.outputColorSpace=T.SRGBColorSpace;
 host.replaceChildren(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y';let scene=new T.Scene();scene.background=new T.Color('#a5bba8');let cam=new T.PerspectiveCamera(36,1,.1,80);let zoom=1,angle=.59;function aim(){cam.position.set(sin(angle)*5.8*zoom,3.8*zoom,cos(angle)*5.8*zoom);cam.lookAt(-.15,.62,0)}aim();scene.add(new T.HemisphereLight('#e4f2ff','#76604a',2.45));let sun=new T.DirectionalLight('#fff0d4',3.3);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sun.shadow.normalBias=.023;scene.add(sun);let world=new T.Group();scene.add(world);
 box(world,0,-.22,0,5.1,.38,3.5,'#697c57');box(world,0,-.02,0,4.95,.07,3.4,'#9baa78');for(let i=0;i<42;i++){let x=-2.3+(i*3.13%4.6),z=-1.59+(i*.713%3.18);if(Math.abs(x)<.9&&Math.abs(z)<.9)continue;for(let j=0;j<2;j++){let o=cone(world,x+j*.045,.055,z,.018,.12,j?'#849a60':'#a0ae73');o.rotation.z=(j-.5)*.8}}
 buildHome(world,home);let animal=petModel(spec);world.add(animal.g);animal.g.position.set(.32,.08,.17);if(spec.kind==='bird')tube(world,[.32,.08,.17],[.32,.15,.17],.14,'#8e7758');
 let dragging=false,px=0,dead=false,raf=0;let canvas=renderer.domElement;canvas.onpointerdown=e=>{dragging=true;px=e.clientX;canvas.setPointerCapture?.(e.pointerId)};canvas.onpointermove=e=>{if(dragging){angle-=(e.clientX-px)*.008;px=e.clientX;aim()}};canvas.onpointerup=canvas.onpointercancel=()=>dragging=false;let ro=new ResizeObserver(()=>{let w=Math.max(2,host.clientWidth),h=Math.max(2,host.clientHeight);cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false)});ro.observe(host);let last=0;
 function frame(t){if(dead)return;if(!host.isConnected){dispose();return}if(t-last>32){last=t;animal.g.rotation.y=sin(t*.0011)*.18;animal.head.rotation.y=sin(t*.0015)*.16;animal.head.rotation.x=sin(t*.0018)*.04;if(animal.tail)animal.tail.rotation.y=sin(t*.004)*.20;animal.g.position.y=.08+sin(t*.0025)*.015;renderer.render(scene,cam)}raf=requestAnimationFrame(frame)}
 function dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();scene.traverse(o=>{if(o.geometry&&!Array.from(geos.values()).includes(o.geometry))o.geometry.dispose()});renderer.dispose();renderer.forceContextLoss();canvas.remove()}raf=requestAnimationFrame(frame);return {dispose,rotate(d){angle+=d;aim()},zoom(d){zoom=Math.max(.65,Math.min(1.7,zoom+d));aim()}}
}
