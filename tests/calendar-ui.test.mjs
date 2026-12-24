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
test('click any locked calendar cell on staging; reveal multiple dates with no real award or save',()=>{
 const root=new Element('div'),b=new Element('button');b.id='tf2DailyVisit';root.append(b);attach(root);
 global.TFDailyVisit.open();const before=JSON.stringify(global.__TANKFARM_ONLINE__.game);
 const cell=(n)=>root.all().find(x=>x.className.includes('tfVisitDay')&&x.children[0]?.textContent===String(n));
 assert.equal(cell(7).tagName,'button');assert.ok(cell(7).className.includes('isLocked'));cell(7).onclick();
 assert.ok(cell(7).className.includes('isPreview'));assert.match(root.all().map(x=>x.textContent).join(' '),/1 000 монет = 2 опыта/);
 cell(5).onclick();assert.ok(cell(7).className.includes('isPreview'));assert.ok(cell(5).className.includes('isPreview'));
 assert.equal(JSON.stringify(global.__TANKFARM_ONLINE__.game),before);assert.equal(requests,0);
 global.TFDailyVisit.previewDate(null);assert.ok(cell(7).className.includes('isLocked'));
 global.location.hostname='tankfarm.cvote3.workers.dev';global.TFDailyVisit.close();global.TFDailyVisit.open();assert.equal(cell(7).tagName,'div');assert.equal(cell(7).onclick,undefined);assert.equal(global.TFDailyVisit.previewDate('2027-01-07'),false);
});
