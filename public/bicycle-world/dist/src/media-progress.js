/** The clock advances from the actual media element, including Web Audio's
 * welcome adapter. A paused download frees its voice/music ownership on timeout.
 * Short location-specific cues also have a latest useful start time. */
export function watchMediaProgress(audio,{stallMs,expire,setTimer,clearTimer,latestStartMs}){
  const interval=Number.isFinite(stallMs)&&stallMs>0?stallMs:12000;
  let stallTimer,startTimer,closed=false,position=audio.currentTime||0;
  function arm(){
    if(closed)return;
    clearTimer(stallTimer);
    stallTimer=setTimer(()=>{
      const next=audio.currentTime||0;
      if(!audio.paused&&next>position){position=next;arm();}
      else expire();
    },interval);
  }
  function playing(){
    clearTimer(startTimer);startTimer=null;
    position=audio.currentTime||0;arm();
  }
  arm();
  if(latestStartMs)startTimer=setTimer(expire,latestStartMs);
  return {progress:arm,playing,stop(){
    closed=true;clearTimer(stallTimer);clearTimer(startTimer);
  }};
}
