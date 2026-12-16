import{move,dist}from'../core/world.js';
// КА: WANDER, SCAVENGE, AGGRO, FLEE. DRIVE зарезервирован.
export default{id:'botAI',init(){},update({world,bus},dt){const p=world.player;
for(const n of world.npcs){const d=dist(n,p);n.t-=dt;
if(n.t<=0){n.state=Math.random()<.25?'SCAVENGE':'WANDER';n.t=2+Math.random()*4;n.a=Math.random()*6.28}
let speed=1.2;
if(n.state==='SCAVENGE'){const l=world.loot.find(l=>!l.cd&&dist(l,n)<15);if(l){n.a=Math.atan2(l.x-n.x,l.z-n.z);if(dist(l,n)<1)l.cd=30}}
if(n.trait==='drunk')n.a+=(Math.random()-.5)*8*dt;
if(n.trait==='shy'&&d<4&&input_running(world)){n.state='FLEE';n.t=2}
if(n.state==='AGGRO'){n.a=Math.atan2(p.x-n.x,p.z-n.z);speed=3.5;
if(d<1.6){speed=0;if(!p.carId){p.hp-=9*dt}}}
if(n.state==='FLEE'){n.a=Math.atan2(n.x-p.x,n.z-p.z);speed=4}
if(d<2.5&&(n.state==='WANDER'))speed=0;
if(move(world,n,Math.sin(n.a)*speed*dt,Math.cos(n.a)*speed*dt))n.a+=1.5}}};
const input_running=w=>w.player.running;
