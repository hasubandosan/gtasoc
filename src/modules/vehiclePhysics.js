import{move,dist}from'../core/world.js';
export default{id:'vehiclePhysics',init({world,bus}){
bus.on('input:action',({action})=>{if(action!=='use')return;const p=world.player;
if(p.carId){const c=world.cars.find(c=>c.id===p.carId);
const side=[1,-1].map(s=>({x:c.x+Math.cos(c.a)*2.3*s,z:c.z-Math.sin(c.a)*2.3*s}));
const out=side.find(q=>!world.colliders.some(o=>Math.abs(q.x-o.x)<o.w/2+.5&&Math.abs(q.z-o.z)<o.d/2+.5));
if(!out)return bus.emit('toast','Дверь заблокирована, отъедь');Object.assign(p,out);p.carId=null;c.speed=0}
else{const c=world.cars.find(c=>!c.driverId&&dist(c,p)<3.5);if(c)p.carId=c.id;else bus.emit('toast','Подойди к машине')}})},
update({world,input,bus},dt){const p=world.player;for(const c of world.cars){const mine=c.id===p.carId&&!c.taxi;
if(mine){c.speed+=input.f*(input.f*c.speed<0?30:14)*dt;c.a-=input.s*dt*1.9*Math.max(-1,Math.min(1,c.speed/8))}
c.speed=Math.max(-7,Math.min(22,c.speed*(1-.7*dt)));
if(move(world,c,Math.sin(c.a)*c.speed*dt,Math.cos(c.a)*c.speed*dt,1.4))c.speed*=-.25;
if(mine){p.x=c.x;p.z=c.z;p.a=c.a;
for(const n of world.npcs)if(!n.carId&&Math.abs(c.speed)>5&&dist(c,n)<2){bus.emit('npc:hit',{npcId:n.id,damage:20});c.speed*=.3;move(world,n,Math.sin(c.a)*2,Math.cos(c.a)*2)}}}}}
