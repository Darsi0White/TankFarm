import test from 'node:test';
import assert from 'node:assert/strict';
import {
 CASES,WEEK_EPOCH,WEEK_MS,WEEKLY_COIN_LIMIT,currentWeek,nextWeekAt,
 weeklyCase,listCases,rewardBudget,caseReward,submitConclusion,
 initCase,evidenceOf,collect,inspect,question,challenge,solvedCount,BUREAU_TIERS
} from '../public/detective-data.js';

const fresh=()=>({coins:0,detective:{cases:{}}});
const clock=week=>WEEK_EPOCH+week*WEEK_MS;
function ready(f,c){
 const p=initCase(f.detective,c.id);
 for(const o of evidenceOf(c)){collect(p,o);inspect(p,o)}
 for(const s of c.suspects){question(p,s.id);challenge(p,s,s.contradict)}
 return p;
}
function solve(f,c,ms){ready(f,c);return submitConclusion(f,c,c.culprit,c.reason,c.required,ms)}

test('story rewards are rebalanced and weekly reward is never above the cap',()=>{
 assert.deepEqual(CASES.map(c=>c.reward),[4000,5000,6000]);
 for(let w=0;w<1000;w++)assert.equal(weeklyCase(w).reward,WEEKLY_COIN_LIMIT);
 assert.deepEqual(BUREAU_TIERS.map(t=>t.cost),[0,280000,760000,1850000,4300000,9800000]);
});
test('all story, weekly and archived cases share the same week of payment',()=>{
 const f=fresh(),ms=clock(4)+123,archive=listCases(f.detective,ms).find(c=>c.week===2);
 assert.equal(solve(f,CASES[0],ms).paid,4000);
 assert.equal(solve(f,CASES[1],ms).paid,5000);
 assert.equal(caseReward(f.detective,weeklyCase(4),ms),1000);
 assert.equal(solve(f,weeklyCase(4),ms).paid,1000);
 assert.equal(solve(f,archive,ms).paid,0);
 assert.equal(solve(f,CASES[2],ms).paid,0);
 assert.equal(f.coins,10000);
 assert.equal(solvedCount(f.detective),5);
 assert.equal(f.detective.cases[archive.id].rewardPaid,0);
 assert.equal(f.detective.cases[archive.id].rewardWeek,4);
 assert.deepEqual(rewardBudget(f.detective,ms),{week:4,limit:10000,earned:10000,remaining:0});
});
test('wrong, incomplete and repeated conclusions do not pay coins',()=>{
 const f=fresh(),c=weeklyCase(0),ms=clock(0);
 assert.equal(submitConclusion(f,c,c.culprit,c.reason,c.required,ms).ok,false);
 ready(f,c);
 assert.equal(submitConclusion(f,c,'wrong',c.reason,c.required,ms).ok,false);
 assert.equal(submitConclusion(f,c,c.culprit,c.reason,[],ms).ok,false);
 assert.equal(f.coins,0);
 assert.equal(solve(f,c,ms).paid,10000);
 assert.equal(submitConclusion(f,c,c.culprit,c.reason,c.required,clock(1)).ok,false);
 assert.equal(f.coins,10000);
 assert.equal(rewardBudget(f.detective,clock(1)).remaining,10000);
});
test('Monday at 00:00 Samara resets the budget, with no accumulation of skipped weeks',()=>{
 const f=fresh();
 assert.equal(new Date(clock(1)).toISOString(),'2026-12-27T20:00:00.000Z');
 assert.equal(currentWeek(clock(1)-1),0);
 assert.equal(nextWeekAt(clock(1)-1),clock(1));
 assert.equal(solve(f,weeklyCase(0),clock(1)-1).paid,10000);
 assert.equal(rewardBudget(f.detective,clock(1)).remaining,10000);
 assert.equal(solve(f,weeklyCase(5),clock(5)).paid,10000);
 assert.equal(rewardBudget(f.detective,clock(0)).remaining,0);
 assert.equal(solve(f,CASES[0],clock(0)).paid,0);
 assert.equal(f.coins,20000);
});
test('save round trip, legacy solved cases and existing coin balance are preserved',()=>{
 let f={coins:2400000,detective:{cases:{night:{solved:true}}}};
 assert.equal(rewardBudget(f.detective,clock(0)).remaining,10000);
 assert.equal(caseReward(f.detective,CASES[0],clock(0)),0);
 assert.equal(solve(f,CASES[0],clock(0)).ok,false);
 assert.equal(f.coins,2400000);
 assert.equal(solve(f,CASES[1],clock(0)).paid,5000);
 f=JSON.parse(JSON.stringify(f));
 assert.equal(rewardBudget(f.detective,clock(0)).remaining,5000);
 assert.equal(solve(f,weeklyCase(0),clock(0)).paid,5000);
 assert.equal(f.coins,2410000);
});
test('52 weeks of newly solved weekly cases pay at most 520,000 coins',()=>{
 const f=fresh();
 for(let w=0;w<52;w++)assert.equal(solve(f,weeklyCase(w),clock(w)).paid,10000);
 assert.equal(f.coins,520000);
});
