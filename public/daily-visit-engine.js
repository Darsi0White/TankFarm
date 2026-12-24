/* The daily visit calendar follows the same fixed UTC+4 server calendar as events.
 * Only the authenticated worker grants coins; the client displays this state. */
export const DAY_MS=86400000;
export const ESTATE_OFFSET=4*3600000;
export const dateKey=(ms=Date.now())=>new Date(ms+ESTATE_OFFSET).toISOString().slice(0,10);
export const nextDayAt=(ms=Date.now())=>(Math.floor((ms+ESTATE_OFFSET)/DAY_MS)+1)*DAY_MS-ESTATE_OFFSET;
export const dayIndex=key=>Date.parse(key+'T00:00:00Z')/DAY_MS;
export const dayReward=streak=>Math.min(1000,10+25*Math.max(0,Math.floor(streak)-1));
export const flameTier=streak=>streak>=150?'legend':streak>=60?'red':streak>=20?'orange':streak>=5?'blue':'grey';
export const monthKey=day=>day.slice(0,7);
export const totalVisitPaid=state=>Number.isSafeInteger(state?.totalPaid)&&state.totalPaid>=0?state.totalPaid:0;
export function monthGrid(day){
 const month=monthKey(day),year=Number(month.slice(0,4)),m=Number(month.slice(5,7));
 const offset=(new Date(Date.UTC(year,m-1,1)).getUTCDay()+6)%7;
 const count=new Date(Date.UTC(year,m,0)).getUTCDate();
 return {month,offset,days:Array.from({length:count},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))};
}
export function visitStatus(state,day){
 const last=state?.lastDay,span=last?dayIndex(day)-dayIndex(last):Infinity,month=monthKey(day);
 const gap=span>1&&Number.isFinite(span);
 const existingPenalty=state?.month===month&&state.broken===true;
 // If the missed days are entirely in the preceding month, start the new month
 // without a penalty; otherwise the current month is broken too.
 const missedThisMonth=gap&&Number(day.slice(8))>1;
 const broken=existingPenalty||missedThisMonth;
 const count=Number.isSafeInteger(state?.streak)&&state.streak>0?state.streak:0;
 const streak=span<=1?count:0;
 return {day,month,streak,best:Math.max(streak,Number(state?.best)||0),broken,
  visited:span===0, rewards:state?.month===month?state.rewards||{}:{},
  nextReward:broken?10:dayReward(streak+1)};
}
// Calendar stock rewards have the same modest value budget each month.
const goods=[['Пшеница',1,139],['Морковь',5,146],['Картофель',8,170],['Редис',11,192],['Капуста',14,206],['Лук',17,237],['Свёкла',20,266],['Кукуруза',23,301],['Томат',26,364]];
export const rewardObject=r=>typeof r==='number'?{kind:'coins',amount:r}:r;
export function calendarReward(farm,month,ordinal,broken=false){
 if(broken||ordinal===1)return {kind:'coins',amount:10};
 if(ordinal===2)return {kind:'item',item:'Пшеница',amount:2};
 const level=Math.floor(Math.pow(Math.max(0,Number(farm.xp)||0)/10.052331033722023,.65))+1;
 const budget=Math.min(1000,278+(ordinal-2)*25);
 const choices=goods.filter(g=>g[1]<=level&&g[2]<=budget);
 const monthNumber=Number(month.slice(0,4))*12+Number(month.slice(5,7));
 // Alternate small coin rewards for a player who has unlocked only wheat.
 if(choices.length===1&&((monthNumber+ordinal)%3===0))return {kind:'coins',amount:budget};
 const g=choices[(monthNumber+ordinal*7)%choices.length];
 return {kind:'item',item:g[0],amount:Math.max(1,Math.floor(budget/g[2]))};
}
export function applyDailyVisit(farm,ms=Date.now()){
 const day=dateKey(ms),month=monthKey(day),old=farm.dailyVisit,span=old?.lastDay?dayIndex(day)-dayIndex(old.lastDay):Infinity;
 // Idempotence also covers the clock moving backward.
 if(span<=0)return {awarded:0,state:old,day,changed:false};
 if(!Number.isFinite(farm.coins)||farm.coins<0)throw Error('Invalid coin balance');
 const status=visitStatus(old,day),streak=status.streak+1;
 const reward=calendarReward(farm,month,Object.keys(status.rewards).length+1,status.broken),awarded=reward.amount;
 const itemPaid={...(old?.itemPaid||{})};
 if(reward.kind==='item'){farm.stock??={};farm.stock[reward.item]=(Number(farm.stock[reward.item])||0)+awarded;itemPaid[reward.item]=(Number(itemPaid[reward.item])||0)+awarded;}else farm.coins+=awarded;
 const state={lastDay:day,month,streak,best:Math.max(streak,status.best),broken:status.broken,
  totalPaid:totalVisitPaid(old)+(reward.kind==='coins'?awarded:0),itemPaid,rewards:{...status.rewards,[day]:reward}};
 farm.dailyVisit=state;
 return {awarded,reward,state,day,changed:true};
}
/* Normal saves / imports cannot overwrite the worker-owned calendar. */
export function preserveDailyVisit(incoming,stored){
 if(stored?.farm?.dailyVisit)incoming.farm.dailyVisit=stored.farm.dailyVisit;
 else delete incoming.farm.dailyVisit;
 return incoming.farm.dailyVisit??null;
}
