import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const get=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const winter=get('public/newyear2027.js'),hud=get('public/tf2/tf2.js'),css=get('public/tf2/premium-hud.css');
class Node{
 constructor(tag='',value='',parent){this.tagName=tag;this.textContent=value??'';this.children=[];this.parent=parent;this.connected=true;this.disabled=false;this.dataset={};this.attributes={};this.classes=new Set();this.classList={add:(k)=>this.classes.add(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)};if(parent)parent.children.push(this)}
 setAttribute(k,v){this.attributes[k]=v}
 get isConnected(){return this.connected&&(!this.parent||this.parent.isConnected)}
 get childNodes(){return this.children}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 remove(){this.connected=false}
 click(){if(!this.disabled)this.onclick?.()}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
}
test('Simon visibly flashes, ignores input during show, survives redraw, retries, and awards after three rounds',()=>{
 let time=0,timerId=0,timers=new Map(),sessionStage={simonRound:0},host,wins=0,saves=0;
 const h=(tag,value,parent,cls)=>{let n=new Node(tag,value,parent);n.className=cls||'';return n};
 const click=(parent,label,fn)=>{const n=h('button',label,parent);n.onclick=fn;return n};
 const ctx=vm.createContext({h,click,storage:()=>({level:10}),stageState:()=>sessionStage,eventYear:()=>2027,active:()=>true,ornamentUnlocked:()=>true,performance:{now:()=>time},setTimeout(fn,delay){const id=++timerId;timers.set(id,{fn,at:time+delay});return id},clearTimeout:id=>timers.delete(id),queueMicrotask:fn=>fn(),save:()=>saves++,rewardGame:()=>{wins++},renderFarm:()=>mount()});
 const seeded=winter.match(/^function seeded\(seed\).*$/m)[0];
 const simon=winter.slice(winter.indexOf('let simonSession=null;'),winter.indexOf('function pairsGame(container){'));
 vm.runInContext(seeded+'\n'+simon,ctx);
 function mount(){if(host)host.connected=false;host=new Node('section');ctx.host=host;vm.runInContext('simonGame(host)',ctx)}
 function advance(ms){const end=time+ms;while(true){const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;time=next[1].at;timers.delete(next[0]);next[1].fn()}time=end}
 const show=()=>host.all().find(n=>n.className==='nySimonShow');
 const tiles=()=>host.all().filter(n=>n.className==='nySimonTile');
 const seq=()=>Array.from(vm.runInContext('simonSession.seq',ctx));
 const status=()=>host.all().find(n=>n.className==='nySimonStatus').textContent;
 mount();const initial=seq();
 show().click();advance(400);
 assert.ok(show().disabled);assert.ok(tiles().every(t=>t.disabled));
 assert.equal(tiles().findIndex(t=>t.classes.has('lit')),initial[0]);
 assert.match(status(),/Запоминай 1/);
 mount();assert.equal(tiles().findIndex(t=>t.classes.has('lit')),initial[0]);
 advance(760);assert.equal(tiles().findIndex(t=>t.classes.has('lit')),initial[1]);
 advance(initial.length*760);assert.match(status(),/Твоя очередь/);
 tiles()[(initial[0]+1)%4].click();assert.match(status(),/Ошибка/);
 assert.equal(sessionStage.simonRound,0);
 for(let round=0;round<3;round++){
  const order=seq();assert.equal(order.length,initial.length+round*2);
  show().click();advance(350+order.length*760+100);
  assert.ok(tiles().every(t=>!t.disabled));
  for(const index of order)tiles()[index].click();
  assert.equal(sessionStage.simonRound,round+1);
 }
 assert.equal(wins,1);assert.equal(saves,2);
 mount();assert.equal(wins,2); // saved round=3 with unclaimed reward is recovered
 assert.match(winter,/\.nySimonTile\.lit[^\n]*opacity:1!important[^\n]*background:var\(--simon-color\)!important/);
});
test('field keeps one common scroll container, and only the right sidebar is sticky',()=>{
 let root,board,side,nav,layout,content,props,observers=0,disconnects=0;
 content={clientHeight:620,scrollTop:0};
 function create(){
  board=new Node();side=new Node();nav=new Node();layout=new Node();
  board.scrollTop=0;side.scrollTop=0;props={};layout.style={setProperty:(k,v)=>props[k]=v};
  nav.getBoundingClientRect=()=>({height:64});
  layout.querySelector=selector=>selector==='.fieldboard'?board:side;
  root.querySelector=selector=>selector.includes('section:first-child')?nav:selector==='.fieldlayout'||(selector==='.tf2StickyField'&&layout.classes.has('tf2StickyField'))?layout:null;
  root.closest=()=>content;
 }
 root={};create();
 const ctx=vm.createContext({renderFarm:create,document:{getElementById:()=>root},farmPage:'Поле',ResizeObserver:class{constructor(cb){this.cb=cb;observers++}observe(){}disconnect(){disconnects++}}});
 vm.runInContext(hud.slice(hud.indexOf('function installFieldStickySidebar(){'),hud.indexOf('function setup(){'))+'\ninstallFieldStickySidebar();renderFarm();',ctx);
 assert.ok(layout.classes.has('tf2StickyField'));assert.equal(props['--tf-field-sticky-top'],'12px');assert.equal(props['--tf-field-sticky-height'],'596px');
 assert.equal(observers,1);
 content.scrollTop=440;side.scrollTop=320;
 vm.runInContext('renderFarm()',ctx);
 assert.equal(content.scrollTop,440);assert.equal(side.scrollTop,320);assert.equal(board.scrollTop,0);
 assert.equal(disconnects,1);
 assert.match(css,/\.tf2StickyField > \.fieldside\{\s+position:sticky;top:var\(--tf-field-sticky-top/);
 assert.match(css,/@media\(min-width:651px\) and \(min-height:431px\)/);
 assert.doesNotMatch(css,/tf2CropLayout|tf2CropSection|tf2StickyField > \.fieldboard/);
 assert.doesNotMatch(hud,/installFieldScrollLayout|extra\.childNodes/);
});
