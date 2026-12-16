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
`mods/manifest.json`: `{"слот":"файл.png"}`. Слоты: grass, road, water, roof, wall, house, banner1, banner2 (щиты, картинка 2:1). PNG/JPG, лучше квадрат 256×256. Замени файл, и игра обновит его сама. Модели `.glb` пока не поддерживаются.

## Звуки (0.6)
`mods/sounds.json`: ключи punch, hit, step, engine, phone, voice_hot_tempered, voice_drunk, voice_kind, voice_shy. WAV, MP3, OGG. Звук включается после первого клика или касания.
cityBuilder отдаёт общие материалы в `ctx.materials` (цвет → материал).

## Здания (0.7)
`world.doors[{id,x,z,unique?,tag?}]`, `player.inside {doorId,back}`, `world.looted{doorId:true}`. Комната находится при x=500. Уникальные интерьеры: `mods/interiors.json`, предметы `[x,z,ширина,высота,глубина,цвет]`, комната 10×8. Уникальное здание ставится в cityBuilder через `door(x,z,сторона,имя)`.

## Такси (0.8)
Событие `taxi:open` открывает карту. Машина `{id:'taxi',taxi:true,driverId:'taxi'}` живёт в `world.cars`, пассажир: `player.carId='taxi'`. Маршрут: `findPath` по дорогам x −100/0/100 и z 0/100.

## Розыск (0.9)
`world.wanted {stars,hide,calls:[{id,t}],seq}`. Преступление — событие `npc:hit`. Патрульные: `npc.cop` в `world.npcs`, ими управляет только police.

## Ограничения
Нет carTuning, сохранений и сетевого транспорта.
Модуль playerMovement двигает пешего игрока; graphicsAnim рисует, cameraView ведёт камеру, radar показывает радар.
Обновление 0.3: input.camPitch; у водителя npc.carId, у машины car.driverId; временные поля npc goal, wp, detour.
applyCommand учитывает только игрока p1.
