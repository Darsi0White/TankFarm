/* TankFarm 2.0 — primary estate interface; preserves the existing authenticated game state. */
(function(){
'use strict';
if(!window.__TANKFARM_ONLINE__||document.body?.classList.contains('tfWidget'))return;
const stagingDeveloper=window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
let open=false, raf=0,canvas,ctx,overlay,scene,launch,resizeObserver;
const DEFAULT_PITCH=Math.asin(16/31),MIN_PITCH=Math.PI/12,MAX_PITCH=Math.PI*75/180;
let targetYaw=0,targetPitch=DEFAULT_PITCH,lastDrawTime=-Infinity,layoutMode=false,layoutPicked=null,layoutDrag=null,layoutEpoch='',view={x:0,y:0,zoom:1,yaw:0,pitch:DEFAULT_PITCH},pointer=new Map(),moving=false,lastPosition=null,lastDistance=0,clock=0;
let WORLD_X=37,WORLD_Y=26,HALF_X=31,HALF_Y=16;
// Sprite rasters follow the real device-pixel footprint, not a fixed map thumbnail.
let mapRasterScale=1,interactionUntil=0,interactiveRender=false;
const noteCameraInput=()=>{interactionUntil=performance.now()+180};
const rasterTiers=[384,512,640,768,1024,1280,1536,2048];
const rasterCap=matchMedia('(pointer: coarse)').matches?1536:2048;
function mapSpritePixels(logicalSize,min=384){const cap=interactiveRender?Math.min(rasterCap,768):rasterCap;const needed=Math.min(cap,Math.max(min,logicalSize*mapRasterScale*(interactiveRender?.78:1.04)));return rasterTiers.find(n=>n>=needed)||cap}
function mapZoneInView(z,w,h,scale){const p=iso(z.x+3.1,z.y+2.8),x=w*.5+view.x+p.x*scale,y=h*.49+view.y+p.y*scale;const margin=370*scale+24;return x+margin>=0&&x-margin<=w&&y+margin>=0&&y-margin<=h}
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
function rotated(x,y){const a=view.yaw,c=Math.cos(a),s=Math.sin(a),xx=x-WORLD_X/2,yy=y-WORLD_Y/2;return {x:xx*c-yy*s,y:xx*s+yy*c}}
function iso(x,y,z=0){const p=rotated(x,y);return {x:(p.x-p.y)*HALF_X,y:(p.x+p.y)*HALF_Y-z*Math.cos(view.pitch)/Math.cos(DEFAULT_PITCH)}}
function depth(x,y){const p=rotated(x,y);return p.x+p.y}
function pPath(points,fill,stroke,lw=1){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function pLine(points,stroke,lw=1){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
function rectIso(x,y,w,h,top=0,color='#8baa63',stroke='#567756'){
 pPath([iso(x,y,top),iso(x+w,y,top),iso(x+w,y+h,top),iso(x,y+h,top)],color,stroke,1);
}

/* Consistent 3-D solids: project every vertex from world coordinates.
 * Faces are sorted in camera depth, so 360° rotation never detaches a wall. */
function boxIso(x,y,w,d,h,top='#bba183',side='#7f6b55',front='#9c8569',z=0){
 const corners=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];
 const faces=corners.map((q,i)=>{
  const t=corners[(i+1)%4];
  return {mid:depth((q[0]+t[0])/2,(q[1]+t[1])/2),
   pts:[iso(q[0],q[1],z),iso(t[0],t[1],z),iso(t[0],t[1],z+h),iso(q[0],q[1],z+h)],
   color:i%2?front:side};
 });
 faces.sort((u,v)=>u.mid-v.mid);
 for(const face of faces)pPath(face.pts,face.color,'#4d46354a',1.2);
 pPath(corners.map(q=>iso(q[0],q[1],z+h)),top,'#584b334b',1.1)
}
function roofIso(x,y,w,d,z,rise=21,color='#ae6350'){
 const border=[[x-.16,y-.16],[x+w+.16,y-.16],[x+w+.16,y+d+.16],[x-.16,y+d+.16]];
 const high=iso(x+w/2,y+d/2,z+rise);
 const triangles=border.map((pt,i)=>{
  const next=border[(i+1)%4];
  return {mid:depth((pt[0]+next[0])/2,(pt[1]+next[1])/2),
   points:[iso(pt[0],pt[1],z),iso(next[0],next[1],z),high],i}
 }).sort((u,v)=>u.mid-v.mid);
 triangles.forEach(t=>pPath(t.points,t.i%2?color:shadeHex(color,-16),'#6b4b3b',1.4));
}
function shadeHex(col,delta){
 const h=col.replace('#','');
 if(h.length!==6)return col;
 return '#'+[0,2,4].map(i=>Math.max(0,Math.min(255,parseInt(h.slice(i,i+2),16)+delta)).toString(16).padStart(2,'0')).join('')
}
function wallDetail(x,y,w,d,h,door='#725344'){
 // Draw windows and entrance on the most camera-facing wall using the same projected vertices.
 const faces=[
  {mid:depth(x+w/2,y),edge:[x,y,x+w,y]},
  {mid:depth(x+w,y+d/2),edge:[x+w,y,x+w,y+d]},
  {mid:depth(x+w/2,y+d),edge:[x+w,y+d,x,y+d]},
  {mid:depth(x,y+d/2),edge:[x,y+d,x,y]}
 ];
 faces.sort((a,b)=>b.mid-a.mid);
 const wall=faces[0].edge;
 const point=(t,z)=>iso(wall[0]+(wall[2]-wall[0])*t,wall[1]+(wall[3]-wall[1])*t,z);
 const doorPts=[point(.39,0),point(.61,0),point(.61,h*.57),point(.39,h*.57)];
 pPath(doorPts,door,'#e1c59c',1.6);
 const knob=point(.565,h*.23);ctx.beginPath();ctx.arc(knob.x,knob.y,1.8,0,Math.PI*2);ctx.fillStyle='#edc67c';ctx.fill();
 for(const t of [.15,.85]){
  pPath([point(t-.065,h*.52),point(t+.065,h*.52),point(t+.065,h*.76),point(t-.065,h*.76)],'#7fc3cb','#f1e7c9',1.5);
  pLine([point(t,h*.52),point(t,h*.76)],'#f1e7c9',1);
 }
}
function modelBuilding(z,{w=3.35,d=3.2,h=49,wall='#ceb99c',trim='#e7d5b6',roof='#ad654e',z0=0,style='cottage'}={}){
 const x=z.x,y=z.y;
 ellipseAt(x+w*.5,y+d*.5,HW(w),HH(d),'#243a2c46');
 boxIso(x-.12,y-.12,w+.24,d+.24,7,'#c7bea2','#8c8770','#a19a82',z0);
 boxIso(x,y,w,d,h,trim,shadeHex(wall,-20),wall,z0+7);
 if(style==='flat'){
  boxIso(x-.15,y-.15,w+.3,d+.3,5,roof,shadeHex(roof,-25),shadeHex(roof,-12),z0+h+7);
 }else{
  roofIso(x,y,w,d,z0+h+7,style==='tower'?33:23,roof)
 }
 wallDetail(x,y,w,d,h,style==='stone'?'#555950':'#73503a');
}
function HW(w){return Math.max(19,w*19)}
function HH(d){return Math.max(9,d*9)}
function ellipseAt(x,y,rx,ry,color){const q=iso(x,y);ctx.beginPath();ctx.ellipse(q.x,q.y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function textAt(x,y,text,font='700 13px system-ui',color='#fff'){
 const p=iso(x,y);ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.5;ctx.strokeStyle='#1b3a36c9';ctx.strokeText(text,p.x,p.y);ctx.fillStyle=color;ctx.fillText(text,p.x,p.y);
}
function labelAbove(x,y,z,label){
 const p=iso(x,y,z);
 ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(label).width+18;
 ctx.fillStyle='#15382edb';
 ctx.beginPath();ctx.roundRect(p.x-w/2,p.y-13,w,24,7);ctx.fill();
 ctx.fillStyle='#f9efd6';ctx.fillText(label,p.x,p.y-1)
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

/* Spacious 6×4 districts; no adjacent footprints even at 45-degree rotations. */
/* Locked areas are absent: grow the visible estate grid only when a zone unlocks.
 * Mail belongs exclusively to the HUD, never to the terrain. */
const ZONES=[
 ['garage','garage'],['Дом','house'],['Поле','field'],['Рынок','market'],
 ['Обменная','exchange'],['Животные','animal'],['Сад','garden'],
 ['Акваферма','pond'],['Колодец','well'],['Производство','factory'],
 ['Шахта','mine'],['Раскопки','dig'],
 ['Коллекции','collection'],['Трофейная','trophy'],['Путешествия','travel'],
 ['Заречье','expansion']
].map(([name,kind])=>({name,kind,x:0,y:0,label:name==='garage'?'Танковый ангар':name==='Коллекции'?'Библиотека':name}));
const zarechyeZones=[['Охрана','security'],['Компьютерный центр','computer'],['Рыбак','fisher']].map(([name,kind],i)=>({name,kind,label:name,preferred:i,x:0,y:0}));
const petYard={name:'Питомцы',kind:'pets',label:'Питомцы',x:0,y:0};
const detectiveZone={name:'Детективное бюро',kind:'detective',label:'Детективное бюро',x:0,y:0};
const petUnlocked=()=>stagingDeveloper&&getProfileData().level>=25;
const detectiveUnlocked=()=>stagingDeveloper&&getProfileData().level>=400;
// The yard shares the house's plot. Its dimensions follow the mapped house
// facade, and are constrained by the curb rather than the next tile.
function yardOf(z){
 const info=houseInfo(),type=Math.max(0,Math.min(29,Number(info.type)||0)),step=Math.max(0,Math.min(4,Number(info.step)||0));
 const width=Math.min(5.5,2.50+type*.075+step*.12),side=3.1+width/2+.27;
 const scale=Math.min(1,(8.1-.30-side)/2.30);
 petYard.x=z.x+side;petYard.y=z.y+2.7-1.15*scale;petYard.scale=scale;return petYard
}
const returnZone={name:'В усадьбу',kind:'return',label:'← В усадьбу',x:0,y:0};
let district='estate';
function expansionStatus(){return window.TF2EstateBridge?.expansionStatus?.()||{unlocked:sampleFarm().zoneCount>=600,purchased:typeof expansionOpen==='function'&&expansionOpen(),coins:sampleFarm().coins,cost:100000}}
function changeDistrict(next){
 if(next==='zarechye'){
  const status=expansionStatus();if(!status.unlocked){alert('Заречье открывается на 600 уровне усадьбы.');return}
  if(!status.purchased){if(!confirm('Купить территорию «Заречье» за 100 000 монет?'))return;const result=window.TF2EstateBridge?.buyExpansion?.();if(!result?.ok){alert(result?.error||'Не удалось купить территорию');return}}
 }
 if(interiorActive)closeInterior();
 if(layoutMode)setLayoutMode(false);
 district=next;selectedZone=null;pointer.clear();gesture=null;layoutPicked=null;layoutDrag=null;
 rebuildWorld(true);reset();refreshViewData();renderOnce();
}
const winterZone={name:'Новогодний ивент',kind:'winter',x:0,y:0,label:'🎄 Новогодняя ёлка'};
const loveZone={name:'День всех влюблённых',kind:'love',x:0,y:0,label:'💘 Купидон'};
function loveActive(){return window.TF2SeasonalBridge?.active?.()===true}
function winterActive(){return window.TF2HolidayBridge?.active?.()===true}
let visibleZones=[],worldCols=3,worldRows=2,worldSignature='';
// Preserve assigned building lots in the farm save. Unlocked buildings fill free lots.
function rebuildWorld(force=false){
 if(district==='zarechye'&&(!expansionStatus().purchased||!expansionStatus().unlocked))district='estate';
 const secondary=district==='zarechye',active=(secondary?zarechyeZones:ZONES).filter(z=>availableZone(z)||buildableZone(z));
 if(!secondary){if(detectiveUnlocked())active.push(detectiveZone);if(winterActive())active.push(winterZone);if(loveActive())active.push(loveZone);const festivals=window.TFFestivals?.zones?.()||[];active.push(...festivals)}
 const saved=(secondary?window.TF2EstateBridge?.zarechyeLayout?.():window.TF2EstateBridge?.estateLayout?.())||{};
 const signature=district+'|'+active.map(z=>z.name+':'+(saved[z.name]??'-')).join('|')+'|'+layoutMode;
 if(!force&&signature===worldSignature)return false;
 worldSignature=signature;worldCols=3;
 const used=new Set();
 const place=(z,slot)=>{used.add(slot);z.slot=slot;z.x=5+(slot%worldCols)*11;z.y=5+Math.floor(slot/worldCols)*11};
 // First reserve all saved slots, then put newly unlocked structures in the first empty slot.
 const maxSlot=secondary?3:60;
 for(const z of active){const slot=saved[z.name];if(Number.isInteger(slot)&&slot>=0&&slot<maxSlot&&!used.has(slot))place(z,slot);else z.slot=-1}
 if(secondary)for(const z of active)if(z.slot<0&&!used.has(z.preferred))place(z,z.preferred);
 for(const z of active)if(z.slot<0){let slot=0;while(used.has(slot))slot++;place(z,slot)}
 if(secondary){place(returnZone,3);active.push(returnZone);worldRows=2}
 else{const highest=Math.max(0,...used);worldRows=Math.max(1,Math.ceil(active.length/worldCols),Math.floor(highest/worldCols)+1);if(layoutMode&&worldRows<20&&used.size===worldRows*worldCols)worldRows++}
 WORLD_X=5+(worldCols-1)*11+10;WORLD_Y=5+(worldRows-1)*11+10;
 visibleZones=active;
 return true
}
function layoutNotice(message){const label=overlay.querySelector('#tf2LayoutNotice');if(label)label.textContent=message}
function setLayoutMode(next){
 layoutMode=!!next;layoutPicked=null;layoutDrag=null;
 const button=overlay.querySelector('#tf2LayoutEdit');button.classList.toggle('active',layoutMode);button.setAttribute('aria-pressed',String(layoutMode));button.textContent=layoutMode?'✓ Готово':'✥ Расставить';
 overlay.querySelector('#tf2LayoutNotice').hidden=!layoutMode;
 overlay.querySelector('#tf2LayoutReset').hidden=!layoutMode;
 layoutNotice('Выбери постройку и нажми на участок: можно поменять здания местами или занять свободный участок.');
 rebuildWorld(true);renderOnce()
}
function worldAt(e){
 const r=scene.getBoundingClientRect(),sc=view.zoom*fitScale(r.width,r.height);
 const px=(e.clientX-r.left-r.width*.5-view.x)/sc,py=(e.clientY-r.top-r.height*.49-view.y)/sc;
 const rx=(py/HALF_Y+px/HALF_X)/2,ry=(py/HALF_Y-px/HALF_X)/2,c=Math.cos(view.yaw),sn=Math.sin(view.yaw);
 return {x:rx*c+ry*sn+WORLD_X/2,y:-rx*sn+ry*c+WORLD_Y/2}
}
function lotAt(e){
 const hit=pickZone(e);if(hit&&layoutPicked?.name!==hit.name)return hit.slot;
 const p=worldAt(e),col=Math.floor((p.x-3)/11),row=Math.floor((p.y-3)/11);
 return col>=0&&col<worldCols&&row>=0&&row<worldRows?row*worldCols+col:-1
}
function moveLot(source,slot){
 if(!source||source.kind==='return'||slot<0||slot>=(district==='zarechye'?3:60)||source.slot===slot)return false;
 const slots=Object.fromEntries(visibleZones.filter(z=>z.kind!=='return').map(z=>[z.name,z.slot]));
 const occupant=visibleZones.find(z=>z.slot===slot);if(occupant)slots[occupant.name]=source.slot;
 slots[source.name]=slot;
 const result=district==='zarechye'?window.TF2EstateBridge?.saveZarechyeLayout?.(slots):window.TF2EstateBridge?.saveEstateLayout?.(slots);
 if(!result?.ok){layoutNotice(result?.error||'Не удалось сохранить расположение');return false}
 layoutPicked=null;rebuildWorld(true);layoutNotice('Расположение сохранено. Выбери следующую постройку.');renderOnce();return true
}
function layoutTap(e){
 const z=pickZone(e);
 if(layoutPicked){const slot=lotAt(e);if(slot===layoutPicked.slot){layoutPicked=null;layoutNotice('Выбери постройку.')}else if(slot>=0)moveLot(layoutPicked,slot);return}
 const p=worldAt(e),slot=Math.floor((p.y-3)/11)*worldCols+Math.floor((p.x-3)/11);
 const chosen=z||visibleZones.find(x=>x.slot===slot);
 if(chosen&&chosen.kind!=='return'){layoutPicked=chosen;layoutNotice(chosen.label+': выбери новый участок или перетащи постройку.')}
}
let selectedZone=null,dragged=false,downPosition=null;
let interiorActive=false,originalPositions=new Map();
let touchMode='pan',gesture=null,ignoreTap=false,mouseButton=0;
function position(e){return {x:e.clientX,y:e.clientY}}
function touchGesture(){const a=[...pointer.values()];if(a.length<2)return null;return {cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,dist:Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y),angle:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)}}
function setTouchMode(mode){touchMode=mode;const a=overlay.querySelector('#tf2ModePan'),b=overlay.querySelector('#tf2ModeRotate');if(a){a.classList.toggle('active',mode==='pan');a.setAttribute('aria-pressed',String(mode==='pan'))}if(b){b.classList.toggle('active',mode==='rotate');b.setAttribute('aria-pressed',String(mode==='rotate'))}}
function buildableZone(z){return !!z&&!!window.TF2EstateBridge?.zoneStatus?.(z.name)?.buildable}
function availableZone(z){
 if(!z)return false;
 if(z.kind==='pets')return petUnlocked()&&district==='estate';
 if(z.kind==='detective')return detectiveUnlocked()&&district==='estate';
 if(z.kind==='return')return district==='zarechye';
 if(z.kind==='expansion')return expansionStatus().unlocked;
 if(z.kind==='winter')return winterActive();
 if(z.kind==='love')return loveActive();
 if(window.TFFestivals?.isZone(z))return window.TFFestivals.zoneActive(z);
 const bridge=window.TF2EstateBridge;
 try{
  if(bridge&&typeof bridge.zoneStatus==='function')return !!bridge.zoneStatus(z.name).open;
  if(z.name==='garage')return true;
  if(z.kind==='expansion')return typeof expansionOpen==='function'&&expansionOpen();
  return typeof zoneOpen==='function'&&!!zoneOpen(z.name)
 }catch(e){console.warn('TF2 zone state:',z.name,e);return false}
}
function hill(x,y,color='#607c63'){
 boxIso(x,y,2,2,14,color,'#4e674f','#677a60');
 const a=iso(x-.3,y-.3,14),b=iso(x+1,y+1,60),d=iso(x+2.3,y+2.3,14);
 pPath([a,b,d],'#88967e','#65735f',2)
}

function lockedBuilding(z){
 const x=z.x,y=z.y;
 // All unopened locations have the same neat solid-grey house, not a faded unfinished model.
 const w=3.25,d=3.1,h=45;
 ellipseAt(x+1.6,y+1.6,64,21,'#2b43395a');
 boxIso(x-.12,y-.12,w+.24,d+.24,6,'#a5a9a9','#6e7477','#888d8d');
 boxIso(x,y,w,d,h,'#b5b9b8','#858d8d','#989fa0',6);
 roofIso(x,y,w,d,h+6,25,'#747c80');
 wallDetail(x,y,w,d,h,'#61686d');
 textAt(x+w/2,y+d/2,'?','900 24px system-ui','#eceff0');
}

function roundPool(x,y,r,z,fill,side='#758c80',n=12){
 const pts=Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return [x+r*Math.cos(a),y+r*Math.sin(a)]});
 for(let i=0;i<n;i++){
  const p=pts[i],q=pts[(i+1)%n];
  pPath([iso(p[0],p[1],0),iso(q[0],q[1],0),iso(q[0],q[1],z),iso(p[0],p[1],z)],side,'#0002',.6)
 }
 pPath(pts.map(v=>iso(v[0],v[1],z)),fill,'#52695e',1.8)
}
function modelWell(z){
 const x=z.x,y=z.y;
 boxIso(x+.15,y+.2,3,3,4,'#c7c5ad','#8c958a','#abb4a2');
 roundPool(x+1.6,y+1.65,1.08,23,'#304d57','#979c8d');
 roundPool(x+1.6,y+1.65,.83,24,'#377b91','#7d9e9c');
 for(const xx of [x+.55,x+2.55]){
  const a=iso(xx,y+1.65,25),b=iso(xx,y+1.65,77);
  pLine([a,b],'#835f46',5);
 }
 const roofPoints=[[x+.1,y+.15],[x+3.1,y+.15],[x+3.1,y+3.1],[x+.1,y+3.1]];
 const tip=iso(x+1.6,y+1.65,94);
 for(let i=0;i<4;i++){
  const a=roofPoints[i],b=roofPoints[(i+1)%4];
  pPath([iso(...a,76),iso(...b,76),tip],i%2?'#9b624c':'#b77b57','#654739',1)
 }
 const rope=iso(x+1.6,y+1.65,26),top=iso(x+1.6,y+1.65,70);
 pLine([top,rope],'#c1ad81',2);
}
function modelExchange(z){
 const x=z.x,y=z.y;
 // Classic currency-exchange office with a monumental gold coin over the entrance.
 boxIso(x-.2,y-.15,4,3.8,8,'#ccb984','#96835a','#ad9a6d');
 for(let i=0;i<4;i++){
  const xx=x+.18+i*.9;
  boxIso(xx,y+.45,.42,2.4,64,'#dfd0a6','#a99870','#baa882',8)
 }
 boxIso(x-.05,y-.05,3.7,3.65,13,'#b3a576','#8b7954','#a89866',73);
 const p=iso(x+1.8,y+1.9,104);
 ctx.beginPath();ctx.arc(p.x,p.y,17,0,Math.PI*2);ctx.fillStyle='#ffdc7f';ctx.fill();
 ctx.strokeStyle='#8c6930';ctx.lineWidth=3;ctx.stroke();
 ctx.font='900 23px system-ui';ctx.textAlign='center';ctx.fillStyle='#89652e';ctx.fillText('★',p.x,p.y+8)
}
function modelMarket(z){
 const x=z.x,y=z.y;
 boxIso(x-.15,y-.1,4.2,3.9,7,'#bea47a','#957957','#a58a66');
 for(let stall=0;stall<3;stall++){
  const xx=x+.12+stall*1.35;
  boxIso(xx,y+.45,1.19,2.4,24,'#ccb591','#a98764','#b99770',7);
  const c=stall%2?'#dfbc6e':'#c36f55';
  boxIso(xx-.07,y+.35,1.32,2.62,8,c,shadeHex(c,-18),shadeHex(c,-8),33);
  for(let bin=0;bin<3;bin++){
   const p=iso(xx+.27+bin*.28,y+2.9,40);
   ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);
   ctx.fillStyle=['#a94e39','#e1b654','#7da34f'][bin];ctx.fill()
  }
 }
}
function modelTrophy(z){
 const x=z.x,y=z.y;
 boxIso(x-.2,y-.2,4,3.7,10,'#b6ad91','#827c65','#a59b7e');
 for(const [xx,yy] of [[x+.25,y+.15],[x+3.1,y+.15],[x+.25,y+2.95],[x+3.1,y+2.95]]){
  boxIso(xx,yy,.53,.53,67,'#d7c499','#a79570','#bba881',10)
 }
 boxIso(x+.5,y+.5,2.7,2.6,14,'#dbc69c','#b3a27c','#cdb68e',77);
 const p=iso(x+1.85,y+1.75,114);
 ctx.fillStyle='#f3cb6b';ctx.beginPath();ctx.ellipse(p.x,p.y-11,14,18,0,0,Math.PI*2);ctx.fill();
 pLine([{x:p.x-12,y:p.y-8},{x:p.x-24,y:p.y-15},{x:p.x-19,y:p.y+2},{x:p.x-8,y:p.y+5}],'#e1ac50',5);
 pLine([{x:p.x+12,y:p.y-8},{x:p.x+24,y:p.y-15},{x:p.x+19,y:p.y+2},{x:p.x+8,y:p.y+5}],'#e1ac50',5);
 boxIso(x+1.4,y+1.2,.9,.9,11,'#d1a153','#ad823e','#bd9042',99);
}
function modelCollection(z){
 const x=z.x,y=z.y;
 // Open book monument and low archive wing, not a reskinned cottage.
 boxIso(x-.2,y-.2,4,3.7,8,'#b2c3ad','#7e9285','#9eb6a1');
 boxIso(x+.3,y+.45,3.1,2.5,31,'#afc3b6','#738f85','#95afa0',8);
 const p=iso(x+1.85,y+1.75,66);
 pPath([{x:p.x-2,y:p.y},{x:p.x-29,y:p.y-16},{x:p.x-27,y:p.y+9},{x:p.x-2,y:p.y+20}],'#f6ead0','#857760',2);
 pPath([{x:p.x-2,y:p.y},{x:p.x+27,y:p.y-16},{x:p.x+28,y:p.y+9},{x:p.x-2,y:p.y+20}],'#eee0bc','#857760',2);
 pLine([{x:p.x-2,y:p.y},{x:p.x-2,y:p.y+20}],'#b48e63',2);
}
function modelPost(z){
 const x=z.x,y=z.y;
 boxIso(x-.1,y-.1,3.8,3.7,9,'#c9b698','#9b8468','#b6a086');
 boxIso(x+.4,y+.6,2.8,2.55,49,'#c7a687','#986c58','#b89475',9);
 roofIso(x+.4,y+.6,2.8,2.55,58,25,'#a55645');
 const q=iso(x+2,y+2.8,56);
 ctx.save();ctx.translate(q.x,q.y);
 ctx.fillStyle='#f0e2bc';ctx.strokeStyle='#765b47';ctx.lineWidth=2;
 ctx.fillRect(-18,-10,36,23);ctx.strokeRect(-18,-10,36,23);
 pLine([{x:-17,y:-10},{x:0,y:4},{x:17,y:-10}],'#ad8667',2);
 ctx.restore()
}

/* Render the real 3D workshop into the 2.5D map, aligned with iso().
 * The previous curved, low-detail shed and placeholder tank are removed. */
let mapHangarSprite=null,mapHangarLoading=false,mapHangarFailed=false,mapHangarRequest=0;
function disposeMapHangar(){
 mapHangarRequest++;mapHangarLoading=false;
 if(mapHangarSprite){mapHangarSprite.dispose();mapHangarSprite=null}
}
function ensureMapHangar(){
 if(mapHangarSprite||mapHangarLoading||mapHangarFailed||!open||interiorActive)return;
 const request=++mapHangarRequest;mapHangarLoading=true;
 import('/tf2/map-hangar3d.js?v=20261223-progression-v1')
 .then(module=>module.createMapHangarSprite({reducedMotion:prefersReduced,onReady:()=>{if(request===mapHangarRequest)renderOnce()}}))
 .then(sprite=>{
  if(request!==mapHangarRequest){sprite.dispose();return}
  mapHangarLoading=false;
  if(!open||interiorActive){sprite.dispose();return}
  mapHangarSprite=sprite;renderOnce()
 }).catch(err=>{
  if(request!==mapHangarRequest)return;
  console.warn('TankFarm 3D map hangar:',err);mapHangarLoading=false;mapHangarFailed=true;renderOnce()
 })
}
// An accessible emergency outline only if this device cannot create WebGL.
// The old tank model is never shown, even if the GLB fails.
function drawMapHangarFallback(z){
 const x=z.x,y=z.y,w=6.2,d=5.16,h=85;
 boxIso(x-.34,y-.28,7.92,5.72,6,'#a8b0a5','#737c71','#979d93');
 boxIso(x,y,w,d,h,'#788b80','#727e71','#99a69b',6);
 const points=[[x-.16,y-.15],[x+w+.16,y-.15],[x+w+.16,y+d+.15],[x-.16,y+d+.15]];
 const ridge1=iso(x-.16,y+d/2,126),ridge2=iso(x+w+.16,y+d/2,126);
 const faces=[
  {pts:[iso(...points[0],91),iso(...points[1],91),ridge2,ridge1],mid:depth(x+w/2,y),fill:'#849688'},
  {pts:[iso(...points[2],91),iso(...points[3],91),ridge1,ridge2],mid:depth(x+w/2,y+d),fill:'#62786c'},
  {pts:[iso(...points[0],91),iso(...points[3],91),ridge1],mid:depth(x,y+d/2),fill:'#719084'},
  {pts:[iso(...points[1],91),iso(...points[2],91),ridge2],mid:depth(x+w,y+d/2),fill:'#95a79c'}
 ];
 faces.sort((a,b)=>a.mid-b.mid).forEach(f=>pPath(f.pts,f.fill,'#455849',1));
 for(let i=0;i<18;i++){
  const xx=x-.1+(w+.2)*i/17;
  for(const yy of [y-.1,y+d+.1])if(depth(xx,yy)>depth(xx,y+d/2))pLine([iso(xx,yy,92),iso(xx,y+d/2,126)],'#3e584b70',1.25)
 }
 if(depth(x+w,y+d/2)>depth(x,y+d/2)){
  const a=y+d/2-1.15,b=y+d/2+1.15,xx=x+w+.02;
  pPath([iso(xx,a,7),iso(xx,b,7),iso(xx,b,75),iso(xx,a,75)],'#21302b','#a5b2a8',2);
  for(let i=0;i<8;i++)pLine([iso(xx,a,52+i*3),iso(xx,b,52+i*3)],'#8d9c91',1);
  for(const yy of [a,b])pLine([iso(xx+.02,yy,7),iso(xx+.02,yy,30)],'#d6b455',3);
 }
 labelAbove(x+3.1,y+2.6,20,'3D недоступно')
}
function modelHangar(z){
 ensureMapHangar();
 if(mapHangarSprite){
  try{
   const sprite=mapHangarSprite.render(view.yaw,winterActive(),performance.now(),view.pitch,mapSpritePixels(mapHangarSprite.logicalSize,768),window.TF2EstateBridge?.upgradeSummary?.('garage')?.level||0);
   if(sprite){
    const p=iso(z.x+3.2,z.y+2.7,0),s=mapHangarSprite.logicalSize;
    ctx.drawImage(sprite,p.x-s/2,p.y-s/2,s,s);return
   }
  }catch(err){
   console.warn('TankFarm 3D map render:',err);disposeMapHangar();mapHangarFailed=true
  }
 }
 if(mapHangarFailed){drawMapHangarFallback(z);return}
 // No old model is flashed while the new asset is being built.
 const x=z.x,y=z.y;
 rectIso(x-.34,y-.28,7.92,5.72,1,'#929d904f','#667b68');
 labelAbove(x+3.2,y+2.7,12,'Загрузка 3D-ангара…')
}
/* Shared field scene renders the isometric estate and detailed square plot previews.
 * Saved crop timers and field clicks stay owned by the original farm code. */
let fieldRenderer=null,fieldLoading=false,fieldFailed=false,fieldRequest=0,lastFieldSample=0,fieldStates=[],lastFieldInput=-Infinity,lastFieldOverview=-Infinity;
window.TF2FieldInput=()=>{lastFieldInput=performance.now()};
function getPlotVisual(v,tilled,info){
 if(!v)return [tilled?1:0,0];
 const now=typeof cropNow==='function'?cropNow():Date.now();
 const q=typeof info==='function'?info(v.i):{time:120000};
 const p=Math.max(0,Math.min(1,1-(v.end-now)/Math.max(1,v.duration||q.time||120000)));
 const state=p>=1?5:p>=.55?4:p>=.18?3:2;
 const name=typeof crops!=='undefined'?String(crops[v.i]||'').toLowerCase():'';
 const kind=/пшениц|рожь|ов[её]с|ячмен|рис|кукуруз|просо|греч|сорго/.test(name)?0:/морков|картоф|св[её]кл|редис|репа|редьк|батат|лук|чеснок/.test(name)?1:/цвет|ромаш|тюльпан|лаванд|роза|подсолн/.test(name)?2:/томат|помидор|перец|баклажан|клубник|земляник|тыква|арбуз|дыня|огур|кабач/.test(name)?3:/капуст|брокколи|салат/.test(name)?4:Math.abs(Number(v.i)||0)%6;
 return [state,kind]
}
function fieldInInterior(){return open&&interiorActive&&overlay.querySelector('#tf2InteriorName')?.textContent==='Поле'}
function refreshFieldArtwork(){
 if(!fieldInInterior()||!fieldRenderer)return;
 document.querySelectorAll('#tf2InteriorContent [data-plot^="c"]').forEach(d=>{
  const k=d.dataset.plot,i=Number(k.slice(1));
  if(typeof updateFieldPlotArtwork==='function')updateFieldPlotArtwork(d,farm.plots[i],TF2Progression.tilled(farm,k),i)
 })
}
function disposeFieldRenderer(){
 fieldRequest++;fieldLoading=false;
 if(fieldRenderer){fieldRenderer.dispose();fieldRenderer=null}
 lastFieldSample=0;fieldStates=[];
}
function ensureFieldRenderer(){
 if(fieldRenderer||fieldLoading||fieldFailed||!open)return;
 const request=++fieldRequest;fieldLoading=true;
 import('/tf2/field3d.js?v=20261223-visual-v1')
 .then(module=>module.createFieldRenderer({reducedMotion:prefersReduced}))
 .then(renderer=>{
  if(request!==fieldRequest||!open){renderer.dispose();return}
  fieldRenderer=renderer;fieldLoading=false;refreshFieldArtwork();renderOnce()
 }).catch(err=>{
  if(request!==fieldRequest)return;
  console.warn('TankFarm 3D field:',err);fieldLoading=false;fieldFailed=true;const c=overlay.querySelector('.tf2FieldOverview');if(c)c.hidden=true;renderOnce()
 })
}
window.TF2FieldArtworkKey=(v,tilled,info,index)=>{
 if(!fieldInInterior()||!fieldRenderer)return null;
 const [state,kind]=getPlotVisual(v,tilled,info);
 return ['3d',fieldRequest,state,kind,window.TF2EstateBridge?.field?.().level||0,!!window.TF2EstateBridge?.fertileBed?.(index)].join(':')
};
window.TF2FieldArtwork=(v,tilled,info,index)=>{
 if(!fieldInInterior())return null;
 ensureFieldRenderer();if(!fieldRenderer)return null;
 try{
  const [state,kind]=getPlotVisual(v,tilled,info);
  const image=fieldRenderer.tileImage(state,kind,window.TF2EstateBridge?.field?.().level||0,!!window.TF2EstateBridge?.fertileBed?.(index));
  return image?'<image href="'+image+'" x="0" y="0" width="240" height="145" preserveAspectRatio="xMidYMid meet"/>':null;
 }catch(err){console.warn('TankFarm field artwork:',err);disposeFieldRenderer();fieldFailed=true;return null}
};
function currentFieldStates(now){
 if(now-lastFieldSample>400||!fieldStates.length){
  const plots=sampleFarm().plots;
  fieldStates=Array.from({length:Math.min(12,plots.length)},(_,i)=>[...getPlotVisual(plots[i],TF2Progression.tilled(farm,'c'+i),cropInfo),window.TF2EstateBridge?.field?.().level||0,!!window.TF2EstateBridge?.fertileBed?.(i)]);
  lastFieldSample=now;
 }
 return fieldStates;
}
window.TF2MountFieldUpgrade=side=>{if(fieldInInterior()&&typeof tf2UpgradePanel==='function')tf2UpgradePanel(side,'field')};
window.TF2MountFieldOverview=board=>{
 if(!fieldInInterior())return;
 const canvas=document.createElement('canvas');
 canvas.className='tf2FieldOverview';canvas.width=1280;canvas.height=780;
 canvas.setAttribute('aria-label','Трёхмерный вид поля с работающим трактором');
 board.append(canvas);ensureFieldRenderer()
};
function drawFieldOverview(){
 if(!fieldRenderer)return;
 const now=performance.now();
 if(now-lastFieldInput<260||now-lastFieldOverview<100)return;
 lastFieldOverview=now;
 const canvas=overlay.querySelector('.tf2FieldOverview');if(!canvas)return;
 try{
  const area=canvas.getBoundingClientRect();
  const viewport=overlay.querySelector('#tf2InteriorContent')?.getBoundingClientRect();
  if(viewport&&(area.bottom<=viewport.top||area.top>=viewport.bottom))return;
  const states=currentFieldStates(now),upgrade=window.TF2EstateBridge?.field?.().level||0,winter=winterActive();
  const pixels=Math.min(1600,Math.max(800,Math.round((canvas.clientWidth||640)*Math.min(devicePixelRatio||1,2))));
  const key=JSON.stringify(states)+'|'+upgrade+'|'+winter+'|'+pixels+'|'+(!prefersReduced&&upgrade>=3?Math.floor(now/100):0);
  if(canvas.lastFieldKey===key)return;
  const image=fieldRenderer.renderMap(.30,winter,states,now,upgrade,undefined,pixels);
  if(!image)return;
  const g=canvas.getContext('2d'),r=image.width/640;g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,125*r,640*r,390*r,0,0,canvas.width,canvas.height);
  canvas.lastFieldKey=key
 }catch(err){console.warn('TankFarm 3D field overview:',err);disposeFieldRenderer();fieldFailed=true;canvas.hidden=true}
}
function modelField(z){
 ensureFieldRenderer();
 if(fieldRenderer){
  try{
   const now=performance.now();
   const image=fieldRenderer.renderMap(view.yaw,winterActive(),currentFieldStates(now),now,window.TF2EstateBridge?.field?.().level||0,view.pitch,mapSpritePixels(fieldRenderer.logicalSize,640));
   if(image){const p=iso(z.x+3.1,z.y+2.8),size=fieldRenderer.logicalSize;ctx.drawImage(image,p.x-size/2,p.y-size/2,size,size);return}
  }catch(err){console.warn('TankFarm field map render:',err);disposeFieldRenderer();fieldFailed=true}
 }
 // No WebGL fallback still shows the owned beds instead of fictional crops.
 boxIso(z.x-.2,z.y-.2,6.2,5.5,5,'#8baa63','#786346','#886d4b');
 const plots=sampleFarm().plots;
 for(let i=0;i<Math.min(12,plots.length);i++)cropPlot(z.x+.55+i%4*1.22,z.y+.5+Math.floor(i/4)*1.25,plots[i],i)
 if(!fieldFailed)labelAbove(z.x+3.1,z.y+2.8,14,'Загрузка 3D-поля…');
}

