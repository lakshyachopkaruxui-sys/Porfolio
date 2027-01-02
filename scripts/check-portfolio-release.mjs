import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createWoodyTour} from '../public/bicycle-world/dist/src/woody-tour.js';
import {PROJECT_ORDER} from '../public/normal-portfolio/work-filter-options.js';
const read = name => readFile(new URL('../public/'+name,import.meta.url),'utf8');
const ticket=await read('index.html');
const play=await read('bicycle-world/dist/index.html');
const engine=ticket.match(/const engine='(\/bicycle-world\/dist\/vendor\/three\.garden-[a-f0-9]+\.js)'/)[1];
assert(play.includes(engine) && (await read(engine.slice(1))).length>0);
assert(!ticket.includes("hint.rel='prefetch';hint.as='document'"));
const grid=await read('bicycle-world/dist/projects.html');
const directory=await read('normal-portfolio/map.html');
for(const page of [grid,directory]){
  assert.deepEqual([...page.matchAll(/href="[^"]*?work\/([a-z-]+)\/"/g)].map(m=>m[1]),PROJECT_ORDER);
}
assert.equal(grid.match(/aria-label="Read full case study for /g).length,8);
assert(!/seven project|red-shirt portrait/i.test(grid+directory));
const hdr=await read('_headers');
assert(hdr.split('\n').every(s=>s.length<=2000));
const lines=hdr.split('\n');
for (const [i,line] of lines.entries())if(line.includes('immutable')){
  assert.match(lines[i-1],/(?:[a-f0-9]{8,16}|[A-Z0-9]{8})\.(?:webp|mp4|js|bin)$/);
}
const clips = Object.fromEntries(['work','about','projects','cloud'].map(id=>['room:'+id,{id:'room:'+id,text:id,src:id}]));
const ended=[],stopped=[];
const tour=createWoodyTour({clips,play(clip,callbacks){
  callbacks.onPlaying(); ended.push(callbacks.onEnded);
  return {stop(){stopped.push(clip.id)}};
}});
tour.setEnabled(true,{announce:false});
for(const roomId of ['work','about','projects','cloud']){
  tour.update({roomId,overlay:false,riding:true});
  assert(tour.emit('room-enter',{stopId:roomId}));
  await Promise.resolve();
  tour.update({overlay:true});
  tour.update({overlay:false});
  assert(tour.snapshot.speaking);
  assert.equal(tour.snapshot.clip.id,'room:'+roomId);
  if(ended.length>1)ended.at(-2)();
  assert(tour.snapshot.speaking);
  tour.leaveRoom();
  assert.equal(tour.snapshot.clip,null);
  assert.equal(stopped.at(-1),'room:'+roomId);
}
console.log('Project order, reading links, cache boundaries and guide handoff checks passed.');
