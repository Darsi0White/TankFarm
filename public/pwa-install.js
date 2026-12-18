/* Install on Android/Desktop as a standalone TankFarm app. */
(function(){
 'use strict';
 let promptEvent=null;
 const standalone=()=>window.matchMedia('(display-mode:standalone)').matches||window.navigator.standalone===true;
 function buttons(){return [...document.querySelectorAll('#tfPwaInstall,#tf2Install')]}
 function refresh(){for(const b of buttons())b.hidden=standalone()}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;refresh()});
 window.addEventListener('appinstalled',()=>{promptEvent=null;refresh()});
 async function install(){
  if(standalone())return;
  if(promptEvent){const event=promptEvent;promptEvent=null;try{await event.prompt();await event.userChoice}catch(e){console.warn('PWA install:',e)}refresh();return}
  alert('Чтобы установить TankFarm как приложение:\n\nAndroid Chrome: открой меню ⋮ → «Установить приложение» или «Добавить на главный экран».\n\nНа компьютере: используй пункт «Установить TankFarm» в меню браузера.\n\nИгра откроется отдельным окном без адресной строки.')
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('#tfPwaInstall,#tf2Install');
  if(button){e.preventDefault();install()}
 });
 if('serviceWorker' in navigator&&location.protocol==='https:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'})
   .catch(err=>console.warn('PWA worker:',err)))
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh()
})();
