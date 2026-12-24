import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const get=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('the header has no development button but transport remains in relevant buildings',()=>{
 const hud=get('public/tf2/tf2.js'),ui=get('public/estate-network-ui.js');
 assert.doesNotMatch(hud,/id="tf2NetworkButton"/);
 assert.match(ui,/button.id='tf2InteriorLogistics'/);
 assert.match(ui,/button.hidden=!contextGroup\[context\]&&context!=='market'/);
 assert.match(hud,/Версия 1\.1\.2/);
});
test('calendar day preview is staging-only, uses a temporary reward view and cannot claim it',()=>{
 const ui=get('public/daily-visit-ui.js'),dev=get('public/staging-dev.js');
 assert.match(ui,/const testCalendar=\(\)=>window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname===/);
 assert.match(ui,/visibleRewards=day.slice\(0,7\)===s.month\?\{\.\.\.s.rewards\}:\{\}/);assert.match(ui,/cell.onclick=\(\)=>revealDay\(d\)/);
 assert.match(ui,/if\(!previewDay&&!s.visited\)/);
 assert.match(dev,/Открыть день/);
 assert.match(dev,/previewDate\(null\)/);
});
