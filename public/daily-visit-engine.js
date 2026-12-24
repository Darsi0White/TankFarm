/* The daily visit calendar follows the same fixed UTC+4 server calendar as events.
 * Only the authenticated worker grants coins; the client displays this state. */
export const DAY_MS=86400000;
export const ESTATE_OFFSET=4*3600000;
export const dateKey=(ms=Date.now())=>new Date(ms+ESTATE_OFFSET).toISOString().slice(0,10);
export const nextDayAt=(ms=Date.now())=>(Math.floor((ms+ESTATE_OFFSET)/DAY_MS)+1)*DAY_MS-ESTATE_OFFSET;
export const dayIndex=key=>Date.parse(key+'T00:00:00Z')/DAY_MS;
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
  visited:span===0, rewards:state?.month===month?state.rewards||{}:{}};
}
// A scenario is indexed by the calendar date, not the number of logins.
const coins=amount=>({kind:'coins',amount});
const xp=amount=>({kind:'xp',amount});
const item=(item,amount,min=1,building)=>({kind:'item',item,amount,min,building});
const seed=(item,seedKey,amount,min=1)=>({kind:'seed',item,seedKey,amount,min});
const buff=(effect,amount,building)=>({kind:'buff',effect,amount,building});
export const DEFAULT_SCENARIO=Object.freeze([
 coins(10),item('Пшеница',2),xp(1),coins(20),seed('Морковь','c1',5,5),xp(1),
 buff('exchange',2,'Обменная'),item('Пшеница',10),buff('hangar',5),xp(2),
 item('Морковь',10,5),item('Яблоня',1,50,'Сад'),seed('Картофель','c2',10,8),
 buff('well',1,'Колодец'),seed('Пшеница','c0',20),xp(3),buff('house',5),coins(30),
 seed('Морковь','c1',20,5),buff('freight',5),xp(3),seed('Редис','c3',10,11),coins(50),
 item('Груша',3,57,'Сад'),item('Пшеница',30),buff('market',10),xp(3),coins(50),
 item('Морковь',20),item('Яблоня',5,50,'Сад'),buff('field',1)
].map(Object.freeze));
// Add a new key such as '2027-02' here for a future user-provided scenario.
export const CALENDAR_SCENARIOS=Object.freeze({});
export const rewardObject=r=>typeof r==='number'?{kind:'coins',amount:r}:r;
export const estateLevel=farm=>Math.floor(Math.pow(Math.max(0,Number(farm?.xp)||0)/10.052331033722023,.65))+1;
export function calendarBuildingOpen(farm,building,ms=Date.now()){
 const needed={Обменная:3,Сад:5,Колодец:6}[building];
 if(!needed)return true;
 const state=farm?.construction?.[building],done=Number(state?.done)||0;
 // Same completed construction test as zoneOpen, including a final stage just expired.
 return done+(state?.end>0&&state.end<=ms?1:0)>=needed;
}
export function calendarReward(farm,month,ordinal,broken=false,ms=Date.now(),openOverride){
 const scenario=CALENDAR_SCENARIOS[month]||DEFAULT_SCENARIO;
 const rule=scenario[Number(ordinal)-1];
 if(broken||!rule||estateLevel(farm)<(rule.min||1)||
    (rule.building&&!(openOverride?.(rule.building)??calendarBuildingOpen(farm,rule.building,ms))))return coins(10);
 const {min,building,...reward}=rule;
 return reward;
}
export function activeVisitBonus(farm,effect,ms=Date.now()){
 const day=dateKey(ms),s=farm?.dailyVisit,r=rewardObject(s?.rewards?.[day]);
 return s?.lastDay===day&&r?.kind==='buff'&&r.effect===effect?Number(r.amount)||0:0;
}
// Shared by the authenticated award path and the isolated staging sandbox.
export function grantCalendarReward(farm,reward){
 const amount=reward.amount;
 if(reward.kind==='item'){farm.stock??={};farm.stock[reward.item]=(Number(farm.stock[reward.item])||0)+amount}
 else if(reward.kind==='seed'){farm.seeds??={};farm.seeds[reward.seedKey]=(Number(farm.seeds[reward.seedKey])||0)+amount}
 else if(reward.kind==='xp')farm.xp=(Number(farm.xp)||0)+amount;
 else if(reward.kind==='coins')farm.coins=(Number(farm.coins)||0)+amount;
}
export function applyDailyVisit(farm,ms=Date.now()){
 const day=dateKey(ms),month=monthKey(day),old=farm.dailyVisit,span=old?.lastDay?dayIndex(day)-dayIndex(old.lastDay):Infinity;
 // Idempotence also covers the clock moving backward.
 if(span<=0)return {awarded:0,state:old,day,changed:false};
 if(!Number.isFinite(farm.coins)||farm.coins<0)throw Error('Invalid coin balance');
 const status=visitStatus(old,day),streak=status.streak+1;
 const reward=calendarReward(farm,month,Number(day.slice(-2)),status.broken,ms),awarded=reward.amount;
 const milestoneCoins=streak%100===0?1000:0;
 if(milestoneCoins)reward.streakCoins=milestoneCoins;
 const itemPaid={...(old?.itemPaid||{})},seedPaid={...(old?.seedPaid||{})};
 let xpPaid=Number(old?.xpPaid)||0;
 grantCalendarReward(farm,reward);
 if(reward.kind==='item')itemPaid[reward.item]=(Number(itemPaid[reward.item])||0)+awarded;
 else if(reward.kind==='seed')seedPaid[reward.seedKey]=(Number(seedPaid[reward.seedKey])||0)+awarded;
 else if(reward.kind==='xp')xpPaid+=awarded;
 farm.coins+=milestoneCoins;
 const state={lastDay:day,month,streak,best:Math.max(streak,status.best),broken:status.broken,
  totalPaid:totalVisitPaid(old)+(reward.kind==='coins'?awarded:0)+milestoneCoins,itemPaid,seedPaid,xpPaid,rewards:{...status.rewards,[day]:reward}};
 farm.dailyVisit=state;
 return {awarded,reward,milestoneCoins,state,day,changed:true};
}
/* Normal saves / imports cannot overwrite the worker-owned calendar. */
export function preserveDailyVisit(incoming,stored){
 if(stored?.farm?.dailyVisit)incoming.farm.dailyVisit=stored.farm.dailyVisit;
 else delete incoming.farm.dailyVisit;
 return incoming.farm.dailyVisit??null;
}
