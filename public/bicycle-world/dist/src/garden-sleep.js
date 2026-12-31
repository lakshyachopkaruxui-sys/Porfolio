import {MathUtils} from 'three';
const smooth=MathUtils.smoothstep;
const tau=2*Math.PI;

// Short, overlapping windows within the existing four-second light change.
// A single reversible clock means reversing the light midway never teleports
// an animal, and a direct night visit can start with the garden already quiet.
const rhythms={
  pikachu:[.32,.94,4.2],bulbasaur:[.19,.81,5.4],charmander:[.22,.91,4.9],
  snorlax:[.1,.72,5.95],vaporeon:[.35,.97,5.6],
  articuno:[.425,.97,5.25],charizard:[.375,.91,5.75]
};
export function sleepPhase(record,night,dt,active,quiet){
  const {spec,index}=record;
  const [start,end,period]=rhythms[spec.id];
  const offset=index>=7?-.068:0;
  // The lighting already eases at sunrise. Keep travel separate from the
  // folding phase so the bird can look up and unfold before leaving the turf.
  const rest=smooth(night,start+offset,end+offset);
  const flyer=spec.kind==='fly';
  const phase=flyer?night:rest;
  const last=record.phase??phase;
  record.phase=phase;
  record.rest=rest;
  if(rest===0||rest===1||quiet)record.awakening=0;
  else if(active&&phase!==last){
    const target=phase<last?1:0;
    record.awakening=MathUtils.damp(record.awakening||0,target,8,dt);
  }
  const clock=record.napTime=(record.napTime||0)+(active&&!quiet&&rest>0?dt:0);
  const remaining=record.rustle=quiet||rest<.5?0:Math.max(0,(record.rustle||0)-(active?dt:0));
  const twitch=remaining>0?1-remaining/.93:0;
  // A soft double ear movement, with a lull before the smaller response.
  record.stir=remaining>0?Math.sin(Math.PI*twitch)**2*(.56+.44*Math.sin(tau*2*twitch-.65)):0;
  record.breath=quiet||rest===0?0:.5-.5*Math.cos(clock*tau/period+index*2.4);
  record.wake=quiet||rest===1||rest===0?0:(record.awakening||0)*Math.sin(Math.PI*rest);
  // During the stretch, reveal the eyes before the limbs push off. The same
  // reversible envelope fades out when a visitor turns the light back down.
  const lead=flyer?.39:spec.id==='charmander'?.32:.19;
  record.eyes?.update(Math.max(0,rest-record.wake*lead));
}

// Only refresh detailed sleeping poses close enough to perceive a breath.
// Evaluate the first and last frames exactly, even when entering a new view.
export function needsPose(record,distance,quiet){
  const animated=!quiet&&distance<25;
  const moving=record.stir>0||record.wasStirring;
  const paint=record.rest!==1||!record.settled||moving||animated!==record.wasAnimated||
    (animated&&record.napTime-record.lastBreath>=1/16);
  record.wasAnimated=animated;
  record.wasStirring=record.stir>0;
  if(paint){
    record.lastBreath=record.napTime;
    record.settled=record.rest===1;
    if(!animated&&!moving){record.breath=0;record.stir=0;}
  }
  return paint;
}

export function facing(record,heading,desired,amount){
  if(amount===1){record.turn=0;return desired;}
  const previous=amount>0?(record.turn||0):0;
  const delta=heading-desired-previous;
  record.turn=previous+Math.atan2(Math.sin(delta),Math.cos(delta));
  return desired+record.turn*(1-amount);
}

// Fit the centre of gravity to the feet as the legs straighten. The samples
// are taken once from each supplied skeleton, in world units from hips to
// lowest contact. No vertex walks or allocation in the render loop.
const footing={
  charizard:[1.476,1.456,1.426,1.484,1.596,1.672,1.702,1.676,1.592,1.476,1.33],
  articuno:[.38,.38,.38,.38,.405,.44,.505,.58,.65,.70,.719]
};
export function takeoffHeight(id,rest){
  const samples=footing[id],f=(1-rest)*(samples.length-1);
  const i=Math.min(samples.length-2,Math.floor(f));
  return MathUtils.lerp(samples[i],samples[i+1],f-i);
}
// The first upstroke belongs to the light change, not the arbitrary point
// in the long glide at which the player rang in the morning. Sample the
// same beat backwards for a soft landing. Rejoin free flight in the air.
export function launchTime(night){
  return Math.max(0,(.755-night)*2.12);
}
export function launchMix(night){
  return smooth(night,.115,.415);
}
export function liftFraction(night,id){
  if(id==='articuno')return 1-smooth(night,.26,.642);
  return 1-smooth(night,.31,.68);
}
