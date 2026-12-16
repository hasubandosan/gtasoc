import{dist}from'../core/world.js';
const hello={hot_tempered:'Чего надо?',drunk:'О-о, братан… ик!',kind:'Привет! Помочь чем?',shy:'Ой… з-здравствуйте.'};
export default{id:'npcSocial',init({world,bus}){const p=world.player;
const rel=(n,v)=>{n.rel=Math.max(-100,Math.min(100,n.rel+v))};
const talk=(n,text=hello[n.trait])=>bus.emit('panel',{trait:n.trait,title:`${n.name}: ${n.rel}`,text,options:[
['Поболтать',()=>{rel(n,n.trait==='kind'?10:n.trait==='shy'?4:7);p.skills.talk++;talk(n,'Приятно поговорить.')}],
['Подарить еду',()=>{if(!p.inv.food)return talk(n,'А еды-то у тебя нет.');p.inv.food--;rel(n,n.wealth==='poor'?30:n.wealth==='rich'?5:15);talk(n,'Спасибо!')}],
['Нагрубить',()=>{rel(n,-20);if(n.trait==='hot_tempered'){n.state='AGGRO';n.t=8}else if(n.trait==='shy'){n.state='FLEE';n.t=4}talk(n,'Ты нарываешься!')}],
['Работа / наводка',()=>job(n)]]});
const job=n=>{const q=world.quests.find(q=>q.npcId===n.id&&!q.done);
if(q){if(p.inv[q.item]<1)return talk(n,'Жду: '+q.item);p.inv[q.item]--;q.done=true;p.money+=q.reward;rel(n,25);return talk(n,`Держи ${q.reward} ₽.`)}
if(n.rel<(n.wealth==='rich'?20:n.trait==='kind'?0:10))return talk(n,'Мы пока мало знакомы.');
const item=['scrap','herb','cloth'][world.quests.length%3],reward={rich:500,middle:150,poor:40}[n.wealth];
world.quests.push({id:'q'+(world.quests.length+1),npcId:n.id,item,reward,done:false});talk(n,`Принеси ${item}. Плачу ${reward} ₽.`)};
let hitAt=0;bus.on('input:action',({action})=>{if(p.carId)return;
if(action==='attack'){if(Date.now()-hitAt<350)return;hitAt=Date.now()}const n=world.npcs.find(n=>!n.carId&&dist(n,p)<3);
if(action==='interact'&&n&&!n.cop)talk(n);if(action==='attack'&&n)bus.emit('npc:hit',{npcId:n.id,damage:10+p.inv.tool*15})});
bus.on('npc:hit',({npcId,damage})=>{const n=world.npcs.find(n=>n.id===npcId);n.hp-=damage;rel(n,-25);
n.state=n.trait==='hot_tempered'&&n.hp>30?'AGGRO':'FLEE';n.t=7;bus.emit('toast',`${n.name}: отношения ${n.rel}`);if(n.hp<=0)n.hp=100})}}
