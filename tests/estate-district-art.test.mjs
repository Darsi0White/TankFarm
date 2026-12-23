import * as T from '../public/tf2/three.module.js';
import {createEstateArt} from '../public/tf2/estate-art3d.js';
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document={createElement:()=>({width:384,height:96,getContext:()=>new Proxy({}, {get:(x,k)=>k==='measureText'?()=>({width:20}):()=>{},set:()=>true})})};
const art=createEstateArt({geometryOnly:true});
const kinds=['garden','market','exchange','mine','dig','collection','trophy','travel','fisher','security','computer','pond','animal','apiary','factory','well'];
function sample(k,l,inner){const s={level:l,upgradeLevel:l};if(k==='garden')s.trees=Array.from({length:12},(_,i)=>({name:['Яблоня','Груша','Вишня','Слива'][i%4],stage:i%5===0?1:5}));if(k==='pond')s.animals=Array.from({length:12},(_,i)=>({name:['Карп','Форель','Щука'][i%3],group:'Рыба'}));if(k==='animal'){s.animals=Array.from({length:12},(_,i)=>({name:['Голштинская корова','Зааненская коза','Меринос'][i%3],group:'Животные'}));s.barn=true}if(k==='apiary'){s.group='Пчёлы';s.animals=Array.from({length:10},()=>({name:'Среднерусская пчела',group:'Пчёлы'}))}if(k==='fisher'){s.active=true;s.level=10}if(k==='dig')s.active=true;if(k==='trophy')s.trophies=Array.from({length:10},(_,i)=>({countryIndex:0,index:i}));if(k==='security'||k==='computer')s.level=Math.min(4,l);if(k==='well'){s.level=l;s.upgradeLevel=l===100?5:0}if(k==='factory')s.name=inner?'Мельница':'Производство';return s}
function geometrySignature(e){
 let count=0,total=0;
 e.scene.traverse(o=>{if(o.isMesh){const n=o.isInstancedMesh?o.count:1;count+=n;total+=n*o.geometry.attributes.position.count}});
 return count+':'+total
}
test('distinct estate scenes stay within their plots, preserve library links and animate final upgrades',()=>{
let counts={},fail=[],collisions=[];
for(const k of kinds){let levels=k==='well'?[1,20,40,60,80,100]:[0,1,2,3,4,5];counts[k]=[];
 for(let idx=0;idx<levels.length;idx++){let l=levels[idx];for(let inner of [false,true]){const e=art.build(k==='apiary'?'animal':k,sample(k,l,inner),inner,1500);
  let snapshot=[];let maxX=0,maxZ=0,minY=Infinity,maxY=-Infinity;
  for(let ms of [0,1500,4000,9500]){art.animate(e,ms);let box=new T.Box3().setFromObject(e.scene);let values=[...box.min.toArray(),...box.max.toArray()];if(!values.every(Number.isFinite))fail.push(k+' '+l+' '+inner+' non-finite '+values);maxX=Math.max(maxX,Math.abs(box.min.x),Math.abs(box.max.x));maxZ=Math.max(maxZ,Math.abs(box.min.z),Math.abs(box.max.z));minY=Math.min(minY,box.min.y);maxY=Math.max(maxY,box.max.y);snapshot.push(e.moving.map(m=>[m.o.position.toArray(),m.o.rotation.toArray(),m.o.scale.toArray(),m.o.visible]));}
  if(maxX>3.32||maxZ>2.98)collisions.push({k,l,inner,maxX:+maxX.toFixed(2),maxZ:+maxZ.toFixed(2)});
  if(idx===5&&snapshot.every(v=>JSON.stringify(v)===JSON.stringify(snapshot[0])))fail.push(k+' '+inner+' no animated motion');
  if(k==='collection'&&inner){let shelves=[];e.scene.traverse(o=>{if(Number.isInteger(o.userData.shelf))shelves.push(o.userData.shelf)});if(shelves.toSorted().join()!=='0,1,2,3,4')fail.push(k+' missing shelves: '+shelves)}
  art.animate(e,1500);
  counts[k].push(geometrySignature(e));art.disposeEntry(e);
 }}
 }
 assert.equal(Object.values(counts).flat().length,192);
 assert.deepEqual(fail,[]);
 assert.deepEqual(collisions,[]);
 for(const k of kinds){for(let view=0;view<2;view++)assert.ok(new Set(counts[k].filter((_,i)=>i%2===view)).size>=4,k+' should have substantial stage changes');}
 art.dispose();
});