function modelWinterTree(z){
 const x=z.x+1.9,y=z.y+1.8,p=iso(x,y,0);
 ellipseAt(x,y,53,19,'#d7e9f2');
 boxIso(x-.18,y-.18,.36,.36,20,'#886749','#65513b','#75583f',0);
 for(const [height,width,color] of [[34,31,'#255c51'],[51,27,'#287a61'],[68,22,'#419579'],[84,16,'#55ac86']]){
  const base=iso(x,y,height-10),tip=iso(x,y,height+31);
  pPath([{x:base.x-width,y:base.y+9},{x:tip.x,y:tip.y},{x:base.x+width,y:base.y+9}],color,'#225444',1.8)
 }
 const tip=iso(x,y,123);
 ctx.fillStyle='#ffe79d';ctx.font='bold 23px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',tip.x,tip.y);
 const icons=['#f5c055','#e55c66','#7de6ff','#f2d478','#ea9bdb'];
 for(let i=0;i<12;i++){
  const h=30+(i%4)*19,px=(Math.sin(i*2.7)*13)*(1-h/170),q=iso(x,y,h);
  ctx.beginPath();ctx.arc(q.x+px,q.y,2.7,0,Math.PI*2);ctx.fillStyle=icons[i%icons.length];ctx.fill()
 }
 const level=window.TF2HolidayBridge?.level?.()||1;
 labelAbove(x,y,146,'🎄 Ёлка · уровень '+level);
}

