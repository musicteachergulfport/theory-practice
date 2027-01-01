/* The Grade 6 technical exam: what is asked, one try at the piano, and the points. No screens in here. */
/* skill, points each, [major, minor] asked */
const PARTS=[['five',3,[3,2]],['octave',2,[3,0]],['triad',4,[3,3]],['prog',4,[3,2]],['arp',5,[3,2]]],TECH=10,MINUTES=5,ALLOWED={octave:['F','C','G','D','A','E','B']};
const PARTN={five:'Five-note scales',octave:'One-octave scales',triad:'Triads',prog:'Chord progressions',arp:'Arpeggios'};
const keysFor=s=>KEYLIST.filter(k=>!SKILLSET[s].majorOnly||(k.q==='M'&&ALLOWED[s].includes(k.k)));
const mix=(a,R=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* like the judge: a few keys from each category, never all of them */
function pickTest(R=Math.random){return PARTS.flatMap(([skill,pts,[M,m]])=>{const ks=keysFor(skill),hands=skill==='octave'?mix(['B','R','L'],R):[];return mix([...mix(ks.filter(k=>k.q==='M'),R).slice(0,M),...mix(ks.filter(k=>k.q==='m'),R).slice(0,m)],R).map((key,i)=>({skill,key,pts,hand:hands[i]||'B',form:''}))})}
/* one try: fed with what the microphone hears, it says when the playing is over and what it was.
   restart: the student slipped, started over without waiting, and the last run was right. */
function oneTry(item){const steps=SKILLSET[item.skill].make(item.key,item.hand,item.form),st=steps.map(s=>s.n),chords=item.skill==='triad'||item.skill==='prog',mk=()=>chords?listenChords(st):listenFollow(st),fr=[];let F=mk(),t0=null,now=0;
 const last=()=>{const h=F.heard().at(-1);return h?h.last??h.t:null},judge=(F,ok)=>F.end(!chords&&F.result().done?'done':'stopped');
 return{item,steps,chords,get count(){return F.heard().length},get started(){return chords?F.heard().length>0:F.started},get now(){return now},get quiet(){const t=last();return t==null?now:now-t},
  frame(f){t0??=f.t;now=f.t-t0;const g={t:now,P:f.P,level:f.level,sp:f.sp};fr.push(g);F.frame(g.t,g.P,g.level,g.sp)},
  over(){return F.over()||(!chords&&F.started&&F.quiet>3.5)},
  end(){let res=judge(F),v=verdictOf(res),follow=F,from=0,again=false;
   if(v==='slip'){const H=F.heard(),N=steps.length,first=H[0]?.t??0;for(let i=H.length-1;i>0;i--){const n=H.length-i;if(n<N*.8||n>N*1.3+1)continue;const G=mk(),t=H[i].t,lead=chords?[]:fr.filter(f=>f.t<Math.min(1,first-.1)),cut=t-(chords?.6:.1),off=lead.length?lead.at(-1).t+.01-cut:-cut;
     for(const f of lead)G.frame(f.t,f.P,f.level,f.sp);for(const f of fr)if(f.t>=cut)G.frame(f.t+off,f.P,f.level,f.sp);const r=judge(G);if(verdictOf(r)==='right'||(!chords&&nearly(r))){res=r;v='right';follow=G;from=off;again=true;break}}}
   const at=from?fr.map(f=>({t:f.t+from,P:f.P})):fr;
   return{verdict:v,again,item,skill:item.skill,key:item.key,hand:item.hand,form:item.form,steps,chords,res,follow,how:v==='right'&&!chords?control(res,st,at):null}}}}
/* a whole scale or arpeggio after a fresh start, with a single note too blended to be sure of */
const nearly=r=>verdictOf(r)==='again'&&!r.wrong.length&&!r.onehand&&r.steps.every(s=>s.t)&&r.steps.flatMap(s=>s.keys).filter(k=>k==='unsure').length===1;
/* technique, as far as a microphone can judge it: how steady the notes are, and how well two hands land together. Each 0 to 1. */
const slope=(x,good,bad)=>Math.max(0,Math.min(1,(bad-x)/(bad-good)));
function control(r,st,fr){const on=[],gap=[];let j=0;r.steps.forEach((s,i)=>{if(s.t==null)return;on.push(s.t);if(st[i].length<2)return;while(j<fr.length&&fr[j].t<s.t-.14)j++;const b=st[i].map(()=>[0,0]);for(let k=j;k<fr.length&&fr[k].t<s.t+.14;k++)st[i].forEach((x,n)=>{const p=fr[k].P[x.m+r.shift];if(p>b[n][0])b[n]=[p,fr[k].t]});if(b[0][0]>.3&&b[1][0]>.3)gap.push(Math.abs(b[1][1]-b[0][1]))});
 const io=on.slice(1).map((t,i)=>t-on[i]),mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],off=io.map((v,i)=>Math.abs(Math.log(v/mid(io.slice(Math.max(0,i-2),i+3))))),mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 return{steady:io.length>3?slope(mean(off),.15,.45):null,together:gap.length>=3?slope(mean(gap),.045,.14):null}}
/* the exam as it goes: whose turn, which try, how many points */
function newExam(items){return{items:items.map(it=>({...it,tries:0,unsure:0,got:null,log:[]})),at:0,used:0}}
/* takes the outcome of one try; answers 'right', 'retry', 'unsure', 'spent' (no points left) or 'unheard' (could not be judged, so it is left out of the score) */
function mark(x,o){x.log.push(o);if(o.verdict==='again'){if(++x.unsure<3)return'unsure';x.got=null;x.unheard=true;return'unheard'}
 x.tries++;if(o.verdict==='right'){if(o.again)x.tries++;x.got=Math.max(0,x.pts-x.tries+1);return'right'}if(x.tries>=x.pts){x.got=0;return'spent'}return'retry'}
function tally(E){const rows=PARTS.map(([skill])=>{const a=E.items.filter(x=>x.skill===skill),b=a.filter(x=>!x.unheard);return{skill,n:PARTN[skill],got:b.reduce((s,x)=>s+(x.got||0),0),of:b.reduce((s,x)=>s+x.pts,0),items:a}});
 const how=E.items.filter(x=>x.got>0).map(x=>x.log.at(-1).how).filter(Boolean),avg=k=>{const a=how.map(h=>h[k]).filter(v=>v!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null},steady=avg('steady'),together=avg('together'),seen=Math.min(1,how.length/3);
 const tech=Math.round(seen*TECH/2*((steady??0)+(together??steady??0))),got=rows.reduce((s,r)=>s+r.got,0)+tech,of=rows.reduce((s,r)=>s+r.of,0)+TECH;return{rows,tech,steady,together,got,of,pct:Math.round(100*got/of)}}
