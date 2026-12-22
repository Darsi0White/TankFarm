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
export function surfaceFitter(group,meshes){
 const ray=new T.Raycaster(),v=new T.Vector3(),w=new T.Vector3();group.updateWorldMatrix(true,true);
 function cast(start,dir,margin=0){v.set(...start);group.localToWorld(v);w.set(...start).add(new T.Vector3(...dir));group.localToWorld(w);w.sub(v).normalize();ray.set(v,w);let hit=ray.intersectObjects(meshes,false)[0];if(!hit)return null;let p=group.worldToLocal(hit.point.clone());p.addScaledVector(new T.Vector3(...dir).normalize(),-margin);return p.toArray()}
 return {cast,front(x,y,margin=.003){return cast([x,y,.9],[0,0,-1],margin)},back(x,y,margin=.003){return cast([x,y,-.9],[0,0,1],margin)},top(x,z,margin=.003){return cast([x,2,z],[0,-1,0],margin)},radial(y,a,margin=.003,cx=0,cz=0){let s=Math.sin(a),c=Math.cos(a);return cast([cx+s*.9,y,cz+c*.9],[-s,0,-c],margin)}};
}
export function roundedBox(w,h,d,r=.012){const geo=new T.BoxGeometry(w,h,d,12,12,8),p=geo.attributes.position,n=geo.attributes.normal;let a=[w/2-r,h/2-r,d/2-r];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=[clamp(x,-a[0],a[0]),clamp(y,-a[1],a[1]),clamp(z,-a[2],a[2])],v=new T.Vector3(x-q[0],y-q[1],z-q[2]).normalize();p.setXYZ(i,q[0]+r*v.x,q[1]+r*v.y,q[2]+r*v.z);n.setXYZ(i,v.x,v.y,v.z)}return geo}