function modelCupid(z){
 const x=z.x+1.85,y=z.y+1.8,p=iso(x,y,103);
 ellipseAt(x,y,52,19,'#e8c1d9');
 const a=iso(x,y,46);
 ctx.save();ctx.translate(a.x,a.y);
 ctx.fillStyle='#ffcee4';ctx.strokeStyle='#c9719d';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,17);ctx.bezierCurveTo(-74,-28,-35,-58,0,-29);ctx.bezierCurveTo(35,-58,74,-28,0,17);ctx.fill();ctx.stroke();
 ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.fillText('🏹',0,-20);
 ctx.restore();
 labelAbove(x,y,135,'💘 Купидон · уровень '+(window.TF2SeasonalBridge?.level?.()||1));
}
// Real 3D architecture and freely placeable interior furniture.
let houseRenderer=null,houseLoading=false,houseFailed=false,houseRequest=0,roomController=null,exteriorController=null;
function houseInInterior(){return open&&interiorActive&&overlay.querySelector('#tf2InteriorName')?.textContent==='Дом'}
function houseInfo(){return window.TF2EstateBridge?.houseVisual?.()||{stage:1,type:0,step:0,name:'Ветхий барак',wall:'#79644c',roof:'#51483b'}}
function disposeRoom(){if(roomController){roomController.dispose();roomController=null}}
function disposeHouseExterior(){if(exteriorController){exteriorController.dispose();exteriorController=null}}
function disposeHouseRenderer(){houseRequest++;houseLoading=false;disposeRoom();disposeHouseExterior();if(houseRenderer){houseRenderer.dispose();houseRenderer=null}}
function fillHouseVisuals(){
 if(!houseInInterior()||!houseRenderer)return;
 const info=houseInfo();
 const door=overlay.querySelector('[data-tf2-house-exterior]');
 if(door){
  if(exteriorController?.host!==door){disposeHouseExterior();disposeRoom();
   // Entering is now a separate button: dragging, scrolling or tapping the viewer never opens the interior.
   door.onclick=null;door.onkeydown=null;door.removeAttribute('tabindex');door.style.cursor='auto';door.classList.add('tf2OrbitHost');
   exteriorController=houseRenderer.mountExterior(door,info,winterActive());door.classList.remove('tf2ArtPending')
  }
 }else disposeHouseExterior();
 const room=overlay.querySelector('[data-tf2-room]');
 if(room?.roomItems){
  if(roomController?.host!==room){disposeRoom();room.replaceChildren();
   const bridge=window.TF2EstateBridge,positions=bridge?.roomLayout?.()||{},count=bridge?.rooms?.().count||1,active=room.activeRoom||1;
   const items=room.roomItems.filter(it=>it.level>0&&(positions[it.name]?.room||1)===active);
   roomController=houseRenderer.mountRoom(room,info,items,positions,(name,pose)=>bridge?.saveRoomItem?.(name,pose),{room:active,count,repair:repairs=>bridge?.repairRoom?.(repairs),transfer:(name,to)=>bridge?.moveRoomItem?.(name,to)})
  }
 }else disposeRoom();
 for(const pic of overlay.querySelectorAll('[data-tf2-furniture]')){
  if(pic.dataset.ready==='yes')continue;
  const [i,n,t]=pic.dataset.tf2Furniture.split(':').map(Number);
  const src=houseRenderer.card(i,n,t);if(src){const im=document.createElement('img');im.src=src;im.alt='';im.className='tf2FurniturePreview';pic.replaceChildren(im);pic.dataset.ready='yes'}
 }
}
function ensureHouse(){
 if(houseRenderer||houseLoading||houseFailed||!open)return;
 houseLoading=true;const request=++houseRequest;
 import('/tf2/house3d.js?v=20261223-progression-v1').then(m=>m.createHouseRenderer()).then(r=>{
  if(request!==houseRequest||!open){r.dispose();return}houseLoading=false;houseRenderer=r;try{fillHouseVisuals()}catch(e){console.warn('TankFarm house preview:',e)}renderOnce()
 }).catch(e=>{if(request!==houseRequest)return;houseLoading=false;houseFailed=true;console.warn('TankFarm house 3D:',e);for(const host of overlay.querySelectorAll('.tf2ArtPending'))host.textContent='Не удалось загрузить 3D-дом. Обновите страницу.';renderOnce()})
}
window.TF2MountHouseExterior=door=>{if(!houseInInterior())return;door.dataset.tf2HouseExterior='1';door.classList.add('tf2ArtPending');door.replaceChildren();door.textContent=houseFailed?'Не удалось загрузить 3D-дом. Обновите страницу.':'Загрузка 3D-дома…';ensureHouse();if(houseRenderer)queueMicrotask(()=>{if(door.isConnected)fillHouseVisuals()})};
window.TF2MountRoom=(parent,stage,data,items,active=1)=>{
 if(!houseInInterior())return;disposeRoom();disposeHouseExterior();const host=document.createElement('div');host.dataset.tf2Room='1';host.className='tf2RoomHost';host.activeRoom=active;host.roomItems=items.map((name,index)=>({name,index,level:Math.max(0,Math.min(5,Number(data[name])||0))}));host.textContent='Загрузка 3D-интерьера…';parent.append(host);ensureHouse();if(houseRenderer)queueMicrotask(()=>{if(host.isConnected)fillHouseVisuals()})
};
window.TF2MountFurnitureCard=(pic,i,n,t)=>{if(!houseInInterior()||!n)return;pic.dataset.tf2Furniture=[i,n,t].join(':');ensureHouse();if(houseRenderer)queueMicrotask(()=>{if(pic.isConnected)fillHouseVisuals()})};
function modelHouse(z){
 ensureHouse();
 if(houseRenderer){try{const img=houseRenderer.exterior(houseInfo(),view.yaw,winterActive(),view.pitch,mapSpritePixels(houseRenderer.logicalSize,768));if(img){const p=iso(z.x+3.1,z.y+2.7),d=houseRenderer.logicalSize;ctx.drawImage(img,p.x-d/2,p.y-d/2,d,d);return}}catch(e){console.warn('TankFarm house map:',e);disposeHouseRenderer();houseFailed=true}}
 if(houseFailed)modelBuilding(z,{w:3.7,d:3.3,h:71,wall:'#dec6a6',roof:'#b76851',style:'cottage'});
 else {rectIso(z.x,z.y,6.6,5.7,1,'#91a677','#607b51');labelAbove(z.x+3.1,z.y+2.7,12,'Загрузка дома…')}
}


