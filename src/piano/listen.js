/* Shared by the exam page and the testing page: writing out notes, the microphone, and saying what was heard. */
const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const keyOf=(k,q)=>KEYLIST.find(x=>x.k===k&&x.q===q),keyName=k=>`${k.k} ${k.q==='M'?'Major':'minor'}`;
const nameOf=x=>nname({d:x.d,a:x.a==='x'||x.a==='bb'?'':x.a})+(x.a==='x'?'𝄪':'');
const plainName=(x,key)=>nameOf(x)+(!x.a&&sig7(key.s,'treble').some(y=>letter(y.d)===letter(x.d))?'♮':'');
const HANDN={B:'hands together',L:'left hand',R:'right hand'};

/* ---------- the printed notes ---------- */
const SH7=[38,35,39,36,33,37,34],FL7=[34,37,33,36,32,35,31];
const sig7=(c,clef)=>{const o=clef==='bass'?14:0;return(c>=0?SH7.slice(0,c).map(d=>({a:'#',d:d-o})):FL7.slice(0,-c).map(d=>({a:'b',d:d-o})))};
/* what was heard, written out. Nothing is printed before the student has played. Right notes, wrong keys at the place they were played, and left-out notes as a dashed outline. */
function notation(steps,key,skill,W,r){const arp=skill==='arp',wrong={};r.wrong.filter(w=>w.sure).forEach(w=>{const x=spell(w.m,key);if(!(wrong[w.i]??=[]).some(y=>y.m===w.m))wrong[w.i].push({...x,m:w.m})});
  const chords=steps.some(s=>s.n.length>2),lead=62+Math.abs(key.s)*10.5,N=Math.max(1,r.upto),sp=chords?Math.min(110,Math.max(58,(W-lead-26)/N)):arp?36:38,cap=Math.max(3,Math.floor((W-lead-14)/sp)),lines=Math.ceil(N/cap),per=Math.ceil(N/lines),T=arp?56:44,B=T+(arp?92:86),H=B+40+(arp?48:38);
  const inSig=Object.fromEntries(sig7(key.s,'treble').map(x=>[letter(x.d),x.a]));let out='';
  for(let l=0;l<lines;l++){const from=l*per,part=steps.slice(from,Math.min(N,from+per)),w=Math.min(W,lead+part.length*sp+18);let s=staffLines(8,w,T)+staffLines(8,w,B)+clefG('treble',12,T)+clefG('bass',12,B)+ln(8,T,8,B+40,1.3)+`<path transform="translate(2 ${B+40}) scale(.035 ${(-(B+40-T)/1000).toFixed(4)})" d="${GLYPH.brace.d}"/>`+ln(w,T,w,B+40,1.3)+(r.done&&l===lines-1?ln(w-1.5,T,w-1.5,B+40,3)+ln(w-6.5,T,w-6.5,B+40,1.3):'')+sigG(sig7(key.s,'treble'),'treble',50,T)+sigG(sig7(key.s,'bass'),'bass',50,B);
   part.forEach((st,j)=>{const i=from+j,x=lead+j*sp+(chords?30:12),hw=chords?16.9:11.8,bad=wrong[i]||[],ks=r.steps[i].keys;
    const head=(n,clef,cls,x)=>{const top=clef==='bass'?B:T,a=n.a===(inSig[letter(n.d)]||'')?'':n.a||'n',y=yOf(n.d,clef,top);if(cls==='missed'||cls==='unsure')return`<g class="nt ${cls}">${ledgers(n.d,clef,x,top,hw)}<ellipse cx="${x+hw/2}" cy="${y}" rx="${hw/2+.5}" ry="5" fill="#fff" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/></g>`;
      return`<g class="nt ${cls}">${noteG({d:n.d,a:a==='x'?'':a},clef,x,top,{head:chords?'w':'q',stem:chords?undefined:stemDir(n.d,clef)})}${a==='x'?`<g transform="translate(${x-15} ${y})">${ln(0,-4,8,4,2.2)}${ln(0,4,8,-4,2.2)}</g>`:''}</g>`},clefOf=(m,h)=>arp?(m<60?'bass':'treble'):h==='L'?'bass':'treble';
    const taken=new Set;bad.forEach(b=>{const k=st.n.map((n,k)=>[Math.abs(n.m-b.m),k]).filter(([,k])=>ks[k]!=='right'&&!taken.has(k)).sort((a,b)=>a[0]-b[0])[0];if(k&&k[0]<=5)taken.add(k[1]);b.h=k?st.n[k[1]].h:st.n.slice().sort((p,q)=>Math.abs(p.m-b.m)-Math.abs(q.m-b.m))[0].h;b.in=!!k&&k[0]<=5});
    st.n.forEach((n,k)=>{if(!taken.has(k)){const c=clefOf(n.m,n.h);s+=head(n,c,ks[k],x)}});
    bad.forEach(b=>{const c=clefOf(b.m,b.h),near=st.n.some((n,k)=>!taken.has(k)&&clefOf(n.m,n.h)===c&&Math.abs(n.d-b.d)<2);s+=head(b,c,'wrong',x+(near?hw:0))})});
   out+=`<svg viewBox="0 0 ${W} ${H}" fill="currentColor" role="img" aria-label="What the app heard">${s}</svg>`}return out}
