'use strict';
// Only the separately deployed staging Worker sets this flag. The production hostname
// is explicitly excluded, even if this file is copied by accident.
(function(){
if(!window.__TANKFARM_DEV_ALLOWED__ || location.hostname!=='tankfarm-staging.cvote3.workers.dev')return;
let opened=false,devTrophyCountry=0,devTrophyIndex=0,devArchGroup=0,devArchIndex=0;
const copy=v=>JSON.parse(JSON.stringify(v));
const initialState=()=>({data:copy(data),farm:copy(farm)});
let snapshot=null;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(v)||min)));
const style=document.createElement('style');
style.textContent=`
#tfDevToggle{position:fixed;right:14px;bottom:14px;z-index:2147483645;background:#9c6322;color:white;font-weight:700;box-shadow:0 6px 25px #000b}
#tfDevPanel{position:fixed;right:12px;bottom:65px;z-index:2147483646;width:min(410px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;background:#20251d;border:2px solid #d5ab59;border-radius:14px;box-shadow:0 8px 40px #000d;padding:15px;color:#f4eedc;font:14px system-ui}
#tfDevPanel[hidden]{display:none}
#tfDevPanel h3{margin:0 0 8px;font-size:19px;color:#ffda8b}
#tfDevPanel p{margin:8px 0}
#tfDevPanel .devline{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:9px 0}
#tfDevPanel label{display:block;color:#eadba9;margin:6px 0}
#tfDevPanel input,#tfDevPanel select{flex:1;min-width:105px;width:100%;padding:8px;background:#10160e;color:#fff;border:1px solid #617652}
#tfDevPanel button{padding:9px 11px;background:#3c5431;color:#fff;border:1px solid #789363}
#tfDevPanel button:disabled{opacity:.5;cursor:default}
#tfDevPanel .devwarning{background:#5b3519;padding:9px;border-radius:9px;color:#fff2cc}
#tfDevPanel .devexit{background:#8c3434}
#tfDevPanel .devmuted{color:#bac6ad;font-size:12px}
`;
document.head.append(style);
const toggle=document.createElement('button');toggle.id='tfDevToggle';toggle.textContent='🛠 Разработчик';document.body.append(toggle);
const panel=document.createElement('aside');panel.id='tfDevPanel';panel.hidden=true;panel.setAttribute('aria-label','Инструменты разработчика — только тестовая среда');document.body.append(panel);
function node(parent,tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el}
function line(parent){const d=node(parent,'div');d.className='devline';return d}
function input(parent,value,min,max){const e=node(parent,'input');e.type='number';e.value=String(value);e.min=String(min);e.max=String(max);e.step='1';return e}
function choose(parent,arr){const s=node(parent,'select');for(const x of arr){const o=node(s,'option',String(x));o.value=String(x)}return s}
function button(parent,text,fn,active=true){const b=node(parent,'button',text);b.disabled=!active;b.onclick=()=>{try{fn()}catch(e){alert('Ошибка тестового инструмента: '+e.message)}};return b}
function headline(text){node(panel,'h4',text).style.margin='16px 0 5px'}
function refresh(){
  try{updateHUD();render();if(!$('farm').hidden)renderFarm();if(!$('world').hidden)refreshZones()}catch(e){console.error('Dev preview refresh:',e)}
  if(opened)draw();
}
function activate(){
 if(devSnapshot)return;
 snapshot=initialState();
 devSnapshot=snapshot;
 devAllBuildings=false;
 renderDevBadge();
 refresh();
}
function restore(){
 if(!snapshot)return;
 data=copy(snapshot.data);farm=copy(snapshot.farm);
 snapshot=null;devSnapshot=null;devAllBuildings=false;window.TFBirthday?.previewEnd();
 window.TFDailyVisit?.previewStreak(null);window.TFDailyVisit?.previewDate(null);window.tankFarmSeasonalDev?.resetDate();window.tankFarm2Beta?.timePreview?.reset();window.TFFestivals?.refresh();
 renderDevBadge();
 window.TFDevCalendar.refresh();
}
// Calendar simulation may only touch the in-memory developer sandbox.
window.TFDevCalendar={activate(){if(!devSnapshot)activate();return !!devSnapshot},refresh(){refresh();window.tankFarm2Beta?.refreshCalendar?.();window.TFNetwork?.refreshCalendar?.()}};
function ensureActive(){if(!devSnapshot)throw Error('Сначала включите безопасный режим проверки')}
function setLevel(n){
 ensureActive();const levelNumber=clamp(n,1,10000);
 const xp=levelNumber===1?0:Math.ceil(10.052331033722023*Math.pow(levelNumber-1,1/.65))+1;
 farm.xp=xp;
}
function setHouse(n){ensureActive();farm.house=clamp(n,1,150)}
function fillInterior(){
 ensureActive();farm.rooms??={};const stage=houseStage(farm.house),room=farm.rooms[stage.t]??={};
 for(const item of interiorItems())room[item]=stage.step+1;
}
function openAll(){
 ensureActive();
 devAllBuildings=true;
 farm.coins=1000000000;setLevel(10000);setHouse(150);farm.territoryExpanded=true;
 farm.construction??={};for(const name of constructionOrder)farm.construction[name]={done:buildSpec(name).steps,end:0};
 farm.build??={};for(const f of factories)farm.build[f[0]]=true;
 farm.plots??=[];while(farm.plots.length<20)farm.plots.push(null);
 farm.trees??=[];while(farm.trees.length<20)farm.trees.push(null);
 farm.stock??={};for(const item of [...crops,...trees,...ores,...factories.map(x=>x[2])])farm.stock[item]=100000;
 farm.seeds??={};crops.forEach((_,i)=>farm.seeds['c'+i]=100);trees.forEach((_,i)=>farm.seeds['t'+i]=100);
 farm.livestockBought??={};animals.forEach((_,i)=>farm.livestockBought[i]=20);
 farm.travelUnlocks??={};farm.rooms??={};
 for(let h=1;h<=150;h+=5){const stage=houseStage(h);const room=farm.rooms[stage.t]??={};for(const name of furnishings.slice(0,3+stage.t))room[name]=5}
 fillInterior();
}
function fakeReward(value){
 ensureActive();farm.mail??=[];farm.mail.unshift({title:'ТЕСТОВАЯ награда разработчика',fxp:clamp(value,1,1000000),coins:0,claimed:false});
}
function fakeTankBattle(){
 ensureActive();const name='Тестовый танк разработчика';let tank=data.find(t=>t.vehicle==='staging-dev-tank');
 if(!tank){tank={id:'staging-dev-tank',name,nation:'СССР',tier:'10',role:'ТТ',vehicle:'staging-dev-tank',sharedGoals:true,modes:[Array(10).fill(null),[],[]],details:{},replayIds:[[],[],[]],reward100k:0,reward10kXp:0,reward10kDamage:0};data.push(tank)}
 const index=tank.modes[1].length,id='staging-dev-'+index;
 tank.modes[1].push(120000);tank.details[index]={xp:12500,damage:15500,id,net:120000};tank.replayIds[1].push(id);
 checkTankGoals();
 expanded[tank.id]=true;
}
function renderDevBadge(){toggle.textContent=devSnapshot?'🛠 ТЕСТ • ПЕСОЧНИЦА':'🛠 Разработчик'}
function draw(){
 panel.replaceChildren();
 node(panel,'h3','🛠 Панель разработчика');
 node(panel,'p','ТОЛЬКО ТЕСТОВАЯ ВЕРСИЯ').className='devwarning';
 const status=node(panel,'p',devSnapshot?'🟢 Песочница включена — изменения НЕ сохраняются в аккаунте.':'⚪ Песочница выключена — настоящий тестовый прогресс не затрагивается.');
 status.className='devmuted';
 const top=line(panel);
 button(top,devSnapshot?'Сбросить тестовые изменения':'Включить безопасный режим',()=>{if(devSnapshot)restore();else activate()});
 button(top,'Закрыть панель',()=>{opened=false;panel.hidden=true});
 button(line(panel),window.tankFarm2Beta?.isOpen?.()?'Открыть старую версию 1.0':'Вернуться в TankFarm 2.0',()=>{if(window.tankFarm2Beta?.isOpen?.())window.tankFarm2Beta.openLegacyForDev?.();else window.tankFarm2Beta?.open?.();draw()});
 headline('🎂 День рождения · персональный предпросмотр');
 button(line(panel),'🎁 Ферма arrrrrrrrimchik — 19 января',()=>{if(!devSnapshot)activate();opened=false;panel.hidden=true;window.TFBirthday?.previewStart()});
 if(window.TFBirthday?.isPreview())button(line(panel),'Выйти из предпросмотра дня рождения',()=>{window.TFBirthday?.previewEnd();restore()});
 node(panel,'small','Имитация входа в аккаунт получателя. Используется только копия твоей фермы; настоящий аккаунт не открывается.').className='devmuted';
 headline('🔥 Серия входов — только предпросмотр');
 const streakRow=line(panel),streakInput=input(streakRow,150,1,Number.MAX_SAFE_INTEGER);
 button(streakRow,'Показать',()=>window.TFDailyVisit?.previewStreak(streakInput.value));button(streakRow,'Сбросить',()=>window.TFDailyVisit?.previewStreak(null));
 const presets=line(panel);for(const n of [1,5,20,60,150,365])button(presets,String(n),()=>{streakInput.value=n;window.TFDailyVisit?.previewStreak(n)});
 headline('📅 Ежедневный календарь · тест дня');
 const dailyRow=line(panel),dailyDate=node(dailyRow,'input');dailyDate.type='date';dailyDate.value=new Date(Date.now()+4*3600000).toISOString().slice(0,10);dailyDate.setAttribute('aria-label','Дата календаря наград');
 button(dailyRow,'Открыть день',()=>{if(!window.TFDailyVisit?.previewDate(dailyDate.value))throw Error('Выберите корректный день');opened=false;panel.hidden=true});
 button(dailyRow,'Открыть календарь',()=>{window.TFDailyVisit?.open();opened=false;panel.hidden=true});
 button(dailyRow,'Сбросить просмотр',()=>window.TFDailyVisit?.previewDate(null));
 node(panel,'small','Нажимайте на любой день прямо в календаре: награда начислится и бонус заработает в песочнице. Реальная серия и сохранение не изменятся.').className='devmuted';
 headline('Экспериментальные механики');node(panel,'small','Логистика обязательна для рынка и производства.').className='devmuted';
 for(const [key,title] of [['projects','Глобальные проекты'],['journal','Летопись']]){
  const row=line(panel);const check=node(row,'input');check.type='checkbox';check.style.flex='0 0 24px';check.style.minWidth='24px';check.checked=window.TFNetwork?.enabled(key)??true;node(row,'span',title);check.onchange=()=>window.TFNetwork?.setFeature(key,check.checked);
 }
 headline('🌗 Время суток на карте');
 const visualClock=window.tankFarm2Beta?.timePreview;
 if(visualClock){
  const cur=visualClock.status();
  node(panel,'p','Освещение: '+cur.time+(cur.simulated?' • тестовое время':' • время устройства')+' · фонари '+Math.round(cur.night*100)+'%').className='devmuted';
  const clockRow=line(panel),clockInput=node(clockRow,'input');clockInput.type='time';clockInput.step='60';clockInput.value=cur.time;clockInput.setAttribute('aria-label','Время суток для карты');
  const applyClock=minutes=>{if(!visualClock.set(minutes))throw Error('Некорректное время');draw()};
  button(clockRow,'Применить',()=>{let [h,m]=clockInput.value.split(':').map(Number);if(!clockInput.value)throw Error('Укажите часы и минуты');applyClock(h*60+m)});
  const quick=line(panel);for(const [label,mins] of [['🌅 Рассвет 06:30',390],['☀ День 12:00',720],['🌇 Закат 19:30',1170],['🌙 Ночь 23:00',1380]])button(quick,label,()=>applyClock(mins));
  button(line(panel),'Вернуть время устройства',()=>{visualClock.reset();draw()});
  node(panel,'p','Меняется только освещение карты. Таймеры роста, операции, рейсы и календарь не ускоряются.').className='devmuted';
 }else node(panel,'p','Карта усадьбы ещё загружается.').className='devmuted';
 headline('📅 Календарь проверки событий');
 const calendar=window.tankFarmSeasonalDev;
 if(calendar){
  const current=calendar.status();
  node(panel,'p','Текущее время UTC+4: '+current.date+(current.simulated?' • тестовая дата':' • реальное время')).className='devmuted';
  const dateRow=line(panel),dateField=node(dateRow,'input');
  dateField.type='datetime-local';dateField.value=current.inputDate;dateField.style.minWidth='180px';
  button(dateRow,'Проверить дату',()=>{
   if(!devSnapshot)activate();
   if(!calendar.setDate(dateField.value))throw Error('Выберите корректную дату');
   draw();
  });
  button(line(panel),'↩ Вернуть реальное время',()=>{calendar.resetDate();window.TFFestivals?.refresh();draw()});
  const festivals=window.TFFestivals;
  const eventRow=line(panel),pick=node(eventRow,'select');
  const testYear=node(eventRow,'input');testYear.type='number';testYear.min='2026';testYear.max='2100';testYear.value=current.simulated?current.inputDate.slice(0,4):'2027';testYear.title='Год события';const updateChoices=()=>{pick.replaceChildren();let y=Number(testYear.value)||2027;const choices=[{name:'Новый год',date:'12-18'},{name:'Купидон',date:'02-14'},...(festivals?.devDates?.(y)||[])];for(const entry of choices){const option=node(pick,'option',entry.name);option.value=entry.date}};updateChoices();testYear.onchange=updateChoices;
  button(eventRow,'Открыть праздник',()=>{const value=pick.value;if(!devSnapshot)activate();calendar.setDate((value.startsWith('12')?Number(testYear.value)-1:Number(testYear.value))+'-'+value+'T12:00');festivals?.refresh();opened=false;panel.hidden=true;});
  const fstatus=festivals?.devStatus();
  if(fstatus){node(panel,'p',fstatus.name+' · '+fstatus.done+' / '+fstatus.total).className='devmuted';
   button(line(panel),'Пройти уровень / заказ (тест)',()=>{ensureActive();if(!festivals.devSkip())throw Error('Все уровни пройдены');refresh()},!!devSnapshot&&fstatus.done<fstatus.total);
   button(line(panel),'Сбросить праздник (тест)',()=>{ensureActive();festivals.devReset();refresh()},!!devSnapshot);}
  node(panel,'p','Выбор даты автоматически включает песочницу; при выходе вернётся реальная дата.').className='devmuted';
 }else node(panel,'p','События ещё загружаются.').className='devmuted';
 headline('💘 Купидон · проверка уровней');
 const cupid=window.tankFarmSeasonalDev;
 if(cupid?.cupidStatus){
  const progress=cupid.cupidStatus();
  node(panel,'p','Уровень '+progress.level+' / 20'+(progress.medal?' • 🏅 Медаль получена':'')+(progress.active?' • событие активно':' • установи 14 февраля в календаре')).className='devmuted';
  button(line(panel),'⏭️ Пропустить текущий уровень Купидона',()=>{
   ensureActive();
   if(!cupid.skipCupidLevel())throw Error('Для пропуска установите 14 февраля и убедитесь, что все 20 уровней ещё не пройдены');
   refresh();
  },!!devSnapshot&&progress.active&&!progress.medal);
  node(panel,'p','Пропускается один уровень. На 20-м уровне выдаётся тестовая медаль. Только в песочнице.').className='devmuted';
 }else node(panel,'p','Ивент Купидона ещё не загрузился.').className='devmuted';
 if(!devSnapshot){node(panel,'p','Чтобы пропускать уровни, сначала включите безопасный режим проверки.').className='devmuted';return}
 headline('Уровень усадьбы');
 let l=line(panel),lv=input(l,level(),1,10000);
 button(l,'Установить',()=>{setLevel(lv.value);refresh()});
 headline('Дом и интерьер');
 let h=line(panel),house=input(h,farm.house,1,150);
 button(h,'Установить дом',()=>{setHouse(house.value);refresh()});
 let hv=line(panel),houses=node(hv,'select');for(let i=1;i<=150;i++){const o=node(houses,'option',i+' • '+houseStage(i).name);o.value=String(i)}houses.value=String(farm.house);
 button(hv,'Показать дом',()=>{setHouse(houses.value);opened=false;panel.hidden=true;refresh();if(!window.tankFarm2Beta?.isOpen?.())window.tankFarm2Beta?.open?.();window.tankFarm2Beta?.navigate?.('Дом')});
 button(line(panel),'Улучшить весь интерьер текущего дома',()=>{fillInterior();refresh()});
 headline('Детективное бюро · проверка модели');
 const bureauRow=line(panel),bureauInput=input(bureauRow,Math.max(1,Math.min(6,Number(farm.detective?.level)||1)),1,6);
 button(bureauRow,'Уровень бюро',()=>{ensureActive();if(level()<400)setLevel(400);(farm.detective??={}).level=clamp(bureauInput.value,1,6);window.tankFarm2Beta?.refresh?.();refresh()});
 node(panel,'p','Просмотр всех шести внешних и внутренних этапов. Для проверки дел недели воспользуйтесь календарём выше.').className='devmuted';
 headline('Валюта и материалы');
 let c=line(panel),coins=input(c,farm.coins,0,1000000000);
 button(c,'Установить монеты',()=>{farm.coins=clamp(coins.value,0,1000000000);refresh()});
 headline('🚂 Железная дорога · ЖК');
 const railway=window.tankFarmRailway;
 if(railway){
  node(panel,'p','Сейчас: '+Math.floor(railway.devGetCredits()).toLocaleString('ru-RU')+' ЖК • только в песочнице').className='devmuted';
  const lineRail=line(panel),creditInput=input(lineRail,1000000,0,1000000000000);
  button(lineRail,'➕ Выдать ЖК',()=>{ensureActive();const amount=Number(creditInput.value);if(!Number.isSafeInteger(amount)||amount<0||amount>1000000000000)throw Error('Неверное количество ЖК');railway.devSetCredits(railway.devGetCredits()+amount);refresh()});
  button(line(panel),'Установить ЖК точно',()=>{ensureActive();railway.devSetCredits(creditInput.value);refresh()});
  button(line(panel),'💳 Выдать 1 000 000 000 ЖК',()=>{ensureActive();railway.devSetCredits(railway.devGetCredits()+1000000000);refresh()});
 }else node(panel,'p','Железная дорога ещё загружается.').className='devmuted';
 let stockline=line(panel),resource=choose(stockline,[...new Set([...crops,...trees,...ores,...factories.map(x=>x[2]),...Object.keys(farm.stock||{})])]);
 const qty=input(stockline,10000,0,100000000);
 button(stockline,'Выдать ресурс',()=>{farm.stock??={};farm.stock[resource.value]=(farm.stock[resource.value]||0)+clamp(qty.value,0,100000000);refresh()});
 headline('Разблокировка и награды');
 button(line(panel),'🔓 Открыть ВСЁ: здания, растения, животных и дом',()=>{openAll();refresh()});
 let rw=line(panel),amount=input(rw,10,1,1000000);
 button(rw,'📩 Выдать письмо с опытом',()=>{fakeReward(amount.value);refresh()});
 button(line(panel),'🎯 Создать тестовый бой: серебро + опыт + урон',()=>{fakeTankBattle();refresh()});
 button(line(panel),'🧹 Очистить тестовый прогресс и начать сначала',()=>{ensureActive();data=[];farm={coins:3000,xp:0,house:1,plots:[null,null],stock:{},mail:[],paid:{},jobs:[],build:{},decor:[],trees:[],lastAid:0,nick:boundTankNickname};devAllBuildings=false;refresh()});
 headline('Трофеи и археологические находки');
 function options(select,values,index){select.replaceChildren();values.forEach((v,i)=>{let o=node(select,'option',v);o.value=String(i)});select.value=String(Math.max(0,Math.min(index,values.length-1)))}
 node(panel,'label','Страна путешествия');
 const tc=node(line(panel),'select'),ti=node(line(panel),'select');
 options(tc,countries,devTrophyCountry);options(ti,trophyNames[devTrophyCountry],devTrophyIndex);
 tc.onchange=()=>{devTrophyCountry=Number(tc.value);devTrophyIndex=0;options(ti,trophyNames[devTrophyCountry],0)};ti.onchange=()=>devTrophyIndex=Number(ti.value);
 function giveTrophy(all,display){ensureActive();let c=countries[devTrophyCountry],names=all?trophyNames[devTrophyCountry]:[trophyNames[devTrophyCountry][devTrophyIndex]],owned=(farm.travelTrophies??={})[c]??={};for(let n of names)owned[n]=Math.max(1,Number(owned[n])||0);if(display){let shelf=(farm.trophyDisplay??={})[c]||[];farm.trophyDisplay[c]=[...new Set([...shelf,...names])].slice(0,10)}refresh()}
 let tr=line(panel);button(tr,'Выдать трофей',()=>giveTrophy(false,false),!!devSnapshot);button(tr,'Выдать и выставить',()=>giveTrophy(false,true),!!devSnapshot);
 button(line(panel),'Выдать и выставить все 10 этой страны',()=>giveTrophy(true,true),!!devSnapshot);
 node(panel,'label','Категория раскопок');
 const ac=node(line(panel),'select'),ai=node(line(panel),'select');options(ac,archGroups.map(g=>g[0]),devArchGroup);options(ai,archGroups[devArchGroup][1],devArchIndex);
 ac.onchange=()=>{devArchGroup=Number(ac.value);devArchIndex=0;options(ai,archGroups[devArchGroup][1],0)};ai.onchange=()=>devArchIndex=Number(ai.value);
 function giveArtifact(all,display){ensureActive();let names=all?archGroups[devArchGroup][1]:[archGroups[devArchGroup][1][devArchIndex]];farm.collection??={};farm.archSeen??={};for(let n of names){farm.collection[n]=Math.max(1,Number(farm.collection[n])||0);farm.archSeen[n]=true}if(display){let key=String(devArchGroup),shelf=(farm.trophyArtifactDisplay??={})[key]||[];farm.trophyArtifactDisplay[key]=[...new Set([...shelf,...names])].slice(0,10)}refresh()}
 let ar=line(panel);button(ar,'Выдать находку',()=>giveArtifact(false,false),!!devSnapshot);button(ar,'Выдать и выставить',()=>giveArtifact(false,true),!!devSnapshot);
 button(line(panel),'Выдать и выставить все 10 находок категории',()=>giveArtifact(true,true),!!devSnapshot);
 node(panel,'p','Выданные предметы видны в трофейной; археологические находки также открываются в библиотеке. Только в песочнице.').className='devmuted';
 headline('🎄 Новогодний ивент 2027');
 const holiday=window.tankFarmHolidayPreview;
 if(holiday){
  const progress=holiday.status();
  node(panel,'p','Ёлка: '+progress.level+' / 20'+(progress.completed?' • 🏅 Медаль получена':'')).className='devmuted';
  button(line(panel),'✅ Выполнить текущий уровень ёлки',()=>{
   ensureActive();
   if(!holiday.completeLevel())throw Error('Этот уровень уже завершён или новогодний ивент не активен');
   refresh();
  },!progress.completed);
  button(line(panel),'🔄 Начать новогодний ивент заново',()=>{
   ensureActive();
   if(!confirm('Сбросить ёлку с 1 уровня только в тестовой песочнице?'))return;
   holiday.reset();refresh();
  });
  node(panel,'p','Открой ёлку на карте: внутри есть отдельные кнопки выполнения каждого задания и мини-игры. Все изменения пропадут после выхода из песочницы.').className='devmuted';
 }else node(panel,'p','Сначала открой игровую страницу с новогодним ивентом.').className='devmuted';
 headline('Выход');
 button(line(panel),'⛔ Выйти без сохранения и вернуть исходное',()=>restore()).className='devexit';
 node(panel,'p','Режим разработчика существует только на staging. Любые изменения автоматически отменяются после выхода или обновления страницы.').className='devmuted';
}
toggle.addEventListener('click',()=>{opened=!opened;panel.hidden=!opened;if(opened)draw()});
renderDevBadge();
})();
