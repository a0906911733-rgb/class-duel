'use strict';
// Original synthesized effects and a quiet eight-bar loop. No samples or network.
window.SFX=(()=>{
  const scores={
    tap:[[0,810,530,.10,.20],[.012,1190,1220,.13,.09]],
    charge:[[0,98,490,.77,.17,1],[.08,196,588,.78,.11],[.22,392,784,.65,.09],[.42,588,1176,.5,.08]],
    drop:[[0,178,42,.38,.52,1],[0,781,90,.16,.19,1],[.08,85,44,.32,.24]],
    flip:[[0,1120,245,.075,.16,1],[.052,480,1260,.108,.13,1]],
    burst:[[0,164,47,.4,.38,1],[.02,660,670,.55,.22],[.08,990,992,.55,.2],[.14,1320,1324,.62,.16],[.19,1976,1982,.65,.13]],
    hurt:[[0,370,48,.155,.42,1],[0,1460,132,.11,.26,1],[.036,108,42,.21,.38]],
    heal:[[0,523,526,.52,.19],[.083,659,662,.56,.17],[.166,784,786,.6,.18],[.26,1047,1050,.55,.11]],
    shield:[[0,244,155,.16,.32,1],[0,930,928,.36,.18],[.012,1410,1398,.49,.15],[.03,2360,2362,.16,.07]],
    debuff:[[0,523,179,.35,.22,1],[.09,392,131,.42,.2],[.23,318,240,.18,.11]],
    turn:[[0,493,496,.24,.15],[.065,740,744,.28,.12]],
    victory:[392,523,659,784,1047,1319,1568].map((n,i)=>[i*.096,n,n*1.002,.83,.21]),
    defeat:[392,330,294,220,165].map((n,i)=>[i*.16,n,n*.975,.88,.2]),
    heartbeat:[[0,104,47,.19,.32],[.186,91,46,.18,.21]],
    coin:[[0,1180,1200,.083,.11],[.043,1661,1665,.17,.11]],
    // Battle feel: a round, short "tok" for landing a blow, and a bright bell layer for crits.
    strike:[[0,520,140,.09,.30,1],[0,1650,700,.05,.10],[.008,220,90,.12,.22]],
    crit:[[0,1568,1572,.42,.13],[.02,2093,2097,.36,.09],[0,392,98,.16,.30,1]],
    energy:[[0,1319,1323,.16,.09]],
    glass:[[0,400,180,.08,.10,1],[.02,2349,2353,.35,.05],[.07,3136,3140,.35,.05],[.12,2794,2798,.35,.05]],
    deny:[[0,196,150,.14,.18,1]]
  };
  const last={};
  function play(ac,output,key,rate=1){
    if(ac.state!=='running'||!output||!Object.prototype.hasOwnProperty.call(scores,key))return false;
    const now=ac.currentTime;
    // Same sound twice in a row gets a little pitch/volume variation so it never feels mechanical.
    const jitter=last[key]&&now-last[key]<.6?1+(Math.random()-.5)*.06:1;last[key]=now;
    const k=Math.max(.5,Math.min(2.2,rate))*jitter,gain=jitter===1?1:.9+Math.random()*.2;
    for(const [delay,f0,end0,duration,amp0,tri] of scores[key]){
      const f=f0*k,end=end0*k,amp=amp0*gain;
      const osc=ac.createOscillator(),volume=ac.createGain(),t=now+delay;
      osc.type=tri?'triangle':'sine';
      osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration);
      volume.gain.setValueAtTime(0,t);volume.gain.linearRampToValueAtTime(amp,t+.006);
      volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(volume);volume.connect(output);osc.start(t);osc.stop(t+duration+.01)
    }
    return true
  }
  // 月下守夜。Render once into a mono buffer so the music never needs an animation timer.
  function lullaby(ac){
    const rate=16000,beat=.75,len=32*beat*rate;
    const buffer=ac.createBuffer(1,len,rate),pcm=buffer.getChannelData(0);
    const roots=[50,46,53,48,50,46,43,45];
    const melody=[74,77,81,0,79,77,72,0,69,72,77,81,79,76,72,0,74,0,69,77,79,81,84,0,82,79,77,74,76,73,69,0];
    function note(step,midi,seconds,amp,attack){
      const k=2*Math.PI*440*Math.pow(2,(midi-69)/12)/rate,start=Math.round(step*beat*rate);
      const n=Math.floor(seconds*rate),rise=attack*rate;
      let prev=0,cur=Math.sin(k);
      const c=2*Math.cos(k),tail=Math.exp(-5.8/n);
      for(let j=0;j<n;j++){
        const next=c*cur-prev;
        pcm[(start+j)%len]+=cur*amp*Math.min(1,j/rise,(n-j)/360);
        prev=cur;cur=next;amp*=tail
      }
    }
    roots.forEach((r,i)=>{note(i*4,r,4.3,.21,.28);note(i*4+1.5,r+7,3,.13,.21);note(i*4+2.5,r+12,2.1,.12,.16)});
    melody.forEach((n,i)=>{if(n){note(i,n,2.4,.15,.033);note(i,n+12,1,.024,.023)}});
    return buffer
  }
  return {play,lullaby}
})();
