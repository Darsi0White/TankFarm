/* Tank Farm railway, experimental staging-only extension. */
(()=>{
'use strict';
const MODELS=["Паровоз Ов","Паровоз Э","Паровоз Эу","Паровоз СО17","Паровоз Су","Паровоз Л","Паровоз ЛВ","Паровоз ФД","Паровоз ИС","Паровоз П36","GWR 5700 Pannier Tank","LNER J94","LMS Fowler 3F Jinty","DRG Class 64","DRG Class 86","DRG Class 01","DRG Class 03","LNER A4 Mallard","PRR K4s","Union Pacific Big Boy 4000","ТГК2","ТГМ1","ТГМ4","ТГМ6","ТЭМ1","ТЭМ2","ТЭМ7","ТЭМ18ДМ","ЧМЭ2","ЧМЭ3","ТЭ1","ТЭ2","ТЭ3","ТЭ7","ТЭ10","2ТЭ10Л","2ТЭ10В","2ТЭ10М","М62","2М62","ТЭП10","ТЭП60","2ТЭП60","ТЭП70","ТЭП70БС","ТЭП75","ТЭП80","Class 37","Class 47","EMD F7","ВЛ19","ВЛ22М","ВЛ8","ВЛ10","ВЛ10У","ВЛ11","ВЛ60К","ВЛ80К","ВЛ80Т","ВЛ80С","ЧС1","ЧС2","ЧС2Т","ЧС4","ЧС4Т","ЧС6","ЧС7","ЧС8","ЧС200","ЭП1М","2ТЭ116","2ТЭ116У","2ТЭ25КМ","3ТЭ25К2М","2ЭС4К «Дончак»","2ЭС5К «Ермак»","3ЭС5К «Ермак»","2ЭС6 «Синара»","2ЭС10 «Гранит»","2ЭС5 «Скиф»","Siemens Eurosprinter ES64F4","Siemens Vectron MS","Siemens Vectron AC","Siemens Vectron DC","Siemens Smartron","Siemens Vectron Dual Mode","Bombardier TRAXX F140 MS","Alstom Prima II","Stadler EuroDual","GE ES44AC","ЭП20 «Олимп»","ЭП2К","ЭР2","ЭД4М","ЭД9М","ЭП2Д","ЭГ2Тв «Иволга»","ЭС1 «Ласточка»","ЭВС1 «Сапсан»","Shinkansen N700"];
const ROUTES=[["Ближняя деревня",15,10,1],["Фермерский посёлок",30,25,1],["Лесной склад",45,45,2],["Малая станция",60,70,3],["Районный центр",120,160,4],["Промышленная зона",180,260,5],["Угольный карьер",240,400,6],["Речной порт",300,550,7],["Областной город",360,720,8],["Металлургический завод",480,1100,9],["Северный терминал",600,1500,10],["Столичный вокзал",720,2100,11],["Большой морской порт",960,3200,12],["Горный перевал",1200,4700,13],["Межрегиональный узел",1440,6500,14],["Пограничная станция",1800,9500,15],["Европейский грузовой терминал",2160,14000,16],["Контейнерный хаб",2880,22000,17],["Трансконтинентальный маршрут",3600,35000,18],["Международный экспресс",4320,55000,19],["Полярный экспресс",4320,80000,21],["Трансевразийский коридор",5760,125000,23],["Межконтинентальный маршрут",7200,200000,25],["Великий торговый путь",8640,320000,27],["Кругосветный экспресс",10080,500000,30]];
const WAGONS=[
 {id:'box',name:'Крытый вагон',type:'груз',weight:55,bonus:1.04,cost:120,color:'#b17d4d'},
 {id:'open',name:'Полувагон',type:'груз',weight:75,bonus:1.12,cost:160,color:'#76878d'},
 {id:'tank',name:'Цистерна',type:'груз',weight:65,bonus:1.20,cost:230,color:'#b5b2a1'},
 {id:'grain',name:'Зерновоз',type:'груз',weight:60,bonus:1.15,cost:210,color:'#ddbd72'},
 {id:'flat',name:'Платформа',type:'груз',weight:90,bonus:1.27,cost:310,color:'#71856a'},
 {id:'container',name:'Контейнеровоз',type:'груз',weight:80,bonus:1.30,cost:430,color:'#6e9aaf'},
 {id:'cold',name:'Рефрижератор',type:'груз',weight:65,bonus:1.32,cost:480,color:'#e6e5d7'},
 {id:'wood',name:'Лесовоз',type:'груз',weight:80,bonus:1.20,cost:340,color:'#ad8355'},
 {id:'animal',name:'Скотовоз',type:'груз',weight:55,bonus:1.16,cost:260,color:'#b17c6c'},
 {id:'mail',name:'Почтовый вагон',type:'универсал',weight:40,bonus:1.14,cost:320,color:'#ba6666'},
 {id:'pass',name:'Пассажирский',type:'пассажир',weight:65,bonus:1.20,cost:350,color:'#628d9e'},
 {id:'platz',name:'Плацкартный',type:'пассажир',weight:75,bonus:1.28,cost:500,color:'#789e6a'},
 {id:'coupe',name:'Купейный',type:'пассажир',weight:55,bonus:1.45,cost:690,color:'#a58ab4'},
 {id:'lux',name:'Спальный люкс',type:'пассажир',weight:60,bonus:1.65,cost:1100,color:'#c9ac70'},
 {id:'restaurant',name:'Вагон-ресторан',type:'пассажир',weight:55,bonus:1.40,cost:950,color:'#b36868'}
];
const WORKERS=[
 {id:'driver',name:'Машинист',description:'Каждому составу нужен машинист',cost:120},
 {id:'assistant',name:'Помощник машиниста',description:'Снижает расход топлива',cost:240},
 {id:'dispatcher',name:'Диспетчер',description:'Открывает автоматические рейсы',cost:450},
 {id:'loader',name:'Грузчик',description:'Ускоряет загрузку и рейсы',cost:180},
 {id:'mechanic',name:'Механик',description:'Уменьшает износ',cost:320},
 {id:'engineer',name:'Инженер путей',description:'Снижает расходы на рейсы',cost:600},
 {id:'logist',name:'Логист',description:'Увеличивает доходы',cost:820},
 {id:'cashier',name:'Кассир',description:'Усиливает пассажирские перевозки',cost:700},
 {id:'guard',name:'Охранник',description:'Повышает надёжность перевозок',cost:420},
 {id:'chief',name:'Начальник станции',description:'Общий бонус на прибыль',cost:2300}
];
const UPGRADE_KEYS=[
 ['engine','Двигатель','Тяга и прибыль',20],
 ['gears','Ходовая часть','Сокращение времени рейса',20],
 ['fuel','Топливная система','Снижение расходов',20],
 ['brakes','Тормоза','Меньше износа',15],
 ['coupler','Сцепки','Больше вагонов',15],
 ['reliability','Надёжность','Снижение расходов на ремонт',20],
 ['automation','Автоматика','Улучшенная производительность',10],
 ['cosmetics','Внешняя модернизация','Новый вид локомотива',20]
];
let activeTab='overview',selected=1,screen=null,lastRender=0;
const $=id=>document.getElementById(id);
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU');
const money=n=>fmt(n)+' ЖК';
const now=()=>Date.now();
const h=(tag,parent,value,cls)=>{let e=document.createElement(tag);if(parent)parent.append(e);if(value!==undefined&&value!==null)e.textContent=String(value);if(cls)e.className=cls;return e};
function b(parent,label,fn,disabled=false){const e=h('button',parent,label,'railBtn');e.type='button';e.disabled=!!disabled;e.addEventListener('click',fn);return e}
function p(parent,content){return h('p',parent,content)}
function section(parent,title){let x=h('section',parent,undefined,'railPanel');h('h3',x,title);return x}
const levels=t=>t.upgrades||{};
const stat=(t,key)=>Number(levels(t)[key]||1);
const model=t=>MODELS[Math.max(0,Math.min(99,t.model-1))];
const family=t=>t.model<=20?'steam':t.model<=50||t.model===90?'diesel':t.model>=93?'speed':'electric';
const modelColor=t=>'hsl('+((t.model*37+71)%360)+' 30% '+(35+(t.model%5)*4)+'%)';
const owned=(s,id)=>s.trains.find(t=>t.uid===id);
const totalCapacity=s=>2500*Math.pow(2,s.warehouse-1);
const offlineCap=s=>[8,12,24,36,72][Math.min(4,Math.floor((s.warehouse-1)/4))]*3600000;
const locomotivePrice=id=>Math.round(650*Math.pow(1.115,id-1));
const locomotiveUnlock=id=>Math.min(30,1+Math.floor((id-1)/4));
const maxTrains=s=>Math.min(100,2+(s.depot-1)*6);
const maxActive=s=>Math.min(20,Math.max(1,s.platforms));
const equippedCount=t=>Array.isArray(t.wagons)?t.wagons.length:0;
const maxWagons=t=>Math.min(30,2+Math.floor(stat(t,'coupler')*1.1)+Math.floor(stat(t,'engine')/2));
const maxWeight=t=>140+t.model*7+stat(t,'engine')*65+stat(t,'coupler')*35;
const consistWeight=t=>(t.wagons||[]).reduce((a,w)=>a+(WAGONS.find(x=>x.id===w.id)?.weight||55),0);
const duration=(t,r,s)=>Math.max(60000,Math.round(r[1]*60000/(1+(stat(t,'gears')-1)*.025+(s.tracks-1)*.015+(s.workers.loader||0)*.02)));
const isSpeed=t=>family(t)==='speed';
function initialTrain(){return {uid:1,model:1,upgrades:{engine:1,gears:1,fuel:1,brakes:1,coupler:1,reliability:1,automation:1,cosmetics:1},wagons:[{id:'box',level:1}],route:0,status:'idle',eta:0,departure:0,auto:false,wear:0,completed:0}}
function state(){
 if(!farm.railway||typeof farm.railway!=='object')farm.railway={
  version:1,credits:150,stored:0,stationLevel:1,tracks:1,platforms:1,depot:1,warehouse:1,repair:1,electric:0,workers:{driver:1},
  trains:[initialTrain()],routes:[0],lastTick:now(),totalRevenue:0,totalTrips:0,nextUid:2
 };
 const s=farm.railway;
 s.trains??=[initialTrain()];s.workers??={driver:1};s.routes??=[0];s.lastTick??=now();s.credits=Number(s.credits)||0;s.stored=Number(s.stored)||0;
 return s;
}
function persist(){save()}
const running=s=>s.trains.filter(t=>t.status==='running').length;
function routeCompatible(t,r,s){
 if(s.stationLevel<r[3])return false;
 if(family(t)==='electric'&&s.electric<1)return false;
 return true;
}
function net(t,route,s){
 const wagonBonus=(t.wagons||[]).reduce((n,w)=>n*((WAGONS.find(x=>x.id===w.id)?.bonus||1)+(Math.max(1,w.level||1)-1)*.01),1);
 const laborBonus=1+Math.min(15,s.workers.logist||0)*.025+Math.min(5,s.workers.chief||0)*.035;
 const gross=route[2]*(1+(t.model-1)*.045)*(1+(stat(t,'engine')-1)*.028)*wagonBonus*laborBonus;
 const fuel=Math.max(1,gross*.14*(1-(stat(t,'fuel')-1)*.014));
 const wages=Math.max(1,gross*.07);
 const repair=Math.max(1,gross*.06*(1-(stat(t,'reliability')-1)*.013));
 return Math.max(1,Math.floor(gross-fuel-wages-repair));
}
function sync(){
 const s=state(),ts=now(),cap=offlineCap(s);
 if(!Number.isFinite(s.lastTick)||s.lastTick>ts)s.lastTick=ts;
 for(const t of s.trains){
  if(t.status!=='running'||!Number.isFinite(t.eta)||t.eta<=0||ts<t.eta)continue;
  const r=ROUTES[t.route]||ROUTES[0],cycle=duration(t,r,s);
  const automatic=t.auto&&Number(s.workers.dispatcher||0)>0;
  let trips=1;
  if(automatic)trips+=Math.max(0,Math.min(300,Math.floor(Math.min(ts-t.eta,cap)/cycle)));
  const free=Math.max(0,totalCapacity(s)-s.stored);
  const profit=Math.min(free,net(t,r,s)*trips);
  s.stored+=profit;s.totalRevenue+=profit;s.totalTrips+=trips;t.completed=(t.completed||0)+trips;
  t.wear=Math.min(100,(t.wear||0)+trips*Math.max(.2,1-(stat(t,'brakes')-1)*.025-(s.workers.mechanic||0)*.03));
  if(automatic&&s.stored<totalCapacity(s)&&t.wear<95){
   t.departure=ts;t.eta=ts+cycle;t.status='running';
  }else{t.status='idle';t.eta=0;t.departure=0}
 }
 s.lastTick=ts;
}
function act(fn){sync();let changed=fn(state());if(changed!==false){persist();render()}else render()}
function exchange(amount){act(s=>{if(!Number.isFinite(amount)||amount<=0||farm.coins<amount)return false;farm.coins-=amount;s.credits+=Math.floor(amount/1000);return true})}
function purchaseTrain(id){act(s=>{let price=locomotivePrice(id);if(s.trains.some(t=>t.model===id)||s.stationLevel<locomotiveUnlock(id)||s.trains.length>=maxTrains(s)||s.credits<price)return false;
 s.credits-=price;const t=initialTrain();t.uid=s.nextUid++;t.model=id;t.wagons=[];s.trains.push(t);selected=t.uid;activeTab='fleet';return true
})}
function hire(id){act(s=>{let w=WORKERS.find(w=>w.id===id),n=Number(s.workers[id]||0),cost=Math.round(w.cost*Math.pow(1.32,n));if(n>=20||s.credits<cost)return false;s.credits-=cost;s.workers[id]=n+1;return true})}
function upgradeStation(id){act(s=>{
 const caps={stationLevel:30,tracks:20,platforms:20,depot:20,warehouse:20,repair:20,electric:10},base={stationLevel:420,tracks:180,platforms:320,depot:310,warehouse:220,repair:190,electric:1500};
 let n=Number(s[id]||0),price=Math.round(base[id]*Math.pow(1.55,n)),max=caps[id];
 if(n>=max||s.credits<price)return false;
 if(id==='electric'&&s.stationLevel<12)return false;
 s.credits-=price;s[id]=n+1;return true
})}
function upgradeTrain(uid,id){act(s=>{const t=owned(s,uid);if(!t||t.status==='running')return false;const config=UPGRADE_KEYS.find(u=>u[0]===id);if(!config)return false;const n=stat(t,id),cost=Math.round((75+t.model*33)*Math.pow(1.42,n-1));if(n>=config[3]||s.credits<cost)return false;s.credits-=cost;t.upgrades[id]=n+1;return true})}
function buyWagon(uid,id){act(s=>{const t=owned(s,uid),w=WAGONS.find(w=>w.id===id);if(!t||t.status==='running'||!w||t.wagons.length>=maxWagons(t))return false;
 if(consistWeight(t)+w.weight>maxWeight(t)||s.credits<w.cost)return false;
 s.credits-=w.cost;t.wagons.push({id,level:1});return true
})}
function upgradeWagon(uid,index){act(s=>{const t=owned(s,uid),w=t?.wagons?.[index];if(!w||t.status==='running'||w.level>=20)return false;const price=Math.round((WAGONS.find(x=>x.id===w.id)?.cost||150)*Math.pow(1.38,w.level));if(s.credits<price)return false;s.credits-=price;w.level++;return true})}
function removeWagon(uid,index){act(s=>{const t=owned(s,uid);if(!t||t.status==='running'||!t.wagons[index])return false;const w=t.wagons.splice(index,1)[0];s.credits+=Math.floor((WAGONS.find(x=>x.id===w.id)?.cost||100)*.3);return true})}
function dispatch(uid){act(s=>{const t=owned(s,uid),r=t&&ROUTES[t.route];if(!t||!r||t.status==='running'||!routeCompatible(t,r,s)||running(s)>=maxActive(s)||t.wear>=95)return false;
 if((s.workers.driver||0)<running(s)+1||s.stored>=totalCapacity(s))return false;
 t.status='running';t.departure=now();t.eta=t.departure+duration(t,r,s);return true
})}
function repairTrain(uid){act(s=>{const t=owned(s,uid);if(!t||t.status==='running'||!t.wear)return false;let cost=Math.round((15+t.model*3)*t.wear/10/(1+s.repair*.1));if(s.credits<cost)return false;s.credits-=cost;t.wear=0;return true})}
function setRoute(uid,id){act(s=>{const t=owned(s,uid);if(!t||t.status==='running'||!routeCompatible(t,ROUTES[id],s))return false;t.route=id;return true})}
function buyRoute(id){act(s=>{const r=ROUTES[id];if(!r||s.routes.includes(id)||s.stationLevel<r[3])return false;const cost=Math.round(100*Math.pow(1.6,id));if(s.credits<cost)return false;s.credits-=cost;s.routes.push(id);return true})}
function changeAuto(uid){act(s=>{const t=owned(s,uid);if(!t||!s.workers.dispatcher)return false;t.auto=!t.auto;return true})}
function collect(){act(s=>{if(s.stored<1)return false;s.credits+=Math.floor(s.stored);s.stored=0;return true})}
function time(ms){if(ms<=0)return 'Готово';let secs=Math.ceil(ms/1000),days=Math.floor(secs/86400),hours=Math.floor((secs%86400)/3600),mins=Math.floor((secs%3600)/60);return (days?days+' д. ':'')+(hours?hours+' ч. ':'')+mins+' мин. '+String(secs%60).padStart(2,'0')+' сек.'}
function stationDrawing(s){
 const roofColor=['#947d5b','#9e8275','#8d9d9c','#657d8d'][Math.min(3,Math.floor((s.stationLevel-1)/8))];
 let rails='';
 for(let i=0;i<Math.min(5,1+Math.floor(s.platforms/4));i++)rails+='<g transform="translate(0 '+(i*46)+')"><path d="M25 242H975" stroke="#262c2b" stroke-width="16"/><path d="M25 261H975" stroke="#30373a" stroke-width="16"/>'+Array.from({length:34},(_,j)=>'<path d="M'+(j*31)+' 238v28" stroke="#a58663" stroke-width="8"/>').join('')+'</g>';
 return '<svg viewBox="0 0 1000 480" role="img" aria-label="Железнодорожная станция"><defs><linearGradient id="railSky" x2="0" y2="1"><stop stop-color="#779cae"/><stop offset="1" stop-color="#c5ced1"/></linearGradient></defs><rect width="1000" height="480" fill="url(#railSky)"/><path d="M0 260L1000 250V480H0Z" fill="#6b785e"/><g transform="translate(65 73)"><path d="M0 93L155 0 340 93 340 242H0Z" fill="'+roofColor+'" stroke="#38433f" stroke-width="9"/><path d="M0 93L155 0 340 93Z" fill="#424f55"/><rect x="33" y="126" width="72" height="73" fill="#b9c9b8"/><rect x="136" y="123" width="70" height="115" fill="#3c4847"/><rect x="233" y="126" width="70" height="73" fill="#b9c9b8"/><text x="169" y="115" text-anchor="middle" fill="#eef5e5" font-size="24">СТАНЦИЯ '+s.stationLevel+'</text></g><g>'+rails+'</g><g transform="translate(550 60)"><rect width="310" height="140" rx="8" fill="#6b7770" stroke="#343a36" stroke-width="8"/><path d="M-20 1L110 -55 336 1Z" fill="#35414b"/><rect x="30" y="34" width="60" height="42" fill="#aec6c6"/><rect x="115" y="34" width="60" height="42" fill="#aec6c6"/><rect x="200" y="34" width="60" height="42" fill="#aec6c6"/><text x="155" y="110" text-anchor="middle" fill="#f3e7c9" font-size="24">ДЕПО</text></g>'+ (s.electric?'<path d="M0 200H1000M90 90V310M600 90V310" stroke="#323e43" stroke-width="4"/>':'')+'</svg>'
}
function trainDrawing(t){
 const color=modelColor(t),type=family(t),up=stat(t,'cosmetics'),level=stat(t,'engine'),wheelCount=type==='steam'?5:type==='speed'?4:6;
 const width=400,design=t.model%9;let out='<svg viewBox="0 0 1040 265" role="img" aria-label="'+model(t).replace(/&/g,'&amp;')+'"><rect width="1040" height="265" fill="#233b40"/><path d="M0 228H1040M0 252H1040" stroke="#8f9b9b" stroke-width="6"/>';
 if(type==='steam'){
  out+='<path d="M60 179H'+(width-20)+'V205H60Z" fill="'+color+'" stroke="#b3aa7d" stroke-width="6"/><rect x="88" y="88" width="195" height="93" rx="30" fill="'+color+'"/><rect x="111" y="57" width="25" height="43" fill="#3c3b39"/><path d="M290 73H352V181H290Z" fill="'+color+'"/><rect x="295" y="88" width="46" height="43" fill="#b7cacc"/><path d="M355 178h55v32h-55Z" fill="#604c39"/><path d="M70 171L45 198h50Z" fill="#ab6e4a"/>';
 }else if(type==='speed'){
  out+='<path d="M35 186Q33 129 125 86L210 74H400V207H45Z" fill="'+color+'" stroke="#c6d3d2" stroke-width="5"/><path d="M84 139L150 96H205L178 139Z" fill="#aacbd2"/>';
 }else{
  out+='<path d="M36 193V95L85 67H'+(width-24)+'V209H36Z" fill="'+color+'" stroke="#9fafaa" stroke-width="6"/><path d="M52 104L96 78H140V128H52Z" fill="#b5d2d3"/>';
  for(let i=0;i<7;i++)out+='<path d="M'+(156+i*26)+' 103v58" stroke="#28393b" stroke-width="7"/>';
  if(type==='electric')out+='<path d="M178 68L195 15H286L309 68M197 21h94" fill="none" stroke="#a6bdc2" stroke-width="6"/>';
 }
 // Each prototype has its own styling cues: smoke deflectors, distinct roof
 // equipment, side windows, grille patterns and nose highlights.
 if(type==='steam'){
  if(design%2===0)out+='<path d="M75 110l-22 -34v91" fill="none" stroke="#cbc09b" stroke-width="8"/>';
  if(design%3===0)out+='<path d="M90 105h175" stroke="#e1ae6b" stroke-width="5"/>';
  if(design%4===0)out+='<rect x="163" y="52" width="21" height="41" rx="4" fill="#4a4941"/>';
  out+='<circle cx="'+(65+design*3)+'" cy="158" r="'+(12+design%3*3)+'" fill="#303c3d" stroke="#cdbd90" stroke-width="4"/>';
 }else{
  const roof=(design%2===0?44:65),vents=3+(t.model%7);
  out+='<path d="M122 '+roof+'H365" stroke="'+(design%2?'#e4d7b6':'#b9d1c9')+'" stroke-width="'+(design%3+3)+'"/>';
  for(let k=0;k<vents;k++)out+='<rect x="'+(146+k*27)+'" y="'+(142+design%3*5)+'" width="11" height="'+(15+design%3*7)+'" rx="2" fill="#263e41" opacity=".8"/>';
  if(type==='electric')out+='<path d="M'+(210+design*5)+' 65L'+(212+design*5)+' 27H'+(252+design*3)+'" stroke="#cbd1c0" fill="none" stroke-width="3"/>';
  if(type==='speed')out+='<path d="M42 180Q90 '+(122-design*3)+' 205 99H380" fill="none" stroke="#f1e4b7" stroke-width="5"/>';
  if(design%3===0)out+='<circle cx="378" cy="177" r="13" fill="#f3d9a1"/>';
 }
 for(let i=0;i<wheelCount;i++)out+='<circle cx="'+(65+i*58)+'" cy="210" r="'+(type==='steam'?22:17)+'" fill="#252929" stroke="#aa9c80" stroke-width="6"/>';
 if(up>=5||stat(t,'engine')>=6)out+='<path d="M55 170H395" stroke="#e1c66c" stroke-width="5"/>';
 if(up>=10||stat(t,'gears')>=8)out+='<rect x="337" y="84" width="31" height="20" rx="5" fill="#f5e1b0"/>';
 if(up>=15||stat(t,'reliability')>=10)out+='<path d="M55 188H390" stroke="#e4d6be" stroke-width="4"/>';
 if(up>=20)out+='<text x="177" y="164" fill="#f7eeb5" font-size="21" font-weight="bold">★ МАКС</text>';
 out+='<text x="34" y="38" fill="#f5f2e6" font-size="22" font-weight="bold">'+t.model+' · '+model(t).replace(/&/g,'&amp;')+'</text>';
 let x=440;for(const w of (t.wagons||[]).slice(0,6)){let c=WAGONS.find(k=>k.id===w.id);if(!c)continue;out+='<g transform="translate('+x+' 0)"><rect x="0" y="140" width="86" height="60" rx="5" fill="'+c.color+'" stroke="#d7ddc5" stroke-width="3"/><rect x="10" y="154" width="66" height="14" fill="#26353b" opacity=".22"/><circle cx="18" cy="211" r="13" fill="#272b2c"/><circle cx="69" cy="211" r="13" fill="#272b2c"/><text x="44" y="187" font-size="12" text-anchor="middle" fill="#f5e8ca">ур. '+w.level+'</text></g>';x+=99}
 if((t.wagons||[]).length>6)out+='<text x="990" y="135" fill="#fff">+'+((t.wagons||[]).length-6)+'</text>';
 out+='</svg>';return out;
}
function createSign(){
 const map=$('estateMap');if(!map)return;
 // Gate the entrance by Estate level, including when a developer preview changes level.
 if(level()<700){map.querySelector('#estateRailwaySign')?.remove();return}
 if(map.querySelector('#estateRailwaySign'))return;
 const ns='http://www.w3.org/2000/svg',sign=document.createElementNS(ns,'g');
 sign.id='estateRailwaySign';sign.setAttribute('transform','translate(1005 308) scale(.58)');sign.setAttribute('role','button');sign.setAttribute('tabindex','0');sign.setAttribute('aria-label','Перейти на железнодорожную станцию');
 sign.style.cursor='pointer';
 sign.innerHTML='<rect x="-9" y="-10" width="192" height="91" rx="11" fill="#273c30" opacity=".18"/><path d="M22 22V78M153 22V78" stroke="#594632" stroke-width="9"/><path d="M0 3H165L184 29L165 55H0Z" fill="#946b39" stroke="#e6c179" stroke-width="4"/><text x="86" y="22" fill="#fff6d8" font-size="17" font-weight="bold" text-anchor="middle">🚂 ЖЕЛЕЗНАЯ</text><text x="86" y="43" fill="#fff6d8" font-size="17" font-weight="bold" text-anchor="middle">ДОРОГА ➜</text>';
 sign.addEventListener('click',open);
 sign.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
 map.append(sign);
}
function css(){
 if($('railStyles'))return;
 const st=h('style',document.head);st.id='railStyles';st.textContent=" \n.railwayScreen{position:fixed;inset:0;z-index:210;background:#101b20;color:#e5e9d8;overflow:auto;padding:16px clamp(12px,4vw,36px);font:inherit}\n.railwayScreen[hidden]{display:none!important}.railwayScreen *{box-sizing:border-box}\n.railHeader{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:0 auto 15px;max-width:1280px}\n.railHeader h2{color:#f6dfa6;font-size:clamp(23px,3vw,34px);margin:0}.railHeader small{display:block;color:#a6bbc0;margin-top:3px}\n.railBtn{border:1px solid #728782;background:#304b51;border-radius:10px;padding:9px 13px;color:#eff8ed;font:inherit;cursor:pointer;text-align:center}\n.railBtn:hover:not(:disabled),.railBtn.active{background:#527d6b;border-color:#94b68e}.railBtn:disabled{opacity:.42;cursor:not-allowed}\n.railStats{max-width:1280px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 auto 14px}\n.railStat,.railPanel{background:#213237;border:1px solid #496264;border-radius:13px;padding:13px}\n.railStat small{display:block;color:#a7bbc2;font-size:12px}.railStat strong{font-size:clamp(14px,2vw,20px);color:#e8e4c8;display:block;margin-top:5px}\n.railTabs{max-width:1280px;margin:0 auto 14px;display:flex;flex-wrap:wrap;gap:7px}.railTabs .railBtn{flex:1;min-width:100px}\n.railBody{max-width:1280px;margin:0 auto;display:grid;gap:13px}\n.railPanel h3{margin:0 0 10px;color:#f5dc9c}.railPanel p{color:#b6c8c8;line-height:1.5}\n.railScene{overflow:hidden;border:1px solid #61797e;border-radius:16px;background:#40575e}.railScene svg{display:block;width:100%;height:auto;max-height:440px}\n.railVisual{border:1px solid #495d60;background:#20313b;border-radius:12px;overflow:hidden;margin:12px 0}.railVisual svg{width:100%;height:auto;display:block}\n.railGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin:12px 0}\n.railCard{background:#172a2e;border:1px solid #526b6e;border-radius:10px;padding:11px;display:flex;flex-direction:column;gap:7px}\n.railCard b{font-size:14px}.railCard small{color:#adc3c4;line-height:1.4}.railCard .railBtn{margin-top:auto}\n.railActions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0}\n.railSelect{max-width:100%;padding:10px;background:#15282e;border:1px solid #79918e;color:#fff4db;border-radius:8px}\n.railCatalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;max-height:450px;overflow:auto}\n.railCatalogItem{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid #3c6062;border-radius:9px;background:#192e35}\n.railCatalogItem small{color:#acbfbd}.railCatalogItem .railBtn{margin-top:auto}\n.railFoot{max-width:1280px;margin:18px auto;color:#849da0;font-size:12px}\n@media(max-width:600px){.railwayScreen{padding:10px}.railHeader{position:sticky;top:0;background:#101b20;z-index:3;padding:6px}.railStats{grid-template-columns:repeat(2,minmax(0,1fr))}.railTabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.railTabs .railBtn{min-width:0;font-size:12px;padding:8px 4px}.railGrid{grid-template-columns:repeat(2,minmax(0,1fr))}.railCard{padding:8px}.railCard .railBtn{font-size:12px;padding:7px 4px}}";
}
function open(){
 sync();css();createSign();
 const screenNode=screen||$('railwayScreen')||h('div',document.body,undefined,'railwayScreen');
 screen=screenNode;screen.id='railwayScreen';screen.hidden=false;
 render();window.scrollTo(0,0);
}
function close(){if(screen)screen.hidden=true;showWorld();window.scrollTo(0,0)}
function render(){
 if(!screen||screen.hidden)return;
 const s=state();screen.replaceChildren();
 const header=h('header',screen,undefined,'railHeader');
 const heading=h('div',header);h('h2',heading,'🚂 Железнодорожная империя');h('small',heading,'Отдельная idle-экономика · тестовая версия');
 b(header,'← К усадьбе',close);
 const stats=h('div',screen,undefined,'railStats');
 [['💳 Баланс',money(s.credits)],['📦 На складе',money(s.stored)+' / '+money(totalCapacity(s))],['🏠 Станция','ур. '+s.stationLevel+'/30'],['🚆 Поезда',s.trains.length+' / '+maxTrains(s)],['⏱️ Рейсы',running(s)+' / '+maxActive(s)]].forEach(([a,v])=>{let c=h('div',stats,undefined,'railStat');h('small',c,a);h('strong',c,v)});
 const nav=h('nav',screen,undefined,'railTabs');
 [['overview','Станция'],['fleet','Поезда'],['routes','Маршруты'],['workers','Рабочие'],['upgrades','Улучшения'],['exchange','Обмен']].forEach(([id,label])=>{let a=b(nav,label,()=>{activeTab=id;render()});if(activeTab===id)a.classList.add('active')});
 const body=h('main',screen,undefined,'railBody');
 if(activeTab==='overview')overview(body,s);
 if(activeTab==='fleet')fleet(body,s);
 if(activeTab==='routes')routesPage(body,s);
 if(activeTab==='workers')workersPage(body,s);
 if(activeTab==='upgrades')upgradesPage(body,s);
 if(activeTab==='exchange')exchangePage(body,s);
 h('p',screen,'Тестовое железнодорожное дополнение · Результаты рейсов и покупки сохраняются вместе с усадьбой.','railFoot');
}
function overview(root,s){
 const image=h('div',root,undefined,'railScene');image.innerHTML=stationDrawing(s);
 let q=section(root,'Поезд на станции');
 const t=owned(s,selected)||s.trains[0];selected=t.uid;
 const visual=h('div',q,undefined,'railVisual');visual.innerHTML=trainDrawing(t);
 h('h3',q,model(t));
 const status=p(q,'Локомотив №'+t.model+' · '+(t.status==='running'?'В пути, осталось '+time(t.eta-now()):'В депо')+' · износ '+Math.round(t.wear||0)+'%');status.classList.add('railTicker');status.dataset.train=t.uid;status.dataset.kind='overview';
 b(q,'Открыть и прокачать поезд',()=>{activeTab='fleet';render()});
 if(s.stored>0)b(q,'💳 Собрать доход '+money(s.stored),collect);
 const info=section(root,'Как зарабатывать');
 p(info,'Назначь машиниста, выбери поезд и маршрут, отправь его в рейс. После возвращения заработок поступит на станционный склад. Автоматические рейсы открываются с диспетчером.');
 p(info,'При закрытом сайте рейсы продолжаются по времени. Склад имеет ограничение, а локомотивы изнашиваются и нуждаются в ремонте.');
}
function fleet(root,s){
 const picker=section(root,'Парк локомотивов • 100 моделей');
 const select=h('select',picker,undefined,'railSelect');
 s.trains.forEach(t=>{let o=h('option',select,'№'+t.model+' · '+model(t));o.value=String(t.uid);o.selected=selected===t.uid});
 select.addEventListener('change',()=>{selected=Number(select.value);render()});
 const t=owned(s,selected)||s.trains[0];selected=t.uid;
 const v=h('div',picker,undefined,'railVisual');v.innerHTML=trainDrawing(t);
 p(picker,'Модель: '+model(t)+' · уровень модернизации '+Math.max(...Object.values(t.upgrades||{}))+'/20 · Вагонов '+equippedCount(t)+'/'+maxWagons(t)+' · Тяга '+Math.round(maxWeight(t))+' · Вес состава '+consistWeight(t));
 p(picker,'Состояние: '+Math.round(100-(t.wear||0))+'% · Рейсов: '+(t.completed||0));
 const control=h('div',picker,undefined,'railActions');
 const unlockedRoutes=s.routes.filter(i=>routeCompatible(t,ROUTES[i],s));
 const rr=h('select',control,undefined,'railSelect');
 unlockedRoutes.forEach(i=>{let o=h('option',rr,ROUTES[i][0]+' · '+time(ROUTES[i][1]*60000));o.value=String(i);o.selected=t.route===i});
 rr.addEventListener('change',()=>setRoute(t.uid,Number(rr.value)));
 const dispatchButton=b(control,t.status==='running'?'🛤 В пути: '+time(t.eta-now()):'🚦 Отправить в рейс',()=>dispatch(t.uid),t.status==='running'||running(s)>=maxActive(s)||s.workers.driver<=running(s)||t.wear>=95||s.stored>=totalCapacity(s));if(t.status==='running'){dispatchButton.classList.add('railTicker');dispatchButton.dataset.train=t.uid;dispatchButton.dataset.kind='dispatch'}
 b(control,'Автоотправка: '+(t.auto?'ВКЛ':'ВЫКЛ'),()=>changeAuto(t.uid),!s.workers.dispatcher);
 if(t.wear>0)b(control,'🔧 Ремонт ('+money(Math.round((15+t.model*3)*t.wear/10/(1+s.repair*.1)))+')',()=>repairTrain(t.uid),t.status==='running');
 const parts=section(root,'Прокачка узлов локомотива');
 const grid=h('div',parts,undefined,'railGrid');
 UPGRADE_KEYS.forEach(([id,name,desc,max])=>{let lv=stat(t,id),cost=Math.round((75+t.model*33)*Math.pow(1.42,lv-1)),card=h('div',grid,undefined,'railCard');h('b',card,name+' · '+lv+'/'+max);h('small',card,desc);b(card,lv>=max?'Максимум':'Улучшить · '+money(cost),()=>upgradeTrain(t.uid,id),lv>=max||cost>s.credits||t.status==='running')});
 const wagon=section(root,'Вагоны и сцепки');
 p(wagon,'Текущий состав: '+equippedCount(t)+' вагонов. Допустимый вес: '+maxWeight(t)+' ед. Максимум по сцепкам: '+maxWagons(t));
 const ownedWagons=h('div',wagon,undefined,'railGrid');
 (t.wagons||[]).forEach((w,index)=>{let spec=WAGONS.find(x=>x.id===w.id),card=h('div',ownedWagons,undefined,'railCard');h('b',card,(spec?.name||w.id)+' · ур. '+w.level+'/20');let price=Math.round((spec?.cost||150)*Math.pow(1.38,w.level));b(card,'Улучшить · '+money(price),()=>upgradeWagon(t.uid,index),price>s.credits||w.level>=20||t.status==='running');b(card,'Отцепить и продать (30%)',()=>removeWagon(t.uid,index),t.status==='running')});
 const market=h('div',wagon,undefined,'railGrid');
 WAGONS.forEach(w=>{const card=h('div',market,undefined,'railCard');h('b',card,w.name);h('small',card,'Вес '+w.weight+' · доход ×'+w.bonus);b(card,'Купить · '+money(w.cost),()=>buyWagon(t.uid,w.id),t.status==='running'||w.cost>s.credits||equippedCount(t)>=maxWagons(t)||consistWeight(t)+w.weight>maxWeight(t))});
 const catalog=section(root,'Каталог · все 100 локомотивов');
 p(catalog,'Разные эпохи и типы техники. У каждой модели собственное название, цветовая схема, класс, развитие и стоимость.');
 const list=h('div',catalog,undefined,'railCatalog');
 MODELS.forEach((name,index)=>{let id=index+1,has=s.trains.some(t=>t.model===id),price=locomotivePrice(id),required=locomotiveUnlock(id);let card=h('div',list,undefined,'railCatalogItem');h('b',card,id+'. '+name);h('small',card,'Открывается: станция ур. '+required+' · '+(id<=20?'паровоз':id<=50?'тепловоз':id<=80?'электровоз':'современный состав'));b(card,has?'✓ В депо':money(price),()=>purchaseTrain(id),has||required>s.stationLevel||s.trains.length>=maxTrains(s)||s.credits<price)});
}
function routesPage(root,s){
 const panel=section(root,'Открытие железнодорожных направлений');
 p(panel,'Сначала повысь уровень станции до нужного значения. Затем купи направление и назначь его поезду.');
 const grid=h('div',panel,undefined,'railGrid');
 ROUTES.forEach((r,i)=>{
  const card=h('div',grid,undefined,'railCard'),has=s.routes.includes(i),price=Math.round(100*Math.pow(1.6,i));
  h('b',card,(i+1)+'. '+r[0]);h('small',card,time(r[1]*60000)+' · базовая выручка '+money(r[2])+' · станция ур. '+r[3]);
  b(card,has?'✓ Маршрут открыт':'Открыть за '+money(price),()=>buyRoute(i),has||s.stationLevel<r[3]||s.credits<price);
 });
}
function workersPage(root,s){
 const panel=section(root,'Персонал станции');
 p(panel,'Рабочие улучшают экономику, скорость, автоматизацию и доступность рейсов. На стартовой станции один бесплатный машинист.');
 const grid=h('div',panel,undefined,'railGrid');
 WORKERS.forEach(w=>{let count=s.workers[w.id]||0,cost=Math.round(w.cost*Math.pow(1.32,count)),card=h('div',grid,undefined,'railCard');h('b',card,w.name+' · '+count+'/20');h('small',card,w.description);b(card,count>=20?'Максимум':'Нанять · '+money(cost),()=>hire(w.id),count>=20||cost>s.credits)});
}
function upgradesPage(root,s){
 const panel=section(root,'Развитие вокзала и инфраструктуры');
 p(panel,'Улучшения станции меняют её внешний вид, открывают новые поезда и направления. Рельсы, депо, платформы и склад развиваются независимо.');
 const settings=[
 ['stationLevel','Внешний вид станции','Большой вокзал и открытие новых маршрутов',30,420],
 ['tracks','Рельсы','Ускорение движения',20,180],
 ['platforms','Платформы','Больше одновременно отправленных поездов',20,320],
 ['depot','Локомотивное депо','Вместимость коллекции',20,310],
 ['warehouse','Склад','Вместимость ЖД-кредитов и время оффлайн-добычи',20,220],
 ['repair','Ремонтный цех','Дешевле ремонт',20,190],
 ['electric','Электрификация','Открывает электрические локомотивы с уровня станции 12',10,1500]
 ];
 const grid=h('div',panel,undefined,'railGrid');
 settings.forEach(([id,name,description,max,base])=>{let lv=s[id]||0,cost=Math.round(base*Math.pow(1.55,lv)),card=h('div',grid,undefined,'railCard');h('b',card,name+' · '+lv+'/'+max);h('small',card,description);b(card,lv>=max?'Максимум':'Улучшить · '+money(cost),()=>upgradeStation(id),lv>=max||s.credits<cost||(id==='electric'&&s.stationLevel<12))});
}
function exchangePage(root,s){
 const panel=section(root,'Обмен монет усадьбы на ЖД-кредиты');
 p(panel,'Курс: 1 000 обычных монет = 1 ЖД-кредит. Обмен доступен только в одну сторону и сразу сохраняется вместе с усадьбой.');
 p(panel,'На счету усадьбы: '+fmt(farm.coins)+' монет. Железнодорожная валюта: '+money(s.credits)+'.');
 const actions=h('div',panel,undefined,'railActions');
 [100000,500000,1000000,10000000].forEach(value=>b(actions,fmt(value)+' монет → '+fmt(value/1000)+' ЖК',()=>exchange(value),farm.coins<value));
}
function updateLive(){
 if(!screen||screen.hidden)return;
 const s=state(),old=s.trains.map(t=>t.status).join(':')+'|'+s.stored;
 sync();
 const changed=old!==s.trains.map(t=>t.status).join(':')+'|'+s.stored;
 if(changed){persist();render();return}
 screen.querySelectorAll('.railTicker').forEach(e=>{let t=owned(s,Number(e.dataset.train));if(!t)return;e.textContent=e.dataset.kind==='dispatch'?'🛤 В пути: '+time(t.eta-now()):'Локомотив №'+t.model+' · '+(t.status==='running'?'В пути, осталось '+time(t.eta-now()):'В депо')+' · износ '+Math.round(t.wear||0)+'%'})
}
css();createSign();
window.tankFarmRailway={open,close,render};
setInterval(()=>{createSign();updateLive()},1000);
})();