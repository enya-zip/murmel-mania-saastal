// Complete original composition: 96 bars at 120 BPM, exactly 192 seconds.
export function createAdventureMusic(context, destination, enabled) {
  const LOOP_SECONDS=192;
  const gain=context.createGain();
  gain.gain.value=.6;
  gain.connect(destination);
  let buffer=null,source=null,loadPromise=null,startedAt=0,offset=0,activated=false;
  const audible=()=>activated&&enabled()&&!document.hidden;
  function position(){
    return source?(offset+Math.max(0,context.currentTime-startedAt))%LOOP_SECONDS:offset;
  }
  function stop(){
    if(!source)return;
    offset=position();
    const previous=source;source=null;
    previous.stop();previous.disconnect();
  }
  function sync(){
    if(!audible()){stop();return}
    if(!buffer||source||context.state!=='running')return;
    source=context.createBufferSource();
    source.buffer=buffer;
    source.loop=true;source.loopStart=0;source.loopEnd=LOOP_SECONDS;
    source.connect(gain);
    startedAt=context.currentTime;
    source.start(0,offset);
  }
  async function activate(){
    activated=true;
    if(!enabled()){sync();return}
    if(!buffer&&!loadPromise){
      loadPromise=fetch('./assets/murmel-adventure.mp3')
        .then(response=>{if(!response.ok)throw new Error('Musik konnte nicht geladen werden');return response.arrayBuffer()})
        .then(bytes=>context.decodeAudioData(bytes))
        .then(decoded=>{
          if(decoded.duration<LOOP_SECONDS-.02)throw new Error('Musikdatei ist unvollständig');
          buffer=decoded;
        })
        .catch(()=>{loadPromise=null;});
    }
    if(loadPromise)await loadPromise;
    sync();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();
    else if(activated&&enabled())context.resume().then(sync).catch(()=>{});
  });
  context.addEventListener('statechange',sync);
  return {
    activate,sync,
    status:()=>({loaded:!!buffer,decodedDuration:buffer?.duration||0,loopSeconds:LOOP_SECONDS,position:position(),playing:!!source,enabled:enabled(),contextState:context.state}),
    seek(seconds){
      if(!Number.isFinite(seconds))return;
      stop();offset=((seconds%LOOP_SECONDS)+LOOP_SECONDS)%LOOP_SECONDS;sync();
    }
  };
}
