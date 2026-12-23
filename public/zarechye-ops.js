/* Staging-only district operations, all progress stored in the account farm. */
(()=>{
'use strict';
if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
const guards=[
 {n:'Дозор по периметру',duration:300,reward:3800,data:2,need:1,cost:500},
 {n:'Сопровождение каравана',duration:900,reward:11500,data:5,need:2,cost:1800},
 {n:'Защита складской линии',duration:1800,reward:27000,data:10,need:3,cost:4500},
 {n:'Воздушная разведка',duration:2700,reward:46000,data:18,need:4,cost:7500}
];
const projects=[
 {n:'Поиск маршрутов',duration:180,reward:4,need:0,cost:250},
 {n:'Анализ телеметрии',duration:480,reward:12,need:1,cost:950},
 {n:'Моделирование грузопотока',duration:900,reward:25,need:2,cost:2200},
 {n:'Сеть датчиков Заречья',duration:1500,reward:48,need:3,cost:4200},
 {n:'Цифровой двойник территории',duration:2400,reward:85,need:4,cost:6500}
];
const now=()=>Date.now(),day=()=>Math.floor((now()+14400000)/86400000);
function state(){const s=farm.zarechyeOps??={intel:0,log:[],patrol:[],research:[],crew:0,network:0,lastDay:day(),done:0,dayDone:{}};s.patrol??=[];s.research??=[];s.dayDone??={};s.log??=[];if(s.lastDay!==day()){s.lastDay=day();s.dayDone={}}return s}
const num=n=>(Math.floor(Number(n)||0)).toLocaleString('ru-RU'),tier=k=>Math.max(0,Math.min(4,Number(farm[k])||0));
const safe=kind=>!!farm.territoryExpanded&&level()>=(kind==='patrol'?650:700);
function row(a,label){const b=el('div',undefined,a);b.className='zrOpsCard';el('strong',label,b);return b}
function block(a,label){const q=el('section',undefined,a);q.className='zrOps';el('h3',label,q);return q}
function time(ms){let n=Math.max(0,Math.ceil(ms/1000));return n===0?'Готово к получению':(n>=3600?Math.floor(n/3600)+' ч ':'')+Math.floor(n%3600/60)+' мин '+String(n%60).padStart(2,'0')+' сек'}
function log(s,msg){s.log.unshift({at:now(),msg});s.log=s.log.slice(0,15)}
function jobs(a,kind){const s=state(),list=s[kind],q=row(a,kind==='patrol'?'Активные выезды':'Очередь вычислений');
 if(!list.length)el('p','Свободно. Выбери задание ниже.',q);
 for(const j of list){let box=el('div',undefined,q),desc=el('p',j.name+' · '+time(j.end-now()),box);desc.dataset.zrEnd=String(j.end);desc.dataset.zrName=j.name;const b=fb(box,'Получить результат',()=>{if(!safe(kind)||!state()[kind].includes(j)||now()<j.end)return;const s=state();s[kind].splice(s[kind].indexOf(j),1);s.intel+=j.intel;s.done++;if(kind==='patrol')farm.coins+=j.coins;else{farm.coins+=j.coins||0}log(s,j.name+' · +'+j.intel+' данных'+(j.coins?' · +'+num(j.coins)+' монет':''))});b.disabled=now()<j.end;b.dataset.zrEnd=String(j.end)}
}
function actionCard(a,kind,item,index){const s=state(),guard=kind==='patrol',lv=tier(guard?'securityTier':'computerLevel'),cap=guard?Math.min(3,1+Math.floor(s.crew/3)):1+Math.floor(lv/2),today=day(),key=kind+':'+index,capDaily=guard?3:4,used=(s.dayDone[key]||0);
 const variant=(today+index*11)%4, names=guard?['Север','Запад','Берег','Восток']:['Сектор А','Сектор Б','Сектор В','Сектор Г'];
 const duration=Math.round((window.TF2Progression?.duration(farm,guard?'security':'computer',item.duration*10000*(1+variant*.08)/(1+(guard?s.crew:s.network)*.12+lv*.045))??item.duration*10000*(1+variant*.08)/(1+(guard?s.crew:s.network)*.12+lv*.045))/1000),coins=guard?Math.floor(item.reward*(1+s.network*.045+variant*.09)):0,intel=guard?item.data:Math.floor(item.reward*(1+s.network*.10));
 const card=row(a,item.n+' · '+names[variant]);el('p',time(duration*1000)+' · '+num(item.cost)+' монет · '+(coins?num(coins)+' монет + ':'')+intel+' данных',card);el('small','Сегодня '+used+' / '+capDaily,card);
 const b=fb(card,lv<item.need?'Требуется этап '+item.need:used>=capDaily?'Лимит на сегодня':s[kind].length>=cap?'Все команды заняты':'Запустить',()=>{const t=state();if(!safe(kind)||tier(guard?'securityTier':'computerLevel')<item.need||t[kind].length>=cap||(t.dayDone[key]||0)>=capDaily||!spend(item.cost))return;t.dayDone[key]=(t.dayDone[key]||0)+1;t[kind].push({name:item.n+' · '+names[variant],end:now()+duration*1000,intel,coins})});b.disabled=lv<item.need||used>=capDaily||s[kind].length>=cap||farm.coins<item.cost;
}
function upgrade(a,key,title,desc){const s=state(),n=s[key]||0,price=8+Math.ceil(12*Math.pow(1.35,n));const card=row(a,title+' · '+n+'/10');el('p',desc,card);const b=fb(card,n>=10?'Максимум':'Улучшить · '+price+' данных',()=>{const v=state();if(!safe(key==='crew'?'patrol':'research')||v[key]>=10||v.intel<price)return;v.intel-=price;v[key]++});b.disabled=n>=10||s.intel<price}
const originalGuard=securityPanel,originalComputer=computerCenterPanel;
securityPanel=function(a){originalGuard(a);for(const n of a.querySelectorAll('small'))if(n.textContent.includes('без боевой механики'))n.remove();if(!safe('patrol'))return;const s=state(),q=block(a,'Оперативный штаб');el('p','Данные района: '+num(s.intel)+' · Операций завершено: '+num(s.done),q);el('p','Назначай отряды на патрули и сопровождение грузов. Вознаграждение зависит от оборудования компьютерного центра.',q);upgrade(q,'crew','Подготовка отрядов','Быстрее завершение патрулей; дополнительные команды на уровнях 3 и 6.');jobs(q,'patrol');const grid=el('div',undefined,q);grid.className='zrOpsGrid';guards.forEach((v,i)=>actionCard(grid,'patrol',v,i));const history=row(q,'Журнал операций');for(const j of s.log.slice(0,5))el('p',j.msg,history)};
computerCenterPanel=function(a){originalComputer(a);for(const n of a.querySelectorAll('p'))if(n.textContent.includes('Дополнительные функции будут добавлены'))n.remove();if(!safe('research'))return;const s=state(),q=block(a,'Лаборатория данных');el('p','Данные района: '+num(s.intel)+' · Уровень сети: '+s.network+'/10',q);el('p','Выполняй вычислительные проекты. Данные нужны для модернизации системы наблюдения и подготовки охраны. Новые проекты открываются с улучшением компьютера.',q);upgrade(q,'network','Сеть и серверы','Больше данных за проект, быстрее вычисления и выше награда патрулей.');jobs(q,'research');const grid=el('div',undefined,q);grid.className='zrOpsGrid';projects.forEach((v,i)=>actionCard(grid,'research',v,i));const history=row(q,'Журнал проектов');for(const j of s.log.slice(0,5))el('p',j.msg,history)};
const style=document.createElement('style');style.textContent='.zrOps{margin:18px 0;padding:16px;border:1px solid #76968b;background:linear-gradient(145deg,#172e35,#273d41);color:#e8f4eb;border-radius:14px}.zrOps h3{color:#f4dca3}.zrOpsGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.zrOpsCard{padding:12px;margin:6px 0;border-radius:10px;border:1px solid #5b7d79;background:#1f3038}.zrOpsCard p{margin:7px 0}.zrOpsCard button{width:100%;margin-top:7px}';document.head.append(style);
setInterval(()=>{for(const n of document.querySelectorAll('[data-zr-end]')){const ms=Number(n.dataset.zrEnd)-now();if(n.tagName==='BUTTON')n.disabled=ms>0;else n.textContent=n.dataset.zrName+' · '+time(ms)}},1000);
})();
