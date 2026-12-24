import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchSale,dispatchProduction,settle,cancelShipment,startProject,projects,shipmentState,freightLeg,freightFee} from '../public/estate-network-engine.js';
const fresh=()=>({coins:1000000,stock:{Пшеница:200,Картофель:100,Капуста:1000,Кукуруза:1000},jobs:[]});
test('sale reserves actual inventory, pays once and takes transport fee',()=>{
 const f=fresh(),r=dispatchSale(f,'Пшеница',4,139,'Поле',0);
 assert.equal(f.stock.Пшеница,196);assert.equal(f.coins,1000000-r.fee);
 assert.equal(settle(f,1000),false);assert.equal(r.end-r.start,2*freightLeg(r.goods));assert.equal(settle(f,r.arrival),false);assert.equal(f.coins,1000000-r.fee);assert.equal(shipmentState(r,r.arrival).returning,true);assert.equal(shipmentState(r,r.end).travel,0);assert.equal(cancelShipment(f,r.id,r.arrival),false);
 let sold=0;assert.equal(settle(f,r.end,(k,n)=>sold+=n),true);assert.equal(sold,4);
 assert.equal(f.coins,1000000-r.fee+556);assert.equal(settle(f,r.end),false);
 assert.equal(f.stock.Пшеница,196);
});
test('cancel restores inventory once without refunding fee',()=>{
 const f=fresh(),r=dispatchSale(f,'Пшеница',5,139,'Поле',0);assert.ok(cancelShipment(f,r.id,1));assert.equal(cancelShipment(f,r.id,1),false);assert.equal(f.stock.Пшеница,200);assert.equal(f.coins,1000000-r.fee);
 assert.throws(()=>dispatchSale(f,'Пшеница',201,139,'Поле'),/Недостаточно/);assert.throws(()=>dispatchSale(f,'Пшеница',-1,139,'Поле'));assert.equal(f.stock.Пшеница,200);
});
test('production dispatch waits for busy workshop, launches existing job with no extra deduction',()=>{
 const f=fresh(),r=dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},3,0);
 assert.equal(f.stock.Пшеница,197);f.jobs.push({kind:'Мельница',out:'Мука',n:1,end:100});
 assert.equal(settle(f,r.end),true);assert.equal(f.estateNetwork.shipments[0].waited,true);assert.equal(settle(f,r.end+1),false);f.jobs=[];assert.equal(settle(f,r.end),true);assert.deepEqual(f.jobs,[{kind:'Мельница',out:'Мука',n:3,end:r.end+60000}]);assert.equal(f.stock.Пшеница,197);assert.equal(settle(f,r.end+60000),false);
});
test('projects require real level and inventory and settle stages exactly once',()=>{
 const f=fresh();assert.throws(()=>startProject(f,'water',99,0));const stage=startProject(f,'water',100,0);
 assert.equal(f.stock.Пшеница,140);assert.equal(f.coins,975000);assert.throws(()=>startProject(f,'water',100,1));assert.equal(settle(f,stage.end-1),false);assert.equal(settle(f,stage.end),true);assert.equal(stage.done,1);assert.equal(settle(f,3600001),false);
 for(let i=1;i<projects[0].steps.length;i++){let p=startProject(f,'water',100,3600001);settle(f,p.end)}
 assert.equal(f.estateNetwork.projects.water.done,3);assert.throws(()=>startProject(f,'water',100));assert.equal(f.coins,790000);
});

test('round trip preserves previous market and trophy bonuses, no payout at unloading',()=>{
 const f=fresh(),r=dispatchSale(f,'Пшеница',10,139,'Поле',1000,1474);
 assert.equal(r.proceeds,1474);assert.equal(r.fee,freightFee(r.goods));assert.equal(shipmentState(r,r.start).travel,0);assert.equal(shipmentState(r,r.arrival).travel,1);
 assert.equal(settle(f,r.end-1),false);assert.equal(f.coins,1000000-r.fee);
 assert.ok(settle(f,r.end));assert.equal(f.coins,1000000-r.fee+1474);assert.equal(settle(f,r.end+1),false);
});
test('existing shipments keep their original final deadline and settle once',()=>{
 const f=fresh();f.stock.Пшеница-=3;f.estateNetwork={next:2,completed:0,projects:{},shipments:[{id:1,type:'sale',item:'Пшеница',n:3,goods:{Пшеница:3},start:0,end:33000,proceeds:400,fee:6}]};
 assert.equal(shipmentState(f.estateNetwork.shipments[0],16500).returning,true);assert.equal(settle(f,32999),false);assert.ok(settle(f,33000));assert.equal(f.coins,1000400);assert.equal(settle(f,33001),false);
});
test('arrival creates one factory job and processing advances while offline',()=>{
 const f=fresh(),r=dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},3,1000);
 assert.equal(f.jobs.length,0);assert.equal(settle(f,r.end-1),false);assert.ok(settle(f,r.end+120000));assert.equal(f.jobs.length,1);assert.equal(f.jobs[0].end,r.end+60000);assert.equal(settle(f,r.end+200000),false);assert.equal(f.stock.Пшеница,197);
});
test('5-slot capacity is shared; no reservation or fee for rejected sixth truck',()=>{
 const f=fresh();for(let i=0;i<5;i++)dispatchSale(f,'Пшеница',1,139,'Поле',1000);
 const snapshot=structuredClone(f);assert.throws(()=>dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},1,1000),/5 транспортных/);
 assert.deepEqual(f,snapshot);
});
