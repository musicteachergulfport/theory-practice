/* The chord progressions, played the way people play: slow pauses, hands not quite together, rolled chords, held notes, other chords than asked for.
   Runs the same stopping rule as the page. Usage: chords.mjs <folder with the solo practice app's player/piano> [takes per kind] [part k/n] [settings as JSON] */
import fs from 'fs';import{sim}from'./sim.mjs';
const[,,bank,per=8,part='0/1',opt='{}']=process.argv,[K,OF]=part.split('/').map(Number),C=process.env.HEAR_CACHE||'/tmp/hear',{X,M,SR,rng,render}=sim(bank,C);
/* kind: [asked, played, what should come back] */
const KIND={six:['6','6','right'],sixfive:['65','65','right'],full65:['65','full','right'],'65 for 6':['6','65','slip'],'full 65 for 6':['6','full','slip'],'6 for 65':['65','6','slip'],wrong:[0,0,'slip'],leftout:[0,0,'slip'],rolled:[0,0,'right'],short:[0,0,'slip'],restart:[0,0,'slip']};
const jobs=Object.keys(KIND).flatMap((k,a)=>Array.from({length:per},(_,n)=>[k,n,a*1000+n])),sum={},bad=[];
jobs.forEach(([kind,n,id],at)=>{if(at%OF!==K)return;const seed=id*7919+5,rnd=rng(seed),pick=a=>a[Math.floor(rnd()*a.length)],gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());let[ask,did,want]=KIND[kind];if(!ask){ask=did=pick(['6','65'])}
 const key=pick(X.KEYLIST),steps=X.SKILLSET.prog.make(key,'B',ask),hands=f=>X.SKILLSET.prog.make(key,'B',f).map(s=>s.n.map(x=>({...x}))),play=hands(did==='full'?'65':did);
 if(did==='full'||(did==='65'&&0)){const six=hands('6')[1];six.forEach(x=>{if(!play[1].some(y=>y.m===x.m))play[1].push(x)})}
 let plant=null,seq=play.map(a=>a.map(x=>({...x})));const i=Math.floor(rnd()*3);
 if(kind==='wrong'){const all=new Set(play.flat().map(x=>x.m).concat(hands('65')[1].map(x=>x.m),hands('6')[1].map(x=>x.m))),x=pick(seq[i]),a=[1,-1,2,-2].map(d=>x.m+d).filter(m=>!all.has(m));const m=pick(a);plant=[i,x.m,m];x.m=m}
 if(kind==='leftout'){const L=seq[i].filter(x=>x.h==='L'),x=pick(L);plant=[i,x.m];seq[i]=seq[i].filter(y=>y!==x)}
 if(kind==='short')seq=seq.slice(0,1+Math.floor(rnd()*2));if(kind==='restart')seq=[seq[0],...seq];
 const gap=pick([.8,1.2,1.8,2.6,3.4]),apart=rnd()<.5?gs()*.035:gs()*.012,roll=kind==='rolled'?.03+rnd()*.05:0,pedal=rnd()<.25,hold=pick([.6,.95,1.03]);let t=1.2+rnd();const keys=[];
 for(const a of seq){const v=.4+rnd()*.42,o=a.map(x=>x.m).sort((p,q)=>p-q);for(const x of a)keys.push({m:x.m,t:t+Math.max(-.02,Math.min(.02,gs()*.008))+(x.h==='R'?Math.max(-.09,Math.min(.09,apart)):0)+roll*o.indexOf(x.m),v:Math.max(.3,v+gs()*.07+(x.h==='R'?.04:0)),d:Math.min(4,gap*hold)+(pedal?.5:0)});t+=gap*(1+gs()*.12)}
 const room={cents:-30+rnd()*50,wet:.05+rnd()*.15,hp:70+rnd()*130,noise:.01+rnd()*.05,colour:[0,1,2].map(()=>[150*2**(rnd()*4),-9+rnd()*18,.8+rnd()])},f=`${C}/c2-${seed}.json`;let fr;if(process.env.ONLY&&!fs.existsSync(f))return;
 if(fs.existsSync(f))fr=JSON.parse(fs.readFileSync(f));else{const y0=render(keys,rnd,room),y=new Float32Array(y0.length+SR*4);y.set(y0);for(let i=y0.length;i<y.length;i++)y[i]=.015*room.noise*gs();fr=[];const ear=X.listenEar(M,SR,(t,P,l,lv,sp)=>{const q=[];const z=fr.length%3?undefined:Buffer.from(Uint8Array.from(sp,v=>Math.max(0,Math.min(255,Math.round(200+20*Math.log10(v+1e-9)*1.6))))).toString('base64');for(let m=24;m<104;m++)if(P[m]>.01)q.push(m,+P[m].toFixed(4));fr.push([+t.toFixed(3),q,+lv.toPrecision(3),z])});for(let i=0;i<y.length;i+=512)ear.push(y.subarray(i,i+512));fs.writeFileSync(f,JSON.stringify(fr))}
 const F=X.listenChords(steps.map(s=>s.n),JSON.parse(opt)),P=new Float32Array(128),last=Math.max(...keys.map(k=>k.t));let stop=null;
 for(const[t,q,lv,z]of fr){P.fill(0);for(let j=0;j<q.length;j+=2)P[q[j]]=q[j+1];F.frame(t,P,lv,z&&Array.from(Buffer.from(z,'base64'),v=>v/1.6));if(F.over()){stop=t;break}}
 const r=F.end(),v=X.verdictOf(r),early=stop&&stop<last+.05,a=(sum[kind]??={});a[v]=(a[v]||0)+1;if(early)a.EARLY=(a.EARLY||0)+1;
 if(v!==want||early)bad.push(`${kind} #${n} ${key.k}${key.q} ask ${ask} gap ${gap} hold ${hold} ${pedal?'pedal ':''}${roll?'roll ':''}apart ${apart.toFixed(3)} ${plant?'plant '+plant:''} -> ${v}${early?' EARLY '+stop.toFixed(1)+'<'+last.toFixed(1):''} | ${r.steps.map((s,i)=>s.keys.map((k,j)=>k==='right'?'':steps[i].n[j].m+k).filter(Boolean).join(',')).join(' / ')} | wrong ${JSON.stringify(r.wrong.map(w=>[w.i,w.m,+w.p.toFixed(2),w.sure?1:0]))} sounds ${F.heard().map(q=>(q.t).toFixed(2)).join(' ')} played ${[...new Set(keys.map(k=>k.t.toFixed(1)))].join(' ')}`)});
fs.writeFileSync(`${C}/cres-${K}.json`,JSON.stringify({sum,bad}));
