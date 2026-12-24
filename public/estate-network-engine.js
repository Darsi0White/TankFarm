import {activeVisitBonus} from './daily-visit-engine.js?v=20261224-release111';
/* Estate supply network. Reservations debit the common inventory at dispatch;
 * exactly one settlement either sells the goods or creates a normal factory job. */
const positive=n=>Number.isSafeInteger(n)&&n>0;
const qty=n=>{if(!positive(n)||n>10000)throw Error('Количество должно быть от 1 до 10 000');return n};
const money=n=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Некорректная стоимость');return n};
export const network=f=>f.estateNetwork??={next:1,shipments:[],completed:0};
const limited=(f,goods,coins)=>{money(coins);if(!Number.isFinite(f.coins)||f.coins<coins)throw Error('Недостаточно монет');for(const [k,n] of Object.entries(goods))if(!positive(n)||!(Number(f.stock?.[k])>=n))throw Error('Недостаточно: '+k);};
const debit=(f,goods,coins)=>{limited(f,goods,coins);for(const [k,n] of Object.entries(goods))f.stock[k]-=n;f.coins-=coins};
export const freightFee=goods=>5+Math.ceil(Object.values(goods).reduce((a,b)=>a+b,0)/25);
export const freightLeg=(goods,farm,ms=Date.now())=>Math.round((30000+Math.min(300000,Object.values(goods).reduce((a,b)=>a+b,0)*1000))*(1-activeVisitBonus(farm,'freight',ms)/100));
// Old saves used a single delivery deadline. Preserve that deadline rather than
// extending a route already in motion when the new round-trip rules are deployed.
export const shipmentArrival=s=>Number.isFinite(s.arrival)?s.arrival:s.type==='sale'?s.start+(s.end-s.start)/2:s.end;
export function shipmentState(s,now=Date.now()){
 const arrival=shipmentArrival(s),returning=s.type==='sale'&&now>=arrival;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const travel=returning?1-clamp((now-arrival)/Math.max(1,s.end-arrival)):clamp((now-s.start)/Math.max(1,arrival-s.start));
 return {arrival,returning,travel,remaining:Math.max(0,s.end-now),cancelable:s.type==='production'||now<arrival,
  label:s.type==='sale'?(returning?'Возвращается с монетами':'Везёт товар на рынок'):(now>=s.end?'Ожидает свободное предприятие':'Везёт сырьё')};
}
const reserve=(f,shipment,now,visitNow=now)=>{
 const net=network(f);if(net.shipments.length>=5)throw Error('Все 5 транспортных мест заняты');
 const fee=freightFee(shipment.goods),leg=freightLeg(shipment.goods,f,visitNow);
 debit(f,shipment.goods,fee);
 const job={...shipment,id:net.next++,fee,start:now,arrival:now+leg,end:now+leg*(shipment.type==='sale'?2:1)};
 net.shipments.push(job);return job;
};
export function dispatchSale(f,k,n,unit,source,now=Date.now(),total,visitNow=now){
 n=qty(n);unit=money(unit);money(n*unit);
 const proceeds=money(total??n*unit);
 return reserve(f,{type:'sale',goods:{[k]:n},source,target:'Рынок',item:k,n,proceeds},now,visitNow);
}
export function dispatchProduction(f,r,n,now=Date.now(),visitNow=now){
 n=qty(n);if(!r?.out||!r?.kind||!r?.inputs||!positive(r.duration)||!Object.keys(r.inputs).length)throw Error('Рецепт недоступен');
 if(network(f).shipments.some(s=>s.type==='production'&&s.kind===r.kind))throw Error('Для этого предприятия груз уже отправлен');
 const goods=Object.fromEntries(Object.entries(r.inputs).map(([k,v])=>[k,v*n]));
 return reserve(f,{type:'production',goods,source:r.source,target:r.kind,kind:r.kind,old:r.old,out:r.out,n,duration:r.duration},now,visitNow);
}
export function cancelShipment(f,id,now=Date.now()){
 const net=network(f),index=net.shipments.findIndex(s=>s.id===id);if(index<0)return false;
 const s=net.shipments[index];if(!shipmentState(s,now).cancelable)return false;f.stock??={};for(const [k,n] of Object.entries(s.goods))f.stock[k]=(Number(f.stock[k])||0)+n;net.shipments.splice(index,1);return true;
}
export function settle(f,now=Date.now(),onSale=()=>{}){
 const net=f.estateNetwork;if(!net)return false;
 let changed=false;
 for(const s of [...net.shipments]){
  if(s.end>now)continue;
  if(s.type==='production'){
   f.jobs??=[];
   if(f.jobs.some(j=>j.kind===s.kind||j.kind===s.old)){if(!s.waited){s.waited=true;changed=true}continue;}
   f.jobs.push({kind:s.kind,out:s.out,n:s.n,end:(s.waited?now:s.end)+s.duration});
  }else if(s.type==='sale'){f.coins+=s.proceeds;onSale(s.item,s.n)}
  else continue;
  net.shipments=net.shipments.filter(v=>v.id!==s.id);net.completed=(Number(net.completed)||0)+1;changed=true;
 }
 return changed;
}
