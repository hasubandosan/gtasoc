import{move,dist,blocked}from'../core/world.js';
// КА: WANDER, SCAVENGE, AGGRO, FLEE, DRIVE.
const route=[[-2.5,34],[2.5,34],[2.5,-30],[-2.5,-30]];
export default{id:'botAI',init(){this.next=8},update({world,bus},dt){const p=world.player;this.next-=dt;
for(const n of world.npcs){const d=dist(n,p);n.t-=dt;
if(n.cop)continue;
if(n.carId){drive(world,n,dt);continue}
if(d>100)continue;
if(n.t<=0){n.state=Math.random()<.25?'SCAVENGE':'WANDER';n.t=2+Math.random()*4;n.a=Math.random()*6.28;
if(this.next<=0&&!world.npcs.some(o=>o.carId)){const c=world.cars.find(c=>!c.driverId&&c.id!==p.carId&&Math.abs(c.x)<5&&dist(c,n)<20);
if(c){n.state='DRIVE';n.t=8;n.goal=c.id}}}
let speed=1.2,aim=null;
if(n.state==='DRIVE'){const c=world.cars.find(c=>c.id===n.goal);
if(!c||c.id===p.carId){n.t=0;n.state='WANDER'}else{aim=c;speed=3;
if(dist(c,n)<2.6){n.carId=c.id;c.driverId=n.id;n.t=30;n.wp=c.z>0?0:2;this.next=45;continue}}}
if(n.state==='SCAVENGE'){const l=world.loot.find(l=>!l.cd&&dist(l,n)<15);if(l){aim=l;if(dist(l,n)<1)l.cd=30}}
if(n.trait==='shy'&&d<4&&p.running){n.state='FLEE';n.t=2}
if(n.state==='AGGRO'){aim=p;speed=3.5;if(d<1.6){speed=0;if(!p.carId)p.hp-=9*dt}}
if(n.state==='FLEE'){aim={x:2*n.x-p.x,z:2*n.z-p.z};speed=4}
n.detour=Math.max(0,(n.detour||0)-dt);
if(aim&&!n.detour)n.a=Math.atan2(aim.x-n.x,aim.z-n.z);
if(n.trait==='drunk')n.a+=(Math.random()-.5)*8*dt;
if(d<2.5&&n.state==='WANDER')speed=0;
if(speed&&move(world,n,Math.sin(n.a)*speed*dt,Math.cos(n.a)*speed*dt)){
// обход: первое направление, где впереди свободно
const turn=[.8,-.8,1.6,-1.6,2.4].find(o=>!blocked(world,n.x+Math.sin(n.a+o)*1.5,n.z+Math.cos(n.a+o)*1.5,.5));
n.a+=turn??3.14;n.detour=.7}}}};
function drive(world,n,dt){const c=world.cars.find(c=>c.id===n.carId),p=world.player;n.x=c.x;n.z=c.z;
if(n.t<=0||n.state!=='DRIVE'){const side={x:c.x+Math.cos(c.a)*2.3,z:c.z-Math.sin(c.a)*2.3};
if(!blocked(world,side.x,side.z,.5))Object.assign(n,side);c.speed=0;delete c.driverId;delete n.carId;n.state='WANDER';n.t=5;return}
let[x,z]=route[n.wp];if(Math.hypot(x-c.x,z-c.z)<3){n.wp=(n.wp+1)%4;[x,z]=route[n.wp]}
const d=Math.atan2(x-c.x,z-c.z)-c.a;c.a+=Math.max(-2.5*dt,Math.min(2.5*dt,Math.atan2(Math.sin(d),Math.cos(d))));
const ahead=[p,...world.npcs,...world.cars].some(o=>o!==c&&o!==n&&!o.carId&&dist(o,c)<6&&(o.x-c.x)*Math.sin(c.a)+(o.z-c.z)*Math.cos(c.a)>dist(o,c)*.8);
c.speed=ahead?0:6}
