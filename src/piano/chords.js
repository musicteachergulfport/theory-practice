/* Listens to chords (triads and progressions). Scales are followed key by key in follow.js; a chord is one strike, and is judged as a whole from its sound.
   1. A strike is a sudden rise across many pitches. Rises close together (hands apart, a rolled chord) are one strike.
   2. Just after a strike, each key that was played stands out as a peak at its own pitch. Peaks that are only overtones of lower keys are set aside.
   3. The strikes are laid against the steps of the skill in the way that fits best.
   Same use as listenFollow. frame(t, P, level, sp): sp is the sound by pitch in dB, 3 bins to a key from key 20, sent every third frame. */
function listenChords(steps,o={}){
 const N=steps.length,LONG=o.long??.9,RISE=o.rise??1.4,JOIN=o.join??.5,PEAK=o.peak??3,DEEP=o.deep??-30,XP=o.xp??11,XD=o.xd??-19,OVER=[12,19,24,28,31,34,36],hits=[],past=[];
 let now=0,top=-1e9,floor=1e9;const hush=[];let best=null,stale=true;
 const lift=(a,b,f)=>{let s=0;for(let k=45;k<230;k++)s+=Math.max(0,Math.max(a[k],f)-Math.max(b[k],f));return s/185};
 const tall=(h,m)=>{const v=h.v,k=(m-20)*3;if(k<6||k>v.length-8)return[0,-99];const c=Math.max(v[k-1],v[k],v[k+1]);return[c-Math.max(Math.min(...v.slice(k-5,k)),Math.min(...v.slice(k+1,k+6))),c-h.top,c-Math.max(h.before[k-1],h.before[k],h.before[k+1])]};
 /* a bump, a click or a voice is softer than the chords, or has no clear pitches */
 const real=h=>h.v&&h.top>top-24&&h.clear>2,ready=()=>hits.filter(real),last=()=>hits.filter(h=>!h.v||real(h)).at(-1);
 /* is this key sounding in this strike? 2 clearly, 1 perhaps, 0 no */
 function there(h,m){const c=h.seen[m];if(c!=null)return c;const[p,d]=tall(h,m),n=h.P[m]||0;return h.seen[m]=p>=PEAK&&d>=DEEP||n>=.9&&d>=DEEP?2:p>=(o.lp??3)&&d>=DEEP-4||d>=(o.ld??-26)||n>=.3?1:0}
 const forms=x=>[x.m,x.or].filter(Boolean);
 function judge(h,i,s){const st=steps[i],want=new Set(st.flatMap(x=>[x.m,x.or,x.also].filter(Boolean).map(m=>m+s))),on=[...want].filter(m=>there(h,m)),prev=new Set((steps[i-1]||[]).flatMap(x=>[x.m,x.or,x.also].filter(Boolean).map(m=>m+s)));
  const keys=st.map(x=>{const g=Math.max(...forms(x).map(m=>there(h,m+s))),low=st.some(y=>forms(y).some(m=>forms(x).includes(m+12))&&forms(y).some(m=>there(h,m+s)===2));return g===2?'right':low?'faint':g===1?'unsure':'missed'});
  const four=new Set(st.flatMap(x=>x.not?[x.not+s]:[])),extra=[];for(let m=Math.min(...want)-3;m<=Math.max(...want)+3;m++){if(want.has(m))continue;const[p,d,r]=tall(h,m),n=h.P[m]||0,seven=four.has(m);if(seven?p<4||d<-21:p<XP||d<XD)continue;
   /* an overtone is weaker than the key it belongs to, unless that key is so low that a small microphone loses it */
   const from=[...[...want].filter(x=>there(h,x)),...extra.map(e=>e.m)].filter(x=>OVER.includes(m-x)),own=from.length?Math.min(...from.map(x=>x<50?-99:d-tall(h,x)[1])):99;if(own<(o.own??3))continue;
   if(prev.has(m)&&r<4)continue;                                                       // the chord before, still ringing
   const k=(m-20)*3,c=Math.max(h.v[k-1],h.v[k],h.v[k+1]);if(Math.max(h.v[k-2],h.v[k+2])>c)continue;   // the slope of a neighbour
   const gone=st.some((x,j)=>keys[j]!=='right'&&forms(x).some(y=>Math.abs(y+s-m)<=4));extra.push({m,p:n,peak:p,deep:d,sure:from.length?own>(o.own2??99):seven&&(p>=8||d>-12||st.some((x,j)=>x.not&&x.not+s===m&&keys[j]!=='right'))||n>=(o.net??.3)||gone&&p>=13||p>=(o.sp??14)&&d>(o.sd??-14)})}
  /* a wrong key right beside one that the other hand's overtones keep sounding: it blurs into its neighbour, but its own octave stands clear */
  for(const m0 of want)for(const m of[m0-1,m0+1]){if(want.has(m)||prev.has(m)||want.has(m+12)||extra.some(e=>e.m===m))continue;const[p,d]=tall(h,m),[p2,d2]=tall(h,m+12);
   if(p<(o.bp??4)||d<-17||p2<(o.op??20)||d2<-13||d2<tall(h,m0+12)[1]+5)continue;const from=on.filter(x=>x!==m&&[19,24,28,31].includes(m+12-x));if(from.some(x=>x>49&&d2<tall(h,x)[1]+5))continue;extra.push({m,p:h.P[m]||0,peak:p,deep:d,sure:true})}
  /* once one hand clearly has the 4th, the other hand's fainter one counts as well */
  if(extra.some(e=>four.has(e.m)&&e.sure))four.forEach(m=>{const e=extra.find(e=>e.m===m),[p,d]=tall(h,m);if(e)e.sure=true;else if(p>=4&&d>-30)extra.push({m,p:h.P[m]||0,peak:p,deep:d,sure:true})});
  const got=st.map(x=>{const f=[[x.m,x],[x.or||x.also,x.alt]].filter(([m])=>m&&there(h,m+s)===2).map(y=>y[1]);return f.length?f:null});
  const score=keys.reduce((a,k)=>a+({right:1,faint:.25,unsure:0,missed:-.8})[k],0)/st.length-.3*extra.filter(e=>e.sure).length;
  /* lower keys explain higher ones, never the other way round: the same chord sounding an octave below means it was played there */
  const under=[...want].filter(m=>!want.has(m-12)&&tall(h,m-12)[0]>=7&&tall(h,m-12)[1]>-32).length;return{keys,extra,got,score:score-(under>1?.2*under:0)-.3*deepest(h,want)}}
 /* clear notes well below everything in the step: this is some other chord */
 const deepest=(h,want)=>{const lo=Math.min(...want)-3;let n=0;for(let m=43;m<lo;m++){const[p,d]=tall(h,m);if(p>=12&&d>=-12)n++}return Math.min(2,n)};
 /* the keys in a strike, without knowing what was asked: clear peaks that lower keys don't explain */
 function notes(h){const got=[];for(let m=36;m<90;m++){const[p,d]=tall(h,m);if(p<8||d<-20)continue;if(got.some(x=>OVER.includes(m-x)&&(x<50||d-tall(h,x)[1]<3)))continue;got.push(m)}return got}
 function result(final){if(!stale&&best&&!final)return best;const H=ready();let win=null;
  for(const s of[0,-12,12]){const J=H.map(h=>steps.map((_,i)=>judge(h,i,s))),A=[Array.from({length:N+1},(_,i)=>({v:-.7*i-(s?.25:0),b:'s'}))];
   H.forEach((h,j)=>{const u=A[j],r=[{v:u[0].v-.6,b:'x'}];for(let i=1;i<=N;i++){const c=[[u[i-1].v+J[j][i-1].score,'m'],[u[i].v-.6,'x'],[r[i-1].v-.7,'s']].sort((a,b)=>b[0]-a[0])[0];r[i]={v:c[0],b:c[1]}}A.push(r)});
   const L=A.at(-1);let i=0;if(final&&final!=='stopped')i=N;else for(let k=1;k<=N;k++)if(L[k].v>L[i].v+1e-9)i=k;if(!win||L[i].v>win.v)win={s,J,A,i,v:L[i].v}}
  const{s,J,A}=win,at=Array(N).fill(-1),loose=[];let i=win.i,j=H.length;while(i>0||j>0){const b=A[j][i].b;if(b==='m'){at[--i]=--j}else if(b==='x'&&j>0)loose.push(--j);else i--}
  const upto=win.i,wrong=[],out=steps.map((st,i)=>{if(i>=upto)return{t:null,keys:st.map(()=>'')};const j=at[i];if(j<0)return{t:null,keys:st.map(()=>'missed')};const q=J[j][i];q.extra.forEach(e=>wrong.push({m:e.m,p:e.p,peak:e.peak,deep:e.deep,t:H[j].t,i,sure:e.sure}));return{t:H[j].t,keys:q.keys,got:q.got,ps:st.map(x=>H[j].P[x.m+s]||0),fit:q.score}});
  stale=false;return best={steps:out,wrong,upto,done:upto===N&&at.every(j=>j>=0),extra:loose.map(j=>H[j].t),shift:s,onehand:out.some(q=>q.t!=null&&q.keys.length>5&&q.keys.filter(k=>k==='faint').length>2),fits:upto===N&&out.every(q=>q.fit>.45)}}
 function settle(h,end){/* the sound from just after the strike settles until a little later */
  const a=h.last+.12,b=Math.min(h.last+LONG,end??1e9),y=past.filter(x=>x.t>=a&&x.t<=b),hi=Math.max(...y.map(x=>x.f)),z=y.filter(x=>x.f>hi-14);if(!z.length)return;h.n=z.length;h.v=z[0].sp.map((_,k)=>z.reduce((q,x)=>q+x.sp[k],0)/z.length);h.top=Math.max(...h.v.slice(45,240));h.seen={};top=Math.max(top,h.top);stale=true;h.clear=0;for(let m=40;m<92;m++){const[p,d]=tall(h,m);if(p>10&&d>-25)h.clear++}}
 return{result,hits,notes,heard:ready,get quiet(){return now-(last()?.last??now)},get started(){return ready().length>0},
  /* finished? Only when every chord has come; otherwise wait a good while */
  over(){const h=last();if(!h||!h.v)return false;const q=now-h.last,r=result();return r.fits&&!r.extra.length?q>1.5:r.done?q>4:q>9},
  frame(t,P,level,sp){now=t;const h=hits.at(-1);if(h&&t<h.last+.35)for(let m=24;m<104;m++)if(P[m]>(h.P[m]||0))h.P[m]=P[m];if(!sp)return;
   const f=Math.max(...sp.slice(45,240));past.push({t,sp,f,up:0});if(past.length>70)past.shift();const n=past.length,z=past[n-1];if(n<4)return;
   if(!hits.length){if(t>.3)hush.push(f);if(hush.length>30)hush.shift();floor=hush.length>5?hush.slice().sort((a,b)=>a-b)[hush.length>>2]:-1e9}
   const loud=Math.max(top,...past.slice(-30).map(x=>x.f));z.up=lift(sp,past[n-3].sp,loud-38);const y=past[n-2];
   if(y.up>=RISE&&y.up>=z.up&&y.up>=past[n-3].up&&Math.max(y.f,z.f)>loud-25&&(Math.max(y.f,z.f)>floor+8||y.up>=3)&&y.t>.5){if(h&&y.t-h.t<JOIN){if(y.f>h.f+12){h.t=y.t;h.f=y.f}if(y.t-h.last>.04){h.last=y.t;h.v=null}}else if(!h||y.t-h.last>.25){if(h)settle(h,y.t-.05);hits.push({f:y.f,t:y.t,last:y.t,P:Float32Array.from(P),before:past[Math.max(0,n-5)].sp,up:y.up,v:null})}}
   const g=hits.at(-1);if(g&&t>g.last+.4&&(!g.v||t<g.last+LONG+.05))settle(g,g===h?t:null)},
  end(why='stopped'){const h=hits.at(-1);if(h)settle(h);stale=true;return result(why)}}}
/* what the page says about a take */
const verdictOf=r=>r.wrong.some(w=>w.sure)||r.steps.some(s=>s.keys.includes('missed'))||!r.done||r.extra?.length?'slip':r.onehand||r.wrong.length||r.steps.some(s=>s.keys.includes('unsure'))?'again':'right';
