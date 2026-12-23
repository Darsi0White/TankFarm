/* The daily visit calendar follows the same fixed UTC+4 server calendar as events.
 * Only the authenticated worker grants coins; the client displays this state. */
export const DAY_MS=86400000;
export const ESTATE_OFFSET=4*3600000;
export const dateKey=(ms=Date.now())=>new Date(ms+ESTATE_OFFSET).toISOString().slice(0,10);
export const nextDayAt=(ms=Date.now())=>(Math.floor((ms+ESTATE_OFFSET)/DAY_MS)+1)*DAY_MS-ESTATE_OFFSET;
export const dayIndex=key=>Date.parse(key+'T00:00:00Z')/DAY_MS;
export const dayReward=streak=>Math.min(1000,10+25*Math.max(0,Math.floor(streak)-1));
export const flameTier=streak=>streak>=30?'red':streak>=7?'orange':streak>=2?'blue':'grey';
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
export function applyDailyVisit(farm,ms=Date.now()){
 const day=dateKey(ms),month=monthKey(day),old=farm.dailyVisit,span=old?.lastDay?dayIndex(day)-dayIndex(old.lastDay):Infinity;
 // Idempotence also covers the clock moving backward.
 if(span<=0)return {awarded:0,state:old,day,changed:false};
 if(!Number.isFinite(farm.coins)||farm.coins<0)throw Error('Invalid coin balance');
 const status=visitStatus(old,day),streak=status.streak+1;
 const awarded=status.broken?10:dayReward(streak);
 const state={lastDay:day,month,streak,best:Math.max(streak,status.best),broken:status.broken,
  totalPaid:totalVisitPaid(old)+awarded,rewards:{...status.rewards,[day]:awarded}};
 farm.coins+=awarded;farm.dailyVisit=state;
 return {awarded,state,day,changed:true};
}
/* Normal saves / imports cannot overwrite the worker-owned calendar. */
export function preserveDailyVisit(incoming,stored){
 if(stored?.farm?.dailyVisit)incoming.farm.dailyVisit=stored.farm.dailyVisit;
 else delete incoming.farm.dailyVisit;
 return incoming.farm.dailyVisit??null;
}
