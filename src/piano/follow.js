/* Follows a pianist through the steps of a skill at whatever speed they play. Plain code, used by the page and by tools/hear.mjs.
   steps: [[{m, or?}, ...], ...] in the order they should sound. Feed it frames (t, P) from listenEar. result() may be asked at any time:
   {steps:[{t, keys:['right'|'faint'|'unsure'|'missed'|'']}], wrong:[{m,t,i}], upto, done, shift}
   How: what sounds together is gathered into "sounds", and the whole performance so far is laid against the printed steps in the way that fits best
   (each step may be left out, each sound may be something else). So one slip never throws off what follows.
   Nothing is called wrong or left out on a guess. A key whose lower octave sounds with it (the right hand in most skills) can hide inside that
   sound: when it is not clear it is faint, and accepted, unless another key clearly took its place. */
function listenFollow(steps,o={}){
 const YES=o.yes??.25,NO=o.no??.05,FAINT=o.faint??.1,NEAR=o.near??.8,EX=o.extra??.95,SURE=o.sure??.988,WIDE=o.wide??.13,N=steps.length;
 const TONES=[12,19,24,28,31,34,36],hist=[],sounds=[],prev=[new Float32Array(128),new Float32Array(128)],lastAt={};let now=0,lastStrong=0,best=null,stale=true,on=false,top=0,floor=0;const quiet=[],lv=[];
 /* hidden under its lower octave, or still ringing from the chord before */
 const covered=steps.map((q,i)=>q.map(x=>q.some(y=>y.m===x.m-12||y.or===x.m-12)||(q.length>1&&(steps[i-1]||[]).some(y=>y.m===x.m||y.or===x.m))));
 const around=(i,s)=>[i-1,i,i+1].flatMap(j=>(steps[j]||[]).flatMap(x=>x.or?[x.m+s,x.or+s]:[x.m+s]));
 /* a note of the chord itself, in another octave, is usually only its echo: never called wrong outright */
 const same=(i,m)=>steps[i].some(x=>(x.m-m)%12===0||(x.or&&(x.or-m)%12===0));
 const weight=p=>p>=SURE?1:p>=EX?.5:p>=NEAR?.15:.03;
 /* how well a sound fits a step: [score, what each key reached] */
 function fit(q,i,s){const P=q.P,st=steps[i],n=st.length,mine=new Set;let sum=0;const ps=st.map((x,k)=>{let p=P[x.m+s]||0;if(p>=FAINT)mine.add(x.m+s);if(x.or){const r=P[x.or+s]||0;if(r>=FAINT)mine.add(x.or+s);p=Math.max(p,r)}
    sum+=p>=YES?1:covered[i][k]?-.1+p:p>=NO?p*2-.1:-.5;return p});
  let bad=0;for(const[m,p]of q.keys)if(!mine.has(m)&&!tone(m,mine))bad+=weight(p);
  return[2*sum/n-Math.min(1.2,.45*bad),ps]}
 /* chords: how far each key's own pitch stands out of the sound just after the strike, [above its neighbours, below the loudest], in dB */
 const tall=(q,m)=>{if(!q.sp)return null;q.top??=Math.max(...q.sp);const k=(m-20)*3,v=q.sp,c=Math.max(v[k-1],v[k],v[k+1]);return[c-Math.max(Math.min(...v.slice(Math.max(0,k-5),k)),Math.min(...v.slice(k+1,k+6))),c-q.top]};
 const LOW=o.low??-27,UP=o.up??-20,PK=o.pk??10;
 const tone=(m,set)=>{for(const x of set)if(x!==m&&(TONES.includes(m-x)||m===x-12))return true;return false};
 const other=q=>.08+Math.min(1.1,.5*q.keys.reduce((a,[,p])=>a+weight(p),0));
 const SKIP=.9;
 /* one row of the table for each sound: R[i] = best score with the first i steps dealt with */
 function grow(s,S){const A=[{v:Array.from({length:N+1},(_,i)=>-SKIP*i-(s?.3:0)),b:Array(N+1).fill('s')}];
  for(let j=0;j<S.length;j++){const q=S[j];const u=A[j].v,v=[u[0]-other(q)],b=['x'];for(let i=1;i<=N;i++){const[f]=fit(q,i-1,s),m=u[i-1]+f,x=u[i]-other(q),k=v[i-1]-SKIP;v[i]=Math.max(m,x,k);b[i]=v[i]===m?'m':v[i]===x?'x':'s'}A.push({v,b})}return A}
 /* a room makes small noises too: only what is loud enough next to the playing counts */
 const heard=()=>on?sounds.filter(q=>q.closed&&(q.lv==null||q.lv>=.05*top)):[];
 function result(final){if(!stale&&best&&!final)return best;const S=heard();let top=null;for(const s of[0,-12,12]){const A=grow(s,S),v=A.at(-1).v;let i=N;if(!final||final==='stopped'){i=0;for(let k=1;k<=N;k++)if(v[k]>v[i]+1e-9)i=k}const sc=v[i];if(!top||sc>top.sc)top={s,A,i,sc}}
  const{s,A}=top,at=Array(N).fill(-1);let i=top.i,j=A.length-1;const upto=i;while(i>0||j>0){const w=A[j].b[i];if(w==='m'){at[i-1]=j-1;i--;j--}else if(w==='x'&&j>0)j--;else i--}
  const wrong=[],used=new Map;at.forEach((j,i)=>{if(j>=0)used.set(j,i)});
  const out=steps.map((st,i)=>{if(i>=upto)return{t:null,keys:st.map(()=>'')};const j=at[i];if(j>=0){const[,ps]=fit(S[j],i,s),some=ps.some(p=>p>=YES);return{t:S[j].t,ps,keys:ps.map((p,k)=>{const r=p>=YES||(p>=FAINT&&some)?'right':covered[i][k]?'faint':p<NO&&some?'missed':'unsure';if(st.length<5||!some)return r;
     const x=st[k],h=[x.m,x.or].filter(Boolean).map(m=>tall(S[j],m+s)).sort((a,b)=>b?.[1]-a?.[1])[0];if(!h)return r;
     if(h[1]<LOW&&h[0]<8)return p<FAINT||h[1]<LOW-3?'missed':'unsure';return r==='missed'||r==='unsure'?h[1]>-24&&h[0]>=6?'right':'unsure':r})}}
   /* no sound of its own: was there any sign of it between its neighbours? */
   let a=i-1,b=i+1;while(a>=0&&at[a]<0)a--;while(b<N&&at[b]<0)b++;const ta=a>=0?S[at[a]].t+.06:-1,tb=b<N?S[at[b]].t-.03:now,ps=st.map(x=>{let p=0;for(const[t,P]of hist)if(t>ta&&t<tb)p=Math.max(p,P[x.m+s]||0,x.or?P[x.or+s]||0:0);return p});
   return{t:null,ps,keys:ps.map(p=>p>=NO?'unsure':'missed')}});
  S.forEach((q,j)=>{const i=used.get(j),mine=new Set;if(i!=null)steps[i].forEach(x=>{[x.m,x.or].forEach(m=>{if(m&&(q.P[m+s]||0)>=FAINT)mine.add(m+s)})});
   const by=k=>i==null?[]:steps[i].filter((x,j)=>out[i].keys[j]===k).map(x=>x.m+s),gone=[...by('missed'),...by('unsure')],dim=by('faint'),strong=q.keys.filter(([,p])=>p>=NEAR).map(k=>k[0]);
   let w=i;if(w==null){w=0;used.forEach((a,b)=>{if(b<j)w=Math.max(w,a+1)})}w=Math.min(w,N-1);const local=around(w,s),back=used.get(j-1);
   for(const[m,p]of q.keys){if(mine.has(m)||(i!=null&&local.includes(m)))continue;
    if(i==null&&back!=null&&q.t-S[j-1].t<.35&&steps[back].some(x=>x.m+s===m||x.or+s===m))continue;       // the same key again at once: only its own sound
    if(i!=null&&!local.some(x=>Math.abs(x-m)<=6))continue;                                                    // slips land near the right key; this is an overtone
    const near=g=>g.some(x=>Math.abs(x-m)<=4),t=tone(m,mine)||tone(m,new Set(strong.filter(x=>x<m)));
    const h=i!=null&&steps[i].length>4?tall(q,m):null;if(h&&h[0]<5)continue;if(h&&p>=(o.pw??.25)&&h[0]>=PK&&h[1]>=UP&&!(t&&(tone(m,mine)||p>(o.pt??2)))){wrong.push({m,p,t:q.t,i:w,sure:!same(w,m)&&(near(gone)||near(dim)||p>=.9)});continue}
    if(near(gone)?p<(t?EX:NEAR):near(dim)?p<(o.dim??.985)||(t&&p<.995):t||p<SURE)continue;wrong.push({m,p,t:q.t,i:w,sure:!same(w,m)&&(i==null||near(gone)||near(dim))})}});
  let n=0,z=0;out.forEach((r,i)=>r.keys.forEach((k,x)=>{if(k&&covered[i][x]){n++;z+=k==='faint'}}));
  /* the same note in another octave, over a step where everything was heard: an overtone, not a doubt */
  stale=false;return best={steps:out,wrong:wrong.filter(w=>w.sure||!same(w.i,w.m)||!out[w.i].keys.every(k=>k==='right'||k==='faint')),upto,done:upto===N&&at[N-1]>=0,shift:s,onehand:n>2&&z/n>.6}}
 function closeUp(t){const q=sounds.at(-1);if(!q||q.closed||t-q.t<WIDE+.06)return;q.closed=true;stale=true;if(lv.length){q.lv=Math.max(0,...lv.filter(x=>x[0]>=q.t-.03&&x[0]<=q.t+WIDE).map(x=>x[1]));if(!on&&q.lv>6*floor&&q.keys.some(k=>k[1]>=.5)){on=true;lastStrong=q.t}if(on)top=Math.max(top,q.lv)}else on=true;
  for(const[u,P]of hist)if(u>=q.t-.05&&u<=q.t+WIDE)for(let m=24;m<104;m++)if(P[m]>(q.P[m]||0))q.P[m]=P[m]}
 return{result,sounds,heard,over(){const q=now-lastStrong;return on&&(result().done?q>1.5:q>6)},get quiet(){return now-lastStrong},get started(){return on},
  frame(t,P,level,sp){now=t;if(sp)for(const q of sounds.slice(-2))if(t>q.t+.17&&t<q.t+.37){q.sp=q.sp?q.sp.map((v,k)=>Math.max(v,sp[k])):Array.from(sp);q.top=null;stale=true}if(level!=null){lv.push([t,level]);if(!on){quiet.push(level);if(quiet.length>300)quiet.shift();if(quiet.length%10==0||!floor)floor=Math.max(1e-7,quiet.slice().sort((a,b)=>a-b)[quiet.length>>1])}else if(lv.length>100)lv.shift()}hist.push([t,Float32Array.from(P)]);const one=prev[1],two=prev[0],at=t-.01;
   for(let m=24;m<104;m++)if(one[m]>=YES&&one[m]>=two[m]&&one[m]>P[m]&&!(at-lastAt[m]<.09)){lastAt[m]=at;let q=sounds.at(-1);if(one[m]>=.5&&(!on||level==null||level>=.05*top))lastStrong=t;
     if(!q||at-q.t>WIDE){if(q)closeUp(1e9);q={t:at,keys:[],P:{}};sounds.push(q)}q.keys.push([m,one[m]])}
   prev[0]=one;prev[1]=Float32Array.from(P);closeUp(t)},
  end(why='done'){closeUp(1e9);return result(why)}}}