const estateArtKinds=new Set(['garden','market','animal','exchange','well','pond','factory','mine','trophy','collection','dig','travel','winter','love','fisher','security','computer','expansion','return','detective']);
let estateArt=null,estateArtLoading=false,estateArtFailed=false,estateArtRequest=0,estateCardRAF=0;
function disposeEstateArt(){estateArtRequest++;estateArtLoading=false;if(estateArt){estateArt.dispose();estateArt=null}if(estateCardRAF)cancelAnimationFrame(estateCardRAF);estateCardRAF=0}
function ensureEstateArt(){
 if(estateArt||estateArtLoading||estateArtFailed||!open)return;
 estateArtLoading=true;const request=++estateArtRequest;import('/tf2/estate-art3d.js?v=20261223-unique-v2').then(m=>m.createEstateArt()).then(r=>{
  if(request!==estateArtRequest||!open){r.dispose();return}estateArt=r;estateArtLoading=false;queueEstateCards();renderOnce();
  for(let svg of overlay.querySelectorAll('[data-plot^="t"]')){let i=Number(svg.dataset.plot.slice(1));if(!Number.isFinite(i))continue;let node=svg.querySelector('svg');if(node)node.innerHTML=plotArt(farm.trees[i],farm.tilled?.['t'+i],true,treeInfo)}
 }).catch(e=>{if(request!==estateArtRequest)return;estateArtLoading=false;estateArtFailed=true;console.warn('TankFarm estate artwork',e);for(let c of overlay.querySelectorAll('.tf2ZoneOverview'))c.hidden=true})
}
function modelEstateArt(z){
 ensureEstateArt();if(!estateArt)return false;
 try{const d=10.8*31*Math.SQRT2,img=estateArt.render(z.kind,view.yaw,{...(window.TFFestivals?.isZone(z)?window.TFFestivals.visualState?.(z.kind):z.kind==='detective'?{level:Math.max(1,Math.min(6,Number(farm.detective?.level)||1))}:window.TF2EstateBridge?.visualZone?.(z.kind)||{}),winter:winterActive()},prefersReduced?0:performance.now(),false,view.pitch,mapSpritePixels(d));
 const p=iso(z.x+3.1,z.y+2.8);ctx.drawImage(img,p.x-d/2,p.y-d/2,d,d);return true}catch(e){console.warn('TankFarm estate map',e);return false}
}
window.TF2FestivalPreview=(kind,state,canvas,t=0)=>{ensureEstateArt();if(!estateArt)return false;const img=estateArt.render('festival-'+kind,0,state,t,true,undefined,Math.max(640,canvas.width)),g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);const ratio=Math.min(canvas.width/img.width,canvas.height/img.height),w=img.width*ratio;g.drawImage(img,(canvas.width-w)/2,(canvas.height-w)/2,w,w);return true};
window.TF2MountZoneOverview=(parent,kind,override)=>{
 if(!open||(!interiorActive&&!kind.startsWith('festival-')))return;let c=document.createElement('canvas');c.width=1280;c.height=920;c.className='tf2ZoneOverview';c.dataset.zoneKind=kind;c.zoneOverride=override;c.setAttribute('aria-label','Трёхмерная сцена');parent.append(c);if(kind==='collection'){c.style.cursor='pointer';c.setAttribute('aria-label','Полки библиотеки — нажмите на нужную полку');c.addEventListener('click',e=>{let r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*520,y=(e.clientY-r.top)/r.height*430+45;let nearest=(c.shelfHits||[]).map(h=>({...h,d:Math.hypot((h.x-x)*.9,h.y-y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<70)window.TF2ChooseLibraryGroup?.(nearest.id)})}ensureEstateArt();if(estateArt)queueMicrotask(()=>{if(c.isConnected)drawEstateOverviews()})
};
function drawEstateOverviews(){
 if(!estateArt)return;for(let c of overlay.querySelectorAll('.tf2ZoneOverview')){
  try{const state={...(window.TF2EstateBridge?.visualZone?.(c.dataset.zoneKind)||{}),...(c.zoneOverride||{})},now=prefersReduced?0:performance.now(),key=JSON.stringify(state)+'|'+c.clientWidth+'|'+((Number(state.upgradeLevel)||0)<5&&['well','exchange','winter','love','travel','trophy','collection','enterprise','mine'].includes(c.dataset.zoneKind)?0:Math.floor(now/65));if(c.lastArtKey===key)continue;
  const pixels=Math.min(1600,Math.max(800,Math.round((c.clientWidth||640)*Math.min(devicePixelRatio||1,2))));const image=estateArt.render(c.dataset.zoneKind,.14,state,now,true,undefined,pixels),g=c.getContext('2d');const r=image.width/520;c.width=Math.round(pixels);c.height=Math.round(pixels*460/640);g.imageSmoothingQuality='high';g.clearRect(0,0,c.width,c.height);g.drawImage(image,0,45*r,520*r,430*r,0,0,c.width,c.height);c.shelfHits=image.shelves||[];c.lastArtKey=key;
  }catch(e){console.warn('TankFarm interior artwork',e);c.hidden=true}
 }
}
window.TF2MountAssetIcon=(parent,type,descriptor)=>{
 if(!open||!interiorActive)return;let img=document.createElement('img');img.className='tf2AssetIcon';img.alt=descriptor.name||'';img.assetDescriptor=descriptor;img.dataset.assetKind=type;parent.prepend(img);ensureEstateArt();queueEstateCards()
};
function queueEstateCards(){
 if(!estateArt||estateCardRAF)return;estateCardRAF=requestAnimationFrame(()=>{
 estateCardRAF=0;let items=[...overlay.querySelectorAll('img[data-asset-kind]:not([src])')];let visible=items.filter(i=>{let r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight+500});
 for(let i of visible.slice(0,1)){try{i.src=estateArt.card(i.dataset.assetKind,i.assetDescriptor)}catch(e){console.warn('TankFarm asset artwork:',i.assetDescriptor,e);i.hidden=true;i.removeAttribute('data-asset-kind')}}
 if(visible.length>1)queueEstateCards()
 })
}
window.TF2OrchardArtwork=descriptor=>{
 if(!open||!interiorActive)return null;ensureEstateArt();if(!estateArt)return null;
 try{let image=estateArt.card('tree',descriptor);return '<image href="'+image+'" x="0" y="0" width="240" height="145" preserveAspectRatio="xMidYMid meet"/>'}catch(e){return null}
};
document.addEventListener('scroll',()=>{if(open&&interiorActive)queueEstateCards()},true);
function modelPetYard(q){
 const lv=Math.max(1,Math.min(10,Number(farm?.estatePets?.home)||1)),s=q.scale;
 const x=a=>q.x+a*s,y=a=>q.y+a*s;
 boxIso(x(-.2),y(-.2),2.50*s,2.45*s,3,'#babc93','#8c9a70','#aec28b');
 modelBuilding(q,{w:(1.04+lv*.095)*s,d:(1.0+lv*.055)*s,h:(19+lv*2)*s,wall:lv>=5?'#d8cbb1':'#ba946b',roof:lv>=7?'#597973':'#965e4c'});
 if(lv>=3){
  for(let i=0;i<5;i++){boxIso(x(i*.46),y(2.05),.08*s,.08*s,18*s,'#d7c6a5','#aa9878','#cabc9d');boxIso(x(2.15),y(i*.44),.08*s,.08*s,18*s,'#d7c6a5','#aa9878','#cabc9d')}
  pLine([iso(x(0),y(2.1),13*s),iso(x(2.18),y(2.1),13*s)],'#d7c5a6',3);
  pLine([iso(x(2.15),y(0),13*s),iso(x(2.15),y(2.1),13*s)],'#d7c5a6',3)
 }
 if(lv>=4)boxIso(x(1.42),y(1.55),.51*s,.51*s,12*s,'#b98c65','#a27552','#c2a887');
 labelAbove(x(1.2),y(1.15),63+lv*2,'Питомцы · '+lv)
}
function miniBuilding(z){
 const x=z.x,y=z.y,kind=z.kind,locked=!availableZone(z);
 ctx.save();
 if(selectedZone===z)ellipseAt(x+1.6,y+1.7,74,25,'#ffe28b8c');
 if(locked){lockedBuilding(z);labelAbove(x+1.6,y+1.6,100,z.label+' · Строить');ctx.restore();return;}
 if(window.TFFestivals?.isZone(z)){if(!modelEstateArt(z)){const p=iso(x+3.1,y+2.8,32);window.TFFestivals.drawMap(ctx,z,p.x,p.y)}}
 else if(estateArtKinds.has(kind)&&modelEstateArt(z)){}
 else if(kind==='love'){modelCupid(z)}
 else if(kind==='winter'){modelWinterTree(z)}
 else if(kind==='garage'){modelHangar(z)}
 else if(kind==='house'){
  if(!petUnlocked())modelHouse(z);
  else{const q=yardOf(z),behind=depth(q.x+1.15*q.scale,q.y+1.02*q.scale)<depth(z.x+3.1,z.y+2.7);
   if(behind){modelPetYard(q);modelHouse(z)}else{modelHouse(z);modelPetYard(q)}
  }
 }
 else if(kind==='garden'){
  boxIso(x-.25,y-.25,4.4,4,5,'#b6ad89','#968d73','#a9a182');
  for(let i=0;i<6;i++)tree(x+.35+(i%3)*1.3,y+.45+Math.floor(i/3)*1.4,.8,i)
 }else if(kind==='field'){
  modelField(z)
 }else if(kind==='pond'||kind==='fisher'){
  boxIso(x-.18,y-.18,4.4,3.55,5,'#b9d1c5','#6a9c9b','#92b5ad');
  for(let a=0;a<4;a++)for(let b=0;b<3;b++)rectIso(x+a,y+b,1,1,6,(a+b)%2?'#4daabb':'#7fcbd0','#4b9da7');
  if(kind==='fisher')modelBuilding({x:x+2,y:y+1.7},{w:1.75,d:1.5,h:24,wall:'#b7aa85',roof:'#a25c44'})
 }else if(kind==='animal'){
  boxIso(x-.2,y-.2,4.2,3.9,5,'#a4bf83','#7b9761','#8da56e');
  modelBuilding({x:x+.15,y:y+.2},{w:2.6,d:1.7,h:28,wall:'#cfb590',roof:'#9f5c46'});
  for(let i=0;i<3;i++){const p=iso(x+.6+i*.8,y+2.6,10);ctx.beginPath();ctx.ellipse(p.x,p.y-4,7,5,0,0,Math.PI*2);ctx.fillStyle=['#ece4d6','#d7bea0','#fff2d6'][i];ctx.fill()}
 }else if(kind==='mine'){
  boxIso(x-.2,y-.2,4,3.9,7,'#aaa694','#767970','#8b8e82');
  modelBuilding({x:x+.5,y:y+.4},{w:2.5,d:2.5,h:35,wall:'#9f9e96',roof:'#686a68',style:'stone'});
  const entrance=iso(x+1.7,y+3,10);ctx.fillStyle='#323f3b';ctx.beginPath();ctx.arc(entrance.x,entrance.y-7,14,Math.PI,0);ctx.lineTo(entrance.x+14,entrance.y+8);ctx.lineTo(entrance.x-14,entrance.y+8);ctx.closePath();ctx.fill();
 }else if(kind==='dig'){
  boxIso(x-.2,y-.2,4.25,4,7,'#ccb78e','#ad926c','#baa17e');
  modelBuilding({x:x+.35,y:y+.3},{w:3,d:2.7,h:27,wall:'#b8a78c',roof:'#7b715a'});
  textAt(x+1.8,y+2.3,'⚒','800 23px system-ui','#e7e0c3')
 }else if(kind==='well'){
  modelWell(z)
 }else if(kind==='factory'){
  modelBuilding(z,{w:3.8,d:3.4,h:65,wall:'#c0b79b',roof:'#a46d52',style:'flat'});
  const p=iso(x+2.6,y+2.1,100);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(clock*.24);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);pPath([{x:-4,y:0},{x:-9,y:-32},{x:9,y:-32},{x:4,y:0}],'#edddb5','#8b765d',1)}ctx.restore()
 }else if(kind==='market'){
  modelMarket(z)
 }else if(kind==='travel'){
  modelBuilding(z,{w:3.75,d:3.2,h:54,wall:'#bad4d0',roof:'#5b92a4'});
  textAt(x+1.7,y+1.5,'✈','900 24px system-ui','#f0f9f8');
 }else if(kind==='trophy'){
  modelTrophy(z)
 }else if(kind==='collection'){
  modelCollection(z)
 }else if(kind==='exchange'){
  modelExchange(z)
 }else if(kind==='security'){
  modelBuilding(z,{w:3.3,d:3.2,h:64,wall:'#b1b8ab',roof:'#65786c',style:'tower'});
  textAt(x+1.6,y+1.5,'🛡','800 22px system-ui');
 }else if(kind==='computer'){
  modelBuilding(z,{w:3.4,d:3.1,h:65,wall:'#aecbd0',roof:'#5d859e',style:'flat'});
  textAt(x+1.6,y+1.6,'⌘','900 24px system-ui','#e4fbff');
 }else if(kind==='expansion'){
  modelBuilding(z,{w:3.4,d:3.2,h:40,wall:'#d7c99f',roof:'#8f9b63'});
  textAt(x+1.6,y+1.7,'➜','900 25px system-ui','#f5e5bb');
 }else if(kind==='detective'){modelBuilding(z,{w:3.4+Math.min(2,(Number(farm.detective?.level)||1)*.25),d:2.9,h:48+(Number(farm.detective?.level)||1)*10,wall:'#a0a9a2',roof:'#40595b'});boxIso(x+.9,y+2.62,1.8,.22,29,'#c7c9b8','#8e9388','#acb4ab');textAt(x+1.7,y+3.1,'ДЕЛА','800 11px system-ui','#eadbb1')}else if(kind==='tasks'){
  modelBuilding(z,{w:3.35,d:3.2,h:43,wall:'#d3c7b2',roof:'#776793'});
  textAt(x+1.6,y+1.4,'✓','900 24px system-ui','#f3e7d6');
 }else if(kind==='mail'){
  modelPost(z);
 }else{
  modelBuilding(z,{w:3.7,d:3.3,h:kind==='house'?71:49,wall:'#dec6a6',roof:sampleFarm().house>10?'#895449':'#b76851',style:'cottage'});
 }
 if(estateArt&&kind==='winter')labelAbove(x+3.1,y+2.8,180,'🎄 Ёлка · '+(window.TF2HolidayBridge?.level?.()||1));if(estateArt&&kind==='love')labelAbove(x+3.1,y+2.8,160,'💘 Купидон · '+(window.TF2SeasonalBridge?.level?.()||1));
 if(kind!=='winter'&&kind!=='love')labelAbove(x+(kind==='garage'?3.2:kind==='field'||kind==='house'||(estateArtKinds.has(kind)||kind.startsWith('festival-'))?3.1:1.7),y+(kind==='garage'?2.7:kind==='field'||kind==='house'||(estateArtKinds.has(kind)||kind.startsWith('festival-'))?2.8:1.6),kind==='garage'?145:kind==='field'?105:kind==='factory'?165:kind==='well'?112:kind==='trophy'?190:kind==='exchange'?132:(estateArtKinds.has(kind)||kind.startsWith('festival-'))?155:kind==='house'?Math.min(240,118+houseInfo().type*3.8):112,z.label);
 ctx.restore()
}
let terrainRenderer=null,terrainLoad=false,terrainFailed=false,terrainRequest=0;
function ensureTerrain(){
 if(terrainRenderer||terrainLoad||terrainFailed||!open)return;
 terrainLoad=true;const request=++terrainRequest;
 import('/tf2/terrain3d.js?v=20261222-night-v1').then(m=>m.createTerrainRenderer()).then(r=>{
  if(request!==terrainRequest||!open){r.dispose();return}terrainLoad=false;terrainRenderer=r;renderOnce()
 }).catch(e=>{if(request!==terrainRequest)return;terrainLoad=false;terrainFailed=true;console.warn('TankFarm terrain:',e);renderOnce()})
}
function disposeTerrain(){terrainRequest++;terrainLoad=false;if(terrainRenderer){terrainRenderer.dispose();terrainRenderer=null}}
let visualTime=null;
function localNight(date=new Date()){const h=visualTime===null?date.getHours()+date.getMinutes()/60:visualTime/60;return h>=20||h<6?1:h>=19?h-19:h<7?7-h:0}
let cachedNight=0,nightChecked=0;
function currentNight(){const ts=Date.now();if(ts-nightChecked>15000||ts<nightChecked){nightChecked=ts;cachedNight=Math.round(localNight()*20)/20}return cachedNight}
function timePreviewStatus(){const d=new Date(),minutes=visualTime??d.getHours()*60+d.getMinutes();return {simulated:visualTime!==null,minutes,night:localNight(d),time:String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}}
function setPreviewTime(minutes){if(!stagingDeveloper)return false;if(minutes!==null&&(!Number.isInteger(minutes)||minutes<0||minutes>1439))return false;visualTime=minutes;nightChecked=-Infinity;currentNight();if(open&&!interiorActive)draw();return true}
function roadLanterns(){const items=[];for(let i=0;i<worldRows;i++)for(let j=0;j<worldCols;j++){let x=5+j*11+8.1-.40,y=5+i*11+8.1-.40;if(x<=WORLD_X-1&&y<=WORLD_Y-1)items.push({x,y})}return items}
function paintFallbackLanterns(){for(let {x,y} of roadLanterns()){boxIso(x-.09,y-.09,.18,.18,4,'#948c78','#70634e','#85745c');pLine([iso(x,y,4),iso(x,y,48)],'#484b42',3);boxIso(x-.10,y-.10,.20,.20,9,'#bdb3a0','#776b54','#bfb49a',43);pPath([iso(x-.12,y-.12,53),iso(x+.12,y-.12,53),iso(x+.12,y+.12,53),iso(x-.12,y+.12,53),iso(x,y,61)],'#5d5947','#3b3f36',.7)}}
function paintNight(w,h,scale,night){if(!night)return;ctx.save();ctx.fillStyle='rgba(16,28,66,'+(.34*night)+')';ctx.fillRect(0,0,w,h);ctx.translate(w*.5+view.x,h*.49+view.y);ctx.scale(scale,scale);ctx.globalCompositeOperation='screen';for(let {x,y} of roadLanterns()){let ground=iso(x,y,1),bulb=iso(x,y,47);ctx.save();ctx.translate(ground.x,ground.y);ctx.scale(1,Math.max(.20,Math.sin(view.pitch)));let g=ctx.createRadialGradient(0,0,1,0,0,70);g.addColorStop(0,'rgba(255,215,132,'+(.36*night)+')');g.addColorStop(.35,'rgba(255,191,91,'+(.21*night)+')');g.addColorStop(1,'rgba(255,179,73,0)');ctx.fillStyle=g;ctx.fillRect(-70,-70,140,140);ctx.restore();let glow=ctx.createRadialGradient(bulb.x,bulb.y,0,bulb.x,bulb.y,29);glow.addColorStop(0,'rgba(255,241,178,'+(.94*night)+')');glow.addColorStop(.17,'rgba(255,210,111,'+(.70*night)+')');glow.addColorStop(.50,'rgba(255,173,68,'+(.23*night)+')');glow.addColorStop(1,'rgba(255,177,73,0)');ctx.fillStyle=glow;ctx.fillRect(bulb.x-29,bulb.y-29,58,58)}ctx.restore()}
function drawTerrainLayer(w,h,dpr,scale,winter,night){
 ensureTerrain();if(!terrainRenderer)return false;
 try{const img=terrainRenderer.render({width:w,height:h,pixelRatio:interactiveRender?Math.min(dpr,1):dpr,interactive:interactiveRender,worldX:WORLD_X,worldY:WORLD_Y,cols:worldCols,rows:worldRows,scale,x:view.x,y:view.y,yaw:view.yaw,pitch:view.pitch,winter,district,night});
  if(img){ctx.drawImage(img,0,0,w,h);return true}
 }catch(e){console.warn('TankFarm terrain render:',e);disposeTerrain();terrainFailed=true}
 return false
}
// Project animated wave glints onto the lake independently of the cached 3D terrain.
function drawZarechyeLake(terrainReady){
 const x=30.1,y=19.1,rx=4.35,ry=3.55;
 if(!terrainReady){const points=Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return iso(x+rx*Math.cos(a),y+ry*Math.sin(a),1)});pPath(points,'#55969b','#b2b59b',4)}
 for(let i=0;i<16;i++){const a=i*2.39996,u=(i%5+1)/6,wx=x+Math.cos(a)*rx*u,wy=y+Math.sin(a)*ry*u+Math.sin(clock*1.1+i)*.12,span=.18+.24*(.5+.5*Math.sin(clock*1.4+i));pLine([iso(wx-span,wy,2),iso(wx+span,wy,2)],i%3?'#d1f4ec80':'#579ca9ab',1.45)}
}
function fitScale(w,h){
 // Fit the REAL rectangular estate at the current rotation, not an imaginary square.
 const diagonal=Math.hypot(WORLD_X,WORLD_Y)*Math.SQRT2;
 const spanX=diagonal*HALF_X,spanY=diagonal*16; // stable zoom during rotation and tilt
 return Math.max(.03,Math.min((w-32)/Math.max(spanX+110,150),(h-80)/Math.max(spanY+170,150),1.4));
}
function updateWeather(winter,love){
 const layer=scene.querySelector('#tf2Weather'),mode=love?'love':winter?'winter':'';
 if(layer.dataset.mode===mode)return;
 layer.dataset.mode=mode;layer.replaceChildren();
 if(!mode)return;
 const count=mode==='winter'?64:38,fragment=document.createDocumentFragment();
 for(let i=0;i<count;i++){
  const item=document.createElement('span'),size=mode==='winter'?9+Math.random()*17:11+Math.random()*18,duration=mode==='winter'?7+Math.random()*9:8+Math.random()*8;
  item.textContent=mode==='winter'?(i%3===0?'❄':'•'):(i%4===0?'♡':'♥');
  item.style.left=(Math.random()*100)+'%';item.style.fontSize=size+'px';item.style.animationDuration=duration+'s';
  item.style.animationDelay=(-Math.random()*duration)+'s';item.style.setProperty('--tf2-drift',((Math.random()-.5)*140)+'px');
  item.style.setProperty('--tf2-turn',((Math.random()-.5)*240)+'deg');item.style.setProperty('--tf2-opacity',(.48+Math.random()*.48).toFixed(2));item.style.setProperty('--tf2-rest',Math.random()*100+'%');
  fragment.append(item);
 }layer.append(fragment);
}
// Logistics trucks share the very same road geometry as the terrain renderer.
// Journey progress is derived from saved departure / arrival timestamps.
function freightDrawables(){
 if(district!=='estate'||!window.TFNetwork?.shipmentState)return [];
 const jobs=farm.estateNetwork?.shipments||[],market=visibleZones.find(z=>z.kind==='market'),factory=visibleZones.find(z=>z.kind==='factory');
 const roadPoint=z=>({x:z.x+3.15,y:z.y+8.7});
 const output=[];
 for(let index=0;index<Math.min(5,jobs.length);index++){
  const job=jobs[index],state=window.TFNetwork.shipmentState(job,Date.now());
  let points;
  if(job.type==='sale'&&market){let a=roadPoint(market);points=[a,{x:WORLD_X-1.9,y:a.y}]}
  else if(job.type==='production'&&factory){const aZone=visibleZones.find(z=>String(job.source||'').includes(z.name)&&z.kind!=='factory')||market||factory;let a=roadPoint(aZone),b=roadPoint(factory),cross=Math.min(WORLD_X-1.9,aZone.x+8.7);points=[a,{x:cross,y:a.y},{x:cross,y:b.y},b]}
  else continue;
  let lengths=points.slice(1).map((b,i)=>Math.hypot(b.x-points[i].x,b.y-points[i].y)),total=lengths.reduce((a,b)=>a+b,0);
  if(total<.01)continue;
  let remaining=state.travel*total,seg=0;while(seg<lengths.length-1&&(remaining>lengths[seg]||lengths[seg]===0)){remaining-=lengths[seg];seg++}
  const a=points[seg],b=points[seg+1],len=Math.max(.001,lengths[seg]),t=Math.min(1,Math.max(0,remaining/len)),horizontal=Math.abs(b.x-a.x)>Math.abs(b.y-a.y),sgn=(horizontal?Math.sign(b.x-a.x):Math.sign(b.y-a.y))*(state.returning?-1:1);
  // Opposite travel directions use opposite sides of the road.
  const lane=(state.returning?-.16:.16)+(index%3-1)*.075,x=a.x+(b.x-a.x)*t+(horizontal?0:lane),y=a.y+(b.y-a.y)*t+(horizontal?lane:0);
  output.push({depth:depth(x,y),draw:()=>{modelFreightTruck(x,y,horizontal,sgn||1,state.returning)}});
 }
 return output;
}
function modelFreightTruck(x,y,horizontal,sign,returning){
 const p=(u,v,z)=>iso(x+(horizontal?u*sign:v),y+(horizontal?v:u*sign),z);
 const shade=returning?'#c9aa72':'#b0c1b2',bodySide=returning?'#97743c':'#718a81';
 const piece=(u,v,l,w,z,h,top,side,front)=>{const a=horizontal?[x+u*sign,y+v]:[x+v,y+u*sign],b=horizontal?[x+(u+l)*sign,y+v+w]:[x+v+w,y+(u+l)*sign];boxIso(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),h,top,side,front,z)};
 ellipseAt(x,y,24,7,'#10231d55');
 piece(-.80,-.31,1.58,.62,3,3,'#48524e','#28302e','#323d3e');
 // cabin and cargo load are separate depth-sorted solids.
 const objects=[{u:-.77,draw:()=>piece(-.77,-.32,.95,.64,6,12,shade,bodySide,shade)},{u:.20,draw:()=>{piece(.20,-.29,.57,.58,6,10,'#e6b66e','#a77743','#cc9954');pPath([p(.778,-.21,12),p(.778,.21,12),p(.778,.21,16),p(.778,-.21,16)],'#6c9aa6','#d8be8b',.7);for(const v of [-.19,.19])pPath([p(.782,v-.045,8),p(.782,v+.045,8),p(.782,v+.045,10),p(.782,v-.045,10)],'#fff0ad','#b09869',.3)}}];
 objects.sort((a,b)=>depth(x+(horizontal?a.u*sign:0),y+(horizontal?0:a.u*sign))-depth(x+(horizontal?b.u*sign:0),y+(horizontal?0:b.u*sign)));objects.forEach(a=>a.draw());
 const side=horizontal?(depth(x,y+.31)>depth(x,y-.31)?.34:-.34):(depth(x+.31,y)>depth(x-.31,y)?.34:-.34);
 for(const u of [-.49,.47]){
  const wheel=[];for(let i=0;i<12;i++){let a=i*Math.PI/6;wheel.push(p(u+Math.cos(a)*.14,side,4+Math.sin(a)*3.9))}pPath(wheel,'#182326','#10191a',.6);
  const c=p(u,side,4);ctx.beginPath();ctx.arc(c.x,c.y,1.7,0,Math.PI*2);ctx.fillStyle='#84928b';ctx.fill();
 }
}
function draw(now=performance.now()){
 if(!open)return;
 if(!prefersReduced&&now-lastDrawTime<12){raf=requestAnimationFrame(draw);return}
 const dt=Math.min(.1,Math.max(0,(now-lastDrawTime)/1000));lastDrawTime=now;const ease=1-Math.exp(-dt*23);interactiveRender=!prefersReduced&&(moving||now<interactionUntil||Math.abs(targetYaw-view.yaw)>.003||Math.abs(targetPitch-view.pitch)>.003);
 if(Math.abs(targetYaw-view.yaw)>.001)view.yaw+=(targetYaw-view.yaw)*(prefersReduced?1:ease);else view.yaw=targetYaw;
 if(Math.abs(targetPitch-view.pitch)>.001)view.pitch+=(targetPitch-view.pitch)*(prefersReduced?1:ease);else view.pitch=targetPitch;
 HALF_Y=HALF_X*Math.sin(view.pitch);
 if(document.getElementById('tfPets')||document.getElementById('tfDetective')||document.getElementById('tfFestival')||document.getElementById('tfCharacter')||document.getElementById('tfSpaceComplex')||document.querySelector('#railwayScreen:not([hidden])')){if(!prefersReduced)raf=requestAnimationFrame(draw);return}
 if(interiorActive){drawEstateOverviews();if(fieldInInterior())drawFieldOverview();if(roomController&&!roomController.host.isConnected)disposeRoom();if(exteriorController&&!exteriorController.host.isConnected)disposeHouseExterior();if(!prefersReduced)raf=requestAnimationFrame(draw);return}
 rebuildWorld();
 const isWinter=winterActive(),night=stagingDeveloper?currentNight():0;
 scene.classList.toggle('tf2NightScene',night>.05);scene.classList.toggle('tf2WinterScene',isWinter);
 updateWeather(isWinter,loveActive());
 const w=scene.clientWidth,h=scene.clientHeight;
 const dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=interactiveRender?'medium':'high';
 const scale=view.zoom*fitScale(w,h);mapRasterScale=scale*dpr;
 const terrainReady=drawTerrainLayer(w,h,dpr,scale,isWinter,night);
 ctx.save();
 ctx.translate(w*.50+view.x,h*.49+view.y);ctx.scale(scale,scale);
 if(!terrainReady){
 pPath([iso(-.75,-.75,-4),iso(WORLD_X+.75,-.75,-4),iso(WORLD_X+.75,WORLD_Y+.75,-4),iso(-.75,WORLD_Y+.75,-4)],'#5d8a64','#3d7653',2);
 for(let row=0;row<WORLD_Y;row+=2)for(let col=0;col<WORLD_X;col+=2)
  rectIso(col,row,Math.min(2,WORLD_X-col),Math.min(2,WORLD_Y-row),0,isWinter?((row+col)%6===0?'#dcebf0':'#e8f4f3'):((row+col)%6===0?'#84b676':'#8aba7a'),isWinter?'#abc7c43a':'#5d91503a');
 // Roads follow current rows/columns, never reserve space for unopened buildings.
 for(let row=0;row<worldRows;row++){
  const y=5+row*11+8.1;
  if(y!==undefined)for(let x=1;x<WORLD_X-1;x+=2)rectIso(x,y,Math.min(2,WORLD_X-1-x),1.2,0,'#cfb793','#b19c77');
 }
 for(let col=0;col<worldCols;col++){
  const x=5+col*11+8.1;
  for(let y=1;y<WORLD_Y-1;y+=2)rectIso(x,y,1.2,Math.min(2,WORLD_Y-1-y),0,'#d7c09a','#b19c77')
 }
 }
 if(district==='zarechye')drawZarechyeLake(terrainReady);
 if(layoutMode)for(let slot=0;slot<(district==='zarechye'?3:worldRows*worldCols);slot++){const x=5+slot%worldCols*11,y=5+Math.floor(slot/worldCols)*11;const selected=layoutPicked?.slot===slot;rectIso(x-.45,y-.45,7.8,7.1,1,selected?'#e7c56e70':'#f8f6df30',selected?'#ffde81':'#f1f0d7b0');if(!visibleZones.some(z=>z.slot===slot))labelAbove(x+3.4,y+3.2,15,'＋ Свободно')}
 estateArt?.beginMapFrame?.(interactiveRender?7:10);
 const drawables=[
  ...freightDrawables(),
  ...visibleZones.filter(z=>mapZoneInView(z,w,h,scale)).map(z=>({depth:depth(z.x+2.6,z.y+2.6),draw:()=>miniBuilding(z)})),
  ...Array.from({length:terrainReady?0:10},(_,i)=>({depth:depth(1+(i*13)%(WORLD_X-2),1+(i*17)%(WORLD_Y-2)),draw:()=>{
   const x=1+(i*13)%(WORLD_X-2),y=1+(i*17)%(WORLD_Y-2);
   if(visibleZones.some(z=>Math.abs(z.x-x)<7&&Math.abs(z.y-y)<7))return;
   tree(x,y,.6+(i%3)*.07,i)
  }}))
 ].sort((a,b)=>a.depth-b.depth);
 for(const d of drawables)d.draw();
 if(district==='estate'){const count=window.TFFestivals?.ghostCount?.()||0;for(let i=0;i<count;i++){const t=performance.now()/1000;const p=iso(2+((i*5.7+t*.55)%(WORLD_X-4)),2+((i*7.1+t*.38)%(WORLD_Y-4)),70);window.TFFestivals.drawGhost(ctx,p.x,p.y,t,i)}}
 estateArt?.pruneMapFrames?.();if(!terrainReady)paintFallbackLanterns();
 ctx.restore();paintNight(w,h,scale,night);
 if(!prefersReduced){clock+=dt;raf=requestAnimationFrame(draw)}
}
function zoneScreenPosition(z){
 const w=scene.clientWidth,h=scene.clientHeight,s=view.zoom*fitScale(w,h);
 const p=iso(z.x+(z.kind==='garage'?3.2:z.kind==='field'||z.kind==='house'||(estateArtKinds.has(z.kind)||z.kind.startsWith('festival-'))?3.1:1.6),z.y+(z.kind==='garage'?2.7:z.kind==='field'||z.kind==='house'||(estateArtKinds.has(z.kind)||z.kind.startsWith('festival-'))?2.8:1.6),z.kind==='garage'?72:z.kind==='winter'?80:z.kind==='field'||estateArtKinds.has(z.kind)?24:z.kind==='house'?Math.min(105,40+houseInfo().type*2):40);
 const r=scene.getBoundingClientRect();
 return {x:r.left+w*.5+view.x+p.x*s,y:r.top+h*.49+view.y+p.y*s}
}
function pickZone(e){
 const r=scene.getBoundingClientRect(),sc=view.zoom*fitScale(r.width,r.height);
 const px=(e.clientX-r.left-r.width*.5-view.x)/sc,py=(e.clientY-r.top-r.height*.49-view.y)/sc;
 const rx=(py/HALF_Y+px/HALF_X)/2,ry=(py/HALF_Y-px/HALF_X)/2,c=Math.cos(view.yaw),sn=Math.sin(view.yaw);
 const wx=rx*c+ry*sn+WORLD_X/2,wy=-rx*sn+ry*c+WORLD_Y/2;
 if(!layoutMode&&district==='estate'&&petUnlocked()){const house=visibleZones.find(z=>z.kind==='house');if(house){let q=yardOf(house),s=q.scale,p=iso(q.x+1.16*s,q.y+1.06*s,22*s);if((wx>=q.x-.20*s&&wx<=q.x+2.30*s&&wy>=q.y-.20*s&&wy<=q.y+2.25*s)||Math.hypot(p.x-px,p.y-py)<28*s)return q}}
 const field=visibleZones.find(z=>(z.kind==='field'||estateArtKinds.has(z.kind))&&wx>=z.x&&wx<=z.x+6.2&&wy>=z.y&&wy<=z.y+5.6);if(field)return field;
 let best=null,dist=Infinity;
 for(const z of visibleZones){const p=zoneScreenPosition(z),d=Math.hypot(p.x-e.clientX,p.y-e.clientY);if(d<dist){dist=d;best=z}}
 return dist<Math.max(38,60*view.zoom)?best:null
}

