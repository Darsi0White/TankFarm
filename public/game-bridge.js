'use strict';
(function(){
const ctx=window.__TANKFARM_ONLINE__;
if(!ctx)return;
const clone=x=>JSON.parse(JSON.stringify(x));
const sandbox=()=>!!window.tankFarmSyncIsSandbox?.();
const normalize=game=>{
 const g=clone(game);
 if(g.farm)delete g.farm.cropClock; // Local animation clock must not generate save conflicts.
 return g;
};
const live=()=>normalize(window.tankFarmSyncGetState?.()||{data:JSON.parse(localStorage.getItem('tankfarm-v1')||'[]'),farm:JSON.parse(localStorage.getItem('tankfarm-farm')||'{}')});
let version=ctx.revision,base=normalize(ctx.game);
let dirty=false,saving=false,fetching=false,blocked=false,debounce=null,retry=null,failures=0;
let visitDueAt=0;
const pollPeriod=4000;
const indicator=document.getElementById('cloudGameState');
if(indicator)indicator.title='Синхронизация с Cloudflare: проверка каждые 4 секунды';
function status(msg,bad=false){
 if(!indicator)return;
 indicator.textContent=msg;indicator.style.color=bad?'#ffc2a3':'#c3dda4';
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function object(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function merge(baseValue,localValue,remoteValue,path,conflicts){
 if(same(localValue,baseValue))return cloneOrUndef(remoteValue);
 if(same(remoteValue,baseValue)||same(localValue,remoteValue))return cloneOrUndef(localValue);
 if(object(baseValue)&&object(localValue)&&object(remoteValue)){
  const result={};
  for(const key of new Set([...Object.keys(baseValue),...Object.keys(localValue),...Object.keys(remoteValue)])){
   const value=merge(baseValue[key],localValue[key],remoteValue[key],path+'.'+key,conflicts);
   if(value!==undefined)result[key]=value;
  }
  return result;
 }
 conflicts.push(path);return cloneOrUndef(localValue);
}
function cloneOrUndef(value){return value===undefined?undefined:clone(value)}
const recoveryKey='tankfarm-replay-recovery-'+String(ctx.userId||'');
function recoveryEntry(){try{const raw=localStorage.getItem(recoveryKey);return raw?JSON.parse(raw):null}catch(e){return null}}
function exportRecovery(){
 const copy=recoveryEntry();if(!copy)return;
 const blob=new Blob([JSON.stringify(copy,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='tankfarm-replay-recovery.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
// Restore only unique replay records. Never overwrite farm progress or existing tank battles.
function combineRecovery(remoteGame,recovery){
 const merged=clone(remoteGame), data=merged.data||[];
 const allIds=new Set(data.flatMap(t=>(t.replayIds?.[1]||[]).filter(Boolean)));
 let added=0,skipped=0;
 for(const oldTank of recovery.data||[]){
  const sourceIds=oldTank.replayIds?.[1]||[];
  const history=oldTank.modes?.[1]||[];
  if(!Array.isArray(history)||!Array.isArray(sourceIds))continue;
  const records=[];
  for(let i=0;i<Math.min(sourceIds.length,history.length);i++){
   const id=sourceIds[i];
   if(typeof id!=='string'||!id){skipped++;continue}
   if(allIds.has(id))continue;
   records.push({id,value:history[i],details:oldTank.details?.[i]});
  }
  if(!records.length)continue;
  let tank=data.find(t=>oldTank.vehicle&&t.vehicle===oldTank.vehicle);
  if(!tank)tank=data.find(t=>t.id===oldTank.id);
  if(!tank){
   tank=clone(oldTank);
   tank.modes=Array.isArray(tank.modes)?tank.modes:[Array(10).fill(null),[],[]];
   tank.modes[1]=[];tank.modes[2]=[];
   tank.replayIds=[[],[],[]];tank.details={};
   // Re-evaluate newly restored progress instead of incorrectly inheriting reward milestones.
   tank.reward100k=0;tank.reward10kXp=0;tank.reward10kDamage=0;
   data.push(tank);
  }
  if(!Array.isArray(tank.modes?.[1])||!Array.isArray(tank.replayIds?.[1]))throw Error('Повреждённая история танка — восстановление остановлено.');
  for(const record of records){
   if(allIds.has(record.id))continue;
   const i=tank.modes[1].length;
   tank.modes[1].push(record.value);
   tank.replayIds[1].push(record.id);
   tank.details??={};
   if(record.details!==undefined)tank.details[i]=clone(record.details);
   allIds.add(record.id);added++;
  }
 }
 return {merged,added,skipped};
}
async function recoverMissingReplays(){
 if(blocked||saving||fetching||dirty||sandbox())throw Error('Завершите синхронизацию и повторите восстановление.');
 const backup=recoveryEntry();if(!backup)throw Error('Резервная копия не найдена.');
 if(!Array.isArray(backup.data))throw Error('Неверный формат локальной копии.');
 for(let attempt=0;attempt<3;attempt++){
  const remote=await getRemote(null);
  if(!remote.game||!Array.isArray(remote.game.data))throw Error('Облачное сохранение не найдено.');
  const result=combineRecovery(remote.game,backup);
  if(!result.added)return {added:0,skipped:result.skipped};
  const resp=await fetch('/api/save',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:remote.revision,game:result.merged})});
  if(resp.status===409)continue; // Another device updated first; recompute union.
  const body=await resp.json().catch(()=>({}));
  if(!resp.ok)throw Error(body.error||'Ошибка облачного восстановления');
  version=body.revision;base=normalize(result.merged);dirty=false;
  applyRemote(result.merged);
  status('☁ Восстановлены реплеи: '+result.added);
  return {added:result.added,skipped:result.skipped};
 }
 throw Error('Облако одновременно меняется на другом устройстве. Повторите позже.');
}
function showRecovery(){
 const backup=recoveryEntry();if(!backup||document.getElementById('tfReplayRecovery'))return;
 const box=document.createElement('div');box.id='tfReplayRecovery';
 box.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;max-width:560px;margin:auto;z-index:2147483641;padding:12px;background:#302a17;border:2px solid #e3c36f;border-radius:12px;color:#fff4d7;box-shadow:0 6px 25px #000b;font:13px system-ui';
 const title=document.createElement('strong');title.textContent='⚠ Найдены локальные реплеи, которых может не быть в облаке';box.append(title);
 const p=document.createElement('p');p.textContent='Перед синхронизацией сохранена резервная копия боёв этого браузера. Сначала скачайте её, чтобы не потерять историю. Импорт JSON через обычную кнопку заменяет все данные — для восстановления боёв не используйте его без проверки.';box.append(p);
 const b=document.createElement('button');b.textContent='⬇ Скачать сохранённые реплеи';b.style.cssText='padding:8px;margin-right:8px;background:#526d32;color:white;border:1px solid #bbd28b';b.onclick=exportRecovery;box.append(b);
 const restore=document.createElement('button');
 restore.textContent='Восстановить недостающие бои';
 restore.style.cssText='padding:8px;margin-right:8px;background:#316b56;color:white;border:1px solid #91d5b5';
 restore.onclick=async()=>{
  if(!confirm('Добавить в облако только отсутствующие бои из локальной копии? Текущие бои и данные усадьбы останутся без изменений. Рекомендуется сначала скачать копию.'))return;
  restore.disabled=true;
  try{const x=await recoverMissingReplays();alert(x.added?'Восстановлено боёв: '+x.added:'Все бои из копии уже есть в облаке.')}catch(e){alert('Восстановление не выполнено: '+e.message)}finally{restore.disabled=false}
 };
 box.append(restore);
 const hide=document.createElement('button');hide.textContent='Скрыть';hide.onclick=()=>box.remove();box.append(hide);
 document.body.append(box);
 status('⚠ Есть резервная копия реплеев',true);
}
if(recoveryEntry())setTimeout(showRecovery,800);
let conflictBox=null;
function hideConflict(){if(conflictBox){conflictBox.remove();conflictBox=null}}
function conflictUI(paths){
 if(conflictBox)return;
 conflictBox=document.createElement('div');
 conflictBox.style.cssText='position:fixed;left:12px;bottom:12px;z-index:2147483640;padding:14px;max-width:440px;background:#412b20;border:2px solid #e6a674;color:#ffefda;border-radius:12px;box-shadow:0 6px 28px #000b;font:14px system-ui';
 const title=document.createElement('strong');title.textContent='⚠ Одновременные изменения на двух устройствах';conflictBox.append(title);
 const p=document.createElement('p');p.textContent='Сохранения затрагивают одни и те же данные. Ничего не перезаписано. Скачай локальную копию перед загрузкой облачного сохранения. Совпадающие изменения: '+paths.slice(0,3).join(', ');conflictBox.append(p);
 const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='margin:5px;padding:8px;color:white;background:#655032;border:1px solid #ba956a';b.onclick=fn;conflictBox.append(b)};
 btn('⬇ Скачать локальное сохранение',()=>{
  const text=JSON.stringify(live(),null,2),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='tankfarm-conflict-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });
 btn('Загрузить облачное сохранение',()=>{if(confirm('Локальные несинхронизированные изменения будут заменены последним облачным сохранением. Ты сохранил резервную копию?'))location.reload()});
 document.body.append(conflictBox);
}
function markConflict(paths){
 blocked=true;clearTimeout(debounce);clearTimeout(retry);
 try{localStorage.setItem('tankfarm-sync-conflict-backup',JSON.stringify(live()))}catch(e){}
 status('⚠ Конфликт — сохранено отдельно',true);
 conflictUI(paths);
}
function schedule(delay=300){
 if(blocked||sandbox())return;
 clearTimeout(debounce);
 debounce=setTimeout(flush,delay);
}
window.queueTankFarmCloudSave=function(){
 if(sandbox()||blocked)return;
 dirty=true;status('☁ Изменения ожидают сохранения');schedule(300);
};
async function getRemote(since){
 const query=since===null?'':'?since='+encodeURIComponent(since);
 const r=await fetch('/api/save'+query,{credentials:'same-origin',cache:'no-store'});
 if(!r.ok)throw Error('Получение сохранения: HTTP '+r.status);
 return r.json();
}
function applyRemote(g){
 if(sandbox())return false;
 if(!window.tankFarmSyncApply?.(clone(g)))throw Error('Не удалось применить сохранение');
 return true;
}
async function rebase(remote,local){
 if(!remote.game)return false;
 const latest=normalize(remote.game),conflicts=[];
 // Daily visits are server-owned. A reward-only remote coin change commutes
 // with local spending/harvesting while the visit request was in flight.
 const ancestor=clone(base),adjusted=clone(local);
 const paid=x=>Number(x?.farm?.dailyVisit?.totalPaid)||0;
 const delta=paid(latest)-paid(base);
 if(delta>0&&Number.isFinite(ancestor.farm?.coins)&&Number.isFinite(adjusted.farm?.coins)&&latest.farm?.coins===ancestor.farm.coins+delta){
  ancestor.farm.coins+=delta;adjusted.farm.coins+=delta;
 }
 const itemPaid=x=>x?.farm?.dailyVisit?.itemPaid||{};
 for(const [item,count] of Object.entries(itemPaid(latest))){
  const d=Number(count)-(Number(itemPaid(base)[item])||0);
  const a=Number(ancestor.farm.stock?.[item])||0;
  if(d>0&&(Number(latest.farm.stock?.[item])||0)===a+d){
   ancestor.farm.stock??={};adjusted.farm.stock??={};
   ancestor.farm.stock[item]=a+d;adjusted.farm.stock[item]=(Number(adjusted.farm.stock[item])||0)+d;
  }
 }
 // XP and purchased/free seeds use their own authoritative cumulative ledgers.
 const xpDelta=(Number(latest.farm?.dailyVisit?.xpPaid)||0)-(Number(base.farm?.dailyVisit?.xpPaid)||0);
 const ax=Number(ancestor.farm?.xp)||0;
 if(xpDelta>0&&Number(latest.farm?.xp)===ax+xpDelta){ancestor.farm.xp=ax+xpDelta;adjusted.farm.xp=(Number(adjusted.farm.xp)||0)+xpDelta}
 const seedPaid=x=>x?.farm?.dailyVisit?.seedPaid||{};
 for(const [key,count] of Object.entries(seedPaid(latest))){
  const d=Number(count)-(Number(seedPaid(base)[key])||0),a=Number(ancestor.farm.seeds?.[key])||0;
  if(d>0&&(Number(latest.farm.seeds?.[key])||0)===a+d){ancestor.farm.seeds??={};adjusted.farm.seeds??={};ancestor.farm.seeds[key]=a+d;adjusted.farm.seeds[key]=(Number(adjusted.farm.seeds[key])||0)+d}
 }
 for(const g of [ancestor,adjusted]){
  if(latest.farm?.dailyVisit)g.farm.dailyVisit=clone(latest.farm.dailyVisit);
  else delete g.farm.dailyVisit;
 }
 // The server owns the birthday reward. Commuting a remote award with local actions prevents a duplicate claim.
 if(latest.farm?.birthday2027?.claimed&&!base.farm?.birthday2027?.claimed){
  const n=Number(ancestor.farm.coins)||0;
  if(Number(latest.farm.coins)===n+10000){ancestor.farm.coins=n+10000;adjusted.farm.coins=(Number(adjusted.farm.coins)||0)+10000;}
  for(const item of ['Пшеница','Морковь','Картофель','Редис','Капуста']){
   const count=Number(ancestor.farm.stock?.[item])||0;
   if(Number(latest.farm.stock?.[item])===count+100){ancestor.farm.stock??={};adjusted.farm.stock??={};ancestor.farm.stock[item]=count+100;adjusted.farm.stock[item]=(Number(adjusted.farm.stock[item])||0)+100;}
  }
 }
 for(const g of [ancestor,adjusted]){if(latest.farm.birthday2027?.claimed)g.farm.birthday2027=clone(latest.farm.birthday2027);else delete g.farm.birthday2027;}
 const merged=merge(ancestor,adjusted,latest,'game',conflicts);
 if(conflicts.length){markConflict(conflicts);return false}
 if(!same(merged,local))applyRemote(merged);
 version=remote.revision;base=latest;
 dirty=!same(merged,latest);
 if(dirty){status('☁ Объединение изменений…');schedule(100)}
 else status('☁ Обновлено с другого устройства');
 return true;
}
async function flush(){
 retry=null;
 if(blocked||sandbox()||saving)return;
 if(fetching){schedule(250);return}
 if(!dirty)return;
 saving=true;clearTimeout(debounce);
 const current=live();
 if(same(current,base)){dirty=false;saving=false;status('☁ Синхронизировано');return}
 status('☁ Сохраняется…');
 try{
  const r=await fetch('/api/save',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({game:current,revision:version})});
  if(r.status===409){
   const remote=await getRemote(null);
   await rebase(remote,live());
  }else{
   const response=await r.json().catch(()=>({}));
   if(!r.ok)throw Error(response.error||'HTTP '+r.status);
   version=response.revision;base=current;failures=0;
   // Importing an older local save must not restore a spent daily reward.
   if(Object.hasOwn(response,'dailyVisit')){
    const actual=live(),before=JSON.stringify(actual.farm.dailyVisit);
    for(const g of [actual,base]){
     if(response.dailyVisit)g.farm.dailyVisit=clone(response.dailyVisit);
     else delete g.farm.dailyVisit;
    }
    if(before!==JSON.stringify(actual.farm.dailyVisit))applyRemote(actual);
   }
   if(Object.hasOwn(response,'birthday')){
    const actual=live(),before=JSON.stringify(actual.farm.birthday2027);
    for(const g of [actual,base]){
     if(response.birthday)g.farm.birthday2027=clone(response.birthday);
     else {delete g.farm.birthday2027;if(g.farm.hangar2)delete g.farm.hangar2.birthdayCamo;}
    }
    if(before!==JSON.stringify(actual.farm.birthday2027))applyRemote(actual);
   }
   dirty=!same(live(),base);
   status(dirty?'☁ Сохраняем новые изменения…':'☁ Синхронизировано');
  }
 }catch(e){
  failures++;dirty=true;status('⚠ Нет связи — повторяем сохранение',true);
  clearTimeout(retry);retry=setTimeout(flush,Math.min(15000,1000*Math.pow(2,Math.min(failures,4))));
 }finally{
  saving=false;
  if(dirty&&!blocked&&!sandbox()&&!retry)schedule(400);
 }
}
async function poll(){
 if(document.hidden||saving||fetching||blocked||sandbox())return;
 if(dirty){schedule(100);return}
 fetching=true;
 try{
  const remote=await getRemote(version);
  if(remote.unchanged){status('☁ Синхронизировано');return}
  if(!remote.game)return;
  // Do not discard actions made while the remote request was in flight.
  const current=live(),latest=normalize(remote.game);
  if(dirty||!same(current,base))await rebase({revision:remote.revision,game:latest},current);
  else{if(applyRemote(latest)){version=remote.revision;base=latest;status('☁ Обновлено с другого устройства')}}
  failures=0;
 }catch(e){
  status('⚠ Нет связи с облаком',true);
 }finally{fetching=false}
}
async function visitDaily(){
 if(location.pathname!=='/game'||document.hidden||sandbox()||blocked||saving||fetching||dirty||performance.now()<visitDueAt)return;
 // Do not race the normal optimistic revision save. All devices share the
 // same atomic server ledger, and the server alone calculates the date.
 fetching=true;
 try{
  const r=await fetch('/api/daily-visit',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:version})});
  if(!r.ok)throw Error('HTTP '+r.status);
  const remote=await r.json();
  if(remote.game){
   const current=live(),latest=normalize(remote.game);
   if(dirty||!same(current,base)){if(!await rebase(remote,current))return}
   else if(applyRemote(latest)){version=remote.revision;base=latest;status('☁ Синхронизировано')}
   else return;
  }
  visitDueAt=performance.now()+Math.max(1000,remote.nextDayAt-remote.serverNow);
  window.TFDailyVisitInfo={day:remote.day,serverNow:remote.serverNow,awarded:remote.awarded,reward:remote.reward,milestoneCoins:remote.milestoneCoins||0};
  window.dispatchEvent(new CustomEvent('tankfarm:daily-visit',{detail:window.TFDailyVisitInfo}));
 }catch(e){visitDueAt=performance.now()+5000;window.dispatchEvent(new CustomEvent('tankfarm:daily-visit-error'))}
 finally{fetching=false;if(dirty&&!blocked&&!sandbox())schedule(100)}
}
window.TFBirthdayClaim=async()=>{
 if(sandbox()||blocked)throw Error('Недоступно в текущем режиме');
 if(dirty&&!saving&&!fetching)await flush();
 if(saving||fetching||dirty||blocked)throw Error('Дождитесь синхронизации и повторите');
 fetching=true;
 try{
  const r=await fetch('/api/birthday-claim',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:version})});
  const remote=await r.json();if(!r.ok)throw Error(remote.error||'Ошибка получения подарка');
  const current=live(),latest=normalize(remote.game);
  if(dirty||!same(current,base)){if(!await rebase(remote,current))throw Error('Подарок сохранён в облаке; обновите страницу');}
  else if(applyRemote(latest)){version=remote.revision;base=latest;status('☁ Синхронизировано');}
  else throw Error('Обновите страницу для получения подарка');
  return remote;
 }finally{fetching=false;if(dirty&&!blocked&&!sandbox())schedule(100)}
};
window.TFDailyVisitRequest=()=>{visitDueAt=0;return visitDaily()};
function wake(){if(sandbox()||blocked)return;if(dirty)schedule(0);else if(location.pathname==='/game'&&performance.now()>=visitDueAt)visitDaily();else poll()}
setInterval(poll,pollPeriod);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)flush()}else{wake();updateOnline()}});
window.addEventListener('focus',wake);
window.addEventListener('online',wake);
window.addEventListener('pagehide',()=>{if(dirty&&!saving)flush()});
if(typeof BroadcastChannel!=='undefined'){
 const channel=new BroadcastChannel('tankfarm-cloud-sync');
 const prevQueue=window.queueTankFarmCloudSave;
 window.queueTankFarmCloudSave=()=>{prevQueue();if(!sandbox())channel.postMessage('changed')};
 channel.onmessage=()=>{if(!document.hidden)wake()};
}
async function updateOnline(){
 if(document.hidden)return;
 try{
  const r=await fetch('/api/presence',{method:'POST',credentials:'same-origin'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const d=await r.json();const el=document.getElementById('tfOnlineGame'),tf2=document.getElementById('tf2OnlineGame');
  window.TFOnlineCount=Number(d.online||0);for(const node of [el,tf2])if(node)node.textContent='🟢 Онлайн: '+window.TFOnlineCount.toLocaleString('ru-RU');
 }catch(e){const el=document.getElementById('tfOnlineGame'),tf2=document.getElementById('tf2OnlineGame');for(const node of [el,tf2])if(node)node.textContent='Онлайн: —'}
}
updateOnline();setInterval(updateOnline,45000);setTimeout(visitDaily,700);setInterval(visitDaily,5000);setTimeout(poll,1200);
})();
