import {dateKey,monthGrid,visitStatus,flameTier,rewardObject,calendarReward} from './daily-visit-engine.js?v=20261224-hud-v2';
const fmt=n=>Number(n||0).toLocaleString('ru-RU');
const dayLabel=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});
const monthLabel=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
let root,button,dialog,lastRender='',lastAutoDay='',syncError=false,preview=null,previewDay=null;
const rewardName=r=>{r=rewardObject(r);return r?fmt(r.amount)+(r.kind==='item'?' × '+r.item:' монет'):''};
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
 const actual=dateKey(now()),day=previewDay||actual,record=state(),s=visitStatus(record,actual),key=JSON.stringify([day,record,syncError,previewDay,preview]);
 if(previewDay){s.rewards=monthGrid(day).month===s.month?{...s.rewards}:{};s.rewards[day]=calendarReward(typeof farm!=='undefined'?farm:{xp:0},day.slice(0,7),Number(day.slice(-2)),false);}
 if(!force&&key===lastRender)return;lastRender=key;
 dialog.replaceChildren();let card=add(dialog,'section','tfVisitCard');
 let head=add(card,'header','tfVisitHead'),title=add(head,'div','tfVisitTitleWrap');
 add(title,'small','tfVisitKicker','ЕЖЕДНЕВНЫЙ ВХОД');
 let h=add(title,'h2','', 'Календарь наград');h.id='tfVisitTitle';
 let x=add(head,'button','tfVisitClose','×');x.type='button';x.setAttribute('aria-label','Закрыть календарь');x.onclick=close;
 let summary=add(card,'div','tfVisitSummary'),visual=add(summary,'div','tfVisitHero');flame(visual,flameTier(preview??s.streak));
 let current=add(summary,'div','tfVisitCurrent');
 add(current,'strong','',fmt(preview??s.streak)+' дн. подряд');add(current,'small','',previewDay?'Тестовый просмотр · без начисления':s.visited?'Сегодняшний вход засчитан':'Вход ещё не подтверждён сервером');
 let best=add(summary,'div','tfVisitBest');add(best,'small','','Личный рекорд');add(best,'strong','',fmt(s.best)+' дн.');
 let today=add(card,'div','tfVisitStatus');
 today.classList.toggle('isBroken',s.broken);
 if(previewDay){add(today,'strong','','Награда '+dayLabel.format(new Date(day+'T00:00:00Z'))+': '+rewardName(s.rewards[day]))}
 else if(s.visited){add(today,'strong','','Сегодня получено: '+rewardName(s.rewards[day]))}
 else{add(today,'strong','',syncError?'Нет связи с сервером':'Начисление сегодняшней награды')}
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
  if(has){const r=rewardObject(s.rewards[d]);add(cell,'span','tfVisitMark',r.kind==='item'?'🌾':'◉');add(cell,'strong','',fmt(r.amount));add(cell,'small','',r.kind==='item'?r.item:'Монеты');}
  else {add(cell,'span','tfVisitMark',past?'—':'🔒')}
  cell.setAttribute('aria-label',dayLabel.format(new Date(d+'T00:00:00Z'))+': '+(has?'получено '+rewardName(s.rewards[d]):'закрыто'));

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
 window.TFDailyVisit={refresh,open:openCalendar,close,previewDate(d){if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return false;if(d===null){previewDay=null;lastRender='';refresh();return true}if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d+'T00:00:00Z'))||!monthGrid(d).days.includes(d))return false;previewDay=d;lastRender='';openCalendar();return true},previewStreak(n){if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;preview=n===null?null:Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(n)||1)));lastRender='';refresh();}};
 window.addEventListener('tankfarm:daily-visit',e=>handleInfo(e.detail));
 window.addEventListener('tankfarm:daily-visit-error',()=>{syncError=true;refresh()});
 if(window.TFDailyVisitInfo)handleInfo(window.TFDailyVisitInfo);else refresh();
 setInterval(refresh,15000);
}