/* Mount the existing farm or garage node inside the TF2 screen, keeping game logic intact. */
function moveIntoInterior(element){
 if(!element)return;
 if(!originalPositions.has(element)){
  const mark=document.createComment('TF2 original '+element.id);
  element.parentNode.insertBefore(mark,element);
  originalPositions.set(element,mark);
 }
 overlay.querySelector('#tf2InteriorContent').append(element);
}
function restoreOriginalPanels(){
 for(const [element,mark] of originalPositions){
  if(mark.parentNode){mark.parentNode.insertBefore(element,mark);mark.remove()}
 }
 originalPositions.clear();
 const elFarm=document.getElementById('farm'),elGarage=document.getElementById('garage');
 if(elFarm)elFarm.hidden=true;
 if(elGarage)elGarage.hidden=true;
}
let currentHangar3D=null,refreshHangarCalendar=null;
let hangar3DRequest=0;
function disposeHangar3D(){hangar3DRequest++;if(currentHangar3D){currentHangar3D.dispose();currentHangar3D=null}}
function closeInterior(){
 refreshHangarCalendar=null;
 if(!interiorActive)return;window.TFNetwork?.setContext('');
 if(typeof farmPage!=='undefined'&&farmPage==='День всех влюблённых'){window.TF2SeasonalBridge?.leave?.();farmPage='Поле'}else if(typeof farmPage!=='undefined'&&farmPage==='Новогодний ивент'){farmPage='Поле'}
 disposeHangar3D();disposeRoom();disposeHouseExterior();
 interiorActive=false;restoreOriginalPanels();
 overlay.querySelector('#tf2Interior').hidden=true;
 overlay.querySelector('#tf2InteriorContent').replaceChildren();
 scene.hidden=false;
 refreshViewData();renderOnce()
}

function openConstructionList(){
 const existing=document.getElementById('tf2ConstructionList');if(existing?.open)return;
 if(existing)existing.remove();
 const d=document.createElement('dialog');d.id='tf2ConstructionList';d.className='tf2ConstructionList';
 const heading=document.createElement('h2');heading.textContent='Строительство';d.append(heading);
 const list=document.createElement('div');list.className='tf2ConstructionRows';d.append(list);
 function drawRows(){
  const nodes=[];for(const name of constructionOrder){if(zoneOpen(name))continue;const row=document.createElement('div');row.className='tf2ConstructionRow';const desc=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');title.textContent=name;desc.append(title,meta);row.append(desc);
   const button=document.createElement('button');button.type='button';let allowed=eligibleBuild(name),state=farm.construction?.[name]||{done:0,end:0},spec=buildSpec(name);meta.textContent=allowed?('Этапы '+state.done+'/'+spec.steps+(state.end?' · '+countdown(state.end):' · '+format(buildPrice(name,state.done))+' монет')):'Откроется на '+zoneLevels[name]+' уровне';button.textContent=allowed?(state.end?'Строится':'Строить'):'🔒';button.disabled=!allowed;button.onclick=()=>{d.close();constructionDialog(name)};row.append(button);nodes.push(row)}
  if(!nodes.length){const p=document.createElement('p');p.textContent='Все здания построены.';nodes.push(p)}
  list.replaceChildren(...nodes)
 }
 drawRows();const done=document.createElement('button');done.type='button';done.textContent='Закрыть';done.onclick=()=>d.close();d.append(done);document.body.append(d);d.showModal();const timer=setInterval(()=>{if(d.open)drawRows()},1000);d.addEventListener('close',()=>{clearInterval(timer);d.remove();refreshViewData()},{once:true})
}

