import assert from 'node:assert/strict';
// CPU-only geometry verification; the renderer itself is tested separately.
globalThis.document={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}})})};
import {ITEMS,SLOTS,ITEM_MAP,normalize,withItem,compatible} from '../public/tf2/character-data.js';
import {createCharacter} from '../public/tf2/character-3d.js';
import {Box3,Vector3} from '../public/tf2/three.module.js';
const styles=ITEMS.filter(i=>i.variant===0),genders=['male','female'];let n=0,seed=427837,caseIndex=0,shards=Math.max(1,Number(process.env.TF_SHARDS)||1),shard=Number(process.env.TF_SHARD)||0;
function assigned(){let i=caseIndex++;return process.env.TF_CASE?i===Number(process.env.TF_CASE):i%shards===shard}
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
const arrays=(gender,slot)=>ITEMS.filter(i=>i.slot===slot&&compatible(i,gender));
function inspect(x,label){let g=createCharacter(x),box=new Box3().setFromObject(g),head=g.getObjectByName('anatomical-head'),bag=g.children[0].children.find(q=>q.name.startsWith('fitted-bag:'));
 assert(head&&head.position.y>=1.40&&head.position.y<=1.45,label+' head anchor');
 assert(box.min.y>-.025&&box.max.y<2.10&&box.max.x<.60&&box.min.x>-.60&&box.max.z<.55&&box.min.z>-.55,label+' model envelope '+JSON.stringify([box.min,box.max]));
 let bagId=x.equipped.bag;if(bagId&&bagId!=='bag-0-0'){assert(bag,label+' missing bag');let b=new Box3().setFromObject(bag);assert(b.min.y>.32&&b.max.y<1.78&&b.max.x<.59&&b.min.x>-.59,label+' bag envelope '+JSON.stringify([b.min,b.max])+' '+x.equipped.bag);assert(bag.children.length>=2,label+' missing bag attachment')}
 if(ITEM_MAP.get(x.equipped.hosiery)?.kind==='stripeSock'&&(ITEM_MAP.get(x.equipped.bottom)?.kind==='baseUnderwearBottom'||ITEM_MAP.get(x.equipped.dress)?.style>0))assert(g.getObjectByName('stripe-knit-band'),label+' missing stripes');let skin=g.getObjectByName('continuous-anatomical-skin'),exposed=g.getObjectByName('exposed-continuous-skin');assert(skin?.geometry.attributes.position.count===13380&&exposed?.geometry.attributes.position.count>1000,label+' continuous anatomical mesh');assert(!skin.visible&&exposed.visible,label+' garment occlusion');let sk=g.getObjectByName('fitted-skirt:sleevedDress');if(sk){let p=sk.geometry.attributes.position,topY=-Infinity;for(let i=0;i<p.count;i++)topY=Math.max(topY,p.getY(i));let xmax=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-topY)<.005)xmax=Math.max(xmax,Math.abs(p.getX(i)));assert(xmax<.18,label+' sleeve-dress waist captured arms: '+xmax)}let ct=0,vert=0,materials=new Set(),textures=new Set();g.traverse(o=>{if(o.geometry){let geo=o.geometry,p=geo.attributes.position,n=geo.attributes.normal;assert(p.count>0,label+' empty');for(let a of [p.array,n?.array])if(a)for(let k=0;k<a.length;k++)if(!Number.isFinite(a[k]))throw Error(label+' nonfinite');if(geo.index){for(let k=0;k<geo.index.array.length;k++)if(geo.index.array[k]>=p.count)throw Error(label+' index');}ct++;vert+=p.count;geo.dispose()}if(o.material){materials.add(o.material);if(o.material.map)textures.add(o.material.map);if(o.material.bumpMap)textures.add(o.material.bumpMap)}});materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());assert(ct>=7&&vert>14000,label+' model coverage');n++;if(n%100===0)console.log('PASS',n,label)}
for(let gender of genders){let x=normalize({gender});assert.equal(ITEM_MAP.get(x.equipped.top).kind,'baseUnderwearTop');assert.equal(ITEM_MAP.get(x.equipped.bottom).kind,'baseUnderwearBottom');assert.equal(ITEM_MAP.get(x.equipped.shoes).kind,'bare');}
let reset=ITEMS.find(i=>i.kind==='baseUnderwearTop');let old=normalize({gender:'female'});old.equipped=withItem(old.equipped,ITEMS.find(i=>i.kind==='highSneaker'));old.equipped=withItem(old.equipped,ITEMS.find(i=>i.kind==='stripeSock'));let bare=withItem(old.equipped,reset);assert.equal(ITEM_MAP.get(bare.shoes).kind,'bare');assert.equal(bare.hosiery,'hosiery-0-0');assert.equal(ITEM_MAP.get(bare.bottom).kind,'baseUnderwearBottom');assert(ITEMS.some(i=>i.kind==='crown'));
for(let i of ITEMS.filter(i=>['kneeSock','stripeSock'].includes(i.kind))){assert(!compatible(i,'male'));assert(compatible(i,'female'));let x=normalize({gender:'male',owned:[i.id],equipped:{hosiery:i.id}});assert(x.owned.includes(i.id));assert.notEqual(x.equipped.hosiery,i.id);}
if(!process.env.TF_VARIANTS){
for(let gender of genders){for(let item of styles.filter(i=>compatible(i,gender))){let x=normalize({gender});x.equipped=withItem(x.equipped,item);if(assigned())inspect(x,gender+' '+item.id)}}
console.log('All compatible style/gender cases:',n);
// 1000 deterministic mixed full outfits, including morphology extremes and
// all colour variants, exercising hats/hair, clothing/accessories and bags.
for(let i=0;i<1000;i++){let gender=genders[i%2],x=normalize({gender});for(let s of SLOTS){let candidates=arrays(gender,s.id);if(candidates.length)x.equipped=withItem(x.equipped,candidates[Math.floor(random()*candidates.length)]);}for(let k of Object.keys(x.appearance))if(typeof x.appearance[k]==='number')x.appearance[k]=i%11===0?0:i%11===1?1:random();if(assigned())inspect(x,'mixed '+i+' '+gender)}
}
else {
// Exhaustive variants: sweep each category across every model/color ID for
// both sexes. Dresses are assigned after separates on alternating passes.
for(let gender of genders){let max=Math.max(...SLOTS.map(s=>arrays(gender,s.id).length));for(let i=0;i<max*2;i++){let x=normalize({gender}),seq=i%2?SLOTS.filter(s=>s.id!=='dress').concat(SLOTS.filter(s=>s.id==='dress')):SLOTS.filter(s=>s.id!=='dress');for(let [j,s] of seq.entries()){let opts=arrays(gender,s.id);if(opts.length)x.equipped=withItem(x.equipped,opts[(Math.floor(i/2)+j*13)%opts.length]);}if(assigned())inspect(x,'all variants '+gender+' '+i)}}
}
console.log('PASS ALL',n,'geometry cases in shard',shard,'of',shards);
