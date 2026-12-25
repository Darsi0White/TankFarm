import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const legacy=read('public/legacy.html'),hud=read('public/tf2/tf2.js'),css=read('public/tf2/premium-hud.css');
const block=(a,b)=>legacy.slice(legacy.indexOf(a),legacy.indexOf(b,legacy.indexOf(a)));
class El {
 constructor(tag='',value='',parent){this.tagName=tag;this.textContent=value??'';this.children=[];this.parent=parent;this.dataset={};this.hidden=false;this.disabled=false;this._class='';if(parent)parent.children.push(this)}
 set className(v){this._class=v} get className(){return this._class}
 get classList(){return {contains:k=>this._class.split(/\s+/).includes(k),add:k=>{if(!this.classList.contains(k))this._class+=' '+k},remove:k=>{this._class=this._class.split(/\s+/).filter(x=>x!==k).join(' ')},toggle:(k,on)=>on?this.classList.add(k):this.classList.remove(k)}}
 get isConnected(){return !this.parent||this.parent.isConnected}
 get options(){return this.children.filter(n=>n.tagName==='option')}
 get value(){return this._value??this.options[0]?.value??''}set value(v){this._value=String(v)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 matches(sel){if(sel[0]==='.')return this.classList.contains(sel.slice(1));if(sel[0]==='#')return this.id===sel.slice(1);const m=sel.match(/^\[data-([\w-]+)(?:="([^"]*)")?\]$/);if(m){let k=m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return Object.hasOwn(this.dataset,k)&&(m[2]===undefined||String(this.dataset[k])===m[2])}return this.tagName===sel}
 querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]??null}
 click(){if(!this.disabled)this.onclick?.()}
}
function fixture({bonus=false,dev=false,n=30,initial=0,xp=20}={}){
 let time=10000,writes=0,cloud=0,fullSave=0,renders=0,artCalls=0,stored=null;
 const crop=()=>({i:0,start:0,end:5000,duration:5000});
 const farm={plots:Array.from({length:n},crop),tilled:{},harvested:{Пшеница:initial},fieldHarvestXpGranted:Math.floor(initial/100),seeds:{c0:100},stock:{},xp,coins:1000,fieldRows:Math.ceil(n/5),machineFuel:{cultivator:{fuel:5},seeder:{fuel:5}}};
 const layout=new El('div'),board=new El('div','',layout),side=new El('div','',layout),menu=new El('div','',side);menu.className='fieldSelection';const status=new El('span');
 const bulk=new El('button','',side);bulk.id='bulkHarvest';
 const el=(tag,v,p)=>new El(tag,v,p),btn=(p,t,fn)=>{const b=el('button',t,p);b.onclick=fn;return b};
 const ctx=vm.createContext({farm,crops:['Пшеница'],selectedPlot:null,replaceBeds:false,seedShop:false,devSnapshot:dev?{}:null,
  TF2Progression:{tilled:(f,k)=>!!f.tilled[k]||bonus},cropNow:()=>time,cropCountdown:()=>'',cropInfo:()=>({unlock:1,time:5000,cost:10,price:15}),tf2FieldLevel:()=>0,tf2FertileBed:()=>false,tf2PlantCrop:(i,j)=>({i:j,start:time,end:time+5000,duration:5000}),
  level:()=>Math.floor(farm.xp/25)+1,fmt:String,el,btn,fb:btn,gain:k=>farm.stock[k]=(farm.stock[k]||0)+1,
  plotArt:()=>{artCalls++;return '<path/>'},window:{queueTankFarmCloudSave:()=>cloud++,TF2FieldArtworkKey:()=>null},localStorage:{setItem:(k,v)=>{assert.equal(k,'tankfarm-farm');writes++;stored=JSON.parse(v)}},
  save:()=>{fullSave++},renderFarm:()=>{renders++},$ :()=>status,layout,board,side,menu,console});
 vm.runInContext(block('function fieldHarvestCount(){','// Keep independent fuel inventories;')+'\n'+block('function updateFieldPlotArtwork(','function visualField('),ctx);
 for(let i=0;i<n;i++){const tile=btn(board,'',()=>ctx.clickFieldPlot(layout,i));tile.dataset.fieldIndex=String(i);const pic=el('div','',tile);pic.dataset.plot='c'+i;el('svg','',pic);el('span','',tile).className='tf2BedBonus';el('small','',tile);ctx.updateFieldTile(layout,i,tile)}
 ctx.fieldHarvestStats(side);
 return {ctx,farm,layout,board,menu,bulk,stats:()=>({writes,cloud,fullSave,renders,artCalls,stored}),advance:ms=>time+=ms};
}
test('30 harvests, plowing and replanting keep the board mounted and persist real state',()=>{
 const f=fixture(),{ctx,farm,board,layout,menu}=f,tiles=board.children.slice();
 const initial=f.stats().artCalls;
 for(let i=0;i<30;i++)tiles[i].click();
 assert.equal(farm.stock.Пшеница,30);assert.equal(farm.harvested.Пшеница,30);assert.equal(f.stats().artCalls-initial,30);
 assert.equal(f.stats().writes,30);assert.equal(f.stats().cloud,30);
 assert.equal(f.stats().renders,0);assert.deepEqual(board.children,tiles);
 assert.ok(farm.plots.every(x=>x===null));
 assert.match(layout.querySelector('[data-field-stat="total"]').textContent,/30/);
 for(const tile of tiles)tile.click();
 assert.equal(Object.values(farm.tilled).filter(Boolean).length,30);
 assert.equal(f.stats().writes,60);
 tiles[0].click();assert.equal(ctx.selectedPlot,0);
 menu.querySelectorAll('button').find(n=>n.textContent==='Пшеница × 100').click();
 assert.equal(farm.seeds.c0,99);assert.equal(farm.plots[0].i,0);
 assert.equal(f.stats().stored.seeds.c0,99);assert.equal(f.stats().renders,0);
 tiles[0].click();assert.equal(farm.stock.Пшеница,30); // immature
 assert.equal(f.stats().writes,61);
});
test('harvest XP uses the normal save at milestone and immediately refreshes new level',()=>{
 const f=fixture({initial:99,xp:24,n:2});f.board.children[0].click();
 assert.equal(f.farm.xp,25);assert.equal(f.farm.fieldHarvestXpGranted,1);assert.equal(f.stats().fullSave,1);assert.equal(f.stats().renders,1);
});
test('fixed growth stage does not rewrite artwork; calendar and sandbox still work',()=>{
 const f=fixture({bonus:true,dev:true,n:1}),{ctx,farm,board,layout}=f;
 let count=f.stats().artCalls;ctx.updateFieldTile(layout,0);assert.equal(f.stats().artCalls,count);
 board.children[0].click();assert.equal(farm.stock.Пшеница,1);
 count=f.stats().artCalls;board.children[0].click();assert.equal(ctx.selectedPlot,0);assert.equal(f.stats().artCalls,count);
 assert.equal(f.stats().writes,0);assert.equal(f.stats().cloud,0);
});
test('UI removes both duplicate field-only nav rows; top HUD and side stay',()=>{
 assert.match(css,/#farm:has\(\.tf2StickyField\)>section:first-child/);
 assert.match(css,/#farm:has\(\.tf2StickyField\)>\.row\{display:none!important\}/);
 assert.match(hud,/const top=12;/);assert.match(css,/position:sticky;top:var\(--tf-field-sticky-top,12px\)/);
 assert.match(hud,/now-lastFieldInput<260/);assert.match(hud,/canvas.lastFieldKey===key/);
});
