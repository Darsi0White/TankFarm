import {dateKey,monthGrid,visitStatus,flameTier,DAY_MS} from './daily-visit-engine.js?v=20261223-visit-hud-v1';
const fmt=n=>Number(n||0).toLocaleString('ru-RU');
const dayLabel=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
const monthLabel=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
let root,button,dialog,lastRender='',lastAutoDay='',syncError=false;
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
 const day=dateKey(now()),record=state(),s=visitStatus(record,day),key=JSON.stringify([day,record,syncError]);
 if(!force&&key===lastRender)return;lastRender=key;
 dialog.replaceChildren();let card=add(dialog,'section','tfVisitCard');
 let head=add(card,'header','tfVisitHead'),title=add(head,'div','tfVisitTitleWrap');
 add(title,'small','tfVisitKicker','ЕЖЕДНЕВНЫЙ ВХОД');
 let h=add(title,'h2','', 'Календарь наград');h.id='tfVisitTitle';
 let x=add(head,'button','tfVisitClose','×');x.type='button';x.setAttribute('aria-label','Закрыть календарь');x.onclick=close;
 let summary=add(card,'div','tfVisitSummary'),visual=add(summary,'div','tfVisitHero');flame(visual,flameTier(s.streak));
 let current=add(summary,'div','tfVisitCurrent');
 add(current,'strong','',fmt(s.streak)+' дн. подряд');add(current,'small','',s.visited?'Сегодняшний вход засчитан':'Вход ещё не подтверждён сервером');
 let best=add(summary,'div','tfVisitBest');add(best,'small','','Личный рекорд');add(best,'strong','',fmt(s.best)+' дн.');
 let today=add(card,'div','tfVisitStatus');
 today.classList.toggle('isBroken',s.broken);
 let todaysReward=s.rewards[day],nextDay=dateKey(now()+DAY_MS),tomorrow=visitStatus(record,nextDay);
 if(s.visited){add(today,'strong','', '+'+fmt(todaysReward)+' монет сегодня');add(today,'small','',s.broken?'Серия была прервана: до конца месяца награда 10 монет.':'Завтра: '+fmt(tomorrow.nextReward)+' монет при сохранении серии.')}
 else{add(today,'strong','',syncError?'Нет связи с сервером':'Начисление сегодняшней награды');add(today,'small','',syncError?'Награда появится после восстановления синхронизации.':'Доступно '+fmt(s.nextReward)+' монет после подтверждения входа.')}
 let label=add(card,'div','tfVisitMonth');let pretty=monthLabel.format(new Date(day+'T00:00:00Z'));add(label,'h3','',pretty.charAt(0).toUpperCase()+pretty.slice(1));add(label,'small','',Object.keys(s.rewards).length+' входов');
 let grid=add(card,'div','tfVisitGrid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Дни месяца');
 for(const weekday of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])add(grid,'span','tfVisitWeekday',weekday);
 let cal=monthGrid(day);
 for(let i=0;i<cal.offset;i++)add(grid,'span','tfVisitEmpty');
 for(const d of cal.days){
  const has=Object.hasOwn(s.rewards,d),past=d<day,current=d===day;
  const cell=add(grid,'div','tfVisitDay'+(has?' isPaid':past?' isMissed':' isLocked')+(current?' isToday':''));
  if(current)cell.setAttribute('aria-current','date');
  add(cell,'span','tfVisitDate',String(Number(d.slice(-2))));
  if(has){add(cell,'span','tfVisitMark','✓');add(cell,'strong','',fmt(s.rewards[d]));}
  else {add(cell,'span','tfVisitMark',past?'—':'🔒');add(cell,'small','',past?'Закрыто':current?'Ожидание':'Закрыто')}
  cell.setAttribute('aria-label',dayLabel.format(new Date(d+'T00:00:00Z'))+': '+(has?'получено '+fmt(s.rewards[d])+' монет':past?'награда недоступна':current?'ожидает подтверждения':'закрыто'));
 }
 let foot=add(card,'footer','tfVisitRules');
 let rule=add(foot,'p','','10 монет в первый день, затем +25 каждый день подряд, до 1 000 в день. Пропуск дня — 10 монет за каждый вход до конца месяца.');
 let tiers=add(foot,'div','tfVisitTiers');
 for(const [tier,label] of [['grey','1 день'],['blue','2–6 дней'],['orange','7–29 дней'],['red','30+ дней']]){
  let t=add(tiers,'span','');flame(t,tier);add(t,'span','',label);
 }
 add(foot,'small','','Новый день начинается в 00:00 по Самаре. Награда автоматически поступает на баланс.');
 if(!s.visited){let retry=add(foot,'button','tfVisitRetry','Проверить вход');retry.type='button';retry.onclick=()=>window.TFDailyVisitRequest?.()}
}
function refresh(){
 if(!button)return;
 const status=visitStatus(state(),dateKey(now()));
 button.dataset.tier=flameTier(status.streak);
 button.querySelector('.tfVisitFlame').dataset.tier=button.dataset.tier;
 let n=button.querySelector('#tf2VisitCount');n.textContent=fmt(status.streak);
 button.setAttribute('aria-label','Серия входов: '+status.streak+' дней. Открыть календарь наград');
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
 window.TFDailyVisit={refresh,open:openCalendar,close};
 window.addEventListener('tankfarm:daily-visit',e=>handleInfo(e.detail));
 window.addEventListener('tankfarm:daily-visit-error',()=>{syncError=true;refresh()});
 if(window.TFDailyVisitInfo)handleInfo(window.TFDailyVisitInfo);else refresh();
 setInterval(refresh,15000);
}
