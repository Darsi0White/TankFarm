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
