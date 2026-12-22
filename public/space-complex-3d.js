import * as T from './tf2/three.module.js';
import {COLS,ROWS,WMAP,RES,resourceAt,ROCKET,STEP} from './space-engine.js?v=20261222-space-v1';
const mats=new Map(),geos=new Map(),PI=Math.PI;
function m(c,rough=.65,metal=.12,emit=0){let k=[c,rough,metal,emit].join();if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:emit?c:0,emissiveIntensity:emit}));return mats.get(k)}
function geo(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
function mesh(g,geometry,mat,x=0,y=0,z=0){let o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,h,d,c,metal=.13){let o=mesh(g,geo('box',()=>new T.BoxGeometry(1,1,1)),m(c,.58,metal),x,y,z);o.scale.set(w,h,d);return o}
function cyl(g,x,y,z,rt,rb,h,c,metal=.38,n=20){return mesh(g,geo(['c',rt,rb,h,n].join(),()=>new T.CylinderGeometry(rt,rb,h,n)),m(c,.38,metal),x,y,z)}
function ball(g,x,y,z,rx,ry,rz,c,emit=0){let o=mesh(g,geo('ball',()=>new T.SphereGeometry(1,22,14)),m(c,.42,.18,emit),x,y,z);o.scale.set(rx,ry,rz);return o}
function tube(g,a,b,r,c){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=cyl(g,...A.clone().add(B).multiplyScalar(.5).toArray(),r,r,v.length(),c);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
const steel='#b6c3c4',dark='#334755',white='#e1ddd1',gold='#c39a59',blue='#6daec4';
function machineModel(t,anim){
 const g=new T.Group(),id=t.id,base=()=>box(g,0,.10,0,.83,.18,.83,dark),strip=(x,y,z,w=.55)=>box(g,x,y,z,w,.045,.045,gold);
 if(id==='belt'){
  box(g,0,.07,0,.66,.12,.98,dark);box(g,0,.146,0,.53,.055,.91,'#546873');for(let i=0;i<7;i++){let b=box(g,0,.181,-.42+i*.14,.55,.027,.035,'#91a6aa');anim.push({o:b,belt:true,z:b.position.z})}
  for(let d of [-1,1])box(g,d*.32,.20,0,.045,.09,.96,steel);let arrow=box(g,0,.20,.01,.065,.028,.31,gold);for(let d of [-1,1]){let q=box(g,d*.073,.20,-.12,.06,.025,.18,gold);q.rotation.y=d*.7}
 }else if(id==='solar'){base();cyl(g,0,.30,0,.10,.13,.35,steel);let p=new T.Group();p.position.set(0,.49,0);p.rotation.x=-.50;g.add(p);box(p,0,0,0,.81,.07,.63,steel);for(let i=0;i<4;i++)for(let j=0;j<3;j++){box(p,-.29+i*.193,.046,-.205+j*.203,.177,.024,.185,'#29526e',.5);box(p,-.29+i*.193,.061,-.205+j*.203,.008,.006,.178,'#85b9d1')}
 }else if(id==='drill'){base();box(g,0,.28,0,.63,.18,.53,gold);for(let d of [-1,1]){box(g,d*.28,.43,0,.075,.65,.07,steel);tube(g,[d*.28,.67,-.28],[d*.28,.22,.28],.036,steel)}box(g,0,.75,0,.65,.09,.59,dark);let q=new T.Group();q.position.y=.40;g.add(q);cyl(q,0,.03,0,.12,.08,.56,steel);for(let i=0;i<6;i++)cyl(q,0,-.17+i*.075,0,.15,.13,.038,gold);anim.push({o:q,spin:true});box(g,0,.27,-.32,.30,.15,.22,blue)
 }else if(id==='warehouse'){base();box(g,0,.36,0,.78,.45,.72,white);box(g,0,.64,0,.83,.11,.80,dark);box(g,0,.33,-.377,.43,.38,.04,'#69838d');for(let i=0;i<5;i++)box(g,0,.20+i*.065,-.405,.40,.02,.025,steel);for(let d of [-1,1])strip(d*.27,.49,-.40,.12)
 }else if(id==='loader'){base();box(g,0,.28,0,.52,.27,.68,gold);box(g,0,.43,.13,.43,.14,.29,steel);for(let d of [-1,1]){tube(g,[d*.15,.35,.12],[d*.15,.43,-.35],.044,steel);box(g,d*.15,.32,-.32,.07,.09,.12,dark)}
 }else if(id==='smelter'){base();cyl(g,0,.40,0,.29,.34,.51,dark);cyl(g,0,.68,0,.24,.28,.10,steel);cyl(g,.13,.84,.03,.075,.11,.3,steel);box(g,0,.34,-.32,.34,.22,.07,'#b75835');ball(g,0,.37,-.368,.095,.07,.022,'#f5a26c',.75);for(let d of [-1,1])tube(g,[d*.30,.23,.10],[d*.30,.67,.10],.032,gold)
 }else if(id==='assembler'){base();box(g,0,.23,0,.69,.19,.67,white);box(g,-.24,.47,.16,.12,.49,.12,steel);let q=new T.Group();q.position.set(-.24,.69,.16);g.add(q);box(q,.17,0,0,.39,.09,.12,gold);tube(q,[.33,0,0],[.33,-.25,-.16],.047,steel);ball(q,.33,-.28,-.16,.061,.05,.06,dark);anim.push({o:q,arm:true});box(g,0,.33,-.21,.38,.10,.27,blue)
 }else if(id==='refinery'){base();for(let x of [-.21,.21]){cyl(g,x,.40,.04,.16,.16,.52,steel);ball(g,x,.67,.04,.16,.10,.16,white);tube(g,[x,.66,.04],[0,.78,-.18],.035,gold)}box(g,0,.26,-.28,.45,.21,.23,dark);ball(g,0,.43,-.33,.06,.06,.02,'#e99c64',.55)
 }else if(id==='electronics'||id==='lab'){base();box(g,0,.31,0,.76,.35,.69,id==='lab'?'#d8d0b9':'#466e70');box(g,0,.52,0,.76,.08,.69,steel);for(let i=0;i<4;i++)box(g,-.25+i*.16,.58,.04,.11,.06,.48,id==='lab'?'#8a9cd2':'#82b895');box(g,0,.35,-.37,.35,.18,.04,'#253e54');ball(g,.23,.40,-.39,.035,.035,.018,'#95dbdb',.8)
 }else if(id==='greenhouse'||id==='habitat'){base();cyl(g,0,.22,0,.35,.36,.19,white);let o=mesh(g,geo('dome',()=>new T.SphereGeometry(1,32,15,0,PI*2,0,PI/2)),m(id==='greenhouse'?'#7dbb9c':'#a6cbd7',.18,.25),0,.31,0);o.scale.set(.36,.43,.36);for(let i=0;i<4;i++){let a=i*PI/2;box(g,Math.cos(a)*.35,.32,Math.sin(a)*.35,.08,.24,.08,steel)}box(g,0,.26,-.36,.21,.27,.20,dark)
 }else if(id==='relay'){base();cyl(g,0,.35,0,.07,.13,.50,steel);let q=new T.Group();q.position.y=.66;q.rotation.x=.38;g.add(q);let o=mesh(q,geo('dish',()=>new T.SphereGeometry(1,28,12,0,PI*2,0,PI*.48)),m(white,.42,.22));o.scale.set(.34,.18,.34);o.rotation.x=PI;rodDish(q);anim.push({o:q,spin:true})}
 let orient=[0,-PI/2,PI,PI/2][t.dir??0];g.rotation.y=orient;return g
}
function rodDish(g){tube(g,[0,-.09,0],[0,.17,0],.025,steel);ball(g,0,.17,0,.05,.045,.05,gold)}
export function rocketModel(stage,building,anim){let g=new T.Group();box(g,0,.10,0,1.76,.18,1.76,dark);cyl(g,0,.23,0,.72,.72,.11,steel);for(let i=0;i<8;i++){let a=i*PI/4;box(g,Math.sin(a)*.73,.30,Math.cos(a)*.73,.13,.07,.13,gold)}
 const body=new T.Group();body.name='ship';g.add(body);
 if(stage>=1||building?.stage===0){cyl(body,0,.51,0,.33,.40,.43,dark);for(let d of [-1,1]){box(body,d*.43,.48,0,.18,.36,.35,gold);tube(body,[d*.46,.25,.31],[d*.32,.69,.12],.052,steel)}}
 if(stage>=2||building?.stage===1){cyl(body,0,1.13,0,.39,.39,.86,white);for(let d of [-1,1]){cyl(body,d*.46,.89,0,.12,.12,.85,steel);ball(body,d*.46,1.35,0,.12,.12,.12,white)}cyl(body,0,1.52,0,.40,.40,.07,blue)}
 if(stage>=3||building?.stage===2){cyl(body,0,.40,0,.17,.27,.33,'#697c83');cyl(body,0,1.72,0,.40,.40,.39,white);cyl(body,0,1.93,0,.40,.40,.08,dark);for(let d of [-1,1]){box(body,d*.37,.83,0,.29,.51,.07,blue)}}
 if(stage>=4||building?.stage===3){cyl(body,0,2.24,0,.33,.40,.61,white);cyl(body,0,2.48,0,.33,.33,.08,gold);for(let d of [-1,1]){box(body,d*.21,2.27,-.257,.13,.25,.04,blue)}}
 if(stage>=5||building?.stage===4){cyl(body,0,2.72,0,.07,.33,.40,white);ball(body,0,2.94,0,.071,.13,.071,white);ball(body,0,2.49,-.29,.115,.10,.032,dark)}
 for(let d of [-1,1]){box(g,d*.82,.97,.66,.08,1.8,.09,steel);for(let i=0;i<4;i++)box(g,d*.82,.37+i*.39,.64,.20,.055,.22,gold)}
 return g}
export function mountSpace(host,planet,state,selected,onPick){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.4,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.27;
 host.replaceChildren(renderer.domElement);let canvas=renderer.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:manipulation;cursor:pointer';let scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,6,-6,.1,80);camera.position.set(12,15,15);camera.lookAt(.5,0,0);scene.add(new T.HemisphereLight('#d4edff','#594f47',2.2));let sun=new T.DirectionalLight('#fff0d6',3.3);sun.position.set(-5,12,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.normalBias=.021;scene.add(sun);
 let world=new T.Group(),terrain=new T.Group(),machines=new T.Group(),cargoes=new T.Group(),rocket=new T.Group();scene.add(world);world.add(terrain,machines,cargoes,rocket);let hits=[],anim=[],p=planet,s=state,choice=selected,dead=false,raf=0,sceneKey='',cargoKey='';
 function coords(i){return [i%COLS-(COLS-1)/2,Math.floor(i/COLS)-(ROWS-1)/2]}
 function build(){terrain.clear();machines.clear();cargoes.clear();rocket.clear();hits=[];anim=[];const spec=WMAP[p.id];scene.background=new T.Color(spec.sky);
  box(terrain,.5,-.35,0,COLS+2.7,.58,ROWS+.8,spec.terrain);
  for(let i=0;i<p.tiles.length;i++){let [x,z]=coords(i),v=new T.Color(spec.terrain).multiplyScalar(.88+((i*37)%13)*.016),q=box(terrain,x,-.04,z,.966,.095,.966,v.getStyle());q.userData.cell=i;hits.push(q);let r=resourceAt(p.id,i);if(r){for(let j=0;j<4;j++){let q=mesh(terrain,geo('rock',()=>new T.DodecahedronGeometry(1)),m(RES[r][1],.72,.1),x-.25+j*.15,.07,z+.13*Math.sin(j*2.7));q.scale.set(.11,.08+(j%3)*.035,.10);q.rotation.set(j*.55, j*.71,.3)}}if(p.tiles[i]){let q=machineModel(p.tiles[i],anim);q.position.set(x,0,z);machines.add(q)}}
  const r=rocketModel(p.id==='earth'&&(s.ship==='earth'||s.rocket<ROCKET.length)?s.rocket:p.id===s.ship&&s.rocket===ROCKET.length?5:0,p.id==='earth'?s.building:null,anim);r.position.set(COLS/2+1.02,0,0);rocket.add(r);
  let sel=box(terrain,0,.016,0,.98,.014,.98,'#e4cb83');sel.material=m('#e4cb83',.55,.18,.14);sel.userData.selection=true;let [x,z]=coords(choice??0);sel.position.set(x,.016,z);sel.visible=choice!=null;
  sceneKey=p.id+'|'+p.tiles.map(t=>t?t.id+':'+t.dir+':'+t.recipe:'-').join(',')+'|'+s.rocket+'|'+s.ship+'|'+(s.building?.stage??'')+'|'+(s.flight?.to??'');cargoKey='';
 }
 function cargos(){let key=p.tiles.map(t=>t?Object.entries(t.buf||{}).filter(([,n])=>n>0).map(([k])=>k).join('')+(t.out?.n>0?t.out.r:''):'').join('|');if(key===cargoKey)return;cargoKey=key;cargoes.clear();for(let i=0;i<p.tiles.length;i++){let t=p.tiles[i];if(!t||t.id!=='belt')continue;let r=Object.keys(t.buf||{}).find(k=>t.buf[k]>0);if(!r)continue;let [x,z]=coords(i);box(cargoes,x,.255,z,.20,.13,.19,RES[r][1])}}
 function update(nextP,nextS,nextChoice){p=nextP;s=nextS;choice=nextChoice;let key=p.id+'|'+p.tiles.map(t=>t?t.id+':'+t.dir+':'+t.recipe:'-').join(',')+'|'+s.rocket+'|'+s.ship+'|'+(s.building?.stage??'')+'|'+(s.flight?.to??'');if(key!==sceneKey)build();let sel=terrain.children.find(o=>o.userData.selection);if(sel){sel.visible=choice!=null;if(choice!=null){let [x,z]=coords(choice);sel.position.set(x,.016,z)}}cargos()}
 function resize(){let w=Math.max(2,host.clientWidth),h=Math.max(2,host.clientHeight),aspect=w/h,scale=7.6;camera.left=-scale*Math.max(1,aspect);camera.right=-camera.left;camera.top=scale/Math.max(1,1/aspect);camera.bottom=-camera.top;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 let ro=new ResizeObserver(resize);ro.observe(host);let ray=new T.Raycaster(),pointer=new T.Vector2();
 canvas.onclick=e=>{let b=canvas.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);ray.setFromCamera(pointer,camera);let hit=ray.intersectObjects(hits,false)[0];if(hit)onPick(hit.object.userData.cell)};
 let last=0;function frame(ts){if(dead)return;if(!host.isConnected){dispose();return}if(ts-last>32){last=ts;for(let a of anim){if(a.spin)a.o.rotation.y=ts*.0014;if(a.arm)a.o.rotation.y=Math.sin(ts*.0012)*.75;if(a.belt)a.o.position.z=a.z+((ts*.00013)% .14)}let ship=rocket.getObjectByName('ship');if(s.flight&&s.flight.from===p.id&&ship){let pr=Math.min(1,Math.max(0,(Date.now()-s.flight.start)/(s.flight.end-s.flight.start)));ship.position.y=Math.min(5,pr*12)}else if(ship)ship.position.y=0;renderer.render(scene,camera)}raf=requestAnimationFrame(frame)}
 function dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
 build();cargos();resize();raf=requestAnimationFrame(frame);return {update,dispose,rotate(dir){let pos=camera.position.clone().applyAxisAngle(new T.Vector3(0,1,0),dir);camera.position.copy(pos);camera.lookAt(.5,0,0)}}
}
