(function(){
'use strict';
// Every December 11 — January 10 in UTC+4. The season is named for January's year.
const holidayNow=()=>window.tankFarmEventNow?.()??Date.now();
const localClock=()=>new Date(holidayNow()+4*3600000);
const seasonYear=()=>{const t=localClock();return t.getUTCMonth()===11?t.getUTCFullYear():t.getUTCFullYear()-1};
const eventYear=()=>seasonYear()+1;
const start=()=>Date.parse(seasonYear()+'-12-11T00:00:00+04:00');
const end=()=>Date.parse(eventYear()+'-01-11T00:00:00+04:00');
const active=()=>holidayNow()>=start()&&holidayNow()<end();
const $id=id=>document.getElementById(id);
const h=(tag,value,parent,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=String(value);if(parent)parent.append(e);if(cls)e.className=cls;return e};
const click=(parent,label,fn)=>{const b=h('button',label,parent);b.type='button';b.onclick=fn;return b};
let playerNickname='',eventTab='tasks',seenSnowState=null;
const initialSeason=()=>({level:1,stages:{},productTotals:{},completed:false,medal:false});
const storage=()=>{
 farm.newYearSeasons??={};
 const y=String(seasonYear());
 // Preserve progress from the original December 2026 / January 2027 event.
 if(y==='2026'&&farm.newYear2027&&!farm.newYearSeasons[y])farm.newYearSeasons[y]=farm.newYear2027;
 return farm.newYearSeasons[y]??=(initialSeason());
};
const medalYears=()=>{
 const years=Object.entries(farm.newYearSeasons||{}).filter(([,v])=>v?.medal).map(([y])=>Number(y)+1);
 if(farm.newYear2027?.medal&&!years.includes(2027))years.push(2027);
 return years.sort((a,b)=>a-b);
};
function earningMultiplier(){return medalYears().length?1.01:1}
function totalCrops(){return Object.entries(farm.harvested||{}).filter(([k])=>crops.includes(k)).reduce((n,[k,v])=>n+Number(v||0),0)}
function sourceValue(task){
 if(task.kind==='crop')return task.name==='*'?totalCrops():Number(farm.harvested?.[task.name]||0);
 if(task.kind==='tree')return Number(farm.harvested?.[task.name]||0);
 return Number(storage().productTotals?.[task.name]||0);
}
function options(){
 const l=level();
 // The developer sandbox unlocks exclusive species for inspection; it must not
 // make them eligible as seasonal assignments for a low-level player.
 const available=crops.filter((name,i)=>{
  if(exCrop.has(i))return !!farm.travelUnlocks?.[name]&&!!farm.seeds?.['c'+i];
  return cropInfo(i).unlock<=l;
 });
 const opts=available.map(name=>({kind:'crop',name,label:'Собрать: '+name}));
 if(l>=50&&(farm.trees||[]).some(Boolean)&&zoneOpen('Сад')){
  const grown=(farm.trees||[]).filter(Boolean).map(t=>t.i);
  opts.push(...trees.filter((name,i)=>grown.includes(i)&&(
   exTree.has(i)?!!farm.travelUnlocks?.[name]:treeInfo(i).unlock<=l
  )).map(name=>({kind:'tree',name,label:'Собрать плоды: '+name})));
 }
 if(l>=30&&zoneOpen('Животные')&&((farm.animals||[]).length||(farm.livestockUnits||[]).length)){
  const products=new Set([...(farm.animals||[]),...(farm.livestockUnits||[])].filter(v=>
   !exAnimal.has(v.i)||!!farm.travelUnlocks?.[animals[v.i][0]]
  ).map(v=>animals[v.i]?.[1]).filter(Boolean));
  for(const name of products)opts.push({kind:'product',name,label:'Получить продукцию: '+name});
 }
 if(l>=200&&zoneOpen('Производство')&&Object.values(farm.build||{}).some(Boolean)){
  const built=factories.filter(([name])=>farm.build[name]).map(([,input,out])=>out);
  for(const name of built)opts.push({kind:'product',name,label:'Изготовить: '+name});
 }
 // Wheat must always be available to a level-1 player, even without seeds in stock.
 return opts.length?opts:[{kind:'crop',name:'Пшеница',label:'Собрать: Пшеница'}];
}
function questSelection(n){
 const opts=options(),rotation=seasonYear()-2026,mod=(a,b)=>((a%b)+b)%b;
 const wheat=opts.find(o=>o.kind==='crop'&&o.name==='Пшеница')||opts[0],carrot=opts.find(o=>o.kind==='crop'&&o.name==='Морковь');
 const first=rotation===0&&n===1?wheat:opts[mod(n*3+rotation,opts.length)];
 const others=opts.filter(o=>o.kind!==first.kind||o.name!==first.name);
 const second=rotation===0&&n===1&&carrot?carrot:others.length?others[mod(n*7+rotation*2+1,others.length)]:{kind:'crop',name:'*',label:'Собрать любые открытые культуры'};
 return [first,second];
}
function makeQuest(o,n,i){
 return {kind:o.kind,name:o.name,label:o.label,goal:n===1?(o.name==='*'?100:100):
 Math.round((70+n*35)*(o.kind==='product'?.65:1))+(i*10),base:sourceValue(o),claimed:false};
}
function makeStage(n){
 const tasks=questSelection(n).map((o,i)=>makeQuest(o,n,i));
 let games=n===1?[]:n<5?['word','simon']:n<8?['word','pairs','simon']:n<12?['simon','math','word']:n<16?['pairs','math','word','simon']:['word','simon','pairs','math'];
 if(games.length&&seasonYear()!==2026){const r=((seasonYear()-2026)%games.length+games.length)%games.length;games=[...games.slice(r),...games.slice(0,r)]}return {tasks,games,done:{},started:holidayNow()};
}
function stageState(){
 const event=storage(),n=Math.max(1,Math.min(20,event.level||1));
 const stage=event.stages[n]??=(makeStage(n));
 // Existing saved levels may contain inaccessible exclusive crops from the old
 // sandbox-unlock bug. Repair unclaimed assignments without resetting the event.
 const allowed=options(),available=new Set(allowed.map(o=>o.kind+':'+o.name));
 const selection=questSelection(n);
 stage.tasks.forEach((task,i)=>{
  if(task.claimed||task.name==='*'||available.has(task.kind+':'+task.name))return;
  stage.tasks[i]=makeQuest(selection[i],n,i);
 });
 if(!stage.sequentialV2){
  // Existing event progress remains, but every still-locked task starts
  // counting only once its preceding decoration is obtained.
  stage.sequentialV2=true;
  let foundOpen=false;
  for(const step of ornamentSteps(stage)){
   if(ornamentDone(stage,step))continue;
   if(step.kind==='task'){
    const task=stage.tasks[step.index];
    task.activated=!foundOpen;
    if(!foundOpen)task.base=sourceValue(task);
   }
   foundOpen=true;
  }
 }
 activateNextOrnament(stage);
 return stage;
}
// The decorating chain is strictly ordered: first ball, second ball, then
// the mini-games (ribbon and all later ornaments) in their listed order.
function ornamentSteps(st){
 return [...st.tasks.map((_,i)=>({kind:'task',index:i})),...st.games.map(game=>({kind:'game',game}))];
}
function ornamentDone(st,step){
 return step.kind==='task'?!!st.tasks[step.index]?.claimed:!!st.done[step.game];
}
function activeOrnament(st){
 return ornamentSteps(st).find(step=>!ornamentDone(st,step))||null;
}
function ornamentUnlocked(st,kind,key){
 const step=activeOrnament(st);
 return !!step&&step.kind===kind&&(kind==='task'?step.index===key:step.game===key);
}
function activateNextOrnament(st){
 const next=activeOrnament(st);
 if(next?.kind==='task'){
  const task=st.tasks[next.index];
  // Begin counting only now; harvesting while a task was locked does not count.
  if(!task.activated){
   task.base=sourceValue(task);task.activated=true;
  }
 }
}
function currentProgress(t){return t.activated?Math.max(0,sourceValue(t)-t.base):0}
function isStageFinished(st){return st.tasks.every(t=>t.claimed)&&st.games.every(g=>st.done[g])}
function finalize(){
 const event=storage(),n=event.level,st=stageState();
 if(event.completed||!isStageFinished(st))return;
 if(n>=20){event.completed=true;event.medal=true;event.bonusAt=holidayNow();event.completedAt=holidayNow();}
 else event.level=n+1;
 save();
}
function rewardTask(t){
 const st=stageState(),index=st.tasks.indexOf(t);
 if(!active()||storage().completed||t.claimed||!ornamentUnlocked(st,'task',index)||currentProgress(t)<t.goal)return;
 t.claimed=true;activateNextOrnament(st);finalize();save();renderFarm();treeOnMap();
}
function rewardGame(type){
 if(!active()||storage().completed)return;
 const st=stageState();
 if(!ornamentUnlocked(st,'game',type)||st.done[type])return;
 st.done[type]=true;activateNextOrnament(st);finalize();save();renderFarm();treeOnMap();
}
// Staging-only holiday preview tools. Require the existing unsaved developer sandbox.
function holidayPreviewAllowed(){
 return window.__TANKFARM_DEV_ALLOWED__===true&&
  location.hostname==='tankfarm-staging.cvote3.workers.dev'&&!!devSnapshot;
}
function previewCompleteTask(index){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const task=stageState().tasks[index];
 if(!task||task.claimed||!ornamentUnlocked(stageState(),'task',index))return false;
 task.claimed=true;activateNextOrnament(stageState());
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewCompleteGame(kind){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const stage=stageState();
 if(!ornamentUnlocked(stage,'game',kind)||stage.done[kind])return false;
 stage.done[kind]=true;activateNextOrnament(stage);
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewFinishStage(){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const stage=stageState();
 // Test-only shortcut still walks the same ordered steps to preserve progress.
 for(const step of ornamentSteps(stage)){
  if(step.kind==='task'){stage.tasks[step.index].claimed=true;}
  else stage.done[step.game]=true;
  activateNextOrnament(stage);
 }
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewResetEvent(){
 if(!holidayPreviewAllowed())return false;
 farm.newYearSeasons??={};farm.newYearSeasons[String(seasonYear())]=initialSeason();
 eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
if(window.__TANKFARM_DEV_ALLOWED__===true&&
 location.hostname==='tankfarm-staging.cvote3.workers.dev'){
 window.tankFarmHolidayPreview={
  completeTask:previewCompleteTask,
  completeGame:previewCompleteGame,
  completeLevel:previewFinishStage,
  reset:previewResetEvent,
  status:()=>({level:storage().level,completed:!!storage().completed,
   medal:!!storage().medal,sandbox:holidayPreviewAllowed()})
 };
}
function ornamentCount(){return Object.values(storage().stages||{}).reduce((n,st)=>n+(st.tasks||[]).filter(t=>t.claimed).length+Object.values(st.done||{}).filter(Boolean).length,0)}
function ornamentSvg(level,complete){
 const count=complete?40:Math.min(40,Math.max(Math.max(1,Math.floor(Number(level)||1)),Math.ceil(ornamentCount()*40/88)));
 const ribbonEarned=complete||Object.values(storage().stages||{}).some(st=>st.done?.simon);
 let out='<ellipse cx="145" cy="277" rx="118" ry="15" fill="#223f39" opacity=".8"/><path d="M142 245V284" stroke="#805139" stroke-width="18"/>';
 for(let i=0;i<5;i++){
  const y=30+i*46,half=38+i*16;
  out+='<path d="M142 '+y+' L'+(142-half)+' '+(y+66)+' Q142 '+(y+50)+' '+(142+half)+' '+(y+66)+'Z" fill="'+['#2a6545','#2f794d','#277044','#3c8a55','#235d42'][i]+'" stroke="#144b39" stroke-width="3"/>';
 }
 out+='<path d="M84 160Q140 182 199 160" stroke="#ffd368" stroke-width="5" fill="none" opacity="'+(ribbonEarned?1:0)+'"/>';
 out+='<path d="M60 212Q145 232 224 206" stroke="#d9514d" stroke-width="6" fill="none" opacity="'+(count>=9?1:0)+'"/>';
 // 40 fixed, non-overlapping ornament sockets arranged evenly across five tiers.
 // Slots are filled center-out and round-robin so early levels decorate the whole tree.
 const socketRows=[
  {y:76,half:27,slots:4},
  {y:110,half:41,slots:6},
  {y:144,half:55,slots:8},
  {y:178,half:70,slots:10},
  {y:212,half:86,slots:12}
 ];
 const rows=socketRows.map(row=>Array.from({length:row.slots},(_,i)=>({
   x:142-row.half+(2*row.half)*(i+.5)/row.slots,
   y:row.y+(i%2===0?-2:2)
 })).sort((a,b)=>Math.abs(a.x-142)-Math.abs(b.x-142)));
 const sockets=[];
 for(let col=0;col<12;col++)for(const row of rows)if(row[col])sockets.push(row[col]);
 for(let i=0;i<Math.min(40,count);i++){
  const {x,y}=sockets[i];
  out+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.6" fill="'+['#f5c644','#da4d4d','#8fd7ef','#e5b9ef'][i%4]+'" stroke="#fff4cc" stroke-width="1"/>';
 }
 if(complete){
  out+='<path d="M142 13L150 31L170 33L155 47L159 66L142 57L125 66L129 47L114 33L134 31Z" fill="#ffe36e" stroke="#fff8b6" stroke-width="3"/>';
  out+='<rect x="57" y="249" width="49" height="32" fill="#d64c4c"/><path d="M81 249V281M57 259H106" stroke="#ffe0a2" stroke-width="6"/>';
  out+='<rect x="170" y="251" width="54" height="30" fill="#567fda"/><path d="M197 251V281M170 263H224" stroke="#ffe0a2" stroke-width="6"/>';
 }
 return '<svg viewBox="0 0 290 295" role="img" aria-label="Новогодняя ёлка, уровень '+level+'">'+out+'</svg>';
}
function showTaskSection(container){
 const event=storage();
 if(event.completed){h('h3','🏆 Все 20 уровней пройдены!',container);h('p','Получены медаль «Новый год '+eventYear()+'» и постоянный бонус +1% к заработку монет.',container);return}
 const st=stageState(),levelNumber=event.level;
 h('p','Уровень '+levelNumber+' из 20. Выполняй доступные тебе задания и получай украшения.',container);
 if(holidayPreviewAllowed()){
  const wrap=h('div',undefined,container,'nyPreviewActions');
  h('p','🛠 Песочница: тестовые задания не расходуют ресурсы и не сохраняются в аккаунте.',wrap);
  const next=click(wrap,'✅ Выполнить все задания и перейти к следующему уровню',()=>previewFinishStage());
  next.className='nyPreviewButton';
 }
 st.tasks.forEach((t,i)=>{
  const card=h('article',undefined,container,'nyQuest');
  const unlocked=ornamentUnlocked(st,'task',i),current=Math.min(t.goal,currentProgress(t));
  h('b',(i===0?'🔴 Шарик':'🔵 Шарик')+' — '+t.label,card);
  h('p',t.claimed?'✓ Украшение получено':unlocked?current+' / '+t.goal:'🔒 Откроется после предыдущего украшения',card);
  const bar=h('progress',undefined,card);bar.max=t.goal;bar.value=current;
  const b=click(card,t.claimed?'✓ Украшение получено':'Получить украшение',()=>rewardTask(t));
  b.disabled=!unlocked||t.claimed||current<t.goal;
  if(holidayPreviewAllowed()&&!t.claimed){
   const test=click(card,'🛠 Выполнить задание (тест)',()=>previewCompleteTask(i));
   test.className='nyPreviewButton';test.disabled=!unlocked;
  }
 });
 if(!st.games.length)h('p','На втором уровне ёлки откроются мини-игры: филворды и запоминание последовательности.',container);
 for(const game of st.games){
  const names={word:'🔠 Филворды — новогоднее слово',simon:'🎀 Лента — запомни последовательность',pairs:'🎁 Найди пары подарков',math:'❄️ Снежный шифр'};
  const card=h('article',undefined,container,'nyQuest');
  h('b',names[game],card);
  const unlocked=ornamentUnlocked(st,'game',game);
  if(st.done[game])h('p','✓ Мини-игра пройдена, украшение получено',card);
  else {
   if(!unlocked)h('p','🔒 Откроется после предыдущего украшения',card);
   const play=click(card,'Играть',()=>{if(!ornamentUnlocked(stageState(),'game',game))return;eventTab=game;renderFarm()});
   play.disabled=!unlocked;
   if(holidayPreviewAllowed()){
    const test=click(card,'🛠 Пройти мини-игру (тест)',()=>previewCompleteGame(game));
    test.className='nyPreviewButton';test.disabled=!unlocked;
   }
  }
 }
}
function seeded(seed){let n=seed|0;return ()=>{n=(n*1664525+1013904223)|0;return (n>>>0)/4294967296}}
// An offline set of valid Russian words for the five-word free-search puzzle.
// No target words are displayed to players; this word bank validates discoveries.
const holidayWords=[
 'СНЕГ','ЗИМА','ЁЛКА','МОРOЗ','МОРОЗ','ШАР','ШАРИК','ЛЁД','ЛЕД','САНИ','ЛЫЖИ','СНЕГИРЬ','ИНЕЙ','ШУБА','ШАПКА',
 'КАТОК','КОНЬКИ','МЕТЕЛЬ','ВЬЮГА','ЗВЕЗДА','ПОДАРОК','БАНТ','ЛЕНТА','ОГНИ','ЕЛЬ','СОСНА','ШИШКА','ИГОЛКА',
 'СНЕЖОК','СНЕЖКИ','СУГРОБ','МОРКОВЬ','СНЕГОВИК','СНЕЖИНКА','ХЛОПУШКА','ХЛОПУШКИ','ГИРЛЯНДА','ФОНАРЬ',
 'ФОНАРИК','ВАРЕЖКА','ВАРЕЖКИ','РУКАВИЦА','РУКАВИЦЫ','ПРАЗДНИК','КАНИКУЛЫ','ИГРУШКА','ИГРУШКИ','ПЕЧЕНЬЕ',
 'КОНФЕТА','КОНФЕТЫ','МАНДАРИН','МАНДАРИНЫ','АПЕЛЬСИН','ЧАСЫ','ПОЛНОЧЬ','САЛЮТ','ФЕЙЕРВЕРК','ХОРОВОД',
 'ПУРГА','ПОЗЁМКА','ПОЗЕМКА','ЗАМОРОЗКИ','ЗАВИРУХА','СНЕГОПАД','ЛЕДЯНКА','СНЕГОХОД','КАРНАВАЛ',
 'ВОЛШЕБСТВО','ВОЛШЕБНИК','НОВОГОДНИЙ','РОЖДЕСТВО','ДЕДМОРОЗ','СНЕГУРОЧКА','ОБЛЕДЕНЕНИЕ','СОСУЛЬКА',
 'СОСУЛЬКИ','СНЕГОУБОРКА','МАНДАРИНКА','УПАКОВКА','СЮРПРИЗ','КОЛОКОЛЬЧИК','КОЛОКОЛЬЧИКИ','ИСКОРКА',
 'БЛЁСТКИ','БЛЕСТКИ','СЕРПАНТИН','МИШУРА','СВЕРКАНИЕ','ЗИМОВКА','МОРОЗЕЦ','ЗИМУШКА','СНЕЖНЫЙ',
 'КАТАНИЕ','САНКИ','ПОЛОЗЬЯ','КОЛОКОЛ','СТУЖА','ХОЛОД','СНЕГИ','ПЛЕД','КАМИН','ОЧАГ','СВЕЧА','СВЕЧИ',
 'ТРЕСК','ДУШЕГРЕЙКА','ПАЛЬТО','ПУХОВИК','УШАНКА','ПЕРЧАТКИ','НОСКИ','СНЕГОКАТ','МЕШОК','УЗОР','УЗОРЫ',
 'ПИСЬМО','ОТКРЫТКА','ПОЖЕЛАНИЕ','СЧАСТЬЕ','УЛЫБКА','УЛЫБКИ','ВОЛШЕБНЫЙ','ПОДАРКИ',
 'ДОМ','ДОМ ИК','КРАСОТА','ГОСТИ','ПЕСНЯ','МУЗЫКА','ТАНЕЦ','ТАНЦЫ','КРУЖЕВО','КРУЖЕВА'
].filter(w=>/^[А-ЯЁ]{3,}$/.test(w));
const holidayDictionary=new Set(holidayWords);
function wordPuzzle(n){
 const tier=n<=4?0:n<=8?1:n<=13?2:3;
 const size=[7,9,10,12][tier],minLen=[3,5,6,7][tier],maxLen=[5,7,9,12][tier];
 const random=seeded(n*311+eventYear()+(eventYear()-2027)*104729),alphabet='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЫЭЮЯ';
 const candidates=[...new Set(holidayWords)].filter(w=>w.length>=minLen&&w.length<=maxLen);
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 // Embed five guaranteed legitimate words, not just random letters.
 for(let attempt=0;attempt<80;attempt++){
  const cells=Array(size*size).fill(null),placed=[],used=new Set();
  for(let k=0;k<5;k++){
   let candidatesShuffled=candidates.map((w,i)=>({w,r:random()+i/100000})).sort((a,b)=>a.r-b.r).map(x=>x.w),inserted=false;
   for(const word of candidatesShuffled){
    if(used.has(word))continue;
    for(let trial=0;trial<100;trial++){
     const [dx,dy]=dirs[Math.floor(random()*dirs.length)];
     const x=Math.floor(random()*size),y=Math.floor(random()*size);
     const lastX=x+dx*(word.length-1),lastY=y+dy*(word.length-1);
     if(lastX<0||lastX>=size||lastY<0||lastY>=size)continue;
     let ok=true;const positions=[];
     for(let i=0;i<word.length;i++){
      const index=(y+dy*i)*size+x+dx*i;
      if(cells[index]!==null&&cells[index]!==word[i]){ok=false;break}
      positions.push(index);
     }
     if(!ok)continue;
     positions.forEach((idx,i)=>cells[idx]=word[i]);
     placed.push(word);used.add(word);inserted=true;break;
    }
    if(inserted)break;
   }
   if(!inserted)break;
  }
  if(placed.length===5)return {size,placed,cells:cells.map(v=>v??alphabet[Math.floor(random()*alphabet.length)])};
 }
 // Fixed fallback: five horizontal words, preserving a playable puzzle.
 const pool=candidates.slice(0,5),cells=Array.from({length:size*size},()=>alphabet[Math.floor(random()*alphabet.length)]);
 pool.forEach((word,y)=>word.split('').forEach((letter,x)=>cells[y*size+x]=letter));
 return {size,placed:pool,cells};
}
function wordGame(container){
 const n=storage().level,puzzle=wordPuzzle(n),{size,cells}=puzzle;
 h('h3','Филворды • '+n+' уровень ёлки',container);
 h('p','Найди любые 5 существующих слов на поле. Выбирай соседние буквы по горизонтали, вертикали или диагонали. Список слов скрыт.',container);
 const progress=h('b','Найдено слов: 0 / 5',container);
 const grid=h('div',undefined,container,'nyWordGrid');grid.style.gridTemplateColumns='repeat('+size+',1fr)';
 const display=h('p','Выбрано: —',container),notice=h('p','',container);
 let selected=[],found=new Set(),tiles=[];
 function drawSelection(){
  display.textContent='Выбрано: '+(selected.map(i=>cells[i]).join('')||'—');
  tiles.forEach((b,i)=>b.classList.toggle('selected',selected.includes(i)));
 }
 function reset(){selected=[];drawSelection()}
 cells.forEach((letter,index)=>{
  const b=click(grid,letter,()=>{
   if(selected.includes(index))return;
   if(selected.length){
    const last=selected[selected.length-1],dx=Math.abs(index%size-last%size),dy=Math.abs(Math.floor(index/size)-Math.floor(last/size));
    if(dx>1||dy>1){notice.textContent='Выбирай только соседние буквы.';return}
   }
   selected.push(index);notice.textContent='';drawSelection();
  });
  b.className='nyLetter';tiles.push(b);
 });
 click(container,'✓ Проверить слово',()=>{
  const word=selected.map(i=>cells[i]).join('');
  if(!holidayDictionary.has(word)){
   notice.textContent='Такого слова нет в словаре игры. Попробуй другое.';reset();return;
  }
  if(found.has(word)){notice.textContent='Это слово уже найдено. Найди другое.';reset();return}
  found.add(word);progress.textContent='Найдено слов: '+found.size+' / 5';
  notice.textContent='✓ Слово принято!';reset();
  if(found.size>=5)rewardGame('word');
 });
 click(container,'← Убрать букву',()=>{selected.pop();drawSelection()});
 click(container,'Сбросить выбор',reset);
}
// A transient session is shared by rerenders (for example after cloud sync).
// Saved progress still records only completed rounds, never a partial answer.
let simonSession=null;
function simonGame(container){
 const n=storage().level,year=eventYear(),stage=stageState();
 const colors=['🔴','🔵','🟢','🟡'],names=['Красный','Синий','Зелёный','Жёлтый'];
 const round=stage.simonRound=Math.max(0,Math.min(3,Math.floor(Number(stage.simonRound)||0)));
 // Recover an old save interrupted after the third round but before its reward.
 if(round===3){
  h('p','✓ Все три раунда пройдены. Получаем украшение…',container);
  queueMicrotask(()=>{if(container.isConnected&&active()&&eventYear()===year&&storage().level===n&&stageState().simonRound===3&&ornamentUnlocked(stageState(),'game','simon'))rewardGame('simon')});
  return;
 }
 const key=year+':'+n+':'+round;
 const length=Math.min(18,3+Math.floor(n/3)+round*2);
 if(simonSession?.key!==key){
  const random=seeded(700+n*31+round*919+(year-2027)*104729);
  simonSession={key,seq:Array.from({length},()=>Math.floor(random()*4)),position:0,mode:'idle',startedAt:0};
 }
 const session=simonSession,seq=session.seq;
 const heading=h('h3','Последовательность • 3 раунда',container);
 const status=h('p','',container,'nySimonStatus');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const board=h('div',undefined,container,'nySimon');
 const buttons=colors.map((c,i)=>{
  const button=click(board,c+' '+names[i],()=>{
   if(session!==simonSession||session.mode!=='input'||!active()||eventYear()!==year||storage().level!==n)return;
   const current=stageState();
   if(Math.floor(Number(current.simonRound)||0)!==round||!ornamentUnlocked(current,'game','simon'))return;
   if(seq[session.position]!==i){session.position=0;session.mode='mistake';draw();return}
   session.position++;
   if(session.position===seq.length){
    current.simonRound=round+1;simonSession=null;
    if(round+1===3){rewardGame('simon');return}
    save();renderFarm();return;
   }
   draw();
  });
  button.className='nySimonTile';button.dataset.color=String(i);button.setAttribute('aria-label',names[i]);return button;
 });
 const show=click(container,'👀 Показать последовательность',()=>{
  if(session!==simonSession||session.mode==='showing')return;
  session.mode='showing';session.position=0;session.startedAt=performance.now();draw();
 });show.className='nySimonShow';
 let timer;
 const delay=350,beat=760,flash=490;
 function draw(){
  clearTimeout(timer);
  if(!container.isConnected||session!==simonSession)return;
  let lit=-1,step=-1;
  if(session.mode==='showing'){
   const elapsed=performance.now()-session.startedAt-delay;
   if(elapsed>=seq.length*beat){session.mode='input';session.position=0}
   else if(elapsed>=0){step=Math.floor(elapsed/beat);if(elapsed%beat<flash)lit=seq[step]}
  }
  const showing=session.mode==='showing',input=session.mode==='input';
  buttons.forEach((button,i)=>{button.disabled=!input;button.classList.toggle('lit',i===lit);button.setAttribute('aria-pressed',String(i===lit))});
  show.disabled=showing;show.textContent=showing?'Показ последовательности…':input?'↻ Показать ещё раз':'👀 Показать последовательность';
  const prefix='Раунд '+(round+1)+'/3 • ';
  const message=showing?prefix+(step<0?'Приготовься…':'Запоминай '+(step+1)+'/'+seq.length):input?prefix+'Твоя очередь: '+session.position+'/'+seq.length:session.mode==='mistake'?'Ошибка! Посмотри последовательность ещё раз.':prefix+seq.length+' цветов. Нажми «Показать».';
  if(status.textContent!==message)status.textContent=message;
  if(showing)timer=setTimeout(draw,50);
 }
 draw();
}
function pairsGame(container){
 const n=storage().level,stage=stageState();
 stage.pairsRound=Math.max(0,Math.min(3,Math.floor(Number(stage.pairsRound)||0)));
 const symbols=['🎁','❄️','🎀','🔔','⭐','🧤','🦌','⛄','🍬','🎄','🧣','🛷','🎅','🕯️','🍪','🧦'];
 const title=h('h3','Пары подарков • 3 раунда',container);
 const details=h('p','',container);
 const progress=h('p','',container);
 const board=h('div',undefined,container,'nyPairs');
 const notice=h('p','',container);
 const next=click(container,'➡ Следующий раунд',()=>{if(!roundFinished||stage.pairsRound>=3)return;renderRound()});
 next.hidden=true;
 let opened=[],matched=new Set(),locked=false,roundFinished=false;
 function pairCount(round){
  // Both the Christmas tree level and the current round increase difficulty.
  return Math.min(symbols.length,Math.max(3,3+Math.floor(n/3)+round*2));
 }
 function renderRound(){
  const round=stage.pairsRound;
  if(round>=3){rewardGame('pairs');return}
  const count=pairCount(round),rnd=seeded(n*177+round*997+71+(eventYear()-2027)*65537);
  const items=symbols.slice(0,count);
  const deck=[...items,...items].map((emoji,i)=>({emoji,id:i}));
  // A reproducible Fisher-Yates shuffle, rather than sorting on a random comparator.
  for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(rnd()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
  }
  opened=[];matched=new Set();locked=false;roundFinished=false;next.hidden=true;
  details.textContent='Раунд '+(round+1)+' / 3 • '+count+' пар. Найди одинаковые подарки.';
  progress.textContent='Найдено пар: 0 / '+count;
  notice.textContent='';
  board.replaceChildren();
  board.style.gridTemplateColumns='repeat('+Math.min(6,Math.max(4,Math.ceil(Math.sqrt(deck.length))))+',minmax(0,1fr))';
  deck.forEach((card,i)=>{
   const b=click(board,'?',()=>{
    if(locked||opened.includes(i)||matched.has(i)||roundFinished)return;
    b.textContent=card.emoji;opened.push(i);
    if(opened.length!==2)return;
    const [a,z]=opened;
    if(deck[a].emoji===deck[z].emoji){
     matched.add(a);matched.add(z);
     board.children[a].disabled=true;board.children[z].disabled=true;
     opened=[];
     progress.textContent='Найдено пар: '+(matched.size/2)+' / '+count;
     if(matched.size===deck.length){
      roundFinished=true;
      if(round===2){
       stage.pairsRound=3;save();notice.textContent='🎉 Все три раунда пройдены!';
       rewardGame('pairs');
      }else{
       stage.pairsRound=round+1;save();
       notice.textContent='✓ Раунд '+(round+1)+' / 3 пройден! Следующий раунд сложнее.';
       next.hidden=false;
      }
     }
    }else{
     locked=true;
     setTimeout(()=>{
      if(board.children[a]?.isConnected)board.children[a].textContent='?';
      if(board.children[z]?.isConnected)board.children[z].textContent='?';
      opened=[];locked=false;
     },850);
    }
   });
   b.className='nyPair';
  });
 }
 // Existing round progress survives page changes and reloads.
 // A completed round advances to the following one without replaying it.
 // The next button only redraws the newly unlocked round.
 function renderSavedRound(){
  renderRound();
 }
 renderSavedRound();
}
function mathGame(container){
 const n=storage().level,random=seeded(n*eventYear()+123);
 const a=5+n*3+Math.floor(random()*n*2),b=5+n*2+Math.floor(random()*n);
 const useMultiply=n>=16,answer=useMultiply?a*b:a+b;
 h('h3','Снежный шифр',container);h('p','Реши праздничный пример, чтобы получить украшение.',container);
 h('h2',a+(useMultiply?' × ':' + ')+b+' = ?',container);
 const field=h('input',undefined,container);field.type='number';field.placeholder='Твой ответ';field.inputMode='numeric';
 const notice=h('p','',container);
 click(container,'Проверить',()=>{if(Number(field.value)===answer&&field.value.trim())rewardGame('math');else notice.textContent='Пока неверно, попробуй ещё раз!'});
}
function holidayTimeLeft(){
 const ms=Math.max(0,end()-holidayNow()),seconds=Math.ceil(ms/1000);
 const days=Math.floor(seconds/86400),hours=Math.floor((seconds%86400)/3600);
 const minutes=Math.floor((seconds%3600)/60),secs=seconds%60;
 const pad=x=>String(x).padStart(2,'0');
 return days+' дн. '+pad(hours)+' ч. '+pad(minutes)+' мин. '+pad(secs)+' сек.';
}
function holidayCountdownText(){return active()?holidayTimeLeft():'Ивент завершён'}
function updateHolidayCountdown(){
 const timer=$id('nyHolidayCountdown');
 if(!timer)return;
 timer.textContent=holidayCountdownText();
}
function eventPanel(parent){
 const a=h('section',undefined,parent,'nyEvent');
 const event=storage(),shown=event.completed?20:event.level;
 h('h2','🎄 Новогодний ивент · '+eventYear(),a);
 const top=h('div',undefined,a,'nyEventTop');
 const art=h('div',undefined,top,'nyTreePreview');if(window.tankFarm2Beta?.isOpen?.())window.TF2MountZoneOverview?.(art,'winter',{level:shown});else art.innerHTML=ornamentSvg(shown,event.completed);
 const info=h('div',undefined,top);
 const timer=h('p',undefined,info,'nyCountdown');
 const caption=h('span','⏳ До конца новогоднего ивента: ',timer);
 const clock=h('strong',holidayCountdownText(),timer);clock.id='nyHolidayCountdown';
 h('h3',event.completed?'✨ Ёлка наряжена!':'Уровень ёлки '+shown+' / 20',info);

 if(event.completed)h('p','🏅 Медаль «Новый год '+eventYear()+'» • постоянный бонус +1% монет',info);
 const tabs=h('div',undefined,a,'nyTabs');
 for(const [id,title] of [['tasks','Задания'],['word','Филворды'],['simon','Последовательность'],['pairs','Пары'],['math','Снежный шифр']]){
  const stage=stageState();
  if(id!=='tasks'&&!stage.games.includes(id))continue;
  const unlocked=id==='tasks'||!!stage.done[id]||ornamentUnlocked(stage,'game',id);
  const b=click(tabs,(unlocked?'':'🔒 ')+title,()=>{if(!unlocked)return;eventTab=id;renderFarm()});
  b.disabled=!unlocked;if(eventTab===id)b.classList.add('active');
 }
 const box=h('div',undefined,a);
 if(eventTab==='word'&&ornamentUnlocked(stageState(),'game','word')&&!event.completed)wordGame(box);
 else if(eventTab==='simon'&&ornamentUnlocked(stageState(),'game','simon')&&!event.completed)simonGame(box);
 else if(eventTab==='pairs'&&ornamentUnlocked(stageState(),'game','pairs')&&!event.completed)pairsGame(box);
 else if(eventTab==='math'&&ornamentUnlocked(stageState(),'game','math')&&!event.completed)mathGame(box);
 else showTaskSection(box);
 if(eventTab!=='tasks')click(a,'← К заданиям',()=>{eventTab='tasks';renderFarm()});
}
const NY_MEDAL_SVG="<svg viewBox=\"0 0 96 112\" width=\"72\" height=\"84\" aria-hidden=\"true\"><defs><linearGradient id=\"nyMedalGold\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff5c3\"/><stop offset=\".43\" stop-color=\"#e6ab41\"/><stop offset=\"1\" stop-color=\"#895025\"/></linearGradient></defs><path d=\"M27 6h18l3 25-16 12z\" fill=\"#b53237\" stroke=\"#f8d7a2\" stroke-width=\"2\"/><path d=\"M51 6h18l-5 37-16-12z\" fill=\"#3869a8\" stroke=\"#f8d7a2\" stroke-width=\"2\"/><circle cx=\"48\" cy=\"68\" r=\"37\" fill=\"url(#nyMedalGold)\" stroke=\"#ffedb5\" stroke-width=\"4\"/><circle cx=\"48\" cy=\"68\" r=\"29\" fill=\"#314c45\" stroke=\"#f5d992\" stroke-width=\"3\"/><path d=\"M48 44 31 68h9L27 84h42L56 68h9Z\" fill=\"#60b47b\" stroke=\"#e0eebc\" stroke-width=\"2\"/><path d=\"M48 42l4.3 8.6 9.5 1.4-6.9 6.7 1.6 9.3-8.5-4.5-8.5 4.5 1.6-9.3-6.9-6.7 9.5-1.4Z\" fill=\"#ffdb6b\"/><rect x=\"44\" y=\"83\" width=\"8\" height=\"8\" fill=\"#a27e4d\"/></svg>";
const LOVE_MEDAL_SVG="<svg viewBox=\"0 0 96 112\" width=\"72\" height=\"84\" aria-hidden=\"true\"><defs><linearGradient id=\"loveMedalPink\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff6d8\"/><stop offset=\".48\" stop-color=\"#f8acd6\"/><stop offset=\"1\" stop-color=\"#ae477e\"/></linearGradient></defs><path d=\"M26 6h20l2 34-18 3Z\" fill=\"#ce476f\" stroke=\"#f9ddb8\" stroke-width=\"2\"/><path d=\"M50 6h20l-4 37-18-3Z\" fill=\"#8745a6\" stroke=\"#f9ddb8\" stroke-width=\"2\"/><circle cx=\"48\" cy=\"68\" r=\"37\" fill=\"url(#loveMedalPink)\" stroke=\"#ffe8b6\" stroke-width=\"4\"/><circle cx=\"48\" cy=\"68\" r=\"29\" fill=\"#7e3464\" stroke=\"#ffcae5\" stroke-width=\"3\"/><path d=\"M48 90C23 73 18 61 28 53c7-6 15-3 20 4 5-7 13-10 20-4 10 8 5 20-20 37Z\" fill=\"#ffb5d1\" stroke=\"#fff0f8\" stroke-width=\"2.5\"/><path d=\"m22 91 51-45\" stroke=\"#f9e3af\" stroke-width=\"3\"/><path d=\"m22 91 4-11 6 6Z\" fill=\"#f3e7d0\"/><path d=\"M73 46l-10 2 6 8Z\" fill=\"#fce7bc\"/></svg>";
function awardBadge(grid,kind,year,title,condition,reward){
 const b=h('button',undefined,grid,'nyAwardBadge');
 b.type='button';b.setAttribute('aria-label',title+'. '+condition+'. '+reward);
 b.setAttribute('aria-expanded','false');
 b.innerHTML=(kind==='winter'?NY_MEDAL_SVG:LOVE_MEDAL_SVG)+'<span class="nyAwardYear">'+year+'</span>';
 const info=h('span',undefined,b,'nyAwardTooltip');
 h('strong',title,info);h('span',condition,info);h('em',reward,info);
 b.addEventListener('click',e=>{
  e.stopPropagation();
  const expanded=b.getAttribute('aria-expanded')==='true';
  grid.querySelectorAll('.nyAwardBadge').forEach(x=>x.setAttribute('aria-expanded','false'));
  b.setAttribute('aria-expanded',expanded?'false':'true');
 });
 return b;
}

function profilePanel(parent){
 const p=h('section',undefined,parent,'nyProfile');
 h('h2','👤 Профиль игрока',p);h('h3',playerNickname||farm.nick||'Игрок Tank Farm',p);
 h('p','Уровень усадьбы: '+level(),p);
 h('p','Опыт усадьбы: '+Math.floor(farm.xp||0),p);
 const tabs=h('div',undefined,p,'nyTabs');
 const achievements=h('div',undefined,p);
 function show(tab){
  achievements.replaceChildren();
  tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));
  if(tab==='medals'){
   h('h3','🏅 Медали и достижения',achievements);
   h('p','Наведите на награду, чтобы узнать условия получения. На телефоне нажмите на медаль.',achievements).className='nyAwardHint';
   const medalsGrid=h('div',undefined,achievements,'nyAwardGrid');
   for(const year of medalYears())
    awardBadge(medalsGrid,'winter',year,'Новый год '+year,
     'Пройти все 20 уровней новогоднего ивента: украсить ёлку и выполнить задания с 11 декабря по 10 января.',
     'Награда: медаль и постоянный бонус +1% к монетам (не суммируется ежегодно).');
   const valentines=Object.entries(farm.valentineYears||{}).filter(([,v])=>v?.medal).map(([year])=>Number(year));
   if(farm.valentine2027?.medal&&!valentines.includes(2027))valentines.push(2027);
   for(const year of valentines.sort((a,b)=>a-b))
    awardBadge(medalsGrid,'love',year,'День всех влюблённых '+year,
     'Пройти 20 уровней Купидона, попадая по сердечкам во время события 14 февраля.',
     'Награда: медаль «Стрелок Купидона» и +1 процентный пункт к шансу победы в колодце (не суммируется ежегодно).');

   h('p','Боёв сыграно: '+Math.floor(farm.totals?.battles||0),achievements);
   h('p','Урожая собрано: '+totalCrops(),achievements);
   if(zoneOpen('Рыбак'))
    h('p','Рыбак поймал: '+Math.floor(farm.fishermanCaught||0)+' рыб',achievements);
  }else{
   h('h3','✨ Постоянные бонусы',achievements);
   if(medalYears().length){
    h('div','🎄 Новогодняя медаль ('+medalYears().join(', ')+') — постоянный бонус +1% монет',achievements,'nyMedal');
    h('p','Бонус сохраняется при повторных ивентах, не суммируется ежегодно.',achievements);
   }
   if(farm.valentine2027?.medal||Object.values(farm.valentineYears||{}).some(v=>v?.medal)){
    h('div','💗 День всех влюблённых — +1 процентный пункт к удаче в колодце',achievements,'nyMedal');
   }
  }
 }
 for(const [id,label] of [['medals','🏅 Медали'],['bonuses','✨ Бонусы']]){
  const b=click(tabs,label,()=>show(id));b.dataset.tab=id;
 }
 show('medals');
}
function openPage(page){
 farmPage=page;
 const world=$id('world');if(world)world.hidden=true;
 tab(true);
 window.scrollTo(0,0);
}
function seasonOverlay(){
 const winter=active();
 // Re-apply map snow if a territory SVG has been rebuilt.
 seenSnowState=winter;document.body.classList.toggle('nyWinter',winter);
 let snowfall=$id('nySnowfall');
 if(!winter){snowfall?.remove();$id('nyGroundLayer')?.remove();$id('nyGroundLayerSecondary')?.remove();return}
 if(!snowfall){
  snowfall=h('div',undefined,document.body,'nySnowfall');snowfall.id='nySnowfall';snowfall.setAttribute('aria-hidden','true');
  for(let i=0;i<22;i++){
   const flake=h('span',i%3===0?'❄':'•',snowfall);
   flake.style.left=(i*41%100)+'%';flake.style.animationDelay=(-(i*0.83)%13)+'s';
   flake.style.animationDuration=(7+i%7)+'s';flake.style.fontSize=(10+i%13)+'px';
  }
 }
 const secondary=$id('estateExpansionSvg');
 if(secondary&&!$id('nyGroundLayerSecondary')){
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='nyGroundLayerSecondary';g.style.pointerEvents='none';
  g.innerHTML='<rect width="1300" height="680" fill="#eaf4fb" opacity=".69"/><path d="M0 560Q320 538 650 558T1300 528V680H0Z" fill="#fff" opacity=".25"/>';
  const before=secondary.querySelector('[data-expansion-page]');
  if(before)secondary.insertBefore(g,before);else secondary.append(g);
 }
 const map=$id('estateMap');
 if(map&&!$id('nyGroundLayer')){
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='nyGroundLayer';g.style.pointerEvents='none';
  g.innerHTML='<rect width="1300" height="680" fill="#edf6fa" opacity=".73"/><path d="M0 228Q210 204 400 240T810 227T1300 210V260H0Z" fill="#f3f9ff" opacity=".38"/><path d="M0 575Q220 555 400 590T930 570T1300 558V680H0Z" fill="#f8fbff" opacity=".37"/>';
  const before=map.querySelector('.mapzone');if(before)map.insertBefore(g,before);else map.append(g);
 }
}
function treeOnMap(){
 const map=$id('estateMap');if(!map)return;
 let tree=$id('nyEventTree');
 if(!active()){tree?.remove();return}
 if(!tree){
  tree=document.createElementNS('http://www.w3.org/2000/svg','g');
  tree.id='nyEventTree';tree.setAttribute('role','button');tree.setAttribute('tabindex','0');
  tree.setAttribute('aria-label','Новогодний ивент — открыть ёлку');
  tree.style.cursor='pointer';tree.style.pointerEvents='all';tree.setAttribute('transform','translate(1000 439) scale(.74)');
  const open=()=>openPage('Новогодний ивент');
  tree.addEventListener('click',open);
  tree.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  map.append(tree);
 }
 // SVG nested inside another SVG is constrained to its default 300×150 viewport.
 // Insert the tree drawing primitives directly into the map group, not a nested <svg>.
 const treeDrawing=ornamentSvg(storage().completed?20:storage().level,storage().completed)
  .replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 tree.innerHTML='<rect x="-12" y="-12" width="314" height="320" rx="12" fill="#ffffff" fill-opacity=".003"/><ellipse cx="145" cy="275" rx="130" ry="24" fill="#cadbe0" stroke="#f7fcff" stroke-width="5"/><path d="M25 268L145 232 265 268 145 305Z" fill="#b5c5ce" stroke="#eef8ff" stroke-width="4"/>'+treeDrawing;
 // Keep the clickable tree above the other map objects after map refreshes.
 map.append(tree);
}
const css=h('style',undefined,document.head);css.textContent=`
.nySnowfall{position:fixed;inset:0;pointer-events:none;z-index:110;overflow:hidden}
.nySnowfall span{position:absolute;top:-35px;display:block;color:#f8feff;text-shadow:0 1px 5px #5b7f9a;opacity:.9;animation:nyFall linear infinite}
@keyframes nyFall{0%{transform:translate(0,-35px) rotate(0)}100%{transform:translate(65px,110vh) rotate(260deg)}}
.nyWinter #estateMap .mapzone{filter:saturate(.6)}
.nyWinter #estateExpansionSvg>rect:first-of-type{fill:#e9f4f9}
.nyWinter #estateExpansionSvg{filter:saturate(.65) brightness(1.13)}
.nyPageNavigation{padding:6px 0 12px}.nyPageNavigation button{border:1px solid #8da78f;background:#304536;border-radius:8px;padding:10px 14px}.nyPreviewActions{border:1px dashed #e2ba6e;border-radius:10px;padding:12px;margin:12px 0;background:#3c3020}.nyPreviewActions p{margin:0 0 9px}.nyPreviewButton{margin:6px 6px 3px 0;background:#855c24!important;border:1px solid #e8b665!important;color:#fff4d8!important}.nyEvent,.nyProfile{padding:15px;margin-top:12px;background:#1c3025;border:1px solid #6f9576;border-radius:12px}
.nyCountdown{font-size:clamp(14px,2.1vw,18px);line-height:1.55;margin:5px 0 12px;color:#ffe9b7}.nyCountdown strong{font-variant-numeric:tabular-nums;white-space:nowrap;color:#fff4d9}.nyEventTop{display:flex;flex-wrap:wrap;gap:12px}.nyTreePreview{width:min(300px,100%);flex:none}.nyTreePreview svg{width:100%;height:auto}.nyEventTop>div:last-child{flex:1;min-width:180px}
.nyQuest{padding:12px;border:1px solid #6b8867;border-radius:10px;margin:10px 0;background:#243829}
.nyQuest progress{display:block;width:100%;margin:7px 0}.nyQuest p{margin:8px 0}
.nyTabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.nyTabs button.active{background:#557d4b}
.nyWordGrid{display:grid;gap:4px;max-width:440px;margin:12px 0}
.nyWordGrid button{min-height:38px;padding:3px;background:#e1eaf2;color:#25382b;font-size:19px;font-weight:bold}
.nyWordGrid button.selected{background:#7dd19b}
/* Distinct lights must override the common disabled-button/HUD treatment. */
.nySimon{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0;max-width:390px}
.nySimonStatus{min-height:1.55em;font-weight:700;color:#fff4d1}
.nySimon .nySimonTile[data-color="0"]{--simon-color:#ed5252;--simon-base:#58292f}
.nySimon .nySimonTile[data-color="1"]{--simon-color:#4999ff;--simon-base:#253c61}
.nySimon .nySimonTile[data-color="2"]{--simon-color:#5ce68a;--simon-base:#244d3b}
.nySimon .nySimonTile[data-color="3"]{--simon-color:#ffdb58;--simon-base:#635028}
.nySimon .nySimonTile,#tf2Overlay #tf2InteriorContent .nySimon .nySimonTile{min-height:88px;height:auto;padding:14px 5px!important;font-size:clamp(14px,2.1vw,20px)!important;font-weight:800;opacity:1!important;filter:none!important;transition:none!important;color:#fff!important;background:var(--simon-base)!important;border:2px solid var(--simon-color)!important;box-shadow:inset 0 0 0 2px #0003!important}
.nySimon .nySimonTile:disabled,#tf2Overlay #tf2InteriorContent .nySimon .nySimonTile:disabled{opacity:.55!important;cursor:default}
.nySimon .nySimonTile.lit,#tf2Overlay #tf2InteriorContent .nySimon .nySimonTile.lit{opacity:1!important;filter:none!important;color:#111a1e!important;background:var(--simon-color)!important;border-color:#fff!important;box-shadow:0 0 20px var(--simon-color),inset 0 0 0 3px #fff9!important;transform:scale(1.035)!important}
.nySimonShow{min-height:44px}
@media(max-width:480px){.nySimon .nySimonTile,#tf2Overlay #tf2InteriorContent .nySimon .nySimonTile{min-height:68px}}
.nyPairs{display:grid;grid-template-columns:repeat(4,minmax(45px,75px));gap:8px}
.nyAwardHint{color:#b4c6bc;font-size:13px;margin:6px 0 12px}.nyAwardGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(95px,1fr));gap:15px;align-items:start;padding:14px 12px 28px;border:1px solid #536a62;border-radius:12px;background:linear-gradient(140deg,#1d2b2c,#263f3e)}.nyAwardBadge{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;min-height:122px;padding:8px 4px;color:#edebd2;border:1px solid transparent!important;background:transparent!important;border-radius:8px;cursor:pointer;transition:background .16s,filter .16s}.nyAwardBadge:hover,.nyAwardBadge:focus-visible,.nyAwardBadge[aria-expanded="true"]{filter:brightness(1.15);border-color:#c3ab73!important;background:#51605266!important}.nyAwardBadge svg{width:72px;height:84px;filter:drop-shadow(0 3px 4px #0008)}.nyAwardYear{font:700 12px system-ui;color:#eee0bf}.nyAwardTooltip{display:none;position:absolute;z-index:200;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);width:min(310px,calc(100vw - 45px));padding:12px 14px;border:1px solid #d5b478;border-radius:9px;box-shadow:0 10px 24px #000d;background:#182525;color:#f8eed8;text-align:left;white-space:normal;pointer-events:none;font:13px/1.45 system-ui}.nyAwardTooltip strong,.nyAwardTooltip span,.nyAwardTooltip em{display:block;margin:0 0 6px}.nyAwardTooltip strong{color:#ffe09f;font-size:15px}.nyAwardTooltip em{color:#b1e6bd;font-style:normal}.nyAwardBadge:hover .nyAwardTooltip,.nyAwardBadge:focus-visible .nyAwardTooltip,.nyAwardBadge[aria-expanded="true"] .nyAwardTooltip{display:block}.nyAwardBadge:nth-child(-n+2) .nyAwardTooltip{bottom:auto;top:calc(100% + 7px)}@media(max-width:600px){.nyAwardGrid{grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px;padding:8px 7px 18px}.nyAwardBadge{min-height:112px}.nyAwardTooltip{z-index:300}} .nyPairs button{min-height:62px;font-size:28px}.nyMedal{padding:12px;border:1px solid #dcba68;background:#493b24;border-radius:10px}
#nyEventTree:hover,#nyEventTree:focus{filter:brightness(1.2)}
`;
const previousShowWorld=showWorld;showWorld=function(){previousShowWorld();seasonOverlay();treeOnMap()};
const previousSwitchEstateMap=switchEstateMap;switchEstateMap=function(side){previousSwitchEstateMap(side);seasonOverlay();treeOnMap()};
const previousRenderFarm=renderFarm;renderFarm=function(){
 if(farmPage==='Новогодний ивент'||farmPage==='Профиль'){
  const root=$id('farm');root.replaceChildren();
  const navigation=h('div',undefined,root,'nyPageNavigation');
  click(navigation,'← На карту усадьбы',()=>{farmPage='Поле';if(window.tankFarm2Beta?.isOpen?.()){window.tankFarm2Beta.backToMap();return}showWorld()});
  if(farmPage==='Новогодний ивент'){
   if(active())eventPanel(root);
   else h('p','Новогодний ивент проходит ежегодно с 11 декабря по 10 января. Медали и бонусы сохраняются.',root);
  }else profilePanel(root);
  return;
 }
 previousRenderFarm();
};
// TankFarm 2.0 uses the same event state, tasks and minigames as the legacy map.
window.TF2HolidayBridge={
 active:()=>active(),
 level:()=>storage().completed?20:storage().level,
 completed:()=>!!storage().completed,
 year:()=>eventYear(),
 render(){farmPage='Новогодний ивент';renderFarm()}
};
const previousHUD=updateHUD;updateHUD=function(){previousHUD();const display=$id('hudLevel');if(display)display.textContent=(playerNickname||farm.nick||'Игрок')+' • уровень '+level()};
const previousHarvest=recordFieldHarvest;recordFieldHarvest=function(name){previousHarvest(name);if(active())storage()};
const previousGain=gain;gain=function(name,amount=1){previousGain(name,amount);if(!active()||!['Животные','Акваферма','Производство'].includes(farmPage))return;
 const event=storage();event.productTotals[name]=(event.productTotals[name]||0)+amount;
};
const levelButton=$id('hudLevel')?.closest('div');if(levelButton){
 levelButton.style.cursor='pointer';levelButton.setAttribute('role','button');levelButton.setAttribute('tabindex','0');
 levelButton.title='Открыть профиль, медали и бонусы';
 levelButton.addEventListener('click',()=>openPage('Профиль'));
 levelButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPage('Профиль')}});
}
fetch('/api/me',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(d=>{playerNickname=d?.user?.nickname||'';updateHUD()}).catch(()=>{});
function repaint(){seasonOverlay();treeOnMap()}
window.tankFarmRefreshHoliday=repaint;repaint();updateHUD();setInterval(repaint,60000);setInterval(updateHolidayCountdown,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){repaint();updateHUD()}});
})();
