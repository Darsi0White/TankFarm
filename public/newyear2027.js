(function(){
'use strict';
const start=Date.parse('2026-12-11T00:00:00+04:00'), end=Date.parse('2027-01-11T00:00:00+04:00');
const active=()=>Date.now()>=start&&Date.now()<end;
const $id=id=>document.getElementById(id);
const h=(tag,value,parent,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=String(value);if(parent)parent.append(e);if(cls)e.className=cls;return e};
const click=(parent,label,fn)=>{const b=h('button',label,parent);b.type='button';b.onclick=fn;return b};
let playerNickname='',eventTab='tasks',seenSnowState=null;
const storage=()=>{
 farm.newYear2027??={level:1,stages:{},productTotals:{},completed:false,medal:false};
 return farm.newYear2027;
};
function earningMultiplier(){return storage().medal?1.01:1}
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
 const opts=options();
 const wheat=opts.find(o=>o.kind==='crop'&&o.name==='Пшеница')||opts[0];
 const carrot=opts.find(o=>o.kind==='crop'&&o.name==='Морковь');
 const first=n===1?wheat:opts[(n*3)%opts.length];
 const second=n===1?(carrot||{kind:'crop',name:'*',label:'Собрать любые открытые культуры'}):
  opts.find((o,i)=>i>=(n*7+1)%opts.length&&(o.kind!==first.kind||o.name!==first.name))||
  opts.find(o=>o.kind!==first.kind||o.name!==first.name)||
  {kind:'crop',name:'*',label:'Собрать любые открытые культуры'};
 return [first,second];
}
function makeQuest(o,n,i){
 return {kind:o.kind,name:o.name,label:o.label,goal:n===1?(o.name==='*'?100:100):
 Math.round((70+n*35)*(o.kind==='product'?.65:1))+(i*10),base:sourceValue(o),claimed:false};
}
function makeStage(n){
 const tasks=questSelection(n).map((o,i)=>makeQuest(o,n,i));
 const games=n===1?[]:n<5?['word','simon']:n<8?['word','pairs','simon']:n<12?['simon','math','word']:n<16?['pairs','math','word','simon']:['word','simon','pairs','math'];
 return {tasks,games,done:{},started:Date.now()};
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
 return stage;
}
function currentProgress(t){return Math.max(0,sourceValue(t)-t.base)}
function isStageFinished(st){return st.tasks.every(t=>t.claimed)&&st.games.every(g=>st.done[g])}
function finalize(){
 const event=storage(),n=event.level,st=stageState();
 if(event.completed||!isStageFinished(st))return;
 if(n>=20){event.completed=true;event.medal=true;event.bonusAt=Date.now();event.completedAt=Date.now();}
 else event.level=n+1;
 save();
}
function rewardTask(t){
 if(!active()||storage().completed||t.claimed||currentProgress(t)<t.goal)return;
 t.claimed=true;finalize();save();renderFarm();
}
function rewardGame(type){
 if(!active()||storage().completed)return;
 const st=stageState();if(!st.games.includes(type)||st.done[type])return;
 st.done[type]=true;finalize();save();renderFarm();
}
// Staging-only holiday preview tools. Require the existing unsaved developer sandbox.
function holidayPreviewAllowed(){
 return window.__TANKFARM_DEV_ALLOWED__===true&&
  location.hostname==='tankfarm-staging.cvote3.workers.dev'&&!!devSnapshot;
}
function previewCompleteTask(index){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const task=stageState().tasks[index];
 if(!task||task.claimed)return false;
 task.claimed=true;
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewCompleteGame(kind){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const stage=stageState();
 if(!stage.games.includes(kind)||stage.done[kind])return false;
 stage.done[kind]=true;
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewFinishStage(){
 if(!holidayPreviewAllowed()||!active()||storage().completed)return false;
 const stage=stageState();
 stage.tasks.forEach(task=>task.claimed=true);
 stage.games.forEach(kind=>{stage.done[kind]=true});
 finalize();eventTab='tasks';save();renderFarm();treeOnMap();
 return true;
}
function previewResetEvent(){
 if(!holidayPreviewAllowed())return false;
 farm.newYear2027={level:1,stages:{},productTotals:{},completed:false,medal:false};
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
 const count=complete?40:Math.ceil(ornamentCount()*40/88);
 const ribbonEarned=complete||Object.values(storage().stages||{}).some(st=>st.done?.simon);
 let out='<ellipse cx="145" cy="277" rx="118" ry="15" fill="#223f39" opacity=".8"/><path d="M142 245V284" stroke="#805139" stroke-width="18"/>';
 for(let i=0;i<5;i++){
  const y=30+i*46,half=38+i*16;
  out+='<path d="M142 '+y+' L'+(142-half)+' '+(y+66)+' Q142 '+(y+50)+' '+(142+half)+' '+(y+66)+'Z" fill="'+['#2a6545','#2f794d','#277044','#3c8a55','#235d42'][i]+'" stroke="#144b39" stroke-width="3"/>';
 }
 out+='<path d="M84 160Q140 182 199 160" stroke="#ffd368" stroke-width="5" fill="none" opacity="'+(ribbonEarned?1:0)+'"/>';
 out+='<path d="M60 212Q145 232 224 206" stroke="#d9514d" stroke-width="6" fill="none" opacity="'+(count>=9?1:0)+'"/>';
 for(let i=0;i<Math.min(40,count);i++){
  const row=i%5,y=76+row*34,spread=24+row*14, x=142+Math.sin(i*2.7)*spread;
  out+='<circle cx="'+x.toFixed(1)+'" cy="'+(y+(i%3)*3)+'" r="'+(4+(i%3))+'" fill="'+['#f5c644','#da4d4d','#8fd7ef','#e5b9ef'][i%4]+'" stroke="#fff4cc" stroke-width="1"/>';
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
 if(event.completed){h('h3','🏆 Все 20 уровней пройдены!',container);h('p','Получены медаль «Новый год 2027» и постоянный бонус +1% к заработку монет.',container);return}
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
  const current=Math.min(t.goal,currentProgress(t));
  h('b',(i===0?'🔴 Шарик':'🔵 Шарик')+' — '+t.label,card);
  h('p',current+' / '+t.goal,card);
  const bar=h('progress',undefined,card);bar.max=t.goal;bar.value=current;
  const b=click(card,t.claimed?'✓ Украшение получено':'Получить украшение',()=>rewardTask(t));
  b.disabled=t.claimed||current<t.goal;
  if(holidayPreviewAllowed()&&!t.claimed){
   const test=click(card,'🛠 Выполнить задание (тест)',()=>previewCompleteTask(i));
   test.className='nyPreviewButton';
  }
 });
 if(!st.games.length)h('p','На втором уровне ёлки откроются мини-игры: филворды и запоминание последовательности.',container);
 for(const game of st.games){
  const names={word:'🔠 Филворды — новогоднее слово',simon:'🎀 Лента — запомни последовательность',pairs:'🎁 Найди пары подарков',math:'❄️ Снежный шифр'};
  const card=h('article',undefined,container,'nyQuest');
  h('b',names[game],card);
  if(st.done[game])h('p','✓ Мини-игра пройдена, украшение получено',card);
  else {
   click(card,'Играть',()=>{eventTab=game;renderFarm()});
   if(holidayPreviewAllowed()){
    const test=click(card,'🛠 Пройти мини-игру (тест)',()=>previewCompleteGame(game));
    test.className='nyPreviewButton';
   }
  }
 }
}
function seeded(seed){let n=seed|0;return ()=>{n=(n*1664525+1013904223)|0;return (n>>>0)/4294967296}}
function wordGame(container){
 const st=stageState(),n=storage().level;
 const words=['СНЕГ','ЁЛКА','МОРОЗ','ШАРИК','ЗИМА','ПОДАРОК','ГИРЛЯНДА','СНЕГОВИК','СНЕЖИНКА','ХЛОПУШКА'];
 const word=words[Math.min(words.length-1,Math.floor((n-2)/2))],size=Math.max(5,Math.min(9,word.length+1)),random=seeded(n*311+2027);
 const alphabet='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЫЭЮЯ';
 const cells=Array.from({length:size*size},()=>alphabet[Math.floor(random()*alphabet.length)]);
 const vertical=n%2===0;
 const row=Math.floor(random()*(vertical?size-word.length+1:size));
 const col=Math.floor(random()*(vertical?size:size-word.length+1));
 word.split('').forEach((ch,i)=>{cells[(row+(vertical?i:0))*size+col+(vertical?0:i)]=ch});
 h('h3','Филворды • '+word,container);h('p','Найди слово, нажимая соседние буквы по порядку. Ошибка сбрасывает попытку.',container);
 const grid=h('div',undefined,container,'nyWordGrid');grid.style.gridTemplateColumns='repeat('+size+',1fr)';
 let progress='',last=-1;const output=h('p','Выбрано: —',container);
 cells.forEach((letter,index)=>{
  const b=click(grid,letter,()=>{
   const adjacent=last<0||((Math.abs(Math.floor(index/size)-Math.floor(last/size))+Math.abs(index%size-last%size))===1);
   if(!adjacent||letter!==word[progress.length]){progress='';last=-1;grid.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));output.textContent='Неверная буква. Начни заново.';return}
   progress+=letter;last=index;b.classList.add('selected');output.textContent='Выбрано: '+progress;
   if(progress===word)rewardGame('word');
  });b.className='nyLetter';
 });
 click(container,'Начать заново',()=>{eventTab='word';renderFarm()});
}
function simonGame(container){
 const n=storage().level,length=Math.min(14,3+Math.floor(n/2)),r=seeded(700+n*31);
 const seq=Array.from({length},()=>Math.floor(r()*4));
 h('h3','Запомни последовательность',container);h('p','Повтори последовательность из '+length+' цветов. Нажми «Показать», затем воспроизведи.',container);
 const colors=['🔴','🔵','🟢','🟡'],board=h('div',undefined,container,'nySimon'),status=h('p','Нажми «Показать».',container);
 let ready=false,index=0,busy=false;
 const buttons=colors.map((c,i)=>click(board,c,()=>{
  if(!ready||busy)return;
  if(seq[index]!==i){ready=false;index=0;status.textContent='Ошибка! Посмотри последовательность ещё раз.';return}
  index++;status.textContent='Верно: '+index+' / '+length;
  if(index===length){ready=false;rewardGame('simon')}
 }));
 click(container,'👀 Показать последовательность',()=>{
  if(busy)return;busy=true;ready=false;index=0;status.textContent='Запоминай...';
  buttons.forEach(b=>b.disabled=true);
  seq.forEach((v,i)=>setTimeout(()=>{if(!buttons[v].isConnected)return;buttons.forEach(b=>b.classList.remove('lit'));buttons[v].classList.add('lit');setTimeout(()=>buttons[v].classList.remove('lit'),450)},500+i*700));
  setTimeout(()=>{busy=false;ready=true;buttons.forEach(b=>b.disabled=false);status.textContent='Твоя очередь!'},750+seq.length*700);
 });
}
function pairsGame(container){
 const n=storage().level,count=Math.min(10,3+Math.floor(n/3)),items=['🎁','❄️','🎀','🔔','⭐','🧤','🦌','⛄','🍬','🎄'].slice(0,count);
 const deck=[...items,...items].map((emoji,i)=>({emoji,id:i,sort:seeded(n*177+i*71)()})).sort((a,b)=>a.sort-b.sort);
 let opened=[],matched=new Set(),locked=false;
 h('h3','Найди пары • '+count+' пар',container);h('p','Открывай по две карточки и находи одинаковые картинки.',container);
 const board=h('div',undefined,container,'nyPairs');
 deck.forEach((it,i)=>{
  const b=click(board,'?',()=>{
   if(locked||opened.includes(i)||matched.has(i))return;
   b.textContent=it.emoji;opened.push(i);
   if(opened.length===2){
    let [a,z]=opened;
    if(deck[a].emoji===deck[z].emoji){matched.add(a);matched.add(z);opened=[];if(matched.size===deck.length)rewardGame('pairs')}
    else{locked=true;setTimeout(()=>{for(const pos of [a,z]){const e=board.children[pos];if(e&&e.isConnected)e.textContent='?'}opened=[];locked=false},850)}
   }
  });b.className='nyPair';
 });
}
function mathGame(container){
 const n=storage().level,random=seeded(n*2027+123);
 const a=5+n*3+Math.floor(random()*n*2),b=5+n*2+Math.floor(random()*n);
 const useMultiply=n>=16,answer=useMultiply?a*b:a+b;
 h('h3','Снежный шифр',container);h('p','Реши праздничный пример, чтобы получить украшение.',container);
 h('h2',a+(useMultiply?' × ':' + ')+b+' = ?',container);
 const field=h('input',undefined,container);field.type='number';field.placeholder='Твой ответ';field.inputMode='numeric';
 const notice=h('p','',container);
 click(container,'Проверить',()=>{if(Number(field.value)===answer&&field.value.trim())rewardGame('math');else notice.textContent='Пока неверно, попробуй ещё раз!'});
}
function eventPanel(parent){
 const a=h('section',undefined,parent,'nyEvent');
 const event=storage(),shown=event.completed?20:event.level;
 h('h2','🎄 Новогодний ивент · 2027',a);
 const top=h('div',undefined,a,'nyEventTop');
 const art=h('div',undefined,top,'nyTreePreview');art.innerHTML=ornamentSvg(shown,event.completed);
 const info=h('div',undefined,top);
 h('h3',event.completed?'✨ Ёлка наряжена!':'Уровень ёлки '+shown+' / 20',info);
 h('p','Украшения добавляются по мере выполнения заданий. На 20-м уровне появятся звезда и подарки.',info);
 if(event.completed)h('p','🏅 Медаль «Новый год 2027» • постоянный бонус +1% монет',info);
 const tabs=h('div',undefined,a,'nyTabs');
 for(const [id,title] of [['tasks','Задания'],['word','Филворды'],['simon','Последовательность'],['pairs','Пары'],['math','Снежный шифр']]){
  if(id!=='tasks'&&!stageState().games.includes(id))continue;
  const b=click(tabs,title,()=>{eventTab=id;renderFarm()});if(eventTab===id)b.classList.add('active');
 }
 const box=h('div',undefined,a);
 if(eventTab==='word'&&stageState().games.includes('word')&&!event.completed&&!stageState().done.word)wordGame(box);
 else if(eventTab==='simon'&&stageState().games.includes('simon')&&!event.completed&&!stageState().done.simon)simonGame(box);
 else if(eventTab==='pairs'&&stageState().games.includes('pairs')&&!event.completed&&!stageState().done.pairs)pairsGame(box);
 else if(eventTab==='math'&&stageState().games.includes('math')&&!event.completed&&!stageState().done.math)mathGame(box);
 else showTaskSection(box);
 if(eventTab!=='tasks')click(a,'← К заданиям',()=>{eventTab='tasks';renderFarm()});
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
   if(storage().medal){
    const medal=h('div',undefined,achievements,'nyMedal');
    medal.innerHTML='<svg viewBox="0 0 90 90" width="70" height="70" role="img" aria-label="Медаль с новогодней ёлкой"><circle cx="45" cy="45" r="39" fill="#c89f38" stroke="#ffe2a1" stroke-width="6"/><path d="M45 12L27 43H35L19 64H71L55 43H63Z" fill="#286a43"/><rect x="41" y="64" width="8" height="12" fill="#865338"/><path d="M45 14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffe26b"/></svg>';
    h('b','Новый год 2027 — ёлка с золотой звездой',medal);
   }
   else h('p','🎄 Новый год 2027 — медаль за завершение 20 уровней новогодней ёлки (ещё не получена).',achievements);
   h('p','Боёв сыграно: '+Math.floor(farm.totals?.battles||0),achievements);
   h('p','Боевых медалей: '+Math.floor(farm.totals?.medals||0),achievements);
   h('p','Урожая собрано: '+totalCrops(),achievements);
   h('p','Рыбак поймал: '+Math.floor(farm.fishermanCaught||0)+' рыб',achievements);
  }else{
   h('h3','✨ Постоянные бонусы',achievements);
   if(storage().medal){
    h('div','🎄 Новый год 2027 — бонус к зарабатываемым монетам +1%',achievements,'nyMedal');
    h('p','Действует с '+new Date(storage().bonusAt||Date.now()).toLocaleString('ru-RU')+' на всей территории усадьбы.',achievements);
   }else h('p','Пока нет постоянных бонусов. Пройди новогодний ивент и получи +1% к заработку монет.',achievements);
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
.nyEventTop{display:flex;flex-wrap:wrap;gap:12px}.nyTreePreview{width:min(300px,100%);flex:none}.nyTreePreview svg{width:100%;height:auto}.nyEventTop>div:last-child{flex:1;min-width:180px}
.nyQuest{padding:12px;border:1px solid #6b8867;border-radius:10px;margin:10px 0;background:#243829}
.nyQuest progress{display:block;width:100%;margin:7px 0}.nyQuest p{margin:8px 0}
.nyTabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.nyTabs button.active{background:#557d4b}
.nyWordGrid{display:grid;gap:4px;max-width:440px;margin:12px 0}
.nyWordGrid button{min-height:38px;padding:3px;background:#e1eaf2;color:#25382b;font-size:19px;font-weight:bold}
.nyWordGrid button.selected{background:#7dd19b}
.nySimon{display:grid;grid-template-columns:repeat(2,minmax(65px,100px));gap:10px;margin:12px 0}
.nySimon button{font-size:35px;height:80px;opacity:.6;transition:opacity .15s,transform .15s}.nySimon button.lit{opacity:1;background:#8ba444;transform:scale(1.08)}
.nyPairs{display:grid;grid-template-columns:repeat(4,minmax(45px,75px));gap:8px}
.nyPairs button{min-height:62px;font-size:28px}.nyMedal{padding:12px;border:1px solid #dcba68;background:#493b24;border-radius:10px}
#nyEventTree:hover,#nyEventTree:focus{filter:brightness(1.2)}
`;
const previousShowWorld=showWorld;showWorld=function(){previousShowWorld();seasonOverlay();treeOnMap()};
const previousSwitchEstateMap=switchEstateMap;switchEstateMap=function(side){previousSwitchEstateMap(side);seasonOverlay();treeOnMap()};
const previousRenderFarm=renderFarm;renderFarm=function(){
 if(farmPage==='Новогодний ивент'||farmPage==='Профиль'){
  const root=$id('farm');root.replaceChildren();
  const navigation=h('div',undefined,root,'nyPageNavigation');
  click(navigation,'← На карту усадьбы',()=>{farmPage='Поле';showWorld()});
  if(farmPage==='Новогодний ивент'){
   if(active())eventPanel(root);
   else h('p','Новогодний ивент завершился 10 января 2027 года. Медаль и бонус остаются у получивших их игроков.',root);
  }else profilePanel(root);
  return;
 }
 previousRenderFarm();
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
repaint();updateHUD();setInterval(repaint,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){repaint();updateHUD()}});
})();
