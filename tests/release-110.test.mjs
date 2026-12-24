import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const get=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('release excludes developer features, projects, chronicle and rocket while retaining freight and normal buildings',()=>{
 const w=get('src/worker.js'),hud=get('public/tf2/tf2.js'),u=get('public/estate-network-ui.js'),e=get('public/estate-network-engine.js'),daily=get('public/daily-visit-ui.js');
 assert.doesNotMatch(w,/__TANKFARM_DEV_ALLOWED__=true|TANKFARM_STAGING_DEV/);
 assert.doesNotMatch(hud,/id="tf2NetworkButton"|id="tf2Space"|space-complex\.js/);
 assert.doesNotMatch(u+e,/startProject|projectsPanel|Летопись|function journal/);
 assert.doesNotMatch(daily,/previewDate|previewStreak|revealDay|activeTestReward|TFDevCalendar|grantCalendarReward/);
 assert.match(u,/button.id='tf2InteriorLogistics'/);
 assert.match(hud,/Версия 1\.1\.1/);
 assert.match(hud,/const petUnlocked=\(\)=>getProfileData\(\)\.level>=25/);
 assert.match(hud,/const detectiveUnlocked=\(\)=>getProfileData\(\)\.level>=400/);
 assert.match(hud,/railBtn.hidden=!\(window.tankFarmRailway/);
 assert.match(w,/railway\.js\?v=/);
 assert.match(w,/\/api\/daily-visit/);
});
