(function(){
'use strict';
if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
const NY_END=Date.parse('2027-01-11T00:00:00+04:00'),NY_START=Date.parse('2026-12-11T00:00:00+04:00'),LOVE_START=Date.parse('2027-02-14T00:01:00+04:00'),LOVE_END=Date.parse('2027-02-15T00:00:00+04:00');
let offset=null,mode='',timer=null,playing=false;
window.tankFarmEventNow=()=>Date.now()+(offset||0);
const now=()=>window.tankFarmEventNow(),id=x=>document.getElementById(x);
const elem=(tag,p,t,cl)=>{const a=document.createElement(tag);if(t!==undefined)a.textContent=t;if(cl)a.className=cl;if(p)p.append(a);return a};
const season=()=>now()>=LOVE_START&&now()<LOVE_END?'love':now()>=NY_START&&now()<NY_END?'winter':'green';
const state=()=>farm.valentine2027??=( {level:1,medal:false} );
const css=elem('style',document.head);
css.textContent=[
'#tfEventDevClock{position:fixed;right:12px;bottom:72px;z-index:2147483640;padding:12px;max-width:320px;width:calc(100vw - 24px);background:#253226;border:2px solid #d5ab59;border-radius:12px;color:#fff4df;box-shadow:0 6px 24px #000b;font:13px system-ui}',
'#tfEventDevClock input{width:100%;margin:8px 0;color:#fff;color-scheme:dark;background:#263527}',
'#tfEventDevClock button{margin:2px;min-height:38px;font-size:12px}',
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
'.tfLoveTarget{position:absolute;border:0!important;background:none!important;font-size:35px;cursor:crosshair;animation:tfLoveMove var(--speed,2s) ease-in-out infinite alternate}',
'@keyframes tfLoveMove{from{transform:translate(-18px,-12px)}to{transform:translate(18px,12px)}}',
'.tfLoveArrow{position:absolute;pointer-events:none;font-size:28px;animation:tfArrow .4s forwards}',
'@keyframes tfArrow{to{transform:translate(25px,-28px);opacity:0}}',
'.tfLoveMedal{padding:12px;border:1px solid #e584aa;background:#f8ccdd;border-radius:10px;font-size:23px}'
].join('\n');
const panel=elem('aside',document.body,undefined);panel.id='tfEventDevClock';
elem('b',panel,'🧪 Календарь проверки событий');
elem('p',panel,'Только тестовая версия • UTC+4');
const input=elem('input',panel);input.type='datetime-local';input.value='2027-02-14T12:00';
const apply=elem('button',panel,'Проверить дату');
apply.onclick=()=>{const t=Date.parse(input.value+':00+04:00');if(Number.isFinite(t)){offset=t-Date.now();refresh(true)}};
const reset=elem('button',panel,'Реальное время');reset.onclick=()=>{offset=null;refresh(true)};
const view=elem('p',panel,'');
function stop(){if(timer)clearInterval(timer);timer=null;playing=false}
function cleanup(){document.body.classList.remove('tfValentine');id('tfHearts')?.remove();id('tfCupid')?.remove();id('tfLoveGround')?.remove()}
function hearts(){if(id('tfHearts'))return;let p=elem('div',document.body);p.id='tfHearts';p.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){let h=elem('span',p,i%4?'♥':'💗');h.style.left=i*43%99+'%';h.style.fontSize=13+i%15+'px';h.style.animationDuration=7+i%8+'s';h.style.animationDelay=-i*.7+'s'}}
function cupid(){
 const map=id('estateMap');if(!map)return;
 if(!id('tfLoveGround')){let layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.id='tfLoveGround';layer.innerHTML='<rect width="1300" height="680" fill="#ffe1ec" opacity=".66"/>';map.insertBefore(layer,map.querySelector('.mapzone')||map.firstChild)}
 let c=id('tfCupid');
 if(!c){
 c=document.createElementNS('http://www.w3.org/2000/svg','g');c.id='tfCupid';c.setAttribute('transform','translate(970 435)');c.setAttribute('role','button');c.setAttribute('tabindex','0');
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
 const back=elem('button',p,'← На карту');back.onclick=()=>{stop();farmPage='Поле';showWorld()};
 elem('p',p,'14 февраля 2027, с 00:01 до 23:59 включительно (UTC+4)');
 if(s.medal){elem('p',p,'💗 День всех влюблённых — медаль получена! +1 процентный пункт удачи в колодце.','tfLoveMedal');return}
 if(season()!=='love'){elem('p',p,'Ивент завершён. Оформление снова зелёное.');return}
 elem('p',p,'🏹 Попади по движущимся сердечкам. Всего 50 уровней, каждый сложнее предыдущего.');
 elem('h3',p,'Уровень '+Math.min(50,s.level||1)+' / 50');
 const button=elem('button',p,'🏹 Начать уровень'),stats=elem('p',p,'3 промаха или окончание времени — повтор уровня.');
 const arena=elem('div',p,undefined,'tfLoveArena');
 let hits=0,misses=0,deadline=0,need=0;
 function begin(){
  stop();if(season()!=='love'){renderFarm();return}
  playing=true;button.disabled=true;hits=0;misses=0;
  let lvl=Math.max(1,Math.min(50,s.level||1));
  need=2+Math.floor((lvl-1)/5);deadline=Date.now()+Math.max(5,16-Math.floor((lvl-1)/5))*1000;
  arena.replaceChildren();let bow=elem('span',arena,'🏹');bow.style.cssText='position:absolute;left:8px;bottom:8px;font-size:35px;pointer-events:none';
  const display=()=>{stats.textContent='🎯 '+hits+'/'+need+' • Промахи '+misses+'/3 • '+Math.max(0,Math.ceil((deadline-Date.now())/1000))+' сек.'};
  function spawn(){
   if(!playing)return;
   let h=elem('button',arena,'💗','tfLoveTarget');h.type='button';
   let x=8+Math.random()*75,y=8+Math.random()*60;
   h.style.left=x+'%';h.style.top=y+'%';h.style.fontSize=Math.max(20,39-lvl/3)+'px';h.style.setProperty('--speed',Math.max(.4,2.4-lvl*.04)+'s');
   h.onclick=e=>{e.stopPropagation();if(!playing)return;h.remove();hits++;let a=elem('span',arena,'➶','tfLoveArrow');a.style.left=x+'%';a.style.top=y+'%';setTimeout(()=>a.remove(),400);
    if(hits>=need){stop();s.level=lvl+1;if(s.level>50){s.medal=true;s.awardedAt=now();save();renderFarm();return}save();stats.textContent='Уровень '+lvl+' пройден!';button.disabled=false;button.textContent='🏹 Уровень '+s.level}
    else spawn();
    display();
   };
  }
  for(let i=0;i<Math.min(5,2+Math.floor(lvl/12));i++)spawn();
  arena.onclick=e=>{if(!playing||e.target.closest('.tfLoveTarget'))return;if(++misses>=3){stop();stats.textContent='Промахи закончились. Повтори уровень.';button.disabled=false;button.textContent='↻ Повторить'}else display()};
  display();
  timer=setInterval(()=>{if(!playing)return;if(season()!=='love'){stop();renderFarm();return}if(Date.now()>=deadline){stop();stats.textContent='Время закончилось. Повтори уровень.';button.disabled=false;button.textContent='↻ Повторить'}else display()},250);
 }
 button.onclick=begin;
}
const oldRender=renderFarm;renderFarm=function(){if(farmPage==='День всех влюблённых'){const root=id('farm');root.replaceChildren();lovePage(root);return}oldRender()};
const oldWorld=showWorld;showWorld=function(){stop();oldWorld();refresh(true)};
const oldSwitch=switchEstateMap;switchEstateMap=function(side){oldSwitch(side);refresh(true)};
function refresh(force){
 const s=season();
 view.textContent='Дата: '+new Date(now()).toLocaleString('ru-RU',{timeZone:'Europe/Samara'})+' • '+(s==='winter'?'🎄 '+format(NY_END-now()):s==='love'?'💗 '+format(LOVE_END-now()):'🌱 обычный вид');
 if(force||mode!==s){mode=s;if(s==='love'){document.body.classList.add('tfValentine');hearts();cupid()}else cleanup();window.tankFarmRefreshHoliday?.();if(farmPage==='День всех влюблённых'&&s!=='love'){stop();renderFarm()}}
 if(s==='love'){document.body.classList.add('tfValentine');cupid()}
}
refresh(true);setInterval(()=>refresh(false),1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)});
})();