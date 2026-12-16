// Заготовка мультиплеера: транспорта пока нет.
export const createNetworkStub=(world,bus)=>({
serializeSnapshot:()=>JSON.stringify(world),
applyRemoteSnapshot(json){const s=JSON.parse(json);if(s.v===world.v){Object.assign(world,s);bus.emit('world:replaced')}},
applyCommand:c=>bus.emit('input:action',c)});
