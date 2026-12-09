'use strict';
(function(){
const ctx=window.__TANKFARM_ONLINE__;
if(!ctx)return;
let version=ctx.revision, saving=false,dirty=false,blocked=false,timer=null;
let panel=document.createElement('div');
panel.style.cssText='position:fixed;right:12px;bottom:12px;background:#1a2c19;border:1px solid #85a866;padding:10px;border-radius:9px;z-index:999999;max-width:min(330px,90vw);font:13px system-ui;color:#edffdf;box-shadow:0 4px 15px #000a';
panel.innerHTML='<a href="/" style="color:#c6eca5">👥 Друзья · сообщения · рейтинг</a> <span id="cloudState">☁ Синхронизация</span> <button id="cloudSave" style="padding:5px;margin-left:4px">Сохранить</button>';
function mount(){document.body.appendChild(panel);panel.querySelector('#cloudSave').onclick=()=>{dirty=true;flush()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
function status(msg){const el=panel.querySelector('#cloudState');if(el)el.textContent=msg}
window.queueTankFarmCloudSave=function(){if(blocked)return;dirty=true;clearTimeout(timer);timer=setTimeout(flush,1500)};
async function flush(){if(blocked||saving||!dirty)return;saving=true;dirty=false;status('☁ Сохраняется…');
try{
const game={data:JSON.parse(localStorage.getItem('tankfarm-v1')||'[]'),farm:JSON.parse(localStorage.getItem('tankfarm-farm')||'{}')};
const r=await fetch('/api/save',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({game,revision:version})});
const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка сохранения');
version=d.revision;status('☁ Сохранено');
}catch(e){blocked=true;status('⚠ '+e.message);alert('Синхронизация остановлена. '+e.message+'\nНе продолжайте игру на нескольких устройствах одновременно. Перезагрузите страницу для получения актуального сохранения.')}finally{saving=false;if(dirty&&!blocked)window.queueTankFarmCloudSave()}
}
window.addEventListener('pagehide',()=>{if(dirty&&!saving)flush()});
})();
