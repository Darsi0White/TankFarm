import test from 'node:test';
import assert from 'node:assert/strict';
import {
 dateKey,nextDayAt,monthGrid,applyDailyVisit,visitStatus,calendarReward,activeVisitBonus,DEFAULT_SCENARIO,flameTier,preserveDailyVisit
} from '../public/daily-visit-engine.js';
import worker from '../src/worker.js';
const at=day=>Date.parse(day+'T00:00:00+04:00');
const start=()=>({coins:0});
test('Samara midnight boundary, February leap year and Monday-first grid',()=>{
 const jan=at('2027-01-01');
 assert.equal(dateKey(jan-1),'2026-12-31');
 assert.equal(dateKey(jan),'2027-01-01');
 assert.equal(nextDayAt(jan-1),jan);
 assert.equal(monthGrid('2027-02-01').days.length,28);
 assert.equal(monthGrid('2028-02-01').days.length,29);
 assert.equal(monthGrid('2027-02-01').offset,0);
});
test('one claim each date; day 2 gives two wheat; day 3 grants XP once',()=>{
 const f=start();
 assert.deepEqual(applyDailyVisit(f,at('2027-01-01')).reward,{kind:'coins',amount:10});
 assert.equal(applyDailyVisit(f,at('2027-01-01')+3000).awarded,0);
 assert.equal(applyDailyVisit(f,at('2026-12-31')).awarded,0);
 assert.deepEqual(applyDailyVisit(f,at('2027-01-02')).reward,{kind:'item',item:'Пшеница',amount:2});
 assert.equal(f.stock.Пшеница,2);assert.equal(f.coins,10);assert.equal(f.dailyVisit.itemPaid.Пшеница,2);
 assert.equal(f.dailyVisit.totalPaid,10);
 assert.deepEqual(applyDailyVisit(f,at('2027-01-03')).reward,{kind:'xp',amount:1});
 assert.equal(f.xp,1);assert.equal(f.dailyVisit.xpPaid,1);assert.equal(f.dailyVisit.streak,3);
 assert.equal(Object.keys(f.dailyVisit.rewards).length,3);assert.equal(visitStatus(f.dailyVisit,'2027-01-03').visited,true);
});
test('missed day makes every remaining daily reward 10 until the next month',()=>{
 const f=start();
 applyDailyVisit(f,at('2026-12-23'));applyDailyVisit(f,at('2026-12-24'));
 assert.equal(visitStatus(f.dailyVisit,'2026-12-26').streak,0);
 assert.equal(applyDailyVisit(f,at('2026-12-26')).awarded,10);
 assert.equal(f.dailyVisit.streak,1);assert.equal(f.dailyVisit.broken,true);
 assert.equal(applyDailyVisit(f,at('2026-12-27')).awarded,10);
 assert.equal(f.dailyVisit.streak,2);
 for(let d=28;d<=31;d++)assert.equal(applyDailyVisit(f,at('2026-12-'+d)).awarded,10);
 assert.equal(applyDailyVisit(f,at('2027-01-01')).awarded,10);
 assert.equal(f.dailyVisit.broken,false);assert.equal(f.dailyVisit.streak,7);
 assert.deepEqual(f.dailyVisit.rewards,{'2027-01-01':{kind:'coins',amount:10}});
});
test('initial midmonth login is not penalized; gap in a new month is',()=>{
 const f=start();applyDailyVisit(f,at('2026-12-31'));
 assert.equal(f.dailyVisit.broken,false);
 assert.equal(applyDailyVisit(f,at('2027-01-03')).awarded,10);
 assert.equal(f.dailyVisit.broken,true);
 const g=start();applyDailyVisit(g,at('2026-12-20'));
 assert.equal(applyDailyVisit(g,at('2027-01-01')).awarded,10);
 assert.equal(g.dailyVisit.broken,false);
 assert.equal(applyDailyVisit(g,at('2027-01-02')).awarded,2);
});
test('unbroken streak carries across months, colors ordered',()=>{
 const f=start();
 for(let i=0;i<80;i++)applyDailyVisit(f,at('2027-01-01')+i*86400000);
 assert.equal(f.dailyVisit.streak,80);assert.equal(f.dailyVisit.best,80);
 assert.deepEqual([1,4,5,19,20,59,60,149,150,50000].map(flameTier),['grey','grey','blue','blue','orange','orange','red','red','legend','legend']);
 assert.ok(f.dailyVisit.rewards[f.dailyVisit.lastDay].amount>0);
});
test('save imports preserve only authoritative worker calendar',()=>{
 const stored={farm:{coins:100}};applyDailyVisit(stored.farm,at('2026-12-23'));
 const incoming={farm:{coins:123,dailyVisit:{lastDay:'2000-01-01',streak:1,totalPaid:999}}};
 preserveDailyVisit(incoming,stored);
 assert.deepEqual(incoming.farm.dailyVisit,stored.farm.dailyVisit);
 assert.equal(incoming.farm.coins,123);
 preserveDailyVisit(incoming,{farm:{}});assert.equal(incoming.farm.dailyVisit,undefined);
});
function mockDB(){
 let record={game:JSON.stringify({data:[],farm:{coins:3000}}),revision:0};
 return {snapshot:()=>JSON.parse(JSON.stringify(record)),prepare(sql){return {bind(...args){return {
  async first(){
   if(sql.includes('FROM sessions'))return {id:'player',nickname:'Tester'};
   if(sql.includes('SELECT game,revision FROM saves'))return {...record};
   throw Error('Unexpected SQL '+sql)
  },
  async run(){
   if(sql.includes('UPDATE saves SET game=?')) {
    if(args[2]!==record.revision)return {meta:{changes:0}};
    record={game:args[0],revision:record.revision+1};return {meta:{changes:1}}
   }
   throw Error('Unexpected SQL '+sql)
  }
 }}}}};
}
const request=(path,body,method='POST',auth=true)=>new Request('https://tankfarm.example'+path,{method,headers:{'Content-Type':'application/json',...(auth?{cookie:'tf_session=mock'}:{})},body:JSON.stringify(body)});
test('worker API enforces login, atomic revision and duplicate prevention on two devices',async()=>{
 const DB=mockDB(),env={DB};
 assert.equal((await worker.fetch(request('/api/daily-visit',{revision:0},'POST',false),env)).status,401);
 let rs=await Promise.all([worker.fetch(request('/api/daily-visit',{revision:0}),env),worker.fetch(request('/api/daily-visit',{revision:0}),env)]);
 assert.deepEqual(rs.map(r=>r.status),[200,200]);
 const bodies=await Promise.all(rs.map(r=>r.json()));
 const expected=calendarReward({coins:3000},dateKey().slice(0,7),Number(dateKey().slice(-2)));assert.equal(bodies.reduce((n,r)=>n+r.awarded,0),expected.amount);
 let row=DB.snapshot(),game=JSON.parse(row.game);
 assert.equal(row.revision,1);assert.equal(game.farm.coins,3000+(expected.kind==='coins'?expected.amount:0));
 assert.equal(game.farm.dailyVisit.streak,1);
 let stale=await worker.fetch(request('/api/save',{revision:0,game:{data:[],farm:{coins:0}}},'PUT'),env);assert.equal(stale.status,409);
 // A save with an omitted or forged calendar cannot clear the paid day.
 const imported={data:[],farm:{coins:3000,dailyVisit:{streak:99,lastDay:'2020-01-01'}}};
 let res=await worker.fetch(request('/api/save',{revision:1,game:imported},'PUT'),env);
 assert.equal(res.status,200);assert.equal((await res.json()).dailyVisit.streak,1);
 const repeat=await worker.fetch(request('/api/daily-visit',{revision:2}),env);
 assert.equal((await repeat.json()).awarded,0);
 const after=JSON.parse(DB.snapshot().game);assert.deepEqual(after.farm.dailyVisit,game.farm.dailyVisit);
});

