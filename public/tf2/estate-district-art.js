/* Each district owns its layout. Coordinates are local to the 6.5 × 5.8 estate lot.
 * Visual upgrades replace the relevant part of a building, rather than stacking
 * decorative objects over its existing geometry. No generic upgrade kiosk. */
export function createDistrictArt(a){
 const {T,B,E,C,G,beam,ring,ell,leaf,cone,sign,tree,animal,person,product,crate,barrel,hill,bookshelf,trophyCup,buildCollectible,collectibleApi,aircraft,bus,lit,roof,shadow}=a;
 const wood='#95704b', cream='#e9dfc7', stone='#b8b2a1', steel='#667984', iron='#424f53', gold='#c59a4c', water='#6cabb9', dark='#334e56';
 const stage=s=>Math.max(0,Math.min(5,Math.round(Number(s.upgradeLevel)||0)));
 const anim=(moving,o,apply,n=0)=>moving.push({o,type:'district',apply,n});
 const plate=(p,x,z,w,d,c=stone,y=.10)=>B(p,c,x,y,z,w,.08,d);
 const strip=(p,x,z,w,d,c=stone,y=.15)=>B(p,c,x,y,z,w,.035,d);
 function slab(p,x,z,w,d,c=stone){plate(p,x,z,w,d,c);for(let xx=x-w/2+.24;xx<x+w/2-.15;xx+=.48)for(let zz=z-d/2+.24;zz<z+d/2-.15;zz+=.48)B(p,((Math.round((xx+zz)*10)&1)?'#cbc1ad':'#b7b09f'),xx,.15,zz,.435,.025,.435)}
 function glass(p,x,y,z,w,h,d=.035,frame='#5b777b',c='#9ac5ce'){B(p,frame,x,y,z,w,h,d+.015);B(p,c,x,y,z+d/2,w-.085,h-.085,.025);B(p,cream,x,y,z+d/2+.017,.023,h-.07,.023)}
 function arch(p,x,y,z,r,c,th=.05){for(let j=0;j<12;j++){const v=j*Math.PI/12,u=(j+1)*Math.PI/12;beam(p,c,[x+Math.cos(v)*r,y+Math.sin(v)*r,z],[x+Math.cos(u)*r,y+Math.sin(u)*r,z],th)}}
 function gable(p,x,z,w,d,h,wall,top){B(p,wall,x,.13+h/2,z,w,h,d);for(const q of [-1,1]){let m=B(p,top,x+q*w*.25,h+.31,z,w*.58,.10,d+.16);m.rotation.z=q*-.42;for(let j=0;j<Math.ceil(d/.22);j++){let b=B(p,'#9b795a',x+q*w*.25,h+.37,z-d/2+j*.22,w*.56,.025,.025);b.rotation.z=q*-.42}}B(p,top,x,h+.55,z,.11,.08,d+.18)}
 function column(p,x,z,h,col=cream){B(p,stone,x,.17,z,.32,.14,.32);C(p,col,x,.22+h/2,z,.105,h,.09);B(p,col,x,.25+h,z,.29,.12,.29)}
 function book(p,x,y,z,w=.45,d=.31,c='#8d5544'){B(p,c,x,y,z,w,.07,d);B(p,'#e5d7b6',x,y+.01,z+.005,w-.035,.045,d-.035);B(p,c,x-w*.47,y,z,.025,.08,d)}
 function openBook(p,x,y,z,w,d,moving,animate=false){B(p,'#79523e',x,y,z,w+.035,.035,d+.035);for(const q of [-1,1]){B(p,'#e9dfc2',x+q*w*.25,y+.031,z,w*.49,.04,d);for(let k=0;k<6;k++)B(p,'#ad987c',x+q*w*.25,y+.053,z-d*.33+k*d*.13,w*.36,.005,.009)}if(animate){let page=G(p,x,y+.057,z);B(page,'#fbedd0',w*.25,0,0,w*.48,.014,d*.99);for(let j=0;j<5;j++)B(page,'#baab91',w*.25,.008,-d*.33+j*d*.14,w*.34,.006,.008);anim(moving,page,(s,o)=>{const t=s%9;o.rotation.z=t<2?Math.PI*(.5-.5*Math.cos(t*Math.PI/2)):t<4?Math.PI:0})}}
 function flowerBox(p,x,z,w=.75){B(p,'#7c5540',x,.23,z,w,.24,.31);B(p,'#b68c64',x,.36,z,w+.05,.045,.36);for(let j=0;j<7;j++){const xx=x-w*.43+j*w*.14;beam(p,'#4e8052',[xx,.35,z],[xx,.47+(j%3)*.035,z],.017);E(p,j%2?'#e4ad55':'#bc7186',xx,.50+(j%3)*.035,z,.055,.05,.055)}}
 function fenceLine(p,x1,z1,x2,z2,h=.55,col=wood){const n=Math.max(2,Math.ceil(Math.hypot(x2-x1,z2-z1)/.70));for(let j=0;j<=n;j++){const t=j/n;B(p,col,x1+(x2-x1)*t,.15+h/2,z1+(z2-z1)*t,.085,h,.085)}for(let y of [.23,.15+h*.8])beam(p,col,[x1,y,z1],[x2,y,z2],.034)}
 function lamp(p,x,z,h=.8,col=cream){C(p,iron,x,.12+h/2,z,.027,h);B(p,col,x,.12+h,z,.14,.13,.14);B(p,iron,x,h+.21,z,.17,.045,.17)}
 function lever(p,x,y,z,moving,period=4){const arm=G(p,x,y,z);beam(arm,iron,[0,0,0],[.28,0,0],.025);E(arm,'#a9644f',.28,0,0,.045,.045,.045);anim(moving,arm,(s,o)=>o.rotation.z=.45*Math.sin(s*2*Math.PI/period));return arm}
 function garden(p,s,inner,moving){
  const l=stage(s);fenceLine(p,-3.12,-2.78,3.12,-2.78);for(const q of [-1,1])fenceLine(p,q*3.12,-2.78,q*3.12,2.73);fenceLine(p,-3.12,2.78,-.48,2.78);fenceLine(p,.48,2.78,3.12,2.78);
  const ts=s.trees||[];for(let j=0;j<12;j++){const x=(j%4-1.5)*1.45,z=(Math.floor(j/4)-1)*1.48,v=ts[j]||{stage:0};tree(p,x,z,v)}
  // Plot extents: |x| <=2.835, |z| <=2.105. Every permanent amenity is
  // in the .13/.23 row gaps or in the front/back .65-wide service strips.
  if(l>=1){for(const z of [-.74,.74])strip(p,0,z,5.75,.15,'#c7b08d',.13);strip(p,0,2.36,5.88,.42,'#d4ba91',.13);for(let j=0;j<12;j++)strip(p,-2.75+j*.50,2.36,.018,.42,'#a28a69',.15)}
  if(l>=2){for(const z of [-.74,.74]){beam(p,'#4c6462',[-2.90,.17,z],[2.90,.17,z],.022);for(let j=0;j<4;j++)C(p,'#4f7275',-2.175+j*1.45,.19,z,.037,.04)}beam(p,'#668b8a',[-2.96,.17,-2.35],[-2.96,.17,.78],.028)}
  if(l>=3){const cart=G(p,-1.65,.17,2.36);B(cart,wood,0,.19,0,.74,.15,.29);B(cart,'#c1a17a',0,.32,0,.67,.15,.25);for(const x of [-.26,.26]){const wheel=C(cart,iron,x,.10,0,.105,.32);wheel.rotation.x=Math.PI/2}beam(cart,wood,[.38,.22,0],[.64,.42,0],.022);for(let j=0;j<5;j++)E(cart,'#a94e37',-.23+j*.11,.43,0,.052,.055,.05);for(let x of [1.55,2.07]){B(p,'#916743',x,.25,2.40,.41,.19,.30);for(let j=0;j<4;j++)E(p,'#d7ad52',x-.13+j*.085,.38,2.40,.045,.05,.047)}}
  if(l>=4){const z=-2.50;B(p,'#b7a283',-1.55,.47,z,1.56,.68,.45);B(p,'#6d7958',-1.55,.86,z,1.66,.08,.51);B(p,'#6d4d36',-1.56,.48,z+.24,.48,.59,.035);glass(p,-1.03,.60,z+.24,.27,.25);for(let j=0;j<3;j++){B(p,'#a28764',-.44+j*.20,.33,z,.13,.42,.20);leaf(p,'#698a51',-.44+j*.20,.57,z,.11,.065,.09)}}
  if(l>=5){let z=-2.48;C(p,'#80989a',2.14,.42,z,.27,.61);E(p,'#a3b7b6',2.14,.73,z,.27,.09,.26);for(let y of [.28,.58])C(p,steel,2.14,y,z,.28,.037);beam(p,'#75969c',[2.14,.29,z-.28],[2.14,.29,-2.72],.031);beam(p,'#75969c',[2.14,.29,-2.72],[-2.96,.29,-2.72],.031);beam(p,'#75969c',[-2.96,.29,-2.72],[-2.96,.17,-.74],.035);
   for(const z of [-.74,.74])for(let j=0;j<4;j++){let x=-2.175+j*1.45;for(let k=0;k<3;k++){let d=E(p,'#acdce2',x,.26,z,.018,.035,.018);anim(moving,d,(t,o)=>{const f=(t*.75+k/3)%1;o.position.set(x+Math.sin(f*Math.PI)*.035,.25+.14*Math.sin(f*Math.PI),z+(j%2?1:-1)*.07*f);o.scale.set(.018,.035,.018)},k+j)}}}
 }
 function market(p,s,inner,moving){
  const l=stage(s),n=l>=2?3:2,span=n===3?1.90:2.30,colors=['#aa5747','#527c66','#b28b42'];
  if(l>=3)slab(p,0,.50,6.12,4.35,'#bfae90');else plate(p,0,-.8,5.8,2.9,'#a58c64');
  for(let j=0;j<n;j++){let x=(j-(n-1)/2)*span,w=span-.15,z=-.80,g=G(p,x,0,z),c=colors[j];B(g,'#936d47',0,.47,0,w-.08,.68,1.20);for(let k=0;k<6;k++)B(g,'#c49b65',-w*.41+k*w*.16,.50,.61,.025,.58,.025);B(g,'#d9b786',0,.86,0,w+.03,.14,1.34);for(const q of [-1,1])for(const f of [-1,1])B(g,'#77583e',q*(w/2-.08),1.52,f*.56,.075,1.4,.075);
   if(l<4){for(let k=0;k<10;k++){const m=B(g,k%2?cream:c,-w/2+k*w/9,2.23,.04,w/9+.015,.075,1.60);m.rotation.x=-.14}for(let k=0;k<10;k++)B(g,k%2?cream:c,-w/2+k*w/9,2.10,.83,w/9,.17,.04)}
   else{B(g,'#344e43',0,2.26,0,w+.04,.07,1.60);for(let k=0;k<5;k++)B(g,'#9ababc',-w*.39+k*w*.195,2.32,0,w*.17,.025,1.38);B(g,c,0,2.09,.77,w,.24,.08);B(g,cream,0,2.22,.81,w,.035,.045)}
   for(let k=0;k<3;k++){const q=G(g,-w*.31+k*w*.31,.89,.12);q.scale.setScalar(.68);product(q,[['Яблоки','Морковь','Капуста'],['Молоко','Сыр','Хлеб'],['Рыба','Яйцо','Мёд']][j][k],j===0?'Поле':j===1?'Производство':'Животные')}
   const vendor=person(g,0,-.86,j%2===0,j);vendor.scale.setScalar(.72);
   if(l>=1){for(let k=0;k<2;k++){const cx=x-w*.30+k*w*.60;B(p,'#98734d',cx,.24,.18,.38,.20,.27);for(let z1 of [.09,.26])B(p,'#d5af76',cx,.35,z1,.41,.04,.05)}}
  }
  if(l>=4){for(let x of [-2.91,2.91]){B(p,'#456052',x,1.3,-1.56,.15,2.32,.15);B(p,'#d5b68b',x,2.47,-1.56,.28,.10,.26)}B(p,'#456052',0,2.44,-1.56,6.05,.13,.23);sign(p,'ТОРГОВАЯ ГАЛЕРЕЯ',0,2.49,-1.42,2.4)}else sign(p,'РЫНОК',0,2.6,.01,1.6);
  if(l>=5){const x=2.49,z=1.89;B(p,'#79553b',x,.45,z,.84,.59,.54);B(p,'#dfcba2',x,.79,z,.90,.10,.59);B(p,'#617c7c',x,.88,z,.29,.12,.30);B(p,'#bfd0c5',x,1.01,z-.12,.33,.17,.045);B(p,'#5c604b',x,1.11,z-.12,.19,.04,.03);B(p,'#c7c6a9',x-.22,.89,z+.05,.16,.03,.24);sign(p,'КАССА',x,1.25,z+.30,.65)}
  let shopper=person(p,0,1.40,false,1);shopper.scale.setScalar(.7);if(l>=5){const basket=G(shopper,.35,.64,.04);B(basket,'#a8804b',0,0,0,.26,.23,.30);beam(basket,'#80613e',[-.12,.10,0],[-.10,.31,0],.025);beam(basket,'#80613e',[-.10,.31,0],[.10,.31,0],.025);beam(basket,'#80613e',[.10,.31,0],[.12,.10,0],.025)}moving.push({o:shopper,type:'walk',n:1});
 }
 function exchange(p,s,inner,moving){
  const l=stage(s),wall=l>=3?'#d9d3ba':'#c3ab8b';
  if(!inner){
   slab(p,0,.36,5.74,4.60);const w=l>=3?4.7:3.72,d=2.72,z=-.70,h=l>=3?1.98:1.55;B(p,wall,0,.20+h/2,z,w,h,d);
   B(p,'#8e8879',0,h+.25,z,w+.20,.17,d+.20);B(p,l>=3?'#42716b':'#59766b',0,h+.39,z,w+.30,.14,d+.28);
   for(const q of [-1,1]){glass(p,q*(w*.32),.92,z+d/2+.025,.66,.65,.06,iron,'#8eb6bf');B(p,'#a99d85',q*(w*.32),.54,z+d/2+.10,.76,.09,.16)}
   B(p,'#5a6559',0,.71,z+d/2+.04,.66,1.12,.09);glass(p,0,.89,z+d/2+.10,.46,.54);
   if(l>=1){B(p,'#c7b08c',0,.22,1.25,2.45,.18,.55);B(p,stone,0,.13,1.56,2.70,.11,.38)}
   if(l>=2){for(const x of [-1.18,1.18])column(p,x,.96,h-.22);B(p,cream,0,h+.17,1.01,2.84,.13,.40)}
   if(l>=3){for(let x of [-1.85,1.85])glass(p,x,1.62,.69,.64,.42);B(p,gold,0,2.34,.73,1.10,.13,.07);C(p,'#46585d',0,2.55,.73,.23,.08).rotation.x=Math.PI/2;C(p,'#d8c98d',0,2.55,.78,.18,.025).rotation.x=Math.PI/2}
   if(l>=4){for(const x of [-2.14,2.14]){B(p,stone,x,.24,1.56,.45,.28,.42);C(p,'#5a605b',x,.58,1.56,.028,.50);E(p,cream,x,.86,1.56,.12,.16,.12)}for(const q of [-1,1])fenceLine(p,q*.98,1.67,q*.98,2.30,.42,'#aa8c54')}
   if(l>=3){const clock=G(p,0,2.55,.81);B(clock,'#4b6260',0,.055,0,.026,.13,.021);B(clock,gold,0,.075,.025,.018,.16,.017);if(l>=5)anim(moving,clock,(t,o)=>o.rotation.z=-t*.17)}
   for(const q of [-1,1]){const side=G(p,q*(w/2+.03),0,z);side.rotation.y=q*Math.PI/2;for(let j of [-.72,.72]){glass(side,j,.94,0,.49,.59,.04,iron,'#8eb6bf');B(side,'#a99d85',j,.58,.055,.59,.07,.15)}if(l>=3){for(let y of [.32,h-.13])B(side,'#afa78e',0,y,.014,d+.03,.075,.08);for(let z1 of [-1.22,1.22])B(side,'#c6bda8',z1,.18+h/2,.045,.12,h,.09)}}
   sign(p,'ОБМЕННАЯ',0,h+.07,.75,2.00);
  }else{
   slab(p,0,0,5.95,5.10,'#b9a688');B(p,wall,0,1.40,-2.35,5.95,2.55,.14);B(p,'#9c8870',0,.34,-2.25,5.90,.34,.06);
   const cx=l>=2?-.60:0,w=l>=2?3.35:2.70;
   B(p,l>=3?'#7b695b':'#895f41',cx,.61,.53,w,.90,.91);B(p,l>=3?'#d7cdb5':'#c9a477',cx,1.12,.53,w+.16,.12,1.02);
   for(let j=0;j<4;j++)B(p,'#b69b6b',cx-w*.38+j*w*.25,.65,1.006,.032,.65,.025);
   if(l>=1){for(let j=0;j<5;j++)for(let k=0;k<=j;k++)C(p,gold,cx-.65+j*.14,1.20+k*.037,.65,.062,.032);book(p,cx+.69,1.20,.60,.48,.32)}
   if(l>=2){for(const x of [cx-w*.43,cx+w*.43])C(p,'#b5a16d',x,1.49,.18,.025,.66);for(let j=0;j<7;j++)B(p,'#a1a99c',cx-w*.40+j*w*.133,1.48,.18,.022,.60,.026);B(p,'#7b9b9d',cx,1.79,.18,w*.87,.045,.04);B(p,'#b7aa80',cx,1.16,.19,.55,.09,.04)}
   if(l>=3){const vx=2.05;B(p,'#747b78',vx,.87,-1.70,1.32,1.46,1.02);B(p,'#b3b0a1',vx,.87,-1.16,1.22,1.30,.12);const door=G(p,vx,.86,-1.085);let d=C(door,'#636d70',0,0,0,.49,.11);d.rotation.x=Math.PI/2;let r=ring(door,'#bca978',0,0,.07,.39,.025);for(let q=0;q<6;q++){let ang=q*Math.PI/3;beam(door,'#baa574',[0,0,.13],[Math.cos(ang)*.24,Math.sin(ang)*.24,.13],.023)}C(door,'#b49a5e',0,0,.13,.085,.07).rotation.x=Math.PI/2;if(l>=5)anim(moving,door,(t,o)=>o.rotation.y=.36+.31*Math.sin(t*.7))}
   if(l>=4){for(const q of [-1,1]){let x=q*1.10;C(p,gold,x,.56,1.75,.035,.80);C(p,gold,x,.18,1.75,.12,.08);E(p,gold,x,1.02,1.75,.055,.055,.055)}beam(p,'#913c3f',[-1.10,.87,1.75],[1.10,.87,1.75],.035)}
   if(l>=5){let x=cx+.9;B(p,'#53716f',x,1.32,.48,.44,.28,.30);B(p,'#bed1aa',x,1.36,.644,.33,.16,.035);for(let j=0;j<4;j++){let coin=C(p,gold,x-.17+j*.09,1.22,.70,.049,.025);anim(moving,coin,(t,o)=>o.position.x=x-.20+((t*.13+j*.09)%.40))}}
   const clerk=person(p,cx,-.55,true,1);clerk.scale.setScalar(.91);sign(p,'ОБМЕННАЯ',0,2.25,-2.24,2.35);
  }
 }
 function mine(p,s,inner,moving){
  const l=stage(s);plate(p,0,0,6.1,5.25,'#a69b83');
  for(let j=0;j<10;j++){let x=(j%5-2)*1.07,z=-2.0+Math.floor(j/5)*.64;hill(p,x,z,.64+(j%3)*.16,['#84837a','#99988a','#797c78'][j%3])}
  let entrance=G(p,0,0,-.60);B(entrance,'#313b38',0,.70,.06,1.40,1.28,.29);
  for(const q of [-1,1]){B(entrance,l>=1?'#777d75':'#92744e',q*.80,.78,.30,.17,1.42,.25);if(l>=1)for(let j=0;j<4;j++)E(entrance,'#b7b5a2',q*.80,.27+j*.31,.445,.039,.037,.025)}
  B(entrance,l>=1?'#929c91':'#a9895b',0,1.49,.31,1.79,.20,.29);if(l>=1){arch(entrance,0,.77,.48,.61,'#aeb2a7',.055);lamp(p,-1.03,-.20,.72)}
  const len=l>=2?3.05:2.25;for(let j=0;j<Math.floor(len/.24);j++)B(p,'#826849',0,.16,-.28+j*.24,1.03,.085,.115);for(let q of [-1,1])B(p,'#5e6f73',q*.33,.235,-.28+len/2,.055,.07,len);
  const cart=G(p,0,.24,.78);B(cart,'#5d6a64',0,.35,0,.75,.44,.64);B(cart,'#899283',0,.58,0,.82,.075,.70);for(let j=0;j<6;j++)hill(cart,-.29+j*.11,.04,.14,j%2?'#9b8e73':'#777b72');for(let q of [-1,1])for(let f of [-1,1]){let w=C(cart,'#3f4a49',q*.34,.08,f*.25,.115,.115);w.rotation.z=Math.PI/2}if(l>=5)anim(moving,cart,(t,o)=>o.position.z=.60+.69*(1+Math.sin(t*.7)));
  if(l>=3){let x=-2.10,z=.76;for(const q of [-1,1])B(p,iron,x+q*.40,.48,z,.08,.70,.08);B(p,'#92866e',x,.82,z,.99,.14,.74);for(let j=0;j<6;j++){let a=j*.78;hill(p,x+Math.cos(a)*.32,z+Math.sin(a)*.21,.17,'#918674')}B(p,'#756e5f',x,.46,z+.24,.62,.34,.24);for(let j=0;j<4;j++)hill(p,x-.34+j*.22,1.64,.14,j%2?'#a99b78':'#857a66')}
  if(l>=4){let x=2.00,z=-.38;const h=2.75;for(const q of [-1,1])for(const f of [-1,1]){beam(p,'#687779',[x+q*.58,.15,z+f*.42],[x+q*.29,h,z+f*.29],.065);if(q===1)beam(p,'#8f9993',[x+q*.58,.15,z+f*.42],[x+q*.29,h,z-f*.29],.028)}for(let y of [.65,1.34,2.04,2.73]){B(p,'#6e7977',x,y,z,1.12-(y-.65)*.20,.075,.92-(y-.65)*.15)}C(p,'#bca36d',x,h+.12,z,.23,.10).rotation.x=Math.PI/2;
   let cage=G(p,x,.56,z);B(cage,'#9b9a86',0,0,0,.56,.11,.45);for(const q of [-1,1])for(const f of [-1,1])B(cage,'#536367',q*.24,.27,f*.18,.055,.54,.055);B(cage,'#b9b19a',0,.56,0,.59,.07,.47);const cable=beam(p,iron,[x,.73,z],[x,h+.12,z],.014);if(l>=5)anim(moving,cage,(t,o)=>{const y=.37+.87*(.5+.5*Math.sin(t*.9));o.position.y=y});if(l>=5)anim(moving,cable,(t,o)=>{o.position.y=(cage.position.y+.56+h+.12)/2;o.scale.y=h+.12-cage.position.y-.56});}
  const miner=person(p,-1.05,1.66,false,3);miner.scale.setScalar(.67);sign(p,'ШАХТА',0,1.77,-.09,1.45);
 }
 function dig(p,s,inner,moving){
  const l=stage(s);plate(p,0,0,6.20,5.45,'#c2a57a');plate(p,-1.46,-.48,2.78,3.03,'#8b6c4a',.14);
  for(const q of [-1,1])for(let j=0;j<6;j++)B(p,'#b38d62',-1.46+q*1.33,.23,-1.72+j*.51,.095,.20,.47);
  for(let j=0;j<8;j++){const x=-1.87+j*.13;E(p,'#e1d2b1',x,.24,-.58,.09,.038,.045);for(let q of [-1,1])beam(p,'#d1c4a2',[x,.25,-.58],[x-.03,.29,-.58+q*.19],.021)}E(p,'#ded1b1',-.70,.27,-.58,.17,.11,.13);
  for(let j=0;j<6;j++)hill(p,-2.55+(j%2)*.23,-1.58+Math.floor(j/2)*.25,.13,'#b59266');
  if(l>=1){for(let j=0;j<4;j++){let x=-2.65+j*.79;beam(p,'#e6d5aa',[x,.22,-1.88],[x,.22,1.00],.009)}for(let j=0;j<4;j++)beam(p,'#e6d5aa',[-2.72,.22,-1.80+j*.89],[-.18,.22,-1.80+j*.89],.009);for(const x of [-2.78,-.14])for(const z of [-1.97,1.03])B(p,'#a47e50',x,.33,z,.06,.36,.06)}
  const x=1.56,z=-1.46;
  if(l<4){for(const q of [-1,1]){let m=B(p,l<2?'#baa98b':'#e0cba3',x+q*.54,.89,z,1.22,.07,1.40);m.rotation.z=q*-.55;B(p,wood,x+q*.98,.40,z,.06,.66,.06)}}
  else {gable(p,x,z,2.21,1.43,1.12,'#bbad89','#797e60');glass(p,x+.55,.78,z+.735,.53,.42);B(p,'#7e6043',x-.51,.48,z+.735,.45,.71,.055);sign(p,'ЛАБОРАТОРИЯ',x,1.19,z+.76,1.55)}
  if(l>=2){for(let j=0;j<3;j++){const xx=.63+j*.72;B(p,'#7f633e',xx,.25,-.19,.57,.25,.42);B(p,'#be9c68',xx,.39,-.19,.61,.07,.45);for(let q of [-1,1])B(p,'#977448',xx+q*.22,.28,-.19,.045,.28,.46)}}
  if(l>=3){B(p,'#8b6848',1.72,.17,1.16,1.98,.11,.64);for(let q of [-1,1])for(const z1 of [.89,1.39])B(p,wood,1.72+q*.82,.42,z1,.08,.55,.08);B(p,'#bd9b6b',1.72,.74,1.16,2.06,.12,.70);B(p,'#d3c3a3',1.44,.83,1.16,.48,.055,.42);E(p,'#a48c6a',1.46,.92,1.16,.14,.09,.12);book(p,2.22,.84,1.17,.44,.30)}
  if(l>=5){let g=G(p,1.55,.87,1.16);beam(g,'#8e673d',[0,0,0],[.24,.22,0],.025);for(let j=0;j<5;j++)beam(g,'#dcc99f',[0,.015,-.04+j*.02],[-.10,-.01,-.04+j*.02],.015);anim(moving,g,(t,o)=>{o.position.x=1.39+.22*(.5+.5*Math.sin(t*2.7));o.rotation.y=.29*Math.sin(t*2.7)});const tech=person(p,1.73,.46,false,1);tech.scale.setScalar(.68)}
  strip(p,0,2.20,5.95,.84,'#a49d8a');let b=bus(p,.15,2.18);b.scale.setScalar(.80);if(s.active||!inner)anim(moving,b,(t,o)=>{o.position.x=1.57*Math.sin(t*.50);o.rotation.y=Math.cos(t*.50)>0?0:Math.PI});sign(p,'РАСКОПКИ',1.52,1.10,-2.28,1.4);
 }
 function collection(p,s,inner,moving){
  const l=stage(s);if(!inner){
   slab(p,0,.15,5.85,4.75);let w=l>=3?5.0:4.40,d=2.85,h=l>=3?2.36:1.68,z=-.57;B(p,l>=3?'#d7ceb9':'#c6bda8',0,.16+h/2,z,w,h,d);
   for(let q of [-1,1])for(let j=0;j<2;j++){let x=q*(.76+j*1.02);glass(p,x,.91,z+d/2+.022,.58,.92,.035,'#777c7a','#92b3c0');if(l>=2)arch(p,x,1.34,z+d/2+.045,.29,'#e6dbc1',.045);if(l>=3)glass(p,x,1.97,z+d/2+.022,.58,.46)}
   B(p,'#635b4b',0,.73,.9,.57,1.10,.08);B(p,'#b28b59',0,.73,.95,.48,.96,.04);if(l>=1){B(p,stone,0,.23,1.20,3.28,.19,.48);B(p,stone,0,.13,1.55,3.65,.12,.36)}
   if(l>=2){for(let x of [-1.47,1.47])column(p,x,1.09,h-.12);B(p,cream,0,h+.20,.98,3.30,.12,.42)}
   B(p,'#536b80',0,h+.31,z,w+.20,.15,d+.20);
   if(l>=3){B(p,'#e3d8bf',0,h+.43,.88,w+.08,.16,.13);for(const q of [-1,1]){const r=B(p,'#60788c',q*.93,h+.67,z,2.05,.13,2.98);r.rotation.z=q*-.28}B(p,'#a28b64',0,h+.94,z,.10,.11,3.0)}
   if(l>=4){for(const x of [-2.20,2.20]){flowerBox(p,x,1.68,.74);lamp(p,x,2.29,1.03)}}
   if(l>=5){C(p,stone,0,.22,2.27,.45,.22);C(p,'#b9a079',0,.46,2.27,.31,.29);openBook(p,0,.64,2.27,.78,.45,moving,true)}
   for(const q of [-1,1]){const side=G(p,q*(w/2+.035),0,z);side.rotation.y=q*Math.PI/2;for(let x of [-.88,0,.88]){glass(side,x,.90,0,.57,.99,.04,'#777c7a','#92b3c0');if(l>=2)arch(side,x,1.40,.035,.28,'#e6dbc1',.040);if(l>=3)glass(side,x,1.99,0,.54,.42)}if(l>=3)B(side,'#b4a68d',0,1.51,.045,d,.115,.10)}
   sign(p,'БИБЛИОТЕКА',0,h+.04,.96,2.36);
  }else{
   plate(p,0,0,6.05,5.22,l>=3?'#b9a68c':'#a88a6a');for(let j=0;j<17;j++)strip(p,-2.93+j*.365,0,.018,5.08,'#907256',.16);B(p,'#d2c3ad',0,1.49,-2.40,6.02,2.65,.13);
   if(l>=2){for(let j=0;j<12;j++)B(p,'#b9a184',-2.8+j*.50,.49,-2.30,.045,.73,.045);B(p,'#9d876b',0,.86,-2.30,5.95,.10,.05)}
   const coords=[[-2.13,-1.50],[-2.13,.14],[2.13,-1.64],[2.13,-.10],[2.13,1.36]],labels=['Палеонтология','Античность','Средневековье','Военная история','Древний Египет'];
   for(let j=0;j<5;j++){let [x,z]=coords[j],sh=bookshelf(p,x,z,j);sh.scale.setScalar(l>=3?1.17:1.02);sh.rotation.y=x<0?.35:-.35;sh.userData.shelf=j;sign(sh,labels[j].toUpperCase(),0,1.94,.26,1);if(l>=1){for(const q of [-1,1])B(sh,'#d2ad71',q*.49,.88,.36,.04,1.55,.04)}if(l>=4){B(sh,'#e1c68d',0,1.80,.31,.87,.045,.10)}}
   if(l>=3){strip(p,0,.21,1.76,3.57,'#6f7a86',.17);strip(p,-.80,.21,.04,3.56,'#e0c68e',.19);strip(p,.80,.21,.04,3.56,'#e0c68e',.19)}
   B(p,'#946d49',0,.45,1.24,1.25,.59,.64);B(p,'#b78d59',0,.80,1.24,1.40,.09,.77);openBook(p,0,.88,1.24,.66,.42,moving,l>=5);
   if(l>=2){for(const x of [-.45,.45]){let z=.58;B(p,wood,x,.43,z,.34,.09,.35);for(let q of [-1,1])B(p,wood,x+q*.13,.26,z,.045,.30,.30);B(p,wood,x,.60,z-.19,.34,.34,.06)}}
   if(l>=4){for(let x of [-.59,.59]){C(p,'#b49b66',x,.97,1.20,.025,.25);cone(p,'#5c775e',x,1.15,1.20,.15,.18)}for(let j=0;j<4;j++)book(p,-.42+j*.27,.21,-1.73,.22,.33,['#a05f4d','#577e82','#c0a463'][j%3])}
   if(l>=5){for(let x of [-1.0,1.0]){let g=G(p,x,1.80,-2.23);E(g,'#f9dca1',0,0,0,.13,.11,.08);B(g,'#a58552',0,.11,0,.27,.055,.13)}}
  }
 }
 function trophy(p,s,inner,moving){
  const l=stage(s);if(!inner){
   slab(p,0,.25,5.94,4.8);const w=l>=3?4.85:4.20,h=l>=3?2.05:1.53,z=-.45;
   B(p,l>=3?'#e2ddcd':'#cbc0a6',0,.19+h/2,z,w,h,2.72);B(p,'#658078',0,h+.28,z,w+.21,.16,2.91);B(p,'#d3bf91',0,h+.39,z,w+.08,.08,2.82);B(p,'#665c4d',0,.75,.94,.65,1.13,.10);
   for(let x of [-1.39,1.39])glass(p,x,1.02,.92,.64,.72,.045,'#9a8b6a','#92b0b4');
   if(l>=1){B(p,stone,0,.28,1.23,3.6,.22,.55);B(p,cream,0,.15,1.60,3.95,.14,.31)}
   if(l>=2){for(let x of [-1.73,-.84,.84,1.73])column(p,x,1.15,h-.12);B(p,cream,0,h+.16,1.07,4.20,.13,.45)}
   if(l>=3){for(let q of [-1,1]){B(p,'#855546',q*2.1,1.48,.94,.38,1.18,.07);B(p,gold,q*2.1,1.01,.99,.39,.065,.025);E(p,gold,q*2.1,1.62,1.01,.11,.12,.024)}}
   if(l>=4){for(let x of [-2.48,2.48]){C(p,'#b4aaa0',x,.33,1.74,.25,.37);C(p,cream,x,.56,1.74,.32,.11);trophyCup(p,x,.63,1.74,.28)}}
   for(const q of [-1,1]){const side=G(p,q*(w/2+.035),0,z);side.rotation.y=q*Math.PI/2;for(let j of [-.70,.70]){glass(side,j,.96,0,.58,.77,.045,'#a79a79','#97b1b5');if(l>=2){B(side,'#d7cdb5',j,.52,.06,.7,.09,.13);B(side,'#ece4d0',j,1.41,.03,.69,.08,.10)}}if(l>=3)for(let j of [-1.21,0,1.21])B(side,'#d3c7ac',j,.18+h/2,.04,.13,h,.12)}
   let cup=trophyCup(p,0,h+.44,z,l>=5?.90:.68);if(l>=5)anim(moving,cup,(t,o)=>o.rotation.y=t*.45);sign(p,'ТРОФЕЙНАЯ',0,h+.04,1.03,1.88);
  }else{
   plate(p,0,0,6.10,5.13,l>=4?'#d1c6b4':'#bca58b');if(l>=4){for(let j=0;j<10;j++)for(let k=0;k<8;k++)B(p,(j+k)%2?'#d7d1bd':'#a8a99e',-2.73+j*.60,.16,-2.25+k*.64,.57,.025,.61)}
   B(p,l>=3?'#e0d9c9':'#c9b99d',0,1.65,-2.21,6.08,3.0,.13);B(p,'#a7977e',0,.29,-2.08,6.0,.25,.12);
   for(const side of [0,1]){const x=side?2.1:-2.1,trim=l>=3?'#c3a36a':'#957748';B(p,'#594e41',x,1.66,-1.84,1.56,2.95,.13);for(let q of [-1,1])B(p,trim,x+q*.80,1.67,-1.48,.12,2.95,.74);
    for(let j=0;j<5;j++){let y=.27+j*.59;B(p,l>=3?'#a18c69':'#8c6e4a',x,y,-1.46,1.60,.085,.74);if(l>=1)B(p,'#d4b77a',x,y+.028,-1.06,1.60,.045,.035);if(l>=3)B(p,'#f0d7a2',x,y+.49,-1.08,1.37,.025,.045);let item=s.trophies?.[side*5+j];if(item){let holder=G(p,x,y+.05,-1.42);holder.scale.setScalar(.50);buildCollectible(holder,item,collectibleApi)}}B(p,trim,x,3.18,-1.45,1.76,.14,.83)}
   if(l>=2)for(let x of [-1.02,1.02]){column(p,x,-2.07,2.65,cream);B(p,'#b49a61',x,2.11,-1.97,.055,.65,.06);E(p,'#f3d9a0',x,2.43,-1.88,.09,.14,.09)}
   C(p,'#988d7e',0,.35,-.10,.76,.27);C(p,l>=4?'#e7e0cc':'#b5a78b',0,.58,-.10,.66,.23);C(p,gold,0,.73,-.10,.71,.065);let cup=trophyCup(p,0,.77,-.10,1.4);if(l>=5){anim(moving,cup,(t,o)=>o.rotation.y=t*.45);for(let x of [-1.0,1.0]){let g=G(p,x,.28,-.20);C(g,'#bba46d',0,0,0,.12,.13);let light=E(g,'#f8e6ab',0,.085,0,.08,.045,.08);anim(moving,light,(t,o)=>o.scale.y=.035+.016*Math.sin(t*2))}}
   if(l>=4){strip(p,0,1.75,1.35,1.30,'#904a49',.19);for(let q of [-1,1])strip(p,q*.63,1.75,.04,1.30,'#d0ad66',.21)}
   sign(p,'ЗАЛ ДОСТИЖЕНИЙ',0,2.82,-2.09,1.96);
  }
 }
 function travel(p,s,inner,moving){
  const l=stage(s);plate(p,0,0,6.30,5.35,'#929d86');
  if(inner){plate(p,0,.14,5.55,3.98,'#a6aca3',.20);strip(p,0,.14,5.40,3.88,l>=1?'#8f9998':'#a7ada4',.26);
   if(l>=1){strip(p,0,.17,4.7,.045,'#dbbb63',.29);for(const q of [-1,1]){strip(p,q*1.35,.17,.045,2.0,'#e1d7b8',.29);strip(p,q*1.35,-.84,.49,.045,'#e1d7b8',.29)}}
   if(l>=2){for(const z of [-1.76,2.02])for(let j=0;j<7;j++){let x=-2.46+j*.82;C(p,'#84948f',x,.29,z,.06,.05);E(p,'#e6d096',x,.35,z,.05,.035,.05)}}
   if(l>=3){B(p,'#7d969c',0,1.0,-2.36,5.95,1.55,.16);for(let j=0;j<7;j++)glass(p,-2.52+j*.84,1.20,-2.25,.73,.60,.035,steel);sign(p,'ТЕРМИНАЛ',0,1.98,-2.22,2.0)}
   let plane=aircraft(p,0,.17,l>=5?1.52:1.36);plane.position.y=.30;if(l>=4){const g=G(p,-2.13,0,1.55);B(g,'#ba9b57',0,.33,0,.65,.33,.43);for(const q of [-1,1]){let w=C(g,iron,q*.23,.17,0,.12,.48);w.rotation.x=Math.PI/2}beam(g,'#c0a65e',[.25,.49,0],[.49,.72,0],.035);if(l>=5)anim(moving,g,(t,o)=>o.position.x=-2.15+.23*(1+Math.sin(t*.75)))}
   if(l>=5){const beacon=E(plane,'#ecd29a',-.76,.81,0,.034,.028,.034);anim(moving,beacon,(t,o)=>o.visible=Math.sin(t*5)>.15)}return;
  }
  const rz=1.36;plate(p,0,rz,6.23,1.86,l>=1?'#5e686b':'#858d82',.16);
  if(l>=1){for(let j=0;j<8;j++)strip(p,-2.77+j*.79,rz,.37,.045,'#f0ead4',.22);for(const q of [-1,1])for(let j=0;j<4;j++)strip(p,q*(2.68+j*.09),rz-.58+j*.38,.065,.28,'#e1e2d3',.22)}
  if(l>=2){for(const q of [-1,1])for(let j=0;j<8;j++){let x=-2.92+j*.83;C(p,'#d1d6ca',x,.22,rz+q*.99,.054,.06);E(p,q===1?'#c4e7e4':'#e7ce82',x,.30,rz+q*.99,.045,.039,.045)}}
  const tw=l>=3?3.43:2.0,tx=l>=3?-1.05:-1.88,z=-1.47;B(p,l>=3?'#b8c2bd':'#c7c5ac',tx,.81,z,tw,1.25,1.40);B(p,'#557b86',tx,1.52,z,tw+.14,.13,1.55);for(let j=0;j<(l>=3?5:3);j++)glass(p,tx-tw*.38+j*tw*.19,.95,-.75,tw*.155,.56,.035,steel);
  B(p,'#547079',tx,.52,-.72,.57,.81,.065);sign(p,l>=3?'ТЕРМИНАЛ':'АЭРОДРОМ',tx,1.46,-.67,1.7);
  const x=2.10;C(p,'#a4b1ad',x,.77,-1.55,.22,1.39);C(p,'#65838a',x,1.55,-1.55,.40,.30);C(p,'#a9b5b2',x,1.75,-1.55,.43,.09);
  if(l>=4){C(p,'#a8b4b0',x,.88,-1.55,.28,1.60);B(p,'#627e88',x,1.92,-1.55,1.03,.39,.83);for(let j=0;j<4;j++)glass(p,x-.36+j*.24,1.94,-1.11,.22,.25,.035,'#4a6771','#a2cbd4');B(p,'#d0d5c9',x,2.17,-1.55,1.12,.12,.95);C(p,'#667d82',x,2.35,-1.55,.038,.30);let beacon=E(p,'#c44c42',x,2.53,-1.55,.06,.06,.06);if(l>=5)anim(moving,beacon,(t,o)=>o.visible=Math.sin(t*5)>-.3)}
  const plane=aircraft(p,0,rz,l>=5?1.02:.82);plane.position.y=.26;if(l>=5){for(let q of [-1,1]){B(plane,'#54899a',-.20,.37,q*.23,.85,.055,.02);const wingtip=E(plane,q===-1?'#c35f4f':'#8abf75',-.36,.36,q*1.15,.048,.036,.048);anim(moving,wingtip,(t,o)=>o.visible=Math.sin(t*4)>-.15)}}anim(moving,plane,(t,o)=>{o.position.x=1.50*Math.sin(t*.46);o.position.y=.26;o.rotation.y=Math.cos(t*.46)>0?0:Math.PI});
 }
 function fisher(p,s,inner,moving){
  const l=stage(s),tier=Math.max(1,Math.min(10,Number(s.level)||1));plate(p,0,-.92,6.04,3.60,'#999d80');B(p,'#4a8795',0,.18,-.97,5.79,.045,3.42);plate(p,0,1.93,6.05,1.76,'#b7a17c');
  for(let j=0;j<22;j++){let x=-2.49+(j%6)*.95,z=-2.35+Math.floor(j/6)*.82;const o=B(p,'#85bac1',x,.211,z,.32,.009,.021);moving.push({o,type:'ripple',x,n:j})}
  for(let q of [-1,1])for(let j=0;j<7;j++)E(p,'#a7a58d',q*2.92,.17,-2.35+j*.48,.14,.11,.17);
  let length=l>=1?2.32:1.42,px=-1.94,pz=.72-length/2;for(let j=0;j<Math.ceil(length/.17);j++)B(p,l>=1?'#aa855d':'#91724e',px,.35,.72-j*.17,.77,.12,.15);
  for(const q of [-1,1])for(let j=0;j<Math.ceil(length/.58);j++)B(p,'#74543a',px+q*.35,.27,.65-j*.58,.08,.49,.08);
  if(l>=2){for(let q of [-1,1])for(let z of [.62,.62-length+.25]){C(p,'#5d5140',px+q*.36,.53,z,.055,.28);C(p,'#b5a07c',px+q*.36,.65,z,.064,.035)}let net=G(p,-2.78,.40,1.65);for(let q of [-1,1])B(net,wood,0,.33,q*.37,.075,.67,.075);for(let j=0;j<7;j++)beam(net,'#827c60',[0,.65,-.36+j*.12],[0,0,-.36+j*.12],.013);for(let j=0;j<6;j++)beam(net,'#b0a281',[0,j*.11,-.36],[0,j*.11,.36],.010)}
  const x=1.91,z=1.92,w=l>=3?1.92:1.62;gable(p,x,z,w,1.19,1.08,l>=3?'#c0b9a0':'#b79a72','#547871');B(p,wood,x-.39,.52,z+.62,.44,.67,.055);glass(p,x+.39,.75,z+.62,.44,.39);sign(p,l>=3?'РЫБНЫЙ ЦЕХ':'РЫБАК',x,1.18,z+.63,1.30);
  if(l>=3){let xx=.31,zz=1.95;for(const q of [-1,1])B(p,wood,xx+q*.44,.39,zz,.09,.58,.47);B(p,'#9eaaa5',xx,.71,zz,1.02,.10,.54);C(p,'#a7c3c0',xx+.24,.79,zz,.19,.08);for(let j=0;j<3;j++){E(p,'#8ca5a3',xx-.30+j*.13,.80,zz,.073,.04,.14)}}
  let boat=G(p,.34,.22,-1.00),hullColor=l>=4?'#4b777e':'#8e6949';E(boat,hullColor,0,.13,0,.55,.20,1.02);E(boat,'#c3bba4',0,.20,0,.48,.075,.91);for(const q of [-1,1])B(boat,l>=4?'#b1ceca':'#8c6845',q*.43,.26,0,.075,.10,1.53);for(const z of [-.47,.36])B(boat,'#9f865f',0,.30,z,.76,.07,.13);
  if(l>=4){B(boat,'#c1c4b8',0,.49,-.40,.65,.41,.66);glass(boat,0,.55,-.055,.54,.22,.035,steel);B(boat,'#5c878e',0,.74,-.40,.77,.08,.77);B(boat,'#3d5053',0,.33,.91,.32,.36,.16)}
  else for(const q of [-1,1]){beam(boat,'#be9c66',[q*.32,.33,.10],[q*.76,.28,.39],.025);B(boat,wood,q*.77,.28,.40,.19,.04,.14)}
  anim(moving,boat,(t,o)=>{o.position.y=.22+.025*Math.sin(t*1.6);o.position.z=-1.00+.06*Math.sin(t*.8);o.rotation.z=.03*Math.sin(t*1.4)});
  if(l>=5){const wx=-1.94,wz=.80-length+.13;B(p,'#687c78',wx,.55,wz,.30,.26,.26);C(p,'#a4a99a',wx,.74,wz,.065,.33);beam(p,steel,[wx,.88,wz],[wx+.61,1.05,wz],.052);const hook=G(p,wx+.61,.63,wz);beam(hook,iron,[0,-.10,0],[0,.18,0],.011);for(let q=0;q<12;q++){let ang=q*Math.PI/6;beam(hook,'#758774',[0,-.09,0],[Math.cos(ang)*.23,-.33,Math.sin(ang)*.23],.012);beam(hook,'#758774',[Math.cos(ang)*.23,-.33,Math.sin(ang)*.23],[Math.cos(ang+.5236)*.23,-.33,Math.sin(ang+.5236)*.23],.013)}E(hook,'#789b9a',0,-.36,0,.17,.06,.14);const rope=beam(p,iron,[wx+.61,.63,wz],[wx+.61,1.05,wz],.013);anim(moving,hook,(t,o)=>{o.position.y=.60+.24*Math.sin(t*.95)});anim(moving,rope,(t,o)=>{o.position.y=(hook.position.y+.18+1.05)/2;o.scale.y=Math.max(.02,1.05-hook.position.y-.18)})}
  const angler=person(p,s.active?-.90:-.73,s.active?1.26:2.30,false,1);angler.scale.setScalar(.65);let rod=G(angler,.22,.76,.04);beam(rod,tier>=3?'#3c5254':wood,[0,0,0],[.27,.76,-.48],.019);if(tier>=2){C(rod,steel,.045,.13,-.08,.061,.05).rotation.z=Math.PI/2;C(rod,'#a9aca1',.07,.13,-.08,.037,.06).rotation.z=Math.PI/2}if(s.active){beam(rod,'#dad9c4',[.27,.76,-.48],[.28,-.39,-.88],.006);moving.push({o:rod,type:'rod',n:0})}
  if(tier>=6){let net=G(p,2.12,.24,.31);for(let j=0;j<7;j++){let a=j*.45;E(net,'#7d8979',Math.cos(a)*.13,.09,Math.sin(a)*.13,.12,.042,.08)}B(net,'#a4a292',0,.10,0,.34,.08,.34)}if(tier>=8){const trap=G(p,2.48,.21,.56);for(let q of [-1,1])for(let f of [-1,1])beam(trap,'#a3a28c',[q*.16,0,f*.23],[q*.16,.28,f*.23],.017);for(let j=0;j<5;j++){let y=.025+j*.06;for(let q of [-1,1]){beam(trap,'#9b9d88',[q*.16,y,-.23],[q*.16,y,.23],.012);beam(trap,'#9b9d88',[-.16,y,q*.23],[.16,y,q*.23],.012)}}}

 }
 function pond(p,s,inner,moving){
  const l=stage(s);plate(p,0,0,6.18,5.32,l>=1?'#aeb7ad':'#8eaa8f');
  for(let j=0;j<2;j++){let x=-1.45+j*2.90,z=-.16;B(p,l>=1?'#7c8e8d':'#838c82',x,.22,z,2.64,.29,3.87);B(p,l>=3?'#70b3c2':'#659caa',x,.37,z,2.41,.03,3.63);for(let q of [-1,1]){B(p,l>=1?'#d0d4c2':'#b2b9a8',x+q*1.265,.42,z,.12,.13,3.87);B(p,l>=1?'#d0d4c2':'#b2b9a8',x,.42,z+q*1.87,2.60,.13,.12)}for(let k=0;k<7;k++){let xx=x+(k%2?-.57:.57),o=B(p,'#aad4d6',xx,.391,-1.65+k*.45,.29,.012,.022);moving.push({o,type:'ripple',n:k+j*.4,x:xx})}}
  if(l>=1){strip(p,0,-.16,.19,3.85,'#d5d1ba',.16);strip(p,0,2.00,5.84,.36,'#cdd0bc',.16)}
  if(l>=2){for(const x of [-1.45,1.45]){const z=-2.50;C(p,'#8aa8a6',x,.44,z,.22,.56);E(p,'#c2d4c9',x,.75,z,.22,.08,.22);C(p,steel,x,.27,z,.238,.05);beam(p,'#759294',[x,.35,z],[x,.35,-2.06],.043);beam(p,'#759294',[x,.35,-2.06],[x,.53,-2.06],.039);C(p,'#b2bca9',x+.37,.37,z,.11,.37);C(p,'#6a8f84',x+.37,.58,z,.13,.045)}}
  if(l>=3){for(const x of [-1.45,1.45]){let z=2.43;B(p,'#688581',x,.30,z,.76,.29,.43);C(p,'#9fb5b0',x-.21,.52,z,.13,.16);C(p,'#aabaad',x+.22,.52,z,.13,.16);beam(p,'#8b9b8f',[x-.21,.52,z],[x+.22,.52,z],.049);beam(p,steel,[x,.34,z],[x,.34,1.73],.042);let gauge=C(p,'#e0d8bc',x,.62,z+.12,.075,.035);gauge.rotation.x=Math.PI/2}}
  if(l>=4){for(const q of [-1,1]){let x=q*2.82;for(const z of [-1.77,-.90])B(p,steel,x,1.02,z,.07,1.7,.07);for(let j=0;j<6;j++)B(p,j%2?'#7baba4':'#a3c4b6',q*(1.85+j*.19),1.86,-1.33,.20,.055,.96)}}
  let list=s.animals||[];for(let j=0;j<Math.min(12,list.length);j++){let x=(j%2?1.45:-1.45)+(j%4<2?-.39:.39),z=-1.44+Math.floor(j/2)*.55;let o=animal(p,x,z,list[j]);o.scale.setScalar(.50);o.position.y=.15;anim(moving,o,(t,g)=>{g.position.x=x+.19*Math.sin(t*.8+j);g.position.z=z+.18*Math.cos(t*.63+j);g.rotation.y=Math.cos(t*.8+j)>0?0:Math.PI})}
  if(l>=5){for(const x of [-1.45,1.45]){C(p,'#638484',x,.405,.42,.19,.045);for(let j=0;j<8;j++){let a=j*2.399,o=E(p,'#c5e7e8',x,.44,.42,.026,.025,.026);anim(moving,o,(t,g)=>{const f=(t*.64+j/8)%1,r=.07+f*.30;g.position.set(x+Math.cos(a)*r,.43+Math.sin(f*Math.PI)*.17,.42+Math.sin(a)*r);g.scale.setScalar(.021+f*.016)})}}}
 }
 function security(p,s,inner,moving){
  const l=stage(s),tier=Math.max(0,Math.min(4,Number(s.level)||0));plate(p,0,0,6.20,5.28,'#a0a58e');plate(p,0,.75,6.20,1.18,'#727e72',.16);for(let j=0;j<8;j++)strip(p,-2.72+j*.78,.75,.35,.05,'#e4dfc6',.21);
  const bx=-1.92,bz=-1.52,w=l>=3?2.12:1.71;B(p,l>=3?'#b1b8aa':'#a4a99a',bx,.79,bz,w,1.26,1.35);B(p,'#56665d',bx,1.49,bz,w+.18,.15,1.52);glass(p,bx+.43,.95,bz+.70,.58,.51,.035,steel);B(p,'#5e685d',bx-.48,.55,bz+.70,.47,.86,.06);sign(p,'ОХРАНА',bx,1.40,bz+.79,1.37);
  if(l>=1||tier>=1){for(const q of [-1,1])fenceLine(p,q*2.96,-2.57,q*2.96,-.13,.91,'#657970');fenceLine(p,-2.96,-2.57,2.96,-2.57,.91,'#657970');for(let q of [-1,1])for(let j=0;j<8;j++)beam(p,'#9aa89a',[q*2.96,.33,-2.50+j*.29],[q*2.96,.90,-2.24+j*.29],.010)}
  if(l>=2){const g=G(p,2.62,.50,.69);B(p,'#d1b56c',2.62,.40,.69,.24,.52,.30);C(p,iron,2.62,.68,.69,.07,.10).rotation.z=Math.PI/2;for(let j=0;j<7;j++)B(g,j%2?'#a8443d':'#e8dec2',-.16-j*.17,.14,0,.17,.085,.085);if(l>=5)anim(moving,g,(t,o)=>o.rotation.z=-.80*(.5+.5*Math.sin(t*.45)))}
  if(l>=3){let x=2.17,z=-1.62;for(const q of [-1,1])for(const f of [-1,1])beam(p,iron,[x+q*.39,.15,z+f*.39],[x+q*.31,2.50,z+f*.31],.046);B(p,'#697c76',x,1.94,z,.83,.11,.83);B(p,'#a0b2aa',x,2.18,z,.76,.43,.76);glass(p,x,2.22,z+.39,.60,.29,.035,steel);B(p,'#56716a',x,2.48,z,.94,.12,.94);for(let j=0;j<11;j++)B(p,steel,x-.45,.22+j*.14,z,.07,.035,.38)}
  if(l>=4){for(let x of [-2.73,2.73]){let z=2.36;C(p,iron,x,.92,z,.048,1.62);beam(p,iron,[x,1.71,z],[x*.91,1.71,z],.032);const cam=G(p,x*.91,1.71,z);B(cam,'#c4ccc1',0,0,.12,.19,.13,.30);B(cam,'#344b51',0,0,.28,.13,.09,.045);B(cam,'#c3cdbf',0,.085,.14,.23,.03,.37);if(l>=5)anim(moving,cam,(t,o)=>o.rotation.y=.65*Math.sin(t*.8))}}
  if(tier>=3){let t=G(p,.34,0,-1.23);B(t,'#718467',0,.38,0,1.18,.34,.70);for(let q of [-1,1]){B(t,'#414d44',0,.22,q*.44,1.27,.28,.21);for(let j=0;j<5;j++){let wheel=C(t,'#84937b',-.43+j*.21,.22,q*.55,.11,.07);wheel.rotation.x=Math.PI/2}}B(t,'#607657',0,.69,0,.57,.28,.56);B(t,'#51644f',.43,.74,0,.65,.075,.075)}
  if(tier>=4){const hel=G(p,-1.24,.15,2.0);C(p,'#748479',-1.24,.14,2.0,.70,.04);E(hel,'#789077',0,.34,0,.36,.19,.23);E(hel,'#45636a',.27,.39,0,.15,.13,.17);beam(hel,'#6e8271',[-.27,.34,0],[-.68,.40,0],.055);B(hel,'#70816f',-.68,.51,0,.13,.28,.08);const r=G(hel,0,.56,0);B(r,iron,0,0,0,1.04,.035,.058);B(r,iron,0,0,0,.058,.035,1.04);moving.push({o:r,type:'rotor',n:0})}
  const guard=person(p,-.7,.73,false,3);guard.scale.setScalar(.64);moving.push({o:guard,type:'patrol',n:0,x:-.10,z:.74});
 }
 function computer(p,s,inner,moving){
  const l=stage(s),tier=Math.max(0,Math.min(4,Number(s.level)||0)),blue=['#6c8c7d','#6d9294','#74abb8','#8cc8ce','#b5e3d4'][tier];
  if(!inner){slab(p,0,.18,5.95,4.95);const w=l>=3?4.74:4.28,z=-.57,h=l>=3?2.18:1.72;B(p,'#b5c3c1',0,.15+h/2,z,w,h,2.75);B(p,'#576f79',0,h+.24,z,w+.18,.17,2.94);B(p,'#9bb2b4',0,h+.35,z,w+.09,.07,2.85);
   for(let j=0;j<6;j++)for(let y of l>=3?[.72,1.43,1.90]:[.70,1.39])glass(p,-w*.414+j*w*.166,y,.823,w*.133,l>=3&&y===1.90?.31:.46,.04,'#597b85',blue);
   B(p,'#405e69',0,.55,.88,.70,.83,.07);glass(p,0,.67,.93,.55,.57);if(l>=1){B(p,'#9cafb1',0,.23,1.28,2.17,.17,.66);B(p,'#72939c',0,1.08,1.17,2.00,.10,.72);for(const q of [-1,1])B(p,steel,q*.94,.60,1.40,.055,.85,.055)}
   if(l>=2){for(let j=0;j<3;j++){let x=-1.37+j*.50;B(p,'#849a9b',x,h+.51,-1.32,.40,.28,.60);for(let k=0;k<6;k++)B(p,'#4d666b',x,h+.51,-1.58+k*.095,.34,.21,.025)}beam(p,'#849ea4',[-1.62,h+.45,-.96],[-.20,h+.45,-.96],.054)}
   if(l>=4){for(let j=0;j<4;j++){let x=-1.36+j*.82,g=G(p,x,h+.56,.12);let b=B(g,'#3e5b72',0,0,0,.73,.06,.78);b.rotation.x=-.25;for(let q=0;q<4;q++)B(g,'#8dabb0',-.27+q*.18,.04,0,.013,.012,.70).rotation.x=-.25;B(g,'#9da9a7',0,-.14,0,.58,.22,.43)}}
   if(l>=5){for(let j=0;j<6;j++){let x=-w*.414+j*w*.166;const led=B(p,'#b6e4d7',x,1.65,.879,.43,.026,.02);anim(moving,led,(t,o)=>o.visible=Math.sin(t*1.8-j*.65)>-.45)}}
   for(const q of [-1,1]){let side=G(p,q*(w/2+.04),0,z);side.rotation.y=q*Math.PI/2;for(let x of [-.80,0,.80]){glass(side,x,.81,0,.62,.48,.035,'#597b85',blue);if(l>=3)glass(side,x,1.75,0,.62,.63,.035,'#597b85',blue)}if(l>=2){B(side,'#72878b',0,1.30,.07,2.47,.16,.17);for(let x of [-1.15,1.15])B(side,'#7c9092',x,1.14,.075,.075,.44,.12)}}
   sign(p,'КОМПЬЮТЕРНЫЙ ЦЕНТР',0,h+.10,.92,3.10);
  }else{plate(p,0,0,6.10,5.15,'#a2b3b2');for(let j=0;j<14;j++)strip(p,-2.80+j*.43,0,.014,5.08,'#75898a',.16);B(p,'#c1cdca',0,1.45,-2.39,6.00,2.60,.14);
   const rackCount=Math.max(l>=4?4:l>=2?3:l>=1?2:1,Math.min(4,Math.max(1,tier))), rackH=l>=3?1.98:1.55;
   for(let j=0;j<rackCount;j++){const x=-2.37+j*1.57,z=-1.68;B(p,'#536970',x,.16+rackH/2,z,.81,rackH,.61);B(p,'#34464b',x,.16+rackH/2,z+.32,.70,rackH-.11,.037);for(let k=0;k<Math.floor(rackH/.16)-1;k++){let y=.28+k*.16;B(p,'#6e8185',x,y,z+.355,.59,.11,.038);for(let q=0;q<4;q++){let led=E(p,q%2?'#97cfa8':'#d5bd79',x-.20+q*.13,y,z+.38,.021,.018,.015);if(l>=5)anim(moving,led,(t,o)=>o.visible=Math.sin(t*2.8+j+k*.59+q*.81)>-.4)}}}
   const x=0,z=.23;B(p,'#687c7d',x,.47,z,2.7,.16,.91);for(let q of [-1,1])B(p,steel,x+q*1.24,.29,z,.08,.44,.75);let monitorCount=l>=3?3:l>=1?2:1;
   for(let j=0;j<monitorCount;j++){let xx=(j-(monitorCount-1)/2)*.84;B(p,'#46585f',xx,.98,z-.12,.78,.52,tier>=2?.10:.35);B(p,blue,xx,.98,z+(tier>=2?-.05:.10),.69,.40,.032);for(let k=0;k<4;k++)B(p,'#d0dfc7',xx-.15,.86+k*.07,z+(tier>=2?-.027:.125),.24+(k%2)*.10,.021,.009);B(p,'#53676c',xx,.68,z-.12,.30,.23,.12)}
   B(p,'#9ba9a5',0,.59,z+.23,.73,.05,.24);for(let j=0;j<9;j++)for(let k=0;k<3;k++)B(p,'#e0e0cb',-.31+j*.077,.622,z+.15+k*.073,.06,.016,.06);
   B(p,'#527477',0,.43,1.33,.57,.12,.53);B(p,'#5b757b',0,.71,1.57,.57,.50,.075);C(p,iron,0,.26,1.33,.065,.30);
   if(l>=4){B(p,'#9eb7b8',0,2.26,-1.98,5.12,.12,.28);for(let j=0;j<rackCount;j++)beam(p,'#72979c',[-2.37+j*1.57,2.25,-1.98],[-2.37+j*1.57,2.05,-1.68],.045)}
   sign(p,'ВЫЧИСЛИТЕЛЬНЫЙ ЦЕНТР',0,2.57,-2.26,2.80);
  }
 }
 function animalFarm(p,s,inner,moving){
  const l=stage(s),list=s.animals||[],bees=s.group==='Пчёлы'||(!s.group&&list.length&&list.every(v=>v.group==='Пчёлы')),barn=s.barn||s.buildings?.length;
  for(const q of [-1,1])fenceLine(p,q*3.0,-2.61,q*3.0,2.62,.63,l>=3?'#a29b79':wood);fenceLine(p,-3,-2.61,3,-2.61,.63,wood);fenceLine(p,-3,2.62,-.52,2.62,.63,wood);fenceLine(p,.52,2.62,3,2.62,.63,wood);
  if(bees){for(let j=0;j<6;j++){const x=(j%3-1)*1.60,z=-1.68+Math.floor(j/3)*1.23;B(p,'#8d7450',x,.17,z,.61,.18,.52);for(let k=0;k<(l>=2?4:3);k++){B(p,['#dab56e','#b7c8a9','#c7ad7d'][j%3],x,.32+k*.16,z,.57,.15,.48);B(p,'#8a6c45',x,.26+k*.16,z+.25,.24,.033,.024)}B(p,'#b2b3a5',x,l>=2?.92:.76,z,.68,.12,.57)}if(l>=1)for(let x of [-2.28,2.28])flowerBox(p,x,2.10,.75);if(l>=3){B(p,'#9c835c',0,.46,1.37,1.34,.67,.61);B(p,'#d2b57d',0,.83,1.37,1.45,.08,.72);for(let j=0;j<3;j++)C(p,'#cca74b',-.40+j*.4,.94,1.37,.12,.15)}if(l>=4){for(const x of [-.74,.74])B(p,wood,x,1.30,1.38,.065,.88,.065);B(p,'#688575',0,1.79,1.38,1.62,.08,.85)}if(l>=5){const g=G(p,0,.94,1.37);C(g,'#a5aca4',0,.19,0,.23,.37);C(g,'#c1c9b6',0,.39,0,.25,.06);let rotor=G(g,0,.42,0);B(rotor,iron,0,0,0,.31,.045,.05);anim(moving,rotor,(t,o)=>o.rotation.y=t*1.8)}}
  else{let w=barn||l>=3?2.30:1.70,z=-1.78;gable(p,-1.63,z,w,1.28,l>=3?1.37:1.06,l>=3?'#cfba95':'#ad865f',l>=4?'#55786c':'#9a6a48');B(p,'#73573e',-1.63,.65,z+.656,.76,1.01,.07);if(l>=3)for(let q of [-1,1])glass(p,-1.63+q*.74,.99,z+.68,.42,.34);
   if(l>=1){B(p,'#a99469',2.13,.25,-2.03,1.12,.26,.64);for(let j=0;j<5;j++)B(p,'#c3a867',2.13-.44+j*.22,.48,-2.03,.21,.19,.59)}
   if(l>=2){B(p,'#775a3c',1.47,.23,-.97,2.13,.25,.48);B(p,'#819451',1.47,.38,-.97,1.96,.09,.35);for(let j=0;j<7;j++)B(p,'#ad936b',.57+j*.30,.40,-.97,.035,.14,.40)}
   if(l>=4){for(let q of [-1,1])for(let z1 of [-2.42,-.73])B(p,'#7f7964',1.55+q*1.04,1.0,z1,.075,1.80,.075);B(p,'#627b6b',1.55,1.97,-1.58,2.23,.10,1.82)}
   if(l>=5){C(p,'#b6b9a9',2.43,1.16,-2.01,.26,1.04);cone(p,'#9ba29a',2.43,1.77,-2.01,.30,.22);beam(p,'#87928c',[2.43,.67,-2.01],[2.43,.49,-.97],.06);for(let j=0;j<6;j++){let o=E(p,'#d4b068',2.30,.65,-.97,.027,.035,.025);anim(moving,o,(t,g)=>g.position.y=.65-((t*.42+j*.05)%.29))}}
  }
  for(let j=0;j<Math.min(12,list.length);j++){const x=(j%4-1.5)*1.25,z=.02+Math.floor(j/4)*.84,g=animal(p,x,z,list[j]);g.scale.setScalar(bees?.43:.71);if(bees){g.position.y=.46;moving.push({o:g,type:'flutter',n:j,x,z})}else moving.push({o:g,type:'graze',n:j,x,z})}
  if(!list.length){const keeper=person(p,0,1.62,false,1);keeper.scale.setScalar(.62)}
 }
 // Keep the existing enterprise-specific machinery. Upgrade the building envelope
 // and actual service areas, not the production appliances in the foreground.
 function factory(p,s,inner,moving,baseFactory){
  const l=stage(s);baseFactory(p,s,inner,moving);
  if(!l)return;
  if(!inner){for(let j=0;j<8;j++)strip(p,-2.7+j*.76,2.34,.69,.27,'#c4b092',.20);
   if(l>=2){for(let x of [-2.66,2.66]){beam(p,steel,[x,.18,1.1],[x,.18,2.3],.039);for(let z of [1.12,2.22])B(p,'#b4a16d',x,.45,z,.08,.52,.08)}}
   if(l>=3){B(p,'#799590',0,1.87,-1.55,4.98,.10,.21);for(let j=0;j<8;j++)B(p,'#bccebf',-2.24+j*.64,1.95,-1.55,.49,.07,.19)}
   if(l>=4){for(let q of [-1,1])B(p,'#697a72',q*1.2,.83,2.10,.07,1.32,.07);B(p,'#879b93',0,1.52,2.10,2.52,.11,.59)}
   if(l>=5){let g=G(p,0,.28,2.10);B(g,'#6a7a73',0,.16,0,2.10,.15,.36);for(let j=0;j<11;j++){let r=C(g,'#b5b8a3',-.90+j*.18,.27,0,.06,.32);r.rotation.x=Math.PI/2;}for(let j=0;j<3;j++){let box=G(g,-.9+j*.63,.33,0);B(box,'#b18b5f',0,.12,0,.30,.24,.27);anim(moving,box,(t,o)=>o.position.x=-.9+(t*.18+j*.63)%1.8)}}}
  else {B(p,'#929f93',0,.18,2.15,5.68,.04,.30);if(l>=2)for(let j=0;j<8;j++)strip(p,-2.51+j*.72,2.15,.29,.24,'#dfc784',.21);if(l>=3){B(p,'#677f7a',0,2.78,-2.27,5.72,.12,.21);for(let j=0;j<6;j++)B(p,'#d3cfb5',-2.36+j*.94,2.69,-2.14,.66,.08,.10)}if(l>=4){for(let x of [-2.70,2.70])beam(p,steel,[x,2.78,-2.27],[x,1.55,-2.27],.055)}if(l>=5){for(let j=0;j<7;j++){let o=E(p,'#c3e6bc',-2.33+j*.77,2.70,-2.10,.043,.043,.035);anim(moving,o,(t,g)=>g.visible=Math.sin(t*2-j*.57)>-.3)}}}
 }
 return {garden,market,exchange,mine,dig,collection,trophy,travel,fisher,pond,security,computer,animal:animalFarm,factory};
}
