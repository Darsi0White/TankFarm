(function(){
'use strict';
const stagingDev=!!window.__TANKFARM_DEV_ALLOWED__&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
const eventYear=()=>new Date(now()+4*3600000).getUTCFullYear();
const holidaySeasonYear=()=>{const t=new Date(now()+4*3600000);return t.getUTCMonth()===11?t.getUTCFullYear():t.getUTCFullYear()-1};
const NY_START=()=>Date.parse(holidaySeasonYear()+'-12-11T00:00:00+04:00');
const NY_END=()=>Date.parse((holidaySeasonYear()+1)+'-01-11T00:00:00+04:00');
const LOVE_START=()=>Date.parse(eventYear()+'-02-14T00:00:00+04:00');
const LOVE_END=()=>Date.parse(eventYear()+'-02-15T00:00:00+04:00');
let offset=null,mode='',timer=null,playing=false;
window.tankFarmEventNow=()=>Date.now()+(offset||0);
const now=()=>window.tankFarmEventNow(),id=x=>document.getElementById(x);
const elem=(tag,p,t,cl)=>{const a=document.createElement(tag);if(t!==undefined)a.textContent=t;if(cl)a.className=cl;if(p)p.append(a);return a};
const season=()=>now()>=LOVE_START()&&now()<LOVE_END()?'love':now()>=NY_START()&&now()<NY_END()?'winter':'green';
const state=()=>{
 farm.valentineYears??={};
 const key=String(eventYear());
 if(key==='2027'&&farm.valentine2027&&!farm.valentineYears[key])farm.valentineYears[key]=farm.valentine2027;
 const st=farm.valentineYears[key]??={level:1,medal:false,extraMisses:0};if(!st.levelScale20){st.level=st.medal?21:Math.min(20,1+Math.floor((Math.max(1,st.level)-1)*19/49));st.levelScale20=true}return st;
};
const css=elem('style',document.head);
css.textContent=[
'body.tfValentine{background:#ffedf3;color:#563547}',
'body.tfValentine #estateHUD{background:#f9dbe6;color:#633f52;border-color:#e4a8c1}',
'body.tfValentine section,body.tfValentine article{background:#ffe5ef;color:#573047;border-color:#edb3cb}',
'body.tfValentine button{background:#f3c5d9;color:#563249;border-color:#d989aa}',
'body.tfValentine #mapScroll{background:#eebed1}',
'body.tfValentine #estateExpansionSvg{filter:hue-rotate(286deg) saturate(.7)}',
'#tfHearts{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:109}',
'#tfHearts span{position:absolute;top:-35px;color:#e7689d;animation:tfHeartFall linear infinite}',
'@keyframes tfHeartFall{to{transform:translate(70px,110vh) rotate(310deg)}}',
'#tfCupid{cursor:pointer;outline:none}',
'#tfCupid:hover{filter:drop-shadow(0 0 10px #e76d9b)}',
'.tfLovePanel{max-width:800px;margin:12px auto;padding:18px;border:2px solid #eda0bf;border-radius:14px;background:#ffe5f0;color:#563547}',
'.tfLovePanel button{min-height:44px}',
'.tfLoveArena{position:relative;max-width:720px;height:300px;margin:15px auto;overflow:hidden;background:linear-gradient(#fbd5e4,#fff6fa);border:3px solid #e89eba;border-radius:14px;cursor:crosshair;touch-action:manipulation}',
'.tfLoveTarget{position:absolute;z-index:3;display:grid;place-items:center;padding:0!important;border:0!important;background:none!important;font-size:35px;cursor:crosshair;will-change:left,top;touch-action:manipulation}',
'@keyframes tfLoveMove{from{transform:translate(-18px,-12px)}to{transform:translate(18px,12px)}}',
'.tfLoveArrow{position:absolute;pointer-events:none;font-size:28px;animation:tfArrow .4s forwards}',
'@keyframes tfArrow{to{transform:translate(25px,-28px);opacity:0}}',
'.tfLoveMedal{padding:12px;border:1px solid #e584aa;background:#f8ccdd;border-radius:10px;font-size:23px}',
'.tfLoveHazard{position:absolute;z-index:4;display:grid;place-items:center;padding:0!important;border:2px solid #9c526f!important;border-radius:8px;background:repeating-linear-gradient(45deg,#c36585,#c36585 9px,#f3b4cd 9px,#f3b4cd 18px)!important;color:#fff!important;font-size:23px;box-shadow:0 2px 6px #8e365b66;cursor:crosshair;touch-action:manipulation}',
'.tfLoveHazard:focus-visible{outline:3px solid #82244c}',
'.tfLoveArena .tfLoveTarget{color:#e74b8f!important;text-shadow:0 3px 4px #71374d66,0 0 11px #fff0ef;filter:drop-shadow(0 3px 3px #88436588)}',
'.tfLoveArena{background:radial-gradient(ellipse at 50% 12%,#fff5ed 0%,#f2d5dc 40%,#c9a4b7 100%);box-shadow:inset 0 0 42px #8c4a6b55,0 4px 16px #874a592b;border:4px solid #d8a2ac;isolation:isolate}',
'.tfLoveArena::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 12% 18%,#fff9 0 3px,transparent 4px),radial-gradient(circle at 70% 72%,#fff9 0 2px,transparent 3px),linear-gradient(transparent 65%,#90a58b60 65%,#7d978988);background-size:50px 50px,72px 72px,100% 100%}',
'.tfLovePanel{background:linear-gradient(150deg,#fff1f4,#f2d5e0);box-shadow:0 8px 26px #77384d33;border-color:#d6a5af}',
'.tfLoveHazard{background:repeating-linear-gradient(45deg,#79516d,#79516d 9px,#ba829a 9px,#ba829a 18px)!important;border-color:#efc4b8!important}'
].join('\n');
// Developer date controls are now exposed to the unified staging developer panel.
const eventStatus=()=>({now:now(),mode:season(),simulated:offset!==null,
  date:new Date(now()).toLocaleString('ru-RU',{timeZone:'Europe/Samara'}),
  inputDate:new Date(now()+4*3600000).toISOString().slice(0,16)});
if(stagingDev)window.tankFarmSeasonalDev={
 status:eventStatus,
 setDate(value){
  if(!devSnapshot||typeof value!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$/.test(value))return false;
  const t=Date.parse(value+':00+04:00');
  if(!Number.isFinite(t))return false;
  offset=t-Date.now();refresh(true);window.TFFestivals?.refresh?.();return true;
 },
 resetDate(){offset=null;refresh(true);window.TFFestivals?.refresh?.()},
 cupidStatus(){
  const s=state();
  return {active:season()==='love',level:Math.max(1,Math.min(20,Math.floor(Number(s.level)||1))),medal:!!s.medal};
 },
 skipCupidLevel(){
  if(!stagingDev||season()!=='love')return false; // Sandbox check is performed by the developer panel's ensureActive().
  const s=state();
  if(s.medal)return false;
  const current=Math.max(1,Math.min(20,Math.floor(Number(s.level)||1)));
  stop();
  if(current===20){s.level=21;s.medal=true;s.awardedAt=now()}
  else s.level=current+1;
  save();
  if(farmPage==='День всех влюблённых')renderFarm();
  return true;
 }
};
function stop(){if(timer)clearInterval(timer);timer=null;playing=false}
function cleanup(){document.body.classList.remove('tfValentine');id('tfHearts')?.remove();id('tfCupid')?.remove();id('tfLoveGround')?.remove()}
function hearts(){if(id('tfHearts'))return;let p=elem('div',document.body);p.id='tfHearts';p.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){let h=elem('span',p,i%4?'♥':'💗');h.style.left=i*43%99+'%';h.style.fontSize=13+i%15+'px';h.style.animationDuration=7+i%8+'s';h.style.animationDelay=-i*.7+'s'}}
function cupid(){
 const map=id('estateMap');if(!map)return;
 if(!id('tfLoveGround')){let layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.id='tfLoveGround';layer.innerHTML='<rect width="1300" height="680" fill="#ffe1ec" opacity=".66"/>';map.insertBefore(layer,map.querySelector('.mapzone')||map.firstChild)}
 let c=id('tfCupid');
 if(!c){
 c=document.createElementNS('http://www.w3.org/2000/svg','g');c.id='tfCupid';c.setAttribute('transform','translate(1060 485)');c.setAttribute('role','button');c.setAttribute('tabindex','0');
 c.setAttribute('aria-label','Открыть Купидона');
 c.innerHTML='<circle cx="92" cy="90" r="84" fill="#ffd7e8" stroke="#f49bbc" stroke-width="5"/><path d="M66 70Q0 0 38 116L86 100Z M118 70Q185 0 147 116L101 100Z" fill="#fff" stroke="#e8b6ca" stroke-width="3"/><circle cx="92" cy="78" r="32" fill="#f3bd9e"/><path d="M60 62Q92 20 123 61" fill="none" stroke="#f5d477" stroke-width="12"/><circle cx="80" cy="80" r="3"/><circle cx="102" cy="80" r="3"/><path d="M82 95Q93 105 104 95" stroke="#a54c6a" stroke-width="3" fill="none"/><path d="M92 112L71 155 116 155Z" fill="#ef97c1"/><path d="M145 75Q115 112 145 146" stroke="#9e6843" stroke-width="5" fill="none"/><path d="M145 75V146" stroke="#fff" stroke-width="2"/><path d="M106 115L170 99" stroke="#9e6843" stroke-width="4"/><text x="92" y="188" text-anchor="middle" fill="#a13769" font-size="17">14 ФЕВРАЛЯ</text>';
 c.onclick=()=>{farmPage='День всех влюблённых';id('world').hidden=true;tab(true);window.scrollTo(0,0)};
 c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.onclick()}};
 }
 map.append(c);
}
function format(ms){let n=Math.max(0,Math.floor(ms/1000)),d=Math.floor(n/86400),h=Math.floor(n/3600)%24,m=Math.floor(n/60)%60,s=n%60;return (d?d+' д. ':'')+[h,m,s].map(v=>String(v).padStart(2,'0')).join(':')}
function lovePage(root){
 const s=state(),p=elem('div',root,undefined,'tfLovePanel');
 elem('h2',p,'💘 День всех влюблённых');
 const back=elem('button',p,'← На карту');back.onclick=()=>{stop();farmPage='Поле';if(window.tankFarm2Beta?.isOpen?.()){window.tankFarm2Beta.backToMap();return}showWorld()};window.TF2MountZoneOverview?.(p,'love');
 elem('p',p,'14 февраля '+eventYear()+' года, с 00:01 до 23:59 включительно (UTC+4)');
 if(s.medal){elem('p',p,'💗 День всех влюблённых — медаль получена! +1 процентный пункт удачи в колодце.','tfLoveMedal');return}
 if(season()!=='love'){elem('p',p,'Ивент завершён. Оформление снова зелёное.');return}
 elem('p',p,'🏹 Попади по движущимся сердечкам. Всего 20 уровней, каждый сложнее предыдущего.');
 elem('h3',p,'Уровень '+Math.min(20,s.level||1)+' / 20');
 s.extraMisses=Math.max(0,Math.floor(Number(s.extraMisses)||0));
 const shop=elem('div',p);
 const balance=elem('p',shop,'');
 const buy=elem('button',shop,'➕ Купить дополнительный промах — 10 000 монет');
 function paintShop(){
  balance.textContent='Дополнительные попытки: '+s.extraMisses+' • Монет: '+Math.floor(farm.coins||0).toLocaleString('ru-RU');
  buy.disabled=season()!=='love'||Number(farm.coins||0)<10000;
 }
 buy.onclick=()=>{
  if(season()!=='love'||Number(farm.coins||0)<10000)return;
  // Purchased chances are stored with the player's farm, and are spent only on actual misses.
  farm.coins-=10000;s.extraMisses++;
  save();paintShop();
 };
 paintShop();
 const button=elem('button',p,'🏹 Начать уровень'),stats=elem('p',p,'3 бесплатных промаха, затем используются купленные попытки.');
 const arena=elem('div',p,undefined,'tfLoveArena');
 let hits=0,misses=0,deadline=0,need=0;
 function begin(){
  stop();
  if(season()!=='love'){renderFarm();return}
  playing=true;button.disabled=true;hits=0;misses=0;
  const lvl=Math.max(1,Math.min(20,s.level||1));
  const difficulty=1+(lvl-1)*49/19;const yearly=(((eventYear()-2027)%5)+5)%5;
  need=2+Math.floor((difficulty-1)/5)+(yearly%2);
  deadline=Date.now()+Math.max(5,16-Math.floor((difficulty-1)/5))*1000;
  arena.replaceChildren();
  const bow=elem('span',arena,'🏹');
  bow.style.cssText='position:absolute;z-index:2;left:8px;bottom:8px;font-size:35px;pointer-events:none';
  const display=()=>{stats.textContent='🎯 '+hits+'/'+need+' • Бесплатных промахов осталось: '+Math.max(0,3-misses)+' • Купленных: '+s.extraMisses+' • '+Math.max(0,Math.ceil((deadline-Date.now())/1000))+' сек. • Опасных клеток: '+hazards.length};
  // Hazards arrive at level 16 and become denser in the late game.
  const hazards=[];
  const hCount=difficulty<16?0:Math.min(12,1+Math.floor((difficulty-16)/4)+yearly);
  for(let i=0;i<hCount;i++){
   const box=elem('button',arena,'✕','tfLoveHazard');box.type='button';
   const size=difficulty>=36?38:44;
   // Every hazard can cross the entire arena; not constrained to a grid or a lane.
   const x=Math.random()*Math.max(0,arena.clientWidth-size-4);
   const y=Math.random()*Math.max(0,arena.clientHeight-size-4);
   box.style.width=size+'px';box.style.height=size+'px';box.style.left=x+'px';box.style.top=y+'px';
   const hazardSpeed=difficulty>=41?115:difficulty>=30?65:27;
   const direction=Math.random()*Math.PI*2;
   hazards.push({box,x,y,size,vx:Math.cos(direction)*hazardSpeed,vy:Math.sin(direction)*hazardSpeed,turn:performance.now()+1200+Math.random()*1900});
   box.title='Запретная клетка — уровень начнётся заново';
   box.onclick=e=>{e.stopPropagation();if(!playing)return;begin()};
  }
  const moving=[];
  const cellSize=Math.max(24,44-difficulty*.3);
  const hitsHazard=(x,y)=>hazards.some(o=>x<o.x+o.size+6&&x+cellSize+6>o.x&&y<o.y+o.size+6&&y+cellSize+6>o.y);
  function spawn(){
   if(!playing)return;
   const heart=elem('button',arena,'💗','tfLoveTarget');heart.type='button';
   heart.setAttribute('aria-label','Попасть стрелой в сердечко');
   heart.style.width=cellSize+'px';heart.style.height=cellSize+'px';
   heart.style.fontSize=Math.max(19,38-difficulty*.31)+'px';
   let x=0,y=0;
   for(let tries=0;tries<70;tries++){
    x=Math.random()*Math.max(5,arena.clientWidth-cellSize-8);
    y=Math.random()*Math.max(5,arena.clientHeight-cellSize-8);
    if(!hitsHazard(x,y))break;
   }
   const item={heart,x,y,vx:0,vy:0,turn:0};
   // Increasing speed, directional changes and unpredictable acceleration.
   function turn(){
    const base=20+difficulty*5.2,angle=Math.random()*Math.PI*2;
    const speed=base*(.8+Math.random()*.75);
    item.vx=Math.cos(angle)*speed;
    item.vy=Math.sin(angle)*speed;
    item.turn=performance.now()+Math.max(140,920-difficulty*13)*(0.55+Math.random()*.75);
   }
   turn();heart.style.left=x+'px';heart.style.top=y+'px';moving.push(item);
   heart.onclick=e=>{
    e.stopPropagation();if(!playing)return;
    heart.remove();moving.splice(moving.indexOf(item),1);hits++;
    const arrow=elem('span',arena,'➶','tfLoveArrow');
    arrow.style.left=item.x+'px';arrow.style.top=item.y+'px';
    setTimeout(()=>arrow.remove(),400);
    if(hits>=need){
     stop();s.level=lvl+1;
     if(s.level>20){s.medal=true;s.awardedAt=now();save();renderFarm();return}
     save();stats.textContent='Уровень '+lvl+' пройден!';button.disabled=false;button.textContent='🏹 Уровень '+s.level;
    }else spawn();
    display();
   };
  }
  // Start with multiple hearts and spawn replacements after hits.
  for(let i=0;i<Math.min(5,2+Math.floor(difficulty/12));i++)spawn();
  arena.onclick=e=>{
   if(!playing||e.target.closest('.tfLoveTarget,.tfLoveHazard'))return;
   if(misses<3){misses++}
   else if(s.extraMisses>0){s.extraMisses--;save();paintShop()}
   else {stop();stats.textContent='Попытки закончились. Повтори уровень.';button.disabled=false;button.textContent='↻ Повторить';return}
   display();
  };
  display();
  let lastFrame=performance.now();
  timer=setInterval(()=>{
   if(!playing)return;
   if(season()!=='love'){stop();renderFarm();return}
   if(Date.now()>=deadline){stop();stats.textContent='Время закончилось. Повтори уровень.';button.disabled=false;button.textContent='↻ Повторить';return}
   const frame=performance.now(),dt=Math.min(.09,(frame-lastFrame)/1000);lastFrame=frame;
   const maxX=Math.max(0,arena.clientWidth-cellSize-4),maxY=Math.max(0,arena.clientHeight-cellSize-4);
   for(const h of hazards){
    const limitX=Math.max(0,arena.clientWidth-h.size-4);
    const limitY=Math.max(0,arena.clientHeight-h.size-4);
    if(frame>h.turn){
     const angle=Math.random()*Math.PI*2;
     const speed=difficulty>=41?115:difficulty>=30?65:27;
     h.vx=Math.cos(angle)*speed;h.vy=Math.sin(angle)*speed;
     h.turn=frame+900+Math.random()*1700;
    }
    h.x+=h.vx*dt;h.y+=h.vy*dt;
    if(h.x<0||h.x>limitX){h.vx*=-1;h.x=Math.max(0,Math.min(limitX,h.x))}
    if(h.y<0||h.y>limitY){h.vy*=-1;h.y=Math.max(0,Math.min(limitY,h.y))}
    h.box.style.left=h.x+'px';h.box.style.top=h.y+'px';
   }
   for(const a of moving){
    if(frame>a.turn){const angle=Math.random()*Math.PI*2,speed=(20+difficulty*5.2)*(.8+Math.random()*.75);a.vx=Math.cos(angle)*speed;a.vy=Math.sin(angle)*speed;a.turn=frame+Math.max(140,920-difficulty*13)*(.55+Math.random()*.75)}
    let nx=a.x+a.vx*dt,ny=a.y+a.vy*dt;
    if(nx<0||nx>maxX){a.vx*=-1;nx=Math.max(0,Math.min(maxX,nx))}
    if(ny<0||ny>maxY){a.vy*=-1;ny=Math.max(0,Math.min(maxY,ny))}
    if(hitsHazard(nx,ny)){
     a.vx*=-1;a.vy*=-1;
     nx=Math.max(0,Math.min(maxX,a.x+a.vx*dt));
     ny=Math.max(0,Math.min(maxY,a.y+a.vy*dt));
     if(hitsHazard(nx,ny)){nx=a.x;ny=a.y}
    }
    a.x=nx;a.y=ny;
    a.heart.style.left=nx+'px';a.heart.style.top=ny+'px';
   }
   display();
  },40);
 }
 button.onclick=begin;
}
// The same Valentine event is available in the second-generation estate.
window.TF2SeasonalBridge={
 active:()=>season()==='love',
 mode:()=>season(),
 eventYear,
 level:()=>state().level,
 leave(){stop()},open(){farmPage='День всех влюблённых';renderFarm()}
};
const oldRender=renderFarm;renderFarm=function(){if(farmPage==='День всех влюблённых'){const root=id('farm');root.replaceChildren();lovePage(root);return}oldRender()};
const oldWorld=showWorld;showWorld=function(){stop();oldWorld();refresh(true)};
const oldSwitch=switchEstateMap;switchEstateMap=function(side){oldSwitch(side);refresh(true)};
function refresh(force){
 const s=season();
 // Preview status is displayed inside the developer panel, not as a floating window.
 if(force||mode!==s+':'+eventYear()){mode=s+':'+eventYear();if(s==='love'){document.body.classList.add('tfValentine');hearts();cupid()}else cleanup();window.tankFarmRefreshHoliday?.();if(farmPage==='День всех влюблённых'){stop();renderFarm()}}
 if(s==='love'){document.body.classList.add('tfValentine');cupid()}
 window.tankFarm2Beta?.refresh?.();
}
refresh(true);setInterval(()=>refresh(false),1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)});
})();