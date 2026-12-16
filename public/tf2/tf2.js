/* TankFarm 2.0 — opt-in, read-only isometric prototype. STAGING ONLY.
 * No cloud API calls, no game state changes. Canvas2D isometric renderer
 * chosen for dependable mobile/browser support without a CDN dependency. */
(function(){
'use strict';
if(location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
let open=false, raf=0,canvas,ctx,overlay,scene,launch,resizeObserver;
let view={x:0,y:0,zoom:1,yaw:0},pointer=new Map(),moving=false,lastPosition=null,lastDistance=0,clock=0;
const WORLD=31,HALF_X=31,HALF_Y=16;
const cropColors=['#78ba65','#a0c95e','#e7c45e','#ef9c55','#c69b71','#a5d681'];
const tiles=[],wood=[];
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sampleFarm(){
 try{
  return {coins:Math.floor(Number(farm?.coins)||0),xp:Math.floor(Number(farm?.xp)||0),
   house:Number(farm?.house)||1,plots:Array.isArray(farm?.plots)?farm.plots:[],
   zoneCount:typeof level==='function'?level():1};
 }catch{return {coins:0,xp:0,house:1,plots:[],zoneCount:1}}
}
function format(n){return Math.floor(n).toLocaleString('ru-RU')}
function rotated(x,y){const a=view.yaw,c=Math.cos(a),s=Math.sin(a),xx=x-WORLD/2,yy=y-WORLD/2;return {x:xx*c-yy*s,y:xx*s+yy*c}}
function iso(x,y,z=0){const p=rotated(x,y);return {x:(p.x-p.y)*HALF_X,y:(p.x+p.y)*HALF_Y-z}}
function depth(x,y){const p=rotated(x,y);return p.x+p.y}
function pPath(points,fill,stroke,lw=1){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function pLine(points,stroke,lw=1){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
function rectIso(x,y,w,h,top=0,color='#8baa63',stroke='#567756'){
 pPath([iso(x,y,top),iso(x+w,y,top),iso(x+w,y+h,top),iso(x,y+h,top)],color,stroke,1);
}
function boxIso(x,y,w,d,h,top='#bba183',side='#7f6b55',front='#9c8569'){
 const a=iso(x,y),b=iso(x+w,y),c=iso(x+w,y+d),dd=iso(x,y+d);
 const az=iso(x,y,h),bz=iso(x+w,y,h),cz=iso(x+w,y+d,h),dz=iso(x,y+d,h);
 pPath([dd,c,cz,dz],front,'#0003',1);
 pPath([b,c,cz,bz],side,'#0003',1);
 pPath([az,bz,cz,dz],top,'#0003',1);
}
function ellipseAt(x,y,rx,ry,color){const q=iso(x,y);ctx.beginPath();ctx.ellipse(q.x,q.y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function textAt(x,y,text,font='700 13px system-ui',color='#fff'){
 const p=iso(x,y);ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.5;ctx.strokeStyle='#1b3a36c9';ctx.strokeText(text,p.x,p.y);ctx.fillStyle=color;ctx.fillText(text,p.x,p.y);
}
function grassTile(x,y){
 const color=(x+y)%3===0?'#84b274':(x*3+y)%4===0?'#7cab6b':'#8aba7a';
 const a=iso(x,y),b=iso(x+1,y),c=iso(x+1,y+1),d=iso(x,y+1);
 pPath([a,b,c,d],color,'#5d91503a',.6);
 const v=Math.abs(Math.sin((x*13.97+y*48.31)*8.123));
 if(v>.72){const r=iso(x+.42,y+.6);pLine([{x:r.x-2,y:r.y+2},{x:r.x,y:r.y-3},{x:r.x+3,y:r.y+1}],'#619252',1)}
}
function road(x,y){rectIso(x,y,1,1,-.4,(x+y)%2?'#d9c49b':'#d2ba92','#b9a17d');}
function water(x,y){
 const a=iso(x,y,.8),b=iso(x+1,y,.8),c=iso(x+1,y+1,.8),d=iso(x,y+1,.8);
 pPath([a,b,c,d],'#5aadaf','#307b86',1);
 if(!prefersReduced){const t=Math.sin(clock*1.1+x*1.2+y*.65)*2;const q=iso(x+.4,y+.45);pLine([{x:q.x-8,y:q.y+t},{x:q.x+6,y:q.y+t-3}],'#b4e8d9',1.6)}
}
function cropPlot(x,y,value,i){
 rectIso(x,y,.94,.94,2,'#674c37','#46372a');
 for(let k=0;k<3;k++){
  const yy=y+.18+k*.26;
  pLine([iso(x+.14,yy,2),iso(x+.8,yy,2)],'#3b2d26',3);
  const state=value===null?'empty':value===undefined?'empty':'growing';
  if(state==='growing'){
   for(let j=0;j<3;j++){
    const z=iso(x+.2+j*.24,yy,2);
    pLine([{x:z.x,y:z.y},{x:z.x,y:z.y-8-(i%3)*3}],cropColors[(i+j)%cropColors.length],2.2);
    ellipseAt(x+.2+j*.24,yy,3,1.8,cropColors[(i+j+1)%cropColors.length]);
   }
  }
 }
}
function tree(x,y,scale=1,kind=0){
 ellipseAt(x,y,18*scale,8*scale,'#2d6a4677');
 const base=iso(x,y);
 ctx.fillStyle='#77543a';ctx.strokeStyle='#493728';ctx.lineWidth=2;
 ctx.fillRect(base.x-3*scale,base.y-39*scale,6*scale,36*scale);
 const crownColors=kind%3===0?['#2d7555','#3d9b66','#67b875']:kind%3===1?['#3c8358','#5ca66a','#82bd75']:['#347851','#5a9f63','#91bb74'];
 for(let i=0;i<3;i++){
  const offs=[-17,15,0][i]*scale,up=[51,48,66][i]*scale,r=[16,16,19][i]*scale;
  ctx.beginPath();ctx.ellipse(base.x+offs,base.y-up,r,r*.75,-.1,0,Math.PI*2);
  ctx.fillStyle=crownColors[i];ctx.fill();
 }
 if(kind%4===0){ctx.fillStyle='#e49a5e';for(const [dx,dy] of [[-13,-58],[8,-72],[17,-57]]){ctx.beginPath();ctx.arc(base.x+dx*scale,base.y+dy*scale,2.4*scale,0,Math.PI*2);ctx.fill()}}
}
function fence(x,y,width=1){
 const a=iso(x,y,2),b=iso(x+width,y,2);
 pLine([a,b],'#987c53',4);
 pLine([{x:a.x,y:a.y-10},{x:b.x,y:b.y-10}],'#d2b88a',3);
 for(let i=0;i<=width;i++){const p=iso(x+i,y,0);pLine([{x:p.x,y:p.y+2},{x:p.x,y:p.y-16}],'#b89565',3.5)}
}
function house(x,y,upgrade){
 ellipseAt(x+1.6,y+1.6,92,32,'#315a4066');
 boxIso(x,y,3.2,2.5,50,'#d7c6a9','#a58b73','#c9ad8b');
 const peak1=iso(x-.1,y+1.22,104),peak2=iso(x+3.3,y+1.22,104);
 const l1=iso(x-.1,y-.1,50),l2=iso(x+3.3,y-.1,50),r1=iso(x-.1,y+2.6,50),r2=iso(x+3.3,y+2.6,50);
 pPath([l1,l2,peak2,peak1],upgrade>10?'#9b5549':'#b26f58','#6b4537',2);
 pPath([peak1,peak2,r2,r1],upgrade>10?'#854c44':'#97584a','#6b4537',2);
 pLine([peak1,peak2],'#e1a58a',3);
 const door=iso(x+2.38,y+2.53,7);
 pPath([{x:door.x-10,y:door.y-21},{x:door.x+10,y:door.y-21},{x:door.x+10,y:door.y+4},{x:door.x-10,y:door.y+4}],'#73513d','#e4c69e',2);
 const win=iso(x+3.16,y+.8,24);
 pPath([{x:win.x-10,y:win.y-12},{x:win.x+8,y:win.y-12},{x:win.x+8,y:win.y+7},{x:win.x-10,y:win.y+7}],'#8ed0d7','#e8e4ba',2);
 pLine([{x:win.x-1,y:win.y-12},{x:win.x-1,y:win.y+7}],'#f4e3b2',2);
 boxIso(x+.55,y+.55,.5,.5,39,'#b87b68','#a66a56','#c48b68');
 textAt(x+1.55,y+3.1,'ДОМ','700 13px system-ui','#fff5d5');
}
function well(x,y){
 ellipseAt(x+.5,y+.65,29,12,'#233e4069');
 boxIso(x+.1,y+.14,.9,.9,18,'#bfc4b1','#657772','#a1b29d');
 ellipseAt(x+.55,y+.57,19,7,'#264e53');
 const a=iso(x+.13,y+.22,62),b=iso(x+.97,y+.22,62),c=iso(x+.97,y+.96,62),d=iso(x+.13,y+.96,62);
 pPath([a,b,iso(x+.55,y+.12,82)],'#b26a50','#754735',2);
 pPath([iso(x+.55,y+.12,82),b,c,iso(x+.55,y+.85,82)],'#995644','#754735',1);
 pLine([iso(x+.55,y+.2,18),iso(x+.55,y+.2,62)],'#d9ba84',3);
 textAt(x+.55,y+1.38,'КОЛОДЕЦ','700 11px system-ui');
}
function bush(x,y){ellipseAt(x,y,10,5,'#4e8a4c');ellipseAt(x,y-.05,7,3,'#7dbb60')}

const ZONES=[
 ['Дом',5,5,'house'],['Поле',3,20,'field'],['Сад',4,13,'garden'],['Животные',9,23,'animal'],
 ['Акваферма',16,26,'pond'],['Колодец',10,17,'well'],['Производство',17,5,'factory'],
 ['Шахта',24,5,'mine'],['Рынок',11,9,'market'],['Раскопки',24,12,'dig'],
 ['Коллекции',20,15,'collection'],['Путешествия',25,20,'travel'],['Трофейная',19,21,'trophy'],
 ['Обменная',14,17,'exchange'],['Почта',9,3,'mail'],['Задания',14,2,'tasks'],
 ['garage',2,3,'garage'],['Рыбак',21,27,'fisher'],['Охрана',26,27,'security'],
 ['Компьютерный центр',27,23,'computer'],['Заречье',28,16,'expansion']
].map(([name,x,y,kind])=>({name,x,y,kind,label:name==='garage'?'Танки':name}));
let selectedZone=null,dragged=false,downPosition=null;
let touchMode='pan',gesture=null,ignoreTap=false;
function position(e){return {x:e.clientX,y:e.clientY}}
function touchGesture(){const a=[...pointer.values()];if(a.length<2)return null;return {cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,dist:Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y),angle:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)}}
function setTouchMode(mode){touchMode=mode;const a=overlay.querySelector('#tf2ModePan'),b=overlay.querySelector('#tf2ModeRotate');if(a){a.classList.toggle('active',mode==='pan');a.setAttribute('aria-pressed',String(mode==='pan'))}if(b){b.classList.toggle('active',mode==='rotate');b.setAttribute('aria-pressed',String(mode==='rotate'))}}
function availableZone(z){
 try{if(z.kind==='expansion')return typeof expansionOpen==='function'&&expansionOpen();
  return z.name==='garage'||(typeof zoneOpen==='function'&&zoneOpen(z.name));
 }catch{return false}
}
function hill(x,y,color='#607c63'){
 boxIso(x,y,2,2,14,color,'#4e674f','#677a60');
 const a=iso(x-.3,y-.3,14),b=iso(x+1,y+1,60),d=iso(x+2.3,y+2.3,14);
 pPath([a,b,d],'#88967e','#65735f',2)
}
function miniBuilding(z){
 const x=z.x,y=z.y,kind=z.kind,locked=!availableZone(z);
 ctx.save();if(locked)ctx.globalAlpha=.48;
 if(selectedZone===z){ellipseAt(x+1.5,y+1.6,72,29,'#ffe28b77')}
 const wall=['factory','mine','computer','security'].includes(kind)?'#91a8a2':'#cfb397';
 const roofColor=['market','trophy'].includes(kind)?'#c09355':['collection','computer'].includes(kind)?'#618e92':'#af6955';
 if(kind==='garden'){for(let i=0;i<6;i++)tree(x+(i%3)*1.25,y+Math.floor(i/3)*1.25,.75,i)}
 else if(kind==='field'){
  boxIso(x-.1,y-.1,4,3.8,5,'#986d46','#765036','#725038');
  for(let i=0;i<12;i++)cropPlot(x+(i%4)*.95,y+Math.floor(i/4)*1.1,sampleFarm().plots[i],i)
 }else if(kind==='pond'||kind==='fisher'){
  for(let a=0;a<4;a++)for(let b=0;b<3;b++)rectIso(x+a,y+b,1,1,'#64abb6','#3c8d98');
  if(kind==='fisher'){boxIso(x+1,y+2,1.5,1.1,17,'#b59a6b');textAt(x+2,y+2.4,'РЫБАЛКА','700 10px system-ui')}
 }else if(kind==='animal'){
  boxIso(x,y,3.5,3.3,8,'#92b473','#6a9065','#819b69');
  for(let i=0;i<4;i++){const p=iso(x+.75+i%2*1.5,y+.7+Math.floor(i/2)*1.4,8);ctx.fillStyle=i%2?'#f5f0d7':'#ddd6bd';ctx.beginPath();ctx.ellipse(p.x,p.y-7,9,7,0,0,Math.PI*2);ctx.fill()}
  for(let i=0;i<3;i++)fence(x+i,y+3.5)
 }else if(kind==='mine'||kind==='dig'){
  hill(x,y,kind==='mine'?'#777f78':'#9f957f');hill(x+1.4,y+1.2,'#a4a18c');
  boxIso(x+1,y+2,1.5,.9,14,'#a58b6a');
 }else if(kind==='expansion'){
  boxIso(x,y,3,3,11,'#b8b08f');textAt(x+1.5,y+1.6,'➜','700 30px system-ui');
 }else if(kind==='well'){
  boxIso(x,y,2.4,2.4,20,'#b8b8a4','#8d978b','#a1b0a1');
  ellipseAt(x+1.2,y+1.2,21,12,'#27536a');
  const q=iso(x+1,y+1,57);pPath([{x:q.x-31,y:q.y},{x:q.x,y:q.y-18},{x:q.x+31,y:q.y}],'#a96b4e','#664a37',2)
 }else if(kind==='factory'){
  boxIso(x,y,3.7,3.3,62,wall,'#69867b','#819b92');
  const p=iso(x+3.1,y+.8,86);ctx.fillStyle='#775a4e';ctx.fillRect(p.x-5,p.y-33,11,38);
  const blade=iso(x+2.2,y+2.1,72);ctx.save();ctx.translate(blade.x,blade.y);ctx.rotate(clock*.24);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);pPath([{x:-4,y:0},{x:-9,y:-32},{x:9,y:-32},{x:4,y:0}],'#e1cda8','#927b5e',1)}ctx.restore()
 }else{
  const w=3.4,d=3.1,h=kind==='house'?65:kind==='computer'?65:kind==='trophy'?60:45;
  boxIso(x,y,w,d,h,'#dbc7a8',wall,'#af987b');
  const p1=iso(x-.25,y-.25,h),p2=iso(x+w+.25,y-.25,h),p3=iso(x+w+.25,y+d+.25,h),p4=iso(x-.25,y+d+.25,h),peak=iso(x+w/2,y+d/2,h+30);
  pPath([p1,p2,peak],roofColor,'#754a3b',1.8);
  pPath([p2,p3,peak],roofColor,'#754a3b',1.8);
  pPath([p3,p4,peak],roofColor,'#754a3b',1.8);
  pPath([p4,p1,peak],roofColor,'#754a3b',1.8);
  const q=iso(x+2.1,y+3,23);ctx.fillStyle='#8fd0d3';ctx.fillRect(q.x-9,q.y-12,18,17);ctx.strokeStyle='#ffedc8';ctx.lineWidth=2;ctx.strokeRect(q.x-9,q.y-12,18,17);
  if(kind==='trophy'||kind==='exchange'||kind==='collection'){
   textAt(x+1.8,y+1.6,kind==='collection'?'📖':kind==='trophy'?'★':'✦','800 20px system-ui','#ffefaa')
  }
 }
 if(locked)textAt(x+1.7,y+1.5,'🔒','800 20px system-ui');
 textAt(x+1.6,y+3.8,z.label,'800 12px system-ui','#fff3c9');
 ctx.restore()
}
function draw(){
 if(!open)return;
 const w=scene.clientWidth,h=scene.clientHeight;
 const dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 ctx.save();
 const scale=view.zoom*Math.min(w/1700,h/900,1.12);
 ctx.translate(w*.50+view.x,h*.49+view.y);ctx.scale(scale,scale);
 pPath([iso(-.75,-.75,-4),iso(WORLD+.75,-.75,-4),iso(WORLD+.75,WORLD+.75,-4),iso(-.75,WORLD+.75,-4)],'#5d8a64','#3d7653',2);
 for(let row=0;row<WORLD;row++)for(let col=0;col<WORLD;col++)grassTile(col,row);
 for(let x=1;x<30;x++)for(let y of [11,12])road(x,y);
 for(let y=2;y<30;y++)for(let x of [12,13])road(x,y);
 const drawables=[
  ...ZONES.map(z=>({depth:depth(z.x+1.5,z.y+1.5),draw:()=>miniBuilding(z)})),
  ...Array.from({length:20},(_,i)=>({depth:depth(1+(i*7)%29,1+(i*13)%28),draw:()=>{
   const x=1+(i*7)%29,y=1+(i*13)%28;
   if(ZONES.some(z=>Math.abs(z.x-x)<3&&Math.abs(z.y-y)<3))return;
   tree(x,y,.6+(i%3)*.07,i)
  }}))
 ].sort((a,b)=>a.depth-b.depth);
 for(const d of drawables)d.draw();
 ctx.restore();
 if(!prefersReduced){clock+=.016;raf=requestAnimationFrame(draw)}
}
function zoneScreenPosition(z){
 const w=scene.clientWidth,h=scene.clientHeight,s=view.zoom*Math.min(w/1700,h/900,1.12);
 const p=iso(z.x+1.5,z.y+1.5,40);
 const r=scene.getBoundingClientRect();
 return {x:r.left+w*.5+view.x+p.x*s,y:r.top+h*.49+view.y+p.y*s}
}
function pickZone(e){
 let best=null,dist=Infinity;
 for(const z of ZONES){const p=zoneScreenPosition(z),d=Math.hypot(p.x-e.clientX,p.y-e.clientY);if(d<dist){dist=d;best=z}}
 return dist<Math.max(42,65*view.zoom)?best:null
}
function selectZone(z){
 selectedZone=z;
 const field=overlay.querySelector('#tf2Selected'),enter=overlay.querySelector('#tf2Enter');
 field.textContent=z?z.label+(availableZone(z)?'':' 🔒'):'Выберите здание на карте';
 enter.disabled=!z;enter.textContent=z&&availableZone(z)?'Войти':'Условия открытия';
 renderOnce()
}
function enterSelected(){
 const z=selectedZone;if(!z)return;
 if(z.kind==='expansion'){
  if(availableZone(z)){hide();switchEstateMap(2);showWorld()}
  else selectZone(z);
  return
 }
 hide();if(typeof enterZone==='function')enterZone(z.name)
}
function clientRotate(delta){view.yaw=(view.yaw+delta+2*Math.PI)%(Math.PI*2);renderOnce();const e=overlay.querySelector('#tf2Angle');if(e)e.textContent='⟳ '+Math.round(view.yaw*180/Math.PI)+'°'}
function renderOnce(){if(prefersReduced&&open)draw()}
function zoom(f){
 view.zoom=Math.min(3.1,Math.max(.5,view.zoom*f));
 renderOnce()
}
function reset(){view={x:0,y:0,zoom:1,yaw:0};renderOnce();clientRotate(0)}
function hide(){if(!open)return;open=false;overlay.hidden=true;cancelAnimationFrame(raf);raf=0;pointer.clear();gesture=null;moving=false;document.body.style.overflow=overlay.dataset.prevOverflow||''}
function show(){
 if(open)return;
 open=true;overlay.hidden=false;overlay.dataset.prevOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 const f=sampleFarm();
 overlay.querySelector('#tf2Level').textContent='Уровень '+format(f.zoneCount);
 overlay.querySelector('#tf2Coins').textContent='🪙 '+format(f.coins);
 overlay.querySelector('#tf2XP').textContent='⭐ '+format(f.xp);
 requestAnimationFrame(draw)
}

function onPointerDown(e){
 if(!open)return;
 if(e.cancelable)e.preventDefault();
 try{scene.setPointerCapture(e.pointerId)}catch{}
 pointer.set(e.pointerId,position(e));
 if(pointer.size===1){
  lastPosition=position(e);downPosition=position(e);dragged=false;ignoreTap=false;
  moving=true;gesture=null;scene.classList.add('dragging')
 }else{
  gesture=touchGesture();lastPosition=null;dragged=true;ignoreTap=true;
 }
}
function distance(){const g=touchGesture();return g?g.dist:0}
function onPointerMove(e){
 if(!pointer.has(e.pointerId))return;
 if(e.cancelable)e.preventDefault();
 const previous=pointer.get(e.pointerId);pointer.set(e.pointerId,position(e));
 if(pointer.size===1){
  if(!lastPosition){lastPosition=position(e);return}
  const dx=e.clientX-lastPosition.x,dy=e.clientY-lastPosition.y;
  if(downPosition&&Math.hypot(e.clientX-downPosition.x,e.clientY-downPosition.y)>8)dragged=true;
  const pan=e.pointerType==='touch'||e.pointerType==='pen' ? touchMode==='pan' : (e.buttons===2||e.shiftKey||touchMode==='pan');
  if(pan){view.x+=dx;view.y+=dy}
  else {clientRotate(dx*.009);view.y+=dy*.24}
  lastPosition=position(e)
 }else if(pointer.size>=2){
  const next=touchGesture();
  if(next&&gesture){
   // Two fingers move the view, pinch it, and twist it simultaneously.
   view.x+=next.cx-gesture.cx;view.y+=next.cy-gesture.cy;
   if(gesture.dist>8&&next.dist>8)zoom(next.dist/gesture.dist);
   let da=next.angle-gesture.angle;
   if(da>Math.PI)da-=Math.PI*2;
   if(da<-Math.PI)da+=Math.PI*2;
   if(Math.abs(da)>.002)clientRotate(da);
  }
  gesture=next;
 }
 renderOnce()
}
function onPointerEnd(e){
 if(!pointer.has(e.pointerId))return;
 if(pointer.size===1&&!dragged&&!ignoreTap&&e.type!=='pointercancel')selectZone(pickZone(e));
 pointer.delete(e.pointerId);
 if(pointer.size>=2){gesture=touchGesture();lastPosition=null}
 else if(pointer.size===1){lastPosition=[...pointer.values()][0];downPosition=null;gesture=null;ignoreTap=true}
 else{lastPosition=null;downPosition=null;gesture=null;lastDistance=0;moving=false;scene.classList.remove('dragging')}
 renderOnce()
}
function onWheel(e){e.preventDefault();zoom(e.deltaY<0?1.12:.89)}
function setup(){
 const style=document.createElement('link');style.rel='stylesheet';style.href='/tf2/tf2.css?v=20261216-touch2';document.head.append(style);
 const map=document.getElementById('estateMap');
 if(!map)return;
 const header=document.querySelector('#world .row')||map.parentElement;
 launch=document.createElement('button');launch.id='tf2Launch';launch.type='button';launch.textContent='🌿 TankFarm 2.0 Beta';launch.title='Новая изометрическая карта — только тестовая версия';header.append(launch);
 overlay=document.createElement('div');overlay.id='tf2Overlay';overlay.hidden=true;
 overlay.innerHTML='<header id="tf2Top"><div id="tf2Brand">🌿 TANKFARM <span class="tf2Beta">2.0 BETA</span></div><div class="tf2Chip" id="tf2Level">Уровень —</div><div class="tf2Chip" id="tf2Coins">🪙 —</div><div class="tf2Chip" id="tf2XP">⭐ —</div><div id="tf2Controls"><button id="tf2RotateL" title="Повернуть влево">↶</button><button id="tf2RotateR" title="Повернуть вправо">↷</button><button id="tf2ZoomIn" title="Приблизить">＋</button><button id="tf2ZoomOut" title="Отдалить">−</button><button id="tf2Reset">⌖ Центр</button><button id="tf2Close">✕ Вернуться к игре</button></div></header><main id="tf2Scene"><div id="tf2TouchModes" role="group" aria-label="Управление камерой"><button id="tf2ModePan" type="button" class="active" aria-pressed="true">✥ Двигать</button><button id="tf2ModeRotate" type="button" aria-pressed="false">⟳ Вращать</button></div><canvas id="tf2Canvas" aria-label="Изометрическая 2.5D-карта усадьбы"></canvas><div id="tf2Flag"><strong>Усадьба 2.0</strong><span id="tf2Angle">⟳ 0°</span></div><div id="tf2Help">📱 Один палец — перемещение или вращение (переключатель сверху). Два пальца — движение, масштаб и поворот одновременно. Коснись здания, чтобы выбрать.</div><div id="tf2Error"></div><div id="tf2Info"><strong id="tf2Selected">Выберите здание на карте</strong><button id="tf2Enter" disabled>Войти</button></div></main><footer id="tf2Bottom"><span>Все основные здания TankFarm 1.0 · вращение на 360° · выбор зданий</span><span>Только тестовая версия • старая карта сохранена</span></footer>';
 document.body.append(overlay);scene=overlay.querySelector('#tf2Scene');canvas=overlay.querySelector('#tf2Canvas');ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx){launch.disabled=true;launch.textContent='2.0: Canvas недоступен';return}
 launch.addEventListener('click',show);
 overlay.querySelector('#tf2Close').addEventListener('click',hide);
 overlay.querySelector('#tf2ZoomIn').addEventListener('click',()=>zoom(1.2));
 overlay.querySelector('#tf2ZoomOut').addEventListener('click',()=>zoom(1/1.2));
 overlay.querySelector('#tf2Reset').addEventListener('click',reset);
 overlay.querySelector('#tf2ModePan').addEventListener('click',()=>setTouchMode('pan'));
 overlay.querySelector('#tf2ModeRotate').addEventListener('click',()=>setTouchMode('rotate'));
 setTouchMode('pan');
 overlay.querySelector('#tf2RotateL').addEventListener('click',()=>clientRotate(-Math.PI/4));
 overlay.querySelector('#tf2RotateR').addEventListener('click',()=>clientRotate(Math.PI/4));
 overlay.querySelector('#tf2Enter').addEventListener('click',enterSelected);
 scene.addEventListener('pointerdown',onPointerDown);
 scene.addEventListener('pointermove',onPointerMove);
 scene.addEventListener('pointerup',onPointerEnd);
 scene.addEventListener('pointercancel',onPointerEnd);
 scene.addEventListener('wheel',onWheel,{passive:false});
 scene.addEventListener('contextmenu',e=>e.preventDefault());
 scene.addEventListener('dblclick',e=>{selectZone(pickZone(e));enterSelected()});
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')hide()});
 resizeObserver=new ResizeObserver(()=>renderOnce());resizeObserver.observe(scene);
 window.tankFarm2Beta={open:show,close:hide};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();