test('all 31 dates exactly match fixed scenario, with 28/29/30-day truncation and monthly repeat',()=>{
 const f={xp:1e10,construction:{Обменная:{done:3},Сад:{done:5},Колодец:{done:6}}};
 const expected=['coins:10','item:Пшеница:2','xp:1','coins:20','seed:Морковь:5','xp:1','buff:exchange:2','item:Пшеница:10','buff:hangar:5','xp:2','item:Морковь:10','item:Яблоня:1','seed:Картофель:10','buff:well:1','seed:Пшеница:20','xp:3','buff:house:5','coins:30','seed:Морковь:20','buff:freight:5','xp:3','seed:Редис:10','coins:50','item:Груша:3','item:Пшеница:30','buff:market:10','xp:3','coins:50','item:Морковь:20','item:Яблоня:5','buff:field:1'];
 const desc=r=>[r.kind,r.item||r.effect,r.amount].filter(x=>x!==undefined).join(':');
 for(const m of ['2027-01','2027-02','2028-02','2027-04','2027-12']){const days=monthGrid(m+'-01').days;assert.deepEqual(days.map(d=>desc(calendarReward(f,m,Number(d.slice(-2))))),expected.slice(0,days.length))}
 assert.equal(DEFAULT_SCENARIO.length,31);
});
test('locked crops and incomplete buildings pay ten coins; unlocked seeds and trees use correct inventories',()=>{
 const f={coins:0,xp:0,construction:{Обменная:{done:2},Сад:{done:4},Колодец:{done:5}}};
 for(const d of [5,7,11,12,13,14,19,22,24,30])assert.deepEqual(calendarReward(f,'2027-01',d),{kind:'coins',amount:10});
 // Day 29 has deliberately no unlock condition in the supplied schedule.
 assert.deepEqual(calendarReward(f,'2027-01',29),{kind:'item',item:'Морковь',amount:20});
 f.xp=1e10;f.construction={Обменная:{done:3},Сад:{done:5},Колодец:{done:6}};
 applyDailyVisit(f,at('2027-01-05'));assert.equal(f.seeds.c1,5);assert.equal(f.dailyVisit.seedPaid.c1,5);
 assert.equal(f.stock,undefined);
 const g={...f,dailyVisit:undefined,coins:0};applyDailyVisit(g,at('2027-01-12'));assert.equal(g.stock.Яблоня,1);
});
test('one thousand coins exactly on each 100-day streak milestone, including 200 and never on duplicate claim',()=>{
 const f={coins:0,xp:1e10};for(let n=1;n<=205;n++){
  const ms=at('2027-01-01')+(n-1)*86400000,before=f.coins,r=applyDailyVisit(f,ms);
  assert.equal(r.milestoneCoins,n%100===0?1000:0);
  assert.equal(f.coins-before,(r.reward.kind==='coins'?r.reward.amount:0)+(n%100===0?1000:0));
  assert.equal(applyDailyVisit(f,ms).awarded,0);
 }
 assert.equal(f.dailyVisit.streak,205);assert.equal(f.dailyVisit.best,205)
});
test('daily buffs apply only on their calendar day and are not permanent',()=>{
 for(const [d,key,amount] of [[7,'exchange',2],[9,'hangar',5],[14,'well',1],[17,'house',5],[20,'freight',5],[26,'market',10],[31,'field',1]]){
  const f={coins:0,xp:1e10,construction:{Обменная:{done:3},Колодец:{done:6}}},ms=at('2027-01-'+String(d).padStart(2,'0'));
  assert.equal(applyDailyVisit(f,ms).reward.kind,'buff');assert.equal(activeVisitBonus(f,key,ms),amount);assert.equal(activeVisitBonus(f,key,ms+86400000-1),amount);assert.equal(activeVisitBonus(f,key,ms+86400000),0);assert.equal(f.coins,0);
 }
});