function openSocial(kind){
 if(typeof window.openTankFarmSocial==='function')window.openTankFarmSocial(kind);
}
function getProfileData(){
 try{
  const f=farm;
  const levelNow=typeof level==='function'?level():1;
  const currentXP=Math.max(0,Number(f.xp)||0);
  const lo=Math.ceil(10.052331033722023*Math.pow(levelNow-1,1/.65));
  const hi=Math.ceil(10.052331033722023*Math.pow(levelNow,1/.65));
  const medalWinter=Object.entries(f.newYearSeasons||{}).filter(([,v])=>v?.medal).map(([y])=>Number(y)+1);
  const medalLove=Object.entries(f.valentineYears||{}).filter(([,v])=>v?.medal).map(([y])=>Number(y));
  if(f.newYear2027?.medal&&!medalWinter.includes(2027))medalWinter.push(2027);
  if(f.valentine2027?.medal&&!medalLove.includes(2027))medalLove.push(2027);
  return {name:window.__TANKFARM_ONLINE__?.tankNickname||f.nick||document.getElementById('playerNick')?.value||'Игрок TankFarm',
   level:levelNow,xp:currentXP,current:Math.max(0,currentXP-lo),required:Math.max(1,hi-lo),
   battles:Number(f.totals?.battles)||0,house:f.house,medalWinter,medalLove}
 }catch{return {name:'Игрок TankFarm',level:1,xp:0,current:0,required:1,battles:0,medalWinter:[],medalLove:[]}}
}
const medalModule=()=>import('/tf2/medals3d.js?v=20261218-release20');
let medalPromise=null;const medalImages=new Map();
function renderProfileMedal(canvas,kind){
 if(!medalImages.has(kind)){
  if(!medalPromise)medalPromise=medalModule().then(m=>m.renderMedals()).catch(e=>{console.warn('TankFarm medals:',e);medalPromise=null;return null});
  medalPromise.then(images=>{if(images)for(const [id,image] of Object.entries(images))medalImages.set(id,image);const image=medalImages.get(kind);if(image&&canvas.isConnected){const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height)}});
 }else{const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(medalImages.get(kind),0,0,canvas.width,canvas.height)}
}
// A hand-painted metal relief remains visible during loading or on devices without WebGL.
function drawMedalPreview(canvas,kind){
 const g=canvas.getContext('2d'),love=kind==='love',w=canvas.width,h=canvas.height;g.save();g.scale(w/360,h/440);g.clearRect(0,0,360,440);
 const poly=(points,fill)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill()};
 const circ=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()};
 let gold=g.createLinearGradient(64,145,294,390);['#96622f','#fff2bc','#dca456','#80502a','#ffe2a0'].forEach((v,i)=>gold.addColorStop(i/4,v));
 let ribbon=g.createLinearGradient(76,0,284,160);ribbon.addColorStop(0,love?'#82365f':'#9e3034');ribbon.addColorStop(.52,love?'#ed9ec5':'#e68469');ribbon.addColorStop(1,love?'#674487':'#3e5e94');
 poly([[85,20],[176,20],[205,151],[137,176]],ribbon);poly([[184,20],[275,20],[223,176],[155,151]],love?'#76447c':'#315580');
 g.strokeStyle='#e7c89b';g.lineWidth=2;for(let i=0;i<18;i++){let t=i/17;g.beginPath();g.moveTo(91+t*47,25+t*129);g.lineTo(95+t*47,29+t*129);g.stroke()}
 g.fillStyle=gold;g.fillRect(76,17,208,11);circ(180,153,23,gold);circ(180,153,13,'#65503e');
 g.shadowColor='#0007';g.shadowBlur=14;g.shadowOffsetY=9;circ(180,284,124,'#8e5a33');g.shadowBlur=0;g.shadowOffsetY=0;circ(180,278,124,gold);circ(180,278,109,'#82542e');circ(180,278,104,gold);
 let enamel=g.createRadialGradient(151,238,8,180,278,103);enamel.addColorStop(0,love?'#9b486c':'#3a7661');enamel.addColorStop(1,love?'#3e1a3b':'#163b30');circ(180,278,96,enamel);
 for(let i=0;i<40;i++){const a=i*Math.PI/20;circ(180+Math.cos(a)*115,278+Math.sin(a)*115,i%5?2.3:3.7,'#f9d998')}
 if(love){g.beginPath();g.moveTo(180,341);g.bezierCurveTo(95,286,101,239,130,235);g.bezierCurveTo(151,226,171,242,180,254);g.bezierCurveTo(194,231,223,227,239,245);g.bezierCurveTo(274,285,207,328,180,341);g.fillStyle='#ed8fae';g.strokeStyle=gold;g.lineWidth=7;g.fill();g.stroke();g.strokeStyle='#ffe5ad';g.lineWidth=7;g.beginPath();g.moveTo(108,342);g.lineTo(246,219);g.stroke();poly([[247,217],[216,227],[236,246]],gold)}
 else{poly([[166,334],[194,334],[194,361],[166,361]],gold);for(let i=0;i<3;i++){let yy=215+i*34,rr=39+i*20;poly([[180,yy-32],[180-rr,yy+40],[180,yy+46],[180+rr,yy+40]],['#64ae7b','#39996c','#207a57'][i]);for(let k=0;k<3;k++)circ(180+(k-1)*rr*.63,yy+26+(k%2)*7,4.5,['#e6b958','#df7070','#a4ccda'][k])}let points=[];for(let j=0;j<10;j++){let a=-Math.PI/2+j*Math.PI/5,r=j%2?7:17;points.push([180+Math.cos(a)*r,211+Math.sin(a)*r])}poly(points,gold)}
 g.restore()
}
function profileOpen(){
 const p=getProfileData(),panel=overlay.querySelector('#tf2Profile'),body=overlay.querySelector('#tf2ProfileBody');
 body.replaceChildren();
 const add=(tag,content)=>{const e=document.createElement(tag);e.textContent=content;body.append(e);return e};
 add('h3','👤 '+p.name);
 add('p','⭐ Усадьба • уровень '+p.level);
 const meter=add('progress','');meter.max=p.required;meter.value=p.current;
 add('small',format(p.current)+' / '+format(p.required)+' опыта до следующего уровня');
 add('p','Всего опыта: '+format(p.xp));
 add('p','Дом: '+p.house+' · Сыграно боёв: '+format(p.battles));
 const actions=add('div','');actions.className='tf2ProfileActions';for(const [label,action] of [['📖 Справочник',()=>{panel.hidden=true;window.openTankFarmInfo?.()}],['Аккаунт',()=>location.assign('/')]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;actions.append(b)}
 if(stagingDeveloper){const hero=document.createElement('button');hero.type='button';hero.className='tf2HeroEntry';hero.textContent='✦ Мой персонаж · гардероб и навыки';hero.onclick=async()=>{if(hero.disabled)return;hero.disabled=true;const original=hero.textContent;hero.textContent='Загрузка персонажа…';try{if(!window.TFCharacter)await import('/tf2/character.js?v=20261223-progression-v1');if(!window.TFCharacter?.open())throw new Error('Character studio unavailable');}catch(e){console.error('Не удалось открыть персонажа',e);panel.hidden=false;alert('Не удалось открыть персонажа. Попробуйте ещё раз или обновите страницу.')}finally{hero.disabled=false;hero.textContent=original}};actions.append(hero)}
 add('h4','🏅 Медали и достижения');
 const medals=[...new Set(p.medalWinter.filter(Number.isFinite))].sort((a,b)=>a-b).map(year=>({year,kind:'winter',name:'Новый год',condition:'Пройти все 20 уровней новогоднего ивента с 11 декабря по 10 января.',bonus:'+1% к заработку монет навсегда.'})).concat([...new Set(p.medalLove.filter(Number.isFinite))].sort((a,b)=>a-b).map(year=>({year,kind:'love',name:'Стрелок Купидона',condition:'Пройти 20 уровней Купидона 14 февраля.',bonus:'+1 процентный пункт к шансу победы в колодце.'}))).concat(window.TFFestivals?.awards?.()||[]);
 if(medals.length){
  const grid=add('div','');grid.className='tf2MedalGrid';
  for(const m of medals){const button=document.createElement('button');button.type='button';button.className='tf2MedalCard';button.dataset.kind=m.kind;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',m.name+' '+m.year+'. '+m.condition+' '+m.bonus);
   const img=document.createElement('canvas');img.width=360;img.height=440;img.className='tf2MedalImage';img.setAttribute('aria-hidden','true');if(m.kind.startsWith('festival-'))window.TFFestivals?.drawMedal(img,m);else drawMedalPreview(img,m.kind);
   const caption=document.createElement('strong');caption.textContent=m.name;
   const year=document.createElement('span');year.className='tf2MedalYear';year.textContent=m.year;
   const info=document.createElement('span');info.className='tf2MedalInfo';info.textContent=m.condition+' '+m.bonus+' Бонус не суммируется ежегодно.';
   button.append(img,caption,year,info);grid.append(button);
   button.onclick=()=>{const was=button.getAttribute('aria-expanded')==='true';grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false'));button.setAttribute('aria-expanded',String(!was))}
   if(!m.kind.startsWith('festival-'))renderProfileMedal(img,m.kind);
  }
 }else add('p','Пока нет праздничных медалей');
 panel.hidden=false
}
function refreshHudMail(){
 const mail=overlay.querySelector('#tf2Mail');
 if(mail){const n=window.TF2EstateBridge?.mailCount?.()??0;const badge=mail.querySelector('.tf2MailBadge');if(badge){badge.hidden=n===0;badge.textContent=n}else mail.textContent='✉ Почта ('+n+')'}
}
function refreshViewData(){
 window.TFCharacter?.refresh?.();
 const f=sampleFarm();
 overlay.querySelector('#tf2Level').textContent='Уровень '+format(f.zoneCount);
 const coinValue=overlay.querySelector('#tf2CoinValue'),coinText=format(f.coins),wallet=overlay.querySelector('#tf2Coins');if(coinValue.textContent!==coinText){coinValue.textContent=coinText;if(wallet.dataset.balance!==undefined){wallet.classList.remove('tfBalancePulse');void wallet.offsetWidth;wallet.classList.add('tfBalancePulse')}wallet.dataset.balance=String(f.coins)}wallet.title=coinText+' монет';
 window.TFDailyVisit?.refresh?.();
 overlay.querySelector('#tf2XP').textContent='⭐ '+format(f.xp);
 const cloud=overlay.querySelector('#tf2CloudText');if(cloud)cloud.textContent=document.getElementById('cloudGameState')?.textContent||'Прогресс сохраняется';
 const p=getProfileData(),button=overlay.querySelector('#tf2ProfileButton');
 if(button){
  button.querySelector('strong').textContent='Усадьба · уровень '+format(p.level);
  const bar=button.querySelector('progress');bar.max=p.required;bar.value=Math.min(p.required,p.current);
  button.querySelector('small').textContent=format(p.current)+' / '+format(p.required)+' опыта';
 }
 const winter=overlay.querySelector('#tf2Winter');if(winter)winter.hidden=!winterActive();
 const love=overlay.querySelector('#tf2Love');if(love)love.hidden=!loveActive();
 overlay.classList.toggle('tf2Love',loveActive());
 const districtBtn=overlay.querySelector('#tf2District');if(districtBtn){const expansion=expansionStatus();districtBtn.hidden=!expansion.unlocked&&district!=='zarechye';districtBtn.classList.remove('tf2DistrictLocked');districtBtn.textContent=district==='zarechye'?'← Усадьба':!expansion.purchased?'Заречье · 100 000 🪙 →':'Заречье →';districtBtn.title=district==='zarechye'?'Вернуться в усадьбу':!expansion.purchased?'Купить территорию за 100 000 монет':'Перейти в Заречье'}
 const railBtn=overlay.querySelector('#tf2Rail');if(railBtn)railBtn.hidden=!(stagingDeveloper&&window.tankFarmRailway?.isUnlocked?.());
 const spaceBtn=overlay.querySelector('#tf2Space');if(spaceBtn)spaceBtn.hidden=!(stagingDeveloper&&p.level>=1000);
 overlay.querySelector('#tf2Brand').dataset.district=district==='zarechye'?'ЗАРЕЧЬЕ':'';
 refreshHudMail();
}

/* Hangar-only interior. Actual battle filters and replay results remain powered
 * by the existing garage panel so cloud/local combat history is never duplicated. */

/* First vehicle follows the uploaded MS-1 reference: riveted high-sided hull,
 * small multi-sided turret with domed cupola and characteristic road wheels. */

/* MS-1 / T-18 — detailed 3/4 technical illustration based on the supplied
 * screenshot: riveted faceted turret, upper dome, short 37-mm barrel, long
 * rear trench-crossing tail and compact paired-roadwheel running gear.
 * Each vehicle model is standalone so the collection remains operational. */
function tf2DetailedMS1Svg(){
 const rivet=(x,y,r=1.55)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="#353c3a" stroke="#c5c6bf" stroke-width=".58"/>';
 const row=(ax,ay,bx,by,n,r=1.55)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return rivet(ax+(bx-ax)*t,ay+(by-ay)*t,r)}).join('');
 const edgeTracks=Array.from({length:17},(_,i)=>{
  const x=111+i*27,y=278+(i<3?-(3-i)*7:i>13?-(i-13)*4:0);
  return '<path d="M'+x+' '+y+'l-3 15 9 2 4-16" fill="none" stroke="#202522" stroke-width="2.4"/>'
 });
 const wheels=Array.from({length:8},(_,i)=>{
  const x=178+i*42,y=292-(i*1.12);
  return '<g><circle cx="'+x+'" cy="'+y+'" r="20" fill="#141b1a" stroke="#303732" stroke-width="4"/>'
  +'<circle cx="'+x+'" cy="'+y+'" r="14" fill="url(#tf2MS1Wheel)" stroke="#858981" stroke-width="2.3"/>'
  +'<circle cx="'+x+'" cy="'+y+'" r="5.6" fill="#373e3b" stroke="#b1b2a7" stroke-width="1.5"/>'
  +[0,90,180,270].map(a=>{let rad=a*Math.PI/180;return rivet(x+10.5*Math.cos(rad),y+10.5*Math.sin(rad),1.2)}).join('')+'</g>'
 }).join('');
 const bogie=Array.from({length:4},(_,i)=>{
  const x=197+i*87;
  return '<g stroke="#3b4641" stroke-width="4" fill="none"><path d="M'+x+' 231l11 26 21 3 19-25"/><path d="M'+(x+11)+' 256l7 26m20-23l-5 24"/></g>'
 }).join('');
 const upperRollers=Array.from({length:6},(_,i)=>'<circle cx="'+(217+i*53)+'" cy="'+(222-i*.8)+'" r="7.5" fill="#303936" stroke="#899087" stroke-width="3"/><circle cx="'+(217+i*53)+'" cy="'+(222-i*.8)+'" r="2" fill="#c0c5bd"/>').join('');
 const crossTracks=Array.from({length:15},(_,i)=>{
  const x=118+i*31;
  return '<path d="M'+x+' '+(260-i*.58)+'l-5 13m0 29l8 6" fill="none" stroke="#777b75" stroke-width="2" opacity=".8"/>'
 }).join('');
 const panelRivets=[
  row(200,190,340,181,9),row(344,184,462,197,7),row(186,221,508,236,16),
  row(167,247,493,262,18),row(271,104,371,96,10),row(247,139,417,139,12),
  row(252,179,423,182,12),row(263,103,248,184,7),
  row(371,97,419,137,6),row(427,137,423,183,6),
  row(175,223,174,257,5),row(499,238,505,263,4)
 ].join('');
 return '<svg viewBox="0 0 640 370" role="img" aria-label="Детализированная модель советского танка МС-1 (Т-18): клёпаная многогранная башня, купол, короткая пушка, гусеницы и кормовой хвост" xmlns="http://www.w3.org/2000/svg">'
 +'<defs>'
 +'<linearGradient id="tf2MS1Metal" x1="0" y1="0" x2=".95" y2="1"><stop stop-color="#b9bbb3"/><stop offset=".34" stop-color="#969c94"/><stop offset=".67" stop-color="#717b72"/><stop offset="1" stop-color="#515b55"/></linearGradient>'
 +'<linearGradient id="tf2MS1MetalSide" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#8e9890"/><stop offset="1" stop-color="#59665c"/></linearGradient>'
 +'<linearGradient id="tf2MS1Turret" x1="0" y1="0" x2="1" y2=".9"><stop stop-color="#aeb6ad"/><stop offset=".5" stop-color="#8b958c"/><stop offset="1" stop-color="#5a675e"/></linearGradient>'
 +'<radialGradient id="tf2MS1Cupola" cx=".35" cy=".21" r=".95"><stop stop-color="#e2e4df"/><stop offset=".45" stop-color="#b3b7b2"/><stop offset="1" stop-color="#69736d"/></radialGradient>'
 +'<radialGradient id="tf2MS1Wheel"><stop stop-color="#a0a69e"/><stop offset=".68" stop-color="#737b74"/><stop offset="1" stop-color="#4f5c53"/></radialGradient>'
 +'<linearGradient id="tf2MS1Barrel" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#c5c7be"/><stop offset=".55" stop-color="#88918b"/><stop offset="1" stop-color="#555e58"/></linearGradient>'
 +'<pattern id="tf2MS1Rough" width="17" height="19" patternUnits="userSpaceOnUse"><path d="M0 16l5-3" stroke="#edf0e7" stroke-width=".4" opacity=".23"/></pattern>'
 +'</defs>'
 +'<ellipse cx="339" cy="339" rx="277" ry="15" fill="#090f0b" opacity=".64"/>'
 // rear trench-crossing extension, distinct silhouette
 +'<path d="M161 249L82 177 55 131 59 94 79 90 91 139 190 190 212 225Z" fill="#646e68" stroke="#303b35" stroke-width="6"/>'
 +'<path d="M76 102L87 149 161 216 181 234" fill="none" stroke="#a9b0a7" stroke-width="5"/>'
 +'<path d="M59 94Q52 127 72 165L163 251" fill="none" stroke="#303c35" stroke-width="3"/>'
 +row(63,112,83,151,5)+row(96,158,156,217,9)
 // far track and its exposed front drive wheel
 +'<path d="M321 206L536 195Q577 202 606 234L616 272Q616 300 592 310L521 305L402 280Z" fill="#353d3a" stroke="#171e1d" stroke-width="8"/>'
 +'<path d="M398 227L547 214 592 237 600 279 577 299 500 285 430 279Z" fill="#646e67" stroke="#a0a39c" stroke-width="4"/>'
 +'<ellipse cx="570" cy="275" rx="40" ry="51" transform="rotate(10 570 275)" fill="#2c3430" stroke="#1b2520" stroke-width="8"/>'
 +'<ellipse cx="570" cy="273" rx="29" ry="38" transform="rotate(10 570 273)" fill="#929990" stroke="#494f4a" stroke-width="5"/>'
 +'<ellipse cx="570" cy="274" rx="15" ry="21" transform="rotate(10 570 274)" fill="#818981" stroke="#b9bdb3" stroke-width="3"/>'
 +row(536,230,601,251,8)
 // front folded glacis and hull upper surfaces
 +'<path d="M152 209L212 166 383 159 469 189 548 248 519 268 230 251 158 235Z" fill="url(#tf2MS1Metal)" stroke="#46554b" stroke-width="5"/>'
 +'<path d="M155 210L205 177 353 169 377 192 221 221Z" fill="#a5aca2" stroke="#5d6960" stroke-width="3"/>'
 +'<path d="M393 176L476 190 539 243 507 248 443 219Z" fill="#7d8980" stroke="#47564e" stroke-width="4"/>'
 +'<path d="M457 202L490 209 535 251 507 254Z" fill="#b0b6aa" stroke="#455247" stroke-width="3"/>'
 +'<path d="M165 216L228 235 487 251 507 286 169 281 126 245Z" fill="url(#tf2MS1MetalSide)" stroke="#3f4b44" stroke-width="5"/>'
 +'<path d="M170 220L203 233 209 279 169 274Z" fill="#646e66" stroke="#435148" stroke-width="3"/>'
 +'<path d="M209 235L444 246 455 281 210 275Z" fill="#a5ada3" opacity=".38"/>'
 +'<path d="M184 227L189 271M222 240L224 278M440 247L446 282" stroke="#404e45" stroke-width="2"/>'
 // side observation panel and armored access hatch
 +'<path d="M296 211l66 6 6 29-65-5Z" fill="#747e74" stroke="#333f38" stroke-width="3"/>'
 +'<path d="M311 219l39 3" stroke="#c2c7bd" stroke-width="2.5"/>'
 +'<rect x="181" y="221" width="15" height="8" rx="2" fill="#4a574d" stroke="#9ca399" stroke-width="1.5"/>'
 // near running gear continuous linked track under fender
 +'<path d="M136 257Q111 266 100 292Q98 326 130 336L511 323Q549 315 551 278Q547 251 517 244L163 233Z" fill="#222b27" stroke="#111a17" stroke-width="8"/>'
 +'<path d="M131 268L165 247 509 257Q539 271 537 292Q532 315 507 317L136 326Q109 320 110 294Q113 277 131 268Z" fill="#3e4942" stroke="#89958a" stroke-width="5"/>'
 +crossTracks
 +bogie+wheels
 +'<circle cx="140" cy="296" r="31" fill="#313b35" stroke="#121b17" stroke-width="7"/>'
 +'<circle cx="140" cy="296" r="23" fill="url(#tf2MS1Wheel)" stroke="#bec2b7" stroke-width="3"/>'
 +'<circle cx="140" cy="296" r="12" fill="#818b81" stroke="#36463e" stroke-width="3"/>'
 +'<circle cx="509" cy="286" r="40" fill="#303936" stroke="#141e1a" stroke-width="7"/>'
 +'<circle cx="509" cy="286" r="29" fill="url(#tf2MS1Wheel)" stroke="#a9afa4" stroke-width="4"/>'
 +'<circle cx="509" cy="286" r="14" fill="#858e84" stroke="#394a40" stroke-width="3"/>'
 +'<path d="M117 269L500 256" stroke="#777f77" stroke-width="8"/>'
 +edgeTracks.join('')
 +'<path d="M152 234L512 244L538 255 513 265 167 250Z" fill="#969e94" stroke="#34453b" stroke-width="4"/>'
 +upperRollers
 +'<path d="M176 249L502 261" stroke="#bdc0b3" stroke-width="2.5"/>'
 // suspension housing / bolts
 +Array.from({length:6},(_,i)=>'<path d="M'+(191+i*56)+' 245l-2 17" stroke="#636f63" stroke-width="5"/>').join('')
 // faceted raised turret ring
 +'<path d="M248 176L292 150 417 158 453 195 405 215 266 213Z" fill="#57645a" stroke="#303f36" stroke-width="5"/>'
 +'<path d="M260 166L285 86 377 69 432 106 451 176 414 195 275 193Z" fill="url(#tf2MS1Turret)" stroke="#33453b" stroke-width="6"/>'
 +'<path d="M285 86L328 75 361 76 377 69 432 106 391 119 289 111Z" fill="#bdc3b6" stroke="#536157" stroke-width="3"/>'
 +'<path d="M260 166L285 86 290 112 277 193Z" fill="#728077" stroke="#4c5c51" stroke-width="3"/>'
 +'<path d="M289 112L391 119 414 195 277 193Z" fill="#a7afa4" opacity=".46"/>'
 +'<path d="M391 119L432 106 451 176 414 195Z" fill="#69786d" stroke="#4d5a50" stroke-width="3"/>'
 +'<path d="M277 192L414 195L451 176" fill="none" stroke="#c4c7b9" stroke-width="4"/>'
 // turret side slit and hatch; mantlet / short cannon
 +'<path d="M296 125l23 1-3 33-21 1Z" fill="#727d73" stroke="#36473d" stroke-width="3"/>'
 +'<path d="M302 131l9-1" stroke="#d3d5c9" stroke-width="2"/>'
 +'<path d="M413 130l26 1 4 22-24 2Z" fill="#596b5f" stroke="#283b30" stroke-width="4"/>'
 +'<path d="M419 136l18 1" stroke="#bdc9bd" stroke-width="2"/>'
 +'<path d="M433 133L473 134 486 143 488 152 472 160 437 153Z" fill="#7b877c" stroke="#283b30" stroke-width="5"/>'
 +'<path d="M474 139L544 143 554 150 550 158 478 154Z" fill="url(#tf2MS1Barrel)" stroke="#293a30" stroke-width="5"/>'
 +'<ellipse cx="548" cy="151" rx="8" ry="8" fill="#4e5e51" stroke="#bcc3b6" stroke-width="3"/>'
 +'<ellipse cx="551" cy="151" rx="3.3" ry="3.5" fill="#1c2a23"/>'
 // spherical turret domed hatch in reference
 +'<ellipse cx="353" cy="76" rx="67" ry="22" fill="#53645a" stroke="#36443b" stroke-width="3"/>'
 +'<path d="M285 77Q289 10 354 12Q416 10 423 75Q410 97 353 98Q299 97 285 77Z" fill="url(#tf2MS1Cupola)" stroke="#536159" stroke-width="5"/>'
 +'<path d="M299 68Q323 29 360 28" fill="none" stroke="#eff0e9" stroke-width="3" opacity=".45"/>'
 +'<path d="M294 83Q355 110 415 82" fill="none" stroke="#6c7870" stroke-width="3"/>'
 // antenna sockets, small external details
 +'<path d="M420 178l12-10" stroke="#3d4841" stroke-width="4"/><ellipse cx="421" cy="178" rx="7" ry="5" fill="#78877d" stroke="#394a3d" stroke-width="2"/>'
 +'<path d="M369 187l-10 15" stroke="#46584a" stroke-width="3"/>'
 // authentic riveted construction on superstructure, turret, tail, front plates
 +panelRivets
 +row(181,247,489,264,16,1.4)
 +row(285,91,369,75,10,1.3)
 +row(415,195,446,177,6,1.5)
 +row(164,210,203,178,7,1.5)
 +row(479,207,530,248,9,1.5)
 +'<path d="M148 231L514 248" stroke="#d0d5c9" stroke-width="2.2" opacity=".62"/>'
 +'</svg>'
}

function tf2VehicleSvg(stage){
 if(stage===0)return tf2DetailedMS1Svg();
 const first=stage===0;
 const name=['МС-1','Т-26','БТ-7','Т-34','ИС-2'][stage]||'МС-1';
 const body=first?'M116 254 L154 188 L290 158 L466 195 L522 249 L498 300 L122 313 Z'
  :stage===1?'M95 254 L155 206 L472 194 L552 251 L525 303 L110 313 Z'
  :stage===2?'M85 249 L152 194 L482 174 L563 243 L530 310 L103 315 Z'
  :stage===3?'M69 243 L166 184 L486 160 L575 231 L548 312 L90 317 Z'
  :'M70 248 L162 181 L502 166 L591 240 L546 319 L81 319 Z';
 const turret=first?'M247 156 L258 66 L367 51 L419 95 L434 175 L361 202 L250 197 Z'
  :stage===1?'M244 176 L253 121 L413 105 L453 162 L428 209 L257 215 Z'
  :stage===2?'M226 173 L271 110 L423 101 L470 176 L419 206 L247 215 Z'
  :stage===3?'M229 180 L273 106 L423 103 Q477 120 465 176 L418 209 L240 214 Z'
  :'M204 181 Q247 93 370 87 Q466 90 484 169 L439 218 L226 222 Z';
 const barrel=first?'M404 102 L490 97 L542 103 L540 117 L487 120 L413 129 Z'
  :stage<3?'M426 139 L532 126 L604 127 L603 144 L531 147 L434 160 Z'
  :'M446 139 L558 120 L629 120 L632 146 L557 148 L457 168 Z';
 const wheels=[155,205,252,297,344,392,438,481].map((x,i)=>'<circle cx="'+x+'" cy="'+(279+Math.sin(i*.65)*2)+'" r="'+(first?15:19)+'" fill="#6d7565" stroke="#1b2926" stroke-width="6"/><circle cx="'+x+'" cy="'+(279+Math.sin(i*.65)*2)+'" r="6" fill="#343f37"/>').join('');
 const rivets=first?Array.from({length:34},(_,i)=>'<circle cx="'+(155+i%12*24)+'" cy="'+(184+Math.floor(i/12)*25)+'" r="2" fill="#28332b"/>').join(''):'';
 const cupola=first?'<ellipse cx="327" cy="50" rx="68" ry="33" fill="#a3a99b" stroke="#485348" stroke-width="7"/><path d="M296 36 Q319 23 350 35" fill="none" stroke="#d0d5c7" stroke-width="3"/>'
 :'<ellipse cx="333" cy="109" rx="35" ry="13" fill="#6c7d68" stroke="#37483a" stroke-width="5"/>';
 return '<svg viewBox="0 0 640 370" role="img" aria-label="Стилизованная модель '+name+'" xmlns="http://www.w3.org/2000/svg">'
 +'<defs><linearGradient id="tf2TankHull" x2=".8" y2="1"><stop stop-color="#a7ad9f"/><stop offset=".5" stop-color="#737e6d"/><stop offset="1" stop-color="#455344"/></linearGradient><linearGradient id="tf2TankTurret" x2="0" y2="1"><stop stop-color="#bac0b5"/><stop offset="1" stop-color="#59685b"/></linearGradient></defs>'
 +'<ellipse cx="310" cy="333" rx="263" ry="22" fill="#0009"/>'
 +'<path d="M79 266 L129 226 L512 224 L559 266 L547 307 L128 324 L69 299Z" fill="#222f29" stroke="#1a2522" stroke-width="8"/>'
 +'<path d="M103 265 L148 240 L509 239 L529 267 L520 305 L128 312Z" fill="#3c483e" stroke="#8c9a83" stroke-width="4"/>'
 +wheels
 +'<path d="'+body+'" fill="url(#tf2TankHull)" stroke="#2f3e35" stroke-width="7"/>'
 +(first?'<path d="M131 250 L75 155 L76 116 L101 114 L127 207L180 220 Z" fill="#7b827a" stroke="#303b34" stroke-width="7"/>':'')
 +'<path d="'+turret+'" fill="url(#tf2TankTurret)" stroke="#344439" stroke-width="7"/>'
 +'<path d="'+barrel+'" fill="#59675a" stroke="#26392d" stroke-width="6"/>'
 +cupola
 +rivets
 +'<path d="M121 261L527 250" stroke="#a8ac9b" stroke-width="4" opacity=".8"/>'
 +'<g fill="#e1e4d7" opacity=".6"><circle cx="266" cy="91" r="3"/><circle cx="293" cy="79" r="3"/><circle cx="356" cy="72" r="3"/><circle cx="400" cy="105" r="3"/></g>'
 +'</svg>'
}
/* Models are first-party site assets, not device uploads.
 * Each tank is fetched on demand from the TankFarm server. */
