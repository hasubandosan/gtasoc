// Прохожие вокруг игрока: лимит, без толпы, далёкие убираются.
import{dist,blocked}from'../core/world.js';
const MAX=14,NEAR=30,FAR=75,GONE=100;
const names=['Гена','Оля','Рустам','Зина','Паша','Вика','Толик','Света'],traits=['hot_tempered','drunk','kind','shy'],wealth=['poor','middle','middle','rich'];
const pick=a=>a[Math.random()*a.length|0];
export default{id:'npcSpawner',init({world}){world.dormant??=[];world.nextId??=1;this.t=0},
update({world},dt){if(world.player.inside||(this.t-=dt)>0)return;this.t=.25;const p=world.player;
// знакомых не забываем: они ждут в dormant
world.npcs=world.npcs.filter(n=>{if(!n.ambient||n.carId||dist(n,p)<GONE)return true;
if(n.rel||world.quests.some(q=>q.npcId===n.id))world.dormant.push(n);return false});
world.dormant=world.dormant.filter(n=>{if(dist(n,p)>FAR)return true;world.npcs.push(n);return false});
if(world.npcs.filter(n=>n.ambient).length>=MAX)return;
const a=Math.random()*6.28,r=NEAR+Math.random()*(FAR-NEAR),at={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r};
if(blocked(world,at.x,at.z,1)||world.npcs.filter(n=>dist(n,at)<18).length>=2||world.npcs.some(n=>dist(n,at)<5))return;
world.npcs.push({id:'a'+world.nextId++,name:pick(names),...at,a,trait:pick(traits),wealth:pick(wealth),rel:0,hp:100,state:'WANDER',t:0,ambient:true})}}
