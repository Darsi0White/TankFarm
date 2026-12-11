(function(){
'use strict';
if(location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
let socket=null,lastResult=null,retry=null,started=false,attempt=0;
const panel=document.createElement('section');
panel.id='tfDataProvider';panel.style.cssText='padding:12px;margin:9px 0;border:1px solid #6b8165;border-radius:10px;background:#1d3028;color:#f2ecdb';
panel.innerHTML='<b>🔌 WotStat Data Provider · тест</b><div id="tfDpState" style="margin:7px 0">Ожидание запуска</div><div style="display:flex;flex-wrap:wrap;gap:7px"><button type="button" id="tfDpConnect">Подключить к игре</button><button type="button" id="tfDpSave" disabled>Скачать последние итоги JSON</button></div><small style="display:block;margin-top:8px">Держи игру и эту вкладку открытыми. Сайт только принимает события, не управляет игровым клиентом. Данные не отправляются с сайта третьим лицам.</small>';
const state=()=>panel.querySelector('#tfDpState');
function mount(){const btn=document.getElementById('replayWatch');if(btn?.parentNode){btn.closest('section')?.insertAdjacentElement('afterend',panel);return true}return false}
function status(s){state().textContent=s}
function connect(){
 if(socket&&(socket.readyState===0||socket.readyState===1))return;
 started=true;clearTimeout(retry);
 status('Подключение к локальному модулю…');
 try{socket=new WebSocket('ws://localhost:38200')}catch(e){status('Браузер заблокировал подключение: '+e.message);return}
 socket.onopen=()=>{attempt=0;status('✅ Data Provider подключён. Ожидаю результаты боёв.')};
 socket.onmessage=event=>{
  if(typeof event.data!=='string'||event.data.length>2e6)return;
  let msg;try{msg=JSON.parse(event.data)}catch{return}
  if(msg.type==='init'){
   const nick=msg.states?.find?.(s=>s.path==='player.name')?.value;
   if(nick)status('✅ Data Provider подключён · игрок: '+String(nick).slice(0,32)+'. Ожидаю результаты боёв.');
  }
  if(msg.type==='trigger'&&msg.path==='battle.onBattleResult'){
   lastResult={receivedAt:new Date().toISOString(),kind:'wotstat-data-provider-event',value:msg.value};
   document.getElementById('tfDpSave').disabled=false;
   try{
    if(typeof window.tankFarmReceiveWotstatResult!=='function')throw Error('Модуль импорта TankFarm ещё не загрузился');
    const outcome=window.tankFarmReceiveWotstatResult(lastResult);
    if(outcome.status==='added')status('✅ Бой автоматически записан! Серебро: '+outcome.net+', опыт: '+outcome.xp+', урон: '+outcome.damage+'.');
    else if(outcome.status==='duplicate')status('✅ Этот бой уже был учтён. Повторных начислений нет.');
    else status('ℹ️ Получен старый бой — он не учитывается по выбранной дате.');
   }catch(e){status('⚠️ Результат получен, но автоматический зачёт пока невозможен: '+e.message+' Нажми «Скачать последние итоги JSON» для диагностики.')}

  }
 };
 socket.onerror=()=>{status('Не удалось подключиться. Проверь, что игра запущена и мод установлен в папку версии 1.47.0.0.')};
 socket.onclose=()=>{socket=null;if(started){status('Соединение с игрой прервано. Повторное подключение…');retry=setTimeout(connect,Math.min(15000,2000*(++attempt))) }};
}
function download(){
 if(!lastResult)return;
 const blob=new Blob([JSON.stringify(lastResult,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='tankfarm-wotstat-battle-debug.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function boot(){if(!mount()){setTimeout(boot,400);return}panel.querySelector('#tfDpConnect').addEventListener('click',connect);panel.querySelector('#tfDpSave').addEventListener('click',download);connect()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();