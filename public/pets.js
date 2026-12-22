import {PET_LEVEL,PETS,PMAP,FOODS,HOMES,state,capacity,homeCost,trainCost,needXP,fedHours,condition,acquire,upgradeHome,buyFood,feed,play,train,tricks} from './pets-engine.js?v=20261222-companions-v1';
import {mountPets} from './pets-3d.js?v=20261222-companions-v1';
const demo=/^\/pets-preview(?:\.html)?\/?$/.test(location.pathname),active=demo||window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
let screen=null,view=null,interval=0,preview='',tab='care';
const h=(tag,p,t,cl)=>{let o=document.createElement(tag);if(t!=null)o.textContent=t;if(cl)o.className=cl;if(p)p.append(o);return o};
const b=(p,label,fn,disabled=false,cl='')=>{let o=h('button',p,label,cl);o.type='button';o.disabled=disabled;o.onclick=fn;return o};
const fmt=n=>Math.floor(n||0).toLocaleString('ru-RU'),time=ms=>{let n=Math.max(0,Math.ceil(ms/60000));return n?Math.floor(n/60)+' ч '+n%60+' мин':'Готово'};
const levelNow=()=>demo?1000:level();
const get=()=>farm.estatePets=state(farm.estatePets);
const enabled=()=>active&&levelNow()>=PET_LEVEL;
function persist(){if(!demo)save()}
function action(f){let s=get();if(f(s)!==false)persist();render()}
function panel(p,title){let o=h('section',p,undefined,'pcPanel');h('h2',o,title);return o}
function meter(p,title,val,max=100){let r=h('div',p,undefined,'pcMeter');h('span',r,title);let x=h('progress',r);x.max=max;x.value=val;h('small',r,fmt(val)+' / '+max);return r}
function close(){if(!screen)return;clearInterval(interval);try{view?.dispose()}catch{}view=null;screen.remove();screen=null;persist()}
function open(){if(!enabled())return false;close();if(!document.getElementById('petsStyle')){let l=h('link',document.head);l.id='petsStyle';l.rel='stylesheet';l.href='/pets.css?v=20261222-companions-v1'}screen=h('dialog',document.body,undefined,'pcScreen');screen.id='tfPets';screen.setAttribute('aria-label','Питомцы усадьбы');screen.addEventListener('cancel',e=>{e.preventDefault();close()});screen.showModal?.();if(!screen.open)screen.setAttribute('open','');preview='';render();interval=setInterval(refresh,2000);return true}
function refresh(){if(!screen)return;let s=get(),p=s.pets.find(x=>x.id===s.active);if(!p)return;let c=condition(p,s);for(let n of screen.querySelectorAll('[data-pc]')){let k=n.dataset.pc;if(k==='food'||k==='mood'){n.querySelector('progress').value=c[k];n.querySelector('small').textContent=fmt(c[k])+' / 100'}else if(k==='train'){n.textContent=c.train?'Тренировка через '+time(c.train):'Тренировать · '+fmt(trainCost(p));n.disabled=!!c.train||c.food<20||p.lv>=50||farm.coins<trainCost(p)}else if(k==='play')n.disabled=Date.now()<p.played+30*60000;else if(k==='feed')n.disabled=c.food>85||!(s.food[PMAP[p.id].food]>0);else if(k==='stockFeed')n.disabled=c.food>85||!FOODS[PMAP[p.id].food].stock.some(n=>(farm.stock?.[n]||0)>0)}}
function render(){if(!screen)return;try{view?.dispose()}catch{}view=null;
 const s=get(),p=s.pets.find(x=>x.id===s.active),spec=PMAP[preview]||PMAP[p?.id]||PETS[0],scroll=screen.scrollTop;screen.replaceChildren();
 let header=h('header',screen,undefined,'pcHeader'),head=h('div',header);h('small',head,'Усадьба · личное хозяйство');h('h1',head,'Двор питомцев');h('p',head,fmt(farm.coins)+' монет · Домик '+s.home+'/10 · '+s.pets.length+'/'+capacity(s)+' мест');b(header,'← К усадьбе',close);
 let main=h('div',screen,undefined,'pcLayout'),left=panel(main,preview?'Предпросмотр · '+spec.name:p?p.name:'Будущий питомец'),stage=h('div',left,undefined,'pcStage');
 try{view=mountPets(stage,spec,s.home)}catch(e){h('p',stage,'На устройстве недоступен 3D-просмотр. Управление питомцами продолжает работать.')}
 let tools=h('div',left,undefined,'pcActions');b(tools,'↶',()=>view?.rotate(-.4));b(tools,'↷',()=>view?.rotate(.4));b(tools,'−',()=>view?.zoom(.12));b(tools,'+',()=>view?.zoom(-.12));if(preview)b(tools,'Вернуться к моему питомцу',()=>{preview='';render()});
 h('h3',left,HOMES[s.home-1]);h('p',left,'Кормления хватает на '+fedHours(s)+' ч. Вместимость '+capacity(s)+' питомцев. Без кормления питомцы не исчезают и не погибают — просто отдыхают.');b(left,s.home>=10?'Максимальный уровень':'Улучшить домик · '+fmt(homeCost(s))+' монет',()=>action(s=>upgradeHome(s,farm)),s.home>=10||farm.coins<homeCost(s),'pcPrimary');
 if(s.home<10)h('small',left,'Следующий вид: '+HOMES[s.home]);
 let right=h('div',main),nav=h('nav',right,undefined,'pcActions');for(let [id,label] of [['care','Мои питомцы'],['shop','Питомник'],['food','Корм и запасы']])b(nav,label,()=>{tab=id;preview='';render()},false,tab===id?'pcActive':'');
 if(tab==='care'){let q=panel(right,'Мои питомцы');if(!s.pets.length){h('p',q,'Выбери первого питомца в питомнике. У каждого собственный уровень, имя и привязанность.');b(q,'Выбрать питомца',()=>{tab='shop';render()},false,'pcPrimary')}else{
 let roster=h('div',q,undefined,'pcActions');for(let a of s.pets)b(roster,a.name+' · '+a.lv,()=>action(s=>{s.active=a.id;preview=''}),false,a.id===s.active?'pcActive':'');
 if(p){let c=condition(p,s);let name=h('input',q);name.maxLength=24;name.value=p.name;name.placeholder='Кличка';name.setAttribute('aria-label','Кличка питомца');b(q,'Сохранить кличку',()=>action(()=>{p.name=name.value.trim().slice(0,24)||PMAP[p.id].name}));
 meter(q,'Уровень '+p.lv+' / 50',p.xp,needXP(p));meter(q,'Сытость',c.food).dataset.pc='food';meter(q,'Настроение',c.mood).dataset.pc='mood';meter(q,'Привязанность',p.bond);
 let grid=h('div',q,undefined,'pcActions');b(grid,'Покормить · '+FOODS[PMAP[p.id].food].n,()=>action(s=>feed(s,p,farm)),false,'pcPrimary').dataset.pc='feed';b(grid,'Покормить продуктом со склада',()=>action(s=>feed(s,p,farm,true))).dataset.pc='stockFeed';b(grid,'Поиграть',()=>action(s=>play(s,p))).dataset.pc='play';b(grid,'Тренировать · '+fmt(trainCost(p)),()=>action(s=>train(s,p,farm)),false,'pcPrimary').dataset.pc='train';
 h('h3',q,'Выученные команды');h('p',q,tricks(p).join(' · '));h('small',q,'Игра — каждые 30 минут. Тренировка — раз в два часа. Уровень и привязанность сохраняются; медали и бонусы усадьбы не изменяются.');
 }}}
 if(tab==='shop'){let q=panel(right,'Питомник · '+PETS.length+' видов и пород'),grid=h('div',q,undefined,'pcGrid');for(let m of PETS){let card=h('article',grid,undefined,'pcCard');let chips=h('div',card,undefined,'pcSwatches');for(let color of [m.color,m.accent])h('i',chips).style.background=color;h('strong',card,m.name);h('small',card,'Усадьба '+m.level+' · '+FOODS[m.food].n);b(card,'Осмотреть 3D',()=>{preview=m.id;render()});let owned=s.pets.some(p=>p.id===m.id),locked=levelNow()<m.level;b(card,owned?'Уже живёт у тебя':locked?'Закрыто до '+m.level:s.pets.length>=capacity(s)?'Нужен домик больше':fmt(m.cost)+' монет',()=>action(s=>{if(acquire(s,m.id,levelNow(),farm)){preview='';tab='care';return true}return false}),owned||locked||s.pets.length>=capacity(s)||farm.coins<m.cost,'pcPrimary')}}
 if(tab==='food'){let q=panel(right,'Магазин кормов');for(let [k,f] of Object.entries(FOODS)){let c=h('article',q,undefined,'pcCard');h('strong',c,f.n+' · '+fmt(s.food[k]||0)+' порций');h('p',c,'Подходят продукты: '+f.stock.join(', '));let a=h('div',c,undefined,'pcActions');for(let n of [1,5,20])b(a,'Купить '+n+' · '+fmt(f.cost*n),()=>action(s=>buyFood(s,farm,k,n)),farm.coins<f.cost*n)}}
 refresh();screen.scrollTop=scroll;
}
if(active){window.TFCompanions={open,close,unlockLevel:PET_LEVEL};if(demo)open()}
