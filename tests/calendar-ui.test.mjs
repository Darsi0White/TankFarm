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

const g=globalThis;
g.window=g;g.location={hostname:'tankfarm.cvote3.workers.dev'};g.document={createElement:t=>new Element(t)};
g.addEventListener=()=>{};g.setInterval=()=>0;
const {applyDailyVisit}=await import('../public/daily-visit-engine.js');
const time=Date.parse('2027-01-26T10:00:00+04:00');
g.farm={coins:1000000,xp:1e10};applyDailyVisit(g.farm,time);
g.__TANKFARM_ONLINE__={serverNow:time,game:{farm:g.farm}};
const {attach}=await import('../public/daily-visit-ui.js');
await import('../public/tf2/estate-progression.js');
let requests=0;g.TFDailyVisitRequest=()=>requests++;
test('production calendar displays the earned reward, future days are passive, no manual activation even with forged flags',()=>{
 const root=new Element('div'),b=new Element('button');b.id='tf2DailyVisit';root.append(b);attach(root);
 g.TFDailyVisit.open();
 const cell=n=>root.all().find(x=>x.className.split(' ').includes('tfVisitDay')&&x.children[0]?.textContent===String(n));
 assert.ok(cell(26).className.includes('isPaid'));assert.match(root.all().map(x=>x.textContent).join(' '),/Действует: Сегодня скидка на улучшение рынка 10%/);
 assert.equal(g.TF2Progression.summary(g.farm,'market').nextCost,450000);
 assert.ok(cell(27).className.includes('isLocked'));
 g.__TANKFARM_DEV_ALLOWED__=true;g.location.hostname='tankfarm-staging.cvote3.workers.dev';
 g.TFDailyVisit.close();g.TFDailyVisit.open();
 for(let d=1;d<=31;d++){assert.equal(cell(d).tagName,'div');assert.equal(cell(d).onclick,undefined)}
 assert.equal(g.TFDailyVisit.previewDate,undefined);assert.equal(g.TFDailyVisit.previewStreak,undefined);
 assert.equal(g.TFDailyVisit.activeTestReward,undefined);assert.equal(requests,0);
});
