import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchSale,dispatchProduction,settle,cancelShipment,startProject,projects} from '../public/estate-network-engine.js';
const fresh=()=>({coins:1000000,stock:{Пшеница:200,Картофель:100,Капуста:1000,Кукуруза:1000},jobs:[]});
test('sale reserves actual inventory, pays once and takes transport fee',()=>{
 const f=fresh(),r=dispatchSale(f,'Пшеница',4,139,'Поле',0);
 assert.equal(f.stock.Пшеница,196);assert.equal(f.coins,1000000-r.fee);
 assert.equal(settle(f,1000),false);
 let sold=0;assert.equal(settle(f,r.end,(k,n)=>sold+=n),true);assert.equal(sold,4);
 assert.equal(f.coins,1000000-r.fee+556);assert.equal(settle(f,r.end),false);
 assert.equal(f.stock.Пшеница,196);
});
test('cancel restores inventory once without refunding fee',()=>{
 const f=fresh(),r=dispatchSale(f,'Пшеница',5,139,'Поле',0);assert.ok(cancelShipment(f,r.id));assert.equal(cancelShipment(f,r.id),false);assert.equal(f.stock.Пшеница,200);assert.equal(f.coins,1000000-r.fee);
 assert.throws(()=>dispatchSale(f,'Пшеница',201,139,'Поле'),/Недостаточно/);assert.throws(()=>dispatchSale(f,'Пшеница',-1,139,'Поле'));assert.equal(f.stock.Пшеница,200);
});
test('production dispatch waits for busy workshop, launches existing job with no extra deduction',()=>{
 const f=fresh(),r=dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},3,0);
 assert.equal(f.stock.Пшеница,197);f.jobs.push({kind:'Мельница',out:'Мука',n:1,end:100});
 assert.equal(settle(f,r.end),false);f.jobs=[];assert.equal(settle(f,r.end),true);assert.deepEqual(f.jobs,[{kind:'Мельница',out:'Мука',n:3,end:r.end+60000}]);assert.equal(f.stock.Пшеница,197);assert.equal(settle(f,r.end+60000),false);
});
test('projects require real level and inventory and settle stages exactly once',()=>{
 const f=fresh();assert.throws(()=>startProject(f,'water',99,0));const stage=startProject(f,'water',100,0);
 assert.equal(f.stock.Пшеница,140);assert.equal(f.coins,975000);assert.throws(()=>startProject(f,'water',100,1));assert.equal(settle(f,stage.end-1),false);assert.equal(settle(f,stage.end),true);assert.equal(stage.done,1);assert.equal(settle(f,3600001),false);
 for(let i=1;i<projects[0].steps.length;i++){let p=startProject(f,'water',100,3600001);settle(f,p.end)}
 assert.equal(f.estateNetwork.projects.water.done,3);assert.throws(()=>startProject(f,'water',100));assert.equal(f.coins,790000);
});
