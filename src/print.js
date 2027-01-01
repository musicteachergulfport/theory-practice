/* ---------- Printed test, answer key and ear training script ---------- */
const P_=(x,w='')=>`<span class="bl ${w}">${x||''}</span>`;
const pInstr=(s)=>(s.pinstr||s.instr)+` <span class="pp">(${s.pts} point${s.pts>1?'s':''})</span>`;
function pRow(items,key,under,last){return`<div class="prow">${items.map((it,i)=>{const prev=items[i-1],clef=!prev||prev.clef!==it.clef;return`<div class="pc">${it.cell({clef:clef||undefined,...(clef?{}:{clef:false}),w:clef?112:88,end:i===items.length-1})}<div class="un">${under(it)}</div></div>`}).join('')}</div>`}
function pSection(s,key){const A=(it,i=0)=>key?it.ansT[i]:'';let b='';const k=s.kind;
 if(s.part==='ear'){b=`<div class="ear">${s.items.map(it=>{const o=it.opts;if(key)return`<p><b>${it.tag||'A'}.</b> Play: ${it.script}. <b class="an">Answer: ${o[it.ans]}</b></p>`;return`<span class="ei">${it.tag||'A'}. ${k==='hl'?P_():o.map(x=>`${x}${P_('','s')}`).join(' ')}</span>`}).join('')}</div>`}
 else if(k==='names'||k==='triName')b=pRow(s.items,key,it=>P_(A(it)));
 else if(k==='intervals')b=pRow(s.items,key,it=>P_(A(it)));
 else if(k==='keyId')b=pRow(s.items,key,it=>P_(A(it),'s')+' '+it.suf);
 else if(['noteWrite','keyWrite','triWrite','scaleWrite','drawInt'].includes(k))b=`<div class="pg g2 ${k}">${s.items.map(it=>`<div><div class="lab">${it.prompt}</div>${key?it.key():it.blank()}</div>`).join('')}</div>`;
 else if(k==='triId'||k==='scaleId')b=s.items.map(it=>`<div class="pid"><div class="lab">${it.prompt}</div><div class="po ${k}">${it.opts.map((o,i)=>`<span class="${key&&i===it.ans?'circ':''}">${o}</span>`).join('')}</div></div>`).join('');
 else if(k==='triSpell'||k==='scaleName')b=`<div class="pg g${k==='triSpell'?2:1}">${s.items.map(it=>`<div class="sp">${it.prompt}: ${it.slots.map((_,i)=>P_(A(it,i),'m')).join(' ')}</div>`).join('')}</div>`;
 else if(k==='bars')b=s.items.map(it=>key?it.keyT():`<span class="rhy wide">${tsSvg(it.ts)}${it.toks.map(t=>tok(t,{pad:10})).join('')}${barSvg(1)}</span>`).join('');
 else if(k==='missNote'||k==='missRest')b=`<div class="rhy gaprow">${tsSvg(s.ts)}${s.items.map((it,j)=>it.m.map((t,i)=>i===it.at?`<span class="gp">${key?tok(it.a,{cls:'ans'}):svg(34,68,'')}<i>↑</i></span>`:tok(t,{pad:9})).join('')+barSvg(j===s.items.length-1)).join('')}</div>`;
 else if(k==='timesig')b=s.items.map(it=>`<div class="tsr"><span class="tsb">${key?tsSvg(it.ansT[0]):''}</span>${it.wide()}</div>`).join('');
 else if(k==='beats')b=`<div class="pg g2">${s.items.map(it=>`<div class="beq">${it.eq}${P_(key?(it.ans[0].note?tok(it.ans[0].note,{cls:'ans'}):it.ansT[0]):'')}</div>`).join('')}</div>`;
 else if(k==='symbols')b=`<div class="pg g3">${s.items.map(it=>`<div class="sbx"><span class="bx">${key?SYM[it.k].s():''}</span>${cap(it.symName)}</div>`).join('')}</div>`;
 else if(k==='match'){const m=s.items[0],L=i=>String.fromCharCode(65+i);b=`<div class="pm"><div>${m.left.map((t,i)=>`<p>${L(i)}. ${t.t}</p>`).join('')}</div><div>${m.right.map(x=>`<p class="df">${P_(key?L(m.left.indexOf(x.t)):'','s')}<span>${esc(x.say)}</span></p>`).join('')}</div></div>`}
 else if(k==='find')b=s.items.map(it=>`<div class="pf"><div class="fcap">${it.p.cap}</div>${it.draw(key?it.p.terms.map((t,i)=>[it.good(t),String.fromCharCode(65+i)]):[],'ans')}<div class="ft">${it.p.terms.map((t,i)=>`<span>${String.fromCharCode(65+i)}. ${t}</span>`).join('')}</div></div>`).join('');
 return`<section class="ps s-${k}"><div class="pi">${s.num}. ${pInstr(s)}</div>${b}</section>`}
function printDoc(form,key){const t=buildTest(form),e=t.secs.filter(s=>s.part==='ear'),w=t.secs.filter(s=>s.part!=='ear');
 return`<article class="paper ${key?'akey':''}"><header><div><h1>Grade 6 Theory Practice Test</h1><p>${key?'<b>Answer key and ear training script</b>':'Written Theory and Ear Training'} &nbsp; Form ${form}</p></div>${key?'':`<div class="nm"><p>Name ${P_('','l')}</p><p>Score ${P_('','m')}</p></div>`}</header>
 <h2>SECTION I. EAR TRAINING (10 points total)</h2>${key?'<p class="hint">Play each example twice. Numbers show the octave, and C4 is middle C.</p>':''}${e.map(s=>pSection(s,key)).join('')}<h2>SECTION II. WRITTEN THEORY (90 points total)</h2>${w.map(s=>pSection(s,key)).join('')}</article>`}
