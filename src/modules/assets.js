// Текстуры из mods/manifest.json; изменения файлов подхватываются раз в секунду.
const SLOTS={grass:[0x6f8f52],road:[0x454b50],water:[0x3f86b0],roof:[0x9c3d32,0x4a5a68],
wall:[0xc9c6bb,0xb9a58c,0xa9b4ba],house:[0xd8a66a,0xc7d0b0,0xe4d9c4]};
// UV по мировым координатам: текстура повторяется каждые 4 м, а не растягивается
const worldUv=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
#ifdef USE_MAP
vec3 wp=(modelMatrix*vec4(position,1.)).xyz;vec3 an=abs(normal);
vMapUv=(an.y>.5?wp.xz:an.x>.5?wp.zy:wp.xy)/4.;
#endif`)};
export default{id:'assets',init(){this.t=0;this.busy=false;this.tex=new Map},
update(ctx,dt){if((this.t-=dt)>0||this.busy)return;this.t=1;this.busy=true;this.sync(ctx).finally(()=>this.busy=false)},
async sync({THREE,bus,materials,billboards}){let list;
try{const r=await fetch('./mods/manifest.json',{cache:'no-store'});list=r.ok?await r.json():{}}
catch{return}// ошибка в JSON или нет сети: оставляем как было
for(const[slot,colors]of[...Object.entries(SLOTS),['banner1'],['banner2']]){let stamp=null,url;
try{if(list[slot]){url='./mods/'+list[slot];const h=await fetch(url,{method:'HEAD',cache:'no-store'});
if(h.ok)stamp=url+h.headers.get('last-modified')+h.headers.get('content-length')}
let cur=this.tex.get(slot);
if(stamp!==(cur?.stamp??null)){let map=null;
if(stamp){map=await new THREE.TextureLoader().loadAsync(url+'?v='+encodeURIComponent(stamp));
map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace}
cur?.map?.dispose();this.tex.set(slot,cur={stamp,map})}
const targets=colors?colors.map(c=>[materials?.get(c),c,worldUv]):[[billboards?.get(slot),0xdddddd]];
for(const[m,c,uv]of targets){const map=cur?.map??null;if(!m||m.map===map)continue;
m.map=map;m.color.set(map?0xffffff:c);if(uv)m.onBeforeCompile=uv;m.needsUpdate=true}
}catch{bus.emit('toast','Не удалось загрузить текстуру: '+slot)}}}}
