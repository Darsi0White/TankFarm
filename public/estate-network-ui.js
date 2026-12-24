import {network,dispatchSale,dispatchProduction,cancelShipment,settle,projects,startProject,freightFee,freightLeg,shipmentState} from './estate-network-engine.js?v=20261224-calendar-test-v2';
const fmt=n=>Number(n||0).toLocaleString('ru-RU'),key='tf-estate-experiments-v1';
let settings={projects:true,journal:true};try{Object.assign(settings,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}delete settings.logistics;
const staging=()=>window.__TANKFARM_DEV_ALLOWED__&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
const enabled=k=>k==='logistics'||settings[k]!==false;
let root,button,dialog,toast,timerToast,tab='logistics',context='',error='';
const make=(parent,tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const btn=(parent,text,action,disabled=false)=>{let b=make(parent,'button',text);b.type='button';b.disabled=disabled;b.onclick=()=>{try{error='';action();render()}catch(e){if(dialog?.open){error=e.message;render()}else window.alert(e.message)}};return b};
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
   result.push({kind,old,recipe:i,out:r.out,inputs:r.inputs,min:r.min,source:[...new Set(Object.keys(r.inputs).map(k=>ingredientSource70(k)||marketCategory(k)))].join(' + ')});
  }
 }
 return result;
}
// All market and factory entry points use these same validation and reservation paths.
function notifyFreight(message){if(!root)return;if(!toast){toast=make(root,'div',undefined,'tfFreightToast');toast.setAttribute('role','status')}toast.textContent=message;toast.hidden=false;toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show');clearTimeout(timerToast);timerToast=setTimeout(()=>{toast.hidden=true},3500)}
function saveChange(){save();window.tankFarm2Beta?.refresh?.();if(typeof farmPage!=='undefined'&&!document.getElementById('farm')?.hidden)renderFarm()}
function marketQuote(k,n){n=Math.floor(Number(n));if(!Number.isSafeInteger(n)||n<1||n>10000)throw Error('Количество должно быть от 1 до 10 000');const unit=Math.round(value(k));if(!Number.isSafeInteger(unit)||unit<=0)throw Error('Этот товар нельзя отправить');const goods={[k]:n};return {fee:freightFee(goods),time:2*freightLeg(goods,farm,TF2Progression.dailyNow(),TF2Progression.dailyBonus(farm,'freight')),proceeds:Math.round(tf2MarketRevenue(unit*n)),unit}}
function sendMarket(k,n){const q=marketQuote(k,n);const s=dispatchSale(farm,k,Number(n),q.unit,marketCategory(k),Date.now(),q.proceeds,TF2Progression.dailyNow(),TF2Progression.dailyBonus(farm,'freight'));saveChange();notifyFreight('Груз отправлен · '+seconds(s.end-s.start));if(dialog?.open)render();return s;}
function sendRecipe(kind,index,n){n=Number(n);const r=routes().find(x=>x.kind===kind&&x.recipe===Number(index));if(!r)throw Error('Рецепт или предприятие не открыты');const s=dispatchProduction(farm,{...r,duration:Math.round(tf2Duration('factory',r.min*n*60000))},n,Date.now(),TF2Progression.dailyNow(),TF2Progression.dailyBonus(farm,'freight'));saveChange();notifyFreight('Сырьё отправлено · '+seconds(s.end-s.start));if(dialog?.open)render();return s}
function quantity(p,max=10000){let q=make(p,'input');q.type='number';q.min='1';q.max=String(Math.max(1,Math.min(10000,max)));q.value='1';q.setAttribute('aria-label','Количество');return q}
function select(p,items,label){let s=make(p,'select');s.setAttribute('aria-label',label);items.forEach(([v,t])=>{let o=make(s,'option',t);o.value=v});return s}
function shipmentCard(parent,s){
 const state=shipmentState(s),a=make(parent,'article',undefined,'tfNetPanel tfCargo');a.dataset.shipment=String(s.id);
 const heading=make(a,'div',undefined,'tfCargoHeading');make(heading,'strong',s.type==='sale'?'Продажа · '+s.item:s.target);make(heading,'span',state.label,'tfCargoStatus');
 make(a,'p',listGoods(s.goods),'tfCargoGoods');
 const route=make(a,'div',undefined,'tfCargoRoute');make(route,'span',s.source||'Склад');make(route,'span',s.target);
 const road=make(a,'div',undefined,'tfCargoRoad');const truck=make(road,'div',undefined,'tfCargoTruck');truck.setAttribute('aria-hidden','true');make(truck,'span',undefined,'tfTruckBody');make(truck,'span',undefined,'tfTruckCab');make(truck,'span',undefined,'tfTruckWheel rear');make(truck,'span',undefined,'tfTruckWheel front');
 const bottom=make(a,'div',undefined,'tfCargoBottom');make(bottom,'strong',seconds(state.remaining),'tfCargoTime');
 make(bottom,'span',s.type==='sale'?'К получению: '+fmt(s.proceeds)+' монет':'Обработка: '+seconds(s.duration),'tfCargoPayout');
 let abandon=btn(bottom,'Вернуть груз',()=>{if(cancelShipment(farm,s.id,Date.now()))saveChange();else throw Error('Груз уже доставлен — отмена недоступна')},!state.cancelable);abandon.className='tfCargoCancel';abandon.hidden=!state.cancelable;
 updateCargo(a,s);return a;
}
function updateCargo(a,s){if(!s)return;let state=shipmentState(s);a.classList.toggle('returning',state.returning);a.querySelector('.tfCargoStatus').textContent=state.label;a.querySelector('.tfCargoTime').textContent=state.remaining?seconds(state.remaining):s.type==='production'?'На разгрузке':'Возврат';const truck=a.querySelector('.tfCargoTruck');truck.style.left=(state.travel*100)+'%';const cancel=a.querySelector('.tfCargoCancel');cancel.disabled=!state.cancelable;cancel.hidden=!state.cancelable;}
function mountShipments(p,type,kind){
 const net=network(farm),items=net.shipments.filter(s=>(!type||s.type===type)&&(!kind||s.kind===kind||s.old===kind));
 if(!items.length&&kind)return;
 const wrap=make(p,'div',undefined,'tfShipmentBoard');let h=make(wrap,'div',undefined,'tfShipmentBoardHead');make(h,'h3',type==='sale'?'Машины в рейсе':kind?'Доставка сырья':'Транспорт');make(h,'span',net.shipments.length+' / 5','tfCargoCapacity');
 if(!items.length)make(wrap,'p','Нет активных рейсов.','tfNetSub');
 for(const s of items)shipmentCard(wrap,s);
}
function logistics(p){
 const net=network(farm);
 make(p,'p','Оплаченные перевозки · завершено '+fmt(net.completed),'tfNetSub');
 const itemList=Object.entries(farm.stock||{}).filter(([k,n])=>n>0&&Number.isFinite(value(k))&&value(k)>0).sort((a,b)=>Number(marketCategory(b[0])===contextGroup[context])-Number(marketCategory(a[0])===contextGroup[context]));
 const sale=make(p,'article',undefined,'tfNetPanel');make(sale,'h3','Доставка на рынок');
 if(itemList.length){
  const row=make(sale,'div',undefined,'tfNetRow'),s=select(row,itemList.map(([k,n])=>[k,k+' · '+fmt(n)+' шт.']),'Товар'),q=quantity(row,itemList[0][1]),info=make(sale,'p',undefined,'tfNetSub');
  const update=()=>{q.max=String(Math.min(10000,farm.stock[s.value]||1));const n=Math.max(1,Math.min(Number(q.max),Math.floor(+q.value)||1)),v=marketQuote(s.value,n);info.textContent='Возврат через '+seconds(v.time)+' · '+fmt(v.proceeds)+' монет · перевозка '+fmt(v.fee)+' монет'};
  s.onchange=()=>{q.value=1;update()};q.oninput=update;update();
  btn(sale,'Отправить груз',()=>sendMarket(s.value,Math.floor(+q.value)),net.shipments.length>=5);
 }else make(sale,'p','Нет товаров на складе.');
 const production=make(p,'article',undefined,'tfNetPanel');make(production,'h3','Сырьё → производство');let rs=routes();
 if(rs.length){
  const row=make(production,'div',undefined,'tfNetRow'),s=select(row,rs.map((r,i)=>[i,r.kind+' · '+r.out]),'Предприятие и рецепт'),q=quantity(row),info=make(production,'p',undefined,'tfNetSub');
  const update=()=>{let r=rs[+s.value],n=Math.max(1,Math.min(10000,Math.floor(+q.value)||1)),goods=Object.fromEntries(Object.entries(r.inputs).map(([k,v])=>[k,v*n]));info.textContent=r.source+' → '+r.kind+' · '+listGoods(goods)+' · доставка '+seconds(freightLeg(goods,farm,TF2Progression.dailyNow(),TF2Progression.dailyBonus(farm,'freight')))+' · '+fmt(freightFee(goods))+' монет · обработка '+seconds(tf2Duration('factory',r.min*n*60000));};
  s.onchange=update;q.oninput=update;update();
  btn(production,'Доставить и запустить',()=>sendRecipe(rs[+s.value].kind,rs[+s.value].recipe,Math.floor(+q.value)),net.shipments.length>=5);
 }else make(production,'p','Постройте производство и приобретите рецепт.');
 mountShipments(p);
}
function projectsPanel(p){
 let state=farm.estateNetwork?.projects||{};make(p,'p','Завершённый проект открывает знак в летописи. Денежных бонусов пока нет.','tfNetSub');
 for(const project of projects){let s=state[project.id]||{done:0,end:0};let a=make(p,'article',undefined,'tfNetPanel tfProject');let top=make(a,'div',undefined,'tfProjectTop');make(top,'span',project.icon,'tfProjectIcon');let text=make(top,'div');make(text,'h3',project.name);make(text,'small','Уровень '+project.level+' · '+s.done+'/'+project.steps.length);
  const steps=make(a,'div',undefined,'tfProjectSteps');project.steps.forEach((v,i)=>{let b=make(steps,'span',i<s.done?'✓':i===s.done&&s.end?'◷':String(i+1));b.className=i<s.done?'done':i===s.done?'current':'';b.title=v.name});
  if(s.done>=project.steps.length){make(a,'strong','Проект завершён · знак в летописи');continue}
  let stage=project.steps[s.done];make(a,'strong',stage.name);make(a,'p',fmt(stage.coins)+' монет · '+listGoods(stage.goods)+' · '+seconds(stage.minutes*60000),'tfNetSub');
  if(s.end){let t=make(a,'p',seconds(s.end-Date.now()));t.dataset.netTime=s.end}
  else btn(a,'Начать этап',()=>{if(!enabled('projects'))throw Error('Проекты отключены');startProject(farm,project.id,level());saveChange()},!enabled('projects')||level()<project.level);
 }
}
function journal(p){
 make(p,'p','Личные достижения усадьбы. Знаки пока декоративные и не меняют заработок.','tfNetSub');
 const stats=[['Земледелец',Object.values(farm.harvested||{}).reduce((a,b)=>a+(Number(b)||0),0),1000],['Логист',farm.estateNetwork?.completed||0,100],['Строитель',projects.filter(pr=>(farm.estateNetwork?.projects?.[pr.id]?.done||0)>=pr.steps.length).length,3],['Верность усадьбе',farm.dailyVisit?.best||0,150]];
 for(const [title,n,target] of stats){let a=make(p,'article',undefined,'tfNetPanel');make(a,'strong',(n>=target?'🏅 ':'')+title);make(a,'p',fmt(n)+' / '+fmt(target));let bar=make(a,'progress');bar.max=target;bar.value=Math.min(n,target)}
}
function close(){dialog?.close();dialog?.remove();dialog=null;button?.focus()}
function render(){if(!dialog?.open)return;dialog.replaceChildren();let card=make(dialog,'section',undefined,'tfNetCard');let header=make(card,'header',undefined,'tfNetHead');make(header,'h2','Транспорт');btn(header,'×',close);let nav=make(card,'nav',undefined,'tfNetRow');for(const [k,name] of [['logistics','Логистика'],['projects','Проекты'],['journal','Летопись']])if(enabled(k)){let b=btn(nav,name,()=>{tab=k});b.classList.toggle('chosen',tab===k)}if(error)make(card,'p',error,'tfNetError');
 if(tab==='logistics')logistics(card);else if(tab==='projects')projectsPanel(card);else journal(card);
}
function open(which){if(!enabled(which))return;tab=which;error='';if(!dialog){dialog=make(root,'dialog',undefined,'tfNetDialog');dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',e=>{if(e.target===dialog)close()});dialog.showModal()}render()}
function refresh(){if(!button)return;button.hidden=!contextGroup[context]&&context!=='market';const count=farm.estateNetwork?.shipments?.length||0;button.textContent=count?'Транспорт · '+count:'Транспорт';}
export function attach(container){root=container;let bar=root.querySelector('#tf2InteriorBar');if(bar){button=btn(bar,'Транспорт',()=>open('logistics'));button.id='tf2InteriorLogistics';button.hidden=true}
 window.TFNetwork={refreshCalendar(){if(dialog?.open)render();refresh()},enabled,setFeature(k,v){if(!staging()||!['projects','journal'].includes(k))return;settings[k]=!!v;localStorage.setItem(key,JSON.stringify(settings));if(dialog&&tab===k&&!v)close();refresh()},setContext(kind){context=kind;refresh()},refresh,marketQuote,sendMarket,sendRecipe,mountShipments,fee:freightFee,leg:goods=>freightLeg(goods,farm,TF2Progression.dailyNow(),TF2Progression.dailyBonus(farm,'freight')),shipmentState};
 refresh();if(typeof farmPage!=='undefined'&&!document.getElementById('farm')?.hidden)renderFarm();
 setInterval(()=>{try{const before=farm.coins,beforeJobs=farm.jobs?.length||0,changed=settle(farm,Date.now(),recordCropSale);if(changed){saveChange();if(farm.coins>before)notifyFreight('Машина вернулась · +'+fmt(farm.coins-before)+' монет');else if((farm.jobs?.length||0)>beforeJobs)notifyFreight('Сырьё доставлено · производство запущено');refresh();if(dialog?.open)render()}for(const a of document.querySelectorAll('[data-shipment]'))updateCargo(a,farm.estateNetwork?.shipments?.find(s=>String(s.id)===a.dataset.shipment));if(dialog?.open)for(const e of dialog.querySelectorAll('[data-net-time]'))e.textContent=seconds(Number(e.dataset.netTime)-Date.now());refresh()}catch(e){console.warn('Estate network',e)}},1000);
}
