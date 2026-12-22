/* Textured, lit 3D terrain. The orthographic projection matches TF2's logical map
 * coordinates exactly so lots, roads, hit testing and the building sprites agree. */
export async function createTerrainRenderer(){
 const T=await import('/tf2/three.module.js');
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setClearColor(0,0);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1000);
 const cached=document.createElement('canvas'),cachedCtx=cached.getContext('2d');
 const sun=new T.DirectionalLight(0xffe6ba,2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00015;sun.shadow.normalBias=.035;sun.shadow.radius=3;
 const ambient=new T.HemisphereLight(0xd9edff,0x596644,2.25);scene.add(sun,sun.target,ambient);
 const common=new Set(),built=new Set(),track=(v,set=common)=>(set.add(v),v);
 let seed=762889,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),root=null,key='',frame='',disposed=false,pw=0,ph=0;
 const r=(a,b)=>a+(b-a)*random();
 function texture(kind){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const im=g.createImageData(512,512);
  const base=kind==='grass'?[102,130,66]:kind==='snow'?[200,220,224]:kind==='path'?[165,143,108]:[115,83,56];
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){let i=(y*512+x)*4;let wave=9*Math.sin(x*.036+Math.sin(y*.025)*2)+7*Math.cos(y*.065+x*.021)+r(-17,17);
   for(let j=0;j<3;j++)im.data[i+j]=Math.max(0,Math.min(255,base[j]+wave*(j===1?1.15:1)));im.data[i+3]=255}
  g.putImageData(im,0,0);
  for(let i=0;i<8500;i++){const x=r(0,512),y=r(0,512);if(kind==='grass'){g.strokeStyle=i%4===0?'#344d2c66':i%3===0?'#a6b765aa':'#6d903b88';g.lineWidth=r(.5,1.8);g.beginPath();g.moveTo(x,y);g.lineTo(x+r(-2,3),y-r(1,6));g.stroke()}
   else {let a=r(1,5),b=r(.6,a);g.fillStyle=kind==='path'?(i%4===0?'#64594a66':i%3===0?'#d7c6a388':'#a5927166'):kind==='snow'?'#f8ffff60':'#583b2870';g.beginPath();g.ellipse(x,y,a,b,r(0,Math.PI),0,2*Math.PI);g.fill()}}
  const t=track(new T.CanvasTexture(c));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t
 }
 const grassTex=texture('grass'),snowTex=texture('snow'),gravel=texture('path'),soilTex=texture('soil');
 const material=(color,map=null,roughness=.95)=>track(new T.MeshStandardMaterial({color,map,roughness,bumpMap:map,bumpScale:map ? .045 : 0}));
 const groundMat=material(0xffffff,grassTex),snowMat=material(0xffffff,snowTex),pathMat=material(0xffffff,gravel),earthMat=material(0xb78d63,soilTex),rimMat=material(0x697044),stoneMat=material(0xada99a),stoneDark=material(0x8a8778),trunkMat=material(0x6a4830),leafMat=material(0x48763a),leafLight=material(0x73954e),pineMat=material(0x355d37),pineLight=material(0x557c45),snowLeaf=material(0xdfeaec),bladeMat=material(0x769c49),flowerMat=material(0xfde5a4),purpleMat=material(0xaba1cd),rockMat=material(0x84867b),lampMat=material(0x574e40),lightMat=track(new T.MeshStandardMaterial({color:0xffe0a1,emissive:0xfbbd60,emissiveIntensity:0,roughness:.5}));
 const cube=track(new T.BoxGeometry(1,1,1)),sphere=track(new T.IcosahedronGeometry(1,2)),rock=track(new T.IcosahedronGeometry(1,0)),cyl=track(new T.CylinderGeometry(1,1,1,8)),cone=track(new T.ConeGeometry(1,1,9));
 function add(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,shadow=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,0);o.castShadow=shadow;o.receiveShadow=true;root.add(o);return o}
 function flat(w,d,x,z,m,y=0,repeat=4){const g=track(new T.PlaneGeometry(w,d),built),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/repeat,uv.getY(i)*d/repeat);
  const o=add(g,m,x,y,z,1,1,1,0,-Math.PI/2,false);return o}
 function clear(){if(root)scene.remove(root);for(const g of built)g.dispose();built.clear();root=null}
 const dummy=new T.Object3D();
 function instances(g,m,arr,shadow=false){if(!arr.length)return;const mesh=new T.InstancedMesh(g,m,arr.length);for(let i=0;i<arr.length;i++){let [x,y,z,sx,sy,sz,ry=0,rx=0,rz=0]=arr[i];dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)}mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;root.add(mesh);mesh.computeBoundingSphere();return mesh}
 function rebuild(w,h,cols,rows,winter,district){
  clear();seed=762889;root=new T.Group();scene.add(root);
  // A cutaway slice with a grass-covered bevel and exposed textured soil.
  add(cube,earthMat,0,-.58,0,w+1.35,.96,h+1.35,0,0,false);
  add(cube,rimMat,0,-.13,0,w+1.65,.18,h+1.65,0,0,false);
  flat(w+1.65,h+1.65,0,0,winter?snowMat:groundMat,.001,4.7);
  const cx=x=>x-w/2,cz=z=>z-h/2,roadX=[],roadZ=[];
  if(district==='zarechye'){const disk=track(new T.CylinderGeometry(1,1,1,64),built),bank=material(0xb7af89),waterMat=track(new T.MeshStandardMaterial({color:0x52919b,roughness:.36,metalness:.12}),built);built.add(bank);common.delete(bank);add(disk,bank,cx(30.1),.027,cz(19.1),4.60,.075,3.83,0,0,false);add(disk,waterMat,cx(30.1),.079,cz(19.1),4.35,.035,3.55,0,0,false);for(let i=0;i<26;i++){let a=i*6.283/26,x=30.1+Math.cos(a)*4.42,z=19.1+Math.sin(a)*3.63;add(rock,rockMat,cx(x),.11,cz(z),.17,.10,.19,r(0,6.28));if(i%3===0)for(let n=0;n<3;n++)add(cone,bladeMat,cx(x+n*.06),.20,cz(z),.05,.38,.05,r(0,6.28),r(-.15,.15))}}
  for(let i=0;i<cols;i++)roadX.push(5+i*11+8.1);
  for(let i=0;i<rows;i++)roadZ.push(5+i*11+8.1);
  for(const z of roadZ)flat(w-2,1.2,cx(w/2),cz(z+.6),pathMat,.024,2.8);
  for(const x of roadX)flat(1.2,h-2,cx(x+.6),cz(h/2),pathMat,.027,2.8);
  // Smaller lanes reach the individual plots, with stepping stones and kerbs.
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   let x=5+col*11,z=5+row*11;flat(.75,2.1,cx(x+3.1),cz(z+7.05),pathMat,.028,2.4);
  }
  const kerbs=[],stones=[],pebbles=[],grass=[],flowers=[],purple=[],shrubs=[],shrubs2=[],trunks=[],crowns=[],crowns2=[],pines=[],pines2=[],snowcaps=[];
  const onRoad=(x,z,pad=0)=>roadX.some(v=>x>=v-pad&&x<=v+1.2+pad&&z>=1-pad&&z<=h-1+pad)||roadZ.some(v=>z>=v-pad&&z<=v+1.2+pad&&x>=1-pad&&x<=w-1+pad);
  const nearLot=(x,z,pad=0)=>{for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){let xx=5+col*11,zz=5+row*11;if(x>=xx-.55-pad&&x<=xx+8+pad&&z>=zz-.55-pad&&z<=zz+7.4+pad)return true}return false};
  const lane=(x,z)=>{for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)if(Math.abs(x-(8.1+col*11))<.55&&Math.abs(z-(12.05+row*11))<1.3)return true;return false};
  for(let x of roadX)for(let z=1.17;z<h-1;z+=.40)for(let side of [-.045,1.24])if(!roadZ.some(y=>z>y-.25&&z<y+1.45))kerbs.push([cx(x+side),.045,cz(z),.14,r(.08,.14),.36,r(-.06,.06)]);
  for(let z of roadZ)for(let x=1.17;x<w-1;x+=.40)for(let side of [-.045,1.24])if(!roadX.some(y=>x>y-.25&&x<y+1.45))kerbs.push([cx(x),.045,cz(z+side),.36,r(.08,.14),.14,r(-.05,.05)]);
  for(let i=0;i<Math.min(2600,Math.round(w*h*1.1));i++){let x=r(.9,w-.9),z=r(.9,h-.9);if(onRoad(x,z)){
   let s=r(.035,.105);pebbles.push([cx(x),.035,cz(z),s,r(.015,.045),s*r(.6,1.3),r(0,6.28)]);}
   else if(!nearLot(x,z,.1)&&!lane(x,z)){let s=r(.055,.13);if(!winter)grass.push([cx(x),s*.9,cz(z),s*.65,s*2.0,s*.65,r(0,6.28),r(-.2,.2)]);if(random()<.18&&!winter){let arr=random()<.7?flowers:purple;arr.push([cx(x),.15,cz(z),.055,.052,.055,r(0,6.28)]);}}
  }
  function tree(x,z,index){let px=cx(x),pz=cz(z),hh=r(.85,1.55),rr=r(.45,.75);
   trunks.push([px,hh*.31,pz,.085,hh*.63,.085,r(0,6.28)]);
   if(index%3===0){for(let j=0;j<3;j++){let size=rr*(1-j*.19),y=hh*(.55+j*.33);(j===2?pines2:pines).push([px,y,pz,size,hh*.76,size,r(0,6.28)]);if(winter)snowcaps.push([px,y+.08,pz,size*.70,hh*.45,size*.7,r(0,6.28)])}}
   else {for(let j=0;j<5;j++){let a=j*2.4,off=j===0?0:rr*.45,s=rr*r(.58,.93);(j%2?crowns:crowns2).push([px+Math.cos(a)*off,hh*.70+(j===0?.37:r(0,.28)),pz+Math.sin(a)*off,s,s*r(.8,1.3),s,r(0,6.28)]);if(winter)snowcaps.push([px+Math.cos(a)*off,hh*.84+(j===0?.37:r(.1,.19)),pz+Math.sin(a)*off,s*.78,s*.36,s*.78])}}
  }
  let ti=0;for(let x=2;x<w-1.6;x+=3.1){for(let z of [1.65,h-1.0])if(!onRoad(x,z,.45)&&!nearLot(x,z,.2))tree(x+r(-.32,.32),z+r(-.25,.25),ti++)}
  for(let z=4;z<h-3;z+=3.6){for(let x of [1.6,w-.9])if(!onRoad(x,z,.4)&&!nearLot(x,z,.2))tree(x+r(-.2,.2),z+r(-.25,.25),ti++)}
  for(let i=0;i<Math.min(180,rows*15+35);i++){let x=r(.6,w-.6),z=r(.6,h-.6);if(onRoad(x,z,.28)||nearLot(x,z,.25)||lane(x,z))continue;
   if(random()<.55){let ss=r(.14,.37);shrubs.push([cx(x),ss*.52,cz(z),ss,ss*.65,ss,r(0,6.28)]);shrubs2.push([cx(x)+ss*.33,ss*.45,cz(z)-ss*.24,ss*.7,ss*.56,ss*.7,r(0,6.28)])}
   else{let ss=r(.08,.28);stones.push([cx(x),ss*.32,cz(z),ss,ss*.55,ss*.7,r(0,6.28)])}}
  // Road lanterns at the intersections; keep all building footprints clear.
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let x=roadX[j]-.40,z=roadZ[i]-.40;if(x>w-1||z>h-1)continue;let px=cx(x),pz=cz(z);add(cyl,stoneDark,px,.08,pz,.19,.16,.19);add(cyl,lampMat,px,.64,pz,.045,1.24,.045);add(cube,lightMat,px,1.25,pz,.18,.23,.18);add(cone,lampMat,px,1.43,pz,.18,.18,.18)}
  instances(cube,stoneMat,kerbs,true);instances(rock,rockMat,stones,true);instances(rock,stoneDark,pebbles);instances(cone,bladeMat,grass);instances(sphere,flowerMat,flowers);instances(sphere,purpleMat,purple);
  instances(sphere,winter?snowLeaf:leafMat,shrubs,true);instances(sphere,winter?snowLeaf:leafLight,shrubs2,true);instances(cyl,trunkMat,trunks,true);instances(sphere,leafMat,crowns,true);instances(sphere,leafLight,crowns2,true);instances(cone,pineMat,pines,true);instances(cone,pineLight,pines2,true);instances(sphere,snowLeaf,snowcaps,true);
  const span=Math.max(w,h)*.82+3;sun.position.set(-w*.42,Math.max(w,h)*.85,h*.43);sun.target.position.set(0,0,0);sun.shadow.camera.left=-span;sun.shadow.camera.right=span;sun.shadow.camera.top=span;sun.shadow.camera.bottom=-span;sun.shadow.camera.near=.1;sun.shadow.camera.far=Math.max(w,h)*3;sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
 }
 function render(p){
  if(disposed||p.width<1||p.height<1)return null;
  let next=[p.worldX,p.worldY,p.cols,p.rows,+p.winter,p.district].join(':');if(next!==key){rebuild(p.worldX,p.worldY,p.cols,p.rows,p.winter,p.district);key=next;frame=''}
  let limit=p.interactive?1600:matchMedia('(pointer: coarse)').matches?2200:3000;
  let ratio=Math.min(p.pixelRatio||1,2,limit/Math.max(p.width,p.height));const rw=Math.max(1,Math.round(p.width*ratio)),rh=Math.max(1,Math.round(p.height*ratio));
  let night=Math.max(0,Math.min(1,Number(p.night)||0));sun.intensity=2.1-1.42*night;sun.color.set('#ffe6ba').lerp(new T.Color('#9ab7fa'),night);ambient.intensity=2.25-.52*night;ambient.color.set('#d9edff').lerp(new T.Color('#8ba8ed'),night*.6);lightMat.emissiveIntensity=night*3.1;lightMat.color.set('#c8c0ab').lerp(new T.Color('#ffe0a1'),night);let stamp=[key,rw,rh,p.width,p.height,p.scale,p.x,p.y,p.yaw,p.pitch,night].join(':');if(stamp===frame)return cached;
  if(rw!==pw||rh!==ph){renderer.setSize(rw,rh,false);cached.width=rw;cached.height=rh;pw=rw;ph=rh}
  const angle=p.yaw+Math.PI/4,e=p.pitch??Math.asin(16/31),dist=Math.max(p.worldX,p.worldY)*2+32,k=p.scale*31*Math.SQRT2;
  camera.position.set(dist*Math.cos(e)*Math.sin(angle),dist*Math.sin(e),dist*Math.cos(e)*Math.cos(angle));camera.lookAt(0,0,0);
  const offX=p.width*.5+p.x,offY=p.height*.49+p.y;
  camera.left=-offX/k;camera.right=(p.width-offX)/k;camera.top=offY/k;camera.bottom=-(p.height-offY)/k;camera.updateProjectionMatrix();
  renderer.render(scene,camera);cachedCtx.clearRect(0,0,rw,rh);cachedCtx.drawImage(renderer.domElement,0,0);frame=stamp;return cached
 }
 return {render,dispose(){if(disposed)return;disposed=true;clear();sun.shadow.map?.dispose();for(const a of common)a.dispose?.();renderer.dispose()}}
}