const TF2_MODEL_ASSET={0:'/tf2/assets/MS-1.glb'};
function hangarSceneMarkup(stage,decor={}){
 const shelves=decor.shelves||0,gears=decor.gears||0,lamps=decor.lamps||0,tools=decor.tools||0;
 const extras=
 (shelves?'<div class="tf2HangarProp tf2HangarShelves">▤ '+(shelves>1?'▣ ':'')+(shelves>2?'▣':'')+'</div>':'')
 +(gears?'<div class="tf2HangarProp tf2HangarEquipment" aria-label="Ремонтное оборудование"><i class="tf2EquipmentCart"></i>'+(gears>1?'<i class="tf2EquipmentWelder"></i>':'')+(gears>2?'<i class="tf2EquipmentEngine"></i>':'')+'</div>':'')
 +'<div class="tf2HangarProp tf2HangarWorkbench tf2BenchTier'+Math.max(0,Math.min(3,tools))+'" aria-label="Верстак"><i></i><b></b></div>';
 return '<div class="tf2HangarRoom '+(lamps?'tf2HangarLighting'+lamps:'')+'" aria-label="Интерьер танкового ангара">'
  +'<div class="tf2HangarSteel"></div>'
  +'<div class="tf2HangarLamps"><i></i><i></i><i></i></div>'
  +'<div class="tf2HangarBackWall"><div class="tf2HangarSign">TANKFARM · ТАНКОВЫЙ АНГАР</div></div>'
  +'<div class="tf2HangarFloor"></div>'+extras
  +'<div class="tf2HangarTank">'+tf2VehicleSvg(stage)+'</div>'
  +'<div class="tf2HangarFloorCaption">'+(['МС-1','Т-26','БТ-7','Т-34','ИС-2'][stage]||'МС-1')+' · модель '+(stage+1)+' / 5</div>'
  +'</div>';
}
function getHangarState(){return window.TF2EstateBridge?.hangar?.()||{stage:0,coins:0,models:[{name:'МС-1',index:0,unlocked:true}],decor:[]}}
function initializeHangarInterior(panel){
 panel.replaceChildren();
 const layout=document.createElement('div');layout.className='tf2HangarLayout';
 const room=document.createElement('div');room.className='tf2HangarVisual';
 const aside=document.createElement('aside');aside.className='tf2HangarAside';
 const desc=document.createElement('p');desc.className='tf2HangarHint';desc.textContent='МС-1 · Развивай ремонтный ангар.';
 const sections=[
  ['battles','⚔ Бои'],['upgrades','⚙ Улучшения'],['camo','🎨 Камуфляжи']
 ];
 const tabs=new Map(),panels=new Map();
 for(const [key,title] of sections){
  const button=document.createElement('button');button.type='button';
  button.className='tf2HangarBattlesToggle';button.textContent=title;
  button.setAttribute('aria-expanded','false');
  const area=document.createElement('div');area.className='tf2HangarBattlePanel';area.hidden=true;
  area.id=key==='battles'?'tf2HangarBattlePanel':'tf2Hangar-'+key;
  button.setAttribute('aria-controls',area.id);
  tabs.set(key,button);panels.set(key,area);
  aside.append(button,area);
 }
 const message=document.createElement('p');message.className='tf2HangarFeedback';message.setAttribute('role','status');
 aside.append(desc,message);
 function refreshScene(stage=null){
  disposeHangar3D();
  const s=getHangarState(),decor=Object.fromEntries((s.decor||[]).map(d=>[d.id,d.level]));
  const shown=0; // Model progression temporarily disabled; retain existing save data.
  room.classList.remove('tf2Hangar3DReady');
  const modelUrl=TF2_MODEL_ASSET[shown];
  if(!modelUrl){room.innerHTML=hangarSceneMarkup(shown,decor);return}
  // Never create a legacy SVG or a procedural tank for a published GLB.
  room.classList.add('tf2Hangar3DReady');
  room.innerHTML='<div class="tf2HangarRoom" aria-label="Трёхмерный интерьер танкового ангара"><div class="tf2Hangar3DViewport"></div><div class="tf2HangarLoadState" role="status"><span class="tf2HangarSpinner" aria-hidden="true"></span><span class="tf2HangarLoadText">Загрузка 3D-модели…</span></div><div class="tf2HangarFloorCaption" hidden></div></div>';
  const sceneHost=room.querySelector('.tf2Hangar3DViewport');
  const state=room.querySelector('.tf2HangarLoadState'),label=room.querySelector('.tf2HangarFloorCaption');
  const modelName=s.models?.find(m=>m.index===shown)?.name||'МС-1';
  sceneHost.setAttribute('aria-label','3D ангар. Вращай мышью или пальцем; меняй масштаб двумя пальцами или колесом.');
  const requestId=++hangar3DRequest;
  const active=()=>requestId===hangar3DRequest&&sceneHost.isConnected;
  function showError(err){
   if(!active())return;
   state.hidden=false;state.classList.add('tf2HangarLoadError');
   state.replaceChildren();
   const message=document.createElement('span');message.textContent='Не удалось загрузить 3D-модель '+modelName+'.';message.title=String(err?.message||err||'Ошибка загрузки');
   const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';retry.onclick=()=>refreshScene(shown);
   state.append(message,retry)
  }
  import('/tf2/hangar3d.js?v=20270101-birthday-v1')
  .then(module=>{if(!active())return null;return module.mountHangar3D(sceneHost,{
   decor,modelUrl,birthdayCamo:window.TFBirthday?.equipped()||false,
   onModelStatus:(status,err)=>{
    if(!active())return;
    if(status==='loaded'){state.hidden=true;label.hidden=false;label.textContent=modelName+' · оригинальная 3D-модель'}
    else if(status==='error')showError(err)
   }
  })}).then(controller=>{
   if(!controller)return;
   if(!active()){controller.dispose();return}
   currentHangar3D=controller;
  }).catch(err=>{console.warn('TankFarm 3D unavailable:',err);showError(err)})
 }
 function refreshUpgrades(){
  const s=getHangarState(),area=panels.get('upgrades');area.replaceChildren();
  const heading=document.createElement('h3');heading.textContent='Улучшения ангара';area.append(heading);
  const coins=document.createElement('p');coins.textContent='🪙 Монеты: '+Number(s.coins||0).toLocaleString('ru-RU');area.append(coins);
  const progress=window.TF2EstateBridge?.upgradeSummary?.('garage');
  if(progress){const wrap=document.createElement('section');wrap.className='tf2ProgressCard';const title=document.createElement('h3');title.textContent='Развитие ангара · '+progress.level+'/5';wrap.append(title);const text=document.createElement('p');text.textContent=progress.stages[progress.level]+(progress.level===5?' · Бонус активен: '+progress.bonus:'');wrap.append(text);if(progress.level<5){const b=document.createElement('button');b.textContent='Улучшить до '+(progress.level+1)+' · '+format(progress.nextCost)+' монет';b.disabled=progress.coins<progress.nextCost;b.onclick=()=>{const r=window.TF2EstateBridge.upgradeZone('garage');if(!r.ok){message.textContent=r.error;return}refreshUpgrades();refreshScene();refreshViewData()};wrap.append(b)}area.append(wrap)}
  for(const d of s.decor){
   const line=document.createElement('div');line.className='tf2HangarUpgradeRow';
   const label=document.createElement('span');
   const decorNames={gears:'Ремонтное оборудование',lamps:'Освещение',tools:'Верстаки'};
   const decorStages={
    gears:['Нет оборудования','Тележка с инструментами','Сварочный пост','Двигатель на стенде'],
    lamps:['Подвесные лампы','Трубчатые светильники','Направленные прожекторы','LED-панели и подсветка пола'],
    tools:['Деревянный стол','Металлический верстак','Станция с инструментами','Диагностический комплекс']
   };
   label.textContent=(decorNames[d.id]||d.name)+' · '+d.level+'/'+d.max;
   if(decorStages[d.id]){const detail=document.createElement('small');detail.className='tf2HangarUpgradeDetail';detail.textContent=decorStages[d.id][d.level]||'';label.append(detail)}

   const button=document.createElement('button');button.type='button';
   button.disabled=d.level>=d.max||s.coins<d.nextCost;
   button.textContent=d.nextCost===null?'Максимум':'Улучшить · '+d.nextCost.toLocaleString('ru-RU')+' 🪙';
   button.addEventListener('click',()=>purchase('decor',d.id));
   line.append(label,button);area.append(line);
  }
 }
 function refreshCamo(){
  const area=panels.get('camo');area.replaceChildren();
  const title=document.createElement('h3');title.textContent='Камуфляжи';area.append(title);
  if(!window.TFBirthday?.visible()&&!window.TFBirthday?.owned()){const empty=document.createElement('p');empty.textContent='У вас пока нет камуфляжей.';area.append(empty);return;}
  const card=document.createElement('div');card.className='tf2ProgressCard';
  const swatch=document.createElement('canvas');swatch.style.cssText='width:100%;height:auto;max-height:140px;object-fit:cover;border-radius:10px;border:1px solid #d5ad69';
  swatch.setAttribute('aria-label','Камуфляж Праздничное сияние');
  import('/tf2/birthday-camo.js?v=20270101-v1').then(m=>m.paintBirthdayCamo(swatch,512)).catch(console.error);
  const name=document.createElement('h3');name.textContent='✨ Праздничное сияние';
  const description=document.createElement('p');description.textContent='Эксклюзивный · золотые ленты, мерцающие звёзды и фиолетовая эмаль.';
  const equip=document.createElement('button');const owned=window.TFBirthday?.owned(),active=window.TFBirthday?.equipped();
  equip.disabled=!owned;equip.textContent=active?'Снять камуфляж':owned?'Нанести на танк':'Закрыто · подарок ко дню рождения';
  equip.onclick=()=>{if(window.TFBirthday?.equip(!active)){refreshCamo();refreshScene();}};
  card.append(swatch,name,description,equip);area.append(card);
 }
 function purchase(kind,id){
  const result=window.TF2EstateBridge?.upgradeHangar?.(kind,id);
  if(!result?.ok){message.textContent=result?.error||'Не удалось выполнить улучшение';return}
  message.textContent='✓ Улучшение приобретено';
  refreshScene();refreshUpgrades();refreshViewData()
 }
 function openTab(key){
  const expanding=panels.get(key).hidden;
  for(const [k,area] of panels){area.hidden=true;tabs.get(k).setAttribute('aria-expanded','false')}
  layout.classList.remove('tf2HangarBattlesOpen');
  if(!expanding)return;
  panels.get(key).hidden=false;
  tabs.get(key).setAttribute('aria-expanded','true');
  layout.classList.add('tf2HangarBattlesOpen');
  if(key==='battles'){
   const garage=document.getElementById('garage'),area=panels.get(key);
   if(garage){const replayTools=document.getElementById('replays')?.closest('section');if(replayTools){replayTools.classList.add('tf2ReplayTools');moveIntoHangarStats(replayTools,area)}moveIntoHangarStats(garage,area);garage.hidden=false;
    try{if(window.TF2EstateBridge?.openSection)window.TF2EstateBridge.openSection('garage');else if(typeof render==='function')render()}catch(e){console.error('TF2 garage stats:',e)}
   }
  }else if(key==='upgrades')refreshUpgrades();else if(key==='camo')refreshCamo();
 }
 for(const [key] of sections)tabs.get(key).onclick=()=>openTab(key);
 layout.append(room,aside);panel.append(layout);refreshScene();
 refreshHangarCalendar=()=>{if(layout.isConnected&&!panels.get('upgrades').hidden)refreshUpgrades()};
}
function moveIntoHangarStats(garage,stats){
 if(!originalPositions.has(garage)){
  const mark=document.createComment('TF2 garage original position');
  garage.parentNode.insertBefore(mark,garage);
  originalPositions.set(garage,mark)
 }
 stats.append(garage);
}
async function openAddon(kind){try{if(kind==='pets'&&petUnlocked()){if(!window.TFCompanions)await import('/pets.js?v=20261222-companions-v1');window.TFCompanions?.open()}else if(kind==='detective'&&detectiveUnlocked()){if(!window.TFDetective)await import('/detective.js?v=20261223-104-weekly-cap-v1');window.TFDetective?.open()}}catch(e){console.error(e);alert('Не удалось открыть раздел. Обнови страницу.')}}
function openInterior(z){
 if(!z)return;if(z.kind==='pets'||z.kind==='detective'){openAddon(z.kind);return}if(buildableZone(z)){constructionDialog(z.name);return}if(!availableZone(z))return;
 if(window.TFFestivals?.isZone(z)){window.TFFestivals.open(z.kind.slice(9));return}
 if(z.kind==='winter'&&!winterActive())return;
 if(z.kind==='love'&&!loveActive())return;
 if(z.kind==='expansion'){changeDistrict('zarechye');return}
 if(z.kind==='return'){changeDistrict('estate');return}
 const isWinter=z.kind==='winter',isLove=z.kind==='love',isGarage=z.name==='garage',elPanel=document.getElementById(isGarage?'garage':'farm');
 if(!elPanel)return;
 if(interiorActive)closeInterior();
 interiorActive=true;scene.hidden=true;window.TFNetwork?.setContext(z.kind);
 overlay.querySelector('#tf2Interior').hidden=false;
 overlay.querySelector('#tf2InteriorName').textContent=z.label;overlay.querySelector('#tf2HousePets').hidden=!(z.kind==='house'&&petUnlocked());
 const content=overlay.querySelector('#tf2InteriorContent');
 if(isGarage){
  disposeMapHangar();disposeFieldRenderer();disposeHouseRenderer();
  initializeHangarInterior(content);
 }else{
  moveIntoInterior(elPanel);elPanel.hidden=false;
  if(z.kind==='field')ensureFieldRenderer()
  if(z.kind==='house')ensureHouse()
 }
 try{
  if(isWinter){window.TF2HolidayBridge?.render?.()}
  else if(isLove){window.TF2SeasonalBridge?.open?.()}
  else if(isGarage){/* The tank is visible; battle filters load on the right when selected. */}
  else{
   if(window.TF2EstateBridge?.openSection){window.TF2EstateBridge.openSection(z.name)}
   else {if(typeof farmPage!=='undefined')farmPage=z.name;if(typeof renderFarm==='function')renderFarm()}
  }
 }catch(err){
  console.error('TF2 interior failed',err);
  overlay.querySelector('#tf2InteriorContent').insertAdjacentText('afterbegin','Ошибка открытия раздела: '+err.message)
 }
 overlay.querySelector('#tf2Interior').scrollTop=0
}
function selectZone(z){selectedZone=z;if(z&&(availableZone(z)||buildableZone(z)))openInterior(z)}
function enterSelected(){if(selectedZone)openInterior(selectedZone)}
function clientRotate(delta,tilt=0){noteCameraInput();targetYaw+=delta;targetPitch=Math.max(MIN_PITCH,Math.min(MAX_PITCH,targetPitch+tilt));if(prefersReduced){view.yaw=targetYaw;view.pitch=targetPitch;HALF_Y=HALF_X*Math.sin(view.pitch)}renderOnce();}
function renderOnce(){if(prefersReduced&&open)draw()}
setInterval(()=>{if(open&&prefersReduced&&!interiorActive)renderOnce()},30000);
function zoom(f){noteCameraInput();
 view.zoom=Math.min(3.1,Math.max(.5,view.zoom*f));
 renderOnce()
}
function reset(){targetYaw=0;targetPitch=DEFAULT_PITCH;HALF_Y=16;view={x:0,y:0,zoom:1,yaw:0,pitch:DEFAULT_PITCH};renderOnce()}
function hide(){if(!stagingDeveloper||!open)return;closeInterior();if(layoutMode)setLayoutMode(false);open=false;disposeMapHangar();disposeFieldRenderer();disposeHouseRenderer();disposeTerrain();disposeEstateArt();overlay.hidden=true;cancelAnimationFrame(raf);raf=0;pointer.clear();gesture=null;moving=false;document.body.style.overflow=overlay.dataset.prevOverflow||'';document.documentElement.removeAttribute('data-tf2-entry');document.body.classList.remove('tf2Primary');if(typeof showWorld==='function')showWorld()}
function show(){
 if(open)return;
 open=true;document.documentElement.setAttribute('data-tf2-entry','');document.body.classList.add('tf2Primary');mapHangarFailed=false;fieldFailed=false;houseFailed=false;terrainFailed=false;overlay.hidden=false;overlay.dataset.prevOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 for(const id of ['world','farm','garage']){const el=document.getElementById(id);if(el)el.hidden=true}
 rebuildWorld(true);refreshViewData();lastDrawTime=-Infinity;raf=requestAnimationFrame(draw)
}