/* the steps as they were really played: in the octave that was heard, and with the note that was heard where a chord has a choice */
function played(steps,r){const o=r.shift/12,up=x=>({...x,m:x.m+r.shift,d:x.d+7*o}),S=[],K=[];steps.forEach((s,i)=>{const n=[],k=[];s.n.forEach((x,j)=>{const g=r.steps[i].got?.[j],c=r.steps[i].keys[j];if(g)g.forEach(y=>{n.push(up({...y,h:x.h}));k.push(y!==x&&c!=='right'?'wrong':c==='faint'||c==='unsure'?c:'right')});else{n.push(up(x));k.push(c)}});S.push({n});K.push({...r.steps[i],keys:k})});return[S,{...r,steps:K}]}
const sayKey=(m,key)=>{const x=spell(m,key);return nname({d:x.d,a:x.a})};
/* a key that isn't in the exercise, written the way the key signature suggests */
function spell(m,key){const pc=mod(m,12),i=PC.indexOf(pc),o=Math.floor(m/12)-1;if(i>=0)return{d:o*7+i,a:''};const f=key.s<0,j=PC.indexOf(mod(pc+(f?1:-1),12));return{d:o*7+j,a:f?'b':'#'}}
/* ---------- the microphone ---------- */
let ac=null;
async function openMic(onFrame,onSound){if(!navigator.mediaDevices?.getUserMedia)throw Error('This browser gives no access to a microphone. Open the page in Safari.');
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
  ac??=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ac.resume();
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});await ac.resume();
  const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
  if(!ac.earReady){await ac.audioWorklet.addModule(url(`registerProcessor('ear-in',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0;this.port.onmessage=e=>{this.o=e.data}}process(i){const x=i[0][0];if(!this.o)return true;for(let k=0;k<128;k++){this.b[this.n++]=x?x[k]:0;if(this.n==512){this.o.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(512);this.n=0}}return true}})`));ac.earReady=true}
  const w=new Worker(url(`${listenEar}\n${listenModel}\nlet ear,out=[],k=0;onmessage=e=>{const{J,rate,port}=e.data;ear=listenEar(listenModel(J),rate,(t,P,loud,level,sp)=>out.push({t,P:P.slice(),loud,level,sp:++k%3?null:Array.from(sp,v=>20*Math.log10(v+1e-9))}));port.onmessage=e=>{const b=e.data;ear.push(b);postMessage({f:out,b},[b.buffer]);out=[]}}`)),ch=new MessageChannel;
  w.postMessage({J:EARJ,rate:ac.sampleRate,port:ch.port2},[ch.port2]);w.onmessage=e=>{onSound(e.data.b);e.data.f.forEach(onFrame)};
  const node=new AudioWorkletNode(ac,'ear-in',{numberOfInputs:1,numberOfOutputs:1}),src=ac.createMediaStreamSource(st),mute=ac.createGain();mute.gain.value=0;node.port.postMessage(ch.port1,[ch.port1]);src.connect(node);node.connect(mute);mute.connect(ac.destination);
  st.getAudioTracks()[0].onended=()=>{micLost()};
  return{settings:st.getAudioTracks()[0].getSettings(),close(){st.getTracks().forEach(t=>{t.onended=null;t.stop()});src.disconnect();node.disconnect();mute.disconnect();w.terminate()}}}
let lock;const wake=async on=>{try{if(on)lock=await navigator.wakeLock.request('screen');else{lock?.release();lock=null}}catch{}};

