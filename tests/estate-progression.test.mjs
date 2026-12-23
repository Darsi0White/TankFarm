import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/tf2/estate-progression.js';
const P=globalThis.TF2Progression;
const fresh=()=>({coins:50_000_000,plots:[null,null,{i:1,start:100,end:100100,duration:100000}],tilled:{0:true},cultivatorBought:true,seederBought:true});
test('five levels, exact pricing, requirements and no sixth',()=>{
 const f=fresh();const original=f.coins;
 for(let i=1;i<=5;i++){assert.equal(P.summary(f,'field').nextCost,i*100000);assert.equal(P.upgrade(f,'field',true).level,i)}
 assert.equal(f.coins,original-1500000);
 assert.equal(P.upgrade(f,'field',true).ok,false);
 assert.equal(P.summary(f,'field').nextCost,null);
 const old=fresh();old.tf2FieldLevel=3;assert.equal(P.summary(old,'field').level,3);assert.equal(P.summary(old,'field').nextCost,400000);
 old.tf2FieldLevel=2;old.seederBought=false;assert.equal(P.upgrade(old,'field',true).ok,false);
});
test('only individual existing unplanted beds can be replaced; persist after harvest',()=>{
 const f=fresh();assert.equal(P.replaceBed(f,0).ok,false);f.tf2FieldLevel=5;
 const original=f.coins;const planted=structuredClone(f.plots[2]);assert.equal(P.replaceBed(f,2).ok,false);assert.equal(P.replaceBed(f,3).ok,false);
 assert.equal(P.replaceBed(f,0).ok,true);assert.equal(f.coins,original-10000);assert.equal(P.replaceBed(f,0).ok,false);
 assert.equal(P.improved(f,0),true);assert.equal(P.improved(f,1),false);assert.equal(f.tilled[0],true);assert.equal(f.plots.length,3);assert.deepEqual(f.plots[2],planted);
 f.plots[0]=P.crop(f,0,4,0,100000);assert.equal(f.plots[0].end,90000);f.plots[0]=null;
 const loaded=JSON.parse(JSON.stringify(f));assert.equal(P.cropDuration(loaded,0,100000),90000);assert.equal(P.cropDuration(loaded,1,100000),100000);
 loaded.coins=9999;assert.equal(P.replaceBed(loaded,1).ok,false);
});
test('all regular buildings have independent five stages and final bonus only',()=>{
 const f=fresh();assert.equal(Object.keys(P.specs).length,17);
 for(const [k,s] of Object.entries(P.specs)){assert.equal(s.costs.length,5);assert.equal(s.stages.length,6);assert.ok(s.bonus);if(k==='field')continue;f.coins=100_000_000;assert.equal(P.upgrade(f,k,false).ok,false);for(let lv=1;lv<=5;lv++){assert.equal(P.upgrade(f,k,true).level,lv);assert.equal(P.enabled(f,k),lv===5);assert.equal(P.duration(f,k,10000),lv===5?9000:10000)}assert.equal(P.upgrade(f,k,true).ok,false)}
 assert.equal(P.marketRevenue(f,10000),10605);assert.equal(P.exchangeXp(f,100),105);assert.equal(P.discount(f,'house',10000,.05),9500);assert.equal(P.discount(f,'garage',10000),9000);
 assert.deepEqual(f.plots[2],{i:1,start:100,end:100100,duration:100000});
});
test('well keeps old 100-level progression and refunds removed five-stage upgrades exactly once',()=>{
 const f=fresh();f.wellLevel=99;f.tf2ZoneLevels={well:4,market:3};const before=f.coins;
 assert.equal(P.level(f,'well'),99);assert.equal(P.enabled(f,'well'),false);assert.equal(P.summary(f,'well'),null);
 assert.equal(P.restoreWell(f),2_000_000);assert.equal(f.coins,before+2_000_000);assert.equal(P.restoreWell(f),0);
 assert.equal(f.wellLevel,99);assert.equal(P.level(f,'market'),3);f.wellLevel=100;assert.equal(P.enabled(f,'well'),true);
 assert.equal(P.upgrade(f,'well',true).ok,false);
});
