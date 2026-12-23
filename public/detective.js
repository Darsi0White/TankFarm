import {DETECTIVE_LEVEL,CASES,evidenceOf,initCase,collect,inspect,question,challenge,submitConclusion,rewardBudget,caseReward,BUREAU_TIERS,bureauLevel,solvedCount,upgradeBureau,currentWeek,nextWeekAt,listCases} from './detective-data.js?v=20261223-104-weekly-cap-v1';
import {mountRoom} from './detective-3d.js?v=20261222-detective-v2';
const demo=/^\/detective-preview(?:\.html)?\/?$/.test(location.pathname),active=demo||window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
let screen=null,view=null,caseId=CASES[0].id,roomNo=0,tab='scene',selection='',verdictWho='',verdictWhy='',cited=new Set(),notice='',cameraKey='',cameraPose=null,weekTimer=0,displayedWeek=-1,archiveOpen=false;
const h=(tag,p,t,cl)=>{let o=document.createElement(tag);if(t!=null)o.textContent=t;if(cl)o.className=cl;if(p)p.append(o);return o};
const b=(p,label,fn,disabled=false,cl='')=>{let o=h('button',p,label,cl);o.type='button';o.disabled=disabled;o.onclick=fn;return o};
const fmt=n=>Math.floor(n||0).toLocaleString('ru-RU'),lvl=()=>demo?1000:level();
const board=()=>farm.detective??={};
function caseClock(){if(!demo&&typeof devSnapshot!=='undefined'&&devSnapshot){let c=window.tankFarmSeasonalDev?.status?.();if(c?.simulated&&Number.isFinite(c.now))return c.now}return Date.now()}
const availableCases=()=>listCases(board(),caseClock());
function rewardLabel(c,ms){
 const p=board().cases?.[c.id];
 if(p?.solved)return Number.isFinite(p.rewardPaid)?'Начислено: '+fmt(p.rewardPaid)+' монет':'Дело уже закрыто';
 const paid=caseReward(board(),c,ms);
 return 'Награда: '+fmt(paid)+' монет'+(paid<c.reward?' (обычно '+fmt(c.reward)+', с учётом лимита недели)':'')
}
const cur=()=>availableCases().find(c=>c.id===caseId)||CASES[0],get=()=>initCase(board(),caseId);
function rememberPose(){if(view?.getPose)cameraPose=view.getPose()}
function cameraFor(key){if(cameraKey!==key){cameraKey=key;cameraPose=null}return cameraPose}
function mountScene(stage,room,found,onPick,key){let pose=cameraFor(key);try{view=mountRoom(stage,room,found,onPick,pose)}catch(e){h('p',stage,'3D недоступно. Осмотри предметы с помощью списка.');console.warn(e)}}
function cameraControls(parent){let turns=h('div',parent,undefined,'dcActions');b(turns,'↶ Влево',()=>view?.rotate(-.33));b(turns,'↷ Вправо',()=>view?.rotate(.33));b(turns,'Наклон ↑',()=>view?.rotate(0,.15));b(turns,'Наклон ↓',()=>view?.rotate(0,-.15));b(turns,'−',()=>view?.zoom(.14));b(turns,'+',()=>view?.zoom(-.14));b(turns,'Сброс камеры',()=>view?.reset());h('small',parent,'Поворачивай сцену одним пальцем или мышью. Масштаб — двумя пальцами или колесом.')}

