const SKIN=0xe8b894,DARK=0x1d2023,JEANS=0x2d3440;
// доля пути до камеры, свободная от высоких зданий
export function clearance(world,x,z,cx,cz){for(let t=.05;t<=1;t+=.025){const px=x+(cx-x)*t,pz=z+(cz-z)*t;
if(world.colliders.some(c=>c.h>=3&&c.w>=2&&Math.abs(px-c.x)<c.w/2+.6&&Math.abs(pz-c.z)<c.d/2+.6))return Math.max(.08,t-.05)}return 1}
export default{id:'graphicsAnim',init({world,scene,THREE}){const M=this.meshes=new Map;
const mesh=(g,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c,flatShading:true}));m.position.set(x,y,z);g.add(m);return m};
const box=(g,w,h,d,c,x=0,y=0,z=0)=>mesh(g,new THREE.BoxGeometry(w,h,d),c,x,y,z);
const add=id=>{const g=new THREE.Group;scene.add(g);M.set(id,g);return g};
// конечность: точка вращения сверху
const limb=(g,x,y,w,h,c,end)=>{const j=new THREE.Group;j.position.set(x,y,0);g.add(j);box(j,w,h,w,c,0,-h/2);box(j,w+.02,.16,w+.06,end,0,-h,.02);return j};
const human=(id,shirt,hair)=>{const g=add(id),u=g.userData;
mesh(g,new THREE.CylinderGeometry(.42,.3,.85,6),shirt,0,1.22,0).scale.z=.65;
mesh(g,new THREE.IcosahedronGeometry(.29,0),SKIN,0,1.93,0);box(g,.45,.16,.45,hair,0,2.14,-.03);
for(const x of[-.1,.1])box(g,.07,.07,.04,DARK,x,1.96,.27);
u.legs=[-.17,.17].map(x=>limb(g,x,.82,.24,.72,JEANS,DARK));
u.arms=[-.47,.47].map(x=>limb(g,x,1.6,.18,.68,shirt,SKIN));u.phase=0};
human('p1',0x2f6fb0,0x3b2a1a);const col={rich:0x7b3f8c,middle:0x4e8a5c,poor:0x8a7a62};
world.npcs.forEach((n,i)=>human(n.id,col[n.wealth],[0x222222,0x9a9a9a,0x8a4b25,0xd9b45a][i%4]));
for(const c of world.cars){const g=add(c.id);
box(g,2,.55,3.9,c.color,0,.75);box(g,1.75,.6,1.9,0x9fc3d4,0,1.32,-.35);box(g,1.8,.1,1.7,c.color,0,1.67,-.4);
for(const z of[-2,2])box(g,2.05,.22,.15,DARK,0,.6,z);
for(const x of[-.65,.65]){box(g,.4,.18,.05,0xfff2b0,x,.83,1.96);box(g,.4,.18,.05,0xd8362c,x,.83,-1.96)}
g.userData.wheels=[];for(const x of[-1,1])for(const z of[-1.3,1.3]){const w=new THREE.Group;w.position.set(x,.45,z);g.add(w);g.userData.wheels.push(w);
for(const[r,h,k]of[[.45,.3,DARK],[.2,.33,0xbfc3c6]])mesh(w,new THREE.CylinderGeometry(r,r,h,8),k,0,0,0).rotation.z=Math.PI/2}}
for(const l of world.loot){const g=add(l.id);box(g,.9,.7,.9,0xc08a3e,0,.35);box(g,.95,.12,.2,0x6b4a2f,0,.72)}},
update({world,input,camera},dt){const M=this.meshes,p=world.player,car=world.cars.find(c=>c.id===p.carId);
for(const e of[p,...world.npcs,...world.cars,...world.loot]){const g=M.get(e.id),u=g.userData;
const moved=Math.hypot(e.x-g.position.x,e.z-g.position.z);g.position.set(e.x,0,e.z);g.rotation.y=e.a||0;
if(u.legs){const walk=moved>.005&&moved<1;if(walk)u.phase+=moved*3;const s=walk?Math.sin(u.phase)*.7:0;
u.legs[0].rotation.x=u.arms[1].rotation.x=s;u.legs[1].rotation.x=u.arms[0].rotation.x=-s;
g.rotation.z=e.trait==='drunk'?Math.sin(performance.now()/300)*.12:0}
u.wheels?.forEach(w=>w.rotation.x+=e.speed*dt/.45)}
M.get('p1').visible=!car;for(const l of world.loot)M.get(l.id).visible=!l.cd;
if(Date.now()-input.lookAt>1500&&(car?Math.abs(car.speed)>1:input.f>.3)){const d=p.a-input.camYaw;input.camYaw+=Math.atan2(Math.sin(d),Math.cos(d))*dt*(car?3:1)}
const r=car?11:7,h=car?6:4.5,y=input.camYaw,cx=p.x-Math.sin(y)*r,cz=p.z-Math.cos(y)*r,t=clearance(world,p.x,p.z,cx,cz);
const goal={x:p.x+(cx-p.x)*t,y:h+(1-t)*3,z:p.z+(cz-p.z)*t};
// к стене камера прыгает сразу, обратно отъезжает плавно
camera.position.lerp(goal,t<1?1:1-Math.exp(-8*dt));camera.lookAt(p.x,1.5,p.z)}}
