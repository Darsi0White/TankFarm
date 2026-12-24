import test from 'node:test';
import assert from 'node:assert/strict';
import {applyDailyVisit} from '../public/daily-visit-engine.js';
import {dispatchSale,dispatchProduction,freightLeg} from '../public/estate-network-engine.js';
let clockEvent;globalThis.addEventListener=(name,cb)=>{if(name==='tankfarm:daily-visit')clockEvent=cb};
await import('../public/tf2/estate-progression.js');
const P=globalThis.TF2Progression,at=d=>Date.parse('2027-01-'+String(d).padStart(2,'0')+'T00:00:00+04:00');
const fresh=d=>{const f={coins:10e6,xp:1e10,plots:[null],tilled:{'c1':true},stock:{Пшеница:100},construction:{Обменная:{done:3},Колодец:{done:6}}};applyDailyVisit(f,at(d));clockEvent({detail:{serverNow:at(d)+1000}});return f};
test('day 7 doubles exchange, ends at midnight; permanent bonus combines without altering base rates',()=>{
 const f=fresh(7);assert.equal(P.exchangeXp(f,1),2);assert.equal(P.exchangeXp(f,10),20);f.tf2ZoneLevels={exchange:5};assert.equal(P.exchangeXp(f,100),210);clockEvent({detail:{serverNow:at(8)}});assert.equal(P.exchangeXp(f,100),105);
});
test('day 9 and 17 discounts change actual decor/house and visual upgrades and expire',()=>{
 const h=fresh(9);assert.equal(P.discount(h,'garage',250000),237500);
 assert.equal(P.summary(h,'garage').nextCost,332500);let before=h.coins;assert.equal(P.upgrade(h,'garage',true).ok,true);assert.equal(before-h.coins,332500);
 clockEvent({detail:{serverNow:at(10)}});assert.equal(P.discount(h,'garage',250000),250000);
 const f=fresh(17);assert.equal(P.discount(f,'house',10000,.05),9500);assert.equal(P.summary(f,'house').nextCost,285000);f.tf2ZoneLevels={house:5};assert.equal(P.discount(f,'house',10000,.05),9025);
 clockEvent({detail:{serverNow:at(18)}});assert.equal(P.discount(f,'house',10000,.05),9500);
});
test('day 20 shortens both legs of new market trips and factory delivery by exactly 5%',()=>{
 const f=fresh(20),t=at(20)+1000;assert.equal(freightLeg({Пшеница:10},f,t),38000);
 const s=dispatchSale(f,'Пшеница',10,139,'Поле',t,1390,t);assert.equal(s.end-t,76000);
 const p=dispatchProduction(f,{kind:'Мельница',out:'Мука',source:'Поле',inputs:{Пшеница:1},duration:60000},10,t,t);assert.equal(p.end-t,38000);assert.equal(p.duration,60000);
 assert.equal(freightLeg({Пшеница:10},f,at(21)),40000);
});
test('day 26 market upgrade costs ten percent less, then returns to normal',()=>{
 const f=fresh(26),b=f.coins;assert.equal(P.summary(f,'market').nextCost,450000);assert.equal(P.upgrade(f,'market',true).ok,true);assert.equal(b-f.coins,450000);clockEvent({detail:{serverNow:at(27)}});assert.equal(P.summary(f,'market').nextCost,1000000);
});
test('day 31 field always appears plowed but no permanent till flag is stored; orchard unaffected',()=>{
 const f=fresh(31);assert.equal(P.tilled(f,'c0'),true);assert.equal(P.tilled(f,'c9'),true);assert.equal(P.tilled(f,'t0'),false);assert.equal(f.tilled.c0,undefined);
 clockEvent({detail:{serverNow:Date.parse('2027-02-01T00:00:00+04:00')}});assert.equal(P.tilled(f,'c0'),false);assert.equal(P.tilled(f,'c1'),true);
});
