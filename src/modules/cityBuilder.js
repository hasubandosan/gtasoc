// Центр собран вручную, остальное — чанки 50×50 по сиду. Далёкие выгружаются.
const SIZE=50,ROADS=[-100,0,100];
export const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
export default{id:'cityBuilder',init(ctx){const{world,scene,THREE}=ctx;this.loaded=new Map;
let parent=scene,tag=null;const geo=scene&&new THREE.BoxGeometry(1,1,1),mats=ctx.materials=new Map;
const box=this.box=(x,z,w,h,d,color,y=h/2,solid=false)=>{if(solid)world.colliders.push({x,z,w,d,h,tag});if(!scene)return;
let m=mats.get(color);if(!m)mats.set(color,m=new THREE.MeshLambertMaterial({color}));
const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o)};
const tree=(x,z)=>{box(x,z,.6,2,.6,0x6b4a2f,1,true);box(x,z,2.6,2.6,2.6,0x3d7a45,3.2)};
world.doors=[];
// дверь на стене; (x,z) — центр стены
const door=(x,z,side=-1,unique)=>{box(x,z+.05*side,1.4,2.2,.15,0x3a2416,1.1);box(x,z+.6*side,1.4,.05,.9,0xe0b33a,.1);
world.doors.push({id:'d'+Math.round(x)+'_'+Math.round(z),x,z:z+.7*side,tag,unique})};
this.build=(cx,cz,key)=>{const g=scene&&new THREE.Group;if(scene)scene.add(g);parent=g;tag=key;
const r=rng((cx*73856093)^(cz*19349663)^777),pick=a=>a[r()*a.length|0];
for(const ox of[12.5,37.5])for(const oz of[12.5,37.5]){const x=cx*SIZE+ox,z=cz*SIZE+oz,t=r();
if(z<-30)continue;
if(t<.35){const w=10+r()*4,h=9+pick([0,3,6,9]);box(x,z,w,h,8,pick([0xc9c6bb,0xb9a58c,0xa9b4ba]),h/2,true);
for(let y=2;y<h;y+=3)for(const s of[-4.05,4.05])box(x,z+s,w-2,1.1,.1,0x56707f,y);door(x,z-4.1)}
else if(t<.65){box(x,z,7,4,6,pick([0xd8a66a,0xc7d0b0,0xe4d9c4]),2,true);box(x,z,8,1.5,7,pick([0x9c3d32,0x4a5a68]),4.7);box(x,z-6,9,1.2,.3,0x8a6b45,.6,true);door(x,z-3)}
else if(t<.85){box(x,z,13,.1,13,0x5f9a4a,.06);for(let i=0;i<4;i++)tree(x-5+r()*10,z-5+r()*10)}
else{box(x,z,4,3,3,0x2f6f8f,1.5,true);box(x,z-2,5,.3,2,0xe0b33a,3)}}
parent=scene;tag=null;return g};
// земля, дороги, река
box(0,75,400,1,250,0x6f8f52,-.5);
for(const v of ROADS){box(v,75,10,.1,250,0x454b50,0);for(let i=-44;i<198;i+=8)box(v,i,.3,.05,2,0xffffff,.08)}
for(const v of[0,100]){box(0,v,400,.1,10,0x454b50,.01);for(let i=-196;i<200;i+=8)box(i,v,2,.05,.3,0xffffff,.09)}
box(0,-45,400,.2,10,0x3f86b0,.1);box(0,-39,400,.8,.6,0xaaa79c,.4,true);
// рекламные щиты: лицом на юг, картинка из слотов banner1/banner2
ctx.billboards=new Map;
for(const[slot,x]of[['banner1',9],['banner2',-9]]){for(const d of[-2.5,2.5])box(x+d,18,.3,3,.3,0x333333,1.5,true);
box(x,18.15,6.4,3.4,.2,0x2b2f33,4.5);if(!scene)continue;
const m=new THREE.MeshBasicMaterial({color:0xdddddd}),face=new THREE.Mesh(new THREE.PlaneGeometry(6,3),m);
face.position.set(x,4.5,18);face.rotation.y=Math.PI;scene.add(face);ctx.billboards.set(slot,m)}
// уникальное здание: банк
box(-16,-20,10,5,7,0x1f5c46,2.5,true);box(-16,-20,11,.6,8,0xf1eee4,5.3);door(-16,-16.5,1,'bank');
door(-24,19.2);
// центр: панелька, частный сектор, рынок
box(-24,24,20,18,9,0xc9c6bb,9,true);
for(let y=2;y<18;y+=3)for(let x=-31;x<-15;x+=4)box(x,19.2,2,1,.8,0x7d93a0,y);
for(const x of[16,28,40]){box(x,24,7,4,6,0xd8a66a,2,true);box(x,24,8,1.5,7,0x9c3d32,4.7);box(x,16.5,8,1.2,.3,0x8a6b45,.6,true);door(x,21)}
for(let i=0;i<4;i++){const x=12+i*7;box(x,-13,4,1.2,2,0x8a6b45,.6,true);box(x,-13,5,.3,3,i%2?0xf1eee4:0xb83a32,3);box(x-1.8,-13,.2,3,.2,0x555555)}
for(let i=-40;i<=40;i+=16){box(i,7,.25,5,.25,0x333333,2.5,true);box(i,7,.8,.4,.8,0xffe38a,5.2);tree(i+9,-7)}
if(scene)scene.fog=new THREE.Fog(0x8fb8d0,55,110)},
update({world,scene}){const p=world.player,px=Math.floor(p.x/SIZE),pz=Math.floor(p.z/SIZE),need=new Set;
for(let cx=px-2;cx<=px+2;cx++)for(let cz=pz-2;cz<=pz+2;cz++){
if(cx<-4||cx>3||cz<-1||cz>3||((cx===-1||cx===0)&&(cz===-1||cz===0)))continue;
const key=cx+','+cz;need.add(key);if(!this.loaded.has(key))this.loaded.set(key,this.build(cx,cz,key))}
for(const[key,g]of this.loaded)if(!need.has(key)){if(g)scene.remove(g);this.loaded.delete(key);world.colliders=world.colliders.filter(c=>c.tag!==key);world.doors=world.doors.filter(d=>d.tag!==key)}}}
