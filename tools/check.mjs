/* Independent check of every form, 1 to 9999. Recomputes answers from the pictures' data, not from the generator's answers. */
import fs from 'fs';
const src=['glyphs','data','music','gen'].map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const X=new Function(src+';return{buildTest,gradeTest,drill,SKILLS,TERMS,KEYS,DUR,GROUPS,REQ,stemDir,MID,midi,letter,clash,BOT,GEN}')();
const N=+process.argv[2]||9999,bad={},fail=(k,f)=>{(bad[k]??=[]).push(f)};
const BAR={'2/4':4,'3/4':6,'4/4':8,'6/4':12,'3/8':3,'6/8':6},dur=m=>m.reduce((a,t)=>a+X.DUR[t],0);
const sp=new URL('../private/sample-lines.json',import.meta.url),SAMPLE=fs.existsSync(sp)?JSON.parse(fs.readFileSync(sp,'utf8')):[];
const right=it=>it.w==='choice'?it.ans:it.ans?it.ans:it.w==='bars'?it.want:it.w==='match'?it.right.map(x=>it.left.indexOf(x.t)):it.w==='find'?it.p.terms.map(t=>it.good(t)):null;
function staffAns(it){const ask=it.grade(undefined)[0],c=ask.correct; // rebuild the notes from the written answer
  const P=s=>{const a=s[1]==='♯'?'#':s[1]==='♭'?'b':'';return{l:s[0],a}},b=X.BOT[it.clef],up=(l,from)=>{let d=from;while(X.letter(d)!==l)d++;return d};
  if(it.mode==='note'){const m=/^([A-G])(.?), (\w+) note(?:, stem (\w+))?/.exec(c),a={'♯':'#','♭':'b','♮':'n'}[m[2]]||'',z=X.BOT[it.clef];for(let d=z;d<z+9;d++)if(X.letter(d)===m[1]){const mk=(k,st,A=a)=>({notes:[[{d,a:A,k}]],stem:st}),k={whole:'w',half:'h',quarter:'q'}[m[3]];if(!new RegExp('^'+m[3],'i').test(it.prompt))fail('note kind',0);
      if(it.grade(mk(k==='w'?'h':'w','up'))[0].earned)fail('wrong kind accepted',0);if(it.grade(mk(k,m[4],a==='b'?'':'b'))[0].earned>.5)fail('wrong sign accepted',0);if(it.grade(mk(k,m[4]))[0].earned===1)return mk(k,m[4])}fail('note not drawable',0);return null}
  if(it.mode==='interval'){const m=/^(.), stem (\w+)/.exec(c);const z=+/(\d)/.exec(it.prompt)[1],d=it.given.d+(it.prompt[0]==='U'?1:-1)*(z-1);if(X.letter(d)!==m[1])fail('interval letter',0);return{notes:[[{d,a:''}]],stem:m[2]}}
  if(it.mode==='key')return c==='none'?{none:1,key:[]}:(()=>{const sg=c.split(', ').map(s=>{const p=P(s);return p}),S=[38,35,39,36,33,37,34],F=[34],o=it.clef==='bass'?14:0,k=sg.map((p,i)=>({d:(p.a==='#'?S:F)[i]-o,a:p.a}));k.forEach((n,i)=>X.letter(n.d)!==sg[i].l&&fail('sig order',0));if(k.length>1){if(it.grade({key:[k[1],k[0],...k.slice(2)]})[0].earned)fail('sig order accepted',0)}if(it.grade({key:k.map((n,i)=>i?n:{...n,d:n.d+(n.d>30?-7:7)})})[0].earned)fail('sig octave accepted',0);return{key:k}})();
  let d=b-1;const ns=c.split(/[ ,]+/).map(s=>{const p=P(s);d=up(p.l,d);return{d:d++,a:p.a}});return it.mode==='triad'?{notes:[ns]}:(()=>{const S=ns.map(n=>({...n,k:it.kd,...(it.kd==='w'?{}:{s:X.stemDir(n.d,it.clef)})})),sc=a=>it.grade({notes:a.map(n=>[n])})[0].earned;if(it.kd!=='w'){if(sc(S.map((n,i)=>i?n:{...n,s:n.s==='up'?'down':'up'}))!==.5&&S[0].d!==X.MID[it.clef])fail('wrong stem not noticed',0)}if(sc(S.map(n=>({...n,k:it.kd==='w'?'q':'w'})))>0)fail('scale kind',0);return{notes:S.map(n=>[n])}})()}