function onPointerDown(e){
 if(!open||interiorActive||e.target.closest?.('#tf2TouchModes,#tf2Controls,button'))return;
 if(e.pointerType==='mouse'&&e.button!==0&&e.button!==1&&e.button!==2)return;
 if(e.cancelable)e.preventDefault();
 try{scene.setPointerCapture(e.pointerId)}catch{}
 pointer.set(e.pointerId,position(e));
 if(pointer.size===1){
  lastPosition=position(e);downPosition=position(e);dragged=false;mouseButton=e.button;ignoreTap=e.pointerType==='mouse'&&e.button!==0;
  moving=true;gesture=null;layoutDrag=layoutMode&&(e.pointerType!=='mouse'||e.button===0)?pickZone(e):null;scene.classList.add('dragging')
 }else{
  gesture=touchGesture();lastPosition=null;dragged=true;ignoreTap=true;
 }
}
function distance(){const g=touchGesture();return g?g.dist:0}
function onPointerMove(e){
 if(!pointer.has(e.pointerId))return;noteCameraInput();
 if(e.cancelable)e.preventDefault();
 const previous=pointer.get(e.pointerId);pointer.set(e.pointerId,position(e));
 if(pointer.size===1){
  if(!lastPosition){lastPosition=position(e);return}
  const dx=e.clientX-lastPosition.x,dy=e.clientY-lastPosition.y;
  if(downPosition&&Math.hypot(e.clientX-downPosition.x,e.clientY-downPosition.y)>5)dragged=true;
  const pan=e.pointerType==='mouse'?mouseButton===1||(mouseButton===0&&!e.shiftKey&&touchMode==='pan'):touchMode==='pan';
  if(layoutDrag&&pan&&dragged){layoutPicked=layoutDrag;layoutNotice(layoutDrag.label+': отпусти на нужном участке.')}else if(pan){view.x+=dx;view.y+=dy}
  else {clientRotate(dx*.0055,-dy*.0045)}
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
 if(pointer.size===1&&e.type==='pointerup'){
  if(layoutMode&&!ignoreTap){if(dragged&&layoutDrag){moveLot(layoutDrag,lotAt(e));}else if(!dragged)layoutTap(e)}
  else if(!dragged&&!ignoreTap)selectZone(pickZone(e));
 }
 layoutDrag=null;
 pointer.delete(e.pointerId);
 if(pointer.size>=2){gesture=touchGesture();lastPosition=null}
 else if(pointer.size===1){lastPosition=[...pointer.values()][0];downPosition=null;gesture=null;ignoreTap=true}
 else{lastPosition=null;downPosition=null;gesture=null;lastDistance=0;moving=false;scene.classList.remove('dragging')}
 renderOnce()
}
function onWheel(e){
 if(e.target.closest?.('#tf2TouchModes,#tf2Controls,button'))return;
 e.preventDefault();
 const r=scene.getBoundingClientRect(),old=view.zoom,delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?scene.clientHeight:1);
 zoom(Math.exp(-Math.max(-180,Math.min(180,delta))*.0018));
 const ratio=view.zoom/old,mx=e.clientX-r.left-r.width*.5,my=e.clientY-r.top-r.height*.49;
 view.x=mx-(mx-view.x)*ratio;view.y=my-(my-view.y)*ratio;renderOnce()
}
// Ordinary field scrolling, with the original right-hand controls following
// the viewport. The redundant building navigation is hidden on the field.
function installFieldStickySidebar(){
 if(typeof renderFarm!=='function')return;
 const previous=renderFarm;
 let observer=null;
 renderFarm=function(){
  const root=document.getElementById('farm'),content=root?.closest('#tf2InteriorContent');
  const onField=!!content&&typeof farmPage!=='undefined'&&farmPage==='Поле';
  const oldLayout=onField?root.querySelector('.tf2StickyField'):null;
  const oldSide=oldLayout?.querySelector('.fieldside');
  const scrollY=oldLayout?content.scrollTop:0,sideY=oldSide?.scrollTop||0;
  observer?.disconnect();observer=null;
  const result=previous.apply(this,arguments);
  if(!onField)return result;
  const layout=root.querySelector('.fieldlayout'),side=layout?.querySelector('.fieldside');
  if(!layout||!side)return result;
  layout.classList.add('tf2StickyField');
  const update=()=>{
   if(!layout.isConnected||!root.closest('#tf2InteriorContent'))return;
   const top=12;
   layout.style.setProperty('--tf-field-sticky-top',Math.ceil(top)+'px');
   layout.style.setProperty('--tf-field-sticky-height',Math.max(120,Math.floor(content.clientHeight-top-12))+'px');
  };
  update();
  if(typeof ResizeObserver==='function'){
   observer=new ResizeObserver(update);observer.observe(content);
  }
  if(oldLayout){content.scrollTop=scrollY;side.scrollTop=sideY}
  return result;
 };
}
function setup(){
 const style=document.createElement('link');style.rel='stylesheet';style.href='/tf2/tf2.css?v=20261223-visual-v1';document.head.append(style);const hudStyle=document.createElement('link');hudStyle.rel='stylesheet';hudStyle.href='/tf2/hud.css?v=20261224-calendar-test-v2';document.head.append(hudStyle);const premiumStyle=document.createElement('link');premiumStyle.rel='stylesheet';premiumStyle.href='/tf2/premium-hud.css?v=20261225-release114';document.head.append(premiumStyle);
 const map=document.getElementById('estateMap');
 if(!map)return;
 overlay=document.createElement('div');overlay.id='tf2Overlay';overlay.hidden=true;
 overlay.innerHTML='<header id="tf2Top"><div class="tf2HeaderMain"><div id="tf2Brand"><span class="tf2BrandEmblem" aria-hidden="true"><i></i><i></i><i></i></span><span class="tf2BrandWord"><small>Версия 1.1.4</small><strong>TANKFARM</strong></span></div> <button id="tf2ProfileButton" type="button" title="Открыть профиль усадьбы"><strong>⭐ Усадьба · уровень —</strong><progress value="0" max="1" aria-label="Опыт до следующего уровня"></progress><small>0 / 1 опыта</small></button> <span id="tf2Level" hidden></span><div class="tf2Wallet"><div class="tf2Chip" id="tf2Coins"><span class="tf2CoinIcon" aria-hidden="true">◉</span><span><small>Монеты</small><strong id="tf2CoinValue">—</strong></span></div><button id="tf2DailyVisit" type="button" aria-label="Календарь ежедневных наград"><span>Серия —</span></button></div><span class="tf2Chip" id="tf2OnlineGame" aria-live="polite">Онлайн: —</span><span class="tf2Chip tf2HiddenXP" id="tf2XP">⭐ —</span></div><nav id="tf2Community" aria-label="Навигация усадьбы"> <button id="tf2Mail" type="button"><span class="tfHudIcon" aria-hidden="true">✉</span><span class="tfHudLabel">Почта</span> <span class="tf2MailBadge" hidden>0</span></button> <button id="tf2Friends" type="button"><span class="tfHudIcon" aria-hidden="true">♟</span><span class="tfHudLabel">Друзья</span></button> <button id="tf2Messages" type="button"><span class="tfHudIcon" aria-hidden="true">☏</span><span class="tfHudLabel">Сообщения</span></button> <button id="tf2Rating" type="button"><span class="tfHudIcon" aria-hidden="true">♜</span><span class="tfHudLabel">Рейтинг</span></button> <button id="tf2Winter" type="button" hidden>🎄 Новогодний ивент</button> <button id="tf2Love" type="button" hidden>💘 Купидон</button> <button id="tf2Install" type="button"><span class="tfHudIcon" aria-hidden="true">↓</span><span class="tfHudLabel">Установить</span></button></nav></header> <main id="tf2Scene"><div id="tf2Controls" role="group" aria-label="Управление камерой и постройками"> <button id="tf2RotateL" title="Повернуть влево" aria-label="Повернуть влево">↶</button><button id="tf2RotateR" title="Повернуть вправо" aria-label="Повернуть вправо">↷</button> <button id="tf2TiltUp" title="Вид сверху" aria-label="Наклонить камеру сверху">↑</button><button id="tf2TiltDown" title="Вид ниже" aria-label="Опустить камеру">↓</button> <button id="tf2ZoomIn" title="Приблизить" aria-label="Приблизить">＋</button><button id="tf2ZoomOut" title="Отдалить" aria-label="Отдалить">−</button> <button id="tf2Reset" title="Восстановить положение камеры" aria-label="Восстановить положение камеры">⌖</button><button id="tf2LayoutEdit" type="button" aria-pressed="false" title="Расставить постройки">✥ Расставить</button><button id="tf2LayoutReset" type="button" hidden>Сбросить расстановку</button> </div> <div id="tf2TouchModes" role="group" aria-label="Управление камерой"><button id="tf2ModePan" type="button" class="active" aria-pressed="true">✥ Двигать</button><button id="tf2ModeRotate" type="button" aria-pressed="false">⟳ Вращать</button></div> <button id="tf2District" type="button" hidden>Заречье →</button><button id="tf2Rail" type="button" hidden>Ж/Д →</button><button id="tf2Space" type="button" hidden>Космодром →</button><canvas id="tf2Canvas" aria-label="Изометрическая 2.5D-карта усадьбы"></canvas> <div id="tf2Weather" aria-hidden="true"></div> <div id="tf2Help">ЛКМ · движение &nbsp; ПКМ · вращение &nbsp; Колесо · масштаб</div> <div id="tf2LayoutNotice" role="status" hidden></div><div id="tf2Error"></div> </main> <section id="tf2Interior" hidden><div id="tf2InteriorBar"><button id="tf2BackToMap">← К карте усадьбы</button><strong id="tf2InteriorName">Раздел</strong><button id="tf2HousePets" type="button" hidden>Двор питомцев</button></div><div id="tf2InteriorContent"></div></section> <div id="tf2Profile" hidden><div id="tf2ProfileCard"><div class="tf2ProfileHeading"><strong>Профиль усадьбы</strong><button id="tf2ProfileClose">✕</button></div><div id="tf2ProfileBody"></div></div></div> <footer id="tf2Bottom"><span>Усадьба расширяется по мере открытия построек</span><span>TankFarm · <span id="tf2CloudText">Прогресс сохраняется</span></span></footer>';
 document.body.append(overlay);
 document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!open||!b||b.disabled||!b.closest('#tf2Overlay,dialog,#tfCharacter,#tfPets,#tfDetective,#tfFestival,#railwayScreen'))return;if(b.matches('.fieldtile')){window.TF2FieldInput?.();return}const r=b.getBoundingClientRect();if(!r.width||!r.height)return;b.style.setProperty('--tf-press-x',((e.clientX-r.left)/r.width*100)+'%');b.style.setProperty('--tf-press-y',((e.clientY-r.top)/r.height*100)+'%');b.classList.remove('tfButtonPulse');void b.offsetWidth;b.classList.add('tfButtonPulse');},{capture:true,passive:true});
 import('/estate-network-ui.js?v=20261224-calendar-test-v2').then(m=>m.attach(overlay)).catch(console.warn);import('/daily-visit-ui.js?v=20261224-calendar-test-v2').then(m=>m.attach(overlay)).catch(e=>{console.warn('Daily visit calendar',e);const b=overlay.querySelector('#tf2DailyVisit');b.disabled=true;b.title='Не удалось загрузить календарь. Обновите страницу.'});if(Number.isFinite(window.TFOnlineCount))overlay.querySelector('#tf2OnlineGame').textContent='🟢 Онлайн: '+window.TFOnlineCount.toLocaleString('ru-RU');scene=overlay.querySelector('#tf2Scene');canvas=overlay.querySelector('#tf2Canvas');ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx){document.getElementById('tf2Startup')?.remove();overlay.hidden=false;overlay.querySelector('#tf2Scene').innerHTML='<p style="padding:24px">Не удалось запустить карту. Обновите страницу или откройте игру в браузере с поддержкой Canvas.</p>';return}

 overlay.querySelector('#tf2ZoomIn').addEventListener('click',()=>zoom(1.2));
 overlay.querySelector('#tf2ZoomOut').addEventListener('click',()=>zoom(1/1.2));
 overlay.querySelector('#tf2Reset').addEventListener('click',reset);overlay.querySelector('#tf2HousePets').onclick=()=>{openAddon('pets')};
 const railBtn=overlay.querySelector('#tf2Rail');if(stagingDeveloper&&window.tankFarmRailway){railBtn.hidden=!window.tankFarmRailway.isUnlocked?.();railBtn.onclick=()=>{window.tankFarmRailway.open()}}
 const spaceBtn=overlay.querySelector('#tf2Space');spaceBtn.onclick=async()=>{if(!stagingDeveloper||getProfileData().level<1000||spaceBtn.disabled)return;spaceBtn.disabled=true;spaceBtn.textContent='Загрузка…';try{if(!window.TFSpaceComplex)await import('/space-complex.js?v=20261222-space-v1');if(!window.TFSpaceComplex?.open())throw Error('Космический комплекс недоступен')}catch(e){console.error(e);alert('Не удалось открыть космический комплекс. Попробуйте обновить страницу.')}finally{spaceBtn.disabled=false;spaceBtn.textContent='Космодром →'}};
 overlay.querySelector('#tf2District').addEventListener('click',()=>changeDistrict(district==='estate'?'zarechye':'estate'));
 overlay.querySelector('#tf2LayoutEdit').addEventListener('click',()=>{if(!interiorActive)setLayoutMode(!layoutMode)});
 overlay.querySelector('#tf2LayoutReset').addEventListener('click',()=>{if(confirm('Вернуть первоначальное расположение построек?')){if(district==='zarechye')window.TF2EstateBridge?.saveZarechyeLayout?.({});else window.TF2EstateBridge?.saveEstateLayout?.({});layoutPicked=null;rebuildWorld(true);renderOnce()}});
 overlay.querySelector('#tf2Mail').addEventListener('click',()=>openInterior({name:'Почта',kind:'mail',label:'Почта'}));
 overlay.querySelector('#tf2Friends').addEventListener('click',()=>openSocial('friends'));
 overlay.querySelector('#tf2Messages').addEventListener('click',()=>openSocial('messages'));
 overlay.querySelector('#tf2Rating').addEventListener('click',()=>openSocial('rating'));
 overlay.querySelector('#tf2Winter').addEventListener('click',()=>openInterior(winterZone));
 overlay.querySelector('#tf2Love').addEventListener('click',()=>openInterior(loveZone));
 overlay.querySelector('#tf2ProfileButton').addEventListener('click',profileOpen);
 overlay.querySelector('#tf2ProfileClose').addEventListener('click',()=>overlay.querySelector('#tf2Profile').hidden=true);
 overlay.querySelector('#tf2Profile').addEventListener('click',e=>{if(e.target.id==='tf2Profile')e.currentTarget.hidden=true});
 overlay.querySelector('#tf2ModePan').addEventListener('click',()=>setTouchMode('pan'));
 overlay.querySelector('#tf2ModeRotate').addEventListener('click',()=>setTouchMode('rotate'));
 setTouchMode('pan');
 overlay.querySelector('#tf2RotateL').addEventListener('click',()=>clientRotate(-Math.PI/4));
 overlay.querySelector('#tf2RotateR').addEventListener('click',()=>clientRotate(Math.PI/4));
 overlay.querySelector('#tf2TiltUp').addEventListener('click',()=>clientRotate(0,Math.PI/18));
 overlay.querySelector('#tf2TiltDown').addEventListener('click',()=>clientRotate(0,-Math.PI/18));
 overlay.querySelector('#tf2BackToMap').addEventListener('click',closeInterior);
 scene.addEventListener('pointerdown',onPointerDown);
 scene.addEventListener('pointermove',onPointerMove);
 scene.addEventListener('pointerup',onPointerEnd);
 scene.addEventListener('pointercancel',onPointerEnd);
 scene.addEventListener('lostpointercapture',onPointerEnd);
 scene.addEventListener('wheel',onWheel,{passive:false});
 scene.addEventListener('contextmenu',e=>e.preventDefault());
 scene.addEventListener('dblclick',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
  if(document.getElementById('tfFestival')||document.getElementById('tfVisitCalendar')?.open||!open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true],#tfDevPanel,#tfDetective,.railwayScreen'))return;
  const code=e.code||'',key=({KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyQ:'q',KeyE:'e',KeyR:'r',Equal:'+',Minus:'-'})[code]||e.key.toLowerCase();
  if(key==='escape'){e.preventDefault();const profile=overlay.querySelector('#tf2Profile');if(!profile.hidden){profile.hidden=true;return}if(layoutMode)setLayoutMode(false);else if(interiorActive)closeInterior();else reset();return}
  if(interiorActive){
   if(roomController&&['r','w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
    e.preventDefault();e.stopPropagation();if(key==='r')roomController.turn?.();else roomController.nudge?.(key==='a'||key==='arrowleft'?-.14:key==='d'||key==='arrowright'?.14:0,key==='w'||key==='arrowup'?-.14:key==='s'||key==='arrowdown'?.14:0)
   }else if(key==='r'&&exteriorController){e.preventDefault();e.stopPropagation();exteriorController.reset?.()}
   return
  }
  if(document.getElementById('tfFestival'))return;
  if(e.shiftKey&&['w','s','arrowup','arrowdown'].includes(key)){e.preventDefault();e.stopPropagation();clientRotate(0,(key==='w'||key==='arrowup'?1:-1)*Math.PI/36);return}
  if(['q','e','a','d','w','s','r','arrowleft','arrowright','arrowup','arrowdown','+','-'].includes(key)){
   e.preventDefault();e.stopPropagation();noteCameraInput();if(key==='q')clientRotate(-Math.PI/12);else if(key==='e')clientRotate(Math.PI/12);else if(key==='r')reset();else if(key==='a'||key==='arrowleft')view.x+=50;else if(key==='d'||key==='arrowright')view.x-=50;else if(key==='w'||key==='arrowup')view.y+=50;else if(key==='s'||key==='arrowdown')view.y-=50;else zoom(key==='+'?1.12:.9);renderOnce()
  }
 },true);
 resizeObserver=new ResizeObserver(()=>renderOnce());resizeObserver.observe(scene);
 window.tankFarm2Beta={open:show,close:closeInterior,isOpen:()=>open,backToMap:closeInterior,refresh(){
 if(!open)return;
 rebuildWorld();refreshViewData();renderOnce()
},navigate(name){
 if(!open)return false;if(name==='Библиотека')name='Коллекции';
 const z=name==='Новогодний ивент'?winterZone:name==='День всех влюблённых'?loveZone:[...ZONES,...zarechyeZones,returnZone].find(x=>x.name===name);
 if(z&&(availableZone(z)||buildableZone(z))){openInterior(z);return true}
 if(name==='Почта'||name==='Задания'){openInterior({name,kind:'mail',label:name});return true}
 return false
}};
 if(stagingDeveloper){window.tankFarm2Beta.refreshCalendar=()=>refreshHangarCalendar?.();window.tankFarm2Beta.openLegacyForDev=hide;window.tankFarm2Beta.timePreview={status:timePreviewStatus,set:setPreviewTime,reset:()=>setPreviewTime(null)}}
 // Route all existing return buttons and construction completion actions into 2.0.
 if(typeof refreshZones==='function'){const legacyRefresh=refreshZones;refreshZones=function(){if(open)return;return legacyRefresh.apply(this,arguments)}}
 if(typeof showWorld==='function'){const legacyWorld=showWorld;showWorld=function(){if(open){closeInterior();return}return legacyWorld.apply(this,arguments)}}
 if(typeof enterZone==='function'){const legacyEnter=enterZone;enterZone=function(name){if(!open)return legacyEnter.apply(this,arguments);if(window.tankFarm2Beta.navigate(name))return;if(typeof constructionOrder!=='undefined'&&constructionOrder.includes(name)&&eligibleBuild(name))constructionDialog(name)}}
 installFieldStickySidebar();
 show();
 const cover=document.getElementById('tf2Startup');if(cover){
  ensureTerrain();ensureFieldRenderer();ensureHouse();ensureEstateArt();ensureMapHangar();
  const began=performance.now();
  function ready(){const states=[!!(terrainRenderer||terrainFailed),!!(fieldRenderer||fieldFailed),!!(houseRenderer||houseFailed),!!(estateArt||estateArtFailed),!!(mapHangarSprite||mapHangarFailed),!!hudStyle.sheet&&!!premiumStyle.sheet];const n=states.filter(Boolean).length;
   cover.querySelector('progress').value=n;cover.querySelector('#tf2StartupMessage').textContent='Подготовка 3D-усадьбы · '+n+'/6';
   if(n===6){renderOnce();requestAnimationFrame(()=>requestAnimationFrame(()=>{cover.style.opacity='0';setTimeout(()=>cover.remove(),250)}));return}
   if(performance.now()-began>18000){cover.querySelector('#tf2StartupMessage').textContent='Медленная загрузка моделей';cover.querySelector('#tf2StartupRetry').hidden=false;let b=document.createElement('button');b.textContent='Войти с доступными моделями';b.onclick=()=>cover.remove();cover.append(b);return}setTimeout(ready,120)
  }ready()
 }

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
