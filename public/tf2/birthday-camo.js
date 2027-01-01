// Shared, deterministic 2K paint artwork: satin midnight violet, gold ribbons,
// turquoise reflections, tiny metallic flecks and celebratory starbursts.
export function paintBirthdayCamo(canvas,size=1024){
 canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');c.scale(size/1024,size/1024);
 const g=c.createLinearGradient(0,0,1024,1024);
 g.addColorStop(0,'#1c1738');g.addColorStop(.28,'#37245f');g.addColorStop(.52,'#172e4b');g.addColorStop(.78,'#3a1c51');g.addColorStop(1,'#1c1738');
 c.fillStyle=g;c.fillRect(0,0,1024,1024);
 let seed=190127;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<19000;i++){const x=rnd()*1024,y=rnd()*1024,a=.035+rnd()*.12;c.fillStyle=i%3?'rgba(255,215,145,'+a+')':'rgba(126,220,255,'+a+')';c.fillRect(x,y,1+rnd()*2,1+rnd()*2);}
 function ribbon(y,offset,width){
  c.beginPath();c.moveTo(-100,y+offset);c.bezierCurveTo(180,y-100,335,y+155,535,y+10);c.bezierCurveTo(735,y-135,850,y+45,1120,y+offset);
  c.lineWidth=width+7;c.strokeStyle='#120f2c';c.stroke();
  const gold=c.createLinearGradient(0,y-90,0,y+135);gold.addColorStop(0,'#a25a24');gold.addColorStop(.3,'#fbdc87');gold.addColorStop(.48,'#fff5ce');gold.addColorStop(.55,'#c6843e');gold.addColorStop(.82,'#e6b866');gold.addColorStop(1,'#805020');
  c.lineWidth=width;c.strokeStyle=gold;c.stroke();c.lineWidth=2;c.strokeStyle='#fff0bb';c.stroke();
 }
 for(const y of [-20,350,720,1100]){ribbon(y,90,35);ribbon(y+52,90,5);}
 function star(x,y,r,rot,alpha){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=alpha;const glow=c.createRadialGradient(0,0,0,0,0,r*2);glow.addColorStop(0,'#ffecb9aa');glow.addColorStop(1,'#e7b66c00');c.fillStyle=glow;c.fillRect(-2*r,-2*r,4*r,4*r);c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,len=j%2?r*.19:r;c.lineTo(Math.cos(a)*len,Math.sin(a)*len);}c.closePath();c.fillStyle='#ffedbd';c.fill();c.restore();}
 for(let i=0;i<95;i++)star(rnd()*1024,rnd()*1024,3+rnd()*11,rnd()*Math.PI,.4+rnd()*.6);
 for(const [x,y,r] of [[150,170,41],[510,220,28],[820,120,34],[340,510,34],[705,575,46],[180,850,33],[860,880,41]])star(x,y,r,Math.PI/8,1);
 return canvas;
}
export function birthdayPaintTexture(THREE,renderer){
 const canvas=paintBirthdayCamo(document.createElement('canvas'),2048);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return tex;
}
// Triplanar projection uses world position at the fitted tank, rather than
// the unknown glTF UV islands. This keeps the ribbon scale consistent across
// hull and turret while original normals, shadows, geometry and grime survive.
export function applyBirthdayPaint(THREE,model,texture){
 const visited=new Set();
 model.traverse(o=>{
  if(!o.isMesh||/(track|tread|wheel|rubber|sprocket|glass|гусен|колес)/i.test(o.name))return;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   if(!mat||!mat.isMeshStandardMaterial||visited.has(mat)||/(track|tread|wheel|rubber|glass)/i.test(mat.name))continue;
   visited.add(mat);
   const before=mat.onBeforeCompile;const cache=mat.customProgramCacheKey?.bind(mat);
   mat.onBeforeCompile=function(shader,renderer){
    before?.call(this,shader,renderer);
    shader.uniforms.tfBirthdayMap={value:texture};
    shader.vertexShader='varying vec3 tfBirthdayPos; varying vec3 tfBirthdayNorm;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tfBirthdayPos=(modelMatrix*vec4(transformed,1.0)).xyz; tfBirthdayNorm=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader='uniform sampler2D tfBirthdayMap; varying vec3 tfBirthdayPos; varying vec3 tfBirthdayNorm;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 weights=pow(abs(normalize(tfBirthdayNorm)),vec3(5.0));weights/=max(.0001,weights.x+weights.y+weights.z);
      vec3 p=tfBirthdayPos*.67;
      vec3 paint=texture2D(tfBirthdayMap,p.zy).rgb*weights.x+texture2D(tfBirthdayMap,p.xz).rgb*weights.y+texture2D(tfBirthdayMap,p.xy).rgb*weights.z;
      float shade=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      float coverage=smoothstep(.22,.62,tfBirthdayPos.y)*smoothstep(.012,.065,shade);
      diffuseColor.rgb=mix(diffuseColor.rgb,paint*(.62+.58*sqrt(max(shade,0.))),coverage*.94);
    `);
   };
   mat.customProgramCacheKey=()=>String(cache?.()||'')+'|tf-birthday-v1';
   mat.needsUpdate=true;
  }
 });
}