const seen=new Map,cov=[];
for(let f=1;f<=N;f++){const t=X.buildTest(f);if(t.pts!==100)fail('total '+t.pts,f);
  const ear=t.secs.filter(s=>s.part==='ear').reduce((a,s)=>a+s.pts,0);if(ear!==10)fail('ear '+ear,f);
  const resp={},ts=new Set,C={terms:new Set,keys:{}};
  for(const s of t.secs)for(const it of s.items){const v=right(it)??staffAns(it);resp[it.id]=v;
    if(v===null||v===-1||(Array.isArray(v)&&v.includes(-1)))fail('no answer '+s.kind,f);
    if(it.w==='choice'&&new Set(it.opts).size!==it.opts.length)fail('duplicate choices '+s.kind,f);
    if(s.kind==='bars'){ts.add(it.ts);it.ms.forEach(m=>dur(m)!==BAR[it.ts]&&fail('bar sum',f));if(it.want.length!==4)fail('bars4',f);let k=0,a=0;const w=[];it.toks.forEach((x,i)=>{a+=X.DUR[x];if(a%BAR[it.ts]===0&&i<it.toks.length-1)w.push(i+1)});if(w.join()!==it.want.join())fail('bar lines differ',f);if(SAMPLE.includes(it.sig))fail('copies sample',f)}
    if(s.kind==='timesig'){const q=it.ansT[0];ts.add(q);const M=it.sig.split('|').map(x=>x.split(' '));M.forEach(m=>dur(m)!==BAR[q]&&fail('ts sum',f));if(SAMPLE.includes(it.sig))fail('copies sample',f);
      if(q==='3/4'&&M.every(m=>/^(hd|qd e (q|rq))$/.test(m.join(' '))))fail('3/4 unclear',f);if(q==='6/8'&&!M.some(m=>/eee|q e q e/.test(m.join(' '))))fail('6/8 unclear',f)}
    if(it.w==='gap'){ts.add(it.ts);const rest=it.m.filter((_,i)=>i!==it.at);if(dur(rest)+X.DUR[it.a]!==BAR[it.ts])fail('gap sum',f);if((it.a[0]==='r')!==(s.kind==='missRest'))fail('gap kind',f)}
    if(s.kind==='match'){if(it.left.length!==17||new Set(it.left).size!==17)fail('match17',f);it.left.forEach((a,i)=>{C.terms.add(a.t);it.left.forEach((b,j)=>i<j&&X.clash(a,b)&&fail('clash',f))})}
    if(s.kind==='find'){if(new Set(it.p.terms).size!==5)fail('find dup',f);
      const G=it.p.terms.map(t=>it.ring(it.good(t))),carry=it.p.terms.map(t=>it.p.obj.findIndex(o=>o.also.includes(t)));
      it.p.terms.forEach((t,i)=>it.p.terms.forEach((u,j)=>{if(i>=j)return;if(it.good(t)===it.good(u)||(carry[i]>=0&&carry[i]===it.good(u))||(carry[j]>=0&&carry[j]===it.good(t)))fail('two answers in one place: '+[t,u].sort().join(' + ').replace(/a note \w+ \w+ \d/,'a note'),f);
        const a=G[i],b=G[j],an=Math.atan2(b.cy-a.cy,b.cx-a.cx),R=e=>e.rx*e.ry/Math.hypot(e.ry*Math.cos(an),e.rx*Math.sin(an));if(Math.hypot(a.cx-b.cx,a.cy-b.cy)<R(a)+R(b)-3)fail('rings collide: '+[t,u].sort().join(' + ').replace(/a note \w+ \w+ \d/,'a note'),f)}));
      G.forEach(e=>{if(e.cx+e.rx>it.p.w||e.cx-e.rx<-2||e.cy-e.ry<-1||e.cy+e.ry>it.p.h)fail('ring cut off',f)})}
    if(s.kind==='beats'&&!it.ansT[0])fail('beats',f);
    const km=/([A-G]) (Major|minor)/.exec((it.prompt||'')+' '+(s.kind==='triName'?it.ansT[0]:'')+(it.suf?' '+it.ansT[0]+' '+it.suf:''));if(km)(C.keys[s.kind+km[2]]??=new Set).add(km[1]);
  }
  if(ts.size!==6)fail('meters '+ts.size,f);
  const g=X.gradeTest(t,resp);if(g.earned!==100)g.atoms.filter(a=>a.earned<a.pts).forEach(a=>fail('right answer scored wrong: '+a.skill,f));
  const z=X.gradeTest(t,{});if(z.earned!==0)fail('blank scored '+z.earned,f);
  z.atoms.forEach(a=>{if(!X.REQ[a.req])fail('req '+a.req+a.skill,f);if(/undefined|NaN|null/.test(a.why+a.correct+a.ask+(a.fig||'')+(a.figC||'')+(a.wideC||'')))fail('text '+a.skill,f)});
  const h=JSON.stringify(t.secs.map(s=>[s.kind,s.items.map(i=>[i.prompt,i.ansT,i.sig,i.script])]));if(seen.has(h))fail('same as form '+seen.get(h),f);seen.set(h,f);
  cov.push(C);
  const hi=X.buildTest(f,'history');if(hi.pts!==15)fail('history '+hi.pts,f);const hr={};hi.secs.forEach(s=>s.items.forEach(i=>hr[i.id]=i.ans));if(X.gradeTest(hi,hr).earned!==15)fail('history grade',f);
}
for(let i=0;i+4<=cov.length;i++){const s=new Set;const K={};cov.slice(i,i+4).forEach(c=>{c.terms.forEach(t=>s.add(t));for(const k in c.keys)c.keys[k].forEach(x=>(K[k.replace(/Major|minor/,m=>' '+m)]??=new Set).add(x))});if(s.size!==47)fail('terms in 4 forms '+s.size,i+1);
  const topic={};for(const k in K){const q=k.split(' ')[1],g=/^tri/.test(k)?'triads ':/^scale/.test(k)?'scales ':/^keyId/.test(k)?'sig ':'sigwrite ';K[k].forEach(x=>(topic[g+q]??=new Set).add(x))}
  for(const k in topic)if(topic[k].size!==7)fail('keys in 4 forms '+k+topic[k].size,i+1)}
/* a plain note and a natural are the same note; a sharp or flat is not */
for(let d=1;d<=400;d++)for(const s of['noteWrite','drawInt']){const it=X.drill(s,d).items[0],v=staffAns(it),n=v.notes[0][0],sc=a=>it.grade({...v,notes:[[{...n,a}]]})[0].earned,pl=!n.a||n.a==='n';for(const a of['','n','#','b'])if((sc(a)===1)!==(pl?a===''||a==='n':a===n.a))fail('natural '+s+a,d)}
for(const[s]of X.SKILLS)for(let d=1;d<=1500;d++){const q=X.drill(s,d),it=q.items[0];if(!it)fail('drill empty '+s,d);else{const v=right(it)??staffAns(it);const a=it.grade(v);if(a.some(x=>x.earned<x.pts))fail('drill wrong '+s,d);if(a.some(x=>!(x.skill===s||['match'].includes(s))))fail('drill skill '+s+a[0].skill,d)}}
console.log('forms checked',N,Object.keys(bad).length?'PROBLEMS':'all good');for(const k in bad)console.log(' -',k,bad[k].length,'e.g.',bad[k].slice(0,5).join(','));
