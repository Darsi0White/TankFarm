import test from 'node:test';
import assert from 'node:assert/strict';
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.className='';this.textContent='';this.open=false;this.classList={toggle(){},add(){},remove(){}}}
 append(...nodes){for(const x of nodes){x.parent=this;this.children.push(x)}}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(){}
 showModal(){this.open=true}
 close(){this.open=false}
 remove(){this.parent.children=this.parent.children.filter(c=>c!==this)}
 focus(){}
 querySelector(selector){return this.all().find(x=>selector[0]==='#'?x.id===selector.slice(1):x.className.split(' ').includes(selector.slice(1)))||null}
 all(){return [this,...this.children.flatMap(x=>x.all())]}
}
const global=globalThis;
global.window=global;global.location={hostname:'tankfarm-staging.cvote3.workers.dev'};global.document={createElement:t=>new Element(t)};
global.addEventListener=()=>{};global.setInterval=()=>0;
global.__TANKFARM_DEV_ALLOWED__=true;
global.__TANKFARM_ONLINE__={serverNow:Date.parse('2027-01-01T10:00:00+04:00'),game:{farm:{coins:100,xp:1e10,construction:{Обменная:{done:3},Колодец:{done:6},Сад:{done:5}}}}};
let requests=0;global.TFDailyVisitRequest=()=>requests++;
const {attach}=await import('../public/daily-visit-ui.js');
const {DEFAULT_SCENARIO,calendarReward}=await import('../public/daily-visit-engine.js');
const {freightLeg,dispatchSale,dispatchProduction}=await import('../public/estate-network-engine.js');
await import('../public/tf2/estate-progression.js');
const P=global.TF2Progression;
let sandbox=false,refreshes=0;
global.farm=structuredClone(global.__TANKFARM_ONLINE__.game.farm);
global.farm.plots=[null,null];global.farm.tilled={};global.farm.stock={};global.farm.seeds={};global.farm.coins=10000000;
let real=structuredClone(global.farm);
global.tankFarmSyncIsSandbox=()=>sandbox;
global.TFDevCalendar={activate(){if(!sandbox){sandbox=true;global.farm=structuredClone(real)}return sandbox},refresh(){refreshes++}};
const root=new Element('div'),b=new Element('button');b.id='tf2DailyVisit';root.append(b);attach(root);
const cell=n=>root.all().find(x=>x.className.split(' ').includes('tfVisitDay')&&x.children[0]?.textContent===String(n));
const text=()=>root.all().map(x=>x.textContent).join(' ');
const keys=['exchange','hangar','well','house','freight','market','field'];
test('all 31 clickable dates grant resources and activate only the selected real bonus in the isolated sandbox',()=>{
 global.TFDailyVisit.open();const before=JSON.stringify(global.__TANKFARM_ONLINE__.game);
 for(let d=1;d<=31;d++){
  const r=DEFAULT_SCENARIO[d-1],prev=structuredClone(global.farm);
  assert.equal(cell(d).tagName,'button');cell(d).onclick();
  assert.ok(cell(d).className.includes('isPreview'));assert.ok(sandbox);
  assert.equal(global.farm.coins-prev.coins,r.kind==='coins'?r.amount:0,'coins '+d);
  assert.equal(global.farm.xp-prev.xp,r.kind==='xp'?r.amount:0,'xp '+d);
  if(r.kind==='item')assert.equal(global.farm.stock[r.item]-(prev.stock[r.item]||0),r.amount,'item '+d);
  if(r.kind==='seed')assert.equal(global.farm.seeds[r.seedKey]-(prev.seeds[r.seedKey]||0),r.amount,'seed '+d);
  for(const key of keys)assert.equal(P.dailyBonus(global.farm,key),r.kind==='buff'&&r.effect===key?r.amount:0,'buff '+d+' '+key);
  const once=JSON.stringify(global.farm);cell(d).onclick();assert.equal(JSON.stringify(global.farm),once,'repeat '+d);
 }
 assert.equal(JSON.stringify(global.__TANKFARM_ONLINE__.game),before);assert.equal(requests,0);assert.ok(refreshes>=31);
 assert.equal(P.tilled(global.farm,'c0'),true);assert.equal(P.tilled(global.farm,'t0'),false);assert.equal(global.farm.tilled.c0,undefined);
});
test('effect changes real purchase, exchange, well and shipping calculations, not just label',()=>{
 cell(26).onclick();assert.match(text(),/10%/);assert.equal(P.summary(global.farm,'market').nextCost,450000);
 let before=global.farm.coins;assert.equal(P.upgrade(global.farm,'market',true).ok,true);assert.equal(before-global.farm.coins,450000);
 assert.equal(P.summary(global.farm,'market').nextCost,900000);
 cell(7).onclick();assert.equal(P.summary(global.farm,'market').nextCost,1000000);assert.equal(P.exchangeXp(global.farm,1),2);
 cell(9).onclick();assert.equal(P.discount(global.farm,'garage',250000),237500);
 cell(14).onclick();assert.equal(5+P.dailyBonus(global.farm,'well'),6);
 cell(17).onclick();assert.equal(P.discount(global.farm,'house',10000,.05),9500);
 cell(20).onclick();const f=global.farm,rate=P.dailyBonus(f,'freight'),now=P.dailyNow();
 assert.equal(freightLeg({Пшеница:10},f,now,rate),38000);
 let sale=dispatchSale(f,'Пшеница',10,1,'Поле',now,10,now,rate);assert.equal(sale.end-now,76000);
 let prod=dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},10,now,now,rate);assert.equal(prod.end-now,38000);
 cell(21).onclick();assert.equal(freightLeg({Пшеница:10},f,now,P.dailyBonus(f,'freight')),40000);
 global.TFDailyVisit.previewDate(null);assert.ok(cell(7).className.includes('isLocked'));assert.equal(P.dailyBonus(f,'market'),0);
 assert.equal(P.summary(f,'market').nextCost,1000000);
});
test('locked rewards fallback to ten coins, browsing months does not select or grant dates, production cannot simulate',()=>{
 sandbox=false;global.farm=structuredClone(real);global.TFDailyVisit.previewDate(null);
 real.xp=0;real.construction={};global.farm=structuredClone(real);
 const before=global.farm.coins;
 for(const d of [5,7,11,12,13,14,19,22,24,30]){cell(d).onclick();assert.equal(P.dailyBonus(global.farm,DEFAULT_SCENARIO[d-1].effect),0)}
 assert.equal(global.farm.coins-before,100);
 const prev=JSON.stringify(global.farm);root.all().find(x=>x.attributes['aria-label']==='Следующий месяц').onclick();assert.equal(JSON.stringify(global.farm),prev);assert.equal(cell(29),undefined);
 assert.equal(global.TFDailyVisit.previewDate('2027-02-29'),false);
 global.location.hostname='tankfarm.cvote3.workers.dev';global.TFDailyVisit.close();global.TFDailyVisit.open();assert.equal(cell(7).tagName,'div');assert.equal(cell(7).onclick,undefined);assert.equal(global.TFDailyVisit.previewDate('2027-01-07'),false);
 assert.equal(P.dailyBonus(global.farm,'market'),0);
});
