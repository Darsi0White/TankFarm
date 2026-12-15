/* TankFarm 2.0 — opt-in, read-only isometric prototype. STAGING ONLY.
 * No cloud API calls, no game state changes. Canvas2D isometric renderer
 * chosen for dependable mobile/browser support without a CDN dependency. */
(function(){
'use strict';
if(location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
let open=false, raf=0,canvas,ctx,overlay,scene,launch,resizeObserver;
let view={x:0,y:0,zoom:1},pointer=new Map(),moving=false,lastPosition=null,lastDistance=0,clock=0;
const WORLD=13,HALF_X=46,HALF_Y=24;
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
function iso(x,y,z=0){return {x:(x-y)*HALF_X,y:(x+y)*HALF_Y-z}}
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
function draw(){
 if(!open)return;
 const w=scene.clientWidth,h=scene.clientHeight;
 const dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 }
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 ctx.save();
 const scale=view.zoom*Math.min(w/1070,h/670,1.15);
 ctx.translate(w*.50+view.x,h*.37+view.y);
 ctx.scale(scale,scale);
 ctx.shadowColor='#172e3044';ctx.shadowBlur=15;ctx.shadowOffsetY=6;
 pPath([iso(-.75,-.75,-4),iso(WORLD+.75,-.75,-4),iso(WORLD+.75,WORLD+.75,-4),iso(-.75,WORLD+.75,-4)],'#587450');
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 for(let row=0;row<WORLD;row++)for(let col=0;col<WORLD;col++)grassTile(col,row);
 for(let i=1;i<12;i++){
  for(let j=1;j<12;j++)if((i===7&&j>=2&&j<=10)||(j===7&&i>=2&&i<=10))road(i,j);
 }
 for(let x=9;x<13;x++)for(let y=0;y<4;y++)if((x-10.4)**2+(y-1.6)**2<5.4)water(x,y);
 for(let x=1;x<6;x++)for(let y=9;y<12;y++)cropPlot(x,y,sampleFarm().plots[(y-9)*5+x-1],(y-9)*5+x);
 for(let i=0;i<5;i++){fence(.6+i,8.75,1);fence(.6+i,12.15,1)}
 for(let i=0;i<9;i++)tree(1+(i%3)*1.3,1+Math.floor(i/3)*1.35,.76+(i%3)*.07,i);
 const levelData=sampleFarm();
 house(4.0,2.7,levelData.house);
 well(9.5,7.8);
 for(let i=0;i<19;i++){const x=((i*7+3)%124)/10,y=((i*11+4)%122)/10;if(x>8.6&&y<4.2||x<6&&y>8.3||x>3.7&&x<8&&y>2.3&&y<6.6)continue;bush(x,y)}
 textAt(3.2,12.6,'ПОЛЕ','800 13px system-ui','#fff5dc');
 textAt(2.4,5.5,'САД','800 13px system-ui','#fff5dc');
 ctx.restore();
 if(!prefersReduced){clock+=.016;raf=requestAnimationFrame(draw)}
}
function renderOnce(){if(prefersReduced&&open)draw()}
function zoom(f){
 view.zoom=Math.min(3.1,Math.max(.5,view.zoom*f));
 renderOnce()
}
function reset(){view={x:0,y:0,zoom:1};renderOnce()}
function hide(){if(!open)return;open=false;overlay.hidden=true;cancelAnimationFrame(raf);raf=0;pointer.clear();moving=false;document.body.style.overflow=overlay.dataset.prevOverflow||''}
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
 if(!open)return;scene.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointer.size===1){lastPosition={x:e.clientX,y:e.clientY};moving=true;scene.classList.add('dragging')}
 if(pointer.size===2)lastDistance=distance()
}
function distance(){let a=[...pointer.values()];return a.length<2?0:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
function onPointerMove(e){
 if(!pointer.has(e.pointerId))return;pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointer.size===1&&lastPosition){view.x+=e.clientX-lastPosition.x;view.y+=e.clientY-lastPosition.y;lastPosition={x:e.clientX,y:e.clientY}}
 else if(pointer.size===2){let newD=distance();if(lastDistance>0&&newD>0)zoom(newD/lastDistance);lastDistance=newD;lastPosition=null}
 renderOnce()
}
function onPointerEnd(e){pointer.delete(e.pointerId);lastPosition=pointer.size===1?[...pointer.values()][0]:null;if(pointer.size<2)lastDistance=0;if(!pointer.size){moving=false;scene.classList.remove('dragging')}renderOnce()}
function onWheel(e){e.preventDefault();zoom(e.deltaY<0?1.12:.89)}
function setup(){
 const style=document.createElement('link');style.rel='stylesheet';style.href='/tf2/tf2.css?v=1';document.head.append(style);
 const map=document.getElementById('estateMap');
 if(!map)return;
 const header=document.querySelector('#world .row')||map.parentElement;
 launch=document.createElement('button');launch.id='tf2Launch';launch.type='button';launch.textContent='🌿 TankFarm 2.0 Beta';launch.title='Новая изометрическая карта — только тестовая версия';header.append(launch);
 overlay=document.createElement('div');overlay.id='tf2Overlay';overlay.hidden=true;
 overlay.innerHTML='<header id="tf2Top"><div id="tf2Brand">🌿 TANKFARM <span class="tf2Beta">2.0 BETA</span></div><div class="tf2Chip" id="tf2Level">Уровень —</div><div class="tf2Chip" id="tf2Coins">🪙 —</div><div class="tf2Chip" id="tf2XP">⭐ —</div><div id="tf2Controls"><button id="tf2ZoomIn" title="Приблизить">＋</button><button id="tf2ZoomOut" title="Отдалить">−</button><button id="tf2Reset">⌖ Центр</button><button id="tf2Close">✕ Вернуться к игре</button></div></header><main id="tf2Scene"><canvas id="tf2Canvas" aria-label="Изометрическая 2.5D-карта усадьбы"></canvas><div id="tf2Flag"><strong>Усадьба 2.0</strong>Визуальный прототип · этап 1</div><div id="tf2Help">🖱 Перетаскивай карту мышью или пальцем. Колёсико мыши и жест двумя пальцами меняют масштаб. Это визуальный режим — прогресс не изменяется.</div><div id="tf2Error"></div></main><footer id="tf2Bottom"><span>Дом · поле · сад · колодец · пруд · дорожки</span><span>Только тестовая версия • старая карта сохранена</span></footer>';
 document.body.append(overlay);scene=overlay.querySelector('#tf2Scene');canvas=overlay.querySelector('#tf2Canvas');ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx){launch.disabled=true;launch.textContent='2.0: Canvas недоступен';return}
 launch.addEventListener('click',show);
 overlay.querySelector('#tf2Close').addEventListener('click',hide);
 overlay.querySelector('#tf2ZoomIn').addEventListener('click',()=>zoom(1.2));
 overlay.querySelector('#tf2ZoomOut').addEventListener('click',()=>zoom(1/1.2));
 overlay.querySelector('#tf2Reset').addEventListener('click',reset);
 scene.addEventListener('pointerdown',onPointerDown);
 scene.addEventListener('pointermove',onPointerMove);
 scene.addEventListener('pointerup',onPointerEnd);
 scene.addEventListener('pointercancel',onPointerEnd);
 scene.addEventListener('wheel',onWheel,{passive:false});
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')hide()});
 resizeObserver=new ResizeObserver(()=>renderOnce());resizeObserver.observe(scene);
 window.tankFarm2Beta={open:show,close:hide};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();