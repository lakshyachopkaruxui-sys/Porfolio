import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadAssetBytes,runLoadingStages} from '../public/bicycle-world/dist/src/loading.js';
import {createWoodyTour} from '../public/bicycle-world/dist/src/woody-tour.js';
import {createWoodyTourAudio} from '../public/bicycle-world/dist/src/woody-tour-audio.js';
import {createWelcomeRecordings} from '../public/bicycle-world/dist/src/welcome-recordings.js';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
class Transfer {
  aborted=false;
  open(){}
  send(){}
  getResponseHeader(){return null;}
  receive(loaded){this.onprogress({loaded,total:100,lengthComputable:true});}
  complete(){this.status=200;this.response=new Uint8Array([42]).buffer;this.onload();this.onloadend();}
  abort(){this.aborted=true;this.onabort();this.onloadend();}
}

test('a slow healthy model download outlives the asset and world deadlines',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const transfer=new Transfer(),phases=[];
  const work=runLoadingStages([{id:'world',run:report=>loadAssetBytes('/model',{
    onProgress:report,requestFactory:()=>transfer,stallMs:30000,
  })}],{timeoutMs:35000,onStage:(_,state)=>phases.push(state)});
  await flush();
  for(let received=10;received<=100;received+=10){t.mock.timers.tick(8000);transfer.receive(received);}
  transfer.complete();
  await work;
  assert.deepEqual(phases,['working','complete']);
  assert.equal(transfer.aborted,false);
});

test('a true stall aborts the connection, retries once, then releases the stage',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const requests=[],progress=[];
  const work=loadAssetBytes('/model',{stallMs:30000,onProgress:p=>progress.push(p),requestFactory(){
    const request=new Transfer();requests.push(request);return request;
  }});
  requests[0].receive(10);t.mock.timers.tick(28000);requests[0].receive(10);
  t.mock.timers.tick(2000);await flush();
  assert.equal(requests.length,2);assert.equal(requests[0].aborted,true);assert.equal(progress.at(-1).retrying,true);
  const failed=assert.rejects(work,/timed out/);
  t.mock.timers.tick(30000);await failed;
  assert.equal(requests.length,2);assert.equal(requests[1].aborted,true);
});

test('leaving aborts the active download and never starts another request',async()=>{
  const controller=new AbortController(),request=new Transfer();
  const work=loadAssetBytes('/model',{signal:controller.signal,requestFactory:()=>request});
  const failed=assert.rejects(work,{name:'AbortError'});controller.abort();await failed;
  assert.ok(request.aborted);
});

class Media extends EventTarget {
  currentTime=0;
  paused=true;
  dataset={};
  play(){this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;}
  removeAttribute(){}
  remove(){}
  load(){}
}
for(const kind of ['tour','welcome']){
  test(`${kind} accepts slow starts and recovers from a mid-line stall`,async t=>{
    t.mock.timers.enable({apis:['setTimeout']});
    const clip={id:'room:projects',src:'https://example.test/voice.mp3'};
    let media,failed=false,playing=false;
    const opts={AudioClass:Media,mountAudio:element=>{media=element;},startDeadlineMs:8000};
    const owner=kind==='tour'?createWoodyTourAudio({...opts,onPlaying:active=>{playing=active;}}):createWelcomeRecordings({
      ...opts,clips:{room:clip},onState:state=>{failed=Boolean(state.error);playing=state.playback==='playing';},
    });
    if(kind==='tour')owner.play(clip,{onError:()=>{failed=true;}});
    else{owner.setEnabled(true);owner.play('room');}
    function emit(name){media.dispatchEvent(new Event(name));media['on'+name]?.();}
    for(let i=0;i<3;i++){t.mock.timers.tick(6000);emit('progress');}
    assert.equal(failed,false);emit('playing');assert.equal(playing,true);
    media.currentTime=2;emit('waiting');t.mock.timers.tick(8000);
    assert.equal(failed,false);t.mock.timers.tick(8000);
    assert.equal(failed,true);assert.equal(playing,false);owner.dispose();
  });
}

test('the stunt recording can start after a delayed decode, once per flight, with mute respected',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let media, starts=0;
  const clip={id:'ramp-airborne',text:'Woo-hoo!',src:'https://example.test/ramp-airborne.mp3'};
  const audio=createWoodyTourAudio({AudioClass:Media,mountAudio:element=>{media=element;starts++;}});
  const tour=createWoodyTour({clips:{[clip.id]:clip},play:(line,events)=>audio.play(line,events)});
  const takeoff=()=>{tour.update({jumping:true});return tour.emit(clip.id);};

  assert.equal(takeoff(),false);
  tour.update({jumping:false});
  tour.setEnabled(true,{announce:false});
  assert.equal(takeoff(),true);
  assert.equal(tour.emit(clip.id),false);
  t.mock.timers.tick(700);
  media.dispatchEvent(new Event('playing'));
  assert.equal(tour.snapshot.playing,true);
  tour.update({jumping:false});
  assert.equal(tour.snapshot.playing,true);
  media.dispatchEvent(new Event('ended'));
  assert.equal(takeoff(),true);
  await flush();
  tour.update({jumping:false});
  media.dispatchEvent(new Event('playing'));
  assert.equal(tour.snapshot.speaking,false);
  tour.setEnabled(false);
  assert.equal(takeoff(),false);
  assert.equal(starts,2);
  tour.dispose();audio.dispose();
});

test('music reports a stalled track and releases its timer while the tab is hidden',async t=>{
  const {createAmbientMusic}=await import('../public/bicycle-world/dist/src/ambient-music.js');
  t.mock.timers.enable({apis:['setTimeout']});
  const media=new Media(),states=[];
  const music=createAmbientMusic({audioFactory:()=>media,storage:null,fadeMs:0,onStatus:s=>states.push(s.status)});
  await music.setEnabled(true);
  media.dispatchEvent(new Event('waiting'));
  assert.equal(states.at(-1),'buffering');
  t.mock.timers.tick(20000);
  assert.equal(states.at(-1),'error');
  await music.setEnabled(true);assert.equal(states.at(-1),'playing');
  music.setSuspended('hidden',true);
  t.mock.timers.tick(44000);assert.equal(states.at(-1),'paused');
  music.setSuspended('hidden',false);await flush();
  assert.equal(states.at(-1),'playing');
  music.dispose();
});
