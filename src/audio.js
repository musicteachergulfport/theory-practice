/* ---------- Concert grand playback ---------- */
const Sound=(()=>{let ctx,buf={},loading,live=[],timer,onstop;
 const KEYSM=Object.keys(PIANO).map(Number);
 function load(){ctx??=new(window.AudioContext||window.webkitAudioContext)();ctx.resume();
  return loading??=Promise.all(KEYSM.map(async m=>{const[on,b]=PIANO[m],s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf[m]=[await new Promise((a,z)=>ctx.decodeAudioData(u.buffer,a,z)),on]})).catch(e=>{loading=null;throw e})}
 function note(m,t,d,v=1){const k=KEYSM.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),[b,on]=buf[k],s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=2**((m-k)/12);
  g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.35);s.connect(g).connect(ctx.destination);s.start(t,on);s.stop(t+d+.4);live.push(s)}
 function stop(){live.forEach(s=>{try{s.stop()}catch{}});live=[];clearTimeout(timer);onstop?.();onstop=null}
 async function play(p,done){stop();onstop=done;await load();if(onstop!==done)return;const t0=ctx.currentTime+.08;let t=t0;
  if(p.rhythm){const q=.62;p.rhythm.forEach((r,i)=>{r.flatMap(x=>/^ee/.test(x)?[...x].map(()=>'e'):[x]).forEach(x=>{const d=DUR[x]/2*q;note(67,t,d*.86,1.5);t+=d});if(!i)t+=q*2})}
  else p.seq.forEach((ch,i)=>{const g=p.g||p.d||1,last=i===p.seq.length-1,d=p.d||(last?Math.max(g,1.4):g*.97);ch.forEach(n=>note(midi(n),t,d,ch.length>1?1:1.5));t+=last?d:g});
  timer=setTimeout(()=>{live=[];onstop?.();onstop=null},(t-t0)*1000+250)}
 return{play,stop,load}})();