function saveIt(){if(!demo)save()}
function panel(p,title){let o=h('section',p,undefined,'dcPanel');h('h2',o,title);return o}
function choose(c){caseId=c.id;roomNo=0;tab='scene';selection='';notice='';cited=new Set();verdictWho=verdictWhy='';render()}
function pick(o){const p=get();collect(p,o);selection=o.id;notice='';saveIt();render()}
function close(){if(!screen)return;rememberPose();view?.dispose();view=null;clearInterval(weekTimer);weekTimer=0;screen.remove();screen=null;saveIt()}
function open(){if(!active||lvl()<DETECTIVE_LEVEL)return false;close();if(!document.getElementById('petsStyle')){let l=h('link',document.head);l.id='petsStyle';l.rel='stylesheet';l.href='/pets.css?v=20261222-companions-v1'}screen=h('dialog',document.body,undefined,'dcScreen');screen.id='tfDetective';screen.setAttribute('aria-label','Детективное бюро');screen.addEventListener('cancel',e=>{e.preventDefault();close()});screen.showModal?.();if(!screen.open)screen.setAttribute('open','');render();weekTimer=setInterval(()=>{if(screen&&displayedWeek!==currentWeek(caseClock()))render()},15000);return true}
function selectBox(parent,choices,value,fn,placeholder){let s=h('select',parent);let first=h('option',s,placeholder);first.value='';for(let [id,label] of choices){let a=h('option',s,label);a.value=id}s.value=value;s.onchange=()=>fn(s.value);return s}
function render(){if(!screen)return;rememberPose();view?.dispose();view=null;let ms=caseClock(),cases=listCases(board(),ms),budget=rewardBudget(board(),ms),week=budget.week;displayedWeek=week;let c=cases.find(x=>x.id===caseId);if(!c){c=CASES[0];caseId=c.id;roomNo=0}let p=get(),room=c.rooms[roomNo]||c.rooms[0],all=c.rooms.flatMap(r=>r.objects),evidence=evidenceOf(c),scroll=screen.scrollTop;
 screen.replaceChildren();let top=h('header',screen,undefined,'dcHeader'),name=h('div',top);h('small',name,'Усадьба · Бюро расследований');h('h1',name,'Детективное бюро');h('p',name,'Дела закрыты: '+solvedCount(board())+' · Бюро '+bureauLevel(board())+'/'+BUREAU_TIERS.length+' · '+fmt(farm.coins)+' монет');h('p',name,'Доход за неделю: '+fmt(budget.earned)+' / '+fmt(budget.limit)+' монет · Осталось '+fmt(budget.remaining));b(top,'← К усадьбе',close);
 let main=h('div',screen,undefined,'dcLayout'),left=panel(main,tab==='bureau'?'Здание бюро':c.title);
 let switcher=h('div',left,undefined,'dcActions');b(switcher,'Моё бюро',()=>{tab='bureau';notice='';render()},false,tab==='bureau'?'dcActive':'');b(switcher,'Расследования',()=>{tab='scene';notice='';render()},false,tab!=='bureau'?'dcActive':'');
 if(tab==='bureau'){
  const lv=bureauLevel(board()),tier=BUREAU_TIERS[lv-1],next=BUREAU_TIERS[lv],stage=h('div',left,undefined,'dcStage');h('h3',left,'Уровень '+lv+' — '+tier.name);mountScene(stage,{theme:'bureau',bureauLevel:lv,objects:[]},[],null,'bureau');cameraControls(left);
  let right=panel(main,'Развитие бюро');h('p',right,tier.desc);h('p',right,'Внешний вид на карте усадьбы и оснащение кабинета меняются с каждым улучшением.');
  if(next){h('h3',right,'Следующее улучшение — '+next.name);h('p',right,next.desc);h('p',right,'Закрытые дела: '+solvedCount(board())+' / '+next.solved+' · Стоимость '+fmt(next.cost)+' монет');b(right,'Улучшить бюро · '+fmt(next.cost),()=>{if(upgradeBureau(farm)){saveIt();window.tankFarm2Beta?.refresh?.();render()}},solvedCount(board())<next.solved||farm.coins<next.cost,'dcPrimary')}else h('p',right,'Максимальный уровень бюро достигнут.');
  for(let i=0;i<BUREAU_TIERS.length;i++){let card=h('article',right,undefined,'dcCard');h('strong',card,(i+1<=lv?'✓ ':'🔒 ')+(i+1)+' · '+BUREAU_TIERS[i].name);h('small',card,BUREAU_TIERS[i].desc)}
  screen.scrollTop=scroll;return
 }
 const current=cases.find(x=>x.week===week),list=h('div',left,undefined,'dcCaseList');
 if(current){let weekly=h('article',left,undefined,'dcCard');h('strong',weekly,'Дело недели · '+current.date);h('p',weekly,current.title+' · '+rewardLabel(current,ms));b(weekly,(board().cases?.[current.id]?.solved?'✓ Изучить закрытое дело':'Открыть расследование недели'),()=>choose(current),false,current.id===c.id?'dcActive':'dcPrimary');let next=new Date(nextWeekAt(ms)+4*3600000).toISOString().slice(0,10);h('small',weekly,'Следующее дело и обновление лимита: '+next+' · понедельник, 00:00 (Самара)');h('p',weekly,'Общий лимит — '+fmt(budget.limit)+' монет за все дела, включая архив и сюжет. После его исчерпания дела можно закрывать для развития бюро, но без монет. Остаток не переносится.')}
 h('h3',left,'Основные дела');for(let x of CASES){let done=board().cases?.[x.id]?.solved,locked=lvl()<x.unlock;b(list,(done?'✓ ':locked?'🔒 ':'')+x.title+(locked?' · '+x.unlock:''),()=>choose(x),locked,x.id===c.id?'dcActive':'')}left.append(list);
 let past=cases.filter(x=>x.week!=null&&x.week!==week);if(past.length){let details=h('details',left);details.open=archiveOpen||c.week!=null&&c.week!==week;details.ontoggle=()=>archiveOpen=details.open;h('summary',details,'Архив еженедельных дел · '+past.length);let q=h('div',details,undefined,'dcCaseList');for(let x of past)b(q,(board().cases?.[x.id]?.solved?'✓ ':'')+x.date+' · '+x.title,()=>choose(x),false,x.id===c.id?'dcActive':'')}
 h('p',left,c.brief);h('small',left,rewardLabel(c,ms)+' · Улики изучены: '+evidence.filter(o=>p.examined.includes(o.id)).length+'/'+evidence.length);
 let nav=h('nav',left,undefined,'dcActions');for(let [id,label]of [['scene','Место происшествия'],['evidence','Улики'],['interview','Допросы'],['verdict','Вывод']])b(nav,label,()=>{tab=id;notice='';render()},false,tab===id?'dcActive':'');
 let right=panel(main,tab==='scene'?'Осмотр предметов':tab==='evidence'?'Журнал доказательств':tab==='interview'?'Показания':'Заключение по делу');
 if(p.solved){h('p',right,'✓ Дело закрыто. '+c.verdict,'dcEvidence');h('p',right,(Number.isFinite(p.rewardPaid)?p.rewardPaid===0?'Лимит недели исчерпан: дело засчитано без монет.':'Начислено '+fmt(p.rewardPaid)+' монет.':'Дело закрыто ранее: повторной выплаты нет.')+' Материалы можно продолжить просматривать.')}
 if(tab==='scene'){
 let tabs=h('div',left,undefined,'dcActions');c.rooms.forEach((r,i)=>b(tabs,r.n,()=>{roomNo=i;selection='';render()},false,i===roomNo?'dcActive':''));
 let stage=h('div',left,undefined,'dcStage');mountScene(stage,room,p.found,id=>{let o=room.objects.find(x=>x.id===id);if(o)pick(o)},caseId+'|'+roomNo);
 h('p',left,'Нажимай на предметы в комнате. Изучи найденные записки и записи, сравни их с показаниями.');cameraControls(left);
 let picks=h('div',right,undefined,'dcGrid');for(let o of room.objects)b(picks,(p.found.includes(o.id)?'✓ ':'')+o.n,()=>pick(o),false,selection===o.id?'dcActive':'');
 let o=all.find(o=>o.id===selection);if(o){let card=h('article',right,undefined,'dcCard');h('strong',card,o.n);h('p',card,o.desc);b(card,p.examined.includes(o.id)?'Изучено':'Внимательно осмотреть',()=>{inspect(p,o);saveIt();render()},p.examined.includes(o.id),'dcPrimary');if(p.examined.includes(o.id))h('p',card,o.detail,'dcEvidence')}
 }
 if(tab==='evidence'){if(!p.found.length)h('p',right,'Сначала найди улики на местах происшествия.');for(let o of all.filter(o=>p.found.includes(o.id))){let q=h('article',right,undefined,'dcCard');h('strong',q,o.n);h('p',q,p.examined.includes(o.id)?o.detail:o.desc);if(!p.examined.includes(o.id))b(q,'Изучить',()=>{inspect(p,o);saveIt();render()},false,'dcPrimary');else h('small',q,o.clue?'Добавлено к доказательствам':'Не связано с делом')}}
 if(tab==='interview'){for(let s of c.suspects){let q=h('article',right,undefined,'dcCard');h('strong',q,s.n);if(!p.interviewed.includes(s.id)){b(q,'Выслушать показания',()=>{question(p,s.id);saveIt();render()});continue}h('p',q,s.say);if(p.challenged.includes(s.id)){h('p',q,'После предъявления улики: '+s.reply,'dcEvidence');continue}let sel=selectBox(q,evidence.filter(o=>p.examined.includes(o.id)).map(o=>[o.id,o.n]),'',()=>{}, 'Выбрать улику');sel.onchange=()=>{};b(q,'Предъявить улику',()=>{notice=challenge(p,s,sel.value)?'Показания уточнены.':'Эта улика не подтверждает и не опровергает данные показания.';saveIt();render()},!p.examined.length)}}
 if(tab==='verdict'){if(!p.solved){h('p',right,'Назови причастного человека, обоснование и приложи доказательства. Без изучения ключевых материалов заключение не будет принято.');selectBox(right,c.suspects.map(s=>[s.id,s.n]),verdictWho,v=>verdictWho=v,'Кто причастен?');selectBox(right,c.reasons.map(r=>[r,r]),verdictWhy,v=>verdictWhy=v,'Каков обоснованный вывод?');h('h3',right,'Прикрепить доказательства');for(let o of evidence.filter(o=>p.examined.includes(o.id))){let q=h('label',right,undefined,'dcCard');let input=h('input',q);input.type='checkbox';input.checked=cited.has(o.id);input.onchange=()=>input.checked?cited.add(o.id):cited.delete(o.id);h('span',q,o.n+' — '+o.detail)}b(right,'Передать заключение',()=>{let result=submitConclusion(farm,c,verdictWho,verdictWhy,[...cited],caseClock());notice=result.why;if(result.ok)notice+=result.paid?' Начислено '+fmt(result.paid)+' монет. Остаток лимита: '+fmt(result.remaining)+'.':' Дело засчитано, но недельный лимит уже исчерпан.';saveIt();render()},false,'dcPrimary')}}
 if(notice)h('p',right,notice,'dcNotice');screen.scrollTop=scroll;
}
if(active){window.TFDetective={open,close,unlockLevel:DETECTIVE_LEVEL,level:()=>bureauLevel(board())};if(demo)open()}
