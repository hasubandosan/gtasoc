// WorldState: только JSON. Угол a: вперёд = (sin a, cos a).
const npc=(id,name,x,z,trait,wealth)=>({id,name,x,z,a:0,trait,wealth,rel:0,hp:100,state:'WANDER',t:0});
export const createWorld=()=>({v:1,colliders:[],
player:{id:'p1',x:6,z:6,a:0,hp:100,food:100,stamina:100,money:100,carId:null,inv:{cloth:0,herb:0,scrap:0,food:1,medkit:0,tool:0},skills:{talk:0,drive:0,craft:0}},
npcs:[npc('n1','Виктор',12,10,'hot_tempered','middle'),npc('n2','Семёныч',-12,12,'drunk','poor'),npc('n3','Анна',-14,-12,'kind','middle'),npc('n4','Лиза',14,-14,'shy','poor'),npc('n5','Аркадий',26,9,'kind','rich'),npc('n6','Марат',-28,-9,'hot_tempered','rich')],
cars:[{id:'c1',x:3,z:14,a:0,speed:0,color:0xb83a32},{id:'c2',x:-18,z:-3,a:1.57,speed:0,color:0xe0b33a}],
loot:[[18,18,'scrap'],[-20,20,'herb'],[-22,-20,'cloth'],[20,-22,'food'],[32,14,'herb'],[-10,30,'cloth'],[10,-32,'scrap']].map(([x,z,item],i)=>({id:'l'+i,x,z,item,cd:0})),
quests:[]});
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const blocked=(w,x,z,r)=>(x<400&&(Math.abs(x)>198||z<-48||z>198))||w.colliders.some(c=>Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r);
export function move(w,e,dx,dz,r=.5){let hit=false;
if(!blocked(w,e.x+dx,e.z,r))e.x+=dx;else hit=true;
if(!blocked(w,e.x,e.z+dz,r))e.z+=dz;else hit=true;return hit}
