/* Shared geometric fitting: measurements are taken from the rendered surfaces. */
import * as T from './three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
// A radial lookup of the actual deformed skull. Build section segments once,
// then query continuous interpolated radii instead of guessing an ellipsoid.
export function skullContour(p,idx){
 const N=72,L=44,y0=.065,y1=Math.max(...Array.from(p).filter((_,i)=>i%3===1)),cz=-.028,dy=(y1-y0)/L,rows=Array.from({length:L+1},()=>[]);
 for(let t=0;t<idx.length;t+=3){let ids=[idx[t]*3,idx[t+1]*3,idx[t+2]*3],ys=ids.map(i=>p[i+1]),lo=Math.max(0,Math.ceil((Math.min(...ys)-y0)/dy)),hi=Math.min(L,Math.floor((Math.max(...ys)-y0)/dy));for(let j=lo;j<=hi;j++){let y=y0+j*dy,points=[];for(let k=0;k<3;k++){let a=ids[k],b=ids[(k+1)%3],ya=p[a+1],yb=p[b+1];if((ya<=y&&yb>y)||(yb<=y&&ya>y)){let u=(y-ya)/(yb-ya);points.push([p[a]+(p[b]-p[a])*u,p[a+2]+(p[b+2]-p[a+2])*u-cz])}}if(points.length===2)rows[j].push(points)}}
 let radii=rows.map((row,j)=>Array.from({length:N},(_,i)=>{let a=i*TAU/N,dx=Math.sin(a),dz=Math.cos(a),r=0;for(let [[x,z],[xx,zz]] of row){let sx=xx-x,sz=zz-z,den=dx*sz-dz*sx;if(Math.abs(den)<1e-10)continue;let v=(x*sz-z*sx)/den,u=(x*dz-z*dx)/den;if(v>=0&&u>=-1e-6&&u<=1.000001)r=Math.max(r,v)}return r|| (j===L?0.001:.001)}));
 function point(y,a,offset=0){let f=clamp((y-y0)/dy,0,L),j=Math.min(L-1,Math.floor(f)),t=f-j,h=((a%TAU+TAU)%TAU)*N/TAU,k=Math.floor(h)%N,u=h-Math.floor(h),next=(k+1)%N,ra=radii[j][k]*(1-u)+radii[j][next]*u,rb=radii[j+1][k]*(1-u)+radii[j+1][next]*u,r=ra+(rb-ra)*t+offset;return [Math.sin(a)*r,y,cz+Math.cos(a)*r]}
 return {point,peak:y1,centerZ:cz};
}
// Raycast only the supplied support meshes, with coordinates relative to the
// model. Scale sliders affect both item and support, not their fit.
const fittingCache=new WeakMap(),STEP=.035;
function fittingTriangles(group,mesh){
 let cache=fittingCache.get(group);if(!cache){cache=new WeakMap();fittingCache.set(group,cache)}if(cache.has(mesh))return cache.get(mesh);
 const geo=mesh.geometry,raw=geo.attributes.position,idx=geo.index?.array||Uint32Array.from({length:raw.count},(_,i)=>i),p=new Float32Array(raw.array.length),m=new T.Matrix4().copy(group.matrixWorld).invert().multiply(mesh.matrixWorld),v=new T.Vector3();
 for(let i=0;i<raw.count;i++){v.fromBufferAttribute(raw,i).applyMatrix4(m);p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z}
 // Most fitting rays are horizontal sections or vertical measurements.
 // Spatial buckets reduce the CPU work without approximating the surface.
 const bx=new Map(),by=new Map();function put(map,lo,hi,i){for(let j=Math.floor(lo/STEP);j<=Math.floor(hi/STEP);j++){let list=map.get(j);if(!list)map.set(j,list=[]);list.push(i)}}
 for(let i=0;i<idx.length;i+=3){let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;put(bx,Math.min(p[a],p[b],p[c]),Math.max(p[a],p[b],p[c]),i);put(by,Math.min(p[a+1],p[b+1],p[c+1]),Math.max(p[a+1],p[b+1],p[c+1]),i)}
 const data={p,idx,bx,by};cache.set(mesh,data);return data
}
export function surfaceFitter(group,meshes){
 group.updateWorldMatrix(true,true);const sources=meshes.filter(o=>o?.geometry?.attributes?.position).map(o=>fittingTriangles(group,o));
 function cast(start,dir,margin=0){let [ox,oy,oz]=start,[dx,dy,dz]=dir,l=Math.hypot(dx,dy,dz);if(!l)return null;dx/=l;dy/=l;dz/=l;let best=Infinity;
  for(let {p,idx,bx,by} of sources){let list=Math.abs(dy)<1e-10?by.get(Math.floor(oy/STEP)):Math.abs(dx)<1e-10?bx.get(Math.floor(ox/STEP)):null;if(!list){if(Math.abs(dy)<1e-10||Math.abs(dx)<1e-10)continue;list=Array.from({length:idx.length/3},(_,i)=>i*3)}for(let i of list){let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,e1x=p[b]-p[a],e1y=p[b+1]-p[a+1],e1z=p[b+2]-p[a+2],e2x=p[c]-p[a],e2y=p[c+1]-p[a+1],e2z=p[c+2]-p[a+2],hx=dy*e2z-dz*e2y,hy=dz*e2x-dx*e2z,hz=dx*e2y-dy*e2x,det=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(det)<1e-10)continue;let f=1/det,sx=ox-p[a],sy=oy-p[a+1],sz=oz-p[a+2],u=f*(sx*hx+sy*hy+sz*hz);if(u<-.00001||u>1.00001)continue;let qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(dx*qx+dy*qy+dz*qz);if(v<-.00001||u+v>1.00001)continue;let t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>=0&&t<best)best=t}}
  if(!Number.isFinite(best))return null;best-=margin;return[ox+dx*best,oy+dy*best,oz+dz*best]
 }
 return {cast,front(x,y,margin=.003){return cast([x,y,.9],[0,0,-1],margin)},back(x,y,margin=.003){return cast([x,y,-.9],[0,0,1],margin)},top(x,z,margin=.003){return cast([x,2,z],[0,-1,0],margin)},radial(y,a,margin=.003,cx=0,cz=0){let s=Math.sin(a),c=Math.cos(a);return cast([cx+s*.9,y,cz+c*.9],[-s,0,-c],margin)}};
}
export function roundedBox(w,h,d,r=.012){const geo=new T.BoxGeometry(w,h,d,12,12,8),p=geo.attributes.position,n=geo.attributes.normal;let a=[w/2-r,h/2-r,d/2-r];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=[clamp(x,-a[0],a[0]),clamp(y,-a[1],a[1]),clamp(z,-a[2],a[2])],v=new T.Vector3(x-q[0],y-q[1],z-q[2]).normalize();p.setXYZ(i,q[0]+r*v.x,q[1]+r*v.y,q[2]+r*v.z);n.setXYZ(i,v.x,v.y,v.z)}return geo}