const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
/* what the app heard, in words */
/* c: {skill,key,hand,form,steps,res,chords,follow} -> the legend and the list of what was different */
function describe(c){const r=c.res,one=c.steps.every(s=>s.n.length<3),lines=[],nm=nameOf,what=i=>c.steps.length===1?'In the chord':one?`Note ${i+1}`:`Chord ${i+1}`,hd=x=>c.hand==='B'&&c.skill!=='arp'?(x.h==='L'?' in the left hand':' in the right hand'):'';
  /* the other kind of V chord gets one plain sentence instead of a list of notes */
  const other=new Set;if(c.skill==='prog'&&c.form)c.steps.forEach((s,i)=>{const k=r.steps[i],six=c.form==='65'&&k.got?.some((g,j)=>g&&k.keys[j]!=='right'&&!g.includes(s.n[j])),five=c.form==='6'&&r.wrong.some(w=>w.sure&&s.n.some(x=>x.not===w.m-r.shift));if(six||five){other.add(i);lines.push(`Chord ${i+1}: that was a ${six?'V6':'V6/5'}. This one asks for a ${six?'V6/5':'V6'}.`)}});
  const by={};r.wrong.filter(w=>!other.has(w.i)).forEach(w=>{if(w.sure)(by[w.i]??=new Set).add(sayKey(w.m,c.key));else lines.push(`${what(w.i)}: I may have heard ${sayKey(w.m,c.key)}, but I’m not sure.`)});for(const i in by){const gone=c.steps[i].n.filter((x,k)=>['missed','faint','unsure'].includes(r.steps[i].keys[k]));lines.push(`${what(+i)}: I heard ${list([...by[i]])}${gone.length===1?` where ${nm(gone[0])} should be`:', which isn’t in the exercise there'}.`)}
  r.steps.slice(0,r.upto).forEach((s,i)=>!other.has(i)&&s.keys.forEach((k,x)=>{const n=c.steps[i].n[x];if(k==='missed'&&!by[i])lines.push(`${what(i)}: ${nm(n)}${hd(n)} was left out.`);if(k==='unsure')lines.push(`${what(i)}: I couldn’t hear ${nm(n)}${hd(n)} clearly.`)}));
  if(!r.done)lines.push(r.upto?`You stopped after ${one?'note':'chord'} ${r.upto} of ${c.steps.length}.`:'I couldn’t match that to this exercise.');if(r.extra?.length)lines.push('I heard more chords than this exercise has.');if(r.onehand)lines.push('I mostly heard one hand.');
  const fn=r.steps.some(s=>s.keys.includes('faint'));if(r.shift)lines.push(`You played it an octave ${r.shift>0?'higher':'lower'}, which is fine.`);if(!lines.length)lines.push(fn?'That sounded right.':'I heard every note.');
  return`${r.upto?`<p class="keyl">${[['right','Heard'],['faint','Too blended to hear on its own, counted as right',fn],['wrong','Wrong key',r.wrong.some(w=>w.sure)],['missed','Not played',r.steps.some(s=>s.keys.includes('missed'))],['unsure','Not sure',r.steps.some(s=>s.keys.includes('unsure'))]].filter(x=>x.length<3||x[2]).map(([k,n])=>`<span class="nt ${k}"><i></i>${n}</span>`).join('')}</p>`:''}${lines.length?`<ul class="found">${lines.slice(0,8).map(l=>`<li>${l}</li>`).join('')}</ul>`:''}`}

/* nothing matched the exercise: write out whatever was heard */
function loose(c){const S=c.follow.heard().slice(0,24).map(h=>({t:h.t,m:c.chords?c.follow.notes(h):h.keys.filter(k=>k[1]>=.8).map(k=>k[0]).slice(0,4)})).filter(h=>h.m.length),st=S.map(h=>({n:h.m.map(m=>({m,...spell(m,c.key),h:m<60?'L':'R'}))}));return[st,{upto:st.length,done:false,shift:0,wrong:[],steps:st.map(s=>({keys:s.n.map(()=>'heard')}))}]}
/* the whole performance as notation */
const writeOut=(c,w)=>{const[st,r]=c.res.upto?played(c.steps,c.res):loose(c);return st.length?notation(st,c.key,c.skill,Math.max(330,w/(w>700?1.35:1.05)),r):''};
