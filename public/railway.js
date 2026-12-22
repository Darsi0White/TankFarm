/* Tank Farm railway, experimental staging-only extension. */
(()=>{
'use strict';
if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
const RAILWAY_UNLOCK_LEVEL=800;
const demoMode=/^\/railway-preview(?:\.html)?\/?$/.test(location.pathname);
const railwayUnlocked=()=>demoMode||(typeof level==='function'&&level()>=RAILWAY_UNLOCK_LEVEL);
const MODELS=["Паровоз Ов","Паровоз Э","Паровоз Эу","Паровоз СО17","Паровоз Су","Паровоз Л","Паровоз ЛВ","Паровоз ФД","Паровоз ИС","Паровоз П36","GWR 5700 Pannier Tank","LNER J94","LMS Fowler 3F Jinty","DRG Class 64","DRG Class 86","DRG Class 01","DRG Class 03","LNER A4 Mallard","PRR K4s","Union Pacific Big Boy 4000","ТГК2","ТГМ1","ТГМ4","ТГМ6","ТЭМ1","ТЭМ2","ТЭМ7","ТЭМ18ДМ","ЧМЭ2","ЧМЭ3","ТЭ1","ТЭ2","ТЭ3","ТЭ7","ТЭ10","2ТЭ10Л","2ТЭ10В","2ТЭ10М","М62","2М62","ТЭП10","ТЭП60","2ТЭП60","ТЭП70","ТЭП70БС","ТЭП75","ТЭП80","Class 37","Class 47","EMD F7","ВЛ19","ВЛ22М","ВЛ8","ВЛ10","ВЛ10У","ВЛ11","ВЛ60К","ВЛ80К","ВЛ80Т","ВЛ80С","ЧС1","ЧС2","ЧС2Т","ЧС4","ЧС4Т","ЧС6","ЧС7","ЧС8","ЧС200","ЭП1М","2ТЭ116","2ТЭ116У","2ТЭ25КМ","3ТЭ25К2М","2ЭС4К «Дончак»","2ЭС5К «Ермак»","3ЭС5К «Ермак»","2ЭС6 «Синара»","2ЭС10 «Гранит»","2ЭС5 «Скиф»","Siemens Eurosprinter ES64F4","Siemens Vectron MS","Siemens Vectron AC","Siemens Vectron DC","Siemens Smartron","Siemens Vectron Dual Mode","Bombardier TRAXX F140 MS","Alstom Prima II","Stadler EuroDual","GE ES44AC","ЭП20 «Олимп»","ЭП2К","ЭР2","ЭД4М","ЭД9М","ЭП2Д","ЭГ2Тв «Иволга»","ЭС1 «Ласточка»","ЭВС1 «Сапсан»","Shinkansen N700"];
const ROUTES=[["Ближняя деревня",15,10,1],["Фермерский посёлок",30,25,1],["Лесной склад",45,45,2],["Малая станция",60,70,3],["Районный центр",120,160,4],["Промышленная зона",180,260,5],["Угольный карьер",240,400,6],["Речной порт",300,550,7],["Областной город",360,720,8],["Металлургический завод",480,1100,9],["Северный терминал",600,1500,10],["Столичный вокзал",720,2100,11],["Большой морской порт",960,3200,12],["Горный перевал",1200,4700,13],["Межрегиональный узел",1440,6500,14],["Пограничная станция",1800,9500,15],["Европейский грузовой терминал",2160,14000,16],["Контейнерный хаб",2880,22000,17],["Трансконтинентальный маршрут",3600,35000,18],["Международный экспресс",4320,55000,19],["Полярный экспресс",4320,80000,21],["Трансевразийский коридор",5760,125000,23],["Межконтинентальный маршрут",7200,200000,25],["Великий торговый путь",8640,320000,27],["Кругосветный экспресс",10080,500000,30]];
// The catalogue keeps V2 IDs for saved wagons. Modern equipment is gated by era.
const WAGONS=[
 ['box','Деревянный крытый','груз',32,1.04,120,1,'box'],
 ['open','Двухосный полувагон','груз',42,1.10,165,1,'open'],
 ['flat','Платформа','груз',45,1.13,220,2,'flat'],
 ['wood','Лесовоз','груз',48,1.19,310,3,'wood'],
 ['animal','Скотовоз','груз',46,1.21,390,3,'animal'],
 ['tank','Цистерна для топлива','груз',52,1.26,520,4,'tank'],
 ['coal','Угольный хоппер','груз',65,1.31,780,5,'coal'],
 ['mail','Почтовый вагон','универсал',40,1.20,750,5,'mail',true],
 ['pass','Пассажирский сидячий','пассажир',45,1.28,900,6,'pass',true],
 ['grain','Зерновоз с люками','груз',60,1.34,1350,7,'grain'],
 ['cement','Цементовоз','груз',65,1.40,2200,8,'cement'],
 ['platz','Плацкарт','пассажир',58,1.37,1800,8,'platz',true],
 ['cold','Вагон-рефрижератор','груз',65,1.47,2800,9,'cold'],
 ['coupe','Купейный вагон','пассажир',55,1.48,3400,10,'coupe',true],
 ['container','Контейнерная платформа','груз',72,1.53,4800,11,'container'],
 ['oil','Четырёхосная нефтяная цистерна','груз',70,1.59,7600,12,'oil'],
 ['restaurant','Вагон-ресторан','пассажир',55,1.57,8500,12,'restaurant',true],
 ['carcarrier','Автовоз','груз',65,1.65,12000,13,'carcarrier'],
 ['lux','Спальный СВ','пассажир',60,1.68,16000,14,'lux',true],
 ['gas','Цистерна для сжиженного газа','груз',80,1.72,22000,15,'gas'],
 ['covered','Современный крытый грузовой','груз',75,1.76,30000,16,'covered'],
 ['heavy','Тяжёлый многоосный транспортер','груз',100,1.80,42000,17,'heavy'],
 ['doubledeck','Двухэтажный пассажирский','пассажир',72,1.84,58000,18,'doubledeck',true],
 ['chemical','Химическая цистерна','груз',82,1.86,70000,19,'chemical'],
 ['intermodal','Двухконтейнерный интермодальный','груз',83,1.90,95000,20,'intermodal'],
 ['panorama','Панорамный салон','пассажир',65,1.94,125000,21,'panorama',true],
 ['service','Служебный вагон','универсал',55,1.95,150000,22,'service',true],
 ['express','Скоростной эконом-класс','пассажир',65,2.00,200000,23,'express',true],
 ['business','Скоростной бизнес-класс','пассажир',66,2.08,300000,24,'business',true],
 ['buffet','Скоростной вагон-бистро','пассажир',60,2.12,450000,25,'buffet',true],
 ['autoexpress','Терминальный автовоз','груз',90,2.16,650000,26,'autoexpress'],
 ['cryogenic','Криогенная цистерна','груз',98,2.20,900000,27,'cryogenic'],
 ['premium','Премиальный скоростной салон','пассажир',67,2.25,1200000,28,'premium',true],
 ['observation','Обзорный салон экспресса','пассажир',68,2.30,1800000,29,'observation',true],
 ['royal','Флагманский салон люкс','пассажир',70,2.40,2500000,30,'royal',true]
].map(([id,name,type,weight,bonus,cost,unlock,style,interior=false])=>({id,name,type,weight,bonus,cost,unlock,style,interior}));
const WAGON_STAGES=['Заводская комплектация','Усиленная конструкция','Модернизированный кузов','Профессиональная комплектация','Флагманская комплектация'];
const stageOf=(lv,max=20)=>Math.min(4,Math.floor((Math.max(1,lv)-1)*4/Math.max(1,max-1)));
const DRIVER_TYPES=[
 {id:'trainee',name:'Ученик',person:'Илья',cost:120,unlock:1,speed:.015,profit:.01,care:.01,uniform:'#83705a'},
 {id:'steam',name:'Паровозный мастер',person:'Степан',cost:550,unlock:2,speed:.045,profit:.035,care:.04,uniform:'#72563c'},
 {id:'cargo',name:'Грузовой специалист',person:'Алексей',cost:1800,unlock:5,speed:.04,profit:.10,care:.025,uniform:'#526b50'},
 {id:'express',name:'Мастер пассажирских рейсов',person:'Мария',cost:5500,unlock:8,speed:.09,profit:.07,care:.04,uniform:'#41647b'},
 {id:'diesel',name:'Инженер тепловозов',person:'Виктор',cost:15000,unlock:11,speed:.09,profit:.08,care:.12,uniform:'#5f6150'},
 {id:'electric',name:'Электровозный инструктор',person:'Анна',cost:45000,unlock:14,speed:.14,profit:.12,care:.08,uniform:'#455b78'},
 {id:'mountain',name:'Мастер горных линий',person:'Дмитрий',cost:120000,unlock:18,speed:.15,profit:.13,care:.18,uniform:'#766a58'},
 {id:'intercity',name:'Пилот интерсити',person:'София',cost:350000,unlock:21,speed:.22,profit:.18,care:.10,uniform:'#385977'},
 {id:'bullet',name:'Пилот высокоскоростного поезда',person:'Рин',cost:1100000,unlock:25,speed:.30,profit:.22,care:.17,uniform:'#4e657d'},
 {id:'legend',name:'Машинист международного класса',person:'Александр',cost:3500000,unlock:30,speed:.36,profit:.30,care:.24,uniform:'#6b5032'}
];
const DRIVER_CAP=20;
const driverSpec=d=>DRIVER_TYPES.find(x=>x.id===d?.type)||DRIVER_TYPES[0];
const driverLevel=d=>Math.max(1,Math.min(DRIVER_CAP,Number(d?.level)||1));
const trainDriver=(s,t)=>s.drivers?.find(d=>d.uid===t.driver);
const driverFamilies={trainee:['steam','diesel'],steam:['steam'],cargo:['steam','diesel','electric'],express:['steam','diesel','electric','speed'],diesel:['diesel'],electric:['electric'],mountain:['steam','diesel','electric'],intercity:['diesel','electric','speed'],bullet:['speed'],legend:['steam','diesel','electric','speed']};
const trained=(s,t,d=trainDriver(s,t))=>!!d&&driverFamilies[driverSpec(d).id]?.includes(family(t));
const driverFactor=(s,t,key)=>{let d=trainDriver(s,t);if(!d||!trained(s,t,d))return 0;let sp=driverSpec(d),cargo=t.wagons?.some(w=>WAGONS.find(z=>z.id===w.id)?.type==='груз'),pass=t.wagons?.some(w=>WAGONS.find(z=>z.id===w.id)?.type==='пассажир');let affinity=sp.id==='cargo'&&cargo||['express','intercity','bullet'].includes(sp.id)&&pass||sp.id==='mountain'&&[12,13,20].includes(t.route)||sp.id===family(t)?1.22:1;return sp[key]*(1+(driverLevel(d)-1)*.045)*affinity};
const driverCost=d=>Math.round(driverSpec(d).cost*.75*Math.pow(1.38,driverLevel(d)-1));
const talents=s=>s.legacy?.talents||{};
const prestigeBonus=s=>1+Math.log1p(Number(s.prestige)||0)*.22+(talents(s).income||0)*.045;
const prestigeSpeed=s=>1+Math.log1p(Number(s.prestige)||0)*.09+(talents(s).speed||0)*.025;
const stopLevel=(s,i)=>Math.max(1,Math.min(20,Number(s.stops?.[i])||1));
const stopPrice=(i,l)=>Math.round((120+ROUTES[i][2]*.7)*Math.pow(1.48,l-1));
const INFRA_CAPS={stationLevel:30,tracks:20,platforms:20,depot:20,warehouse:20,repair:20,electric:10};
const INFRA_NAMES={stationLevel:'Станция',tracks:'Рельсы',platforms:'Платформы',depot:'Депо',warehouse:'Склад',repair:'Ремонтный цех',electric:'Электрификация'};
const UPGRADE_VISUALS={
 engine:['Слабый двигатель','Усиленный блок','Новый силовой агрегат','Промышленная силовая установка','Флагманская силовая установка'],
 gears:['Простые колёсные пары','Усиленные тележки','Новая подвеска','Высокоскоростная ходовая','Премиальная ходовая'],
 fuel:['Малая ёмкость','Увеличенный бак','Новая система питания','Двойной запас топлива','Флагманский энергетический блок'],
 brakes:['Обычные колодки','Усиленные тормоза','Дисковая система','Вентилируемые диски','Комплекс рекуперации'],
 coupler:['Простая сцепка','Усиленные буферы','Автосцепка','Демпфирующая сцепка','Обтекаемый переход'],
 reliability:['Старый каркас','Усиленные борта','Защитные панели','Обслуживаемый модульный кузов','Премиальное антикоррозионное исполнение'],
 automation:['Ручное управление','Панель приборов','Связь и датчики','Автодиагностика','Полная автоматика'],
 cosmetics:['Заводской кузов','Свежая окраска','Новый кузов и остекление','Премиальный обвес','Парадное исполнение']
};
const WORKERS=[
 {id:'driver',name:'Машинист',description:'Каждому составу нужен машинист',cost:120},
 {id:'assistant',name:'Помощник машиниста',description:'Снижает расход топлива',cost:240},
 {id:'dispatcher',name:'Диспетчер',description:'Каждый диспетчер ведёт до двух автоматических поездов',cost:450},
 {id:'loader',name:'Грузчик',description:'Ускоряет загрузку и рейсы',cost:180},
 {id:'mechanic',name:'Механик',description:'Уменьшает износ и автоматически ремонтирует поезда с автоотправкой',cost:320},
 {id:'engineer',name:'Инженер путей',description:'Снижает расходы на рейсы',cost:600},
 {id:'logist',name:'Логист',description:'Увеличивает доходы',cost:820},
 {id:'cashier',name:'Кассир',description:'Усиливает пассажирские перевозки',cost:700},
 {id:'conductor',name:'Проводник',description:'Повышает выручку пассажирских рейсов',cost:850},
 {id:'porter',name:'Багажный рабочий',description:'Ускоряет подготовку грузов и обслуживание составов',cost:460},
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
let activeTab='overview',selected=1,screen=null,lastRender=0,wagonFilter='all',catalogFilter='available',chosenDriver=0,chosenStop=0,interiorView=null;
let rail3DInstance=null,rail3DImport=null,rail3DRequest=0;
function disposeRail3D(){rail3DRequest++;try{rail3DInstance?.dispose()}catch(e){console.warn('3D cleanup',e)}rail3DInstance=null}
function showRail3D(container,t,s,mode){
 const request=++rail3DRequest;
 container.parentElement?.querySelectorAll('[data-rail-mode]').forEach(e=>e.hidden=e.dataset.railMode!==mode);
 const loading=h('p',container,'Загружается 3D-сцена…','rail3DNotice');
 const fallback=()=>{container.innerHTML=mode==='station'?stationDrawing(s):mode==='train'?trainDrawing(t):'<p>Объёмный просмотр недоступен на этом устройстве.</p>';h('p',container,'3D недоступно — запасной вид.','rail3DNotice')};
 const load=rail3DImport??=(import('/railway-3d.js?v=20261222-rail-v10'));
 load.then(module=>{
  if(request!==rail3DRequest||!container.isConnected||!screen||screen.hidden)return;
  try{rail3DInstance=module.mount(container,t,{mode,state:s})}catch(err){console.warn('3D scene could not start',err);fallback()}
 }).catch(err=>{console.warn('3D module unavailable',err);if(loading.isConnected)fallback();rail3DImport=null});
}
function railVisual(root,t,s,mode='train'){
 const visual=h('div',root,undefined,'railVisual rail3DHost');
 const row=h('div',root,undefined,'railActions railCamera');
 if(mode==='train'){b(row,'Локомотив',()=>rail3DInstance?.focus('loco')).dataset.railMode='train';b(row,'Весь состав',()=>rail3DInstance?.focus('all')).dataset.railMode='train';const demo=b(row,'Демонстрация движения',()=>{let on=rail3DInstance?.demo();demo.textContent=on?'Остановить демонстрацию':'Демонстрация движения'});demo.dataset.railMode='train';b(row,'← По вагону',()=>rail3DInstance?.pan(-1.65)).dataset.railMode='interior';b(row,'По вагону →',()=>rail3DInstance?.pan(1.65)).dataset.railMode='interior'}const motion=b(row,'Анимации',()=>{const on=rail3DInstance?.play();motion.textContent=on?'Пауза анимаций':'Включить анимации'});
 b(row,'↶',()=>rail3DInstance?.rotate(-.35));b(row,'↷',()=>rail3DInstance?.rotate(.35));b(row,'−',()=>rail3DInstance?.zoom(-.2));b(row,'+',()=>rail3DInstance?.zoom(.2));b(row,'Сбросить вид',()=>rail3DInstance?.reset());
 showRail3D(visual,t,s,mode);
 return visual;
}
const $=id=>document.getElementById(id);
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU');
const shortNum=n=>{n=Number(n)||0;for(let [power,label]of [[15,'квадрлн'],[12,'трлн'],[9,'млрд'],[6,'млн']])if(n>=10**power)return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n/10**power)+' '+label;return fmt(n)};
const money=n=>shortNum(n)+' ЖК';
const rateText=n=>n<100?n.toFixed(2):shortNum(n);
const now=()=>Date.now();
const h=(tag,parent,value,cls)=>{let e=document.createElement(tag);if(parent)parent.append(e);if(value!==undefined&&value!==null)e.textContent=String(value);if(cls)e.className=cls;return e};
function b(parent,label,fn,disabled=false){const e=h('button',parent,label,'railBtn');e.type='button';e.disabled=!!disabled;e.addEventListener('click',fn);return e}
function affordable(parent,label,fn,cost,locked=false){const e=b(parent,label,fn,locked||state().credits<cost);e.dataset.railCost=String(cost);e.dataset.railLocked=locked?'1':'0';return e}
function p(parent,content){return h('p',parent,content)}
function section(parent,title){let x=h('section',parent,undefined,'railPanel');h('h3',x,title);return x}
const levels=t=>t.upgrades||{};
const stat=(t,key)=>Number(levels(t)[key]||1);
const model=t=>MODELS[Math.max(0,Math.min(99,t.model-1))];
const family=t=>t.model<=20?'steam':t.model<=50||(t.model>=71&&t.model<=74)||[86,90].includes(t.model)?'diesel':t.model>=93?'speed':'electric';
const modelColor=t=>'hsl('+((t.model*37+71)%360)+' 30% '+(35+(t.model%5)*4)+'%)';
const owned=(s,id)=>s.trains.find(t=>t.uid===id);
const MAX_CREDITS=Number.MAX_SAFE_INTEGER;
const totalCapacity=s=>Math.min(MAX_CREDITS,Math.round(2500*Math.pow(2.4,s.warehouse-1)*(1+(s.stationLevel-1)*.15)));
const bounded=n=>Math.min(MAX_CREDITS,Math.max(0,Number(n)||0));
const stationPrices={stationLevel:420,tracks:180,platforms:320,depot:310,warehouse:220,repair:190,electric:1500};
const stationPrice=(id,n)=>Math.round(stationPrices[id]*Math.pow(id==='stationLevel'?1.48:1.42,Math.max(0,n-(id==='electric'?0:1))));
const offlineCap=s=>[8,12,24,36,72][Math.min(4,Math.floor((s.warehouse-1)/4))]*3600000;
const locomotivePrice=id=>Math.round(650*Math.pow(1.115,id-1));
const locomotiveUnlock=id=>id===100?30:Math.min(29,1+Math.floor((id-1)/3.45));
const maxTrains=s=>Math.min(100,2+(s.depot-1)*6);
const maxActive=s=>Math.min(20,Math.max(1,s.platforms));
const equippedCount=t=>Array.isArray(t.wagons)?t.wagons.length:0;
const maxWagons=t=>Math.min(30,2+Math.floor(stat(t,'coupler')*1.2)+Math.floor(stat(t,'engine')/2));
const maxWeight=t=>115+t.model*7+stat(t,'engine')*65+stat(t,'coupler')*35;
const wagonAllowed=(t,w)=>!!w&&(family(t)!=='speed'||w.type==='пассажир'||w.id==='service'||w.id==='mail');
const consistWeight=t=>(t.wagons||[]).reduce((a,w)=>a+(WAGONS.find(x=>x.id===w.id)?.weight||55),0);
const duration=(t,r,s)=>Math.max(12000,Math.round(r[1]*1800*(1+.36*consistWeight(t)/Math.max(1,maxWeight(t)))/( (1+(stat(t,'gears')-1)*.025+(s.tracks-1)*.015+effective(s,'loader')*.018+effective(s,'porter')*.012+(t.model-1)*.012+driverFactor(s,t,'speed')+(stopLevel(s,ROUTES.indexOf(r))-1)*.025+(['electric','speed'].includes(family(t))?(s.electric||0)*.035:0))*prestigeSpeed(s))));
const isSpeed=t=>family(t)==='speed';
function initialTrain(){return {uid:1,model:1,upgrades:{engine:1,gears:1,fuel:1,brakes:1,coupler:1,reliability:1,automation:1,cosmetics:1},wagons:[{id:'box',level:1}],route:0,status:'idle',eta:0,departure:0,auto:false,wear:0,completed:0}}
function state(){
 if(!farm.railway||typeof farm.railway!=='object')farm.railway={
  version:3,credits:150,stored:0,stationLevel:1,tracks:1,platforms:1,depot:1,warehouse:1,repair:1,electric:0,workers:{driver:1},
  trains:[initialTrain()],routes:[0],lastTick:now(),totalRevenue:0,totalTrips:0,nextUid:2
 };
 const s=farm.railway;
 if(!Array.isArray(s.trains)||!s.trains.length)s.trains=[initialTrain()];s.workers??={driver:1};if(!Array.isArray(s.routes)||!s.routes.length)s.routes=[0];s.routes=s.routes.filter(i=>Number.isInteger(i)&&ROUTES[i]);if(!s.routes.length)s.routes=[0];s.lastTick??=now();s.credits=Number(s.credits)||0;s.stored=Number(s.stored)||0;
 for(const key of ['stationLevel','tracks','platforms','depot','warehouse','repair'])s[key]=Math.max(1,Number(s[key])||1);s.electric=Math.max(0,Number(s.electric)||0);s.totalRevenue=Number(s.totalRevenue)||0;s.totalTrips=Number(s.totalTrips)||0;s.nextUid=Math.max(Number(s.nextUid)||2,...s.trains.map(t=>(Number(t.uid)||0)+1));
 for(const t of s.trains){t.upgrades??={...initialTrain().upgrades};t.wagons??=[];t.route=ROUTES[t.route]?t.route:0;t.wear=Number(t.wear)||0;t.status??='idle'}
 // Preserve every old locomotive, wagon and railway credit. Convert existing generic drivers into individual drivers.
 s.prestige=Math.max(0,Math.floor(Number(s.prestige)||0));s.stops??={};s.wagonSeen??={};s.driverNext=Math.max(1,Number(s.driverNext)||1);
 if(!Array.isArray(s.drivers)){s.drivers=Array.from({length:Math.max(1,Math.min(20,Number(s.workers.driver)||1))},(_,i)=>({uid:i+1,type:'trainee',level:1,trips:0}));s.driverNext=s.drivers.length+1}
 s.driverNext=Math.max(s.driverNext,...s.drivers.map(d=>d.uid+1),1);s.workers.driver=s.drivers.length;
 let assigned=new Set();for(const t of s.trains){if(t.driver&&s.drivers.some(d=>d.uid===t.driver)&&!assigned.has(t.driver))assigned.add(t.driver);else t.driver=0;for(let w of t.wagons){w.level=Math.max(1,Math.min(20,Number(w.level)||1));w.service=Math.max(0,Math.min(5,Math.floor(Number(w.service)||0)));s.wagonSeen[w.id]=true}}
 for(const t of s.trains.filter(x=>!x.driver)){let d=s.drivers.find(d=>!assigned.has(d.uid)&&trained(s,t,d));if(d){t.driver=d.uid;assigned.add(d.uid)}}
 s.legacy??={points:Math.max(0,s.prestige*3),talents:{},museum:[],wagonMuseum:[],records:[]};s.legacy.talents??={};s.legacy.museum??=[];s.legacy.wagonMuseum??=[];s.legacy.records??=[];s.legacy.points=Math.max(0,Number(s.legacy.points)||0);s.cargo??={};s.deliveries??={};s.familyTrips??={};s.trains.forEach(t=>{t.priority??=2; if(!s.legacy.museum.includes(t.model))s.legacy.museum.push(t.model);for(let w of t.wagons)if(!s.legacy.wagonMuseum.includes(w.id))s.legacy.wagonMuseum.push(w.id)});if(s.version!==8){s.cargo.general=Math.max(24,Number(s.cargo.general)||0);s.creditMigration=s.version||3;s.version=8;for(let t of s.trains){if(t.status==='running'&&!t.manifest)t.manifest={items:[],reward:Math.max(1,Math.floor((ROUTES[t.route]?.[2]||10)*.65)),wear:.9,legacy:true};} }
 s.workerTraining??={};s.contracts??=[];s.contractHistory??=[];s.dispatchMode??='fixed';for(let t of s.trains){t.maintenanceUntil=Number(t.maintenanceUntil)||0;t.overhaul=Math.max(0,Math.min(5,Math.floor(t.overhaul||0)))}s.credits=bounded(s.credits);s.stored=bounded(s.stored);return s;
}
const industries=[
 {id:'yard',n:'Погрузочная бригада',cost:25,rate:.6,unlock:1,desc:'Погрузка и сортировка грузов'},
 {id:'freight',n:'Грузовой терминал',cost:220,rate:3.5,unlock:2,desc:'Хранение и отправка товаров'},
 {id:'mail',n:'Почтовый узел',cost:1800,rate:22,unlock:4,desc:'Письма, бандероли и посылки'},
 {id:'express',n:'Экспресс-логистика',cost:14500,rate:150,unlock:7,desc:'Контейнеры и срочные поставки'},
 {id:'network',n:'Транспортная сеть',cost:98000,rate:1100,unlock:12,desc:'Межрегиональные грузоперевозки'}
];
const INDUSTRY_CAP=200;
let buyAmount=1;
function idle(s){const a=s.incremental??={last:now(),buildings:{},loaded:0,profit:0,manager:false};a.buildings??={};a.loaded=Number(a.loaded)||0;a.profit=bounded(a.profit);a.last=Number(a.last)||now();for(const d of industries)a.buildings[d.id]=Math.max(0,Math.min(INDUSTRY_CAP,Math.floor(Number(a.buildings[d.id])||0)));return a}
const unitCost=(s,d,n=idle(s).buildings[d.id]||0)=>Math.ceil(d.cost*Math.pow(1.034,n));
// The enterprises manufacture supplies, not money. Contracts reserve and consume goods on dispatch.
const GOODS={
 general:['Товары','yard'],grain:['Зерно','yard'],timber:['Лес','yard'],livestock:['Животные','yard'],
 coal:['Уголь','freight'],cement:['Стройматериалы','freight'],fuel:['Топливо','freight'],cold:['Продукты','freight'],
 mail:['Почта','mail'],chemical:['Химические грузы','express'],container:['Контейнеры','express'],
 vehicle:['Автомобили','express'],heavy:['Тяжёлые грузы','network'],passenger:['Пассажиры','network']};
const goodsFor={box:['general','grain'],open:['coal','cement','timber'],flat:['timber','heavy','vehicle'],wood:['timber'],animal:['livestock'],tank:['fuel'],coal:['coal'],mail:['mail'],pass:['passenger'],grain:['grain'],cement:['cement'],platz:['passenger'],cold:['cold'],coupe:['passenger'],container:['container'],oil:['fuel'],restaurant:[],carcarrier:['vehicle'],lux:['passenger'],gas:['fuel','chemical'],covered:['general','grain','mail'],heavy:['heavy'],doubledeck:['passenger'],chemical:['chemical'],intermodal:['container'],panorama:['passenger'],service:[],express:['passenger'],business:['passenger'],buffet:[],autoexpress:['vehicle'],cryogenic:['chemical','cold'],premium:['passenger'],observation:['passenger'],royal:['passenger']};
const effective=(s,k)=>(Number(s.workers[k])||0)*(1+(Number(s.workerTraining?.[k])||0)*.10);
const staffTrainingCost=(s,k)=>Math.round((WORKERS.find(w=>w.id===k)?.cost||400)*2.5*Math.pow(1.7,s.workerTraining?.[k]||0));
function trainStaff(k){act(s=>{let lv=s.workerTraining[k]||0,cost=staffTrainingCost(s,k);if(k==='driver'||!s.workers[k]||lv>=10||s.stationLevel<3||s.credits<cost)return false;s.credits-=cost;s.workerTraining[k]=lv+1;return true})}
const railDay=at=>Math.floor(at/86400000);
function offers(s,at=now()){let day=railDay(at),result=[];for(let i of s.routes){let r=ROUTES[i],goods=routeGoods(r),k=goods[(day+i*17)%goods.length],qty=Math.round((12+i*4)*(1+((day+i)%3)*.25)),reward=Math.round(qty*r[2]/10*(.55+(.08*((day+i)%4))));let id=day+':'+i+':'+k;result.push({id,route:i,goods:k,qty,reward,expires:(day+1)*86400000})}return result}
function contractReady(s,c){return c.delivered>=c.qty&&!c.claimed}
function acceptContract(id){act(s=>{let c=offers(s).find(x=>x.id===id);if(!c||s.contracts.some(x=>x.id===id)||s.contractHistory.includes(id)||s.contracts.filter(x=>!x.claimed&&x.expires>now()&&x.delivered<x.qty).length>=Math.min(6,1+Math.floor(s.stationLevel/6)))return false;s.contracts.push({...c,accepted:now(),delivered:0,claimed:false});return true})}
function creditContract(s,t,m,at){for(let item of m.items||[]){let remaining=item.qty;for(let c of s.contracts){if(c.route!==t.route||c.goods!==item.id||c.claimed||c.accepted>t.departure||at>c.expires||remaining<=0)continue;let got=Math.min(remaining,Math.max(0,c.qty-c.delivered));c.delivered+=got;remaining-=got}}}
function claimContract(id){act(s=>{let c=s.contracts.find(x=>x.id===id);if(!c||!contractReady(s,c)||totalCapacity(s)-s.stored<c.reward)return false;deposit(s,c.reward);s.totalRevenue=bounded(s.totalRevenue+c.reward);idle(s).profit=bounded(idle(s).profit+c.reward);c.claimed=true;s.contractHistory.push(id);s.contractHistory=s.contractHistory.slice(-150);return true})}
function clearContracts(s,at){s.contracts=s.contracts.filter(c=>!c.claimed&& (c.expires>=at||c.delivered>=c.qty)||c.claimed&&c.expires+86400000>=at).slice(-180)}
const repairSlots=s=>Math.min(6,1+Math.floor((s.repair-1)/4));
const busyBays=(s,at=now())=>s.trains.filter(t=>t.maintenanceUntil>at).length;
const serviceTime=(t,s)=>Math.max(15000,Math.round((25+t.wear*1.35+t.model*.6)*1000/(1+(s.repair-1)*.075+effective(s,'mechanic')*.05)));
function beginService(s,t,at){if(t.status==='running'||t.maintenanceUntil>at||!t.wear||busyBays(s,at)>=repairSlots(s))return false;let cost=repairCost(t,s);if(s.credits<cost)return false;s.credits-=cost;t.maintenanceUntil=at+serviceTime(t,s);return true}
function finishService(s,at){for(let t of s.trains)if(t.maintenanceUntil>0&&t.maintenanceUntil<=at){t.wear=0;t.maintenanceUntil=0}}
const overhaulPrice=t=>Math.round((150+t.model*18)*Math.pow(2.4,t.overhaul||0));
function overhaul(uid){act(s=>{let t=owned(s,uid);if(!t||t.status==='running'||t.maintenanceUntil>now()||t.overhaul>=5||s.stationLevel<5||s.credits<overhaulPrice(t))return false;s.credits-=overhaulPrice(t);t.overhaul++;return true})}
function chooseDispatch(s,t,at=now()){if(s.dispatchMode!=='smart'||t.status==='running')return;let best=null;for(let i of s.routes){let r=ROUTES[i];if(!routeCompatible(t,r,s))continue;let m=trainManifest(t,r,s);if(!m)continue;let bonus=0;for(let c of s.contracts){if(c.route!==i||c.claimed||c.expires<at||c.delivered>=c.qty)continue;let units=m.items.filter(q=>q.id===c.goods).reduce((n,q)=>n+q.qty,0);bonus+=Math.min(units,c.qty-c.delivered)*c.reward/c.qty}let score=(m.reward+bonus)/duration(t,r,s);if(!best||score>best.score)best={i,score}}if(best)t.route=best.i}
function departAll(){act(s=>{let changed=false;for(let t of s.trains.slice().sort((a,b)=>a.priority-b.priority||a.uid-b.uid)){chooseDispatch(s,t);if(startTrip(s,t,now()))changed=true}return changed})}
const demand=[
 ['general','grain'],['general','grain','livestock'],['timber','general'],['general','mail','passenger'],['general','passenger','cold','mail'],['cement','fuel','general'],['coal','fuel'],['timber','container','cold','general'],['passenger','mail','cold'],['coal','heavy','cement'],['fuel','cold','mail','general'],['passenger','mail'],['container','vehicle','fuel','grain'],['passenger','general','timber'],['container','passenger','general','mail'],['vehicle','chemical','mail','passenger'],['container','heavy','fuel','cement'],['container','chemical','vehicle'],['heavy','container','fuel','general'],['passenger','mail'],['passenger','cold','fuel'],['container','heavy','chemical','general'],['container','vehicle','cold','passenger'],['grain','chemical','heavy','container'],['passenger','mail','container','general']];
const unitRate=(d,n)=>n*d.rate*.085*Math.pow(1.32,Math.floor(n/10));
const supplyCap=(s,k)=>Math.round(75*(1+Math.pow(s.warehouse,1.42))*(1+.12*(s.stationLevel-1))*(1+(talents(s).storage||0)*.12));
function multiplier(s){return (1+(s.stationLevel-1)*.035)*(1+effective(s,'loader')*.045+effective(s,'porter')*.025)*(1+(talents(s).supply||0)*.055)}
function supplyRate(s,k){const d=industries.find(d=>d.id===GOODS[k][1]),n=idle(s).buildings[d.id]||0;let base=k==='general'?.24:['grain','timber','livestock'].includes(k)?.12:k==='passenger'&&s.stationLevel>=6?.20:k==='mail'&&s.stationLevel>=5?.16:0;return (base+unitRate(d,n)/Math.max(1,Object.values(GOODS).filter(g=>g[1]===d.id).length))*multiplier(s)}
function industryRate(s,d){return Object.keys(GOODS).filter(k=>GOODS[k][1]===d.id).reduce((a,k)=>a+supplyRate(s,k),0)}
function rawCps(s){return s.trains.filter(t=>t.status==='running').reduce((n,t)=>n+(t.manifest?.reward||0)/Math.max(12,(t.eta-t.departure)/1000),0)}
function cps(s){return bounded(rawCps(s))}
let selectedCargo='general';
function generate(s,seconds){if(seconds<=0)return;for(let k of Object.keys(GOODS))s.cargo[k]=Math.min(supplyCap(s,k),Math.max(0,Number(s.cargo[k])||0)+supplyRate(s,k)*seconds)}
function routeGoods(r){return demand[ROUTES.indexOf(r)]||demand[0]}
function wagonCapacity(w){const spec=WAGONS.find(x=>x.id===w.id);return Math.round(7+spec.weight*.19+(w.level-1)*.38+(w.service||0)*1.5)}
function operatorSlots(s){return Math.min(maxActive(s),Math.floor(2*effective(s,'dispatcher'))+(talents(s).dispatcher||0))}
function autoRunning(s){return s.trains.filter(t=>t.status==='running'&&t.auto).length}
function epochUnlock(s,id){if(id<=20)return true;let f=family({model:id});if(f==='diesel')return s.totalTrips>=12||s.trains.some(t=>family(t)==='diesel');if(f==='electric')return s.electric>=1&&(s.familyTrips.diesel>=18||s.trains.some(t=>family(t)==='electric'));return s.electric>=5&&s.tracks>=10&&(s.familyTrips.electric>=20||s.trains.some(t=>family(t)==='speed'))}
function epochText(id){return family({model:id})==='diesel'?'12 завершённых рейсов':family({model:id})==='electric'?'18 рейсов тепловозов и электрификация 1':'20 рейсов электровозов, рельсы 10, электрификация 5'}
function cashDestination(s){return idle(s).manager&&s.credits<MAX_CREDITS&&s.stored<totalCapacity(s)}
function canStore(s){return s.stored<totalCapacity(s)}
function deposit(s,amount){let earned=Math.max(0,Math.min(totalCapacity(s)-s.stored,amount));s.stored=bounded(s.stored+earned);return earned}
function settleManager(s,seconds){if(!idle(s).manager)return;let amount=Math.min(s.stored,Math.max(0,MAX_CREDITS-s.credits),seconds*(25+Math.pow(s.warehouse,2.4)*12)*(1+(talents(s).storage||0)*.15));s.credits=bounded(s.credits+amount);s.stored-=amount}
function trainManifest(t,r,s,consume=false){
 const accepted=routeGoods(r),remaining={},stock={...s.cargo},items=[];for(let k of accepted)remaining[k]=Math.round(18+(ROUTES.indexOf(r)||0)*7+stopLevel(s,ROUTES.indexOf(r))*5);
 let base=0,pass=0,service=0,restaurant=0;
 for(let w of t.wagons){const spec=WAGONS.find(x=>x.id===w.id);if(!spec)continue;if(['restaurant','buffet'].includes(w.id)){restaurant+=1+w.level*.07+(w.service||0)*.4;continue}if(w.id==='service'){service+=1+w.level*.06+(w.service||0)*.4;continue}
  let choices=(goodsFor[w.id]||[]).filter(k=>accepted.includes(k)).sort((a,b)=>Math.min(stock[b]||0,remaining[b]||0)-Math.min(stock[a]||0,remaining[a]||0));if(!choices.length)continue;
  const k=choices[0],qty=Math.floor(Math.min(wagonCapacity(w),Math.max(0,stock[k]||0),remaining[k]||0));if(qty<1)continue;stock[k]-=qty;remaining[k]-=qty;items.push({id:k,qty,wagon:w.id});base+=qty*(.72+(spec.bonus-1)*.7+(w.level-1)*.018+(w.service||0)*.065);if(k==='passenger')pass+=qty;
 }
 if(!items.length)return null;
 const comfort=pass?1+Math.min(.5,restaurant*.06)*(Math.min(1,pass/25)):1;
 const labor=1+effective(s,'logist')*.012+effective(s,'chief')*.018+(pass?effective(s,'cashier')*.025+effective(s,'conductor')*.02:0);
 const routeBase=r[2]/10;const gross=routeBase*base*comfort*labor*(1+(t.model-1)*.012)*(1+(stat(t,'engine')-1)*.015)*(1+(stat(t,'automation')-1)*.025+effective(s,'guard')*.006)*(1+driverFactor(s,t,'profit'))*(1+(stopLevel(s,ROUTES.indexOf(r))-1)*.055)*prestigeBonus(s);
 const weight=consistWeight(t)/Math.max(1,maxWeight(t)),electric=['electric','speed'].includes(family(t))?(s.electric||0)*.017:0;
 const risk=1+(ROUTES.indexOf(r)||0)*.006+([12,13,20].includes(ROUTES.indexOf(r))?.12:0);const fuel=gross*(.12+weight*.12)*risk*Math.max(.35,1-(stat(t,'fuel')-1)*.014-electric)/(1+effective(s,'assistant')*.035+effective(s,'engineer')*.025);
 const wages=gross*.08;const wear=Math.max(.15,(.75+weight*.65)*(1+(ROUTES.indexOf(r)||0)*.018)-(stat(t,'brakes')-1)*.018-(stat(t,'reliability')-1)*.012-effective(s,'mechanic')*.025-driverFactor(s,t,'care')*.45-Math.min(.25,service*.05)-(talents(s).repair||0)*.015-(t.overhaul||0)*.075);
 if(consume)for(let k of Object.keys(stock))s.cargo[k]=Math.max(0,stock[k]||0);
 return {items,reward:Math.max(1,Math.min(MAX_CREDITS,Math.floor(gross-fuel-wages))),gross, fuel:Math.ceil(fuel),wages:Math.ceil(wages),wear,pass,service,restaurant};
}
function readyTrain(s,t,automatic=false){let r=ROUTES[t.route];return t.status!=='running'&&!(t.maintenanceUntil>0)&&!(t.pending>0)&&!!r&&routeCompatible(t,r,s)&&trained(s,t)&&t.wagons.length>0&&t.wear<95&&running(s)<maxActive(s)&&(!automatic||autoRunning(s)<operatorSlots(s))&&canStore(s)&&!!trainManifest(t,r,s)}
function startTrip(s,t,ts,automatic=false){if(!readyTrain(s,t,automatic))return false;let r=ROUTES[t.route],m=trainManifest(t,r,s,true);t.manifest=m;t.status='running';t.departure=ts;t.eta=ts+duration(t,r,s);return true}
function manualCargo(s){return Math.max(1,Math.floor(4+(s.stationLevel-1)*.35+(idle(s).buildings.yard||0)*.08+effective(s,'loader')*.25))}
function buyQuote(s,d,count=buyAmount){let n=idle(s).buildings[d.id],cost=0,k=0;while(n+k<INDUSTRY_CAP&&k<(count==='max'?INDUSTRY_CAP:count)){let price=unitCost(s,d,n+k);if(count==='max'&&cost+price>s.credits)break;cost+=price;k++}return {cost,count:k}}
function clickValue(s){return manualCargo(s)}
function loadFreight(){sync();const s=state(),a=idle(s),d=GOODS[selectedCargo];if(!d)return;let ts=now();if(ts-(a.lastManual||0)<350)return;a.lastManual=ts;if(supplyRate(s,selectedCargo)<=0)return;const qty=Math.min(supplyCap(s,selectedCargo)-(s.cargo[selectedCargo]||0),manualCargo(s));if(qty>0){s.cargo[selectedCargo]=(s.cargo[selectedCargo]||0)+qty;a.loaded+=qty}if(ts-lastPersist>=1000){lastPersist=ts;persist()}updateLive()}
function purchaseUnit(id){act(s=>{const d=industries.find(d=>d.id===id);if(!d||s.stationLevel<d.unlock)return false;const a=idle(s),q=buyQuote(s,d);if(!q.count||s.credits<q.cost)return false;s.credits-=q.cost;a.buildings[id]+=q.count;return true})}
function purchaseManager(){act(s=>{const a=idle(s);if(a.manager||s.stationLevel<3||s.credits<5000)return false;s.credits-=5000;a.manager=true;return true})}
function persist(){save()}
const running=s=>s.trains.filter(t=>t.status==='running').length;
function routeCompatible(t,r,s){
 if(!r||s.stationLevel<r[3]||!s.routes.includes(ROUTES.indexOf(r)))return false;
 if(family(t)==='electric'&&s.electric<1)return false;
 if(family(t)==='speed'&&(s.electric<5||s.tracks<10))return false;
 const idx=ROUTES.indexOf(r);return !(family(t)==='steam'&&idx>=20||family(t)==='speed'&&!routeGoods(r).includes('passenger'));
}
function net(t,route,s){return t.status==='running'?(t.manifest?.reward||0):trainManifest(t,route,s)?.reward||0}
function sync(){
 const s=state(),ts=now(),cap=offlineCap(s)*(1+Math.min(.5,(talents(s).storage||0)*.025)),a=idle(s);
 let cursor=Math.max(Math.min(ts,Number(a.last)||ts),ts-cap),loops=0;
 function progressTo(next){let seconds=Math.max(0,(next-cursor)/1000);generate(s,seconds);settleManager(s,seconds);finishService(s,next);cursor=next}
 const order=()=>s.trains.slice().sort((x,y)=>(x.priority||2)-(y.priority||2)||x.uid-y.uid);
 function autoStart(at){finishService(s,at);for(const t of order()){if(t.pending>0){let got=deposit(s,t.pending);t.pending-=got;s.totalRevenue=bounded(s.totalRevenue+got);a.profit=bounded(a.profit+got)}if(t.status==='running'||!t.auto||!s.workers.dispatcher)continue;if(autoRunning(s)>=operatorSlots(s)||running(s)>=maxActive(s))break;if(t.maintenanceUntil>at||!trained(s,t))continue;chooseDispatch(s,t,at);if(!routeCompatible(t,ROUTES[t.route],s))continue;if(t.wear>=80&&s.workers.mechanic){if(beginService(s,t,at))continue}startTrip(s,t,at,true)}}
 while(loops++<24000){
  let due=s.trains.filter(t=>t.status==='running'&&Number.isFinite(t.eta)&&t.eta<=ts).sort((a,b)=>a.eta-b.eta)[0];
  if(!due){if(cursor<ts){autoStart(cursor);due=s.trains.filter(t=>t.status==='running'&&Number.isFinite(t.eta)&&t.eta<=ts).sort((a,b)=>a.eta-b.eta)[0]}if(!due){const waiting=s.trains.some(t=>t.auto&&t.status!=='running'&&trained(s,t)&&routeCompatible(t,ROUTES[t.route],s)&&t.wagons.length>0&&s.workers.dispatcher);if(waiting&&cursor+60000<ts){progressTo(cursor+60000);autoStart(cursor);continue}progressTo(ts);autoStart(ts);break}}
  progressTo(Math.max(cursor,due.eta));
  const m=due.manifest||{reward:1,items:[],wear:1},profit=deposit(s,m.reward||0);due.pending=Math.max(0,(m.reward||0)-profit);s.totalRevenue=bounded(s.totalRevenue+profit);a.profit=bounded(a.profit+profit);s.totalTrips++;due.completed=(due.completed||0)+1;let driver=trainDriver(s,due);if(driver)driver.trips=(driver.trips||0)+1;let f=family(due);s.familyTrips[f]=(s.familyTrips[f]||0)+1;
  creditContract(s,due,m,due.eta);for(let item of m.items||[])s.deliveries[item.id]=(s.deliveries[item.id]||0)+item.qty;
  due.wear=Math.min(100,(due.wear||0)+(m.wear||1));due.status='idle';due.eta=0;due.departure=0;due.manifest=null;autoStart(cursor);
 }
 if(cursor<ts)progressTo(ts);finishService(s,ts);clearContracts(s,ts);a.last=ts;s.lastTick=ts;
}
const repairCost=(t,s)=>Math.max(1,Math.round((15+t.model*3)*t.wear/10/(1+s.repair*.1+(talents(s).repair||0)*.06)));
function act(fn){sync();let changed=fn(state());if(changed!==false){persist();render()}else render()}
function exchange(amount){act(s=>{if(!Number.isFinite(amount)||amount<=0||farm.coins<amount)return false;farm.coins-=amount;s.credits+=Math.floor(amount/1000);return true})}
function purchaseTrain(id){act(s=>{let price=locomotivePrice(id);if(s.trains.some(t=>t.model===id)||s.stationLevel<locomotiveUnlock(id)||!epochUnlock(s,id)||s.trains.length>=maxTrains(s)||s.credits<price)return false;
 s.credits-=price;const t=initialTrain();t.uid=s.nextUid++;t.model=id;t.wagons=family(t)==='speed'?[{id:id>=99?'express':'pass',level:1}]:[{id:'box',level:1}];s.trains.push(t);selected=t.uid;activeTab='fleet';return true
})}
function hire(id){if(id==='driver')return hireDriver('trainee');act(s=>{let w=WORKERS.find(w=>w.id===id),n=Number(s.workers[id]||0),cost=Math.round(w.cost*Math.pow(1.32,n));if(!w||n>=20||s.credits<cost)return false;s.credits-=cost;s.workers[id]=n+1;return true})}
function upgradeStation(id){act(s=>{
 const caps={stationLevel:30,tracks:20,platforms:20,depot:20,warehouse:20,repair:20,electric:10},base={stationLevel:420,tracks:180,platforms:320,depot:310,warehouse:220,repair:190,electric:1500};
 let n=Number(s[id]||0),price=stationPrice(id,n),max=caps[id];
 if(n>=max||s.credits<price)return false;
 if(id==='electric'&&s.stationLevel<12)return false;
 s.credits-=price;s[id]=n+1;return true
})}
function upgradeTrain(uid,id){act(s=>{const t=owned(s,uid);if(!t||t.status==='running')return false;const config=UPGRADE_KEYS.find(u=>u[0]===id);if(!config)return false;const n=stat(t,id),cost=Math.round((75+t.model*33)*Math.pow(1.42,n-1));if(n>=config[3]||s.credits<cost)return false;s.credits-=cost;t.upgrades[id]=n+1;return true})}
function buyWagon(uid,id){act(s=>{const t=owned(s,uid),w=WAGONS.find(w=>w.id===id);if(!t||t.status==='running'||!w||s.stationLevel<w.unlock||!wagonAllowed(t,w)||t.wagons.length>=maxWagons(t))return false;
 if(consistWeight(t)+w.weight>maxWeight(t)||s.credits<w.cost)return false;
 s.credits-=w.cost;t.wagons.push({id,level:1});s.wagonSeen[id]=true;return true
})}
function upgradeWagon(uid,index){act(s=>{const t=owned(s,uid),w=t?.wagons?.[index];if(!w||t.status==='running'||w.level>=20)return false;const price=Math.round((WAGONS.find(x=>x.id===w.id)?.cost||150)*Math.pow(1.23,w.level));if(s.credits<price)return false;s.credits-=price;w.level++;return true})}
function removeWagon(uid,index){act(s=>{const t=owned(s,uid);if(!t||t.status==='running'||!t.wagons[index])return false;const w=t.wagons.splice(index,1)[0];s.credits+=Math.floor((WAGONS.find(x=>x.id===w.id)?.cost||100)*.3);return true})}
function dispatch(uid){act(s=>{const t=owned(s,uid);return !!t&&startTrip(s,t,now())})}
function repairTrain(uid){act(s=>{const t=owned(s,uid);return !!t&&beginService(s,t,now())})}
function setRoute(uid,id){act(s=>{const t=owned(s,uid);if(!s.routes.includes(id)||!t||t.status==='running'||!routeCompatible(t,ROUTES[id],s))return false;t.route=id;return true})}
function buyRoute(id){act(s=>{const r=ROUTES[id];if(!r||s.routes.includes(id)||s.stationLevel<r[3])return false;const cost=Math.round(100*Math.pow(1.6,id));if(s.credits<cost)return false;s.credits-=cost;s.routes.push(id);return true})}
function changeAuto(uid){act(s=>{const t=owned(s,uid);if(!t||!s.workers.dispatcher)return false;t.auto=!t.auto;return true})}
function collect(){act(s=>{if(s.stored<1)return false;let n=Math.min(Math.floor(s.stored),MAX_CREDITS-s.credits);s.credits+=n;s.stored-=n;return true})}
function hireDriver(id){act(s=>{const d=DRIVER_TYPES.find(x=>x.id===id);if(!d||s.stationLevel<d.unlock||s.drivers.length>=100)return false;const cost=Math.round(d.cost*Math.pow(1.19,s.drivers.filter(x=>x.type===id).length));if(s.credits<cost)return false;s.credits-=cost;s.drivers.push({uid:s.driverNext++,type:id,level:1,trips:0});s.workers.driver=s.drivers.length;return true})}
function upgradeDriver(uid){act(s=>{const d=s.drivers.find(x=>x.uid===uid);if(!d||driverLevel(d)>=DRIVER_CAP||(d.trips||0)<(driverLevel(d)-1)*3||s.credits<driverCost(d))return false;s.credits-=driverCost(d);d.level++;return true})}
function assignDriver(uid,did){act(s=>{const t=owned(s,uid),d=s.drivers.find(x=>x.uid===did),other=s.trains.find(x=>x.driver===did&&x.uid!==uid);if(!t||!d||!trained(s,t,d)||t.status==='running'||other?.status==='running')return false;if(other)other.driver=0;t.driver=did;return true})}
function upgradeStop(i,count=1){act(s=>{if(!s.routes.includes(i))return false;let n=0;while(n<count&&stopLevel(s,i)<20){let lv=stopLevel(s,i),cost=stopPrice(i,lv);if(s.credits<cost)break;s.credits-=cost;s.stops[i]=lv+1;n++}return n>0})}
function upgradeAllStops(){act(s=>{let changed=false;for(let i of s.routes){while(stopLevel(s,i)<20){let lv=stopLevel(s,i),price=stopPrice(i,lv);if(s.credits<price)break;s.credits-=price;s.stops[i]=lv+1;changed=true}}return changed})}
function upgradeAllTrain(uid){act(s=>{const t=owned(s,uid);if(!t||t.status==='running')return false;let changed=false;for(let [id,,,max]of UPGRADE_KEYS){while(stat(t,id)<max){let cost=Math.round((75+t.model*33)*Math.pow(1.42,stat(t,id)-1));if(s.credits<cost)break;s.credits-=cost;t.upgrades[id]=stat(t,id)+1;changed=true}}return changed})}
function upgradeAllWagons(uid){act(s=>{let t=owned(s,uid);if(!t||t.status==='running')return false;let changed=false;for(let w of t.wagons){let spec=WAGONS.find(x=>x.id===w.id);while(w.level<20){let cost=Math.round((spec?.cost||150)*Math.pow(1.23,w.level));if(s.credits<cost)break;s.credits-=cost;w.level++;changed=true}}return changed})}
function prestigeChecks(s){
 const flagship=s.trains.find(t=>t.model===100),a=idle(s),cars=s.trains.flatMap(t=>t.wagons),advancedCargo=cars.some(w=>w.level>=20&&(WAGONS.find(x=>x.id===w.id)?.unlock||0)>=26&&WAGONS.find(x=>x.id===w.id)?.type==='груз'),advancedPass=cars.some(w=>w.level>=20&&(WAGONS.find(x=>x.id===w.id)?.unlock||0)>=28&&WAGONS.find(x=>x.id===w.id)?.type==='пассажир');
 return [
  ['Вся инфраструктура на максимуме',Object.entries(INFRA_CAPS).filter(([id,max])=>(s[id]||0)>=max).length,7],
  ['Все грузовые предприятия на уровне 200',industries.filter(d=>a.buildings[d.id]>=200).length,industries.length],
  ['Все направления открыты и станции маршрутов уровня 20',s.routes.filter(i=>stopLevel(s,i)>=20).length,ROUTES.length],
  ['Флагманский поезд: все модули максимальны',flagship?UPGRADE_KEYS.filter(([id,,,max])=>stat(flagship,id)>=max).length:0,UPGRADE_KEYS.length],
  ['Вагоны: современный грузовой и пассажирский ур. 20',Number(advancedCargo)+Number(advancedPass),2],
  ['Машинист международного класса ур. 20',Number(s.drivers.some(d=>d.type==='legend'&&driverLevel(d)>=20)),1],
  ['Автоматический сбор и диспетчер',Number(!!a.manager)+Number(!!s.workers.dispatcher),2],['Категории действительно перевезённых грузов',Object.keys(GOODS).filter(k=>(s.deliveries[k]||0)>0).length,14],['Завершённые рейсы текущего цикла',s.totalTrips,Math.min(3000,100+25*(s.prestige||0))]
 ];
}
function doPrestige(){sync();const s=state();if(prestigeChecks(s).some(([,v,m])=>v<m))return false;
 const rank=s.prestige+1;if(!window.confirm('Начать престиж '+rank+'? Парк, кредиты и развитие Ж/Д сбросятся; музей, таланты и усадьба останутся.'))return false;
 const legacy=s.legacy;legacy.points+=3;legacy.stationStyles??=[];if([1,3,5,10,20,50].includes(rank))legacy.stationStyles.push(rank);legacy.records.push({rank,trips:s.totalTrips,revenue:s.totalRevenue,at:now()});if(legacy.records.length>100)legacy.records.shift();farm.railway=null;const fresh=state();fresh.legacy=legacy;fresh.prestige=rank;fresh.credits=bounded(150+Math.floor(Math.sqrt(rank)*250));fresh.lifetimeTrips=(s.lifetimeTrips||0)+s.totalTrips;fresh.bestRevenue=Math.max(s.bestRevenue||0,s.totalRevenue||0);selected=1;activeTab='overview';persist();render();return true
}
function time(ms){if(ms<=0)return 'Готово';let secs=Math.ceil(ms/1000),days=Math.floor(secs/86400),hours=Math.floor((secs%86400)/3600),mins=Math.floor((secs%3600)/60);return (days?days+' д. ':'')+(hours?hours+' ч. ':'')+mins+' мин. '+String(secs%60).padStart(2,'0')+' сек.'}
function stationDrawing(s){
 const tier=Math.min(4,Math.floor((s.stationLevel-1)/7)),electric=s.electric>0,platforms=Math.min(5,Math.max(1,1+Math.floor((s.platforms-1)/4)));
 const roof=['#654d48','#70534b','#4a5964','#496678','#344a60'][tier];
 const wall=['#d3b99a','#d2ba9f','#c6bdad','#adbfc2','#a5bdc9'][tier];
 const platform=Array.from({length:platforms},(_,i)=>{
  const y=290+i*35;
  return '<g><path d="M-20 '+(y+24)+'H1020" stroke="#38454b" stroke-width="16"/><path d="M-20 '+(y+40)+'H1020" stroke="#38454b" stroke-width="16"/>'+
   Array.from({length:39},(_,j)=>'<path d="M'+j*27+' '+(y+22)+'v20" stroke="#94785f" stroke-width="7"/>').join('')+
   '<path d="M0 '+(y+30)+'H1000" stroke="#a9b5b5" stroke-width="2" opacity=".8"/></g>';
 }).join('');
 const lamps=Array.from({length:5},(_,i)=>{
  const x=75+i*205;
  return '<g transform="translate('+x+' 0)"><path d="M0 271V207" stroke="#27383e" stroke-width="5"/><path d="M-11 207H11L7 195H-7Z" fill="#43505a"/><circle cx="0" cy="209" r="5" fill="#fff2b0" class="railLampCore"/><ellipse cx="0" cy="209" rx="19" ry="25" fill="#ffe7a0" class="railLampGlow"/></g>';
 }).join('');
 const wire=electric?'<g stroke="#4c5c61" stroke-width="3" fill="none"><path d="M100 210V85M500 210V85M900 210V85M0 96Q260 116 500 96T1000 96" stroke-width="2"/><path d="M100 100V83H500V100M500 100V83H900V100" stroke-width="4"/></g>':'';
 const steam=Array.from({length:6},(_,i)=>'<ellipse class="railSmoke" cx="'+(225-i*10)+'" cy="'+(250-i*9)+'" rx="'+(9+i*2)+'" ry="'+(7+i*2)+'" fill="#e1eef0" opacity=".55" style="animation-delay:-'+(i*.72)+'s"/>').join('');
 const windows=Array.from({length:4},(_,i)=>'<rect x="'+(35+i*65)+'" y="106" width="38" height="52" rx="4" fill="url(#railGlass)" stroke="#695b52" stroke-width="5"/><path d="M'+(54+i*65)+' 106v52" stroke="#e1d6be" stroke-width="3"/>').join('');
 const wheels=Array.from({length:6},(_,i)=>'<g class="railWheel" style="transform-origin:'+(196+i*59)+'px 303px"><circle cx="'+(196+i*59)+'" cy="303" r="14" fill="#263138" stroke="#b6a488" stroke-width="5"/><path d="M'+(196+i*59)+' 289v28M'+(182+i*59)+' 303h28" stroke="#c4b8aa" stroke-width="3"/></g>').join('');
 return '<svg viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Анимированная железнодорожная станция: поезда, пар, фонари и платформы">'+
 '<defs><linearGradient id="railSky" x2="0" y2="1"><stop stop-color="#416684"/><stop offset=".65" stop-color="#92a9ac"/><stop offset="1" stop-color="#f1cbb0"/></linearGradient>'+
 '<linearGradient id="railGround" x2="0" y2="1"><stop stop-color="#73917c"/><stop offset="1" stop-color="#384e51"/></linearGradient>'+
 '<linearGradient id="railGlass" x2="0" y2="1"><stop stop-color="#9cd0d6"/><stop offset="1" stop-color="#415c72"/></linearGradient>'+
 '<linearGradient id="railMetal" x2="0" y2="1"><stop stop-color="#d5dde0"/><stop offset=".4" stop-color="#677e89"/><stop offset="1" stop-color="#2b3d49"/></linearGradient>'+
 '<radialGradient id="railSun"><stop stop-color="#fff5c3" stop-opacity=".85"/><stop offset="1" stop-color="#ffe4a0" stop-opacity="0"/></radialGradient>'+
 '<filter id="railShadow"><feDropShadow dx="3" dy="6" stdDeviation="7" flood-color="#152a32" flood-opacity=".5"/></filter>'+
 '<style>.railCloudA{animation:railCloud 55s linear infinite}.railCloudB{animation:railCloud 80s linear infinite reverse}.railPassing{animation:railPassing 24s linear infinite}.railWagonMove{animation:railPassing 24s linear infinite}.railWheel{animation:railSpin 1s linear infinite}.railSmoke{animation:railSteam 5s ease-out infinite}.railLampGlow{animation:railGlow 3s ease-in-out infinite;transform-origin:center;opacity:.5}.railFlag{animation:railFlag 2.4s ease-in-out infinite;transform-origin:left center}.railSignal{animation:railGlow 2s infinite alternate}@keyframes railCloud{from{transform:translateX(-220px)}to{transform:translateX(1100px)}}@keyframes railPassing{0%,8%{transform:translateX(-820px)}43%,57%{transform:translateX(210px)}90%,100%{transform:translateX(1150px)}}@keyframes railSpin{to{transform:rotate(360deg)}}@keyframes railSteam{0%{opacity:0;transform:translate(0,0) scale(.5)}22%{opacity:.55}100%{opacity:0;transform:translate(-45px,-95px) scale(2.2)}}@keyframes railGlow{50%{opacity:.95}}@keyframes railFlag{50%{transform:scaleX(.87) skewY(4deg)}}</style></defs>'+
 '<rect width="1000" height="480" fill="url(#railSky)"/><circle cx="820" cy="98" r="120" fill="url(#railSun)"/><circle cx="820" cy="98" r="27" fill="#ffe6aa" opacity=".85"/>'+
 '<g fill="#e1e9e9" opacity=".36" class="railCloudA"><ellipse cx="130" cy="75" rx="86" ry="19"/><ellipse cx="180" cy="65" rx="56" ry="26"/><ellipse cx="82" cy="65" rx="46" ry="24"/></g>'+
 '<g fill="#f3e5d7" opacity=".29" class="railCloudB"><ellipse cx="480" cy="114" rx="70" ry="20"/><ellipse cx="445" cy="102" rx="37" ry="26"/></g>'+
 '<path d="M0 207Q120 139 260 195T530 186T1000 170V312H0Z" fill="#748a80" opacity=".75"/><path d="M0 241Q175 182 345 224T700 209T1000 205V338H0Z" fill="#516e67"/>'+
 '<path d="M0 271Q500 247 1000 271V480H0Z" fill="url(#railGround)"/>'+
 Array.from({length:20},(_,i)=>'<path d="M'+(i*59)+' 251l8 -44 8 44m-18 -14h36" fill="#435e53" opacity=".7" stroke="#435e53" stroke-width="4"/>').join('')+
 '<g filter="url(#railShadow)" transform="translate(40 79)"><path d="M0 100L150 12 360 100V210H0Z" fill="'+wall+'" stroke="#61534d" stroke-width="5"/><path d="M-22 101L152 -2 381 101 360 119 151 34 8 120Z" fill="'+roof+'" stroke="#35454a" stroke-width="8"/><path d="M0 118H360" stroke="#f4e3bf" stroke-width="8"/>'+
 '<rect x="24" y="145" width="64" height="54" rx="5" fill="url(#railGlass)" stroke="#665b52" stroke-width="6"/><rect x="117" y="123" width="80" height="87" rx="5" fill="#53646b" stroke="#62564e" stroke-width="7"/><path d="M157 128V209" stroke="#b4b8ac" stroke-width="3"/><rect x="228" y="145" width="64" height="54" rx="5" fill="url(#railGlass)" stroke="#665b52" stroke-width="6"/><rect x="301" y="145" width="40" height="54" rx="4" fill="url(#railGlass)" stroke="#665b52" stroke-width="5"/>'+
 '<rect x="99" y="93" width="163" height="29" rx="6" fill="#2b444c" stroke="#d6b87f" stroke-width="3"/><text x="180" y="114" text-anchor="middle" fill="#ffe6ae" font-weight="bold" font-size="17">СТАНЦИЯ · '+s.stationLevel+'</text>'+
 '<path d="M314 66V-6" stroke="#414c50" stroke-width="5"/><path class="railFlag" d="M317 -6L368 5L317 20Z" fill="#e5b16b"/></g>'+
 '<g filter="url(#railShadow)" transform="translate(585 107)"><rect width="328" height="150" rx="7" fill="#738a90" stroke="#33444c" stroke-width="7"/><path d="M-18 2L97 -48 350 2Z" fill="#334c58" stroke="#a7b2ae" stroke-width="6"/>'+
 windows+'<rect x="16" y="178" width="296" height="28" rx="5" fill="#303e42"/><text x="164" y="197" text-anchor="middle" fill="#ffe6af" font-weight="bold" font-size="19">ДЕПО</text></g>'+
 '<path d="M-20 276H1020" stroke="#cebda0" stroke-width="22"/><path d="M-20 264H1020" stroke="#f0d7b6" stroke-width="5"/>'+lamps+wire+platform+
 '<g class="railPassing" filter="url(#railShadow)"><g transform="translate(0 6)"><path d="M190 297L151 300 138 275 161 265H181V228H245V255H262V274H553V293Z" fill="#385a65" stroke="#c2b59b" stroke-width="5"/>'+
 '<rect x="185" y="230" width="81" height="43" rx="8" fill="url(#railMetal)"/><rect x="200" y="209" width="23" height="27" fill="#46535b"/><rect x="261" y="233" width="60" height="40" fill="#435e66"/><rect x="275" y="240" width="31" height="18" fill="#a2c6d2"/>'+
 '<path d="M327 252H544V289H327Z" fill="#8d5943" stroke="#d1ac78" stroke-width="4"/><path d="M355 252V289M409 252V289M463 252V289" stroke="#e0b27e" stroke-width="4"/>'+
 wheels+steam+'<circle cx="162" cy="269" r="7" fill="#fff8b6"/><circle cx="162" cy="269" r="18" fill="#ffeab0" opacity=".18"/></g></g>'+
 '<path d="M0 431H1000" stroke="#a8ad97" stroke-width="4" opacity=".5"/>'+
 '<g transform="translate(62 401)"><path d="M0 55V0" stroke="#424a47" stroke-width="7"/><rect x="-18" y="-17" width="40" height="28" rx="5" fill="#273c3c"/><circle class="railSignal" cx="2" cy="-3" r="8" fill="#86f0af"/></g>'+
 '<g fill="#d2bd96"><rect x="650" y="392" width="91" height="43" rx="4"/><rect x="660" y="381" width="91" height="12" rx="2"/><rect x="775" y="406" width="70" height="27" rx="3"/></g>'+
 '<g stroke="#b6a089" stroke-width="4"><path d="M690 392v43M812 407v26"/></g>'+
 '<text x="970" y="458" text-anchor="end" fill="#f4e9d4" font-size="14" opacity=".8">TANK FARM · RAILWAY</text></svg>';
}
function trainDrawing(t){
 // Detailed, scalable side-view locomotive with actual attached wagons.
 // SVG keeps mobile rendering light, with motion tied to the train's real dispatch state.
 const type=family(t),color=modelColor(t),up=stat(t,'cosmetics'),engine=stat(t,'engine'),design=t.model%9;
 const active=t.status==='running',wagons=(t.wagons||[]).slice(0,5);
 const locomotiveWidth=600,wagonWidth=176,canvasWidth=Math.max(1060,locomotiveWidth+wagons.length*wagonWidth+55);
 const name=model(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const wheel=(cx,cy,r)=>'<g class="railLocoWheel" style="transform-origin:'+cx+'px '+cy+'px"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#182329" stroke="#a8b2a7" stroke-width="8"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r-8)+'" fill="#33444b" stroke="#c3b9a2" stroke-width="3"/>'+Array.from({length:6},(_,i)=>'<path d="M'+cx+' '+cy+'v-'+(r-9)+'" stroke="#b6c4c0" stroke-width="4" transform="rotate('+(i*60)+' '+cx+' '+cy+')"/>').join('')+'<circle cx="'+cx+'" cy="'+cy+'" r="7" fill="#d9c8a9"/></g>';
 const metal='<linearGradient id="locoSteel" x2="0" y2="1"><stop stop-color="#f0f3e8"/><stop offset=".18" stop-color="#96abb0"/><stop offset=".55" stop-color="#405762"/><stop offset="1" stop-color="#233740"/></linearGradient>';
 let out='<svg viewBox="0 0 '+canvasWidth+' 380" role="img" aria-label="Боковая модель '+name+' и сцепленные вагоны" xmlns="http://www.w3.org/2000/svg"><defs>'+
 '<linearGradient id="locoSky" x2="0" y2="1"><stop stop-color="#293e54"/><stop offset=".65" stop-color="#6c8c96"/><stop offset="1" stop-color="#e8b993"/></linearGradient>'+metal+
 '<linearGradient id="locoTint" x2="0" y2="1"><stop stop-color="#d0d6cb" stop-opacity=".48"/><stop offset=".35" stop-color="'+color+'"/><stop offset="1" stop-color="#182a31"/></linearGradient>'+
 '<linearGradient id="locoWindow" x2="0" y2="1"><stop stop-color="#b2d8de"/><stop offset="1" stop-color="#3d6475"/></linearGradient>'+
 '<filter id="locoShadow"><feDropShadow dx="3" dy="7" stdDeviation="7" flood-color="#07111a" flood-opacity=".65"/></filter>'+
 '<radialGradient id="locoLight"><stop stop-color="#fff5bb" stop-opacity=".9"/><stop offset="1" stop-color="#fff5bb" stop-opacity="0"/></radialGradient>'+
 '<style>.railLocoWheel{animation:railLocoSpin 1s linear infinite;animation-play-state:'+(active?'running':'paused')+'}.railExhaust{animation:railLocoSteam 3.2s ease-out infinite;animation-play-state:'+(active?'running':'paused')+'}.railTrainBounce{animation:railLocoBounce .35s ease-in-out infinite alternate;animation-play-state:'+(active?'running':'paused')+'}.railLightBeam{animation:railLocoGlow 2s infinite alternate}@keyframes railLocoSpin{to{transform:rotate(360deg)}}@keyframes railLocoSteam{0%{opacity:0;transform:translate(0,0) scale(.5)}25%{opacity:.55}100%{opacity:0;transform:translate(-45px,-90px) scale(2)}}@keyframes railLocoBounce{to{transform:translateY(-2px)}}@keyframes railLocoGlow{to{opacity:.75}}@media(prefers-reduced-motion:reduce){.railLocoWheel,.railExhaust,.railTrainBounce,.railLightBeam{animation:none}}</style></defs>'+
 '<rect width="'+canvasWidth+'" height="380" fill="url(#locoSky)"/><circle cx="'+(canvasWidth-135)+'" cy="82" r="95" fill="url(#locoLight)" opacity=".6"/>'+
 '<path d="M0 235Q160 195 370 229T820 220T'+canvasWidth+' 217V380H0Z" fill="#476e68" opacity=".8"/>'+
 '<path d="M0 253Q270 232 520 254T'+canvasWidth+' 239V380H0Z" fill="#3c5454"/>'+
 Array.from({length:Math.floor(canvasWidth/48)},(_,i)=>'<path d="M'+i*48+' 255v-27m-13 27h26" stroke="#334d48" stroke-width="5" opacity=".66"/>').join('')+
 '<path d="M0 331H'+canvasWidth+'" stroke="#2a353d" stroke-width="24"/><path d="M0 331H'+canvasWidth+'" stroke="#d4d7cc" stroke-width="5"/><path d="M0 352H'+canvasWidth+'" stroke="#2a353d" stroke-width="17"/>'+
 Array.from({length:Math.ceil(canvasWidth/32)},(_,i)=>'<rect x="'+(i*32)+'" y="324" width="13" height="31" rx="2" fill="#7c6654"/>').join('')+
 '<rect x="14" y="14" width="'+Math.min(570,canvasWidth-28)+'" height="47" rx="10" fill="#11242b" opacity=".76"/>'+
 '<text x="30" y="46" font-size="25" font-weight="700" fill="#f3e6c6">'+t.model+' · '+name+'</text>'+
 '<text x="'+(canvasWidth-26)+'" y="45" text-anchor="end" font-size="17" font-weight="bold" fill="#f4e3bc">'+(active?'● В РЕЙСЕ':'● НА СТАНЦИИ')+'</text>'+
 '<g class="railTrainBounce" filter="url(#locoShadow)">';
 if(type==='steam'){
  // Boiler, front smoke box, pistons, valve gear, cab, tender and real animated driving wheels.
  out+='<path d="M54 285L79 249H558V307H54Z" fill="#293d43" stroke="#c9bb9a" stroke-width="5"/>'+
  '<path d="M67 239H404V255H67Z" fill="#c6a579"/>'+
  '<rect x="94" y="150" width="328" height="99" rx="49" fill="url(#locoTint)" stroke="#d4c7a6" stroke-width="7"/>'+
  '<path d="M106 173Q244 149 406 172" fill="none" stroke="#f4e4c2" stroke-width="5" opacity=".55"/>'+
  '<ellipse cx="109" cy="199" rx="44" ry="51" fill="#293940" stroke="#c7b8a0" stroke-width="9"/>'+
  '<circle cx="109" cy="197" r="16" fill="#9ea8a8" stroke="#e9ddbd" stroke-width="4"/>'+
  '<rect x="180" y="122" width="33" height="54" rx="5" fill="#343a3b" stroke="#c5b18f" stroke-width="5"/>'+
  '<path d="M174 122h44l12 -10h-70Z" fill="#a9987a"/>'+
  '<rect x="339" y="131" width="28" height="39" rx="8" fill="#9c8e7c" stroke="#d7c9a7" stroke-width="4"/>'+
  '<path d="M419 140H540V260H419Z" fill="url(#locoTint)" stroke="#c4b598" stroke-width="6"/>'+
  '<path d="M414 143L425 98H535L551 143Z" fill="#334a50" stroke="#d9c6a5" stroke-width="6"/>'+
  '<rect x="445" y="153" width="65" height="61" rx="5" fill="url(#locoWindow)" stroke="#cfbfa7" stroke-width="7"/>'+
  '<path d="M477 155v55" stroke="#e7e0c6" stroke-width="4"/>'+
  '<path d="M455 234h92" stroke="#e6c892" stroke-width="5"/>'+
  '<rect x="552" y="195" width="42" height="106" rx="4" fill="#534d45" stroke="#c8b292" stroke-width="5"/>'+
  '<path d="M80 259v25M400 256v26" stroke="#b8aa91" stroke-width="8"/>';
  for(const x of [126,205,284,363])out+=wheel(x,295,x===126?22:31);
  out+='<path d="M205 295H365" stroke="#d7d0bc" stroke-width="7"/><path d="M165 273L224 295 307 282" fill="none" stroke="#ceb795" stroke-width="5"/>';
  for(let i=0;i<5;i++)out+='<ellipse class="railExhaust" cx="'+(194+i*3)+'" cy="'+(116-i*5)+'" rx="'+(9+i*2)+'" ry="'+(7+i*2)+'" fill="#e1eaeb" opacity=".35" style="animation-delay:-'+i*.58+'s"/>';
 }else if(type==='speed'){
  out+='<path d="M38 265Q33 192 110 151Q200 100 332 111H551L581 139V289H43Z" fill="url(#locoTint)" stroke="#d0d7d2" stroke-width="7"/>'+
  '<path d="M52 237Q67 168 182 136L265 127 202 203Z" fill="url(#locoWindow)" stroke="#f0e2ba" stroke-width="6"/>'+
  '<path d="M52 263H569" stroke="#e9c88d" stroke-width="8"/><path d="M99 236Q235 172 562 187" stroke="#e8f1e7" stroke-width="4" fill="none" opacity=".5"/>'+
  '<path d="M276 148h239" stroke="#d8e0de" stroke-width="4"/>'+
  '<circle cx="76" cy="256" r="13" fill="#fff4b6"/>';
  for(const x of [112,212,372,475])out+=wheel(x,301,19);
 }else{
  out+='<path d="M60 155L113 113H530L575 143V285H59Z" fill="url(#locoTint)" stroke="#c4c9bd" stroke-width="7"/>'+
  '<path d="M75 154L121 124H223V209H75Z" fill="url(#locoWindow)" stroke="#ddceae" stroke-width="6"/>'+
  '<path d="M112 123v86M174 123v86" stroke="#e2dbbe" stroke-width="4"/>'+
  '<path d="M240 129H523V209H240Z" fill="#28424a" opacity=".7"/>'+
  Array.from({length:9},(_,i)=>'<path d="M'+(253+i*29)+' 140v58" stroke="#a3b9b6" stroke-width="5"/>').join('')+
  '<path d="M77 225H557" stroke="#e9c58f" stroke-width="7"/>'+
  '<rect x="80" y="257" width="472" height="22" rx="4" fill="#293b42"/>'+
  '<circle cx="79" cy="232" r="9" fill="#fff3bb"/>';
  if(type==='electric')out+='<path d="M200 115L225 55H339L362 115M228 60h108" stroke="#b9c9cc" stroke-width="7" fill="none"/><path d="M0 47H590" stroke="#798d91" stroke-width="3"/>';
  if(design%2===0)out+='<rect x="320" y="87" width="130" height="19" rx="6" fill="#333f47" stroke="#a6b0ae" stroke-width="3"/>';
  for(const x of [110,190,290,370,470,545])out+=wheel(x,300,19);
 }
 if(up>=5||engine>=6)out+='<path d="M75 244H560" stroke="#f8d18c" stroke-width="4"/>';
 if(up>=10||stat(t,'gears')>=8)out+='<path d="M85 220H570" stroke="#faf0c8" stroke-width="3"/>';
 if(up>=15||stat(t,'reliability')>=10)out+='<rect x="489" y="167" width="36" height="23" rx="3" fill="#e9c37e"/>';
 if(up>=20)out+='<text x="309" y="216" text-anchor="middle" fill="#f8eabd" font-size="25" font-weight="bold">★ ПРЕМИУМ</text>';
 out+='</g>';
 // Each purchased wagon connects visibly to the previous wagon.
 wagons.forEach((w,i)=>{
  const spec=WAGONS.find(z=>z.id===w.id),x=locomotiveWidth+i*wagonWidth,wcolor=spec?.color||'#7c7770';
  out+='<g transform="translate('+x+' 0)" class="railTrainBounce"><path d="M-18 280H14" stroke="#c6b296" stroke-width="10"/>'+
   '<rect x="9" y="177" width="153" height="107" rx="9" fill="'+wcolor+'" stroke="#d2c3a9" stroke-width="6"/>'+
   '<path d="M17 186H150V202H17Z" fill="#edf0de" opacity=".18"/>'+
   '<path d="M24 216h120M24 251h120" stroke="#293b40" stroke-width="5" opacity=".65"/>'+
   '<path d="M24 281h120" stroke="#283840" stroke-width="13"/>'+
   wheel(45,301,18)+wheel(128,301,18)+
   '<rect x="39" y="209" width="95" height="32" rx="3" fill="#273840" opacity=".52"/>'+
   '<text x="86" y="231" text-anchor="middle" font-weight="bold" fill="#f9e2b9" font-size="16">ВАГОН '+(i+1)+'</text>'+
   '<text x="86" y="268" text-anchor="middle" fill="#f5e6ca" font-size="16">Ур. '+w.level+'</text></g>';
 });
 if((t.wagons||[]).length>wagons.length)out+='<text x="'+(canvasWidth-45)+'" y="155" text-anchor="end" fill="#fff3cb" font-size="23">+'+((t.wagons||[]).length-wagons.length)+' ваг.</text>';
 out+='</svg>';return out;
}
function createSign(){
 const map=$('estateMap');if(!map)return;
 const existing=map.querySelector('#estateRailwaySign');
 if(!railwayUnlocked()){existing?.remove();return}
 if(existing)return;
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
 const st=h('style',document.head);st.id='railStyles';st.textContent=" \n.railwayScreen{position:fixed;inset:0;z-index:1000035;background:#101b20;color:#e5e9d8;overflow:auto;padding:16px clamp(12px,4vw,36px);font:inherit}\n.railwayScreen[hidden]{display:none!important}.railwayScreen *{box-sizing:border-box}\n.railHeader{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:0 auto 15px;max-width:1280px}\n.railHeader h2{color:#f6dfa6;font-size:clamp(23px,3vw,34px);margin:0}.railHeader small{display:block;color:#a6bbc0;margin-top:3px}\n.railBtn{border:1px solid #728782;background:#304b51;border-radius:10px;padding:9px 13px;color:#eff8ed;font:inherit;cursor:pointer;text-align:center}\n.railBtn:hover:not(:disabled),.railBtn.active{background:#527d6b;border-color:#94b68e}.railBtn:disabled{opacity:.42;cursor:not-allowed}\n.railStats{max-width:1280px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 auto 14px}\n.railStat,.railPanel{background:#213237;border:1px solid #496264;border-radius:13px;padding:13px}\n.railStat small{display:block;color:#a7bbc2;font-size:12px}.railStat strong{font-size:clamp(14px,2vw,20px);color:#e8e4c8;display:block;margin-top:5px}\n.railTabs{max-width:1280px;margin:0 auto 14px;display:flex;flex-wrap:wrap;gap:7px}.railTabs .railBtn{flex:1;min-width:100px}\n.railBody{max-width:1280px;margin:0 auto;display:grid;gap:13px}\n.railPanel h3{margin:0 0 10px;color:#f5dc9c}.railPanel p{color:#b6c8c8;line-height:1.5}\n.railScene{overflow:hidden;border:1px solid #61797e;border-radius:16px;background:#40575e}.railScene svg{display:block;width:100%;height:auto;max-height:440px}\n@media(prefers-reduced-motion:reduce){.railScene svg *{animation:none!important}}\n.railScene{box-shadow:0 15px 40px #0006,inset 0 0 50px #fff1}\n.railVisual{border:1px solid #495d60;background:#20313b;border-radius:12px;overflow:hidden;margin:12px 0}.railVisual svg{width:100%;min-width:780px;height:auto;display:block}\n.rail3DHost{overflow:hidden;background:#223a48;min-height:220px}.rail3DHost canvas{width:100%;max-height:720px}.rail3DNotice{padding:24px;color:#c9dadd}.railVisual{overflow-x:auto;scrollbar-color:#b6a580 #233941}\n.railGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin:12px 0}\n.railCard{background:#172a2e;border:1px solid #526b6e;border-radius:10px;padding:11px;display:flex;flex-direction:column;gap:7px}\n.railCard b{font-size:14px}.railCard small{color:#adc3c4;line-height:1.4}.railCard .railBtn{margin-top:auto}\n.railActions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0}\n.railSelect{max-width:100%;padding:10px;background:#15282e;border:1px solid #79918e;color:#fff4db;border-radius:8px}\n.railCatalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;max-height:450px;overflow:auto}\n.railCatalogItem{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid #3c6062;border-radius:9px;background:#192e35}\n.railCatalogItem small{color:#acbfbd}.railCatalogItem .railBtn{margin-top:auto}\n.railFoot{max-width:1280px;margin:18px auto;color:#849da0;font-size:12px}\n@media(max-width:600px){.railwayScreen{padding:10px}.railHeader{position:sticky;top:0;background:#101b20;z-index:3;padding:6px}.railStats{grid-template-columns:repeat(2,minmax(0,1fr))}.railTabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.railTabs .railBtn{min-width:0;font-size:12px;padding:8px 4px}.railGrid{grid-template-columns:repeat(2,minmax(0,1fr))}.railCard{padding:8px}.railCard .railBtn{font-size:12px;padding:7px 4px}}";
 st.textContent+=`
 .railwayScreen{background:radial-gradient(ellipse at 30% 0%,#374b43,#182821 75%);color:#e8e7d5}
 .railHeader{padding:10px 0}.railHeader h2{color:#f4dfae}
 .railStat,.railPanel{background:linear-gradient(145deg,#33473f,#22352f);border-color:#61796a;box-shadow:0 6px 18px #0002}
 .railVisual.rail3DHost{background:radial-gradient(ellipse at 48% 30%,#b5c8ca 0%,#7f989a 40%,#415d60 85%);border:1px solid #879990;box-shadow:inset 0 0 35px #0e222333;min-height:280px}
 .rail3DCanvas{display:block;cursor:grab;touch-action:none}.rail3DCanvas:active{cursor:grabbing}
 .railCamera [hidden]{display:none!important}.railCamera{justify-content:center;margin:8px 0}.railCamera .railBtn{min-width:42px}
 .railCard,.railCatalogItem{background:linear-gradient(150deg,#314a40,#21372f);border-color:#60816d}
 .railBtn{background:linear-gradient(180deg,#587666,#365348);border-color:#8caa91}.railBtn:hover:not(:disabled),.railBtn.active{background:#789575;color:#111f17}
 .railProgress{height:7px;background:#172920;border-radius:6px;overflow:hidden}.railProgress i{display:block;height:100%;background:linear-gradient(90deg,#d4a756,#f0d998);border-radius:6px}
 .railYield{color:#e4d7a4;font-size:clamp(14px,2vw,20px)}.railBatch{justify-content:flex-end}.railBatch small{margin-right:auto}.railIncome{font-variant-numeric:tabular-nums}
 @media(max-width:600px){.railHeader{background:#20332a}.railIndustryGrid{grid-template-columns:repeat(2,minmax(0,1fr))}.railPanel{padding:10px}.railCamera .railBtn{padding:6px 9px}.railVisual.rail3DHost{margin:8px 0}}
 `;

 st.textContent+=`
 .railCard[data-tier="1"]{border-color:#91aa97}.railCard[data-tier="2"]{border-color:#76acc1}.railCard[data-tier="3"]{border-color:#b09bc1}.railCard[data-tier="4"]{border-color:#d9bd73;background:linear-gradient(145deg,#465342,#2d3e31)}
 .railStat{min-width:0}.railStat strong,.railYield,.railIncome{overflow-wrap:anywhere}.railTier{font-size:13px;font-weight:650;color:#e6d3a2;line-height:1.35}.railPreviewLabel{font-size:clamp(15px,2.2vw,20px);font-weight:750;color:#f5e1b4!important}.railPrestigeBonus{display:block;color:#ffdea0;font-size:clamp(19px,3vw,30px);margin:14px 0}.railPrestigeButton:not(:disabled){background:linear-gradient(180deg,#c9a754,#755627);color:#fff7d9;border-color:#e4c779;padding:14px 26px;font-weight:bold}
 .railCatalogItem,.railCard{gap:9px}.railCard .railBtn{margin-top:0}.railActionLabel{font-size:12px;color:#cad9c9}
 `;

}
function open(){
 if(!railwayUnlocked()){if(typeof alert==='function')alert('Железная дорога открывается на '+RAILWAY_UNLOCK_LEVEL+' уровне усадьбы.');return false}
 sync();persist();css();createSign();
 const screenNode=screen||$('railwayScreen')||h('div',document.body,undefined,'railwayScreen');
 screen=screenNode;screen.id='railwayScreen';screen.hidden=false;
 render();window.scrollTo(0,0);return true;
}
function close(){sync();persist();disposeNetwork();disposeRail3D();if(screen)screen.hidden=true;if(!window.tankFarm2Beta?.isOpen?.())showWorld();else window.tankFarm2Beta?.refresh?.();window.scrollTo(0,0)}
function render(){
 if(!screen||screen.hidden)return;
 disposeNetwork();disposeRail3D();
 const s=state();screen.replaceChildren();
 const header=h('header',screen,undefined,'railHeader');
 const heading=h('div',header);h('h2',heading,'🚂 Железнодорожная империя');h('small',heading,'Отдельная idle-экономика · тестовая версия');
 b(header,'← К усадьбе',close);
 const stats=h('div',screen,undefined,'railStats');
 [['💳 Баланс',money(s.credits),'balance'],['📦 На складе',money(s.stored)+' / '+money(totalCapacity(s)),'stored'],['⚙ Доход активных рейсов',rateText(cps(s))+' ЖК/с (в пути)','rate'],['🏠 Станция','ур. '+s.stationLevel+'/30'],['Престиж',fmt(s.prestige)+' · ×'+prestigeBonus(s).toFixed(2)],['🚆 Поезда',s.trains.length+' / '+maxTrains(s)],['⏱️ Рейсы',running(s)+' / '+maxActive(s),'trips']].forEach(([a,v,key])=>{let c=h('div',stats,undefined,'railStat');h('small',c,a);let label=h('strong',c,v);if(key)label.dataset.railLive=key});
 const nav=h('nav',screen,undefined,'railTabs');
 [['overview','Станция'],['dispatch','Диспетчерская'],['contracts','Контракты'],['network','Карта ЖД'],['depot','Депо'],['fleet','Поезда'],['routes','Маршруты'],['drivers','Машинисты'],['workers','Персонал'],['upgrades','Строительство'],['prestige','Престиж'],['exchange','Обмен']].forEach(([id,label])=>{let a=b(nav,label,()=>{activeTab=id;render()});if(activeTab===id)a.classList.add('active')});
 const body=h('main',screen,undefined,'railBody');
 if(activeTab==='overview')overview(body,s);
 if(activeTab==='dispatch')dispatchPage(body,s);
 if(activeTab==='contracts')contractsPage(body,s);
 if(activeTab==='network')networkPage(body,s);
 if(activeTab==='depot')depotPage(body,s);
 if(activeTab==='fleet')fleet(body,s);
 if(activeTab==='routes')routesPage(body,s);
 if(activeTab==='workers')workersPage(body,s);
 if(activeTab==='drivers')driversPage(body,s);
 if(activeTab==='prestige')prestigePage(body,s);
 if(activeTab==='upgrades')upgradesPage(body,s);
 if(activeTab==='exchange')exchangePage(body,s);
 h('p',screen,'Тестовое железнодорожное дополнение · Результаты рейсов и покупки сохраняются вместе с усадьбой.','railFoot');refreshBalances(s);
}
function progress(parent,value,max){const meter=h('div',parent,undefined,'railProgress');const fill=h('i',meter);fill.style.width=Math.max(0,Math.min(100,value/max*100))+'%';meter.setAttribute('role','progressbar');meter.setAttribute('aria-valuenow',String(value));meter.setAttribute('aria-valuemax',String(max));return meter}
function incrementalPage(root,s){
 const a=idle(s),pnl=section(root,'Грузовая компания'),summary=h('p',pnl,'','railIncome');summary.dataset.railLive='summary';
 const action=h('div',pnl,undefined,'railActions');let collectBtn=b(action,'Собрать накопления',collect);collectBtn.dataset.railCollect='1';collectBtn.disabled=s.stored<1;
 const cargoPick=h('select',action,undefined,'railSelect');for(let [id,g]of Object.entries(GOODS)){let o=h('option',cargoPick,g[0]);o.value=id;o.selected=id===selectedCargo;}cargoPick.onchange=()=>{selectedCargo=cargoPick.value;refreshBalances(s)};const load=b(action,'',loadFreight);load.dataset.railLive='manual';
 const m=b(action,a.manager?'Управляющий склада · автосбор включён':'Нанять управляющего · 5 000 ЖК',purchaseManager,a.manager||s.stationLevel<3||s.credits<5000);m.dataset.railManager='1';
 const controls=h('div',pnl,undefined,'railActions railBatch');h('small',controls,'Количество улучшений:');for(let n of [1,10,'max']){let btn=b(controls,n==='max'?'Макс.':'×'+n,()=>{buyAmount=n;render()});if(buyAmount===n)btn.classList.add('active')}
 const grid=h('div',pnl,undefined,'railGrid railIndustryGrid');
 for(const d of industries){const n=a.buildings[d.id],q=buyQuote(s,d),card=h('article',grid,undefined,'railCard');card.dataset.industry=d.id;h('small',card,d.desc);h('b',card,d.n+' · '+n+'/'+INDUSTRY_CAP);h('strong',card,'+'+rateText(industryRate(s,d))+' ед./с','railYield');progress(card,n%10|| (n===INDUSTRY_CAP?10:0),10);h('small',card,n>=INDUSTRY_CAP?'Все ступени освоены':'До ×1,32: '+(10-n%10)+' ур. · след. ступень '+(Math.floor(n/10)+1)*10);let btn=b(card,'',()=>purchaseUnit(d.id));btn.dataset.railUnit=d.id;}
 p(pnl,'Предприятия готовят грузы и пассажиров, но не печатают деньги. Деньги поступают за доставку. Каждые 10 уровней ×1,32 к объёму. Управляющий переводит выручку со склада постепенно.');
 const stock=h('div',pnl,undefined,'railGrid');for(let [id,g]of Object.entries(GOODS)){let c=h('article',stock,undefined,'railCard');h('b',c,g[0]);let live=h('p',c,'');live.dataset.railGoods=id;h('small',c,'Подготовка '+rateText(supplyRate(s,id))+' ед./с · доставлено '+fmt(s.deliveries[id]||0))}
 refreshBalances(s);
}
function overview(root,s){
 const t=owned(s,selected)||s.trains[0];selected=t.uid;
 const panel=section(root,'Станция · уровень '+s.stationLevel+'/30');
 const stage=['Путевой пункт','Малая станция','Районная станция','Грузовой вокзал','Региональный узел','Железнодорожный комплекс'][Math.min(5,Math.floor((s.stationLevel-1)/5))];
 h('b',panel,stage);railVisual(panel,t,s,'station');
 const row=h('div',panel,undefined,'railActions');
 b(row,s.stationLevel>=30?'Станция полностью развита':'Улучшить станцию · '+money(stationPrice('stationLevel',s.stationLevel)),()=>upgradeStation('stationLevel'),s.stationLevel>=30||s.credits<stationPrice('stationLevel',s.stationLevel)).dataset.stationBuy='1';
 b(row,'Инфраструктура',()=>{activeTab='upgrades';render()});b(row,'Управление составом',()=>{activeTab='fleet';render()});
 p(panel,'Склад: '+Math.round(offlineCap(s)/3600000)+' ч. автономной работы · следующий этап строительства '+(s.stationLevel>=26?'максимальный':'на уровне '+(Math.floor((s.stationLevel-1)/5)*5+6)));
 incrementalPage(root,s);
}
function fleet(root,s){
 const picker=section(root,'Депо · парк локомотивов'),select=h('select',picker,undefined,'railSelect');
 s.trains.forEach(t=>{let o=h('option',select,'№'+t.model+' · '+model(t));o.value=String(t.uid);o.selected=selected===t.uid});select.addEventListener('change',()=>{selected=Number(select.value);interiorView=null;render()});
 const t=owned(s,selected)||s.trains[0];selected=t.uid;const preview=h('p',picker,'Твой локомотив · '+model(t),'railPreviewLabel');preview.dataset.railOwnView='1';const host=railVisual(picker,t,s);
 function inspect(subject,mode,title){picker.querySelector('.railService')?.remove();disposeRail3D();preview.dataset.railOwnView='0';preview.textContent=title;showRail3D(host,subject,s,mode);picker.scrollIntoView({block:'start',behavior:'smooth'})}
 const nav=h('div',picker,undefined,'railActions');b(nav,'Показать свой состав',()=>render());
 if(family(t)==='speed'){h('small',picker,'Моторвагонный состав с головной и хвостовой секциями. Дополнительные вагоны — пассажирские или служебные.')}
 const liveries=[['','Заводская',0],['bronze','Бронзовое наследие',1],['silver','Серебряная магистраль',3],['gold','Золотой экспресс',5],['aurora','Полярное сияние',10],['royal','Императорская магистраль',20],['cosmic','Звёздный рейс',50]];
 const paintRow=h('div',picker,undefined,'railActions'),paintSelect=h('select',paintRow,undefined,'railSelect');for(let [id,label,rank] of liveries){let o=h('option',paintSelect,label+(rank?' · престиж '+rank:''));o.value=id;o.disabled=s.prestige<rank;o.selected=(t.livery||'')===id}paintSelect.disabled=t.status==='running';paintSelect.onchange=()=>act(s=>{let q=owned(s,t.uid),l=liveries.find(l=>l[0]===paintSelect.value);if(!q||!l||s.prestige<l[2]||q.status==='running')return false;q.livery=l[0];return true});h('small',paintRow,'Окраски наследия сохраняются по рангу престижа.');
 p(picker,'Модель: '+model(t)+' · Вагонов '+equippedCount(t)+'/'+maxWagons(t)+' · Тяга '+Math.round(maxWeight(t))+' · Вес состава '+consistWeight(t));
 const accepted=routeGoods(ROUTES[t.route]);p(picker,'Спрос маршрута: '+accepted.map(k=>GOODS[k][0]).join(' · '));const quote=t.status==='running'?t.manifest:trainManifest(t,ROUTES[t.route],s);p(picker,quote?.items?.length?'Партия: '+quote.items.map(i=>GOODS[i.id][0]+' '+i.qty).join(' · ')+' · топливо '+money(quote.fuel||0)+' · экипаж '+money(quote.wages||0):'Нет подходящего груза / пассажиров. Подготовь запасы и поставь нужные вагоны.');if(t.pending>0)p(picker,'Оплата ожидает свободного места на складе: '+money(t.pending));p(picker,'Состояние: '+Math.round(100-(t.wear||0))+'% · Рейсов: '+(t.completed||0)+' · Доход за рейс '+money(net(t,ROUTES[t.route],s))+' · '+time(duration(t,ROUTES[t.route],s)));
 const control=h('div',picker,undefined,'railActions'),rr=h('select',control,undefined,'railSelect');
 if(!routeCompatible(t,ROUTES[t.route],s)){let empty=h('option',rr,'Выбрать доступный маршрут');empty.disabled=true;empty.selected=true;empty.value=''}s.routes.filter(i=>routeCompatible(t,ROUTES[i],s)).forEach(i=>{let o=h('option',rr,ROUTES[i][0]+' · '+time(duration(t,ROUTES[i],s)));o.value=String(i);o.selected=t.route===i});rr.addEventListener('change',()=>setRoute(t.uid,Number(rr.value)));
 const driverPick=h('select',control,undefined,'railSelect');let empty=h('option',driverPick,'Выбрать машиниста');empty.value='0';empty.disabled=true;empty.selected=!t.driver;
 s.drivers.forEach(d=>{let spec=driverSpec(d),other=s.trains.find(x=>x.driver===d.uid&&x.uid!==t.uid),o=h('option',driverPick,spec.person+' · '+spec.name+' · ур. '+driverLevel(d)+(other?' ('+model(other)+')':''));o.value=String(d.uid);o.selected=t.driver===d.uid;o.disabled=other?.status==='running'||!trained(s,t,d)});driverPick.disabled=t.status==='running';driverPick.addEventListener('change',()=>assignDriver(t.uid,Number(driverPick.value)));
 b(control,'Машинисты',()=>{activeTab='drivers';render()});
 const dispatchButton=b(control,t.status==='running'?'В пути: '+time(t.eta-now()):'Отправить в рейс',()=>dispatch(t.uid),!readyTrain(s,t));dispatchButton.dataset.railDispatch=String(t.uid);if(t.status==='running'){dispatchButton.classList.add('railTicker');dispatchButton.dataset.train=t.uid;dispatchButton.dataset.kind='dispatch'}
 const prio=h('select',control,undefined,'railSelect');for(let n=1;n<=3;n++){let o=h('option',prio,'Приоритет '+n);o.value=n;o.selected=t.priority===n}prio.onchange=()=>act(s=>{owned(s,t.uid).priority=Number(prio.value);return true});b(control,'Автоотправка: '+(t.auto?'ВКЛ':'ВЫКЛ'),()=>changeAuto(t.uid),!s.workers.dispatcher);if(t.maintenanceUntil>now())p(picker,'В ремонте ещё '+time(t.maintenanceUntil-now()));else if(t.wear>0)affordable(control,'Ремонт · '+money(repairCost(t,s)),()=>repairTrain(t.uid),repairCost(t,s),t.status==='running'||busyBays(s)>=repairSlots(s));
 const fleetCtrl=h('div',picker,undefined,'railActions');b(fleetCtrl,'Автоотправка всех',()=>act(s=>{if(!s.workers.dispatcher)return false;s.trains.forEach(x=>x.auto=true);return true}),!s.workers.dispatcher);b(fleetCtrl,'Остановить автоотправку',()=>act(s=>{s.trains.forEach(x=>x.auto=false);return true}));p(picker,'Диспетчеры: '+autoRunning(s)+' / '+operatorSlots(s)+' автоматических составов одновременно');
 const parts=section(root,'Модернизация локомотива');const bar=h('div',parts,undefined,'railActions');b(bar,'Улучшить все доступные узлы',()=>upgradeAllTrain(t.uid),t.status==='running');
 const grid=h('div',parts,undefined,'railGrid');
 for(const [id,name,desc,max]of UPGRADE_KEYS){let lv=stat(t,id),cost=Math.round((75+t.model*33)*Math.pow(1.42,lv-1)),card=h('div',grid,undefined,'railCard');card.dataset.tier=stageOf(lv,max);h('b',card,name+' · '+lv+'/'+max);h('strong',card,UPGRADE_VISUALS[id][stageOf(lv,max)],'railTier');h('small',card,desc);progress(card,lv,max);if(lv<max){let next=lv+1;while(next<max&&stageOf(next,max)===stageOf(lv,max))next++;h('small',card,'Следующий вид: ур. '+next+' · '+UPGRADE_VISUALS[id][stageOf(next,max)]);b(card,'Сравнить следующий вид',()=>inspect({...t,upgrades:{...t.upgrades,[id]:next}},'train',name+' · предпросмотр уровня '+next))}affordable(card,lv>=max?'Максимум':'Улучшить · '+money(cost),()=>upgradeTrain(t.uid,id),cost,lv>=max||t.status==='running')}
 const wagon=section(root,'Твой состав');p(wagon,'Прокачивай вагон до 20 уровня — заменяются кузов, оборудование и обстановка внутри.');
 b(wagon,'Улучшить все вагоны',()=>upgradeAllWagons(t.uid),t.status==='running'||!t.wagons.length);
 const ownedWagons=h('div',wagon,undefined,'railGrid');t.wagons.forEach((w,index)=>{let spec=WAGONS.find(x=>x.id===w.id),card=h('article',ownedWagons,undefined,'railCard');card.dataset.tier=stageOf(w.level);h('b',card,(index+1)+'. '+(spec?.name||w.id)+' · '+w.level+'/20');h('strong',card,WAGON_STAGES[stageOf(w.level)],'railTier');h('small',card,(goodsFor[w.id]||[]).map(k=>GOODS[k][0]).join(', ')||'Сервисный вагон');progress(card,w.level,20);b(card,'Осмотреть вагон',()=>inspect({wagon:w,model:t.model},'wagon',spec?.name||w.id));if(spec?.interior)b(card,'Войти в вагон',()=>{
 inspect({wagon:w,model:t.model},'interior','Интерьер · '+spec.name+' · ур. '+w.level);
 picker.querySelector('.railService')?.remove();const ops=h('section',picker,undefined,'railPanel railService');h('h3',ops,spec.name+' · управление');const service=w.service||0;
 const name=['restaurant','buffet'].includes(w.id)?'Меню и повара':w.id==='service'?'Оснащение техников':w.id==='mail'?'Сортировка почты':'Комфорт и проводники';
 h('b',ops,name+' · '+service+'/5');progress(ops,service,5);p(ops,['restaurant','buffet'].includes(w.id)?'Пассажиры в рейсе покупают питание; развитое меню увеличивает долю дополнительной выручки (до 50%).':w.id==='service'?'Оснащение техников снижает износ состава.':w.id==='mail'?'Улучшенная сортировка повышает вместимость и стоимость доставленной почты.':'Вместимость и качество обслуживания повышают билетную выручку.');
 let price=Math.round(spec.cost*.55*Math.pow(2.15,service));affordable(ops,service>=5?'Максимум':'Развить обслуживание · '+money(price),()=>act(s=>{let tr=owned(s,t.uid),car=tr?.wagons[index];if(!car||tr.status==='running'||(car.service||0)>=5||s.credits<price)return false;car.service=(car.service||0)+1;s.credits-=price;return true}),price,service>=5||t.status==='running')
 });let price=Math.round((spec?.cost||150)*Math.pow(1.23,w.level));affordable(card,'Улучшить · '+money(price),()=>upgradeWagon(t.uid,index),price,w.level>=20||t.status==='running');b(card,'Отцепить и продать (30%)',()=>removeWagon(t.uid,index),t.status==='running')});
 const shop=section(root,'Магазин вагонов · '+WAGONS.length+' типов');shop.dataset.wagonShop='1';const filters=h('div',shop,undefined,'railActions');
 for(let [k,label]of [['all','Доступные'],['груз','Грузовые'],['пассажир','Пассажирские'],['универсал','Служебные'],['locked','Будущие']]){let btn=b(filters,label,()=>{wagonFilter=k;render();screen.querySelector('[data-wagon-shop]')?.scrollIntoView()});if(wagonFilter===k)btn.classList.add('active')}
 const market=h('div',shop,undefined,'railGrid');
 for(let w of WAGONS.filter(w=>wagonFilter==='all'?w.unlock<=s.stationLevel:wagonFilter==='locked'?w.unlock>s.stationLevel:w.type===wagonFilter)){const card=h('article',market,undefined,'railCard');h('b',card,(s.stationLevel<w.unlock?'🔒 ':'')+w.name);h('small',card,'Станция '+w.unlock+' · Вес '+w.weight+' · Вместимость '+wagonCapacity({id:w.id,level:1})+' · '+((goodsFor[w.id]||[]).map(k=>GOODS[k][0]).join(', ')||(w.id==='service'?'Техническое обслуживание':'Питание пассажиров')));b(card,'3D-предпросмотр',()=>inspect({wagon:{id:w.id,level:1},model:t.model},'wagon',w.name));if(w.interior)b(card,'Посмотреть интерьер',()=>inspect({wagon:{id:w.id,level:1},model:t.model},'interior','Интерьер · '+w.name));affordable(card,!wagonAllowed(t,w)?'Несовместим с составом':s.stationLevel<w.unlock?'Откроется на ур. '+w.unlock:'Купить · '+money(w.cost),()=>buyWagon(t.uid,w.id),w.cost,t.status==='running'||!wagonAllowed(t,w)||s.stationLevel<w.unlock||equippedCount(t)>=maxWagons(t)||consistWeight(t)+w.weight>maxWeight(t))}
 const catalog=section(root,'Новые поезда · 100 моделей'),tabs=h('div',catalog,undefined,'railActions');
 for(const [k,l]of [['available','Доступные'],['steam','Паровозы'],['diesel','Тепловозы'],['electric','Электровозы'],['speed','Моторвагонные']]){let btn=b(tabs,l,()=>{catalogFilter=k;render()});if(catalogFilter===k)btn.classList.add('active')}
 const list=h('div',catalog,undefined,'railCatalog');MODELS.forEach((name,index)=>{let id=index+1,has=s.trains.some(t=>t.model===id),price=locomotivePrice(id),required=locomotiveUnlock(id);if(catalogFilter==='available'?required>s.stationLevel:family({model:id})!==catalogFilter)return;let card=h('div',list,undefined,'railCatalogItem');h('b',card,((s.stationLevel<required||!epochUnlock(s,id))?'🔒 ':'')+id+'. '+name);h('small',card,'Станция '+required+(epochUnlock(s,id)?'':' · '+epochText(id))+' · '+({steam:'паровая эпоха',diesel:'дизельная эпоха',electric:'электрическая эпоха',speed:'пассажирские экспрессы'})[family({model:id})]);b(card,'Осмотреть 3D',()=>inspect({...initialTrain(),model:id,wagons:[]},'train','Предпросмотр · '+name));affordable(card,has?'В депо':required>s.stationLevel?'Откроется на ур. '+required:money(price),()=>purchaseTrain(id),price,has||required>s.stationLevel||!epochUnlock(s,id)||s.trains.length>=maxTrains(s))});
}
function routesPage(root,s){
 if(!s.routes.includes(chosenStop))chosenStop=s.routes[0];const panel=section(root,'Станции маршрутов · '+ROUTES[chosenStop][0]),lv=stopLevel(s,chosenStop);
 const tabs=h('div',panel,undefined,'railActions'),picker=h('select',tabs,undefined,'railSelect');s.routes.forEach(i=>{let o=h('option',picker,ROUTES[i][0]+' · '+stopLevel(s,i)+'/20');o.value=String(i);o.selected=i===chosenStop});picker.addEventListener('change',()=>{chosenStop=Number(picker.value);render()});
 railVisual(panel,{stop:chosenStop,level:lv},s,'stop');h('b',panel,'Уровень '+lv+'/20 · доход ×'+(1+(lv-1)*.10).toFixed(2));progress(panel,lv,20);
 const a=h('div',panel,undefined,'railActions');affordable(a,lv>=20?'Максимум':'Улучшить · '+money(stopPrice(chosenStop,lv)),()=>upgradeStop(chosenStop),stopPrice(chosenStop,lv),lv>=20);b(a,'Улучшить ×5',()=>upgradeStop(chosenStop,5),lv>=20);b(a,'Улучшить все открытые остановки',upgradeAllStops);
 const grid=h('div',section(root,'Железнодорожные направления'),undefined,'railGrid');ROUTES.forEach((r,i)=>{const card=h('div',grid,undefined,'railCard'),has=s.routes.includes(i),price=Math.round(100*Math.pow(1.6,i));h('b',card,(i+1)+'. '+r[0]);h('small',card,'Станция ур. '+r[3]+' · базовая ставка '+money(r[2])+' / 10 ед.');h('small',card,'Спрос: '+routeGoods(r).map(k=>GOODS[k][0]).join(', '));if(has){h('small',card,'Развитие остановки '+stopLevel(s,i)+'/20');progress(card,stopLevel(s,i),20);b(card,'Осмотреть остановку',()=>{chosenStop=i;render();screen.scrollTop=0})}else affordable(card,'Открыть · '+money(price),()=>buyRoute(i),price,s.stationLevel<r[3])})
}
function driversPage(root,s){
 let d=s.drivers.find(x=>x.uid===chosenDriver)||s.drivers[0],spec=driverSpec(d);chosenDriver=d.uid;const person=section(root,'Машинист · '+spec.person+' · '+spec.name),picker=h('select',person,undefined,'railSelect');
 s.drivers.forEach(x=>{let sp=driverSpec(x),o=h('option',picker,sp.person+' №'+x.uid+' · '+sp.name+' · '+driverLevel(x)+'/20');o.value=String(x.uid);o.selected=x.uid===chosenDriver});picker.addEventListener('change',()=>{chosenDriver=Number(picker.value);render()});
 const title=h('p',person,spec.person+' · '+spec.name+' · уровень '+driverLevel(d),'railPreviewLabel'),host=railVisual(person,{driver:d,spec},s,'driver');progress(person,driverLevel(d),20);
 const current=s.trains.find(t=>t.driver===d.uid);p(person,'Рейсов: '+fmt(d.trips||0)+' · '+(current?'Назначен: '+model(current):'Свободен')+' · Скорость +'+Math.round(spec.speed*(1+(driverLevel(d)-1)*.045)*100)+'% · Прибыль +'+Math.round(spec.profit*(1+(driverLevel(d)-1)*.045)*100)+'%');
 affordable(person,driverLevel(d)>=20?'Максимум':'Обучить · '+money(driverCost(d)),()=>upgradeDriver(d.uid),driverCost(d),driverLevel(d)>=20||(d.trips||0)<(driverLevel(d)-1)*3);p(person,'Допуск: '+driverFamilies[spec.id].map(f=>({steam:'пар',diesel:'дизель',electric:'электро',speed:'скоростные'})[f]).join(', ')+' · опыт для следующего уровня: '+(d.trips||0)+' / '+((driverLevel(d)-1)*3)+' рейса');
 const roster=section(root,'Нанять машиниста'),grid=h('div',roster,undefined,'railGrid');for(let sp of DRIVER_TYPES){let n=s.drivers.filter(d=>d.type===sp.id).length,cost=Math.round(sp.cost*Math.pow(1.19,n)),card=h('article',grid,undefined,'railCard');h('b',card,sp.person+' · '+sp.name);h('small',card,'Станция '+sp.unlock+' · скорость +'+Math.round(sp.speed*100)+'% · прибыль +'+Math.round(sp.profit*100)+'% · бережность +'+Math.round(sp.care*100)+'%');b(card,'Осмотреть',()=>{disposeRail3D();title.textContent='Предпросмотр · '+sp.name;showRail3D(host,{driver:{level:1,uid:0},spec:sp},s,'driver');person.scrollIntoView({block:'start',behavior:'smooth'})});affordable(card,s.stationLevel<sp.unlock?'Откроется на '+sp.unlock:'Нанять · '+money(cost),()=>hireDriver(sp.id),cost,s.stationLevel<sp.unlock||s.drivers.length>=100)}
}
function prestigePage(root,s){
 const panel=section(root,'Железнодорожный престиж '+fmt(s.prestige));const museumHost=railVisual(panel,{prestige:s.prestige,ready:prestigeChecks(s).every(([,v,m])=>v>=m)},s,'prestige');h('strong',panel,'Постоянный доход ×'+prestigeBonus(s).toFixed(2)+' · скорость ×'+prestigeSpeed(s).toFixed(2),'railPrestigeBonus');p(panel,'Каждый цикл даёт 3 очка наследия. Музей, таланты и коллекции остаются навсегда.');
 const checks=prestigeChecks(s),grid=h('div',panel,undefined,'railGrid');for(let [name,v,m]of checks){let c=h('article',grid,undefined,'railCard');h('b',c,(v>=m?'✓ ':'')+name);h('small',c,Math.min(v,m)+' / '+m);progress(c,v,m)}
 b(panel,'Начать престиж '+(s.prestige+1),doPrestige,checks.some(([,v,m])=>v<m)).classList.add('railPrestigeButton');
 const heritage=section(root,'Наследие империи · '+s.legacy.points+' оч.');const tg=h('div',heritage,undefined,'railGrid');for(let [id,name,effect] of [['income','Контрактная репутация','+4,5% к базовой ставке'],['speed','Магистрали','+2,5% к скорости'],['storage','Тыловая логистика','+12% к вместимости грузов и офлайн до +50%'],['supply','Товарные связи','+5,5% к подготовке грузов'],['repair','Инженерный стандарт','Меньше износ и стоимость ремонта'],['dispatcher','Диспетчерский центр','+1 автоматический состав']]){let lv=talents(s)[id]||0,c=h('article',tg,undefined,'railCard');h('b',c,name+' · '+lv);h('small',c,effect);let cost=1+Math.floor(lv/5);b(c,'Изучить · '+cost+' оч.',()=>act(s=>{if(s.legacy.points<cost)return false;s.legacy.points-=cost;s.legacy.talents[id]=lv+1;return true}),s.legacy.points<cost)}
 const appearance=section(root,'Оформление наследия');p(appearance,'Покраски локомотивов открываются на престижах 1, 3, 5, 10, 20 и 50. Станционные оформления не сбрасываются.');const themes=[['normal','Стандарт',0],['heritage','Медная история',1],['silver','Серебряный вокзал',3],['gold','Золотая магистраль',5],['aurora','Полярная станция',10],['royal','Имперский вокзал',20],['cosmic','Звёздная станция',50]];let theme=s.legacy.stationTheme||'normal';for(let [id,label,rank] of themes)b(appearance,label+(theme===id?' ✓':'')+(s.prestige<rank?' · престиж '+rank:''),()=>act(s=>{if(s.prestige<rank)return false;s.legacy.stationTheme=id;return true}),s.prestige<rank||theme===id);
 const museum=section(root,'Музей · '+s.legacy.museum.length+'/100 поездов · '+s.legacy.wagonMuseum.length+'/35 вагонов');const mg=h('div',museum,undefined,'railCatalog');for(let id of [...s.legacy.museum].sort((a,b)=>a-b)){let c=h('div',mg,undefined,'railCatalogItem');h('b',c,MODELS[id-1]);h('small',c,'В коллекции');b(c,'Осмотреть',()=>{disposeRail3D();showRail3D(museumHost,{...initialTrain(),model:id},s,'train');panel.scrollIntoView({block:'start',behavior:'smooth'})})}p(museum,'Вагоны: '+s.legacy.wagonMuseum.map(id=>WAGONS.find(w=>w.id===id)?.name||id).join(' · '));const record=section(root,'Журнал циклов');for(let v of s.legacy.records.slice(-10).reverse())p(record,'Престиж '+v.rank+' · '+fmt(v.trips)+' рейсов · '+money(v.revenue));
}
let networkView=null,networkRequest=0;
function disposeNetwork(){networkRequest++;if(networkView){try{networkView.dispose()}catch{}networkView=null}}
function dispatchPage(root,s){
 const panel=section(root,'Диспетчерский центр');p(panel,'Подбирай маршруты, управляй приоритетами и расписанием всего парка. Умная диспетчеризация учитывает совместимость вагонов, груз на складе, время рейса и действующие контракты.');
 const row=h('div',panel,undefined,'railActions');for(let [id,label] of [['fixed','Назначенные маршруты'],['smart','Умный выбор маршрута']])b(row,label,()=>act(s=>{s.dispatchMode=id;return true}),false).classList.toggle('active',s.dispatchMode===id);
 b(row,'Отправить все готовые',departAll);b(row,'Включить автоматический парк',()=>act(s=>{if(!s.workers.dispatcher)return false;s.trains.forEach(t=>t.auto=true);return true}),!s.workers.dispatcher);b(row,'Остановить автоотправку',()=>act(s=>{s.trains.forEach(t=>t.auto=false);return true}));
 p(panel,'Рабочие пути: '+running(s)+' / '+maxActive(s)+' · Диспетчеры: '+autoRunning(s)+' / '+operatorSlots(s)+' · Ремонтные места: '+busyBays(s)+' / '+repairSlots(s));
 const grid=h('div',panel,undefined,'railGrid');for(let t of s.trains){let c=h('article',grid,undefined,'railCard');h('b',c,model(t)+' · №'+t.uid);let status=h('small',c);status.dataset.railOperation=String(t.uid);let meter=h('progress',c);meter.max=100;meter.dataset.railProgressTrain=String(t.uid);let dest=h('select',c,undefined,'railSelect');for(let i of s.routes.filter(i=>routeCompatible(t,ROUTES[i],s))){let o=h('option',dest,ROUTES[i][0]);o.value=String(i);o.selected=t.route===i}dest.disabled=t.status==='running';dest.onchange=()=>setRoute(t.uid,Number(dest.value));let prio=h('select',c,undefined,'railSelect');for(let i=1;i<=3;i++){let o=h('option',prio,'Приоритет '+i);o.value=String(i);o.selected=t.priority===i}prio.onchange=()=>act(s=>{owned(s,t.uid).priority=Number(prio.value);return true});
 const a=h('div',c,undefined,'railActions');let send=b(a,'Отправить',()=>dispatch(t.uid),!readyTrain(s,t));send.dataset.railDispatch=String(t.uid);b(a,'Авто: '+(t.auto?'ВКЛ':'ВЫКЛ'),()=>changeAuto(t.uid),!s.workers.dispatcher);b(a,'К составу',()=>{selected=t.uid;activeTab='fleet';render()});}
 refreshRailOperations(s);
}
function contractsPage(root,s){
 const panel=section(root,'Доска заказов предприятий');p(panel,'Контракт засчитывает только фактически доставленный груз после принятия заказа на указанной станции. Обычная выручка за рейс и контрактная премия начисляются отдельно. Новые заказы каждый день.');
 const cap=Math.min(6,1+Math.floor(s.stationLevel/6)),active=s.contracts.filter(c=>!c.claimed&&c.expires>now()&&c.delivered<c.qty);p(panel,'Активные заказы: '+active.length+' / '+cap);
 const q=section(root,'Принятые контракты');if(!s.contracts.length)p(q,'Пока нет заказов. Выбери один ниже.');let grid=h('div',q,undefined,'railGrid');for(let c of s.contracts.slice().reverse()){let card=h('article',grid,undefined,'railCard');h('b',card,ROUTES[c.route][0]+' · '+GOODS[c.goods][0]);h('small',card,c.delivered+' / '+c.qty+' ед. · премия '+money(c.reward));progress(card,c.delivered,c.qty);h('small',card,c.claimed?'✓ Премия получена':contractReady(s,c)?'Готово к получению':'Срок: '+time(c.expires-now()));if(contractReady(s,c))b(card,'Получить премию',()=>claimContract(c.id),totalCapacity(s)-s.stored<c.reward);else if(!c.claimed)h('small',card,'Поставь нужный вагон на это направление.')}
 let available=section(root,'Сегодняшние предложения'),catalog=h('div',available,undefined,'railGrid');for(let c of offers(s)){let card=h('article',catalog,undefined,'railCard');h('b',card,ROUTES[c.route][0]);h('strong',card,GOODS[c.goods][0]+' · '+c.qty+' ед.','railTier');h('small',card,'Премия '+money(c.reward)+' · '+time(c.expires-now()));let accepted=s.contracts.some(x=>x.id===c.id)||s.contractHistory.includes(c.id);b(card,accepted?'Уже принят':active.length>=cap?'Лимит заказов':'Принять заказ',()=>acceptContract(c.id),accepted||active.length>=cap)}
}
function depotPage(root,s){
 const panel=section(root,'Локомотивное депо');p(panel,'В ремонте состав не может отправляться. Ремонт занимает время, а инженерная модернизация снижает износ во всех следующих рейсах. При автоматизации механики обслуживают составы при износе от 80%.');p(panel,'Ремонтные места: '+busyBays(s)+' / '+repairSlots(s)+' · Цех '+s.repair+'/20 · Депо '+s.depot+'/20');
 let a=h('div',panel,undefined,'railActions');affordable(a,'Расширить ремонтный цех · '+money(stationPrice('repair',s.repair)),()=>upgradeStation('repair'),stationPrice('repair',s.repair),s.repair>=20);affordable(a,'Расширить депо · '+money(stationPrice('depot',s.depot)),()=>upgradeStation('depot'),stationPrice('depot',s.depot),s.depot>=20);
 const vis=section(root,'Производственная площадка');railVisual(vis,s.trains.find(t=>t.maintenanceUntil>now())||s.trains[0],s,'station');
 const grid=h('div',section(root,'Состояние локомотивов'),undefined,'railGrid');for(let t of s.trains){let c=h('article',grid,undefined,'railCard');h('b',c,model(t));h('small',c,'Техническое состояние '+Math.round(100-t.wear)+'% · Инженерный пакет '+t.overhaul+'/5');progress(c,100-t.wear,100);let status=h('small',c);status.dataset.railOperation=String(t.uid);let cost=repairCost(t,s);affordable(c,'Ремонт · '+money(cost)+' · '+time(serviceTime(t,s)),()=>repairTrain(t.uid),cost,t.status==='running'||t.maintenanceUntil>now()||t.wear<=0||busyBays(s)>=repairSlots(s));let price=overhaulPrice(t);affordable(c,t.overhaul>=5?'Инженерный стандарт достигнут':'Модернизировать · '+money(price),()=>overhaul(t.uid),price,s.stationLevel<5||t.overhaul>=5||t.status==='running'||t.maintenanceUntil>now());b(c,'Осмотреть состав',()=>{selected=t.uid;activeTab='fleet';render()})}refreshRailOperations(s);
}
function networkPage(root,s){
 const panel=section(root,'Живая карта направлений');p(panel,'Открытые станции выделены светом. Движение поездов соответствует времени настоящих рейсов, а не декоративной случайной анимации. Списки учитывают весь парк. Поворачивай карту мышью или одним пальцем, масштабируй колесом или двумя пальцами.');let host=h('div',panel,undefined,'railVisual railNetworkHost');host.style.cssText='height:clamp(280px,52vh,600px);overflow:hidden;border-radius:12px;background:#486454';let req=++networkRequest;
 import('/railway-network-3d.js?v=20261222-rail-v11').then(m=>{if(req!==networkRequest||!host.isConnected)return;networkView=m.mountNetwork(host,s,ROUTES)}).catch(e=>{h('p',host,'3D-карта недоступна на этом устройстве. Статус рейсов указан ниже.');console.warn(e)});
 let row=h('div',panel,undefined,'railActions');b(row,'↶ Влево',()=>networkView?.rotate(-.35));b(row,'↷ Вправо',()=>networkView?.rotate(.35));b(row,'Наклон ↑',()=>networkView?.rotate(0,.14));b(row,'Наклон ↓',()=>networkView?.rotate(0,-.14));b(row,'−',()=>networkView?.zoom(.12));b(row,'+',()=>networkView?.zoom(-.12));b(row,'Сброс камеры',()=>networkView?.reset());b(row,'Диспетчерская',()=>{activeTab='dispatch';render()});let grid=h('div',section(root,'Все составы'),undefined,'railGrid');for(let t of s.trains){let c=h('article',grid,undefined,'railCard');h('b',c,model(t)+' · №'+t.uid);let d=h('small',c);d.dataset.railOperation=String(t.uid);let meter=h('progress',c);meter.max=100;meter.dataset.railProgressTrain=String(t.uid);b(c,'К составу',()=>{selected=t.uid;activeTab='fleet';render()})}refreshRailOperations(s)
}
function refreshRailOperations(s){if(!screen)return;let ts=now();for(let x of screen.querySelectorAll('[data-rail-operation]')){let t=owned(s,Number(x.dataset.railOperation));if(!t)continue;x.textContent=t.status==='running'?'В пути → '+ROUTES[t.route][0]+' · '+time(t.eta-ts):t.maintenanceUntil>ts?'Ремонт · '+time(t.maintenanceUntil-ts):t.pending?'Ожидает места для выручки':!trained(s,t)?'Нужен машинист':'На станции · '+ROUTES[t.route][0]}
 for(let x of screen.querySelectorAll('[data-rail-progress-train]')){let t=owned(s,Number(x.dataset.railProgressTrain));x.value=t?.status==='running'?Math.max(0,Math.min(100,(ts-t.departure)/Math.max(1,t.eta-t.departure)*100)):0}
}

function workersPage(root,s){
 const panel=section(root,'Персонал станции');
 p(panel,'Рабочие улучшают экономику, скорость, автоматизацию и доступность рейсов. На стартовой станции один бесплатный машинист.');
 const grid=h('div',panel,undefined,'railGrid');
 WORKERS.filter(w=>w.id!=='driver').forEach(w=>{let count=s.workers[w.id]||0,cost=Math.round(w.cost*Math.pow(1.32,count)),card=h('div',grid,undefined,'railCard');h('b',card,w.name+' · '+count+'/20');h('small',card,w.description);affordable(card,count>=20?'Максимум':'Нанять · '+money(cost),()=>hire(w.id),cost,count>=20);let lv=s.workerTraining[w.id]||0;h('small',card,'Квалификация '+lv+'/10 · эффективность ×'+(1+lv*.1).toFixed(2));let price=staffTrainingCost(s,w.id);affordable(card,lv>=10?'Обучение завершено':'Обучить бригаду · '+money(price),()=>trainStaff(w.id),price,lv>=10||!count||s.stationLevel<3)});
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
 ['electric','Электрификация','Электровозы с ур. 1, скоростные с ур. 5; снижает расходы и ускоряет каждый электрический рейс',10,1500]
 ];
 const grid=h('div',panel,undefined,'railGrid');
 settings.forEach(([id,name,description,max,base])=>{let lv=s[id]||0,cost=stationPrice(id,lv),card=h('div',grid,undefined,'railCard');h('b',card,name+' · '+lv+'/'+max);h('small',card,description);progress(card,lv,max);affordable(card,lv>=max?'Максимум':'Улучшить · '+money(cost),()=>upgradeStation(id),cost,lv>=max||(id==='electric'&&s.stationLevel<12))});
}
function exchangePage(root,s){
 const panel=section(root,'Обмен монет усадьбы на ЖД-кредиты');
 p(panel,'Курс: 1 000 обычных монет = 1 ЖД-кредит. Обмен доступен только в одну сторону и сразу сохраняется вместе с усадьбой.');
 p(panel,'На счету усадьбы: '+fmt(farm.coins)+' монет. Железнодорожная валюта: '+money(s.credits)+'.');
 const actions=h('div',panel,undefined,'railActions');
 [100000,500000,1000000,10000000].forEach(value=>b(actions,fmt(value)+' монет → '+fmt(value/1000)+' ЖК',()=>exchange(value),farm.coins<value));
}
let lastPersist=0;
function refreshBalances(s){
 if(!screen)return;const a=idle(s),labels={trips:running(s)+' / '+maxActive(s),balance:money(s.credits),stored:money(s.stored)+' / '+money(totalCapacity(s)),rate:rateText(cps(s))+' ЖК/с (в пути)',summary:'Ручная подготовка: '+fmt(a.loaded)+' ед. · выручка перевозок '+money(a.profit)+' · подготовка ×'+multiplier(s).toFixed(2),manual:'Подготовить '+GOODS[selectedCargo][0]+' · +'+clickValue(s)+' ед.'};
 screen.querySelectorAll('[data-rail-live]').forEach(e=>{if(labels[e.dataset.railLive]!==undefined)e.textContent=labels[e.dataset.railLive]});
 screen.querySelectorAll('[data-rail-live=manual]').forEach(e=>e.disabled=supplyRate(s,selectedCargo)<=0||(s.cargo[selectedCargo]||0)>=supplyCap(s,selectedCargo));screen.querySelectorAll('[data-rail-goods]').forEach(e=>{let k=e.dataset.railGoods;e.textContent=fmt(Math.floor(s.cargo[k]||0))+' / '+fmt(supplyCap(s,k))+' ед.'});screen.querySelectorAll('[data-rail-dispatch]').forEach(e=>{let t=owned(s,Number(e.dataset.railDispatch));if(t)e.disabled=!readyTrain(s,t)});screen.querySelectorAll('[data-rail-unit]').forEach(e=>{let d=industries.find(d=>d.id===e.dataset.railUnit),q=buyQuote(s,d);e.textContent=s.stationLevel<d.unlock?'Станция ур. '+d.unlock:a.buildings[d.id]>=INDUSTRY_CAP?'Максимум':q.count?'Улучшить ×'+q.count+' · '+money(q.cost):'Недостаточно ЖК';e.disabled=s.stationLevel<d.unlock||!q.count||s.credits<q.cost});
 screen.querySelectorAll('[data-rail-cost]').forEach(e=>e.disabled=e.dataset.railLocked==='1'||s.credits<Number(e.dataset.railCost));
 screen.querySelectorAll('[data-station-buy]').forEach(e=>e.disabled=s.stationLevel>=30||s.credits<stationPrice('stationLevel',s.stationLevel));
 screen.querySelectorAll('[data-rail-collect]').forEach(e=>e.disabled=s.stored<1);screen.querySelectorAll('[data-rail-manager]').forEach(e=>e.disabled=a.manager||s.stationLevel<3||s.credits<5000);
}
function updateLive(){
 if(!screen||screen.hidden)return;
 const s=state(),old=s.trains.map(t=>t.status+':'+t.maintenanceUntil).join('|')+'|'+s.totalTrips;
 sync();
 if(now()-lastPersist>=15000){lastPersist=now();persist()}
 if(old!==s.trains.map(t=>t.status+':'+t.maintenanceUntil).join('|')+'|'+s.totalTrips){persist();if(['dispatch','contracts','depot'].includes(activeTab)||activeTab==='fleet'&&screen.querySelector('.railPreviewLabel')?.dataset.railOwnView==='1'){render();return}}
 refreshBalances(s);networkView?.update(s);refreshRailOperations(s);
 screen.querySelectorAll('.railTicker').forEach(e=>{let t=owned(s,Number(e.dataset.train));if(!t)return;e.textContent=e.dataset.kind==='dispatch'?'🛤 В пути: '+time(t.eta-now()):'Локомотив №'+t.model+' · '+(t.status==='running'?'В пути, осталось '+time(t.eta-now()):'В депо')+' · износ '+Math.round(t.wear||0)+'%'})
}
css();createSign();
window.tankFarmRailway={open,close,render,unlockLevel:RAILWAY_UNLOCK_LEVEL,isUnlocked:railwayUnlocked,
 devGetCredits(){return farm.railway?.credits??150},
 devSetCredits(value){
  if(!window.__TANKFARM_DEV_ALLOWED__||location.hostname!=='tankfarm-staging.cvote3.workers.dev'||!devSnapshot)throw Error('Сначала включите песочницу разработчика');
  const amount=Math.floor(Number(value));
  if(!Number.isSafeInteger(amount)||amount<0||amount>1000000000000)throw Error('ЖК: укажите число от 0 до 1 000 000 000 000');
  state().credits=amount;
  render(); // Only changes the staging sandbox copy, never saves to cloud.
  return state().credits;
 }
};
setInterval(()=>{createSign();updateLive()},1000);
})();
