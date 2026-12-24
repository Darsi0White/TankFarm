import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const legacy=fs.readFileSync(new URL('../public/legacy.html',import.meta.url),'utf8'),tf2=fs.readFileSync(new URL('../public/tf2/tf2.js',import.meta.url),'utf8');
test('market and ordinary factory have dispatch entry only, including legacy fallback removal',()=>{
 const market=legacy.slice(legacy.indexOf('function marketPanel(a)'),legacy.indexOf('var mailTab='));
 const factory=legacy.slice(legacy.indexOf('ordinaryProductionPanel=function'),legacy.indexOf('function wellLevel()'));
 assert.match(market,/TFNetwork\.sendMarket/);assert.doesNotMatch(market,/['"]Продать|farm\.coins\s*\+=/);
 assert.match(factory,/TFNetwork\.sendRecipe/);assert.doesNotMatch(factory,/farm\.jobs\.push|farm\.stock\[k\]\s*-=|Запустить производство/);
 assert.match(factory,/productionFeed='1'/);
});
test('final building bonuses are only rendered when unlocked and sound is removed',()=>{
 assert.match(legacy,/if\(lv===5\)\{let reward=el\('p','✓ Бонус активен:/);
 assert.doesNotMatch(legacy,/Бонус 5 уровня:|На 100-м уровне: \+5%|TFBuildingSound/);
 assert.match(tf2,/progress\.level===5\?' · Бонус активен:/);
 assert.doesNotMatch(tf2,/building-sound\.js|TFBuildingSound|tf2Audio/);
 assert.match(tf2,/premium-hud\.css/);
 assert.match(tf2,/freightDrawables\(\)/);
});
