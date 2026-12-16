import{dist}from'../core/world.js';
export const recipes={medkit:{cloth:1,herb:1},tool:{scrap:2},food:{herb:2}};
export default{id:'survivalCraft',init({world,bus}){const p=world.player;
bus.on('input:action',({action})=>{if(action!=='interact'||p.carId||world.npcs.some(n=>!n.carId&&dist(n,p)<3))return;
const l=world.loot.find(l=>!l.cd&&dist(l,p)<2.5);if(l){p.inv[l.item]++;l.cd=30;bus.emit('toast','Найдено: '+l.item)}});
bus.on('craft',id=>{const r=recipes[id];if(Object.entries(r).some(([k,v])=>p.inv[k]<v))return bus.emit('toast','Не хватает материалов');
for(const k in r)p.inv[k]-=r[k];p.inv[id]++;p.skills.craft++});
bus.on('consume',id=>{if(!p.inv[id])return;p.inv[id]--;if(id==='food')p.food=Math.min(100,p.food+35);else p.hp=Math.min(100,p.hp+50)})},
update({world,input,bus},dt){const p=world.player;for(const l of world.loot)l.cd=Math.max(0,l.cd-dt);
p.running=input.run&&!p.carId&&!!(input.f||input.s)&&p.stamina>1;
p.stamina=Math.max(0,Math.min(100,p.stamina+(p.running?-20:p.food>20?12:4)*dt));
p.food=Math.max(0,p.food-.25*dt);if(!p.food)p.hp-=dt;
if(p.hp<=0){Object.assign(p,{hp:100,food:60,x:6,z:6,carId:null,money:Math.floor(p.money*.8)});for(const n of world.npcs)n.state='WANDER';bus.emit('toast','Ты очнулся во дворе')}}}
