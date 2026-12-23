import * as T from './three.module.js';
import {animalProfiles,treeProfiles,productProfiles,cleanName} from './estate-species.js?v=20261218-world7';
import {buildCollectible} from './trophy-art3d.js?v=20261218-trophy11';
const hash=s=>Array.from(String(s)).reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,7);
const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const palette=['#b94b40','#d5a944','#7aa14a','#9a6384','#dc823b','#8baf64','#745342'];
export function createEstateArt(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(520,520,false);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const materials=new Map(),geos=new Map(),scenes=new Map(),cards=new Map(),frames=new Map();let mapTick=0,mapDeadline=Infinity;const beginMapFrame=(budget=10)=>{mapDeadline=performance.now()+budget};
 function pruneMapFrames(){for(const [key,f] of frames){if(f.mapTick!=null&&f.canvas.width>=1024&&mapTick-f.mapTick>12){f.canvas.width=f.canvas.height=1;frames.delete(key)}}mapTick++}
 function mat(c,rough=1){let k=c+rough;if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness:rough}));return materials.get(k)}
 function mesh(p,key,create,c,x,y,z,sx=1,sy=1,sz=1){if(!geos.has(key))geos.set(key,create());let m=new T.Mesh(geos.get(key),mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m}
 const B=(p,c,x,y,z,w,h,d)=>mesh(p,'box',()=>new T.BoxGeometry(1,1,1),c,x,y,z,w,h,d);
 const E=(p,c,x,y,z,w,h,d)=>mesh(p,'sphere',()=>new T.SphereGeometry(1,18,12),c,x,y,z,w,h,d);
 const C=(p,c,x,y,z,r,h,rt=r)=>mesh(p,'cyl'+rt/r,()=>new T.CylinderGeometry(rt/r,1,1,16),c,x,y,z,r,h,r);
 const cone=(p,c,x,y,z,r,h)=>C(p,c,x,y,z,r,h,.001);
 const G=(p,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 function beam(p,c,a,b,r=.055){let m=C(p,c,0,0,0,r,1),v=new T.Vector3(...a),w=new T.Vector3(...b);m.position.copy(v).add(w).multiplyScalar(.5);m.scale.y=v.distanceTo(w);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return m}
 function shadow(p,x,z,w,d){E(p,'#526444',x,.08,z,w,.017,d)}
 function base(p,w=6.5,d=5.8,winter=false){B(p,'#65513a',0,-.17,0,w,.34,d);B(p,winter?'#dbe6e3':'#829b58',0,.015,0,w,.12,d);let r=rng(90);for(let i=0;i<65;i++){let x=(r()-.5)*(w-.25),z=(r()-.5)*(d-.25);B(p,(winter?['#edf2ee','#d4e0df','#e3ebe5']:['#77934f','#9cad67','#8da25e'])[i%3],x,.082,z,.07+r()*.22,.013,.04+r()*.15)}}
 function fence(p,x,z,w,d){for(let q of [-1,1]){for(let i=0;i<=Math.ceil(w);i++){let xx=x-w/2+w*i/Math.ceil(w);B(p,'#8e6845',xx,.38,z+q*d/2,.095,.64,.095)}for(let y of [.24,.49])B(p,'#c7a77b',x,y,z+q*d/2,w,.075,.08);for(let i=0;i<=Math.ceil(d);i++){let zz=z-d/2+d*i/Math.ceil(d);B(p,'#8e6845',x+q*w/2,.38,zz,.095,.64,.095)}for(let y of [.24,.49])B(p,'#c7a77b',x+q*w/2,y,z,.08,.075,d)}}
 function crate(p,x,z,y=.12,c='#ad8051'){B(p,c,x,y+.16,z,.53,.31,.43);for(let q of [-1,1]){B(p,'#704f39',x+q*.22,y+.18,z,.065,.35,.47);B(p,'#d7ad77',x,y+.25,z+q*.22,.5,.055,.042)}}
 function barrel(p,x,z){C(p,'#97673e',x,.36,z,.23,.55,.21);for(let y of [.18,.52])C(p,'#555c56',x,y,z,.24,.055);C(p,'#c69b62',x,.65,z,.20,.035)}
 function roof(p,x,y,z,w,d,c){for(let q of [-1,1]){let m=B(p,c,x+q*w*.25,y+.24,z,w*.58,.13,d+.25);m.rotation.z=q*-.36;for(let j=0;j<8;j++){let tile=B(p,q===1?'#8f5040':'#b96b4e',x+q*w*.25,y+.31,z-d/2+j*d/7,w*.6,.035,.035);tile.rotation.z=q*-.36}}B(p,'#71493b',x,y+.45,z,.13,.12,d+.28)}
 function hut(p,x,z,w=2,d=1.6,c='#dbb98d',roofColor='#9b5441'){let g=G(p,x,0,z);B(g,'#6b5744',0,.12,0,w+.12,.2,d+.12);B(g,c,0,.79,0,w,1.3,d);for(let j=0;j<6;j++)B(g,'#b7956e',0,.28+j*.2,d/2+.005,w,.025,.02);B(g,'#523d30',0,.55,d/2+.025,.59,.9,.07);B(g,'#ad8455',0,.55,d/2+.068,.48,.8,.035);for(let x of [-w*.32,w*.32]){B(g,'#534936',x,.93,d/2+.014,.42,.45,.04);B(g,'#86b6bc',x,.93,d/2+.039,.33,.36,.025);B(g,'#f1d8ae',x,.93,d/2+.06,.035,.36,.02)}roof(g,0,1.5,0,w,d,roofColor);return g}
 function sign(p,txt,x,y,z,w=1.6){let canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;let c=canvas.getContext('2d');c.fillStyle='#594237';c.fillRect(0,0,384,96);c.strokeStyle='#d5bc8b';c.lineWidth=7;c.strokeRect(4,4,376,88);c.fillStyle='#fff0c8';c.font='bold 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,192,50,365);let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshStandardMaterial({map:t}));m.position.set(x,y,z);p.add(m)}
 function ring(p,c,x,y,z,r,t=.025){return mesh(p,'torus',()=>new T.TorusGeometry(1,.13,8,24),c,x,y,z,r,r,t/.13)}
 function ell(p,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){let m=E(p,c,x,y,z,a,b,d);m.rotation.set(rx,ry,rz);return m}
 function leaf(p,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){return ell(p,c,x,y,z,a,b,d,rx,ry,rz)}
 function faceEye(g,x,y,z,c='#27231e',r=.035){E(g,'#e1d6be',x,y,z,r*1.25,r*1.25,r*.65);E(g,c,x+.006,y,z+(z>0?.015:-.015),r*.76,r*.85,r*.56);E(g,'#f3f0e5',x+.014,y+.012,z+(z>0?.026:-.026),r*.24,r*.25,r*.22)}
 function branch(p,c,points,r=.035){for(let j=1;j<points.length;j++)beam(p,c,points[j-1],points[j],r*(1-(j-1)/points.length*.6))}
 function person(p,x,z,dress=false,variant=0){let g=G(p,x,0,z),skin=['#ddb18f','#e9c19f','#b98766','#d3a07e'][variant%4],hair=['#5f4034','#aa7750','#3d302b','#80624e'][variant%4],coat=dress?['#728c83','#945e64','#607f9c'][variant%3]:['#7c906e','#62828e','#a58560'][variant%3],legs=G(g),arms=G(g),legJoints=[],armJoints=[];
 for(let q of [-1,1]){let hip=G(legs,q*.105,.61,0),knee=G(hip,0,-.23,0);beam(hip,dress?'#816b62':'#4a626c',[0,0,0],[0,-.23,0],.075);beam(knee,dress?'#816b62':'#4a626c',[0,0,0],[0,-.23,0],.068);E(knee,'#493f38',0,-.27,.045,.095,.105,.15);legJoints.push({hip,knee,q})}
 if(dress){C(g,coat,0,.60,0,.26,.48,.15);for(let i=0;i<9;i++){let a=i*6.28/9;beam(g,'#58796e',[Math.cos(a)*.23,.38,Math.sin(a)*.23],[Math.cos(a)*.16,.76,Math.sin(a)*.16],.014)}}else E(g,coat,0,.61,0,.20,.205,.135);
 E(g,coat,0,.92,0,.23,.27,.15);E(g,skin,0,1.15,0,.073,.105,.073);B(g,'#f2e7d2',0,.99,.14,.12,.17,.025);B(g,'#5e4d3e',0,.77,.13,.31,.05,.04);
 if(dress){B(g,'#eadac0',0,.84,.147,.21,.23,.035);E(g,'#d7ad72',0,1.065,.153,.045,.05,.023)}
 for(let q of [-1,1]){let a=G(arms,q*.20,1.02,0),elbow=[q*.08,-.18,.02],hand=[q*.04,-.35,.07];beam(a,coat,[0,0,0],elbow,.067);beam(a,skin,elbow,hand,.047);E(a,skin,...hand,.055,.06,.05);armJoints.push({a,q})}
 E(g,hair,0,1.37,-.035,.199,.252,.18);E(g,skin,0,1.34,.04,.164,.215,.146);
 for(let q of [-1,1]){E(g,skin,q*.16,1.32,.03,.039,.061,.035);E(g,'#493b34',q*.065,1.365,.174,.039,.028,.012);E(g,'#f4e9dc',q*.065,1.359,.179,.030,.018,.01);E(g,variant%2?'#555c58':'#624a37',q*.061,1.36,.19,.012,.017,.007);E(g,'#fcf5e9',q*.058,1.366,.197,.004,.004,.004);ell(g,hair,q*.067,1.397,.175,.038,.007,.01,0,0,q*.10);E(g,'#d98d83',q*.097,1.313,.171,.035,.017,.01)}
 E(g,skin,0,1.329,.188,.025,.038,.033);E(g,'#ac625d',0,1.272,.170,.043,.012,.013);E(g,'#dfad9a',0,1.263,.171,.033,.007,.008);
 if(dress){for(let i=0;i<8;i++){let a=i*6.28/8;ell(g,hair,Math.sin(a)*.16,1.42+Math.cos(a)*.07,-.04,.073,.16,.12,0,0,Math.sin(a)*.5)}E(g,hair,0,1.07,-.14,.176,.33,.13);for(let q of [-1,1]){ell(g,hair,q*.175,1.23,.005,.066,.19,.073,0,0,q*.12);E(g,'#d9b36b',q*.179,1.25,.04,.021,.028,.019)}}else{C(g,variant===3?'#dca944':'#99794d',0,1.51,0,.213,.045);C(g,variant===3?'#eabb4e':'#ac8c55',0,1.57,0,.164,.13,.14);if(variant===3)B(g,'#e6e8d2',0,1.56,.171,.075,.05,.02)}
 g.userData.legs=legs;g.userData.arms=arms;g.userData.legJoints=legJoints;g.userData.armJoints=armJoints;return g}
 function tree(p,x,z,v={}){let n=hash(v.name||'plot'),r=rng(n),st=v.stage??5,g=G(p,x,.1,z),[kind,fruit,green,idx]=treeProfiles[cleanName(v.name)]||['broad','#b9ac71','#72934f',0];B(g,st===0?'#976c49':'#6d4d33',0,.015,0,1.32,.08,1.25);for(let j=0;j<4;j++)B(g,st===0?'#ae8057':'#91704c',0,.065,-.45+j*.28,1.14,.055,.08);if(st<2)return g;
 let k=st===6?1:Math.max(.25,(st-1)/4),h=(kind==='shrub'?.57:kind==='palm'||kind==='conifer'?1.56:kind==='bamboo'?1.45:1.04+((idx%7)-3)*.055)*k;
 let trunk=kind==='birch'?'#d7d1b8':kind==='palm'?'#a88760':kind==='baobab'?'#95785a':'#79543a',rad=(kind==='baobab'?.21:kind==='shrub'?.04:.075)*k;
 let top=G(g,0,h,0);shadow(g,0,0,.49*k,.40*k);beam(g,trunk,[0,.06,0],[.035,h,0],rad);
 if(kind==='birch')for(let j=0;j<6;j++)B(g,'#60564b',.025,.18*k+j*.14*k,.063*k,.07*k,.025*k,.02*k);
 if(kind==='palm'){for(let j=0;j<12;j++){let y=.14*k+j*h/13;C(g,'#836c52',.035*y/h,y,0,.083*k,.021*k)}if(st!==6){for(let j=0;j<8;j++){let a=j*.785;for(let q=0;q<5;q++){let d=(q+1)*.12*k;leaf(top,green,Math.cos(a)*d,.17*k-Math.pow(q/4,2)*.28*k,Math.sin(a)*d,.18*k,.024*k,.075*k,0,-a,.12-q*.13)}}if(st===5)for(let j=0;j<6;j++){let a=j*1.05;E(top,fruit,.17*k*Math.cos(a),-.13*k,.17*k*Math.sin(a),.12*k,.15*k,.11*k)}}return top}
 if(kind==='conifer'){if(st!==6){for(let j=0;j<5;j++){let cy=-h*.60+j*h*.22,rr=(.49-j*.075)*k,co=j%2?green:new T.Color(green).multiplyScalar(.82).getHex();cone(top,co,0,cy,0,rr,(.50-j*.034)*k);for(let q=0;q<7;q++){let a=q*.897+j*.6;ell(top,green,Math.cos(a)*rr*.68,cy-.12*k,Math.sin(a)*rr*.68,.13*k,.12*k,.12*k)}}if(st===5)for(let j=0;j<5;j++){let a=j*2.39;E(top,fruit,Math.cos(a)*.32*k,-.50*k+j*.11*k,Math.sin(a)*.32*k,.06*k,.095*k,.06*k)}}else for(let j=0;j<5;j++){let a=j*2.4;beam(g,trunk,[0,h*.4+j*.12*k,0],[Math.cos(a)*.4*k,h*.4+j*.12*k,Math.sin(a)*.4*k],.035*k)}return top}
 if(kind==='bamboo'){for(let j=0;j<6;j++){let a=j*2.39,xx=Math.cos(a)*.28*k,zz=Math.sin(a)*.28*k,hh=h*(.75+j*.06);beam(g,green,[xx,.08,zz],[xx+.04,hh,zz],.034*k);for(let i=1;i<5;i++){let yy=hh*i/5;C(g,'#9baf63',xx,yy,zz,.04*k,.026*k);if(st!==6)leaf(g,green,xx+.15*k,yy,zz,.18*k,.027*k,.04*k,0,0,i%2?.43:-.43)}}return top}
 let width=(kind==='willow'?0.50:kind==='tropical'?.52:kind==='birch'?.34:kind==='shrub'?.5:kind==='olive'?.42:.43)*(1+(idx%5)*.045)*k;
 let height=(kind==='birch'?.48:kind==='eucalyptus'?.40:kind==='shrub'?.29:kind==='willow'?.30:.35)*k;
 for(let j=0;j<5;j++){let a=j*6.28/5;branch(g,trunk,[[0,h*.42,0],[Math.cos(a)*width*.61,h*.75,Math.sin(a)*width*.61],[Math.cos(a)*width*.90,h+.12*k,Math.sin(a)*width*.9]],.033*k)}
 if(st!==6){let shades=[green,new T.Color(green).multiplyScalar(.78).getHex(),new T.Color(green).lerp(new T.Color('#d7dc92'),.18).getHex()];for(let j=0;j<15;j++){let a=j*2.399+idx*.31,dr=(.32+r()*.50)*width,yy=(r()-.34)*height;let m=ell(top,shades[j%3],Math.cos(a)*dr,yy,Math.sin(a)*dr,width*(.36+r()*.25),height*(.45+r()*.25),width*(.32+r()*.23),0,a,0);if(kind==='willow')for(let q=0;q<3;q++)ell(top,shades[q],Math.cos(a)*dr,yy-.24*k-q*.11*k,Math.sin(a)*dr,.07*k,.19*k,.07*k)}
 if(st===5){let count=kind==='flower'?19:kind==='shrub'?17:kind==='broad'||kind==='maple'||kind==='birch'||kind==='eucalyptus'?7:9;for(let j=0;j<count;j++){let a=j*2.39,fx=Math.cos(a)*width*.82,fy=(r()-.2)*height,fz=Math.sin(a)*width*.82;if(kind==='flower'){for(let q=0;q<5;q++){let b=q*1.257;E(top,fruit,fx+Math.cos(b)*.045*k,fy+Math.sin(b)*.045*k,fz,.047*k,.044*k,.033*k)}E(top,'#e3bd67',fx,fy,fz+.035*k,.025*k,.025*k,.018*k)}else{let pear=/груш/i.test(v.name),oval=/лимон|финик|олив|авокад|миндал/i.test(v.name),rr=(kind==='nut'?.048:kind==='shrub'?.052:.082)*k;E(top,fruit,fx,fy,fz,rr,rr*(oval?1.5:pear?1.25:1),rr);if(pear)E(top,fruit,fx,fy+.054*k,fz,.049*k,.07*k,.05*k)}}}}
 return top}
 function animal(p,x,z,v={}){
 let name=cleanName(v.name),[kind,col,accent,pattern,idx]=animalProfiles[name]||['unknown','#b9a78a','#d2c8ab','plain',0],g=G(p,x,0,z),n=hash(name),r=rng(n),dark='#4f4035',horn='#d5c6a9';g.userData.species=kind;
 if(kind==='unknown'){E(g,'#b1aa8d',0,.4,0,.28,.30,.23);return g}
 if(['carp','salmon','catfish','pike','perch','sturgeon','eel','flatfish','marinefish','clownfish','puffer','seahorse','shark','ray'].includes(kind)){
  let m=G(g,0,.50,0),slim=['pike','eel','catfish','sturgeon','shark'].includes(kind)||['long','slim','giant','tuna'].includes(pattern),flat=kind==='flatfish'||kind==='ray',w=kind==='eel'?.76:slim?.65:kind==='puffer'?.32:.44+(idx%5)*.026,h=kind==='puffer'?.32:slim?.125:kind==='perch'?.25:pattern==='deep'?.30:.20+(idx%4)*.018,d=flat?.055:kind==='puffer'?.29:.13;
  if(kind==='seahorse'){let pts=[[.1,-.38,0],[-.08,-.28,0],[0,-.08,0],[.07,.15,0],[.02,.35,0]];branch(m,col,pts,.10);E(m,col,.08,.42,0,.16,.12,.09);E(m,accent,.24,.39,0,.15,.044,.055);faceEye(m,.12,.45,.075,'#342b29',.035);for(let j=0;j<6;j++)E(m,accent,-.01,-.21+j*.10,0,.12,.028,.085);return g}
  if(kind==='ray'){ell(m,col,0,0,0,.43,.075,.56);for(let q of [-1,1]){ell(m,col,-.04,0,q*.34,.40,.047,.38,0,q*.30,0);E(m,accent,.13,.06,q*.13,.045,.03,.04);faceEye(m,.15,.09,q*.13,'#362f29',.023)}branch(m,col,[[-.28,0,0],[-.60,.01,0],[-.9,.05,.08]],.035);return g}
  E(m,col,0,0,0,w,h,d);E(m,accent,.015,-h*.5,0,w*.85,h*.53,d*.85);let tail=G(m,-w,0,0);if(kind==='eel'){branch(m,col,[[-.43,0,0],[-.66,-.02,.10],[-.86,0,.06],[-1.02,.02,-.08]],.09)}else{for(let q of [-1,1])ell(tail,col,-.18,q*h*.56,0,.23,h*.65,.042,0,0,q*-.62);if(kind==='shark'||kind==='sturgeon')ell(tail,accent,-.20,h*.85,0,.29,h*.79,.04,0,0,-.56)}
  if(kind==='shark'){let fin=cone(m,col,-.04,h*1.45,0,h*.86,.31);fin.scale.z=.20;for(let q of [-1,1])ell(m,col,.02,-h*.24,q*.23,.26,.042,.20)}
  else if(kind!=='puffer'&&kind!=='eel'){let fin=ell(m,col,-.07,h*.95,0,w*.30,h*.63,.027,0,0,-.2);if(kind==='perch')for(let j=0;j<7;j++)beam(m,accent,[-w*.33+j*w*.09,h*.82,0],[-w*.38+j*w*.1,h*1.65-j*.008,0],.014);for(let q of [-1,1])ell(m,accent,.12,-h*.44,q*d*.9,.17,.09,.04,0,q*.25,-.4)}
  for(let q of [-1,1]){faceEye(m,w*.67,h*.31,q*d*.83,'#332c27',.027);E(m,'#715e48',w*.96,-h*.13,q*.026,.055,.018,.025);if(kind==='catfish')for(let j=0;j<3;j++)branch(m,accent,[[w*.85,-h*.25,q*.06],[w*1.05,-h*.5,q*.17],[w*.67,-h*.73,q*(.28+j*.06)]],.013)}
  if(kind==='sturgeon'){E(m,col,w*.9,-.03,0,.20,.072,.10);for(let j=0;j<9;j++){let xx=-w*.72+j*w*.16;E(m,accent,xx,h*.83,0,.035,.034,.045)}}
  if(pattern==='bars'||pattern==='stripes'||kind==='clownfish'){for(let j=0;j<(kind==='clownfish'?3:5);j++){let xx=-w*.58+j*w*(kind==='clownfish'?.55:.25),scale=Math.sqrt(Math.max(.12,1-(xx/w)**2));E(m,kind==='clownfish'?'#f4e8d0':new T.Color(col).multiplyScalar(.56).getHex(),xx,0,0,w*.063,h*scale*1.01,d*scale*1.03)}}
  if(['spots','scale','koi','scutes','blotch','pearl'].includes(pattern)||kind==='puffer'){let count=pattern==='scale'?24:16;for(let j=0;j<count;j++){let xx=(r()-.5)*w*1.65,yy=(r()-.5)*h*1.45,zz=d*Math.sqrt(Math.max(.1,1-(xx/w)**2-(yy/h)**2));for(let q of [-1,1])E(m,pattern==='koi'?'#d16d33':pattern==='scale'?accent:new T.Color(col).multiplyScalar(.62).getHex(),xx,yy,q*zz,pattern==='koi'?.08:.027,.022,.012)}}
  if(kind==='flatfish')m.rotation.x=-Math.PI/2;if(kind==='puffer')for(let j=0;j<12;j++){let a=j*.524;beam(m,col,[0,Math.sin(a)*h*.85,Math.cos(a)*d*.85],[0,Math.sin(a)*h*1.13,Math.cos(a)*d*1.13],.013)}g.userData.tail=tail;return g
 }
 if(kind==='bee'){let b=G(g,0,.52,0),w=.30+(idx%4)*.025;E(b,col,-.06,0,0,w,.17,.18);E(b,'#534437',.17,.02,0,.14,.15,.15);E(b,'#342e29',.30,.04,0,.10,.11,.11);for(let j=0;j<3;j++)E(b,pattern==='dark'?'#80766b':'#3e3832',-.24+j*.12,0,0,.035,.173,.181);for(let q of [-1,1]){let wing=ell(b,accent,-.06,.15,q*.20,.25,.024,.15,0,q*.45,q*.1);ell(b,accent,-.19,.13,q*.14,.16,.022,.10);beam(b,'#594e41',[.34,.08,q*.05],[.40,.19,q*.12],.013);for(let j=0;j<3;j++)branch(b,'#484039',[[.10-j*.12,-.07,q*.10],[.12-j*.12,-.18,q*.19],[.03-j*.12,-.24,q*.24]],.014)}return g}
 if(['frog','newt','turtle','lizard','star','urchin','crab','octopus','jelly','worm'].includes(kind)){
  if(kind==='star'){for(let j=0;j<5;j++){let a=j*1.257;ell(g,col,Math.cos(a)*.26,.14,Math.sin(a)*.26,.34,.075,.10,0,-a,0)}E(g,accent,0,.16,0,.15,.08,.15);return g}
  if(kind==='urchin'){E(g,col,0,.32,0,.28,.25,.28);for(let j=0;j<42;j++){let a=j*2.399,y=(j/41-.5)*.50,rr=Math.sqrt(Math.max(.01,.28*.28-y*y));beam(g,accent,[Math.cos(a)*rr,.32+y,Math.sin(a)*rr],[Math.cos(a)*rr*1.6,.32+y*1.55,Math.sin(a)*rr*1.6],.015)}return g}
  if(kind==='crab'){E(g,col,0,.24,0,.32,.16,.25);for(let q of [-1,1]){for(let j=0;j<4;j++)branch(g,col,[[-.22+j*.14,.22,q*.16],[-.28+j*.15,.12,q*.38],[-.30+j*.15,.06,q*.44]],.037);E(g,col,.38,.28,q*.31,.16,.09,.12);faceEye(g,.21,.39,q*.13,'#282923',.035)}return g}
  if(kind==='jelly'||kind==='octopus'){E(g,col,0,.61,0,.29,.26,.29);for(let j=0;j<8;j++){let a=j*.785;branch(g,accent,[[Math.cos(a)*.13,.45,Math.sin(a)*.13],[Math.cos(a)*.27,.25,Math.sin(a)*.27],[Math.cos(a)*.36,.10,Math.sin(a)*.36]],kind==='jelly'?.023:.05)}return g}
  if(kind==='worm'){for(let j=0;j<11;j++)E(g,j%3?col:accent,-.46+j*.09,.13+Math.sin(j*.6)*.06,Math.sin(j*.4)*.13,.09,.075,.075);return g}
  let frog=kind==='frog',turtle=kind==='turtle',lizard=kind==='lizard';E(g,col,0,.23,0,frog?.31:turtle?.42:.49,frog?.22:turtle?.26:.13,.23);if(turtle){E(g,accent,-.03,.34,0,.37,.22,.28);for(let j=0;j<8;j++){let a=j*.785;E(g,col,Math.cos(a)*.25,.43,Math.sin(a)*.17,.11,.045,.09)}}for(let q of [-1,1]){for(let f of [-1,1]){let xx=f*.18;branch(g,col,[[xx,.22,q*.14],[xx-.10,.13,q*.32],[xx+.10,.06,q*.39]],frog?.056:.045);E(g,accent,xx+.1,.055,q*.37,.12,.035,.07)}E(g,col,.26,.30,q*.13,.13,.12,.13);faceEye(g,.32,.35,q*.20,'#3b3426',.033);if(pattern==='gills')for(let j=0;j<3;j++)beam(g,accent,[.23,.31,q*.15],[.19-j*.09,.52-j*.07,q*.34],.035)}
 E(g,col,.36,.25,0,.17,.13,.14);if(!frog&&!turtle)branch(g,col,[[-.3,.22,0],[-.52,.17,.06],[-.76,.11,.12],[-.97,.1,.24]],lizard?.07:.05);return g
 }
 if(['chicken','duck','goose','quail','guineafowl','turkey','ratite','crane','pheasant','peacock','toucan','puffin'].includes(kind)){
  let long=kind==='goose'||kind==='crane'||kind==='ratite',tiny=kind==='quail',duck=kind==='duck',height=tiny?.26:long?.52:.37,body=tiny?.32:long?.40:.36,neck=long?(kind==='ratite'?.65:kind==='crane'?.59:.43):duck?.22:.18,headY=height+neck+.13,headX=.25+(long?.06:0),beak=kind==='toucan'?.36:kind==='crane'?.27:duck||kind==='goose'?.21:.12;
  E(g,col,0,height,0,body,tiny?.21:.27,tiny?.23:.25);let hc=pattern==='blackneck'?'#292e2d':kind==='peacock'?'#326e80':kind==='puffin'?'#ece7d8':col;beam(g,hc,[.15,height+.10,0],[headX,headY-.09,0],long?.095:.11);E(g,hc,headX,headY,0,tiny?.105:.147,tiny?.107:.148,.13);
  let bill=ell(g,kind==='toucan'?'#e1a33f':kind==='puffin'?'#e07948':kind==='goose'?accent:'#d5a047',headX+beak*.79,headY-.025,0,beak,.062,.083,0,0,-.10);
  if(pattern==='knob')E(g,accent,headX+.12,headY+.077,0,.075,.07,.07);
  if(pattern==='redface'||kind==='turkey')E(g,'#b95d4b',headX+.04,headY-.02,.11,.08,.09,.025);
  for(let q of [-1,1]){faceEye(g,headX+.035,headY+.036,q*.116,'#2d2926',tiny?.022:.027);let wingColor=kind==='goose'?(pattern==='grey'?'#686f70':col):accent;ell(g,wingColor,-.045,height+.015,q*.20,body*.72,.16,.07,0,0,-.16);for(let j=0;j<5;j++){let c=['speck','bars','stripes','patch'].includes(pattern)?j%2?col:accent:wingColor;ell(g,c,-.15-j*.033,height-.02-j*.014,q*.24,.12,.055,.029,0,0,-.22)}let legY=long?height-.14:height-.13;branch(g,kind==='crane'?'#635d50':kind==='goose'?accent:'#be995c',[[q*.08,legY,q*.09],[q*.04,.12,q*.10],[q*.02,.055,q*.11]],long?.034:.024);E(g,'#c89b56',.05,.05,q*.11,long?.16:.09,.026,.057);
   if(pattern==='speck')for(let j=0;j<7;j++)E(g,j%2?accent:'#e1d2b6',-.20+r()*.27,height-.03+r()*.18,q*.253,.025,.018,.014)
  }
  if(kind==='chicken'){for(let j=0;j<4;j++)E(g,'#af4b3b',headX-.08+j*.047,headY+.12+Math.sin(j)*.04,0,.045,.056,.034);E(g,'#af4b3b',headX+.08,headY-.12,0,.05,.065,.038);for(let j=0;j<5;j++)ell(g,accent,-.33,height+.14+j*.035,(j-2)*.045,.24,.06,.035,0,0,-.72)}
  else if(kind==='quail'){for(let j=0;j<4;j++)ell(g,accent,-.25,height+.05,(j-1.5)*.04,.13,.035,.025,0,0,-.23)}
  else if(kind==='peacock'||kind==='turkey'){for(let j=0;j<13;j++){let a=-1.05+j*.175,rr=kind==='peacock'?.68:.47,px=-.28,yy=height+Math.cos(a)*rr,zz=Math.sin(a)*rr;beam(g,accent,[px,height,0],[px,yy,zz],.041);E(g,kind==='peacock'?'#d6b85d':accent,px,yy,zz,.05,.085,.055);if(kind==='peacock')E(g,'#3e6e83',px+.028,yy,zz,.025,.048,.03)}}
  else if(kind==='pheasant')for(let j=0;j<4;j++)ell(g,accent,-.55,height+.04,(j-1.5)*.04,.45,.035,.032,0,0,-.2);
  if(kind==='crane')E(g,'#b9473d',headX,headY+.13,0,.07,.03,.075);
  if(kind==='puffin')for(let j=0;j<3;j++)E(g,['#dd6b3e','#d7c163','#6b7b88'][j],headX+.10+j*.05,headY-.025,0,.028,.049,.068);
  return g
 }
 // Mammalian body forms. Different body proportions, skulls, ears, limbs and tails.
 let small=['rabbit','rodent','mustelid','cat','fox','coati','armadillo','koala'].includes(kind),longneck=['camel','llama','horse','deer'].includes(kind),w=small?.36:kind==='elephant'?.70:kind==='pig'?.56:kind==='sheep'?.45:.60,bodyH=small?.23:kind==='camel'?.39:kind==='sheep'?.33:.37,depth=small?.22:kind==='elephant'?.39:.30,y=small?.34:kind==='camel'?.81:kind==='horse'?.78:kind==='deer'?.71:.62;
 w*=.94+(idx%7)*.025;bodyH*=.95+(idx%5)*.03;depth*=.94+(idx%6)*.026;
 if(kind==='kangaroo'){E(g,col,-.10,.53,0,.30,.45,.24);E(g,col,.13,.92,0,.16,.24,.15);E(g,col,.22,1.14,0,.18,.16,.15);for(let q of [-1,1]){ell(g,col,.14,1.35,q*.10,.067,.20,.061,0,0,-.15);E(g,col,-.12,.27,q*.16,.23,.28,.13);E(g,accent,.12,.075,q*.17,.25,.06,.10);beam(g,col,[.11,.82,q*.12],[.36,.67,q*.18],.055);faceEye(g,.29,1.17,q*.12,'#302b25',.028)}branch(g,col,[[-.22,.31,0],[-.52,.20,0],[-.91,.10,.10]],.11);return g}
 if(kind==='primate'||kind==='panda'||kind==='koala'){let panda=kind==='panda',koala=kind==='koala';E(g,col,0,.5,0,.34,.43,.27);for(let q of [-1,1]){E(g,panda&&pattern==='blackpatch'?accent:col,q*.28,.46,0,.14,.30,.13);E(g,panda&&pattern==='blackpatch'?accent:col,q*.19,.16,.10,.16,.16,.22)}E(g,col,0,.96,0,.28,.27,.25);E(g,panda&&pattern==='blackpatch'?col:accent,0,.92,.16,.21,.18,.13);for(let q of [-1,1]){E(g,panda&&pattern==='blackpatch'?accent:col,q*.23,1.15,0,koala?.14:.093,koala?.14:.10,.08);if(panda&&pattern==='blackpatch')E(g,accent,q*.103,.98,.219,.095,.085,.045);faceEye(g,q*.10,.99,.252,'#292824',.035)}E(g,'#40352f',0,.89,.28,koala?.087:.06,koala?.09:.042,.04);if(pattern==='red')branch(g,accent,[[0,.26,-.16],[0,.18,-.46],[.12,.15,-.72]],.085);return g}
 E(g,col,0,y,0,w,bodyH,depth);
 let headY=y+(longneck?kind==='camel'?.67:kind==='llama'?.63:.42:kind==='elephant'?.14:small?.14:.16),hx=w*.85+(kind==='camel'?.09:0);
 if(longneck){beam(g,col,[w*.63,y+.10,0],[hx,headY-.10,0],kind==='camel'?.135:.105);if(kind==='horse')ell(g,accent,w*.53,y+.32,-.02,.12,.36,.16,0,0,-.4)}
 E(g,col,hx,headY,0,kind==='elephant'?.33:kind==='horse'?.22:small?.18:.23,kind==='elephant'?.33:small?.17:.235,kind==='elephant'?.32:small?.16:.21);
 let muzzle=kind==='pig'?.13:kind==='horse'||kind==='deer'||kind==='camel'||kind==='dog'||kind==='goat'?.20:small?.09:.15;
 E(g,kind==='pig'?'#e1aca3':accent,hx+.14,headY-.06,0,muzzle,small?.082:.112,small?.095:.16);
 for(let q of [-1,1]){faceEye(g,hx+.045,headY+.06,q*(small?.139:.18),'#302a25',small?.024:.033);let earH=kind==='rabbit'?.25:kind==='fox'&&pattern==='bigears'?.25:pattern==='shortear'?.035:pattern==='floppy'?.19:pattern==='donkey'?.22:kind==='elephant'?.30:.10;
  let ear=ell(g,kind==='elephant'?col:accent,hx-.07,headY+.12,q*(kind==='elephant'?.30:small?.13:.19),kind==='elephant'?.12:kind==='rabbit'?.065:.085,earH,kind==='elephant'?.24:.065,q*.30,0,pattern==='floppy'?q*.8:0);
  if(kind==='rabbit'||kind==='fox')ell(g,'#bb8d87',hx-.05,headY+.12,q*(small?.15:.19),.04,earH*.65,.033,q*.30);
  E(g,dark,hx+.14+muzzle*.72,headY-.06,q*.047,.022,.023,.022)
 }
 for(let q of [-1,1])for(let f of [-1,1]){let xx=f*w*.62,zz=q*depth*.63,rr=small?.05:kind==='elephant'?.115:kind==='camel'?.065:.072,lower=small?.09:.10;branch(g,col,[[xx,y-bodyH*.3,zz],[xx+(f===-1?-.06:.04),y*.50,zz],[xx,lower,zz]],rr);E(g,kind==='cat'||kind==='fox'||kind==='dog'?accent:dark,xx,.073,zz,rr*1.26,.062,rr*1.1)}
 if(kind==='sheep'||kind==='yak'||kind==='bison'||pattern==='wool'||pattern==='longwool'||pattern==='shaggy'||pattern==='fluffy'){let fluffy=kind==='sheep'||kind==='llama'||kind==='rabbit'||pattern==='wool';for(let j=0;j<22;j++){let a=j*2.39,xx=(r()-.5)*w*1.7,yy=y+Math.cos(a)*bodyH*.81,zz=Math.sin(a)*depth*.82;E(g,col,xx,yy,zz,fluffy?.15:.12,fluffy?.16:.19,.13)}}
 if(['patch','socks','stripe','stripes','striped','spots','mask','blackface'].includes(pattern)){for(let j=0;j<7;j++){let xx=(r()-.5)*w*1.65,yy=y+(r()-.5)*bodyH*1.35,zz=depth*Math.sqrt(Math.max(.1,1-(xx/w)**2-((yy-y)/bodyH)**2));for(let q of [-1,1])E(g,accent,xx,yy,q*zz,pattern==='spots'?.045:.115,pattern==='spots'?.041:.10,.025)}if(pattern==='blackface'||pattern==='mask')E(g,accent,hx+.06,headY,0,.17,.17,.18)}
 if(['cow','goat','buffalo','yak','bison'].includes(kind)||kind==='sheep'&&pattern==='horns'){for(let q of [-1,1]){let span=kind==='buffalo'?.40:kind==='goat'?.19:.19,high=kind==='goat'?.34:kind==='buffalo'?.12:.20;branch(g,horn,[[hx-.06,headY+.13,q*.13],[hx-.12,headY+.18,q*span],[hx-.22,headY+.13+high,q*(span+.035)]],kind==='buffalo'?.063:.039)}if(kind==='goat'){ell(g,accent,hx+.11,headY-.24,0,.06,.14,.045,0,0,-.22)}}
 if(kind==='deer'&&pattern!=='saiga'){for(let q of [-1,1]){let a=[hx-.09,headY+.17,q*.10],b=[hx-.23,headY+.43,q*.25],c=[hx-.39,headY+.57,q*.32];branch(g,horn,[a,b,c],.038);beam(g,horn,b,[hx-.08,headY+.52,q*.34],.027);if(pattern==='moose')E(g,horn,hx-.35,headY+.44,q*.30,.23,.11,.05)}}if(pattern==='saiga')E(g,accent,hx+.22,headY-.10,0,.19,.13,.17);
 if(kind==='camel')for(let j=0;j<(pattern==='two'?2:1);j++)E(g,col,pattern==='two'?(j-.5)*.49:-.04,y+bodyH*.82,0,.29,.34,.27);
 if(kind==='elephant'){for(let q of [-1,1])branch(g,horn,[[hx+.15,headY-.13,q*.19],[hx+.41,headY-.23,q*.20],[hx+.56,headY-.16,q*.21]],.045);branch(g,col,[[hx+.23,headY-.035,0],[hx+.37,headY-.29,0],[hx+.39,.25,0],[hx+.52,.16,.02],[hx+.62,.25,.03]],.092)}
 if(kind==='armadillo')for(let j=0;j<7;j++){let xx=-w*.8+j*w*.22;ell(g,j%2?accent:col,xx,y+.075,0,.085,bodyH*.90,depth*1.06)}
 if(kind==='pig'){let curl=ring(g,col,-w-.10,y+.05,0,.095,.024);curl.rotation.y=Math.PI/2;if(pattern==='tusk')for(let q of [-1,1])beam(g,horn,[hx+.12,headY-.06,q*.12],[hx+.17,headY+.19,q*.12],.028)}
 else if(kind==='rodent'&&pattern==='paddle')ell(g,accent,-w-.26,.14,0,.35,.065,.15,0,.2,0);
 else if(kind==='rabbit')E(g,accent,-w*.95,y+.05,0,.11,.13,.11);
 else {let length=['cat','fox','mustelid','coati','dog','lizard'].includes(kind)?.34:kind==='horse'?.25:.12;branch(g,pattern==='rings'?accent:col,[[-w*.83,y+.04,0],[-w-length*.50,y-.06,.05],[-w-length,y-.17,.13]],kind==='fox'?.085:.045);if(pattern==='rings')for(let j=0;j<3;j++)E(g,dark,-w-length*(j+1)/4,y-.06-j*.03,.08,.05,.07,.07)}
 if(kind==='cow'||kind==='goat'){E(g,'#d4a9a0',-.2,y-bodyH*.78,0,.15,.11,.11);for(let q of [-1,1])E(g,'#b98b80',-.18,y-bodyH*.95,q*.06,.035,.05,.035)}
 return g
 }
 function product(p,name,group){
  let clean=cleanName(name),n=hash(name),r=rng(n),desc=productProfiles[clean],l=clean.toLowerCase(),kind=desc?.[0],c=desc?.[1]||'#bba078',a=desc?.[2]||'#72934f',idx=desc?.[3]||0;
  if(/корица|гвоздичное дерево|мускатник|мускатный орех|камфорное дерево/.test(l)){kind='spice'}
 if(/кокос|финик|финиковая пальма|аcаи|аса[ий]|салак/.test(l))kind='palmfruit';
 if(/дуриан|джекфрут|рамбутан|карамбола|какао-дерево|какао бразильское|кешью|авокадо|личи|мангостин/.test(l))kind='specialfruit';
 let board=G(p);B(board,'#886645',0,.055,0,.98,.10,.80);B(board,'#c29b6c',0,.115,0,.92,.035,.74);for(let q of [-1,1]){B(board,'#9b7955',0,.15,q*.37,.99,.08,.04);B(board,'#9b7955',q*.47,.15,0,.04,.08,.80)}
  // Actual produce is shown above its tray, not a generic colored sphere.
  function stalk(x,z,h=.45){beam(p,a,[x,.15,z],[x,.15+h,z],.024);for(let j=0;j<3;j++){let q=j%2?1:-1;leaf(p,a,x+q*.07,.23+j*.08,z,.12,.021,.065,0,0,q*.55)}}
  if(!kind){
   if(/молоко|сливки|сметан|кефир|йогурт|сок|вино|напит|сироп|масло/.test(l)&&!/сливочное масло/.test(l)){kind='bottle';c=/молоко|сливки|сметан|кефир|йогурт/.test(l)?'#f2e8d1':/масло/.test(l)?'#dcb34e':/вино/.test(l)?'#92596d':'#d39251'}
   else if(/мясо|говядин|свинин|курят|баранин|филе|козлятин|крольчатин/.test(l)){kind='meat';c='#b15f52'}
   else if(/яйц|икра/.test(l)){kind='egg';c=/икра/.test(l)?'#e5a564':'#f0dfc8'}
   else if(/рыба|рыб/.test(l)||group==='Рыба'||animalProfiles[clean]){kind='fish'}
   else if(/хлеб|булоч|пирог|торт|печенье/.test(l)){kind='bread';c='#b98149'}
   else if(/сыр|сливочное масло/.test(l)){kind='cheese';c='#e4c15c'}
   else if(/шоколад/.test(l)){kind='chocolate';c='#78513b'}
   else if(/консерв|джем|варенье|повидло|мёд|мед/.test(l)){kind='jar';c=/мёд|мед/.test(l)?'#c89536':'#a95448'}
   else if(/мука|сахар|соль|компост|корм/.test(l)){kind='sack';c='#d8c9a9'}
   else if(/шерсть|ткань|шёлк|нить/.test(l)){kind='textile';c='#c2b297'}
   else if(group==='Шахта'||/руда|слиток|кристалл|камень/.test(l)){kind=/слиток/.test(l)?'ingot':'mineral';c=/золот/.test(l)?'#d5ac4e':/мед/.test(l)?'#b76b45':/рубин/.test(l)?'#ae4a54':/изумруд/.test(l)?'#58946b':/аметист/.test(l)?'#8e70a6':/угол/.test(l)?'#4c4a49':'#919da2'}
   else if(l.startsWith('продукция:')){kind='jar';c='#b38d62'}else {kind='parcel';c='#b99a73'}
  }
  if(kind==='specialfruit'||kind==='spice'){
   for(let j=0;j<3;j++){let x=(j-1)*.27,z=j%2?.13:-.11,y=.29;
    if(/корица/.test(l)){for(let k=0;k<4;k++){let m=C(p,'#99623c',x+Math.cos(k*1.57)*.065,.26,z+Math.sin(k*1.57)*.06,.042,.28);m.rotation.z=.87;let a=C(p,'#c7a078',x+.10,.35,z,.028,.018);a.rotation.z=.87}}
    else if(/гвоздич/.test(l)){for(let k=0;k<6;k++){let xx=x+(r()-.5)*.12,zz=z+(r()-.5)*.15;beam(p,'#876044',[xx,.18,zz],[xx+.04,.29,zz],.018);E(p,'#a8794e',xx+.04,.30,zz,.037,.036,.03)}}
    else if(/карамбол/.test(l)){E(p,'#e1bd4d',x,y,z,.075,.17,.075);for(let k=0;k<5;k++){let a=k*1.257;ell(p,'#ddc45a',x+Math.cos(a)*.052,y,z+Math.sin(a)*.052,.049,.16,.044,0,a,0)}}
    else if(/дуриан|джекфрут|рамбутан/.test(l)){let dur=/дуриан/.test(l),ram=/рамбутан/.test(l),rr=ram?.087:.12;E(p,c,x,y,z,rr,rr*(dur?1.25:1.55),rr);for(let k=0;k<20;k++){let a=k*2.39,yy=(k/19-.5)*rr*1.7,rad=Math.sqrt(Math.max(.01,rr*rr-yy*yy));beam(p,ram?'#a6a044':new T.Color(c).multiplyScalar(.82).getHex(),[x+Math.cos(a)*rad,y+yy,z+Math.sin(a)*rad],[x+Math.cos(a)*rr*1.19,y+yy*1.2,z+Math.sin(a)*rr*1.19],ram?.009:.016)}}
    else if(/какао/.test(l)){E(p,c,x,y,z,.092,.17,.10);for(let k=0;k<6;k++){let a=k*1.047;ell(p,'#a87943',x+Math.cos(a)*.077,y,z+Math.sin(a)*.076,.025,.165,.025,0,a,0)}}
    else if(/авокадо/.test(l)){E(p,c,x,y,z,.102,.15,.105);E(p,c,x,y+.072,z,.068,.11,.07);if(j===1){E(p,'#e2d38a',x,y,z+.09,.090,.13,.025);E(p,'#866041',x,y-.025,z+.12,.057,.063,.029)}}
    else if(/мангостин/.test(l)){E(p,'#83516f',x,y,z,.13,.115,.12);for(let k=0;k<4;k++)leaf(p,a,x+Math.cos(k*1.57)*.043,y+.112,z+Math.sin(k*1.57)*.04,.055,.02,.05)}
    else if(/кешью/.test(l)){E(p,'#dca85a',x,y,z,.10,.135,.10);ell(p,'#9b8866',x,y-.123,z,.067,.042,.045,0,0,.4)}
    else{E(p,c,x,y,z,.094,.13,.094);for(let k=0;k<9;k++){let a=k*2.39;E(p,new T.Color(c).multiplyScalar(.82).getHex(),x+Math.cos(a)*.082,y+(r()-.5)*.15,z+Math.sin(a)*.082,.023,.019,.02)}}
   }
  }else if(kind==='grain'||kind==='herb' ||kind==='leaf'||kind==='flower'||kind==='sunflower'){
   for(let j=0;j<5;j++){let x=(j%3-1)*.23,z=(Math.floor(j/3)-.5)*.24,h=.33+(idx%5)*.045+r()*.08;stalk(x,z,h);let y=.18+h;if(kind==='grain'){for(let k=0;k<6;k++){let q=k%2?1:-1;ell(p,c,x+q*.035,y-.10+k*.035,z,.036,.065,.028,0,0,q*.35)}}
    else if(kind==='flower'||kind==='sunflower'){let count=kind==='sunflower'?15:/тюльпан|крокус|лилия/.test(l)?6:/гортенз|гипсофил|гиацинт/.test(l)?10:5+(idx%5);let radius=kind==='sunflower'?.105:/тюльпан|крокус/.test(l)?.07:.085;let flower=G(p,x,y,z);flower.rotation.x=.22;for(let k=0;k<count;k++){let angle=k*6.28/count;ell(flower,c,Math.cos(angle)*radius,Math.sin(angle)*radius,0,.05,.078,.028,0,0,angle-Math.PI/2)}E(flower,kind==='sunflower'?'#6d5438':'#e0bd69',0,0,.025,.060,.060,.035);if(/тюльпан|крокус/.test(l))for(let k=0;k<4;k++)ell(flower,c,(k-1.5)*.036,.025,.035,.045,.095,.03,0,0,(k-1.5)*.22)}
    else if(kind==='herb'){for(let k=0;k<5;k++)E(p,c,x+(r()-.5)*.095,y+k*.025,z+(r()-.5)*.07,.028,.045,.028)}
    else {for(let k=0;k<4;k++){let angle=k*1.57;ell(p,a,x+Math.cos(angle)*.10,y-.10+k*.04,z+Math.sin(angle)*.10,.14,.026,.067,0,angle,.35)}}}
  }else if(kind==='broccoli'){for(let j=0;j<3;j++){let x=(j-1)*.27,z=j%2?.13:-.11;beam(p,a,[x,.18,z],[x,.42,z],.058);for(let k=0;k<5;k++){let angle=k*1.26;beam(p,a,[x,.30,z],[x+Math.cos(angle)*.095,.44,z+Math.sin(angle)*.095],.034);if(/романеско/i.test(l)){cone(p,c,x+Math.cos(angle)*.095,.48,z+Math.sin(angle)*.095,.09,.19)}else for(let q=0;q<5;q++){let b=q*1.256;E(p,c,x+Math.cos(angle)*.09+Math.cos(b)*.045,.48+Math.sin(q)*.018,z+Math.sin(angle)*.09+Math.sin(b)*.045,.062,.060,.064)}}for(let k=0;k<4;k++){let angle=k*1.57;leaf(p,a,x+Math.cos(angle)*.09,.29,z+Math.sin(angle)*.09,.10,.033,.065,.2,angle,.3)}}}
  else if(kind==='carrot'){for(let j=0;j<4;j++){let x=(j%2-.5)*.30,z=(Math.floor(j/2)-.5)*.32;let m=C(p,c,x,.255,z,.025,.28,.115);m.rotation.z=.24+j*.16;for(let k=0;k<4;k++)ell(p,a,x+.05+(k-1.5)*.04,.45,z,.031,.13,.025,0,0,(k-1.5)*.35)}}
  else if(kind==='root'||kind==='bulb'){for(let j=0;j<5;j++){let x=(j%3-1)*.25,z=(Math.floor(j/3)-.5)*.26;let elongated=/батат|ямс|маниок|имбир|куркум|якон|топинамбур/.test(l);ell(p,c,x,.23,z,elongated?.18:.125,kind==='bulb'?.13:.10+(idx%4)*.009,.12,0,j*.63,0);if(kind==='bulb'||/редис|свёкл|репа/.test(l)){for(let k=0;k<3;k++)ell(p,a,x+(k-1)*.04,.37,z,.028,.10,.021,0,0,(k-1)*.35);if(kind==='bulb')for(let k=0;k<4;k++)ell(p,new T.Color(c).multiplyScalar(.88).getHex(),x,.234,z,.127,.11,.015,0,k*.785)}else for(let k=0;k<4;k++)E(p,new T.Color(c).multiplyScalar(.75).getHex(),x+(r()-.5)*.15,.30,z+(r()-.5)*.12,.017,.007,.015)}}
  else if(kind==='cabbage'){for(let j=0;j<3;j++){let x=(j-1)*.29,z=j%2?.13:-.11;E(p,c,x,.27,z,.145,.16,.145);for(let k=0;k<8;k++){let b=k*.785;ell(p,k%2?a:c,x+Math.cos(b)*.091,.27+Math.sin(k)*.025,z+Math.sin(b)*.091,.13,.095,.046,0,-b,.45);beam(p,'#ccd5a0',[x,.19,z],[x+Math.cos(b)*.12,.35,z+Math.sin(b)*.12],.013)}}}
  else if(kind==='corn'){for(let j=0;j<3;j++){let x=(j-1)*.29,z=0;ell(p,c,x,.38,z,.10,.24,.10);for(let k=0;k<6;k++)for(let q=0;q<7;q++){let b=q*.897;E(p,c,x+Math.cos(b)*.086,.20+k*.055,z+Math.sin(b)*.086,.038,.034,.038)}for(let q of [-1,1])ell(p,a,x+q*.075,.28,z,.055,.17,.10,0,0,q*.32)}}
  else if(kind==='tomato'||kind==='fruit'||kind==='berry'||kind==='grape'||kind==='nut'||kind==='palmfruit'||kind==='physalis'){
   let isBerry=kind==='berry'||kind==='grape',count=isBerry?12:5;for(let j=0;j<count;j++){let x=(j%(isBerry?4:3)-(isBerry?1.5:1))*(isBerry?.17:.25),z=(Math.floor(j/(isBerry?4:3))-(isBerry?1:.5))*(isBerry?.18:.27),y=.20+(isBerry?.02*(j%3):0),rr=isBerry?.082:.12,pear=/груш/i.test(l),elong=/лимон|финик|олив|авокад|миндал|манго/i.test(l),apple=/яблон|томат|яблок/i.test(l);let shape=ell(p,c,x,y+rr*.5,z,rr,rr*(elong?1.45:pear?1.25:1),rr,0,0,elong?.35:0);if(pear)E(p,c,x,y+.11,z,.067,.10,.07);if(/клубник/.test(l)){E(p,c,x,y+.03,z,.075,.115,.07);for(let k=0;k<7;k++){let b=k*2.39;E(p,'#e1c383',x+Math.cos(b)*.066,y+.03+Math.sin(k)*.06,z+Math.sin(b)*.063,.01,.012,.008)}}else if(/малин|ежевик/.test(l)){for(let k=0;k<8;k++){let b=k*2.39;E(p,c,x+Math.cos(b)*.045,y+.05+Math.sin(k)*.03,z+Math.sin(b)*.045,.038,.037,.038)}}else if(kind==='nut')for(let k=0;k<3;k++)ell(p,'#8e6e4b',x,y+.05,z,.12,.01,.03,0,k*.9,0);if(kind==='palmfruit'){if(/кокос/.test(l)){shape.scale.set(rr*1.15,rr*1.30,rr*1.10);for(let k=0;k<3;k++)E(p,'#64503d',x+(k-1)*.033,y+.13,z,.013,.012,.013)}else if(/финик/.test(l)){shape.scale.set(rr*.60,rr*1.35,rr*.55)}}
 if(kind!=='grape'&&kind!=='nut'){beam(p,'#696548',[x,y+rr,x*0+z],[x+.013,y+rr+.045,z],.012);leaf(p,a,x+.045,y+rr+.034,z,.049,.015,.025,0,0,.27)}if(apple)E(p,a,x,y+rr*.8,z,.055,.018,.05)}
  }else if(kind==='cucumber'||kind==='pepper'||kind==='pod'){for(let j=0;j<4;j++){let x=(j%2-.5)*.31,z=(Math.floor(j/2)-.5)*.32;let pod=kind==='pod',pep=kind==='pepper';let m=ell(p,c,x,.24,z,pod?.22:.18,pod?.055:pep?.105:.09,pod?.055:.085,0,j*.54,pep?.28:.12);if(pod){for(let k=0;k<4;k++)E(p,c,x-.12+k*.075,.256,z,.06,.058,.06)}else {beam(p,a,[x-.15,.26,z],[x-.22,.34,z],.023);if(kind==='cucumber')for(let k=0;k<7;k++)E(p,new T.Color(c).lerp(new T.Color('#b6c282'),.25).getHex(),x+(r()-.5)*.26,.31,z+(r()-.5)*.11,.018,.015,.015)}}}
  else if(kind==='melon'){for(let j=0;j<2;j++){let x=(j-.5)*.42,rr=.20,water=/арбуз/.test(l);E(p,c,x,.30,0,rr,.18,.19);if(water||/тыква|патиссон/.test(l))for(let k=0;k<10;k++){let b=k*.628;ell(p,water?'#315e3d':new T.Color(c).multiplyScalar(.86).getHex(),x+Math.cos(b)*rr*.68,.30,Math.sin(b)*.13,.09,.18,.07,0,-b,0)}beam(p,a,[x,.44,0],[x+.02,.51,0],.035)}}
  else if(kind==='pineapple'){E(p,c,0,.38,0,.21,.26,.20);for(let j=0;j<5;j++)for(let k=0;k<7;k++){let b=k*.9+j*.45;E(p,'#ad833b',Math.cos(b)*.19,.18+j*.085,Math.sin(b)*.18,.044,.041,.044)}for(let j=0;j<8;j++){let b=j*.785;ell(p,a,Math.cos(b)*.13,.67,Math.sin(b)*.13,.06,.20,.035,0,b,-.32)}}
  else if(kind==='cotton'){for(let j=0;j<4;j++){let x=(j%2-.5)*.32,z=(Math.floor(j/2)-.5)*.30;stalk(x,z,.35);for(let k=0;k<4;k++)E(p,c,x+Math.cos(k*1.57)*.05,.48,z+Math.sin(k*1.57)*.05,.07,.07,.07)}}
  else if(kind==='bean'||kind==='cone'||kind==='hop'||kind==='wood'){for(let j=0;j<6;j++){let x=(j%3-1)*.26,z=(Math.floor(j/3)-.5)*.30;if(kind==='wood'){let bark=/берёз/.test(l)?'#d5d0b9':/эбен/.test(l)?'#524b40':/дуб|тик/.test(l)?'#826b48':new T.Color('#96734e').lerp(new T.Color('#b6a48b'),(n%37)/42).getHex(),len=.26+(n%33)*.004,rad=.068+(idx%9)*.0045,yy=.18+rad;let m=C(p,bark,x,yy,z,rad,len);m.rotation.z=Math.PI/2;let d=C(p,c,x+len*.5+.004,yy,z,rad*.94,.019);d.rotation.z=Math.PI/2;for(let k=1;k<=3;k++){let rr=ring(p,new T.Color(c).multiplyScalar(.82).getHex(),x+len*.5+.015,yy,z,rad*k/4,.004);rr.rotation.y=Math.PI/2}for(let k=0;k<5;k++){let a=k*1.257+(n%10)*.13;beam(p,new T.Color(bark).multiplyScalar(.85).getHex(),[x-len*.45,yy+Math.sin(a)*rad,z+Math.cos(a)*rad],[x+len*.45,yy+Math.sin(a)*rad,z+Math.cos(a)*rad],.008)}}else{E(p,c,x,.27,z,.09,kind==='cone'||kind==='hop'?.14:.064,.08);for(let k=0;k<3;k++)ell(p,new T.Color(c).multiplyScalar(.81).getHex(),x,.22+k*.055,z,.09,.02,.08,0,k,0)}}}
  else if(kind==='fish'){let d=animal(p,0,0,{name:animalProfiles[clean]?clean:'Карп',group:'Рыба'});d.scale.setScalar(.52);d.position.y=.05}
  else if(kind==='egg'){for(let j=0;j<6;j++)E(p,c,(j%3-1)*.25,.25,(Math.floor(j/3)-.5)*.29,.092,.13,.092)}
  else if(kind==='bottle'||kind==='jar'){for(let j=0;j<3;j++){let x=(j-1)*.27;C(p,c,x,.34,0,.105,kind==='jar'?.30:.40);C(p,'#e4d4b8',x,.56,0,.065,.06);C(p,'#af9970',x,.59,0,.074,.035);B(p,'#e8debe',x,.35,.095,.14,.14,.02);B(p,c,x,.35,.109,.075,.063,.01)}}
  else if(kind==='meat'){for(let j=0;j<3;j++){let x=(j-1)*.27;ell(p,c,x,.28,0,.16,.095,.21,0,j*.3,0);ell(p,'#e6b7a4',x,.35,0,.077,.022,.09);E(p,'#ead2b6',x,.36,0,.037,.015,.045)}}
  else if(kind==='bread'){for(let j=0;j<3;j++){let x=(j-1)*.30;ell(p,c,x,.28,0,.14,.14,.24);for(let k=0;k<3;k++)ell(p,'#e0b374',x,.398,-.12+k*.12,.10,.014,.026,0,0,.1)}}
  else if(kind==='cheese'){for(let j=0;j<3;j++){let x=(j-1)*.27;B(p,c,x,.28,0,.23,.22,.33);for(let k=0;k<3;k++)E(p,'#b99a42',x+(r()-.5)*.15,.39,(r()-.5)*.24,.028,.012,.028)}}
  else if(kind==='chocolate'||kind==='ingot'){for(let j=0;j<3;j++){let x=(j-1)*.29;B(p,c,x,.235,0,.24,.15,.37);if(kind==='chocolate')for(let k=0;k<4;k++)B(p,'#987154',x,.313,-.13+k*.085,.20,.012,.012)}}
  else if(kind==='mineral'){let cc=new T.Color(c);if(!/рубин|изумруд|аметист|золот|мед|угол/.test(l))cc.lerp(new T.Color(['#b9b6ad','#7e8d92','#a59477','#8da091','#b2a1ae','#a69b88'][n%6]),.56);for(let j=0;j<6;j++){let m=mesh(p,'ore'+n%2,()=>new T.IcosahedronGeometry(1,n%2),cc.getHex(),(j%3-1)*.25,.25,(Math.floor(j/3)-.5)*.28,.10+r()*.05,.10+r()*.07,.10+r()*.05);m.rotation.set(r()*3,r()*3,r()*3)}}
  else if(kind==='textile'){for(let j=0;j<3;j++){let x=(j-1)*.28;let m=C(p,c,x,.27,0,.11,.38);m.rotation.x=Math.PI/2;for(let k=0;k<5;k++){let rr=ring(p,'#9d8b72',x,.27,-.15+k*.06,.108,.012);rr.rotation.x=0}}}
  else {for(let j=0;j<3;j++){let x=(j-1)*.27;E(p,c,x,.30,0,.125,.18,.14);E(p,'#b5a183',x,.46,0,.105,.034,.11);B(p,'#ece0c4',x,.30,.13,.14,.12,.012)}}
  if(!desc){let tag=G(p,0,.145,.38);B(tag,'#ceb48a',0,.045,0,.78,.09,.032);sign(tag,clean.toUpperCase(),0,.07,.025,.75);let scale=.90+(n%101)*.002;for(let o of p.children)if(o!==board&&o!==tag){o.scale.multiplyScalar(scale);o.position.x*=.95+(n%19)*.006}}
 }
 function pavement(p,w=6,d=5.1,co='#b3a58a'){B(p,co,0,.10,0,w,.08,d);for(let z=-d/2+.24;z<d/2;z+=.48)for(let x=-w/2+.24;x<w/2;x+=.48){let k=(Math.round(x*11+z*13)%3+3)%3;B(p,['#c1b399','#b4a58c','#a99d88'][k],x,.148,z,.445,.024,.445)}}
 function lit(p,x,z,h=1.15){B(p,'#655947',x,.13,z,.16,.12,.16);C(p,'#5d655b',x,h*.5,z,.035,h);B(p,'#ccab73',x,h,z,.15,.17,.15);B(p,'#52655b',x,h+.11,z,.20,.06,.20);B(p,'#f1d89b',x,h,z+.077,.085,.10,.01)}
 function machine(p,x,z,w=1.1,col='#718f88'){B(p,'#60655b',x,.18,z,w,.18,.65);B(p,col,x,.48,z,w,.48,.56);B(p,'#a8b7ae',x,.71,z,w+.07,.11,.63);B(p,'#333d36',x-.15,.51,z+.29,.20,.16,.035);for(let j=0;j<3;j++)E(p,j?'#8aaf6f':'#e5bf62',x+.19+j*.085,.57,z+.31,.025,.025,.017)}
 function tank(p,x,z,c='#adb5b1',r=.48,h=1.10){C(p,c,x,.18+h/2,z,r,h);E(p,c,x,.18+h,z,r,.19,r);for(let q of [-1,1]){C(p,'#535f59',x+q*r*.63,.15,z,.055,.2);C(p,'#535f59',x,.22+h*.5,z,r*1.03,.045)}beam(p,'#8e9c96',[x+r,.50,z],[x+r+.25,.50,z],.05)}
 function factoryScene(p,state,inner,moving){
  let name=state.name||'Производство',rngv=rng(hash(name));pavement(p);
  if(!inner){for(let j=0;j<3;j++){let x=-1.85+j*1.72;B(p,'#9b6150',x,.82,-.55,1.67,1.30,2.4);for(let row=0;row<5;row++)for(let q=0;q<5;q++)B(p,row%2?'#b77860':'#93604e',x-.72+q*.34,.27+row*.24,-.55+1.205,.30,.15,.028);for(let k=0;k<2;k++){B(p,'#564d40',x-.40+k*.80,.97,.68,.46,.54,.055);B(p,'#a7c7c2',x-.40+k*.80,.97,.72,.35,.42,.04);B(p,'#6d7165',x-.40+k*.80,.97,.75,.035,.42,.02)}roof(p,x,1.55,-.55,1.7,2.5,'#566962')}for(let j=0;j<2;j++){let x=2.25-j*.56;C(p,'#885b4a',x,1.45,-1.72,.23-j*.03,2.65-j*.35,.19-j*.025);C(p,'#b18d6a',x,2.78-j*.35,-1.72,.26-j*.03,.10);for(let k=0;k<4;k++){let o=E(p,'#c7c7b5',x,2.85-j*.35,-1.72,.10,.10,.10);moving.push({o,type:'smoke',x,z:-1.72,y:2.86-j*.35,n:k+j*.4})}}B(p,'#665748',0,.54,1.10,1.03,.84,.13);sign(p,'ПРОИЗВОДСТВО',0,1.57,.82,2.3);crate(p,-2.20,1.8);barrel(p,2.25,1.58);return}
  // Machinery is specific to the enterprise.
  if(/мельниц/i.test(name)){let tower=G(p,-1.25,0,-.8);C(tower,'#d7c5a1',0,.97,0,.78,1.68,.56);cone(tower,'#a05f46',0,2.08,0,.86,.75);B(tower,'#73543a',0,.5,.715,.45,.72,.07);let blades=G(tower,0,1.64,.77);C(blades,'#8d714c',0,0,0,.12,.15).rotation.x=Math.PI/2;for(let j=0;j<4;j++){let b=G(blades);b.rotation.z=j*Math.PI/2;B(b,'#8a6943',0,.63,0,.055,1.2,.06);B(b,'#ede0ba',.16,.81,0,.32,.82,.055);for(let k=0;k<6;k++)B(b,'#bda57a',.16,.48+k*.14,.04,.32,.025,.025)}if(!inner)moving.push({o:blades,type:'spinZ',n:0});for(let j=0;j<5;j++)E(p,'#c6b28a',.7+j*.26,.35,-.3+(j%2)*.5,.20,.28,.18);machine(p,1.55,1.1,1.2,'#947951');C(p,'#b6aaa0',1.55,.83,1.1,.39,.2)}
  else if(/пекар|кулинари/i.test(name)){B(p,'#b98c67',0,1.10,-1.8,5.5,1.8,.14);for(let row=0;row<8;row++)for(let j=0;j<11;j++)B(p,row%2?'#b77a57':'#c79570',-2.5+j*.50,.25+row*.22,-1.70,.47,.18,.035);for(let j=0;j<2;j++){let x=-1.3+j*2.6;B(p,'#8d6550',x,.74,-1.0,1.8,1.2,1.0);E(p,'#5c4538',x,.84,-.43,.57,.45,.08);E(p,'#d9a24e',x,.67,-.35,.35,.17,.09);E(p,'#f0c873',x,.70,-.28,.19,.12,.04);C(p,'#6b6257',x,1.63,-1.2,.19,.80);B(p,'#b88d5a',x,.22,.38,1.55,.21,.65);for(let k=0;k<3;k++)ell(p,'#b97d44',x-.44+k*.43,.39,.38,.16,.12,.23)}}
  else if(/сыровар|сахар|маслобойн|шоколад|консерв|фрукт/i.test(name)){let col=/сыровар/.test(lname(name))?'#b9c9c4':/сахар/.test(lname(name))?'#d1c5ad':/шоколад/.test(lname(name))?'#86604a':'#879f94';for(let j=0;j<3;j++)tank(p,-1.65+j*1.65,-1.15,col,.49,1.30);for(let j=0;j<2;j++)beam(p,'#899591',[-1.16+j*1.65,1.12,-1.15],[-.50+j*1.65,1.12,-1.15],.075);machine(p,-1.45,.75,1.4,'#748e87');machine(p,1.35,.75,1.4,col);if(/сыровар/.test(lname(name)))for(let j=0;j<5;j++){C(p,'#dfba5a',.55+j*.33,.79,.78,.14,.12);C(p,'#edcc73',.55+j*.33,.86,.78,.14,.03)}else if(/сахар/.test(lname(name)))for(let j=0;j<5;j++)E(p,'#e7ddc5',-2.2+j*.24,.34,1.75,.16,.24,.14);else for(let j=0;j<5;j++){C(p,/шоколад/.test(lname(name))?'#7b523c':'#b8784e',.52+j*.32,.94,.75,.10,.24);C(p,'#c6b7a3',.52+j*.32,1.08,.75,.10,.045)}}
  else if(/ткац/i.test(name)){for(let j=0;j<3;j++){let x=-1.7+j*1.7;for(let q of [-1,1])B(p,'#997349',x+q*.62,.78,-.80,.10,1.34,.10);B(p,'#a17a4d',x,1.44,-.8,1.37,.11,.12);for(let q=0;q<16;q++)beam(p,'#dbd0b1',[x-.55+q*.071,1.35,-.8],[x-.55+q*.071,.41,-.38],.012);B(p,'#af9f85',x,.43,-.35,1.24,.08,.54);let m=C(p,'#7c9a8b',x,.47,.12,.21,1.07);m.rotation.z=Math.PI/2}}
  else if(/плавиль/i.test(name)){for(let j=0;j<2;j++){let x=-1.25+j*2.5;C(p,'#67716d',x,.76,-1.0,.62,1.15,.52);C(p,'#4e4b45',x,1.42,-1,.37,.18);E(p,'#d88b45',x,.78,-.42,.25,.25,.035);C(p,'#777c70',x,1.83,-1,.18,.65);for(let q=0;q<4;q++)B(p,'#ad9b6b',x-.45+q*.30,.21,.52,.24,.15,.48)}}
  else{for(let j=0;j<3;j++)machine(p,-1.6+j*1.6,-.65,1.25,'#78898a');for(let j=0;j<6;j++){let m=ring(p,'#a6a7a0',-1.6+j*.60,.23,1,.14,.035);m.rotation.x=-Math.PI/2}crate(p,2.3,1.8)}
  sign(p,name.toUpperCase(),0,1.70,-2.10,2.4);lit(p,2.5,2.1)
 }
 const lname=s=>String(s).toLowerCase();
 function trophyCup(p,x,y,z,scale=1){let g=G(p,x,y,z),gold='#d0a246',light='#e8ca77';g.scale.setScalar(scale);C(g,'#6c5845',0,.12,0,.54,.22);C(g,'#c69a48',0,.28,0,.36,.15);C(g,gold,0,.52,0,.13,.40,.17);C(g,gold,0,.82,0,.18,.18,.40);C(g,gold,0,1.06,0,.27,.39,.47);C(g,'#8f6c30',0,1.27,0,.43,.035);let rim=ring(g,light,0,1.29,0,.45,.035);rim.rotation.x=Math.PI/2;for(let q of [-1,1]){let handle=ring(g,gold,q*.43,1.02,0,.24,.045);handle.scale.y*=1.22;B(g,light,0,.12,.56,.45,.12,.028)}return g}
 function bookshelf(p,x,z,idx){let g=G(p,x,0,z);B(g,'#7a5239',0,.91,0,.96,1.66,.35);B(g,'#a77b51',0,1.77,0,1.05,.12,.42);for(let q of [-1,1])B(g,'#b88b60',q*.46,.92,.16,.08,1.65,.42);let colors=['#8c594a','#577b80','#b69a57','#58745b','#a17a81','#b7ab8e'];for(let j=0;j<4;j++){let y=.21+j*.40;B(g,'#b58a61',0,y,.07,.99,.065,.42);for(let k=0;k<7;k++){let h=.22+((k+idx*j)%4)*.03,xx=-.38+k*.125;B(g,colors[(idx+k+j)%6],xx,y+.04+h/2,.13,.10,h,.21);B(g,'#e4ce9b',xx,y+.08,.245,.072,.020,.013)}}B(g,'#ccb78e',0,1.84,.22,.68,.12,.025);return g}
 function aircraft(p,x,z,scale=1){let g=G(p,x,.20,z);g.scale.setScalar(scale);E(g,'#d9ddd4',0,.38,0,1.20,.22,.21);E(g,'#d9ddd4',1.02,.37,0,.33,.18,.18);E(g,'#536c73',.83,.48,.02,.22,.105,.17);for(let q of [-1,1]){let wing=B(g,'#c0c6bd',-.22,.34,q*.59,.54,.07,1.13);wing.rotation.y=q*.29;let tail=B(g,'#adc0b7',-.90,.38,q*.29,.36,.05,.54);tail.rotation.y=q*.19;for(let j=0;j<7;j++)B(g,'#516b72',-.67+j*.19,.40,q*.205,.095,.082,.022);let engine=E(g,'#8f9b9b',-.13,.26,q*.60,.30,.12,.12);C(g,'#536368',.10,.26,q*.60,.105,.045).rotation.z=Math.PI/2;for(let f of [-1,1]){let wheel=C(g,'#493f39',f*.58,.07,q*.15,.10,.065);wheel.rotation.x=Math.PI/2}}let fin=B(g,'#607e7a',-.98,.67,0,.37,.55,.055);fin.rotation.z=-.20;return g}
 function bus(p,x,z){let g=G(p,x,.11,z);B(g,'#bc9850',0,.50,0,1.62,.73,.68);B(g,'#e2cb94',0,.89,0,1.57,.13,.70);B(g,'#617c75',.80,.63,0,.03,.35,.53);for(let q of [-1,1]){for(let j=0;j<5;j++)B(g,'#607f82',-.63+j*.27,.66,q*.347,.22,.27,.025);B(g,'#e2c480',0,.42,q*.357,1.53,.10,.023);for(let f of [-1,1]){let w=C(g,'#41413b',f*.53,.18,q*.36,.19,.125);w.rotation.x=Math.PI/2;let hub=C(g,'#b5aea0',f*.53,.18,q*.433,.078,.025);hub.rotation.x=Math.PI/2}}for(let q of [-1,1])E(g,'#e9d7a3',.82,.38,q*.23,.04,.06,.06);return g}
 function hill(p,x,z,r,c='#7a7a67'){let m=mesh(p,'rockshape',()=>new T.IcosahedronGeometry(1,1),c,x,r*.68,z,r,r*.75,r*.8);m.rotation.y=x*3;return m}
 function themed(p,kind,state,inner,moving){
  if(kind==='winter'){B(p,'#dae4df',0,.085,0,6.45,.10,5.7);for(let j=0;j<14;j++){let x=(j%5-2)*1.22,z=(Math.floor(j/5)-1)*1.6;E(p,'#eef4ef',x,.15,z,.38,.07,.34)}C(p,'#795840',0,.42,0,.17,.61);let turn=G(p,0,.07,0);for(let j=0;j<5;j++){let rr=1.60-j*.25,yy=.80+j*.56;cone(turn,j%2?'#416e53':'#557e54',0,yy,0,rr,1.12);for(let k=0;k<Math.max(1,Math.ceil(Math.min(20,state.level||1)*12/20));k++){let a=k*.524+j*.5,rad=rr*.77;let o=E(turn,['#b75455','#d8b15a','#b7d4d7','#d7d9de'][k%4],Math.cos(a)*rad,yy-.23,Math.sin(a)*rad,.075,.075,.075);if(!inner)moving.push({o,type:'twinkle',n:k+j*.5,scale:.075})}}let star=G(p,0,3.83,0);for(let j=0;j<5;j++){let a=j*1.257;beam(star,'#e1ba54',[0,0,0],[Math.cos(a)*.25,Math.sin(a)*.25,0],.065)}if(!inner)moving.push({o:star,type:'spin',n:0});for(let j=0;j<8;j++){let a=j*.785,x=Math.cos(a)*1.95,z=Math.sin(a)*1.95;B(p,['#bc6660','#789d91','#d4b768'][j%3],x,.30,z,.40,.40,.36);B(p,'#e6d6ad',x,.30,z,.075,.42,.38);B(p,'#e6d6ad',x,.30,z,.42,.42,.075)}}
  else{pavement(p,5.8,5.0);C(p,'#bfb3a1',0,.22,0,1.46,.24);C(p,'#d7c8b3',0,.47,0,1.15,.30);C(p,'#cab6a0',0,.70,0,.96,.16);let cupid=G(p,0,.85,0);let stone='#ead7c5',wing='#f2e7d4';E(cupid,stone,0,.85,0,.36,.44,.23);E(cupid,stone,0,1.46,.025,.29,.31,.25);for(let q of [-1,1]){beam(cupid,stone,[q*.13,.60,0],[q*.15,.13,.12],.11);E(cupid,stone,q*.15,.10,.19,.13,.075,.18);branch(cupid,stone,[[q*.28,1.05,0],[q*.43,.91,.15],[q*.53,1.08,.27]],.085);let w=G(cupid,q*.23,1.02,-.16);for(let j=0;j<7;j++)ell(w,wing,q*(.12+j*.09),.34-j*.075,-.02,.11,.30-j*.018,.065,0,0,q*-.52);if(!inner)moving.push({o:w,type:'wings',n:q})}for(let j=0;j<9;j++){let a=j*.698;E(cupid,'#d9b677',Math.cos(a)*.24,1.61+Math.sin(a)*.06,.02,.12,.13,.11)}E(cupid,'#927a66',-.095,1.49,.25,.03,.035,.02);E(cupid,'#927a66',.095,1.49,.25,.03,.035,.02);let bow=ring(cupid,'#ad8452',.55,1.08,.28,.32,.045);bow.scale.x*=.57;beam(cupid,'#aa8d64',[.55,.76,.28],[.55,1.40,.28],.013);for(let j=0;j<10;j++){let a=j*.628;E(p,'#bd6f81',Math.cos(a)*1.80,.20,Math.sin(a)*1.8,.10,.13,.10);E(p,'#718f65',Math.cos(a)*1.8,.13,Math.sin(a)*1.8,.14,.06,.13)}}
 }
 function batchStatic(scene,moving){scene.updateMatrixWorld(true);const dynamic=new Set();for(let {o} of moving)o.traverse(x=>dynamic.add(x));const batches=new Map();scene.traverse(o=>{if(!o.isMesh||dynamic.has(o)||o.userData.collectibleOwned||o.material?.map||Array.isArray(o.material))return;let key=o.geometry.uuid+':'+o.material.uuid;let a=batches.get(key);if(!a)batches.set(key,a=[]);a.push(o)});for(let a of batches.values()){if(a.length<4)continue;let inst=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);for(let i=0;i<a.length;i++){inst.setMatrixAt(i,a[i].matrixWorld);a[i].removeFromParent()}inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst)}}
 function directionSign(p,kind,state,moving){
  pavement(p,5.1,3.8,'#b3a38a');
  for(let q of [-1,1]){B(p,'#77593b',q*1.03,1.05,-.2,.19,1.94,.19);B(p,'#684a32',q*1.03,.22,-.20,.32,.25,.32);B(p,'#c7af84',q*1.03,1.98,-.20,.25,.12,.25)}
  B(p,'#715235',0,1.58,-.2,2.95,.58,.20);
  B(p,'#a47c46',0,1.58,-.065,2.85,.49,.035);
  sign(p,kind==='return'?'← УСАДЬБА':state.purchased?'ЗАРЕЧЬЕ →':'ЗАРЕЧЬЕ · 100 000',0,1.58,-.035,2.73);
  for(let q of [-1,1]){const lamp=G(p,q*1.45,0,.70);lit(lamp,0,0,1.2);let flag=G(p,q*1.82,.12,-1.15);C(flag,'#88765a',0,.77,0,.03,1.49);let f=B(flag,kind==='return'?'#608c73':'#c3a45e',.16,1.27,0,.33,.32,.025);moving.push({o:f,type:'flag',n:q})}
  for(let j=0;j<5;j++){let x=-2+j*.96;B(p,'#b3aa95',x,.15,1.28,.72,.07,.45)}
 }
 function fishingDistrict(p,state,inner,moving){
  // Raised shoreline, a timber pier and a separately animated wooden boat.
  let sea=G(p,0,0,-.45);B(sea,'#9b9778',0,.12,0,5.90,.12,3.95);B(sea,'#487d89',0,.196,0,5.55,.055,3.65);
  for(let j=0;j<30;j++){let x=-2.45+(j%6)*.91,z=-1.60+Math.floor(j/6)*.77;let o=B(sea,j%3?'#8ebec1':'#6aa3a9',x,.229,z,.38,.008,.024);moving.push({o,type:'ripple',x,n:j})}
  for(let q of [-1,1])for(let j=0;j<9;j++){let z=-2.20+j*.51;E(p,'#a3a28c',q*2.83,.17,z,.18,.12,.24);const reeds=G(p,q*2.66,.14,z+.15);for(let n=0;n<3;n++)beam(reeds,'#78935e',[(n-1)*.07,0,0],[(n-1)*.10,.28+n*.07,.04],.018);moving.push({o:reeds,type:'sway',n:j+q})}
  for(let j=0;j<8;j++)B(p,'#ad885c',-1.6,.38,.4+j*.27,.98,.12,.24);
  for(let q of [-1,1])for(let j=0;j<3;j++)B(p,'#74583c',-1.6+q*.44,.34,.55+j*.69,.09,.62,.09);
  hut(p,1.75,1.76,1.9,1.30,'#c9ac85','#587871');barrel(p,2.65,.83);crate(p,.52,1.87);lit(p,-2.16,2.12);
  let boat=G(p,-.40,.17,-.50);let hull=E(boat,'#79543a',0,.13,0,.64,.20,1.17);E(boat,'#b99b6f',0,.21,0,.55,.09,1.04);for(let q of [-1,1]){B(boat,'#8e6241',q*.45,.24,0,.12,.13,1.68);let oar=beam(boat,'#bba47b',[q*.38,.35,.14],[q*.92,.29,.45],.028);B(boat,'#a08051',q*.88,.29,.48,.26,.04,.16)}
  for(let z of [-.48,.10,.55])B(boat,'#785841',0,.30,z,.76,.07,.14);
  let angler=person(state.active?boat:p,state.active?0:-.78,state.active?-.2:1.55,false,1);angler.scale.setScalar(.66);angler.position.y=state.active?.27:.1;
  let rod=G(angler,0,.77,.18);beam(rod,'#bba273',[0,0,0],[.28,.90,.63],.022);beam(rod,'#71634f',[.28,.90,.63],[.42,1.19,.93],.012);beam(rod,'#e1e3cc',[.42,1.19,.93],[.44,-.45,1.33],.006);E(rod,'#bc4a42',.44,-.45,1.33,.038,.06,.038);
  if(state.active){moving.push({o:boat,type:'bob',n:1,x:-.40,y:.17,z:-.50});moving.push({o:rod,type:'rod',n:1})}else{moving.push({o:boat,type:'bob',n:0,x:-.40,y:.17,z:-.50});moving.push({o:angler,type:'sway',n:2})}
  sign(p,'РЫБАК',1.75,1.33,2.44,1.35);
 }
 function securityDistrict(p,state,inner,moving){
  let tier=Math.max(0,Math.min(4,Number(state.level)||0));pavement(p,6.1,5.2,'#9da28a');
  B(p,'#6f7967',0,.16,.60,5.7,.065,1.00);for(let i=0;i<8;i++)B(p,'#dee1ca',-2.6+i*.74,.203,.60,.36,.013,.055);
  hut(p,-1.95,-1.62,1.80,1.35,'#a4a99a','#53635a');sign(p,'ОХРАНА',-1.95,1.45,-.91,1.46);lit(p,-2.55,1.85,1.45);lit(p,2.55,1.85,1.45);
  if(tier>=1){for(let q of [-1,1]){for(let j=0;j<9;j++){let z=-2.25+j*.52;B(p,'#7b806b',q*2.87,.30,z,.18,.46,.18);if(j<8){beam(p,'#8b8d7a',[q*2.87,.46,z],[q*2.87,.46,z+.52],.035);beam(p,'#8b8d7a',[q*2.87,.25,z],[q*2.87,.25,z+.52],.035)}}}for(let j=0;j<10;j++){let x=-2.73+j*.61;B(p,'#858976',x,.30,-2.42,.16,.45,.17);if(j<9)beam(p,'#747c69',[x,.47,-2.42],[x+.61,.47,-2.42],.03)}}
  if(tier>=2){for(let q of [-1,1]){let x=q*2.0,z=q>0?-1.60:1.71;B(p,'#7c8073',x,.47,z,1.02,.70,.85);B(p,'#969d8d',x,.87,z,1.13,.14,.95);B(p,'#333f3d',x,.59,z+.437,.69,.14,.025);for(let i=0;i<5;i++)B(p,'#b3b19c',x-.42+i*.21,.19,z+.63,.20,.16,.20)}}
  if(tier>=3){let t=G(p,-.40,.05,-.50);B(t,'#758264',0,.37,0,1.21,.34,.72);for(let q of [-1,1]){B(t,'#3f4940',0,.20,q*.44,1.32,.29,.23);for(let j=0;j<6;j++){let wheel=C(t,'#939a7a',-.51+j*.205,.20,q*.57,.12,.065);wheel.rotation.x=Math.PI/2}for(let j=0;j<12;j++)B(t,'#667362',-.59+j*.107,.34,q*.44,.047,.03,.24)}let turret=G(t,0,.60,0);B(turret,'#65785a',-.07,.05,0,.55,.25,.60);B(turret,'#4b5c49',.43,.10,0,.65,.085,.085);C(turret,'#809174',-.16,.21,.03,.14,.06);moving.push({o:turret,type:'scan',n:0})}
  if(tier>=4){let hel=G(p,1.05,.17,1.55);C(p,'#788879',1.05,.18,1.55,.88,.04);for(let x of [-.15,.15])B(p,'#dedfcd',1.05+x,.21,1.55,.065,.016,.60);B(p,'#dedfcd',1.05,.21,1.55,.35,.016,.065);E(hel,'#64776b',0,.35,0,.52,.27,.25);E(hel,'#36545e',.35,.39,0,.21,.20,.22);beam(hel,'#65776b',[-.27,.36,0],[-.95,.42,0],.07);B(hel,'#648071',-.95,.53,0,.14,.37,.09);for(let q of [-1,1]){beam(hel,'#a6a99b',[-.34,.08,q*.20],[.40,.08,q*.20],.025);beam(hel,'#687369',[-.25,.09,q*.2],[-.20,.23,q*.14],.025)}let rotor=G(hel,0,.68,0);C(rotor,'#5b635b',0,0,0,.07,.10);B(rotor,'#4d5751',0,.075,0,1.68,.035,.085);B(rotor,'#77877a',0,.076,0,.085,.035,1.68);moving.push({o:rotor,type:'rotor',n:0})}
  let guard=person(p,0,1.96,false,3);guard.scale.setScalar(.68);C(guard,'#677865',0,1.57,0,.22,.11,.17);moving.push({o:guard,type:'patrol',n:0,x:0,z:1.9});
 }
 function computerDistrict(p,state,inner,moving){
  let tier=Math.max(0,Math.min(4,Number(state.level)||0)),screen=['#47785b','#5b9682','#639aa7','#78b2cf','#80d7d2'][tier];
  if(!inner){pavement(p);B(p,'#79867e',0,.19,-.25,4.7,.25,3.35);B(p,'#b2b7ae',0,1.14,-.25,4.32,1.73,2.89);B(p,'#657d7a',0,2.10,-.25,4.62,.19,3.16);B(p,'#9caea3',0,2.23,-.25,4.47,.07,3.02);
   for(let j=0;j<6;j++)for(let y of [.68,1.48]){let x=-1.78+j*.70;B(p,'#546d72',x,y,1.21,.53,.55,.052);B(p,j%2?'#8cadb3':'#74a0a9',x,y,1.246,.44,.44,.025);B(p,'#b9d1c9',x,y,1.264,.025,.44,.018)}
   B(p,'#4e696b',0,.50,1.30,.65,.86,.10);B(p,'#8da9ab',0,.56,1.365,.52,.72,.025);B(p,'#b9bca6',0,.22,1.75,2.32,.19,.80);B(p,'#638184',0,1.04,1.56,1.86,.10,.75);
   for(let q of [-1,1])for(let j=0;j<3;j++)B(p,'#779a9f',q*2.18,1.21,-.98+j*.78,.041,.65,.58);
   let hvac=G(p,1.24,2.27,-.84);B(hvac,'#a9b5b0',0,.15,0,.84,.30,.68);C(hvac,'#535e59',0,.312,0,.235,.025);let fan=G(hvac,0,.34,0);for(let j=0;j<4;j++){let m=B(fan,'#b4c1bc',0,.015,0,.32,.023,.065);m.rotation.y=j*Math.PI/2}moving.push({o:fan,type:'rotor',n:1});
   for(let i=0;i<tier;i++){B(p,'#668b95',-1.6+i*.36,2.26,.75,.30,.07,.55)}
   sign(p,'КОМПЬЮТЕРНЫЙ ЦЕНТР',0,1.94,1.33,3.3);let worker=person(p,0,2.10,false,1);worker.scale.setScalar(.67);moving.push({o:worker,type:'walk',n:1});for(let q of [-1,1]){lit(p,q*2.65,2.15,1.3);E(p,'#71876b',q*2.74,.22,-1.9,.26,.23,.26)}
  }else{
   B(p,'#9ca399',0,.14,0,6.0,.10,5.15);for(let i=0;i<14;i++)B(p,'#7d8b83',-2.8+i*.43,.196,0,.014,.014,5.05);B(p,'#c5c6b8',0,1.40,-2.37,5.9,2.40,.15);B(p,'#a6aea5',-2.93,1.40,-.64,.15,2.4,3.45);
   B(p,'#695b4e',0,.75,-.10,3.4,.15,1.36);for(let q of [-1,1])B(p,'#566664',q*1.48,.44,-.1,.14,.66,1.12);
   let caseColor=tier===0?'#b7b3a1':tier<3?'#707f86':'#384b55';
   B(p,caseColor,0,1.35,-.32,tier<2?1.06:1.40,tier<2?.92:.86,tier<2?.72:.16);B(p,'#283f3c',0,1.39,tier<2?.052:-.225,tier<2?.88:1.22,.64,.04);B(p,screen,0,1.39,tier<2?.082:-.195,tier<2?.77:1.10,.54,.026);
   for(let j=0;j<5;j++)B(p,'#b9e4ce',-.30,1.20+j*.083,tier<2?.10:-.18,.34+j%3*.10,.032,.009);
   B(p,caseColor,0,.95,-.32,.50,.07,.39);B(p,'#7d827a',0,.87,.45,.96,.06,.35);for(let j=0;j<10;j++)for(let k=0;k<4;k++)B(p,'#d5d5c5',-.42+j*.091,.91,.32+k*.07,.068,.018,.052);
   B(p,caseColor,1.14,1.11,-.28,.42,.66,.68);for(let j=0;j<5;j++)B(p,'#3e4b42',1.14,1.29-j*.07,.071,.28,.025,.018);let led=E(p,'#9ce5a4',1.26,.92,.076,.033,.033,.02);moving.push({o:led,type:'twinkle',n:0,scale:.033});
   B(p,'#657b77',0,.47,1.12,.68,.12,.62);B(p,'#4e615f',0,.91,1.39,.68,.64,.10);C(p,'#4e5855',0,.27,1.12,.07,.41);for(let q of [-1,1])B(p,'#57625e',q*.18,.12,1.12,.45,.06,.07);
   for(let j=0;j<tier;j++){let x=-2.35+j%2*.58,z=-1.60+Math.floor(j/2)*.73;B(p,'#576a69',x,.74,z,.47,1.20,.53);for(let k=0;k<7;k++){B(p,'#263d3f',x,.32+k*.14,z+.275,.37,.10,.022);E(p,k%2?'#90b884':'#e6c17c',x+.14,.32+k*.14,z+.296,.016,.014,.010)}}
   sign(p,'КОМПЬЮТЕРНЫЙ ЦЕНТР',0,2.20,-2.27,3.0);
  }
 }
 const collectibleApi={T,B,E,C,G,beam,ring,ell,leaf,cone};
 function seasonalModel(p,kind,state,inner,moving){
  const k=kind.slice(9),gold='#d9b36b',wood='#845b36',ivory='#e6d9ba';
  pavement(p,5.9,5.0,k==='halloween'?'#64645b':'#b8a78d');
  const pedestal=(r=1.5)=>{C(p,'#867b6b',0,.23,0,r,.26);C(p,ivory,0,.42,0,r*.91,.15)};
  const bloom=(g,x,y,z,i=0)=>{beam(g,'#416c43',[x,y-.45,z],[x,y,z],.025);let colors=['#d64971','#f1bb45','#8376cb','#f19fa4','#efe5cb'];for(let j=0;j<7;j++){let a=j*.897;ell(g,colors[i%5],x+Math.cos(a)*.10,y+Math.sin(a)*.10,z,.10,.065,.075,0,0,a)}E(g,gold,x,y,z+.055,.07,.07,.035)};
  if(k==='defense'){
   pedestal(1.6);const g=G(p,0,.48,0);g.scale.setScalar(1.8);
   for(const q of [-1,1]){beam(g,'#344739',[q*.16,.1,0],[q*.16,.75,0],.115);E(g,'#242b2a',q*.16,.09,.08,.13,.09,.21)}
   E(g,'#526747',0,1.04,0,.36,.44,.23);B(g,'#3a352c',0,.82,.16,.53,.08,.11);B(g,gold,0,.82,.23,.105,.10,.045);
   for(const q of [-1,1]){B(g,gold,q*.27,1.29,0,.18,.065,.21);for(let j=0;j<3;j++)B(g,['#bb534e','#ddbe67','#92b5aa'][j],q*.14+j*.034-.035,1.11,.22,.025,.065,.02)}
   E(g,'#c89472',0,1.62,0,.245,.31,.21);for(const q of [-1,1]){E(g,'#bd8b69',q*.234,1.61,0,.045,.073,.043);faceEye(g,q*.087,1.65,.188,'#463d30',.035)}
   E(g,'#d4a47d',0,1.59,.195,.04,.05,.05);E(g,'#865346',0,1.49,.19,.075,.016,.018);C(g,'#363e31',0,1.85,0,.26,.095);E(g,'#647754',0,1.91,-.025,.30,.12,.27);E(g,'#252c24',0,1.86,.19,.26,.035,.15);E(g,gold,0,1.91,.236,.055,.05,.018);
   beam(g,'#526747',[-.31,1.22,0],[-.40,.87,.01],.10);E(g,'#c89472',-.40,.82,.01,.085,.10,.075);
   let arm=G(g,.31,1.23,0);beam(arm,'#526747',[0,0,0],[.28,.19,.04],.10);beam(arm,'#526747',[.28,.19,.04],[.27,.46,.08],.085);E(arm,'#c89472',.27,.52,.08,.085,.115,.045);for(let j=0;j<4;j++)E(arm,'#d1a183',.21+j*.038,.60,.08,.020,.073,.022);moving.push({o:arm,type:'wave',n:0});
   for(let q of [-1,1]){const f=G(p,q*2.15,.1,-.8);beam(f,wood,[0,0,0],[0,2.4,0],.045);let flag=B(f,'#a45247',.55,2.05,0,1.05,.65,.045);moving.push({o:flag,type:'flag',n:q})}sign(p,'ШТАБ',0,.42,1.45,1.4);
  }else if(k==='flowers'){
   hut(p,0,-.55,4.0,2.65,'#eed0b9','#9b5578');
   B(p,'#8e526d',0,1.25,1.03,3.8,.66,.08);B(p,'#93c4c6',0,1.25,1.085,3.62,.49,.035);for(let i=0;i<5;i++)B(p,ivory,-1.7+i*.85,1.25,1.12,.045,.50,.045);
   for(let j=0;j<12;j++){let aw=B(p,j%2?'#f0d7c8':'#c96e91',-1.83+j*.333,1.66,1.42,.335,.06,1.02);aw.rotation.x=.22}
   sign(p,'ЦВЕТЫ',0,2.06,1.05,1.7);
   for(let q of [-1,1])for(let i=0;i<4;i++){let x=q*(.85+i*.42),z=1.47+Math.sin(i)*.23;C(p,'#b77958',x,.26,z,.22,.32,.17);C(p,'#6d4c38',x,.43,z,.18,.035);for(let j=0;j<4;j++)bloom(p,x+Math.sin(j*2.4)*.13,.73+j*.04,z+Math.cos(j*2.4)*.12,i+j)}
   const keeper=person(p,0,2.0,true,1);keeper.scale.setScalar(.85);
  }else if(k==='space'){
   pedestal(2.15);C(p,'#4e677a',0,.63,0,2.04,.28);C(p,'#243b4b',0,.8,0,1.92,.1);
   const dome=mesh(p,'spaceDome',()=>new T.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI/2),'#6bafcb',0,.85,0,2.0,1.75,2.0);
   dome.material=new T.MeshStandardMaterial({color:'#69b8da',transparent:true,opacity:.36,roughness:.16,metalness:.2,depthWrite:false});dome.userData.collectibleOwned=true;dome.geometry=dome.geometry.clone();
   for(let j=0;j<12;j++){let a=j*Math.PI/6;for(let i=0;i<12;i++){let a0=i*Math.PI/24,a1=(i+1)*Math.PI/24;beam(p,'#d6e5e3',[Math.cos(a)*2*Math.cos(a0),.85+1.75*Math.sin(a0),Math.sin(a)*2*Math.cos(a0)],[Math.cos(a)*2*Math.cos(a1),.85+1.75*Math.sin(a1),Math.sin(a)*2*Math.cos(a1)],.024)}}
   const console=G(p,0,.85,0);B(console,'#a7bdc7',0,.22,0,1.25,.44,1.1);B(console,'#253c52',0,.48,0,1.15,.08,.98);
   for(let j=0;j<8;j++){const light=E(console,'#53d8fa',Math.cos(j*Math.PI/4)*.61,.62,Math.sin(j*Math.PI/4)*.61,.12,.13,.12);light.material=light.material.clone();light.material.emissive=new T.Color('#24b5ff');light.userData.collectibleOwned=true;light.geometry=light.geometry.clone();moving.push({o:light,type:'pulseBlue',n:j*.3})}
   B(p,'#7f9fab',0,.85,2.1,1.05,1.18,.55);B(p,'#273b50',0,.85,2.4,.72,.92,.035);sign(p,'ЛАБОРАТОРИЯ',0,1.63,2.42,1.55);
  }else if(k==='pancake'){
   const h=state.health??100;
   for(let j=0;j<23;j++){let a=j*2.4,r=.5+(j%4)*.24;beam(p,['#7b542f','#a77946','#b99861'][j%3],[Math.cos(a)*r,.18,Math.sin(a)*r],[Math.cos(a)*r*.46,.42,Math.sin(a)*r*.46],.075)}
   if(h>0){const g=G(p,0,.38,0);beam(g,wood,[0,0,0],[0,3.3,0],.085);beam(g,wood,[-1.2,2.0,0],[1.2,2.0,0],.085);
    C(g,'#b77b45',0,1.20,0,.73,1.6,.38);for(let i=0;i<48;i++){let a=i*2.399;beam(g,['#d5a960','#e2c184','#b98b49'][i%3],[Math.cos(a)*.35,1.95,Math.sin(a)*.35],[Math.cos(a)*.75,.43,Math.sin(a)*.75],.025)}
    for(let q of [-1,1]){beam(g,'#d8ad69',[q*.32,2.0,0],[q*1.17,2,0],.16);for(let j=0;j<9;j++)beam(g,'#e5bf7c',[q*.9,2+(j-4)*.035,0],[q*1.27,2+(j-4)*.047,.07],.017)}
    E(g,'#e5c494',0,2.57,.01,.42,.45,.37);for(let q of [-1,1]){E(g,'#69432e',q*.12,2.6,.35,.04,.055,.025);E(g,'#cc8271',q*.19,2.47,.31,.08,.055,.025)}E(g,'#b7664d',0,2.40,.362,.12,.025,.02);E(g,'#a64348',0,2.77,-.04,.46,.28,.40);B(g,'#ab4245',0,1.55,.0,.91,.16,.62);g.rotation.y=.12;
   }
   if(h<100)for(let j=0;j<13;j++){let a=j*2.4;const f=cone(p,j%2?'#e78735':'#f2bd50',Math.cos(a)*.75,.48+((100-h)/100)*.3,Math.sin(a)*.65,.14,.7);moving.push({o:f,type:'flame',n:j})}
  }else if(k==='easter'){
   pedestal(2.1);let basket=G(p,0,.48,0);C(basket,'#a4713c',0,.48,0,1.22,.84,1.69);for(let j=0;j<9;j++){let y=.10+j*.10,r=1.24+y*.55;let band=ring(basket,j%2?'#c29758':'#87603b',0,y,0,r,.043);band.rotation.x=Math.PI/2}for(let j=0;j<40;j++){let a=j*2*Math.PI/40;beam(basket,'#e1bd7c',[Math.cos(a)*1.25,.09,Math.sin(a)*1.25],[Math.cos(a)*1.72,.91,Math.sin(a)*1.72],.024)}
   let handle=G(basket,0,.95,0);for(let i=0;i<28;i++){let a=i*Math.PI/28,b=(i+1)*Math.PI/28;beam(handle,'#ab824d',[Math.cos(a)*1.62,Math.sin(a)*1.85,0],[Math.cos(b)*1.62,Math.sin(b)*1.85,0],.075)}
   for(let j=0;j<7;j++){const a=j*2.4,r=j===0?0:.86,eg=G(basket,Math.cos(a)*r,1.06+(j%2)*.1,Math.sin(a)*r);E(eg,['#d86f81','#8ec6be','#d5b44e','#a58ac6'][j%4],0,0,0,.43,.60,.43);for(let i=0;i<9;i++){let ang=i*6.28/9;E(eg,'#f5e6ca',Math.cos(ang)*.42,0,Math.sin(ang)*.42,.045,.055,.045)}
    if(j===0){const crack=G(eg,0,0,.432);for(let i=0;i<4;i++)beam(crack,'#674c56',[(i%2)*.085-.04,.24-i*.1,0],[((i+1)%2)*.085-.04,.14-i*.1,0],.018);moving.push({o:crack,type:'crack',n:0});moving.push({o:eg,type:'eggWobble',n:0})}}
  }else if(k==='tower'){
   B(p,'#a0947f',0,.18,0,4.7,.25,3.8);B(p,'#b4a58c',0,.35,-.3,4.25,.14,3.3);
   for(let q of [-1,1])for(let z of [-1.4,1.0]){B(p,'#9b7956',q*1.72,1.45,z,.17,2.0,.17);beam(p,'#ad976b',[q*1.72,.50,z],[q*1.72,2.50,z],.075)}
   for(let i=0;i<7;i++)for(let j=0;j<10;j++){if(i>2&&j>=4&&j<=6)continue;if(i>4&&j<3)continue;B(p,i%2?'#ae7455':'#b98160',-1.8+j*.36+(i%2)*.12,.46+i*.18,-1.35,.34,.17,.22)}
   for(let i=0;i<5;i++)B(p,'#7e725d',-1.9+i*.95,2.48,-.4,.13,.13,2.6);for(let j=0;j<4;j++)crate(p,-2.35+j*.55,1.8);
   let crane=G(p,2.2,.1,-1.75);beam(crane,'#b98d45',[0,0,0],[0,3.6,0],.10);let jib=G(crane,0,3.55,0);beam(jib,'#dfa746',[-2.8,0,0],[.7,0,0],.10);for(let j=0;j<6;j++)beam(jib,'#bd934a',[-2.8+j*.55,0,0],[-2.55+j*.55,.36,0],.035);beam(jib,'#ad9679',[-2.0,0,0],[-2.0,-.9,0],.023);B(jib,'#808b89',-2,-1.0,0,.35,.18,.4);moving.push({o:jib,type:'crane',n:0});
  }else if(k==='halloween'){
   pedestal(1.8);const pumpkin=G(p,0,.58,0);for(let i=0;i<10;i++){let a=i*2*Math.PI/10;ell(pumpkin,i%2?'#ec8734':'#d96524',Math.cos(a)*.55,.68,Math.sin(a)*.55,.82,.9,.82,0,a,0)}beam(pumpkin,'#697c43',[0,1.48,0],[.23,1.92,-.10],.14);
   for(let q of [-1,1]){let eye=E(pumpkin,'#352822',q*.45,.91,1.10,.23,.2,.08);eye.rotation.z=q*.32;E(pumpkin,'#f6bb48',q*.45,.9,1.12,.13,.10,.055)}E(pumpkin,'#382b20',0,.44,1.20,.52,.18,.06);for(let j=0;j<5;j++)B(pumpkin,'#e69b4c',-.35+j*.175,.48,1.25,.087,.16,.06);for(let j=0;j<5;j++){let a=j*1.26;E(p,'#9c5e33',Math.cos(a)*2,.20,Math.sin(a)*1.7,.27,.25,.27)}
  }
 }

 // Bureau grows from a rented brick office into a multi-wing investigative academy.
 function bureauExterior(p,state,moving){
  let lv=Math.min(6,Math.max(1,Math.floor(Number(state.level)||1))),stone=lv<3?'#ae9b83':lv<5?'#bcbdb3':'#d0cfc5',trim=lv<3?'#d9c6a9':'#e0dbca',roofColor=lv<3?'#52616a':'#415b64';
  pavement(p,6.20,5.25,lv<3?'#a69980':'#a9aca5');
  const w=lv===1?2.75:lv===2?3.35:lv<=4?3.55:4.42,d=lv<3?2.25:2.55,x=lv===4?-.80:0,z=-.48,top=lv>=5?2.75:lv>=3?1.95:1.55;
  function block(x,z,w,d,h,co,glass=false){
   B(p,'#797d76',x,.18,z,w+.14,.22,d+.14);B(p,co,x,.28+h*.5,z,w,h,d);
   B(p,trim,x,.31+h,z,w+.17,.13,d+.17);B(p,roofColor,x,.39+h,z,w+.20,.10,d+.20);
   for(let floor=0;floor<(h>2.3?2:1);floor++){let y=.85+floor*1.14;for(let j=0;j<Math.max(2,Math.floor(w/.68));j++){let px=x-w*.40+j*(w*.8/(Math.max(2,Math.floor(w/.68))-1));if(Math.abs(px-x)<.29&&floor===0)continue;B(p,trim,px,y,z+d/2+.009,.44,.61,.09);B(p,glass?'#80a8b4':'#698b98',px,y,z+d/2+.066,.35,.50,.02);B(p,trim,px,y,z+d/2+.081,.026,.50,.022);B(p,trim,px,y,z+d/2+.082,.35,.027,.02)}
    for(let side of [-1,1])for(let j=0;j<3;j++){let pz=z-d*.34+j*d*.34;B(p,trim,x+side*(w*.5+.02),y,pz,.08,.56,.45);B(p,'#62818a',x+side*(w*.5+.065),y,pz,.02,.46,.34);B(p,trim,x+side*(w*.5+.08),y,pz,.025,.46,.03)}
    if(floor)B(p,trim,x,1.56,z+d*.50+.05,w,.08,.10)
   }
  }
  block(x,z,w,d,top,stone,lv>=5);
  if(lv<=2)roof(p,x,top+.39,z,w+.22,d+.20,roofColor);
  const front=z+d/2;B(p,trim,x,.71,front+.075,.72,1.06,.12);B(p,'#504b43',x,.71,front+.15,.54,.88,.06);B(p,'#8ba6a5',x,.88,front+.19,.37,.45,.019);B(p,'#c7af78',x+.19,.60,front+.20,.05,.05,.02);
  for(let i=0;i<3;i++)B(p,'#bab5a6',x,.12+i*.066,front+.48-i*.12,1.15,.10,.46-i*.08);
  if(lv>=2){for(let q of [-1,1]){B(p,'#827c64',x+q*.91,.42,front+.32,.42,.55,.42);E(p,'#64825a',x+q*.91,.88,front+.32,.38,.48,.38)}B(p,trim,x,1.31,front+.20,1.26,.14,.62);sign(p,'БЮРО',x,1.45,front+.5,1.19)}
  else sign(p,'СЫЩИК',x,1.40,front+.14,1.15);
  if(lv>=3){for(let q of [-1,1]){C(p,'#dad2bd',x+q*.70,.93,front+.43,.10,1.42);C(p,'#b3a78e',x+q*.70,1.64,front+.43,.17,.10)}B(p,roofColor,x,1.76,front+.34,1.77,.16,.89);sign(p,'РАССЛЕДОВАНИЯ',x,1.77,front+.82,1.70);lit(p,-2.62,1.8,1.13);lit(p,2.62,1.8,1.13)}
  if(lv===4){block(1.95,-.63,1.58,2.25,1.52,'#b4c2c0',true);sign(p,'ЛАБОРАТОРИЯ',1.95,1.45,.61,1.25);B(p,'#65797c',1.95,2.07,-.63,.93,.12,.87);for(let i=0;i<3;i++)B(p,'#a9c7c7',1.61+i*.34,2.15,-.63,.27,.11,.73)}
  if(lv>=5){for(let q of [-1,1]){B(p,trim,x+q*2.03,1.9,z, .14,3.10,2.75);B(p,'#6a9bab',x+q*1.57,2.46,z+d/2+.14,.58,.40,.05)}B(p,'#6b8c99',0,3.23,-.52,2.8,.15,1.92);for(let j=0;j<6;j++)B(p,'#c3cdd0',-1.20+j*.48,3.32,-.52,.04,.055,1.92)}
  if(lv===6){for(let q of [-1,1]){block(q*2.58,-.54,1.00,2.20,2.23,'#b4c4c6',true);B(p,'#627e8b',q*2.58,2.83,-.54,1.14,.46,1.62);for(let j=0;j<3;j++)B(p,'#b9d1d6',q*2.58,2.85,-1.02+j*.48,1.10,.14,.37)}let atrium=G(p,0,2.87,-.50);C(atrium,'#b29d76',0,.28,0,.62,.56);C(atrium,'#80a6b3',0,.68,0,.54,.35,.39);C(atrium,'#586b80',0,.92,0,.40,.14,.08);sign(p,'АКАДЕМИЯ',0,2.74,front+.10,2.15)}
  for(let side of [-1,1]){if(lv<5){for(let j=0;j<3;j++)E(p,'#7c9465',side*(2.61-j*.29),.23,-1.95,.24,.31,.29)}let o=person(p,side*1.5,1.95,false,side===1?1:3);o.scale.setScalar(.60);moving.push({o,type:'sway',n:side+1})}
 }
 function estateImprovement(p,kind,state,inner,moving){
  const k=kind==='enterprise'?'factory':kind,l=Math.min(5,Number(state.upgradeLevel)||0);
  if(!l||!['garden','market','animal','pond','factory','mine','dig','collection','travel','trophy','exchange','well','fisher','security','computer'].includes(k))return;
  // Improvements occupy a narrow frontage within the existing building footprint.
  const z=inner?2.36:2.55,steel='#5b737b',brass='#c8a260',glass='#8dbbc7',stone='#b9b1a1',dark='#374c53';
  for(let i=0;i<11;i++){B(p,i%2?stone:'#cec6b6',-2.85+i*.57,.116,z,.53,.065,.37);if(l>=4)B(p,brass,-2.85+i*.57,.154,z+.23,.53,.035,.045)}
  if(l>=2){for(const x of [-2.94,2.94]){lit(p,x,z-.36,.83);B(p,stone,x,.17,z-.36,.30,.12,.30)}}
  if(l<3)return;
  const g=G(p,-2.55,.14,z-.64),h=G(p,2.55,.14,z-.64);
  const organic=['garden','animal','pond','fisher','well'].includes(k);
  const museum=['market','trophy','collection','exchange','dig'].includes(k);
  B(g,stone,0,.06,0,.71,.12,.72);B(h,stone,0,.06,0,.71,.12,.72);
  if(organic){
   if(k==='garden'||k==='animal'){for(let q of [-1,1]){B(g,'#93765b',0,.23,q*.20,.65,.29,.12);B(h,'#9b7955',q*.26,.25,0,.09,.3,.62)}B(g,'#6c8c50',0,.3,0,.55,.09,.32);B(h,'#7eb2c3',0,.28,0,.43,.06,.47)}
   else {C(g,steel,0,.41,0,.27,.68);C(g,brass,0,.78,0,.30,.11);beam(g,steel,[0,.36,0],[.44,.36,0],.07);C(h,glass,0,.26,0,.28,.36);C(h,steel,0,.47,0,.30,.09)}
  }else if(museum){
   for(const a of [g,h]){B(a,'#9c7951',0,.36,0,.58,.55,.48);B(a,'#ecd0a0',0,.66,0,.64,.07,.55);for(let y of [.23,.43])B(a,'#c9ac76',0,y,.251,.53,.035,.025)}
   if(k==='dig'){for(let i=0;i<3;i++)E(g,'#c4a17a',-.18+i*.18,.73,0,.09,.07,.09)}
   else {C(g,brass,0,.75,0,.14,.12);E(g,brass,0,.85,0,.16,.13,.16)}
  }else{
   for(const a of [g,h]){B(a,steel,0,.4,0,.52,.67,.48);B(a,dark,0,.4,.25,.44,.53,.04);for(let j=0;j<4;j++)B(a,j%2?glass:brass,0,.23+j*.12,.28,.35,.035,.025);B(a,brass,0,.76,0,.58,.07,.53)}
  }
  if(l<4)return;
  // Covered service bays, glazed museum cabinets, or orchard pergolas.
  const top=museum?glass:organic?'#789762':steel;
  for(const a of [g,h]){for(const x of [-.32,.32])for(const q of [-.30,.30])B(a,brass,x,.66,q,.045,1.08,.045);
   if(museum){for(const y of [.77,1.16])B(a,steel,0,y,.31,.70,.04,.05);for(const x of [-.32,.32])B(a,glass,x,.96,0,.025,.40,.54)}
   else if(organic){for(let j=0;j<5;j++)B(a,top,-.30+j*.15,1.25,0,.085,.075,.73)}
   else {B(a,top,0,1.25,0,.72,.10,.72);B(a,brass,0,1.31,0,.74,.035,.74)}
  }
  if(l<5)return;
  // Working equipment physically attached to the upgraded bays.
  if(k==='well'||k==='mine'||k==='fisher'||k==='factory'){
   const axle=G(h,0,.89,.38);C(axle,steel,0,0,0,.09,.19).rotation.x=Math.PI/2;
   for(let j=0;j<8;j++){const a=j*Math.PI/4;beam(axle,brass,[0,0,0],[Math.cos(a)*.28,Math.sin(a)*.28,0],.032);const b=B(axle,steel,Math.cos(a)*.29,Math.sin(a)*.29,0,.12,.075,.10);b.rotation.z=a}
   moving.push({o:axle,type:'spinZ',n:1});
  }else if(k==='garden'||k==='animal'||k==='pond'){
   C(h,steel,0,1.38,0,.045,.27);const rotor=G(h,0,1.53,0);B(rotor,brass,0,0,0,.54,.055,.07);for(const x of [-.26,.26])E(rotor,glass,x,.01,.04,.055,.035,.075);moving.push({o:rotor,type:'rotor',n:2});
   for(let j=0;j<5;j++){const a=j*Math.PI*2/5,o=E(h,glass,Math.sin(a)*.23,.99,Math.cos(a)*.23,.035,.09,.035);moving.push({o,type:'twinkle',n:j,scale:.045})}
  }else if(['travel','security','computer','dig'].includes(k)){
   C(h,steel,0,1.47,0,.055,.33);const radar=G(h,0,1.65,0);B(radar,steel,0,0,0,.62,.22,.07);for(let j=0;j<4;j++)B(radar,glass,-.24+j*.16,0,.045,.12,.14,.025);B(radar,brass,0,.14,0,.68,.045,.075);moving.push({o:radar,type:'spin',n:0});
  }else{
   C(h,brass,0,1.32,0,.27,.06);const display=G(h,0,1.41,0);C(display,brass,0,.07,0,.14,.18,.09);E(display,glass,0,.22,0,.18,.17,.12);for(const x of [-.16,.16])beam(display,brass,[x,.07,0],[x,.25,0],.025);moving.push({o:display,type:'spin',n:3});
  }
 }
 function build(kind,state,inner){const scene=new T.Scene();scene.add(new T.HemisphereLight('#fff4dd','#697a64',2.4));let sun=new T.DirectionalLight('#fff0d6',3.0);sun.position.set(-5,9,7);scene.add(sun);let fill=new T.DirectionalLight('#c3e1ff',1.0);fill.position.set(6,4,-7);scene.add(fill);let p=G(scene),moving=[],l=Number(state.level)||0;
 if(kind==='tree'){tree(p,0,0,state)}else if(kind==='product'){product(p,state.name||'',state.group)}else if(kind==='pet'){animal(p,0,0,state)}else if(kind==='trophyItem'||kind==='archItem'){B(p,'#775638',0,.025,0,1.08,.055,.94);B(p,'#c7a773',0,.065,0,1.01,.028,.89);buildCollectible(p,state,collectibleApi)}else{
 base(p,6.5,5.8,!!state.winter);if(kind.startsWith('festival-'))seasonalModel(p,kind,state,inner,moving);
 if(kind==='expansion'||kind==='return')directionSign(p,kind,state,moving);
 if(kind==='fisher')fishingDistrict(p,state,inner,moving);
 if(kind==='security')securityDistrict(p,state,inner,moving);
 if(kind==='computer')computerDistrict(p,state,inner,moving);
 if(kind==='detective')bureauExterior(p,state,moving);
 if(kind==='garden'){fence(p,0,0,6.35,5.55);let ts=state.trees||[];for(let j=0;j<12;j++){let x=(j%4-1.5)*1.45,z=(Math.floor(j/4)-1)*1.48;let v=ts[j]||{stage:0};let g=tree(p,x,z,v);if(v.stage>=2&&v.stage!==6)moving.push({o:g,type:'sway',n:j})}
  // All amenities live outside the planting rectangles, in narrow perimeter strips.
  if(l>=1){for(let j=0;j<12;j++){let x=-2.77+j*.50;B(p,'#c7ae83',x,.105,2.48,.46,.045,.36)}for(let q of [-1,1])lit(p,q*2.86,2.49,.62)}
  if(l>=2){for(let q of [-1,1]){B(p,'#91b6b0',q*3.03,.095,0,.15,.035,4.35);for(let j=0;j<9;j++)B(p,'#b4a488',q*3.03,.14,-2+j*.5,.16,.04,.055)}for(let j=0;j<6;j++){let x=-2.75+j*1.10;C(p,'#c89462',x,.20,-2.53,.145,.20,.12);for(let k=0;k<4;k++)leaf(p,'#7fa05d',x+Math.cos(k*1.57)*.075,.33,-2.53+Math.sin(k*1.57)*.075,.09,.04,.05)}}
  if(l>=3){for(let q of [-1,1]){B(p,'#b69a70',q*2.88,.45,-2.54,.07,.73,.07);B(p,'#b69a70',q*2.88,.79,-2.54,.30,.055,.12);for(let j=0;j<4;j++)leaf(p,'#6d9753',q*2.88,.40+j*.12,-2.53,.17,.045,.08,0,j*.9,.4)}for(let j=0;j<7;j++)B(p,'#b39a70',-2.8+j*.92,.84,-2.55,.88,.045,.055)}
  for(let j=0;j<2;j++){let o=G(p,-1+j*2,.43,2.35);for(let q of [-1,1])ell(o,j?'#dca95e':'#d99b83',q*.065,0,0,.075,.025,.060,0,0,q*.18);beam(o,'#62513b',[0,0,-.045],[0,0,.05],.016);moving.push({o,type:'flutter',n:j,x:-1+j*2,z:2.35})}
 }
 if(kind==='pond'||kind==='animal'&&state.aquatic){pavement(p,6.0,5.1);let water='#689fa8';for(let j=0;j<2;j++){let x=-1.42+j*2.84;B(p,'#87928c',x,.20,0,2.64,.26,4.54);B(p,water,x,.36,0,2.40,.035,4.30);for(let q of [-1,1]){B(p,'#c3c4b1',x+q*1.25,.42,0,.13,.14,4.53);B(p,'#c3c4b1',x,.42,q*2.19,2.61,.14,.12)}for(let k=0;k<8;k++){let o=B(p,'#a4ced0',x+(k%2-.5)*.8,.385,-1.7+k*.46,.46,.014,.025);moving.push({o,type:'ripple',n:k+j*.4,x:x+(k%2-.5)*.8})}for(let k=0;k<5;k++){leaf(p,'#708b57',x-1.0,.41,-1.8+k*.7,.14,.018,.10);beam(p,'#81975d',[x-1.0,.39,-1.8+k*.7],[x-1.0,.67,-1.8+k*.7],.025)}}let list=state.animals?.length?state.animals:[{name:'Карп кои',group:'Карповые'},{name:'Форель',group:'Лососёвые'}];for(let j=0;j<Math.min(12,list.length);j++){let x=(j%2?1.42:-1.42)+(j%4<2?-.37:.37),z=-1.5+Math.floor(j/2)*.57;let o=animal(p,x,z,list[j]);o.scale.setScalar(.60);o.position.y=.12;moving.push({o,type:'swim',n:j,x,z})}machine(p,0,-2.3,.55,'#789b9a');for(let q of [-1,1])beam(p,'#9baba2',[0,.48,-2.25],[q*1.4,.48,-2.25],.045)}
 if(kind==='animal'&&!state.aquatic){let list=state.animals||[],apiary=state.group==='Пчёлы'||(!state.group&&list.length&&list.every(v=>v.group==='Пчёлы'));fence(p,0,.35,6.15,4.75);
  if(apiary){for(let j=0;j<6;j++){let x=(j%3-1)*1.55,z=-1.60+Math.floor(j/3)*1.25,c=['#d1ac69','#a8b7a4','#c19563','#b6c1ac','#d4bf91','#88a5a1'][j];B(p,'#8e7451',x,.13,z,.59,.16,.52);for(let k=0;k<3;k++){B(p,c,x,.27+k*.18,z,.54,.17,.46);B(p,'#896849',x,.19+k*.18,z+.237,.25,.038,.024)}B(p,'#b7b6a2',x,.85,z,.67,.13,.58);B(p,'#594c38',x,.20,z+.30,.25,.047,.12)}for(let k=0;k<8;k++){let x=-2.6+k*.73;E(p,'#d7ad52',x,.17,2.0,.07,.08,.07);beam(p,'#739354',[x,.08,2],[x,.22,2],.019)}}
  else{let w=state.barn||state.buildings?.length?2.45:1.75;hut(p,-1.70,-1.72,w,1.35,l>=2?'#dbc9ad':'#bc976c',l>=3?'#4c7471':'#9b5441');if(l>=1){barrel(p,2.5,-1.95);crate(p,1.75,-1.95)}if(l>=2){B(p,'#a37e50',1.1,.20,-1.45,1.6,.24,.48);B(p,'#657c45',1.1,.34,-1.45,1.4,.15,.38)}if(l>=3){hut(p,2.0,-1.7,1.6,1.25,'#d4c6a9','#577873');for(let j=0;j<5;j++)B(p,'#d3ba88',-.9+j*.46,.10,-.6,.4,.06,.5)}}
  for(let j=0;j<Math.min(12,list.length);j++){let x=(j%4-1.5)*1.27,z=.03+Math.floor(j/4)*.88;let g=animal(p,x,z,list[j]);g.scale.setScalar(apiary?.48:.76);if(apiary){g.position.y=.45;moving.push({o:g,type:'flutter',n:j,x,z})}else moving.push({o:g,type:'graze',n:j,x,z})}if(!list.length&&!apiary){let keeper=person(p,0,1.7,false,1);keeper.scale.setScalar(.65);moving.push({o:keeper,type:'walk',n:1})}
 }
 if(kind==='factory'||kind==='enterprise'){factoryScene(p,state,kind==='enterprise'||inner,moving)}
 if(kind==='mine'){pavement(p,5.9,4.9,'#a9a18a');for(let j=0;j<10;j++){let x=(j%5-2)*1.10,z=-1.65+Math.floor(j/5)*.75;hill(p,x,z,.64+(j%3)*.17,['#7c7d72','#909184','#a9a696'][j%3])}let entrance=G(p,0,0,-.45);B(entrance,'#554b40',0,.75,-.10,1.43,1.35,.20);for(let q of [-1,1])B(entrance,'#96764e',q*.80,.77,.13,.15,1.40,.22);B(entrance,'#b08e60',0,1.48,.13,1.76,.18,.27);B(entrance,'#302f2b',0,.70,.14,1.31,1.12,.025);for(let j=0;j<11;j++)B(p,'#91734f',0,.14,-.2+j*.24,1.17,.085,.12);for(let q of [-1,1])B(p,'#727b75',q*.36,.22,1.0,.068,.07,2.57);let cart=G(p,0,0,1.12);B(cart,'#797b70',0,.48,0,.83,.50,.70);for(let j=0;j<5;j++)hill(cart,-.29+j*.15,0,.13,'#a69882');for(let q of [-1,1])for(let f of [-1,1]){let w=C(cart,'#454a46',q*.34,.18,f*.25,.13,.10);w.rotation.z=Math.PI/2}if(!inner){let o=person(p,1.15,1.25,false,3);o.scale.setScalar(.72);moving.push({o,type:'miner',n:0})}else{lit(p,-2.0,.6);lit(p,2.1,1.3);crate(p,-1.8,1.5);sign(p,'ШАХТА',0,1.79,-.28,1.45)}}
 if(kind==='trophy'){pavement(p);if(!inner){let b=hut(p,0,-.4,4.25,2.8,'#cfc4a9','#53766f');B(p,'#8a806b',0,1.91,-.4,2.3,.22,1.5);let cup=trophyCup(p,0,2.02,-.40,.88);moving.push({o:cup,type:'spin',n:0});for(let q of [-1,1]){C(p,'#dfd1af',q*1.5,.80,1.06,.12,1.48);B(p,'#bdb39b',q*1.5,1.53,1.06,.35,.10,.35)}sign(p,'ТРОФЕЙНАЯ',0,1.65,1.08,1.9)}else{B(p,'#cabda2',0,1.65,-2.16,6.1,3.0,.13);B(p,'#826647',0,.30,-2.05,6.05,.27,.12);B(p,'#ad9977',0,3.11,-2.05,6.15,.12,.18);
 for(let j=0;j<13;j++)B(p,j%2?'#b9a284':'#c7b393',-2.85+j*.475,.176,0,.464,.033,5.04);
 for(let side=0;side<2;side++){let x=side?2.16:-2.16;B(p,'#554431',x,1.67,-1.78,1.57,2.95,.16);for(let q of [-1,1]){B(p,'#8a6c45',x+q*.77,1.67,-1.43,.13,2.99,.70);B(p,'#bc9c60',x+q*.78,1.68,-1.06,.045,2.98,.045)}for(let j=0;j<5;j++){let y=.27+j*.59;B(p,'#98784f',x,y,-1.42,1.56,.095,.73);B(p,'#d7ba78',x,y+.01,-1.04,1.57,.055,.035);let item=state.trophies?.[side*5+j];if(item){let holder=G(p,x,y+.05,-1.38);holder.scale.setScalar(.51);buildCollectible(holder,item,collectibleApi)}}B(p,'#aa8c58',x,3.24,-1.42,1.76,.14,.82)}
 B(p,'#755b40',0,.25,-.05,1.54,.18,1.34);C(p,'#b1a38b',0,.48,-.05,.67,.34);C(p,'#e1cc9a',0,.69,-.05,.72,.10);trophyCup(p,0,.73,-.05,1.40);B(p,'#9b7952',0,2.81,-2.04,1.65,.32,.045);sign(p,'ТРОФЕЙНАЯ',0,2.81,-2.00,1.42);for(let q of [-1,1]){B(p,'#bc9c60',q*.96,2.38,-2.02,.08,.54,.09);E(p,'#fff0c4',q*.96,2.66,-1.90,.13,.16,.12)}
 }}
 if(kind==='collection'){pavement(p);if(!inner){hut(p,0,-.45,4.7,2.9,'#d2c7ac','#586c84');B(p,'#b7ad94',0,.23,1.39,4.65,.20,.48);for(let q of [-1,1])for(let x of [.59,1.76]){C(p,'#e1d4b8',q*x,.80,1.11,.12,1.40);C(p,'#b6aa90',q*x,1.52,1.11,.18,.12)}sign(p,'БИБЛИОТЕКА',0,1.77,1.13,2.25)}else{B(p,'#a98a6e',0,.16,0,6.0,.08,5.1);for(let j=0;j<17;j++)B(p,'#94795c',-2.94+j*.36,.22,0,.014,.014,5.0);B(p,'#c5b39a',0,1.30,-2.35,6.0,2.35,.15);let coords=[[-2.08,-1.38],[-2.08,.42],[2.08,-1.55],[2.08,-.08],[2.08,1.39]];let labels=['Палеонтология','Античность','Средневековье','Военная история','Древний Египет'];for(let j=0;j<5;j++){let [x,z]=coords[j],s=bookshelf(p,x,z,j);s.scale.setScalar(1.05);if(x<0)s.rotation.y=.35;else if(x>0)s.rotation.y=-.35;s.userData.shelf=j;sign(s,labels[j].toUpperCase(),0,1.94,.26,1.0)}B(p,'#916c47',0,.53,1.26,1.35,.80,.72);B(p,'#c4a16d',0,.94,1.26,1.47,.10,.80);B(p,'#e3d6af',0,1.02,1.26,.55,.055,.42);B(p,'#c7b28d',0,1.06,1.26,.025,.035,.40);lit(p,-2.65,1.65);lit(p,2.65,1.65)}}
 if(kind==='dig'){B(p,'#bda47d',0,.10,0,6.2,.10,5.45);B(p,'#927556',-1.42,.15,-.45,2.70,.05,2.85);for(let q of [-1,1])for(let j=0;j<6;j++)B(p,'#aa8b64',-1.42+q*1.25,.21,-1.7+j*.49,.10,.19,.42);for(let j=0;j<9;j++)hill(p,-2.45+(j%3)*.38,-1.35+Math.floor(j/3)*.54,.17,'#b99568');for(let j=0;j<4;j++)B(p,'#c8ad84',-.60,.24,-1.32+j*.57,.34,.18,.37);let skeleton=G(p,-1.25,.20,.15);for(let j=0;j<7;j++){E(skeleton,'#ded2ab',-.45+j*.13,.04,0,.10,.035,.045);for(let q of [-1,1])beam(skeleton,'#d1c5a1',[-.45+j*.13,.04,0],[-.50+j*.13,.075,q*.22],.027)}E(skeleton,'#dfd1ab',.55,.08,0,.18,.13,.14);let tent=G(p,1.75,0,-1.25);for(let q of [-1,1]){let b=B(tent,'#c8b897',q*.50,.83,0,1.1,.07,1.5);b.rotation.z=q*-.58;B(tent,'#806d50',q*.94,.39,0,.055,.70,.055)}crate(p,1.9,.15);B(p,'#aba08b',0,.12,2.03,5.85,.055,.84);let o=bus(p,.9,2.05);moving.push({o,type:'bus',n:0,inner,active:state.active,start:state.start,end:state.end});if(!inner){let w=person(p,-.6,.8,false,3);w.scale.setScalar(.60);moving.push({o:w,type:'sway',n:1})}}
 if(kind==='travel'){pavement(p);if(!inner){B(p,'#69716d',0,.19,.82,6.3,.10,1.76);for(let j=0;j<7;j++)B(p,'#e1dcc5',-2.7+j*.90,.253,.82,.47,.02,.08);hut(p,-1.90,-1.4,2.0,1.3,'#c4c6ba','#638184');B(p,'#839c9a',1.90,.92,-1.4,.55,1.58,.55);B(p,'#adc6c3',1.90,1.73,-1.4,.75,.22,.75);let a=aircraft(p,0,.82,1.05);moving.push({o:a,type:'airplane',n:0});sign(p,'АЭРОДРОМ',-1.90,1.67,-.63,1.6)}else{C(p,'#9caaa2',0,.25,0,2.18,.23);C(p,'#c1c6b8',0,.38,0,2.05,.10);let a=aircraft(p,0,0,1.42);a.position.y=.42;for(let j=0;j<10;j++){let b=j*.628;C(p,'#d3b86f',Math.cos(b)*2.12,.42,Math.sin(b)*2.12,.045,.05)}}}
 if(kind==='winter'||kind==='love')themed(p,kind,state,inner,moving)
 if(kind==='market'){for(let j=0;j<(l>=2?3:2);j++){let x=(j-((l>=2?3:2)-1)/2)*1.92,z=-.7;B(p,'#9b7955',x,.45,z,1.60,.7,1.3);B(p,'#d1af7b',x,.85,z,1.75,.13,1.45);for(let q of [-1,1])for(let f of [-1,1])B(p,'#76583c',x+q*.72,1.55,z+f*.55,.085,1.5,.085);for(let k=0;k<8;k++){let m=B(p,k%2?'#ede0b9':l>=3?'#3b786f':'#a95045',x-.79+k*.225,2.22,z,.23,.08,1.65);m.rotation.x=-.14}for(let k=0;k<3;k++){let g=G(p,x+(k-1)*.48,.81,z+.06);g.scale.setScalar(.75);product(g,['Яблоки','Молоко','Морковь','Сыр','Рыба','Яйцо'][(j*3+k)%6],k===0?'Сад':'Поле')}person(p,x,-1.7,true,j%3)}if(l>=1){crate(p,-2.58,1.85);barrel(p,2.5,1.85)}if(l>=3){B(p,'#cfbda3',0,.10,1.65,4.6,.05,1.28);for(let j=0;j<12;j++)B(p,'#b0a994',-2.1+j*.38,.135,1.65,.025,.012,1.28)}let g=person(p,0,1.6);moving.push({o:g,type:'walk',n:0});sign(p,'РЫНОК',0,2.59,.18,1.5)}
 if(kind==='exchange'){if(!inner){hut(p,0,-.7,3.8,2.9,'#d9c2a2','#527b70');B(p,'#c4b090',0,.13,1.5,3.4,.14,1.0);sign(p,'ОБМЕННАЯ',0,1.66,.82,2.0);let g=person(p,0,1.65,true);moving.push({o:g,type:'sway',n:1})}else{B(p,'#ad8c68',0,.11,0,5.9,.13,4.8);for(let j=0;j<15;j++)B(p,'#856d54',-2.8+j*.4,.185,0,.022,.015,4.75);B(p,'#c7b9a2',0,1.25,-2.25,5.9,2.2,.15);B(p,'#705a42',0,2.38,-2.25,5.95,.11,.19);let g=person(p,0,-.28,true,1);g.scale.setScalar(1.38);g.position.y=.08;g.userData.legs.rotation.x=-.9;B(p,'#997955',0,.48,-.64,.70,.12,.58);B(p,'#957449',0,.87,-.93,.67,.58,.10);B(p,'#78583e',0,.66,.55,2.85,1.03,1.05);B(p,'#c69965',0,1.23,.55,3.0,.15,1.16);for(let j=0;j<5;j++){for(let k=0;k<=j;k++)C(p,'#d7aa41',-.94+j*.14,1.33+k*.045,.60,.075,.035)}B(p,'#ede2c6',.72,1.33,.63,.40,.03,.35);sign(p,'ОБМЕННАЯ',0,1.94,-2.14,2.6)}}
 if(kind==='well'){let rad=.93+Math.min(.40,l*.0040),n=20,stone=['#99998c','#ac9b85','#8d9c96','#baa88d','#a9aaa2'][Math.floor(Math.max(0,l-1)/20)%5];for(let row=0;row<3+Math.floor(l/35);row++)for(let j=0;j<n;j++){let a=(j+row*.5)*Math.PI*2/n;let b=B(p,j%3===0?'#bfb4a0':stone,Math.cos(a)*rad,.23+row*.23,Math.sin(a)*rad,.33,.21,.23);b.rotation.y=-a+Math.PI/2}C(p,'#3b5155',0,.17,0,rad-.16,.045);for(let q of [-1,1])B(p,'#8b6441',q*1.22,1.42,0,.15,2.35,.17);let top=2.53+Math.min(.2,l*.002);roof(p,0,top,0,3.0,2.65,l<34?'#a16a49':l<67?'#638476':'#617e91');let crank=G(p,0,1.67,0);beam(crank,'#5e4937',[-1.35,0,0],[1.35,0,0],.075);beam(crank,'#b78d58',[1.35,0,0],[1.35,-.28,0],.055);beam(crank,'#8a6c45',[1.35,-.28,0],[1.6,-.28,0],.07);let bucket=G(p,0,.80,0);C(bucket,'#97683b',0,.10,0,.19,.25,.24);C(bucket,'#555b53',0,.18,0,.23,.06);beam(p,'#ab9266',[0,.94,0],[0,1.68,0],.018);if(!inner)moving.push({o:crank,type:'crank',n:0});for(let j=0;j<Math.floor(l/10);j++){let a=j*.63;E(p,['#dca95e','#d3c9aa','#9fb585'][j%3],Math.cos(a)*1.53,.17,Math.sin(a)*1.53,.11,.08,.11)}barrel(p,1.96,1.40);if(l>=50)fence(p,0,0,4.8,4.7)}
 }
 estateImprovement(p,kind,state,inner,moving);
 if(!['tree','product','pet','trophyItem','archItem'].includes(kind))batchStatic(scene,moving);return {scene,moving}
 }
 function gait(o,s){for(const {hip,knee,q} of o.userData.legJoints||[]){const phase=Math.sin(s*5.7+q*Math.PI/2);hip.rotation.x=phase*.46;knee.rotation.x=Math.max(0,phase)*.55}for(const {a,q} of o.userData.armJoints||[])a.rotation.x=-Math.sin(s*5.7+q*Math.PI/2)*.34;}
 function animate(entry,t){for(let m of entry.moving){let s=t*.001+m.n*.73;
 if(m.type==='wave')m.o.rotation.z=Math.sin(s*3)*.37;if(m.type==='pulseBlue')m.o.material.emissiveIntensity=.2+1.9*Math.pow((Math.sin(s*3)+1)/2,3);if(m.type==='crack')m.o.visible=Math.sin(s*1.7)>.3;if(m.type==='eggWobble')m.o.rotation.z=Math.sin(s*5)*Math.max(0,Math.sin(s*1.7))*.12;if(m.type==='crane')m.o.rotation.y=Math.sin(s*.7)*.5;if(m.type==='flame')m.o.scale.y=.7+Math.sin(s*7)*.33;
 if(m.type==='sway')m.o.rotation.z=Math.sin(s*1.3)*.035;
 if(m.type==='flag')m.o.rotation.y=Math.sin(s*2.2)*.23;
 if(m.type==='bob'){m.o.position.set(m.x+Math.sin(s*.64)*.08,m.y+Math.sin(s*1.7)*.035,m.z+Math.cos(s*.50)*.07);m.o.rotation.z=Math.sin(s*1.4)*.045;m.o.rotation.x=Math.cos(s*1.2)*.035}
 if(m.type==='rod')m.o.rotation.x=Math.sin(s*.85)*.055;
 if(m.type==='patrol'){m.o.position.x=m.x+Math.sin(s*.45)*1.65;m.o.position.z=m.z;m.o.rotation.y=Math.cos(s*.45)>0?Math.PI/2:-Math.PI/2;gait(m.o,s)}
 if(m.type==='scan')m.o.rotation.y=Math.sin(s*.5)*.8;
 if(m.type==='rotor')m.o.rotation.y=s*5;
 if(m.type==='walk'){m.o.position.x=Math.sin(s*.64)*1.65;m.o.rotation.y=Math.cos(s*.64)>0?Math.PI/2:-Math.PI/2;gait(m.o,s)}
 if(m.type==='graze'){m.o.position.x=m.x+Math.sin(s*.8)*.16;m.o.position.z=m.z+Math.cos(s*.6)*.11;m.o.rotation.y=Math.sin(s*.35)*.45}
 if(m.type==='swim'){m.o.position.x=m.x+Math.sin(s*.75)*.31;m.o.position.z=m.z+Math.sin(s*.58)*.28;m.o.rotation.y=Math.cos(s*.75)>0?0:Math.PI;if(m.o.userData.tail)m.o.userData.tail.rotation.y=Math.sin(s*7)*.30}
 if(m.type==='flutter'){m.o.position.x=m.x+Math.sin(s*.96)*.16;m.o.position.z=m.z+Math.cos(s*.86)*.15;m.o.position.y=.45+Math.sin(s*2.1)*.09;m.o.rotation.y=s*.8}
 if(m.type==='ripple'){m.o.position.x=m.x+Math.sin(s*.91)*.13;m.o.scale.x=.45+Math.abs(Math.sin(s))*.65}
 if(m.type==='crank')m.o.rotation.x=s;if(m.type==='spin')m.o.rotation.y=s*.60;if(m.type==='spinZ')m.o.rotation.z=s*.80;
 if(m.type==='smoke'){let progress=((s*.31)%1+1)%1;m.o.position.set(m.x+progress*.18,m.y+progress*.74,m.z+Math.sin(s)*.07);m.o.scale.setScalar(.07+progress*.10)}
 if(m.type==='miner'){m.o.position.z=.30+(Math.sin(s*.52)*.5+.5)*1.65;m.o.position.x=1.12-((Math.sin(s*.52)*.5+.5)*.35);m.o.rotation.y=Math.cos(s*.52)>0?0:Math.PI;gait(m.o,s)}
 if(m.type==='airplane'){m.o.position.x=Math.sin(s*.38)*1.65;m.o.rotation.y=Math.cos(s*.38)>0?0:Math.PI;m.o.position.y=.20+Math.max(0,Math.sin(s*.38)-.7)*.75}
 if(m.type==='bus'){if(m.inner){const now=Date.now();if(m.active){const elapsed=now-(m.start||now-4000),left=(m.end||now)-now;m.o.position.x=elapsed<2800?.9+elapsed/900:left<2800?-3+Math.max(0,2800-left)/720:4.7;m.o.visible=elapsed<2800||left<2800}else{m.o.position.x=.9;m.o.visible=true}}else{m.o.position.x=Math.sin(s*.38)*1.6;m.o.rotation.y=Math.cos(s*.38)>0?0:Math.PI}}
 if(m.type==='twinkle')m.o.scale.setScalar((m.scale||.075)*(.8+Math.sin(s*2.7)*.15));if(m.type==='wings')m.o.rotation.y=Math.sin(s*1.7)*.12;
 }}
 function disposeScene(entry){entry.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh&&o.userData.collectibleOwned){o.geometry.dispose();o.material.dispose();return}if(o.isMesh&&o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}})}
 function render(kind,yaw,state={},now=0,inner=false,pitch=Math.asin(16/31),mapPixels=512){let key=kind+'|'+inner+'|'+JSON.stringify(state);let e=scenes.get(key);if(!e){e=build(kind,state,inner);scenes.set(key,e);if(scenes.size>32){let k=scenes.keys().next().value;disposeScene(scenes.get(k));scenes.delete(k);frames.delete(k)}}let collectible=kind==='trophyItem'||kind==='archItem',card=collectible||['tree','pet','product'].includes(kind),step=inner?65:mapPixels>1280?100:55,offset=inner?0:hash(kind)%step,time=!now||!e.moving.length||inner&&(Number(state.upgradeLevel)||0)<5&&['well','exchange','winter','love','travel','trophy','collection','enterprise','mine'].includes(kind)?0:Math.floor((now+offset)/step);let resolution=collectible?420:card?360:inner?Math.max(800,Math.min(1600,Math.round(mapPixels)||800)):Math.max(384,Math.min(2048,Math.round(mapPixels)||512)),outputSize=card?520:resolution;let poseSig=yaw.toFixed(3)+'|'+pitch.toFixed(3)+'|'+resolution,sig=poseSig+'|'+time;let f=frames.get(key);if(f?.sig===sig||(!inner&&!card&&f?.poseSig===poseSig&&performance.now()>mapDeadline&&Math.abs(now-(f.renderedAt??0))<220)){if(!inner&&!card)f.mapTick=mapTick;return f.canvas}animate(e,time*step-offset);let half=card?(kind==='tree'?1.8:kind==='pet'?1.30:collectible?.77:.78):inner?(kind==='trophy'?3.88:4.7):5.4;let camera=new T.OrthographicCamera(-half,half,half,-half,.1,60);let a=inner&&!card&&['market','exchange','animal','pond','factory','enterprise','collection','mine','computer','security','fisher','trophy','love'].includes(kind)?0:yaw+Math.PI/4,b=card?.40:inner?(kind==='trophy'?.27:kind==='love'?.22:.64):pitch,target=card?(kind==='tree'?.62:kind==='pet'?.65:collectible?.50:.42):inner?(kind==='trophy'?1.43:.85):0;camera.position.set(Math.sin(a)*Math.cos(b)*15,target+Math.sin(b)*15,Math.cos(a)*Math.cos(b)*15);camera.lookAt(0,target,0);camera.updateMatrixWorld(true);if(renderer.domElement.width!==resolution)renderer.setSize(resolution,resolution,false);renderer.render(e.scene,camera);let canvas=f?.canvas||document.createElement('canvas');if(canvas.width!==outputSize||canvas.height!==outputSize){canvas.width=canvas.height=outputSize}let g=canvas.getContext('2d');g.clearRect(0,0,outputSize,outputSize);g.drawImage(renderer.domElement,0,0,outputSize,outputSize);canvas.shelves=[];if(kind==='collection'&&inner){e.scene.traverse(o=>{if(Number.isInteger(o.userData.shelf)){let pos=o.localToWorld(new T.Vector3(0,.92,0)).project(camera);canvas.shelves.push({id:o.userData.shelf,x:(pos.x*.5+.5)*520,y:(.5-pos.y*.5)*520})}})}frames.set(key,{sig,poseSig,canvas,renderedAt:now,mapTick:!inner&&!card?mapTick:null});return canvas}
 function card(type,state){let kind=type==='animal'?'pet':type,key=kind+JSON.stringify(state);if(cards.has(key))return cards.get(key);let c=render(kind,0,state,0,true),url=c.toDataURL('image/webp',.86);cards.set(key,url);if(cards.size>380)cards.delete(cards.keys().next().value);return url}
 return {render,card,pruneMapFrames,beginMapFrame,dispose(){for(let e of scenes.values())disposeScene(e);for(let m of materials.values())m.dispose();for(let g of geos.values())g.dispose();renderer.dispose();scenes.clear();frames.clear();cards.clear()}}
}
