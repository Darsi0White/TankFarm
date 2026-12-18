/* Install lifecycle only: never cache or expose authenticated game saves. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.mode!=='navigate')return;
 event.respondWith(fetch(event.request).catch(()=>new Response(
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TankFarm — нет соединения</title><body style="font:16px system-ui;background:#172820;color:#f6e8c1;padding:25px"><h2>Нет подключения к серверу TankFarm</h2><p>Для игры и синхронизации боёв нужен интернет. Проверь подключение и повтори вход.</p><button onclick="location.reload()">Попробовать снова</button></body>',
  {headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}}
 )));
});
