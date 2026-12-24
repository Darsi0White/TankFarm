import {network,dispatchSale,dispatchProduction,cancelShipment,settle,projects,startProject} from './estate-network-engine.js?v=20261224';
const fmt=n=>Number(n||0).toLocaleString('ru-RU'),key='tf-estate-experiments-v1';
let settings={logistics:true,projects:true,journal:true};try{Object.assign(settings,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const staging=()=>window.__TANKFARM_DEV_ALLOWED__&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
const enabled=k=>settings[k]!==false;
let root,button,dialog,tab='logistics',context='',error='',last='';
const make=(parent,tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const btn=(parent,text,action,disabled=false)=>{let b=make(parent,'button',text);b.type='button';b.disabled=disabled;b.onclick=()=>{try{error='';action();render()}catch(e){error=e.message;render()}};return b};
const listGoods=g=>Object.entries(g).map(([k,n])=>k+' × '+fmt(n)).join(' · ');
const seconds=t=>{let s=Math.max(0,Math.ceil(t/1000));return s>=3600?Math.floor(s/3600)+' ч '+Math.floor(s%3600/60)+' мин':Math.floor(s/60)+' мин '+s%60+' сек'};
const contextGroup={field:'Поле',garden:'Сад',animal:'Животные',pond:'Рыба',mine:'Шахта',factory:'Производство',fisher:'Рыба'};
function routes(){
 if(!zoneOpen('Производство'))return [];
 const l=level(),result=[];
 for(const [kind,,unlock,old] of enterprise62){
  if(l<unlock||(!farm.build?.[kind]&&!farm.build?.[old||kind]))continue;
  for(const [i,r] of recipes62[kind].entries()){
   if(!(farm.recipeLicenses69?.[kind]?.[i]||(devSnapshot&&devAllBuildings)))continue;
   if(l<Math.max(unlock+i*3,recipeSourceLevel70(r)))continue;
   result.push({kind,old,out:r.out,inputs:r.inputs,min:r.min,source:[...new Set(Object.keys(r.inputs).map(k=>ingredientSource70(k)||marketCategory(k)))].join(' + ')});
  }
 }
 return result;
}
function saveChange(){save();window.tankFarm2Beta?.refresh?.();if(typeof farmPage!=='undefined'&&!document.getElementById('farm')?.hidden)renderFarm()}
function quantity(p,max=10000){let q=make(p,'input');q.type='number';q.min='1';q.max=String(Math.max(1,Math.min(10000,max)));q.value='1';q.setAttribute('aria-label','Количество');return q}
function select(p,items,label){let s=make(p,'select');s.setAttribute('aria-label',label);items.forEach(([v,t])=>{let o=make(s,'option',t);o.value=v});return s}
function logistics(p){
 const net=network(farm);
 make(p,'p','Грузы '+net.shipments.length+'/5 · Доставлено '+fmt(net.completed),'tfNetSub');
 const itemList=Object.entries(farm.stock||{}).filter(([k,n])=>n>0&&Number.isFinite(value(k))&&value(k)>0).sort((a,b)=>Number(marketCategory(b[0])===contextGroup[context])-Number(marketCategory(a[0])===contextGroup[context]));
 const sale=make(p,'article',undefined,'tfNetPanel');make(sale,'h3','Доставка на рынок');
 if(itemList.length&&enabled('logistics')){
  const row=make(sale,'div',undefined,'tfNetRow'),s=select(row,itemList.map(([k,n])=>[k,k+' · '+fmt(n)+' шт.']),'Товар'),q=quantity(row,itemList[0][1]),info=make(sale,'p',undefined,'tfNetSub');
  const update=()=>{const n=Math.max(1,Math.min(10000,Math.floor(+q.value)||1));q.max=String(Math.min(10000,farm.stock[s.value]||1));const unit=Math.floor(Math.min(value(s.value),tf2MarketRevenue(value(s.value))));info.textContent=marketCategory(s.value)+' → Рынок · '+fmt(unit*n)+' монет · доставка '+fmt(5+Math.ceil(n/25))+' монет'};
  s.onchange=update;q.oninput=update;update();
  btn(sale,'Отправить груз',()=>{if(!enabled('logistics'))throw Error('Логистика отключена');dispatchSale(farm,s.value,Math.floor(+q.value),Math.floor(Math.min(value(s.value),tf2MarketRevenue(value(s.value)))),marketCategory(s.value));saveChange()});
 }else make(sale,'p',enabled('logistics')?'Нет товаров на складе.':'Новые перевозки отключены.');
 const production=make(p,'article',undefined,'tfNetPanel');make(production,'h3','Сырьё → производство');let rs=routes();
 if(rs.length&&enabled('logistics')){
  const row=make(production,'div',undefined,'tfNetRow'),s=select(row,rs.map((r,i)=>[i,r.kind+' · '+r.out]),'Предприятие и рецепт'),q=quantity(row),info=make(production,'p',undefined,'tfNetSub');
  const update=()=>{let r=rs[+s.value],n=Math.max(1,Math.min(10000,Math.floor(+q.value)||1));info.textContent=r.source+' → '+r.kind+' · '+listGoods(Object.fromEntries(Object.entries(r.inputs).map(([k,v])=>[k,v*n])))+' → '+r.out+' × '+n+' · обработка '+seconds(tf2Duration('factory',r.min*n*60000));};
  s.onchange=update;q.oninput=update;update();
  btn(production,'Доставить и запустить',()=>{if(!enabled('logistics'))throw Error('Логистика отключена');let r=rs[+s.value],n=Math.floor(+q.value);dispatchProduction(farm,{...r,duration:Math.round(tf2Duration('factory',r.min*n*60000))},n);saveChange()});
 }else make(production,'p',enabled('logistics')?'Постройте производство и приобретите рецепт.':'Новые перевозки отключены.');
 for(const s of net.shipments){const a=make(p,'article',undefined,'tfNetPanel tfCargo');make(a,'strong',s.source+' → '+s.target);make(a,'p',listGoods(s.goods));let rail=make(a,'div',undefined,'tfCargoRail');let fill=make(rail,'span');fill.style.width=Math.max(0,Math.min(100,(Date.now()-s.start)/(s.end-s.start)*100))+'%';fill.dataset.netStart=s.start;fill.dataset.netEnd=s.end;make(fill,'i','🚚');let t=make(a,'small',s.end<=Date.now()?'Ожидает свободное предприятие':seconds(s.end-Date.now()));t.dataset.netTime=s.end;btn(a,'Отменить и вернуть груз',()=>{if(cancelShipment(farm,s.id))saveChange()});}
}
function projectsPanel(p){
 let state=farm.estateNetwork?.projects||{};
 for(const project of projects){let s=state[project.id]||{done:0,end:0};let a=make(p,'article',undefined,'tfNetPanel tfProject');let top=make(a,'div',undefined,'tfProjectTop');make(top,'span',project.icon,'tfProjectIcon');let text=make(top,'div');make(text,'h3',project.name);make(text,'small','Уровень '+project.level+' · '+s.done+'/'+project.steps.length);
  const steps=make(a,'div',undefined,'tfProjectSteps');project.steps.forEach((v,i)=>{let b=make(steps,'span',i<s.done?'✓':i===s.done&&s.end?'◷':String(i+1));b.className=i<s.done?'done':i===s.done?'current':'';b.title=v.name});
  if(s.done>=project.steps.length){make(a,'strong','Проект завершён · знак в летописи');continue}
  let stage=project.steps[s.done];make(a,'strong',stage.name);make(a,'p',fmt(stage.coins)+' монет · '+listGoods(stage.goods)+' · '+seconds(stage.minutes*60000),'tfNetSub');
  if(s.end){let t=make(a,'p',seconds(s.end-Date.now()));t.dataset.netTime=s.end}
  else btn(a,'Начать этап',()=>{if(!enabled('projects'))throw Error('Проекты отключены');startProject(farm,project.id,level());saveChange()},!enabled('projects')||level()<project.level);
 }
}
function journal(p){
 const stats=[['Земледелец',Object.values(farm.harvested||{}).reduce((a,b)=>a+(Number(b)||0),0),1000],['Логист',farm.estateNetwork?.completed||0,100],['Строитель',projects.filter(pr=>(farm.estateNetwork?.projects?.[pr.id]?.done||0)>=pr.steps.length).length,3],['Верность усадьбе',farm.dailyVisit?.best||0,150]];
 for(const [title,n,target] of stats){let a=make(p,'article',undefined,'tfNetPanel');make(a,'strong',(n>=target?'🏅 ':'')+title);make(a,'p',fmt(n)+' / '+fmt(target));let bar=make(a,'progress');bar.max=target;bar.value=Math.min(n,target)}
}
function close(){dialog?.close();dialog?.remove();dialog=null;button?.focus()}
function render(){if(!dialog?.open)return;dialog.replaceChildren();let card=make(dialog,'section',undefined,'tfNetCard');let header=make(card,'header',undefined,'tfNetHead');make(header,'h2','Развитие усадьбы');btn(header,'×',close);let nav=make(card,'nav',undefined,'tfNetRow');for(const [k,name] of [['logistics','Логистика'],['projects','Проекты'],['journal','Летопись']])if(enabled(k)||(k==='logistics'&&farm.estateNetwork?.shipments?.length)){let b=btn(nav,name,()=>{tab=k});b.classList.toggle('chosen',tab===k)}if(error)make(card,'p',error,'tfNetError');
 if(tab==='logistics')logistics(card);else if(tab==='projects')projectsPanel(card);else journal(card);
}
function open(which){if(!enabled(which)&&!(which==='logistics'&&farm.estateNetwork?.shipments?.length))return;tab=which;error='';if(!dialog){dialog=make(root,'dialog',undefined,'tfNetDialog');dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',e=>{if(e.target===dialog)close()});dialog.showModal()}render()}
function refresh(){if(!button)return;button.hidden=!Object.values(settings).some(Boolean)&&!farm.estateNetwork?.shipments?.length;const b=root.querySelector('#tf2InteriorLogistics');if(b)b.hidden=!enabled('logistics')||!contextGroup[context]&&context!=='market';}
export function attach(container){root=container;button=root.querySelector('#tf2NetworkButton');if(!button)return;button.onclick=()=>open(enabled('logistics')||farm.estateNetwork?.shipments?.length?'logistics':enabled('projects')?'projects':'journal');let bar=root.querySelector('#tf2InteriorBar');let quick=btn(bar,'🚚 Отправить груз',()=>open('logistics'));quick.id='tf2InteriorLogistics';quick.hidden=true;
 window.TFNetwork={enabled,setFeature(k,v){if(!staging()||!Object.hasOwn(settings,k))return;settings[k]=!!v;localStorage.setItem(key,JSON.stringify(settings));if(dialog&&tab===k&&!v)close();refresh()},setContext(kind){context=kind;refresh()},refresh};
 refresh();setInterval(()=>{try{if(settle(farm,Date.now(),recordCropSale)){saveChange();if(dialog?.open)render()}if(dialog?.open){for(const e of dialog.querySelectorAll('[data-net-time]'))e.textContent=Number(e.dataset.netTime)<=Date.now()?'Ожидает завершения':seconds(Number(e.dataset.netTime)-Date.now());for(const e of dialog.querySelectorAll('[data-net-start]'))e.style.width=Math.max(0,Math.min(100,(Date.now()-Number(e.dataset.netStart))/(Number(e.dataset.netEnd)-Number(e.dataset.netStart))*100))+'%'}}catch(e){console.warn('Estate network',e)}},1000);
}
