# Район: Свобода и Связи (прототип 0.1)
Запуск: `python -m http.server 8000`, открыть http://localhost:8000 (нужен интернет для Three.js).

## Контракты
Модуль: `export default {id, init(ctx), update?(ctx,dt)}`, ctx = {THREE, scene, camera, world, bus, input}.
input = {f, s: -1..1, run, camYaw, lookAt}.
WorldState: {v, colliders[{x,z,w,d,h}], player{id,x,z,a,hp,food,stamina,money,carId,inv,skills,running},
npcs[{id,name,x,z,a,trait,wealth,rel,hp,state,t}], cars[{id,x,z,a,speed,color}], loot[{id,x,z,item,cd}], quests[{id,npcId,item,reward,done}]}
EventBus: `input:action`{actorId,action:use|interact|attack|phone}, `npc:hit`{npcId,damage}, `craft`id, `consume`id,
`toast`string, `panel`{title,text,options:[[label,fn]]}, `world:replaced`.

## Город (0.4)
Мир x −200..200, z −48..198. Чанки 50×50 строит cityBuilder по сиду, colliders чанка помечены `tag`. npcSpawner: `npc.ambient`, `world.dormant`, `world.nextId`. Меши людей и машин дальше 110 удаляются.

## Моды (0.5)
`mods/manifest.json`: `{"слот":"файл.png"}`. Слоты: grass, road, water, roof, wall, house. PNG/JPG, лучше квадрат 256×256. Замени файл, и игра обновит его сама. Модели `.glb` и звуки пока не поддерживаются.
cityBuilder отдаёт общие материалы в `ctx.materials` (цвет → материал).

## Ограничения
Нет carTuning, звука, сохранений и сетевого транспорта.
Модуль playerMovement двигает пешего игрока; graphicsAnim рисует, cameraView ведёт камеру, radar показывает радар.
Обновление 0.3: input.camPitch; у водителя npc.carId, у машины car.driverId; временные поля npc goal, wp, detour.
applyCommand учитывает только игрока p1.
