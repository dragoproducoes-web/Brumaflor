// Small procedural effects; AudioContext is created only after a user gesture.
export class AudioFeedback {
  constructor(contextFactory=null){
    this.contextFactory=contextFactory||(()=>{
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      return Context?new Context():null;
    });
    this.context=null;this.sfxVolume=1;
  }
  setSfxVolume(value){this.sfxVolume=Math.max(0,Math.min(1,Number(value)||0));}
  unlock(){
    try{
      if(!this.context)this.context=this.contextFactory();
      if(this.context?.state==='suspended')this.context.resume?.().catch?.(()=>{});
      return !!this.context;
    }catch{return false;}
  }
  tone(startFrequency,endFrequency,duration,volume=.12,type='sine'){
    if(!this.context)return false;
    if(this.sfxVolume<=0)return true;
    try{
      const now=this.context.currentTime,osc=this.context.createOscillator(),gain=this.context.createGain();
      osc.type=type;osc.frequency.setValueAtTime(Math.max(1,startFrequency),now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFrequency),now+duration);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*this.sfxVolume),now+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
      osc.connect(gain);gain.connect(this.context.destination);osc.start(now);osc.stop(now+duration+.025);return true;
    }catch{return false;}
  }
  emp(){
    this.tone(820,115,.58,.105,'sawtooth');
    this.tone(54,34,.48,.20,'sine');
    this.tone(1380,430,.22,.045,'triangle');
  }
  grenadeLaunch(){this.tone(560,235,.16,.075,'triangle');}
  grenadeExplosion(){
    this.tone(92,34,.38,.19,'sawtooth');
    this.tone(210,68,.29,.09,'triangle');
  }
}
