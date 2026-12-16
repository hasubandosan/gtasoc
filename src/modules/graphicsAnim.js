const SKIN=0xe8b894,DARK=0x1d2023,JEANS=0x2d3440;
export default{id:'graphicsAnim',init({world,scene,THREE,bus}){const M=this.meshes=new Map;
const anim=(id,key,time)=>{const u=M.get(id)?.userData;if(u)u[key]=time};
bus.on('input:action',({action})=>{const p=world.player,u=M.get(p.id)?.userData;if(action==='attack'&&!p.carId&&u&&!u.punch)u.punch=.3});
bus.on('npc:hit',({npcId})=>anim(npcId,'flinch',.35));
const mesh=(g,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c,flatShading:true}));m.position.set(x,y,z);g.add(m);return m};
const box=(g,w,h,d,c,x=0,y=0,z=0)=>mesh(g,new THREE.BoxGeometry(w,h,d),c,x,y,z);
const add=id=>{const g=new THREE.Group;scene.add(g);M.set(id,g);return g};
// конечность: точка вращения сверху
const limb=(g,x,y,w,h,c,end)=>{const j=new THREE.Group;j.position.set(x,y,0);g.add(j);box(j,w,h,w,c,0,-h/2);box(j,w+.02,.16,w+.06,end,0,-h,.02);return j};
const human=(id,shirt,hair)=>{const g=add(id),u=g.userData;g.rotation.order='YXZ';
mesh(g,new THREE.CylinderGeometry(.42,.3,.85,6),shirt,0,1.22,0).scale.z=.65;
mesh(g,new THREE.IcosahedronGeometry(.29,0),SKIN,0,1.93,0);box(g,.45,.16,.45,hair,0,2.14,-.03);
for(const x of[-.1,.1])box(g,.07,.07,.04,DARK,x,1.96,.27);
u.legs=[-.17,.17].map(x=>limb(g,x,.82,.24,.72,JEANS,DARK));
u.arms=[-.47,.47].map(x=>limb(g,x,1.6,.18,.68,shirt,SKIN));u.phase=0};
const col={rich:0x7b3f8c,middle:0x4e8a5c,poor:0x8a7a62,cop:0x1b2f6b},hair=[0x222222,0x9a9a9a,0x8a4b25,0xd9b45a];
this.person=e=>human(e.id,e.id==='p1'?0x2f6fb0:col[e.wealth],hair[[...e.id].reduce((t,c)=>t+c.charCodeAt(0),0)%4]);
this.car=c=>{const g=add(c.id);
box(g,2,.55,3.9,c.color,0,.75);box(g,1.75,.6,1.9,0x9fc3d4,0,1.32,-.35);box(g,1.8,.1,1.7,c.color,0,1.67,-.4);
for(const z of[-2,2])box(g,2.05,.22,.15,DARK,0,.6,z);
for(const x of[-.65,.65]){box(g,.4,.18,.05,0xfff2b0,x,.83,1.96);box(g,.4,.18,.05,0xd8362c,x,.83,-1.96)}
g.userData.wheels=[];for(const x of[-1,1])for(const z of[-1.3,1.3]){const w=new THREE.Group;w.position.set(x,.45,z);g.add(w);g.userData.wheels.push(w);
for(const[r,h,k]of[[.45,.3,DARK],[.2,.33,0xbfc3c6]])mesh(w,new THREE.CylinderGeometry(r,r,h,8),k,0,0,0).rotation.z=Math.PI/2}};world.cars.forEach(this.car);
for(const l of world.loot){const g=add(l.id);box(g,.9,.7,.9,0xc08a3e,0,.35);box(g,.95,.12,.2,0x6b4a2f,0,.72)}},
update({world},dt){const M=this.meshes,p=world.player,car=world.cars.find(c=>c.id===p.carId);
const all=[p,...world.npcs,...world.cars,...world.loot],live=new Set;
for(const e of all){if(e.trait&&Math.hypot(e.x-p.x,e.z-p.z)>110)continue;live.add(e.id);if(!M.has(e.id))(e.color!==undefined?this.car:this.person)(e);
const g=M.get(e.id),u=g.userData;
const moved=Math.hypot(e.x-g.position.x,e.z-g.position.z);g.position.set(e.x,0,e.z);g.rotation.y=e.a||0;
if(u.legs){const walk=moved>.005&&moved<1;if(walk)u.phase+=moved*3;const s=walk?Math.sin(u.phase)*.7:0;
u.legs[0].rotation.x=u.arms[1].rotation.x=s;u.legs[1].rotation.x=u.arms[0].rotation.x=-s;
g.rotation.z=e.trait==='drunk'?Math.sin(performance.now()/300)*.12:0;
// агрессивный NPC бьёт, пока стоит вплотную
if(e.state==='AGGRO'&&!p.carId&&Math.hypot(e.x-p.x,e.z-p.z)<1.6&&(u.cool=(u.cool||0)-dt)<=0){u.punch=.3;u.cool=.8}
u.punch=Math.max(0,(u.punch||0)-dt);u.flinch=Math.max(0,(u.flinch||0)-dt);
const hit=u.punch?Math.sin((1-u.punch/.3)*Math.PI):0;
if(hit){u.arms[0].rotation.x=-1.8*hit;g.rotation.y+=.35*hit}
g.rotation.x=u.flinch?-.35*Math.sin(u.flinch/.35*Math.PI):0}
u.wheels?.forEach(w=>w.rotation.x+=e.speed*dt/.45)}
for(const[id,g]of M)if(!live.has(id)){g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});g.removeFromParent();M.delete(id)}
M.get('p1').visible=!car;for(const n of world.npcs)if(M.has(n.id))M.get(n.id).visible=!n.carId;
for(const l of world.loot)if(M.has(l.id))M.get(l.id).visible=!l.cd}}
