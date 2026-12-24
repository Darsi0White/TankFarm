import {dateKey,monthGrid,visitStatus,flameTier,rewardObject,calendarReward,grantCalendarReward} from './daily-visit-engine.js?v=20261224-calendar-test-v2';
const fmt=n=>Number(n||0).toLocaleString('ru-RU');
const dayLabel=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
const monthLabel=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
let root,button,dialog,lastRender='',lastAutoDay='',syncError=false,preview=null,previewDay=null,previewMonth=null,previewRewards={},testReward=null,testFarm=null,claimedDays=new Set();
const testCalendar=()=>window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
const seedName={Пшеница:'пшеницы',Морковь:'моркови',Картофель:'картофеля',Редис:'редиса'};
const effectNames={exchange:'Сегодня 1 000 монет = 2 опыта усадьбы',hangar:'Сегодня скидка на развитие ангара 5%',well:'Сегодня шанс удачи в колодце +1 п.п.',house:'Сегодня скидка на улучшение дома 5%',freight:'Сегодня доставка товаров на 5% быстрее',market:'Сегодня скидка на улучшение рынка 10%',field:'Сегодня все свободные грядки всегда вскопаны'};
const effectShort={exchange:'Обменная',hangar:'Ангар',well:'Колодец',house:'Дом',freight:'Доставка',market:'Рынок',field:'Поле'};
const effectIcon={exchange:'⇄',hangar:'⚙',well:'✦',house:'⌂',freight:'▰',market:'▤',field:'▥'};
const effectAmount={exchange:'×2',hangar:'−5%',well:'+1%',house:'−5%',freight:'−5%',market:'−10%',field:'Вспахано'};
function rewardName(r){r=rewardObject(r);if(!r)return '';let label=r.kind==='buff'?effectNames[r.effect]:r.kind==='seed'?fmt(r.amount)+' семян '+(seedName[r.item]||r.item):r.kind==='item'?fmt(r.amount)+' × '+r.item:r.kind==='xp'?fmt(r.amount)+' опыта':fmt(r.amount)+' монет';return label+(r.streakCoins?' · +'+fmt(r.streakCoins)+' монет за серию':'')}
function rewardTile(r){r=rewardObject(r);if(r.kind==='buff')return [effectIcon[r.effect],effectAmount[r.effect],effectShort[r.effect]];if(r.kind==='seed')return ['🌱',fmt(r.amount),'Сем. '+(seedName[r.item]||r.item)];if(r.kind==='item')return [r.item==='Пшеница'?'🌾':r.item==='Морковь'?'🥕':r.item==='Груша'?'🍐':'🍎',fmt(r.amount),r.item];if(r.kind==='xp')return ['★',fmt(r.amount),'Опыт'];return ['◉',fmt(r.amount),'Монеты']}
function previewReward(d){const f=typeof farm!=='undefined'?farm:window.__TANKFARM_ONLINE__?.game?.farm||{xp:0};return calendarReward(f,d.slice(0,7),Number(d.slice(-2)),false,Date.now(),typeof devSnapshot!=='undefined'&&devSnapshot&&typeof devAllBuildings!=='undefined'&&devAllBuildings?()=>true:undefined)}
const sandboxActive=()=>testCalendar()&&window.tankFarmSyncIsSandbox?.()===true;
function clearPreview(){
 previewDay=null;previewMonth=null;previewRewards={};testReward=null;testFarm=null;lastRender='';
 if(!sandboxActive())claimedDays.clear();
 if(sandboxActive())window.TFDevCalendar?.refresh();
 refresh();
}
function revealDay(d){
 if(!testCalendar()||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d+'T00:00:00Z'))||!monthGrid(d).days.includes(d))return false;
 if(!window.TFDevCalendar?.activate()||!sandboxActive()||typeof farm==='undefined')return false;
 previewDay=d;previewMonth=d.slice(0,7);previewRewards[d]=previewReward(d);testFarm=farm;testReward=previewRewards[d];
 const claimKey=d+':'+JSON.stringify(testReward);
 if(!claimedDays.has(claimKey)){grantCalendarReward(farm,testReward);claimedDays.add(claimKey)}
 lastRender='';window.TFDevCalendar.refresh();openCalendar();return true;
}
let anchorTime=Number(window.__TANKFARM_ONLINE__?.serverNow)||Date.now(),anchorPerf=performance.now();
const now=()=>anchorTime+(performance.now()-anchorPerf);
const state=()=>typeof farm!=='undefined'?farm.dailyVisit:window.__TANKFARM_ONLINE__?.game?.farm?.dailyVisit;
const elt=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const add=(parent,tag,cls,text)=>{let x=elt(tag,cls,text);parent.append(x);return x};
function setClock(info){if(Number.isFinite(info?.serverNow)){anchorTime=info.serverNow;anchorPerf=performance.now()}}
function flame(parent,tier){const f=add(parent,'span','tfVisitFlame');f.dataset.tier=tier;f.setAttribute('aria-hidden','true');add(f,'i','tfVisitOuter');add(f,'i','tfVisitInner');add(f,'i','tfVisitSpark');add(f,'i','tfVisitSpark spark2');return f}
function isOpen(){return !!dialog?.open}
function close(){if(dialog?.open)dialog.close?.();dialog?.remove();dialog=null;lastRender='';button?.focus({preventScroll:true})}
function openCalendar(){
 if(isOpen()){renderCalendar(true);return}
 dialog=elt('dialog','tfVisitDialog');dialog.id='tfVisitCalendar';dialog.setAttribute('aria-labelledby','tfVisitTitle');
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 root.append(dialog);
 renderCalendar(true);
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}
function renderCalendar(force=false){
 if(!dialog)return;
 const actual=dateKey(now()),day=previewMonth?(previewDay?.startsWith(previewMonth)?previewDay:previewMonth+'-01'):actual,record=state(),s=visitStatus(record,actual),key=JSON.stringify([day,record,syncError,previewDay,preview,previewRewards,previewMonth]);
 const visibleRewards=day.slice(0,7)===s.month?{...s.rewards}:{};if(testCalendar())for(const [d,r] of Object.entries(previewRewards))if(d.slice(0,7)===day.slice(0,7))visibleRewards[d]=r;
 if(!force&&key===lastRender)return;lastRender=key;
 dialog.replaceChildren();let card=add(dialog,'section','tfVisitCard');
 let head=add(card,'header','tfVisitHead'),title=add(head,'div','tfVisitTitleWrap');
 add(title,'small','tfVisitKicker','ЕЖЕДНЕВНЫЙ ВХОД');
 let h=add(title,'h2','', 'Календарь наград');h.id='tfVisitTitle';
 let x=add(head,'button','tfVisitClose','×');x.type='button';x.setAttribute('aria-label','Закрыть календарь');x.onclick=close;
 let summary=add(card,'div','tfVisitSummary'),visual=add(summary,'div','tfVisitHero');flame(visual,flameTier(preview??s.streak));
 let current=add(summary,'div','tfVisitCurrent');
 add(current,'strong','',fmt(preview??s.streak)+' дн. подряд');add(current,'small','',previewDay?'Песочница · награда и эффект активированы':s.visited?'Сегодняшний вход засчитан':'Вход ещё не подтверждён сервером');
 let best=add(summary,'div','tfVisitBest');add(best,'small','','Личный рекорд');add(best,'strong','',fmt(s.best)+' дн.');
 let today=add(card,'div','tfVisitStatus');
 today.classList.toggle('isBroken',s.broken);
 if(previewDay){add(today,'strong','','Награда '+dayLabel.format(new Date(previewDay+'T00:00:00Z'))+': '+rewardName(testReward))}
 else if(s.visited){const r=rewardObject(s.rewards[actual]);add(today,'strong','',(r?.kind==='buff'?'Сегодня действует: ':'Сегодня получено: ')+rewardName(r))}
 else{add(today,'strong','',syncError?'Нет связи с сервером':'Начисление сегодняшней награды')}
 let label=add(card,'div','tfVisitMonth');let pretty=monthLabel.format(new Date(day+'T00:00:00Z'));add(label,'h3','',pretty.charAt(0).toUpperCase()+pretty.slice(1));add(label,'small','',(day.slice(0,7)===s.month?Object.keys(s.rewards).length:0)+' входов');
 if(testCalendar()){let tools=add(card,'div','tfVisitPreviewTools');let help=add(tools,'span','','Нажмите день: награда и бонус включатся в песочнице');const reset=add(tools,'button','','Сбросить');reset.type='button';reset.onclick=clearPreview;let nav=add(tools,'div','tfVisitMonthNav');for(const delta of [-1,1]){let b=add(nav,'button','',delta<0?'‹':'›');b.type='button';b.setAttribute('aria-label',delta<0?'Предыдущий месяц':'Следующий месяц');b.onclick=()=>{let date=new Date(day.slice(0,7)+'-01T00:00:00Z');date.setUTCMonth(date.getUTCMonth()+delta);previewMonth=date.toISOString().slice(0,7);lastRender='';renderCalendar(true)}}}
 let grid=add(card,'div','tfVisitGrid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Дни месяца');
 for(const weekday of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])add(grid,'span','tfVisitWeekday',weekday);
 let cal=monthGrid(day);
 for(let i=0;i<cal.offset;i++)add(grid,'span','tfVisitEmpty');
 for(const d of cal.days){
  const has=Object.hasOwn(visibleRewards,d),past=d<actual,current=d===(previewDay||actual);
  const cell=add(grid,testCalendar()?'button':'div','tfVisitDay'+(has?' isPaid':past?' isMissed':' isLocked')+(current?' isToday':'')+(Object.hasOwn(previewRewards,d)?' isPreview':''));if(testCalendar()){cell.type='button';cell.onclick=()=>revealDay(d)}
  if(current)cell.setAttribute('aria-current','date');
  add(cell,'span','tfVisitDate',String(Number(d.slice(-2))));
  if(has){const r=rewardObject(visibleRewards[d]),[icon,amount,label]=rewardTile(r);add(cell,'span','tfVisitMark',icon);add(cell,'strong','',amount);add(cell,'small','',label);if(r.streakCoins)add(cell,'span','tfVisitStreakBonus','+1 000');}
  else {add(cell,'span','tfVisitMark',past?'—':'🔒')}
  cell.setAttribute('aria-label',dayLabel.format(new Date(d+'T00:00:00Z'))+': '+(has?rewardName(visibleRewards[d]):'закрыто'));

 }
 if(!previewDay&&!s.visited){let retry=add(card,'button','tfVisitRetry','Проверить вход');retry.type='button';retry.onclick=()=>window.TFDailyVisitRequest?.()}

}
function refresh(){
 if(!button)return;
 const status=visitStatus(state(),dateKey(now()));
 button.dataset.tier=flameTier(preview??status.streak);
 button.querySelector('.tfVisitFlame').dataset.tier=button.dataset.tier;
 let n=button.querySelector('#tf2VisitCount');n.textContent=fmt(preview??status.streak);
 button.setAttribute('aria-label','Серия входов: '+(preview??status.streak)+' дней. Открыть календарь наград');
 button.title='Календарь ежедневных наград';
 if(isOpen())renderCalendar();
}
function handleInfo(info){
 setClock(info);syncError=false;refresh();
 if(info?.awarded>0&&info.day!==lastAutoDay){lastAutoDay=info.day;openCalendar();button.classList.add('tfVisitAwarded');setTimeout(()=>button?.classList.remove('tfVisitAwarded'),1300)}
}
export function attach(container){
 root=container;button=root.querySelector('#tf2DailyVisit');if(!button)return;
 button.replaceChildren();flame(button,'grey');
 let labels=add(button,'span','tfVisitLabels');let n=add(labels,'strong','','0');n.id='tf2VisitCount';add(labels,'small','','Серия');
 button.onclick=()=>{openCalendar();if(!visitStatus(state(),dateKey(now())).visited)window.TFDailyVisitRequest?.()};
 window.TFDailyVisit={refresh,open:openCalendar,close,activeTestReward(f){return sandboxActive()&&testFarm===f?testReward:null},previewDate(d){if(!testCalendar())return false;if(d===null){clearPreview();return true}return revealDay(d)},previewStreak(n){if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;preview=n===null?null:Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(n)||1)));lastRender='';refresh();}};
 window.addEventListener('tankfarm:daily-visit',e=>handleInfo(e.detail));
 window.addEventListener('tankfarm:daily-visit-error',()=>{syncError=true;refresh()});
 if(window.TFDailyVisitInfo)handleInfo(window.TFDailyVisitInfo);else refresh();
 setInterval(refresh,15000);
}
