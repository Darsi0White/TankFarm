import {CATEGORIES,STATS,NODES,NODE_MAP,SLOTS,ITEMS,ITEM_MAP,APPEARANCE,normalize,bonuses,available,compatible,visibleSlots,switchGender,defaults,withItem} from './character-data.js?v=20261223-hero-v14';
import {mountCharacter} from './character-3d.js?v=20261223-hero-v14';
const staging=window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev';
const demo=/^\/character-preview(?:\.html)?\/?$/.test(location.pathname);
const active=staging||demo;
const money=x=>Math.round(x).toLocaleString('ru-RU'),pct=x=>(x*100).toLocaleString('ru-RU',{maximumFractionDigits:2})+'%';
const h=(tag,parent,content,cls)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;if(parent)parent.append(e);return e};
const btn=(parent,label,fn,disabled=false,cls='')=>{let b=h('button',parent,label,cls);b.type='button';b.disabled=disabled;b.onclick=fn;return b};
let lastState=null,bonusState=null,bonusLength=-1,bonusCache={};
function data(){if(!farm.character||typeof farm.character!=='object')farm.character={};if(lastState!==farm.character){lastState=normalize(farm.character);farm.character=lastState;bonusState=null}return lastState}
function currentBonuses(){const x=data();if(bonusState!==x||bonusLength!==x.skills.length){bonusState=x;bonusLength=x.skills.length;bonusCache=bonuses(x)}return bonusCache}
const discount=(key,n)=>Math.max(n===0?0:1,Math.round(Number(n)*(1-(currentBonuses()[key]||0))));
const duration=(key,n)=>Math.max(1,Number(n)*(1-(currentBonuses()[key]||0)));
function persist(){const x=data();x.profiles[x.gender]={appearance:x.appearance,equipped:x.equipped,name:x.name||''};save()}
function pay(n){if(!Number.isFinite(n)||n<0||farm.coins<n)return false;farm.coins-=n;return true}
function purchase(item,equip=true){let x=data();item=ITEM_MAP.get(item?.id);if(!compatible(item,x.gender)||level()<item.level)return false;if(!x.owned.includes(item.id)){if(!pay(item.cost))return false;x.owned.push(item.id)}if(equip)x.equipped=withItem(x.equipped,item);persist();return true}
function skillBuy(node){const x=data();node=NODE_MAP.get(node?.id);if(!node||!available(node,x,level())||!pay(node.cost))return false;x.skills.push(node.id);bonusState=null;persist();return true}
const thumbCache=new Map();let thumbObserver=null,thumbQueue=[],thumbTimer=0,thumbEpoch=0;
function stopThumbs(){thumbEpoch++;thumbObserver?.disconnect();thumbObserver=null;thumbQueue=[];clearTimeout(thumbTimer);thumbTimer=0}
function startThumbs(grid,profile,slot){stopThumbs();if(!view?.thumbnail||typeof IntersectionObserver!=='function')return;let epoch=thumbEpoch;function drain(){thumbTimer=0;if(epoch!==thumbEpoch||!grid.isConnected||!view)return;let card=thumbQueue.shift();if(!card)return;let item=ITEM_MAP.get(card.dataset.id),key=profile.gender+'|'+item.id+'|'+JSON.stringify(profile.appearance)+'|'+JSON.stringify(profile.equipped);let target=card.querySelector('.tfCharSwatch');if(target&&item){try{let src=thumbCache.get(key);if(!src){let base={...profile,appearance:{...profile.appearance},equipped:withItem(profile.equipped,item)};src=view.thumbnail(base,item.slot);if(src){if(thumbCache.size>120)thumbCache.delete(thumbCache.keys().next().value);thumbCache.set(key,src)}}if(src){let img=document.createElement('img');img.src=src;img.alt='';target.replaceChildren(img);target.classList.add('tfCharThumbReady')}}catch(e){console.warn('Превью предмета',e);stopThumbs();return}}if(thumbQueue.length)thumbTimer=setTimeout(drain,110)}thumbObserver=new IntersectionObserver(entries=>{for(let entry of entries){if(!entry.isIntersecting)continue;thumbObserver?.unobserve(entry.target);thumbQueue.push(entry.target)}if(!thumbTimer&&thumbQueue.length)thumbTimer=setTimeout(drain,60)},{root:matchMedia('(max-width:780px)').matches?null:grid,rootMargin:'40px'});for(let c of grid.querySelectorAll('.tfCharItem'))thumbObserver.observe(c)}
let modal=null,body=null,view=null,tab='wardrobe',slotId='top',preview=null,category='owner',selectedNode=null,portrait=false,graphDispose=null,renderedState=null,frameReq=0,shopFilter='all',status='';
function close(){stopThumbs();cancelAnimationFrame(frameReq);if(graphDispose){graphDispose();graphDispose=null}try{view?.dispose()}catch(e){console.warn('Character dispose',e)}view=null;if(modal){if(modal.open&&typeof modal.close==='function')modal.close();modal.remove()}modal=null;body=null;preview=null;document.removeEventListener('keydown',escapeKey,true)}
function escapeKey(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}}
function open(){
 if(!active)return false;
 close();
 if(!document.getElementById('tfCharStyle')){let css=h('link',document.head);css.id='tfCharStyle';css.rel='stylesheet';css.href='/tf2/character.css?v=20261223-progression-v1'}

 if(!document.getElementById('tfCharStudioRules')){let css=h('style',document.head);css.id='tfCharStudioRules';css.textContent='#tfCharacter .tfCharItem{display:grid;grid-template-columns:74px minmax(0,1fr);align-items:center;min-height:100px;overflow:hidden;padding:7px;column-gap:9px;background:linear-gradient(145deg,#2c424a,#1c3038)}.tfCharSwatch{width:74px;height:85px;overflow:hidden;border-radius:8px;display:grid;place-items:center;min-width:0;box-shadow:inset 0 0 8px #0003}.tfCharSwatch img{width:100%;height:100%;object-fit:cover;max-width:100%;max-height:100%;display:block}.tfCharThumbReady{border-color:#b9c9b17a}.tfCharItems{grid-template-columns:repeat(auto-fill,minmax(182px,1fr))}.tfCharStudio{border-color:#78948e80;box-shadow:0 12px 30px #0006}.tfCharStage{height:min(73vh,760px)}.tfCharPanel{background:linear-gradient(145deg,#20363e,#14262e);box-shadow:0 10px 24px #0004}.tfCharChoice{background:linear-gradient(125deg,#2e4851,#253b40);border-color:#a6a68780}.tfCharItem.chosen{box-shadow:inset 0 0 0 1px #e3c28b}.tfCharTools{background:#203139}.tfCharHeader{background:linear-gradient(110deg,#22363f,#14252d)}@media(max-width:780px){.tfCharItems{grid-template-columns:repeat(2,minmax(0,1fr))}#tfCharacter .tfCharItem{grid-template-columns:50px minmax(0,1fr);min-height:78px;gap:6px;padding:5px}.tfCharSwatch{width:50px;height:65px}.tfCharStage{height:48vh;min-height:300px}}'}
 try{
  data();
  // Native modal top layer stays above the estate's own high z-index, even on mobile.
  modal=h('dialog',document.body,undefined,'tfCharModal');modal.id='tfCharacter';
  modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Персонаж усадьбы');
  // Essential styles are immediate even while the stylesheet is downloading.
  Object.assign(modal.style,{position:'fixed',inset:'0',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',margin:'0',padding:'0',border:'0',zIndex:'2147483647',background:'#111e26',color:'#e3e7df',overflow:'auto'});
  modal.addEventListener('cancel',e=>{e.preventDefault();close()});
  if(typeof modal.showModal==='function'){try{modal.showModal()}catch(e){modal.setAttribute('open','')}}else modal.setAttribute('open','');
  document.addEventListener('keydown',escapeKey,true);
  render();return true;
 }catch(e){close();throw e}
}
function look(){const x=data();return preview?{...x,equipped:withItem(x.equipped,preview)}:x}
function updateModel(){cancelAnimationFrame(frameReq);frameReq=requestAnimationFrame(()=>{view?.setCharacter(look())})}
function balance(){const x=data();if(!modal)return;modal.querySelectorAll('[data-hero-balance]').forEach(e=>e.textContent=money(farm.coins)+' монет');modal.querySelectorAll('[data-hero-count]').forEach(e=>e.textContent=x.skills.length+' / '+NODES.length+' навыков')}
function render(){if(!modal)return;stopThumbs();cancelAnimationFrame(frameReq);view?.dispose();view=null;if(graphDispose){graphDispose();graphDispose=null}modal.replaceChildren();modal.classList.toggle('tfCharFullscreenTree',tab==='tree');modal.style.overflow=tab==='tree'?'hidden':'auto';let x=data();renderedState=x;
 const header=h('header',modal,undefined,'tfCharHeader');let brand=h('div',header);h('small',brand,'Усадьба · личный профиль');h('h1',brand,'Мой персонаж');const info=h('div',header,undefined,'tfCharBal');h('strong',info,'').dataset.heroBalance='';h('small',info,'Уровень '+level()+' · '+x.owned.filter(id=>compatible(ITEM_MAP.get(id),x.gender)).length+' предметов');btn(header,'Закрыть ×',close,false,'tfCharClose');
 let nav=h('nav',modal,undefined,'tfCharNav');for(let [id,name]of [['wardrobe','Гардероб'],['appearance','Внешность'],['tree','Дерево навыков'],['stats','Мои бонусы']])btn(nav,name,()=>{tab=id;preview=null;status='';render()},false,tab===id?'active':'');
 body=h('main',modal,undefined,'tfCharBody');if(tab==='tree')treePage(body);else if(tab==='stats')statsPage(body);else avatarPage(body);balance()
}
function chooseGender(gender){const x=data();if(!switchGender(x,gender))return;preview=null;slotId='top';shopFilter='all';persist();render()}
function avatarPage(root){
 const choice=h('section',root,undefined,'tfCharGender');h('strong',choice,'Персонаж');
 for(const [gender,name] of [['male','Мужчина'],['female','Девушка']]){let b=btn(choice,name,()=>chooseGender(gender),false,data().gender===gender?'active':'');b.setAttribute('aria-pressed',String(data().gender===gender))}
 h('small',choice,'Облик и одежда сохраняются отдельно. Навыки, имя усадьбы и покупки общие.');
 const layout=h('div',root,undefined,'tfCharLayout'),studio=h('section',layout,undefined,'tfCharStudio'),stage=h('div',studio,undefined,'tfCharStage');const tool=h('div',studio,undefined,'tfCharTools');btn(tool,'↶',()=>view?.rotate(-Math.PI/5));btn(tool,'↷',()=>view?.rotate(Math.PI/5));btn(tool,'−',()=>view?.zoom(.83));btn(tool,'+',()=>view?.zoom(1.2));btn(tool,portrait?'В полный рост':'Портрет',()=>{portrait=!portrait;view?.portrait(portrait);tool.children[4].textContent=portrait?'В полный рост':'Портрет'});btn(tool,'Сбросить вид',()=>view?.reset());
 let label=h('p',studio,preview?'Предпросмотр · '+preview.label:'Твой персонаж', 'tfCharModelLabel');try{view=mountCharacter(stage,look());view.portrait(portrait)}catch(e){h('p',stage,'3D недоступно на этом устройстве. Все покупки, внешний вид и навыки сохраняются.');console.warn('Character WebGL',e)}
 const panel=h('section',layout,undefined,'tfCharPanel');if(tab==='appearance')appearancePage(panel);else wardrobePage(panel,label)
}
function appearancePage(panel){let x=data();h('h2',panel,'Настройка внешности');h('p',panel,'Базовые черты лица и телосложения можно менять бесплатно. Причёски, одежда и аксессуары покупаются в гардеробе.');const name=h('label',panel,'Имя персонажа','tfCharField'),input=h('input',name);input.maxLength=30;input.value=x.name||'';input.placeholder='Имя';input.onchange=()=>{x.name=input.value.trim().slice(0,30);persist()};
 for(let [k,label]of [['skin','Оттенок кожи'],['hairColor','Цвет волос'],['eye','Цвет глаз']]){let row=h('label',panel,label,'tfCharField');let c=h('input',row);c.type='color';c.value=x.appearance[k];c.oninput=()=>{x.appearance[k]=c.value;updateModel()};c.onchange=persist}
 for(let [k,label]of [['height','Рост'],['body','Телосложение'],['face','Ширина лица'],['jaw','Линия челюсти'],['nose','Форма носа'],['eyes','Размер глаз'],['lips','Губы'],['brow','Брови'],['age','Возрастные черты']]){let row=h('label',panel,label,'tfCharField');let v=h('small',row,Math.round(x.appearance[k]*100)+'%'),c=h('input',row);c.type='range';c.min=0;c.max=100;c.value=Math.round(x.appearance[k]*100);c.oninput=()=>{x.appearance[k]=+c.value/100;v.textContent=c.value+'%';updateModel()};c.onchange=persist}
 btn(panel,'Сбросить черты лица',()=>{x.appearance=defaults(x.gender);persist();render()});
 btn(panel,'Случайный облик',()=>{for(let k of Object.keys(APPEARANCE))if(typeof APPEARANCE[k]==='number')x.appearance[k]=Math.random()*.8+.1;x.appearance.hairColor=['#35261b','#6d5038','#201e1c','#a0784e','#807c76'][Math.floor(Math.random()*5)];persist();render()});
}
function wardrobePage(panel,label){
 let x=data();if(!visibleSlots(x.gender).some(s=>s.id===slotId))slotId='top';h('h2',panel,'Гардероб');let nav=h('div',panel,undefined,'tfCharSlots');for(let s of visibleSlots(x.gender))btn(nav,s.name,()=>{slotId=s.id;preview=null;view?.setCharacter(data());label.textContent='Твой персонаж';panel.replaceChildren();wardrobePage(panel,label)},false,slotId===s.id?'active':'');
 let filters=h('div',panel,undefined,'tfCharSlots');for(let [k,n]of [['all','Все'],['owned','Мои'],['available','Доступные'],['locked','Закрытые']])btn(filters,n,()=>{shopFilter=k;panel.replaceChildren();wardrobePage(panel,label)},false,shopFilter===k?'active':'');
 let chosen=h('div',panel,undefined,'tfCharChoice'),grid=h('div',panel,undefined,'tfCharItems');
 const refreshChoice=()=>{chosen.replaceChildren();let item=preview||ITEM_MAP.get(x.equipped[slotId]);if(!item)return;h('strong',chosen,item.label);let desc=x.owned.includes(item.id)?'В гардеробе':level()<item.level?'Откроется на уровне '+item.level:money(item.cost)+' монет';h('small',chosen,desc);const lookNow=look(),cap=ITEM_MAP.get(lookNow.equipped.hat),hairNow=ITEM_MAP.get(lookNow.equipped.hair);if(item.slot==='hairClip'&&item.style&&(cap?.style&&cap.kind!=='headband'||hairNow?.kind==='legacy'&&hairNow.style===15))h('small',chosen,'Снимите головной убор и выберите причёску, чтобы увидеть украшение.');
  if(x.owned.includes(item.id)&&x.equipped[item.slot]===item.id&&(item.kind!=='baseUnderwearTop'||Object.entries(withItem(x.equipped,item)).every(([k,v])=>x.equipped[k]===v))&&!(x.gender==='female'&&ITEM_MAP.get(x.equipped.dress)?.style>0&&['top','bottom'].includes(item.slot)))btn(chosen,'Надето',()=>{},true);else btn(chosen,item.kind==='baseUnderwearTop'?'Снять одежду и обувь':x.owned.includes(item.id)?'Надеть':'Купить и надеть',()=>{if(purchase(item)){preview=null;label.textContent='Твой персонаж';view?.setCharacter(data());balance();panel.replaceChildren();wardrobePage(panel,label)}},level()<item.level||(!x.owned.includes(item.id)&&farm.coins<item.cost),'primary');
  if(preview)btn(chosen,'Отменить примерку',()=>{preview=null;view?.setCharacter(data());label.textContent='Твой персонаж';panel.replaceChildren();wardrobePage(panel,label)});
 };
 for(let item of ITEMS.filter(i=>compatible(i,x.gender)&&i.slot===slotId&&(shopFilter==='all'||shopFilter==='owned'&&x.owned.includes(i.id)||shopFilter==='available'&&level()>=i.level&&!x.owned.includes(i.id)||shopFilter==='locked'&&level()<i.level)).sort((a,b)=>Number(b.kind.startsWith('baseUnderwear'))-Number(a.kind.startsWith('baseUnderwear')))){
  let card=btn(grid,'',()=>{preview=item;view?.setCharacter(look());label.textContent='Предпросмотр · '+item.label;grid.querySelectorAll('button').forEach(e=>e.classList.toggle('chosen',e.dataset.id===item.id));refreshChoice()},false,'tfCharItem');card.dataset.id=item.id;if((preview?.id||x.equipped[slotId])===item.id)card.classList.add('chosen');let sw=h('span',card,undefined,'tfCharSwatch');sw.style.background='linear-gradient(135deg,'+item.color+',#1d282e)';let text=h('span',card);h('strong',text,item.label);h('small',text,x.equipped[item.slot]===item.id&&(item.kind!=='baseUnderwearTop'||Object.entries(withItem(x.equipped,item)).every(([k,v])=>x.equipped[k]===v))?(x.gender==='female'&&ITEM_MAP.get(x.equipped.dress)?.style>0&&['top','bottom'].includes(item.slot)?'Под платьем':'✓ Надето'):x.owned.includes(item.id)?'Куплено':(level()<item.level?'🔒 Ур. '+item.level+' · ':'')+money(item.cost));}
 if(!grid.children.length)h('p',grid,'Нет предметов в этой категории.');
 refreshChoice();startThumbs(grid,x,slotId)
}
function treePage(root){
 const x=data();let panel=h('div',root,undefined,'tfCharTree');let toolbar=h('div',panel,undefined,'tfCharTreeToolbar');let tabs=h('div',toolbar,undefined,'tfCharSlots');for(let c of CATEGORIES)btn(tabs,c.name+' · '+x.skills.filter(id=>id.startsWith(c.id+'-')).length+'/216',()=>{category=c.id;selectedNode=null;render()},false,c.id===category?'active':'');h('span',toolbar,'').dataset.heroCount='';
 let c=CATEGORIES.find(v=>v.id===category),nodes=NODES.filter(n=>n.cat===c.id),nodeIds=new Set(x.skills);let coords=new Map(nodes.map(n=>{const radius=58+n.index*33,angle=n.branch*Math.PI/3-Math.PI/2+.09*Math.sin(n.index*.37+n.branch);return[n.id,{x:Math.cos(angle)*radius,z:Math.sin(angle)*radius}]}));
 let layout=h('div',panel,undefined,'tfCharTreeLayout'),viewport=h('section',layout,undefined,'tfCharGraph'),canvas=h('canvas',viewport);canvas.setAttribute('aria-label','Карта навыков — перетаскивание и масштабирование');canvas.tabIndex=0;
 let search=h('input',toolbar,undefined,'tfCharSearch');search.type='search';search.placeholder='Найти навык или бонус…';search.setAttribute('aria-label','Поиск навыка');let buttons=h('div',viewport,undefined,'tfCharGraphTools'),detail=h('aside',layout,undefined,'tfCharDetail'),list=h('div',detail);
 const g=canvas.getContext('2d');let zoom=0,offsetX=0,offsetY=0,w=1,hg=1,scale=1,drag=null,hover=null,frame=0;
 function draw(){cancelAnimationFrame(frame);frame=0;let dpr=Math.min(2,devicePixelRatio||1);w=viewport.clientWidth;hg=viewport.clientHeight;if(!w||!hg)return;if(!zoom)zoom=fitScale();if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(hg*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(hg*dpr)}g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#101c25';g.fillRect(0,0,w,hg);const cx=w/2+offsetX,cy=hg/2+offsetY;
  const bg=g.createRadialGradient(cx,cy,20,cx,cy,Math.max(w,hg)*.82);bg.addColorStop(0,'#27424c');bg.addColorStop(.58,'#172a35');bg.addColorStop(1,'#0b141f');g.fillStyle=bg;g.fillRect(0,0,w,hg);
  g.save();g.translate(cx,cy);g.scale(zoom,zoom);
  const branchColors=['#87c99d','#d5a77d','#84aada','#e0c378','#ad9ad6','#6dbbbd'];
  // Six tapered, tinted branch regions with etched orbit lines and milestone medallions.
  for(let j=0;j<6;j++){const a=j*Math.PI/3-Math.PI/2,r=1220;g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a-.27,a+.27);g.closePath();g.fillStyle=branchColors[j]+'0b';g.fill();g.beginPath();g.moveTo(Math.cos(a)*38,Math.sin(a)*38);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.strokeStyle=branchColors[j]+'27';g.lineWidth=1.2/zoom;g.stroke()}
  for(let n=0;n<6;n++){let r=58+n*198;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle='rgba(158,183,197,.16)';g.lineWidth=1/zoom;g.setLineDash(n%2?[3/zoom,5/zoom]:[]);g.stroke();g.setLineDash([])}
  for(let n of nodes){let a=coords.get(n.id);if(!a)continue;for(let p of n.prev){let b=coords.get(p);if(!b)continue;let learned=nodeIds.has(p)&&nodeIds.has(n.id),route=nodeIds.has(p)&&available(n,x,level());g.beginPath();g.moveTo(a.x,a.z);g.lineTo(b.x,b.z);g.strokeStyle=learned?branchColors[n.branch]:route?'#769c8f':'#394f61';g.lineWidth=(learned?3.2:route?2:1.15)/zoom;if(learned){g.shadowColor=branchColors[n.branch];g.shadowBlur=6/zoom}g.stroke();g.shadowBlur=0}if(!n.prev.length){g.beginPath();g.moveTo(0,0);g.lineTo(a.x,a.z);g.strokeStyle=branchColors[n.branch];g.lineWidth=1.6/zoom;g.stroke()}}
  let core=g.createRadialGradient(-6,-9,2,0,0,28);core.addColorStop(0,'#fff4d1');core.addColorStop(.54,c.color);core.addColorStop(1,'#405565');g.beginPath();g.arc(0,0,28,0,Math.PI*2);g.fillStyle=core;g.shadowColor=c.color;g.shadowBlur=18/zoom;g.fill();g.shadowBlur=0;g.strokeStyle='#e3d8b7';g.lineWidth=2/zoom;g.stroke();g.textAlign='center';g.fillStyle='#192e35';g.font='bold 22px Georgia';g.fillText('✦',0,8);
  for(let n of nodes){let a=coords.get(n.id),owned=nodeIds.has(n.id),able=available(n,x,level()),selected=selectedNode?.id===n.id,rad=n.major?11:7,bc=branchColors[n.branch];g.beginPath();if(n.major){for(let j=0;j<6;j++){let q=j*Math.PI/3-Math.PI/6,x=a.x+Math.cos(q)*rad,z=a.z+Math.sin(q)*rad;if(j===0)g.moveTo(x,z);else g.lineTo(x,z)}g.closePath()}else g.arc(a.x,a.z,rad,0,Math.PI*2);
   let grad=g.createRadialGradient(a.x-rad*.32,a.z-rad*.40,1,a.x,a.z,rad);grad.addColorStop(0,owned?'#f8e6ba':able?'#9dbeb4':'#3e5365');grad.addColorStop(1,owned?bc:able?'#37565b':'#1c303e');g.fillStyle=grad;if(owned||selected){g.shadowColor=bc;g.shadowBlur=(selected?15:7)/zoom}g.fill();g.shadowBlur=0;g.lineWidth=(selected?3:owned?2:1.1)/zoom;g.strokeStyle=selected?'#fff5cd':owned?bc:able?bc+'d0':'#52677a';g.stroke();
   if(n.major){g.beginPath();g.arc(a.x,a.z,rad*.37,0,Math.PI*2);g.fillStyle=owned?'#f8e9ba':able?bc:'#8294a5';g.fill()}
   if(zoom>.70&&(n.major||n.index===0)){g.font='bold 10px system-ui';g.textAlign='center';g.fillStyle='#d5e0dc';g.fillText(n.index===0?c.branches[n.branch]:String(n.index+1),a.x,a.z-16)}
  }
  for(let j=0;j<6;j++){let a=j*Math.PI/3-Math.PI/2,rx=Math.cos(a)*1260,ry=Math.sin(a)*1260;g.font='bold 21px Georgia';g.textAlign='center';g.fillStyle=branchColors[j];g.fillText(c.branches[j],rx,ry)}

  g.restore();g.font='12px system-ui';g.textAlign='left';g.fillStyle='#90a8b4';g.fillText('● Изучено     ◉ Доступно     ○ Закрыто',12,hg-16)
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function show(n){selectedNode=n;detail.hidden=false;detail.replaceChildren();btn(detail,'Свернуть ×',()=>{detail.hidden=true;request()},false,'tfCharDetailClose');detail.style.setProperty('--branch',c.color);h('small',detail,c.name+' · '+c.branches[n.branch]);h('h2',detail,n.name);h('p',detail,STATS[n.stat][0]+' −'+pct(n.effect));let isOwned=x.skills.includes(n.id),can=available(n,x,level());h('p',detail,'Уровень '+n.level+' · '+money(n.cost)+' монет');h('small',detail,n.prev.length?'Путь: '+n.prev.map(id=>NODE_MAP.get(id).name).join(' ИЛИ '):'Начальный узел ветки');h('p',detail,isOwned?'Навык изучен':level()<n.level?'Недостаточный уровень':!can?'Сначала изучи связанный навык':farm.coins<n.cost?'Недостаточно монет':'Навык доступен');
  btn(detail,isOwned?'Изучено':'Изучить навык',()=>{if(skillBuy(n)){nodeIds.add(n.id);balance();show(n);request()}},isOwned||!can||farm.coins<n.cost,'primary');
  h('h3',detail,'Следующие доступные узлы');let accessible=nodes.filter(n=>available(n,x,level())).slice(0,18);for(let n of accessible)btn(detail,n.name+' · '+money(n.cost),()=>{let p=coords.get(n.id);offsetX=-p.x*zoom;offsetY=-p.z*zoom;show(n);request()},false,'tfCharNodeLink');if(!accessible.length)h('small',detail,'Нужен более высокий уровень усадьбы.');request();
 }
 search.oninput=()=>{let q=search.value.trim().toLowerCase();if(!q)return;let n=nodes.find(n=>(n.name+' '+STATS[n.stat][0]).toLowerCase().includes(q));if(n){let a=coords.get(n.id);zoom=Math.max(.60,zoom);offsetX=-a.x*zoom;offsetY=-a.z*zoom;show(n);request()}};
 function fitScale(){return Math.max(.035,Math.min((w-26)/2450,(hg-44)/2720))}function fit(){zoom=fitScale();offsetX=offsetY=0;detail.hidden=true;request()}
 btn(buttons,'−',()=>{zoom=clamp(zoom*.8,.035,2.4);request()});btn(buttons,'+',()=>{zoom=clamp(zoom*1.25,.035,2.4);request()});btn(buttons,'Всё дерево',fit);btn(buttons,'Начало',()=>{zoom=.7;offsetX=offsetY=0;request()});
 function hit(e){let r=canvas.getBoundingClientRect(),px=(e.clientX-r.left-w/2-offsetX)/zoom,py=(e.clientY-r.top-hg/2-offsetY)/zoom;let best=null,dd=Math.max(12,13/zoom);for(let n of nodes){let a=coords.get(n.id),d=Math.hypot(a.x-px,a.z-py);if(d<dd){best=n;dd=d}}return best}
 let pointers=new Map(),pinch=0;
 canvas.onpointerdown=e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);if(pointers.size===1){drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false}}else{drag=null;let v=[...pointers.values()];pinch=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)}};
 canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>=2){let v=[...pointers.values()],newP=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y);if(pinch>0)zoom=clamp(zoom*newP/pinch,.035,2.4);pinch=newP;request();return}if(!drag)return;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4)drag.moved=true;if(drag.moved){offsetX+=e.clientX-drag.x;offsetY+=e.clientY-drag.y;request()}drag.x=e.clientX;drag.y=e.clientY};
 canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(drag&&!drag.moved){let n=hit(e);if(n)show(n)}drag=null;pinch=0};canvas.onpointercancel=()=>{pointers.clear();drag=null;pinch=0};
 canvas.addEventListener('wheel',e=>{e.preventDefault();let r=canvas.getBoundingClientRect(),x=e.clientX-r.left-w/2,y=e.clientY-r.top-hg/2,old=zoom;zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.035,2.4);offsetX=x-(x-offsetX)*zoom/old;offsetY=y-(y-offsetY)*zoom/old;request()},{passive:false});
 let prevW=0,prevH=0;const ro=new ResizeObserver(()=>{if(prevW!==viewport.clientWidth||prevH!==viewport.clientHeight){prevW=viewport.clientWidth;prevH=viewport.clientHeight;zoom=0;offsetX=offsetY=0;request()}});ro.observe(viewport);graphDispose=()=>{ro.disconnect();cancelAnimationFrame(frame)};
 detail.hidden=true;request()
}
function statsPage(root){const x=data(),b=currentBonuses();h('h2',root,'Постоянные способности');h('p',root,'Бонусы относятся только к новым покупкам и работам. Уже запущенные таймеры, награды и медали не меняются.');const grid=h('div',root,undefined,'tfCharStats');for(let [id,[name,cap]] of Object.entries(STATS)){let c=h('article',grid);h('strong',c,name);h('h3',c,'−'+pct(b[id]||0));let bar=h('progress',c);bar.max=cap;bar.value=b[id]||0;h('small',c,'Максимум −'+pct(cap))}h('p',root,'Изучено '+x.skills.length+' из '+NODES.length+' узлов · '+x.owned.length+' предметов в гардеробе.')}
function unlocks(from,to){
 const by=new Map();
 for(const item of ITEMS){if(item.level<=from||item.level>to||item.cost===0)continue;const key=item.level+'|'+item.slot;let q=by.get(key);if(!q){q={level:item.level,category:'Гардероб · '+(SLOTS.find(s=>s.id===item.slot)?.name||item.slot),names:[]};by.set(key,q)}q.names.push(item.label)}
 const out=[...by.values()].map(q=>({level:q.level,category:q.category,name:q.names.join(', ')}));
 for(let lv=from+1;lv<=Math.min(to,Math.max(...NODES.map(n=>n.level)));lv++){let list=NODES.filter(n=>n.level===lv);if(list.length)out.push({level:lv,category:'Дерево навыков',name:list.length+' узл. достигли требуемого уровня (нужны связи и монеты)'})}
 return out
}
if(active){
 window.TFCharacter={open,close,discount,duration,bonuses:currentBonuses,data,unlocks,refresh(){if(modal){if(renderedState!==farm.character)render();else balance()}},purchase,skillBuy};
 // Pricing functions return copies; keep all seasonal sale and growth bonuses intact.
 const origCrop=cropInfo,origTree=treeInfo,origAnimal=animalInfo,origFeed=feedingCost,origFisher=fisherSalary;
 cropInfo=function(i){let q=origCrop(i);if(!q||String(crops[i]||'').includes('«')||String(crops[i]||'')==='Тыква Этамп')return q;return {...q,cost:discount('seeds',q.cost)}};
 treeInfo=function(i){let q=origTree(i);return {...q,cost:discount('saplings',q.cost)}};
 animalInfo=function(i){let q=origAnimal(i);return {...q,cost:discount('animals',q.cost)}};
 feedingCost=function(i){return discount('feed',Math.max(50,Math.round(origAnimal(i).cost*.03)))};
 fisherSalary=function(){return discount('fisher',origFisher())};
 window.addEventListener('pagehide',close);
}
