'use strict';
(function(){
const ctx=window.__TANKFARM_ONLINE__;
if(!ctx)return;
let version=ctx.revision,saving=false,dirty=false,blocked=false,timer=null;
function status(msg,bad=false){
const n=document.getElementById('cloudGameState');
if(n){n.textContent=msg;n.style.color=bad?'#ffc2a3':'#c3dda4'}
}
window.queueTankFarmCloudSave=function(){
if(blocked)return;dirty=true;clearTimeout(timer);timer=setTimeout(flush,1500)
};
async function flush(){
if(blocked||saving||!dirty)return;
saving=true;dirty=false;status('☁ Сохраняется…');
try{
const game={data:JSON.parse(localStorage.getItem('tankfarm-v1')||'[]'),farm:JSON.parse(localStorage.getItem('tankfarm-farm')||'{}')};
const r=await fetch('/api/save',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({game,revision:version})});
const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка сохранения');
version=d.revision;status('☁ Сохранено');
}catch(e){
blocked=true;status('⚠ Ошибка синхронизации',true);
alert('Синхронизация остановлена. '+e.message+'\nНе продолжайте игру на нескольких устройствах одновременно. Перезагрузите страницу для получения актуального сохранения.')
}finally{saving=false;if(dirty&&!blocked)window.queueTankFarmCloudSave()}
}
window.openTankFarmSocial=function(kind='friends'){
const existing=document.getElementById('tfSocialOverlay');if(existing)existing.remove();
const overlay=document.createElement('div');overlay.id='tfSocialOverlay';
overlay.style.cssText='position:fixed;inset:0;z-index:1000000;background:#000b;display:flex;align-items:center;justify-content:center;padding:clamp(6px,2vw,24px)';
const shell=document.createElement('div');
shell.style.cssText='position:relative;width:min(1080px,100%);height:min(92dvh,920px);background:#142014;border:1px solid #6c8653;border-radius:12px;display:flex;flex-direction:column;overflow:hidden';
const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:9px 14px;background:#283a25;gap:8px';
const label=document.createElement('b');label.textContent=kind==='rating'?'🏆 Рейтинг':kind==='messages'?'✉ Сообщения':'👥 Друзья';
const close=document.createElement('button');close.textContent='✕ Закрыть';close.style.cssText='font-size:14px;padding:8px';
const iframe=document.createElement('iframe');iframe.title='Социальные функции Tank Farm';iframe.src='/?tab='+encodeURIComponent(kind);iframe.style.cssText='width:100%;height:100%;border:0;background:#111510';
bar.append(label,close);shell.append(bar,iframe);overlay.append(shell);document.body.append(overlay);
const escape=e=>{if(e.key==='Escape'){overlay.remove();document.removeEventListener('keydown',escape)}};
close.onclick=()=>{overlay.remove();document.removeEventListener('keydown',escape)};
overlay.addEventListener('click',e=>{if(e.target===overlay)close.click()});
document.addEventListener('keydown',escape);
};
async function updateOnline(){
if(document.hidden)return;
try{
const r=await fetch('/api/presence',{method:'POST',credentials:'same-origin'});
if(!r.ok)throw Error('HTTP '+r.status);
const d=await r.json();const el=document.getElementById('tfOnlineGame');
if(el)el.textContent='🟢 Онлайн: '+Number(d.online||0).toLocaleString('ru-RU');
}catch(e){const el=document.getElementById('tfOnlineGame');if(el)el.textContent='Онлайн: —'}
}
updateOnline();setInterval(updateOnline,45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateOnline()});
window.addEventListener('pagehide',()=>{if(dirty&&!saving)flush()});
})();
