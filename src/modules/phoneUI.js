import{recipes}from'./survivalCraft.js';
export default{id:'phoneUI',init({world,bus}){const $=id=>document.getElementById(id),p=world.player;let tab='Связи',timer;
const btn=(el,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;el.append(b)};
const line=(el,text)=>{const d=document.createElement('p');d.textContent=text;el.append(d)};
const draw=()=>{const el=$('phone');el.replaceChildren();
for(const t of['Связи','Задания','Инвентарь','Навыки','Такси','Титры'])btn(el,t,()=>{tab=t;draw()});
if(tab==='Связи')for(const n of[...world.npcs,...world.dormant].filter(n=>!n.cop&&(!n.ambient||n.rel))){line(el,`${n.name} · ${n.trait}, ${n.wealth} · ${n.rel}`);
btn(el,'Позвонить',()=>{if(n.rel<20)return bus.emit('toast',n.name+' не берёт трубку');const l=world.loot.find(l=>!l.cd);bus.emit('toast',l?`Наводка: ${l.item} у точки ${l.x}, ${l.z}`:'Пока тихо')})}
if(tab==='Задания'){if(!world.quests.length)line(el,'Заданий нет. Поговори с соседями.');for(const q of world.quests)line(el,`${q.done?'✓':'•'} ${[...world.npcs,...world.dormant].find(n=>n.id===q.npcId)?.name}: ${q.item}, ${q.reward} ₽`)}
if(tab==='Инвентарь'){line(el,Object.entries(p.inv).map(([k,v])=>k+': '+v).join(', '));
for(const id in recipes)btn(el,`Создать ${id} (${Object.entries(recipes[id]).map(([k,v])=>v+' '+k)})`,()=>{bus.emit('craft',id);draw()});
for(const id of['food','medkit'])btn(el,'Использовать '+id,()=>{bus.emit('consume',id);draw()})}
if(tab==='Такси')btn(el,'Выбрать точку на карте',()=>{el.style.display='none';bus.emit('taxi:open')});
if(tab==='Навыки')line(el,`Общение ${p.skills.talk}, крафт ${p.skills.craft}`);
if(tab==='Титры')line(el,'«Район: Свобода и Связи», прототип 0.1')};
const close=()=>$('panel').style.display='none';
bus.on('panel',({title,text,options})=>{const el=$('panel');el.style.display='block';el.replaceChildren();line(el,title);line(el,text);for(const[l,f]of options)btn(el,l,f);btn(el,'Закрыть',close)});
bus.on('input:action',({action})=>{if(action!=='phone')return;close();const el=$('phone'),open=el.style.display!=='block';el.style.display=open?'block':'none';if(open)draw()});
bus.on('toast',t=>{$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3000)})},
update({world}){const p=world.player;document.getElementById('hud').textContent=`${p.money} ₽`}}
