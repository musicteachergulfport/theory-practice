/* ---------- Saved on this device only ---------- */
const store={get(k,d){try{return JSON.parse(localStorage.getItem('g6t.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('g6t.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('g6t.'+k)}catch{}}};
const $=(s,e=document)=>e.querySelector(s),app=$('#app'),pad=$('#pad');
let T=null,at=0,act=null,tool={},drillState=null,lastResult=null;
const on={};                                       // click actions by name
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,...x]=b.dataset.a.split(':');on[a]?.(...x,b)});
const btn=(a,label,c='')=>`<button type="button" class="${c}" data-a="${a}">${label}</button>`;
const nextForm=()=>{let f=store.get('form');f=f?f%9999+1:1+Math.floor(Math.random()*9999);store.set('form',f);return f};
const teacher=()=>store.get('teacher',''),fmtPhone=p=>p.length===10?`(${p.slice(0,3)}) ${p.slice(3,6)}-${p.slice(6)}`:p;
{const m=/^#t=(\d{10})$/.exec(location.hash);if(m){store.set('teacher',m[1]);history.replaceState(null,'',location.pathname+location.search)}}
function view(html,top=true){Sound.stop();app.innerHTML=html;if(top){scrollTo(0,0);const h=$('h1',app);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
const stateOf=k=>{const h=store.get('skill',{})[k]||[];if(!h.length)return 0;return h.length>=5&&h.reduce((a,b)=>a+b,0)/h.length>=.85?2:1};
const STATE=['Not started','Getting there','Solid'];
function record(atoms){const s=store.get('skill',{});atoms.forEach(a=>{(s[a.skill]??=[]).push(a.earned/a.pts);s[a.skill]=s[a.skill].slice(-8)});store.set('skill',s)}

/* ---------- Home: every skill is a note on a staff ---------- */
const STEP=[3,5,4,6,2,5,3,1,4,6];
function skillNote(k,i){const st=stateOf(k),y=66-STEP[i%STEP.length]*5,up=STEP[i%STEP.length]<4,w=100;let s='';
  const x=44,h=['whole','half','black'][st],nw=st?11.8:16.9;s+=`<g class="n${st}">${gl(h,x,y)}${st?(up?ln(x+nw-.6,y-1.6,x+nw-.6,y-35,1.6):ln(x+.6,y+1.6,x+.6,y+35,1.6)):''}</g>`;return`<svg viewBox="0 0 100 92" aria-hidden="true">${s}</svg>`}
on.home=()=>{pad.hidden=true;act=null;const saved=store.get('test');
  const group=(g,t)=>`<h3>${t}</h3><div class="staff">${SKILLS.filter(s=>s[2]===g).map(([k,n],i)=>`<button type="button" data-a="drill:${k}">${skillNote(k,i)}<span>${n}</span><small>${STATE[stateOf(k)]}</small></button>`).join('')}</div>`;
  view(`<header class="top"><div><h1>Grade 6 theory practice</h1><p>Take a new practice test, see what you missed, then practice those skills.</p></div></header>
  <section class="start"><div class="main">${saved?`${btn('resume','Continue your test','pri big')}<p>Form ${saved.form}, ${KIND[saved.kind].toLowerCase()}</p>`:''}${btn('new:full',saved?'Start a new full test':'Start a full test',saved?'sec big':'pri big')}<p>100 points: ear training and written theory</p></div>
  <div class="parts"><p>Or take one part</p>${btn('new:ear','Ear training','sec')}${btn('new:theory','Written theory','sec')}${btn('new:history','Music history','sec')}</div><div class="parts"><p>For teachers</p>${btn('print','Print a test','sec')}${btn('teacher','Teacher setup','sec')}</div></section>
  <section><h2>Practice one skill</h2><p class="lead">Tap a note to practice it. Open notes are not started, notes with a stem are getting there, and filled-in notes are solid.</p>${group('ear','Ear training')}${group('theory','Written theory')}${group('history','Music history')}</section>
  <footer><p>Practice questions are original and follow the Mississippi pre-college Grade 3 to 6 theory and history requirements. This is not an official exam.</p><p>Piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0. Music symbols: Bravura, SIL Open Font License.</p></footer>`)};

/* ---------- Taking a test ---------- */
on.new=kind=>begin(nextForm(),kind);
on.resume=()=>{forget();const s=store.get('test');T=buildTest(s.form,s.kind);T.resp=s.resp||{};at=Math.min(s.at||0,T.secs.length-1);drillState=null;section()};
function begin(form,kind){tool={};forget();T=buildTest(form,kind);T.resp={};at=0;drillState=null;save();section()}
const save=()=>{if(T&&!drillState)store.set('test',{form:T.form,kind:T.kind,resp:T.resp,at})};
const resp=id=>(drillState?drillState.resp:T.resp)[id];
const setResp=(id,v)=>{const R=drillState?drillState.resp:T.resp;if(v===undefined)delete R[id];else R[id]=v;save()};
const curItems=()=>drillState?drillState.sec.items:T.secs[at].items;
const findIt=id=>curItems().find(i=>i.id===id);
function answered(it){const v=resp(it.id);if(v===undefined)return 0;if(it.slots)return it.slots.every((p,i)=>v[i]&&p.every(q=>PART[q].optional||v[i][q]!==undefined));if(it.w==='match')return it.right.every((_,i)=>v[i]!=null);if(it.w==='find')return it.p.terms.every((_,i)=>v[i]!=null);if(it.w==='bars')return v.length>0;if(it.w==='staff'){if(it.mode==='key')return !!(v.none||v.key?.length);if(it.mode==='interval'||it.mode==='note')return !!(v.notes?.[0]?.[0]&&(v.stem||v.notes[0][0].k==='w'));return gotNotes(v).length>=(it.mode==='triad'?3:5)}return 1}
function section(){const s=T.secs[at];pad.hidden=true;act=null;hush();const last=at===T.secs.length-1;
  const undone=i=>!T.secs[i].items.every(answered);
  view(`<header class="bar">${btn('home','Save and exit','link')}<span>Form ${T.form}</span></header>
  <nav class="steps" aria-label="Questions">${T.secs.map((x,i)=>`<button type="button" data-a="go:${i}" class="${i===at?'now':''} ${undone(i)?'':'done'}" aria-label="Question ${i+1}: ${x.title}${undone(i)?'':', answered'}" ${i===at?'aria-current="step"':''}></button>`).join('')}</nav>
  <main class="sheet"><p class="where">${{ear:'Ear training',theory:'Written theory',history:'Music history'}[s.part]}, question ${s.num}</p><h1>${s.title} <span class="pp">(${s.pts} point${s.pts>1?'s':''})</span></h1><p class="instr">${s.instr}</p><div id="items" class="k-${s.kind}">${s.items.map(itemHtml).join('')}</div>${s.part==='ear'?'<p class="hint">No sound? Turn up the volume and check that your phone isn’t on silent.</p>':''}</main>
  <div class="foot">${at?btn('go:'+(at-1),'Back','sec'):'<span></span>'}${last?btn('finish','Finish test','pri'):btn('go:'+(at+1),'Next','pri')}</div>`);bindStaff()}
on.go=i=>{at=+i;save();section();lookForUpdate().then(()=>update(1))};
on.finish=()=>{const open=T.secs.map((s,i)=>[s,i]).filter(([s])=>!s.items.every(answered));if(open.length&&!T.warned){T.warned=1;const f=$('.foot');f.insertAdjacentHTML('beforebegin',`<div class="warn" role="alert"><p>${open.length} question${open.length>1?'s are':' is'} not finished:</p><p>${open.map(([s,i])=>btn('go:'+i,s.title,'link')).join(' ')}</p><p>Finish those, or press “Finish test” again to turn it in as it is.</p></div>`);$('.warn').scrollIntoView({block:'center'});return}
  const g=gradeTest(T,T.resp);record(g.atoms);store.del('test');lastResult={t:T,g,when:new Date};results()};

/* ---------- Questions on screen ---------- */
const lab=it=>it.tag?`<b class="tag">${it.tag}</b>`:'';
const playBtn=(id,k='play',label='Play')=>btn(`play:${id}:${k}`,`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg><span>${label}</span>`,'playb');
on.play=(id,k,b)=>{const it=ITEMS[id]||findIt(id);if(b.classList.contains('on')){Sound.stop();return}b.classList.add('on');Sound.play(it[k],()=>b.classList.remove('on')).catch(()=>{b.classList.remove('on');b.querySelector('span').textContent='Sound didn’t load. Tap to try again'})};
const ITEMS={};
function slotBtn(it,i){const v=(resp(it.id)||[])[i],a=act&&act.id===it.id&&act.i===i,ps=it.slots[i],P=PART[ps[0]];const t=v?(P.svg&&v[ps[0]]!==undefined?P.show(v[ps[0]]):ps.map(p=>v[p]===undefined?'':p==='type'?v[p]:p==='size'?ORD[v[p]]:p==='mode'?' '+v[p]:p==='acc'?ASYM[v[p]]:v[p]).join(' ').replace(/ ([♯♭♮])/,'$1')):'';
  return`<button type="button" class="slot ${a?'act':''} ${P.svg?'sv':''}" data-a="slot:${it.id}:${i}" aria-label="Blank ${i+1}${it.tag?' for '+it.tag:''}${v?', filled':', empty'}">${t}</button>`}
function itemHtml(it){const v=resp(it.id),R=`id="i-${it.id}"`;
 if(it.w==='choice')return`<div class="item ${it.pic?'pics p'+it.pic:''} ${it.col?'col':''}" ${R}>${lab(it)}${it.play?playBtn(it.id):''}${it.prompt?`<p class="prompt">${it.prompt}</p>`:''}<div class="opts" role="group">${it.opts.map((o,i)=>`<button type="button" class="opt ${v===i?'sel':''}" aria-pressed="${v===i}" data-a="pick:${it.id}:${i}" ${it.pic?`aria-label="Choice ${i+1}"`:''}>${it.pic?o:o}</button>`).join('')}</div></div>`;
 if(it.w==='gap')return`<div class="item gapi" ${R}>${lab(it)}<span class="rhy">${tsSvg(it.ts)}${it.m.map((t,i)=>i===it.at?slotBtn(it,0):tok(t)).join('')}${barSvg()}</span></div>`;
 if(it.slots)return`<div class="item ${it.cell?'celli':''}" ${R}>${lab(it)}${it.cell?it.cell({end:1,w:130}):''}${it.prompt?`<p class="prompt">${it.prompt}</p>`:''}${it.symName?`<p class="prompt">${cap(it.symName)}</p>`:''}${it.wide?it.wide():''}${it.eq||''}<div class="slots">${it.slots.map((_,i)=>slotBtn(it,i)).join('')}${it.suf?`<span>${it.suf}</span>`:''}</div></div>`;
 if(it.w==='bars'){const g=v||[];return`<div class="item" ${R}><p class="hint">Tap between notes to add or remove a bar line.</p><div class="barrow">${tsSvg(it.ts)}${it.toks.map((t,i)=>tok(t)+(i<it.toks.length-1?`<button type="button" class="bgap ${g.includes(i+1)?'sel':''}" aria-pressed="${g.includes(i+1)}" aria-label="Bar line after note ${i+1}" data-a="bar:${it.id}:${i+1}"></button>`:'')).join('')}${barSvg(1)}</div></div>`}
 if(it.w==='match')return`<div class="item mt" ${R}>${it.right.map((x,i)=>{const a=act&&act.id===it.id&&act.i===i,y=v&&v[i]!=null?it.left[v[i]].t:'';return`<div><button type="button" class="slot wide ${a?'act':''}" data-a="slot:${it.id}:${i}" aria-label="Term for: ${esc(x.say)}${y?', '+y:', empty'}">${y}</button><span>${esc(x.say)}</span></div>`}).join('')}</div>`;
 if(it.w==='find'){const sel=act&&act.id===it.id?act.i:null;return`<div class="item fnd" ${R}>${lab(it)}<p class="fcap">${it.p.cap}</p><div class="opts terms" role="group">${it.p.terms.map((t,i)=>`<button type="button" class="opt ${sel===i?'sel':''} ${v&&v[i]!=null?'has':''}" aria-pressed="${sel===i}" data-a="term:${it.id}:${i}"><b>${String.fromCharCode(65+i)}</b> ${t}</button>`).join('')}</div><div class="scroll" data-find="${it.id}">${it.draw((v||[]).map((k,i)=>k!=null?[k,String.fromCharCode(65+i)]:null).filter(Boolean))}</div><p class="hint">${sel===null?(v&&it.p.terms.every((_,i)=>v[i]!=null)?'To change one, choose its term, then tap a new place. <span class="slide">Slide the music sideways to see the rest.</span>':'Choose a term first.'):`Now tap an example of “${it.p.terms[sel]}” in the music.`}</p><div class="tools"><button type="button" class="opt" data-a="fd:${it.id}:undo" ${HIST[it.id]?.length?'':'disabled'}>Undo</button><button type="button" class="opt" data-a="fd:${it.id}:clear" ${v&&v.some(x=>x!=null)?'':'disabled'}>Clear</button></div></div>`}
 if(it.w==='staff')return staffHtml(it)}
function redraw(id){const it=findIt(id),el=$('#i-'+id),sc=el.querySelector('.scroll')?.scrollLeft,ae=document.activeElement?.dataset||{},f=ae.a,tf=ae.tray;el.outerHTML=itemHtml(it);const n=$('#i-'+id);if(sc)n.querySelector('.scroll').scrollLeft=sc;if(f)n.querySelector(`[data-a="${CSS.escape(f)}"]`)?.focus({preventScroll:true});if(tf)n.querySelector(`[data-tray="${CSS.escape(tf)}"]`)?.focus({preventScroll:true});bindStaff(n)}
on.pick=(id,i)=>{setResp(id,+i);redraw(id)};
on.bar=(id,i)=>{const g=new Set(resp(id)||[]);i=+i;g.has(i)?g.delete(i):g.add(i);setResp(id,g.size?[...g].sort((a,b)=>a-b):undefined);redraw(id)};
on.term=(id,i)=>{const old=act;act={id,i:+i};if(old&&old.id!==id)redraw(old.id);redraw(id)};

/* Undo takes back the last circle. Clear removes them all. Either way the next empty term is ready to place. */
on.fd=(id,k)=>{const it=findIt(id),was=act;if(k==='undo'){const h=HIST[id]?.pop();if(h)setResp(id,JSON.parse(h)??undefined)}else{push(it);setResp(id,undefined)}
  const v=resp(id)||[],n=it.p.terms.findIndex((_,i)=>v[i]==null);act=n<0?null:{id,i:n};if(was&&was.id!==id)redraw(was.id);redraw(id)};

/* Keypad for blanks */
on.slot=(id,i)=>{const old=act;act={id,i:+i};if(old&&old.id!==id&&$('#i-'+old.id))redraw(old.id);redraw(id);drawPad()};
on.padclose=()=>{const o=act;act=null;pad.hidden=true;if(o)redraw(o.id)};
function drawPad(){if(!act){pad.hidden=true;return}const it=findIt(act.id),v=(resp(it.id)||[])[act.i];let h='';
  if(it.w==='match'){const used=(resp(it.id)||[]);h=`<div class="keys terms">${it.left.map((t,i)=>`<button type="button" class="key ${v===i?'sel':''} ${used.includes(i)&&v!==i?'used':''}" data-a="key:term:${i}">${t.t}</button>`).join('')}</div>`}
  else h=it.slots[act.i].map(p=>`<div class="keys p-${p}" role="group" aria-label="${PART[p].label}">${PART[p].opts.map(o=>`<button type="button" class="key ${PART[p].svg?'sv':''} ${v&&v[p]===o?'sel':''}" aria-pressed="${!!v&&v[p]===o}" data-a="key:${p}:${o}" ${PART[p].aria?`aria-label="${PART[p].aria(o)}"`:''}>${PART[p].show?PART[p].show(o):o}</button>`).join('')}</div>`).join('');
  pad.innerHTML=`<div class="in"><div class="ph"><span>${it.tag?it.tag+': ':''}${it.prompt||it.symName&&cap(it.symName)||(it.w==='match'?`“${esc(it.right[act.i].say)}”`:'Fill in the blank')}</span>${btn('clear','Clear','link')}${btn('nextslot','Next blank','sec')}${btn('padclose','Done','sec')}</div>${h}</div>`;pad.hidden=false;
  requestAnimationFrame(()=>{const s=$('.slot.act');if(!s)return;const r=s.getBoundingClientRect(),lim=innerHeight-pad.offsetHeight-12;if(r.bottom>lim||r.top<8)scrollBy({top:r.bottom-lim+16})})}
function order(){const o=[];curItems().forEach(it=>{const n=it.slots?it.slots.length:it.w==='match'?it.right.length:0;for(let i=0;i<n;i++)o.push([it.id,i])});return o}
on.nextslot=()=>{const o=order(),i=o.findIndex(([a,b])=>a===act.id&&b===act.i);const n=o[i+1];if(n)on.slot(...n);else on.padclose()};
on.clear=()=>{const v=[...(resp(act.id)||[])];v[act.i]=null;setResp(act.id,v.some(Boolean)||v.some(x=>x===0)?v:undefined);redraw(act.id);drawPad()};
on.key=(p,o)=>{const it=findIt(act.id),v=[...(resp(it.id)||[])];
  if(p==='term'){const k=+o;v.forEach((x,j)=>{if(x===k&&j!==act.i)v[j]=null});v[act.i]=k;setResp(it.id,v);redraw(it.id);on.nextslot();return}
  const val=p==='size'||p==='num'?+o:o,c={...(v[act.i]||{})};if(c[p]===val&&PART[p].optional)delete c[p];else c[p]=val;v[act.i]=c;setResp(it.id,v);redraw(it.id);
  const ps=it.slots[act.i];if(!ps.some(q=>PART[q].optional)&&ps.every(q=>c[q]!==undefined)){const last=order().at(-1);last[0]===act.id&&last[1]===act.i?on.padclose():on.nextslot()}else drawPad()};
document.addEventListener('keydown',e=>{if(!act||pad.hidden||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){on.padclose();return}const it=findIt(act.id);if(!it.slots)return;const ps=it.slots[act.i],k=e.key;
  if(k==='Backspace'){on.clear();e.preventDefault()}else if(ps.includes('letter')&&/^[a-gA-G]$/.test(k)&&!e.shiftKey)on.key('letter',k.toUpperCase());else if(ps.includes('acc')&&k==='#')on.key('acc','#');else if(ps.includes('acc')&&k==='-')on.key('acc','b');else if(ps.includes('size')&&/^[2-8]$/.test(k))on.key('size',k);else if(ps.includes('num')&&/^[1-8]$/.test(k))on.key('num',k)});

/* ---------- Writing on the staff: drag notes and signs in, or tap one and then tap the staff ---------- */
const STEMMED=it=>it.mode==='interval'||it.mode==='note',SIGN=k=>'#bn'.includes(k),SH=134,STOP=46;
const TRAY=it=>it.mode==='key'?['#','b']:['w','h','q','#','b','n'];
const TNM={w:'Whole note',h:'Half note',q:'Quarter note','#':'Sharp',b:'Flat',n:'Natural'};
const armed=it=>TRAY(it).includes(tool[it.id])?tool[it.id]:TRAY(it)[0]; // each staff remembers its own piece
const useKey=it=>it.mode==='key'||!!(it.allowKey&&(resp(it.id)?.ks||resp(it.id)?.key?.length));
function geo(it){const kz=useKey(it)?it.mode==='key'?84:70:0,cols=it.mode==='scale'?5:it.mode==='key'?0:1,cw=it.mode==='scale'?44:80,x0=42+kz+(it.mode==='interval'?34:8);return{kz,cols,cw,x0,off:it.mode==='triad'?30:16,w:x0+cols*cw+14}}
const colX=(it,G,c)=>G.x0+c*G.cw+G.off,keyX=i=>44+i*11;
function staffDraw(it){const v=resp(it.id)||{},G=geo(it),c=it.clef,top=STOP;let s='';
  if(G.kz)s+=`<rect class="kz" x="40" y="${top-14}" width="${G.kz-2}" height="68" rx="3"/>`+(it.mode==='key'?'':`<text class="kzt" x="41" y="${top-20}">Key signature</text>`);
  s+=staffLines(0,G.w,top)+clefG(c,4,top)+ln(G.w-.7,top,G.w-.7,top+40,1.3);
  if(G.kz)s+=`<g class="mine">${(v.key||[]).map((k,i)=>gl(AG[k.a],keyX(i),yOf(k.d,c,top))).join('')}</g>`;
  if(it.mode==='interval')s+=noteG(it.given,c,50,top,{head:'q',stem:stemDir(it.given.d,c)});
  const sel=v.sel;(v.notes||[]).forEach((col,ci)=>{if(!col||!col.length)return;const x=colX(it,G,ci);if(sel&&sel[0]===ci&&col[sel[1]]&&(v.notes||[]).flat().filter(Boolean).length>1)s+=`<rect class="seln" x="${x-5}" y="${yOf(col[sel[1]].d,c,top)-5}" width="${col[sel[1]].k==='w'?27:22}" height="10" rx="5"/>`;s+=`<g class="mine">${STEMMED(it)?mineNote(col[0],c,x,top,v.stem):mineChord(col,c,x,top)}</g>`;});
  return`<svg class="mu edit" style="max-width:${Math.round(G.w*1.75)}px" data-staff="${it.id}" viewBox="0 0 ${G.w} ${SH}" fill="currentColor" role="img" aria-label="Staff for ${it.prompt}, ${c} clef">${s}</svg>`}
const trayPic=k=>SIGN(k)?`<svg viewBox="-5 -20 20 40" aria-hidden="true">${gl(AG[k],0,0)}</svg>`:`<svg viewBox="-3 -38 24 46" aria-hidden="true">${noteG({d:BOT.treble,a:''},'treble',0,-40,{head:k,stem:k==='w'?undefined:'up'})}</svg>`;
function staffHtml(it){const v=resp(it.id)||{},t=(k,l,x='',dis='',al='')=>`<button type="button" class="opt ${x}" ${dis?'disabled':''} ${al?`aria-label="${al}"`:''} data-a="st:${it.id}:${k}">${l}</button>`;const has=v.sel&&v.notes?.[v.sel[0]]?.[v.sel[1]],arm=armed(it);
  const tray=`<div class="tray" role="group" aria-label="Drag onto the staff">${TRAY(it).map(k=>`<button type="button" class="piecebtn ${arm===k?'sel':''} ${SIGN(k)?'sg':''}" data-tray="${it.id}:${k}" aria-pressed="${arm===k}" aria-label="${TNM[k]}">${trayPic(k)}</button>`).join('')}</div>`;
  const sd=STEMMED(it)?v.stem:has?.s,stem=STEMMED(it)||it.kd&&it.kd!=='w'||(v.notes||[]).flat().some(n=>n&&n.k!=='w'&&n.k)&&it.mode==='scale'?`<span class="grp">${t('stem-up','Stem up',sd==='up'&&has&&has.k!=='w'?'sel':'',!has||has.k==='w')}${t('stem-down','Stem down',sd==='down'&&has&&has.k!=='w'?'sel':'',!has||has.k==='w')}</span>`:'';
  const mv=it.mode==='key'?t('none','No sharps or flats',v.none?'sel':''):`<span class="grp">${t('mv-1','▲ Higher','',!has)}${t('mv--1','▼ Lower','',!has)}${t('rm','Remove','',!has)}</span>`;
  return`<div class="item stf" id="i-${it.id}"><div class="ih">${lab(it)}<p class="prompt">${it.prompt}</p><span class="uc">${t('undo','Undo','',!HIST[it.id]?.length)}${t('clear','Clear','',!((v.notes||[]).flat().filter(Boolean).length||v.key?.length||v.none||v.ks))}</span></div>${tray}${it.allowKey?`<p class="ks">${t('ks',useKey(it)?'Remove the key signature':'Use a key signature')}</p>`:''}${staffDraw(it)}<div class="tools">${stem}${mv}</div></div>`}

/* Where a piece would land: {key:i,d} in the key signature, {c,i} a sign beside an existing note, or {c,d} a note */
function landing(it,el,k,cx,cy,moving){const r=el.getBoundingClientRect(),G=geo(it),b=BOT[it.clef],x=(cx-r.left)/r.width*G.w,y=(cy-r.top)/r.height*SH,v=resp(it.id)||{};
  if(x<-10||x>G.w+10||y<-14||y>SH+14)return null;const d=Math.max(b-5,Math.min(b+13,b+8-Math.round((y-STOP)/5)));
  if(SIGN(k)&&G.kz&&x<40+G.kz){const n=moving?.key??(v.key||[]).length;return n<7?{key:n,d}:null}
  if(!G.cols)return null;
  if(SIGN(k)){let best=null,bd=46;(v.notes||[]).forEach((col,c)=>col&&col.forEach((n,i)=>{const dx=Math.abs(x-colX(it,G,c)+6),dy=Math.abs(n.d-d)*5,q=dx*.8+dy;if(q<bd&&dy<=16){bd=q;best={c,i,d:n.d}}}));return best}
  return{c:it.mode==='scale'?Math.max(0,Math.min(4,Math.floor((x-G.x0)/G.cw))):0,d}}
function ghost(it,el,k,L){el.querySelector('.ghost')?.remove();if(!L)return;const G=geo(it),y=yOf(L.d,it.clef,STOP);
  const h=L.key!=null?gl(AG[k],keyX(L.key),y):SIGN(k)?gl(AG[k],colX(it,G,L.c)-13,y):mineNote({d:L.d,a:'',k},it.clef,colX(it,G,L.c),STOP,it.mode==='triad'?undefined:'up');
  const t=document.createElement('div');t.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg"><g class="ghost">${h}</g></svg>`;el.append(t.firstChild.firstChild)}
const copyNotes=v=>(v.notes||[]).map(c=>c?c.map(n=>({...n})):c);
function place(it,k,L){push(it);const v={...(resp(it.id)||{})};delete v.none;
  if(L.key!=null){v.key=[...(v.key||[])];v.key[L.key]={d:L.d,a:k}}
  else{const N=copyNotes(v);if(SIGN(k)){const n=N[L.c][L.i];n.a=n.a===k&&!L.drop?'':k;v.sel=[L.c,L.i]}
    else{const col=N[L.c]||[],at=col.findIndex(n=>n.d===L.d);
      if(at>=0){col[at].k=k;if(k!=='w')col[at].s??='up';v.sel=[L.c,at]}
      else if(it.mode==='triad'){if(col.length>=3){HIST[it.id].pop();say('A triad has three notes. Remove one first.');return}col.push({d:L.d,a:'',k});v.sel=[L.c,col.length-1]}
      else{col.splice(0,9,{d:L.d,a:'',k,...(it.mode==='scale'&&k!=='w'?{s:col[0]?.s||'up'}:{})});v.sel=[L.c,0]}
      N[L.c]=col;if(STEMMED(it)&&k!=='w')v.stem??='up'}v.notes=N}
  setResp(it.id,v);redraw(it.id)}
const hush=()=>{const e=$('#toast');if(e)e.hidden=true};document.addEventListener('pointerdown',hush,true);
function say(m){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=m;e.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>e.hidden=true,2600)}
const hintFor=(it,k)=>SIGN(k)&&it.mode!=='key'?'Place the note first, then drop the sign beside it.':'Drop it on the staff.';
/* one drag at a time: from the tray, or a note already on the staff */
function dragFrom(e,it,k,from){const el=()=>$(`[data-staff="${it.id}"]`),sx=e.clientX,sy=e.clientY,touch=e.pointerType!=='mouse';let moved=false,L=null,fl=null;const id=e.pointerId;
  const move=q=>{if(q.pointerId!==id)return;if(!moved&&Math.hypot(q.clientX-sx,q.clientY-sy)<7)return;
      if(!moved){moved=true;document.body.classList.add('dragging');fl=document.createElement('div');fl.className='fly';fl.innerHTML=trayPic(k);document.body.append(fl)}
      const y=q.clientY-(touch?44:0);fl.style.transform=`translate(${q.clientX}px,${y}px)`;L=landing(it,el(),k,q.clientX,y,from);fl.classList.toggle('over',!!L);ghost(it,el(),k,L)},
    end=q=>{if(q.pointerId!==id)return;removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);document.body.classList.remove('dragging');fl?.remove();el()?.querySelector('.ghost')?.remove();
      if(q.type==='pointercancel')return;if(moved)from?moveTo(it,from,L):L?place(it,k,{...L,drop:1}):say(hintFor(it,k));else if(from)pickUp(it,from,landing(it,el(),armed(it),sx,sy));else tapTray(it,k)};
  addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)}
/* a tap on a sign goes straight to the selected note; anything else becomes the piece that taps on the staff will place */
const lastNote=it=>tool['n'+it.id]||'w';
/* with the key signature open and a sign chosen, a tap out in the staff means a note */
const pieceAt=(it,el,x,y)=>{const k=armed(it);return SIGN(k)&&it.allowKey&&useKey(it)&&!landing(it,el,k,x,y)?lastNote(it):k};
function tapTray(it,k){if(!SIGN(k))tool['n'+it.id]=k;const v=resp(it.id)||{},n=v.sel&&v.notes?.[v.sel[0]]?.[v.sel[1]];if(SIGN(k)&&n&&!useKey(it)){if(SIGN(armed(it)))tool[it.id]=n.k||'w';place(it,k,{c:v.sel[0],i:v.sel[1]});return}
  tool[it.id]=k;redraw(it.id);if(SIGN(k)&&it.mode!=='key'&&!(v.notes||[]).flat().length&&!useKey(it))say(hintFor(it,k))}
/* a tap on a note: add the sign, change it to the chosen kind of note, or select it */
function pickUp(it,f,L){if(f.key!=null)return;const k=armed(it),n=resp(it.id).notes[f.c][f.i];if(SIGN(k)){place(it,k,{c:f.c,i:f.i});return}
  if(L&&it.mode!=='triad'&&L.d!==n.d){place(it,k,L);return}
  if((n.k||'w')!==k){place(it,k,{c:f.c,d:n.d});return}const v={...resp(it.id),sel:[f.c,f.i]};setResp(it.id,v);redraw(it.id)}
function moveTo(it,f,L){push(it);const v={...resp(it.id)};
  if(f.key!=null){v.key=[...v.key];if(L&&L.key!=null)v.key[f.key]={...v.key[f.key],d:L.d};else v.key.splice(f.key,1)}
  else{const N=copyNotes(v),[n]=N[f.c].splice(f.i,1);v.sel=null;if(L){const col=N[L.c]||[];if(it.mode!=='triad')col.length=0;if(!col.some(x=>x.d===L.d))col.push({...n,d:L.d});N[L.c]=col;v.sel=[L.c,col.length-1]}v.notes=N}
  setResp(it.id,v);redraw(it.id)}
document.addEventListener('pointerdown',e=>{if(e.button)return;const b=e.target.closest('[data-tray]');if(b){const[id,k]=b.dataset.tray.split(':');e.preventDefault();b.focus({preventScroll:true});dragFrom(e,findIt(id),k)}});
/* keyboard: Enter on a tray piece adds it to the next place, then the arrows move it */
document.addEventListener('click',e=>{const b=e.target.closest('[data-tray]');if(!b||e.detail)return;const[id,k]=b.dataset.tray.split(':'),it=findIt(id),v=resp(id)||{},m=MID[it.clef];
  if(SIGN(k)&&!useKey(it)){if(v.sel)place(it,k,{c:v.sel[0],i:v.sel[1]});else say(hintFor(it,k));return}
  if(SIGN(k)){const n=(v.key||[]).length;if(n<7)place(it,k,{key:n,d:(k==='#'?SHARPS:FLATS)[0]-(it.clef==='bass'?14:0)});return}
  let c=0;if(it.mode==='scale'){c=[0,1,2,3,4].find(i=>!v.notes?.[i]?.length);if(c===undefined)return}
  let d=m;if(it.mode==='triad')while((v.notes?.[0]||[]).some(n=>n.d===d))d+=2;place(it,k,{c,d})});
function bindStaff(root=app){root.querySelectorAll('[data-staff]').forEach(el=>{const it=findIt(el.dataset.staff),G=geo(it);
   const at=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*G.w,y=(e.clientY-r.top)/r.height*SH,v=resp(it.id)||{};let hit=null,bd=15;
     (v.key||[]).forEach((n,i)=>{const q=Math.hypot(x-keyX(i)-5,(y-yOf(n.d,it.clef,STOP))*.8);if(q<bd&&q<8){bd=q;hit={key:i,a:n.a}}});
     (v.notes||[]).forEach((c,ci)=>c&&c.forEach((n,i)=>{const q=Math.hypot(x-colX(it,G,ci)-7,(y-yOf(n.d,it.clef,STOP))*(it.mode==='triad'?2.4:1.3));if(q<bd){bd=q;hit={c:ci,i,a:n.k||'w'}}}));return hit};
   let down=null;const k=()=>armed(it),show=e=>{const q=pieceAt(it,el,e.clientX,e.clientY);ghost(it,el,q,landing(it,el,q,e.clientX,e.clientY))};
   el.onpointerdown=e=>{if(e.button)return;e.preventDefault();const h=at(e);if(h){dragFrom(e,it,h.a,h);return}down=e.pointerId;el.setPointerCapture(down);show(e)};
   el.onpointermove=e=>{if(document.body.classList.contains('dragging'))return;if(down===null&&(e.pointerType!=='mouse'||at(e))){ghost(it,el,k(),null);return}show(e)};
   el.onpointerleave=()=>{if(down===null&&!document.body.classList.contains('dragging'))ghost(it,el,k(),null)};
   el.onpointercancel=()=>{down=null;ghost(it,el,k(),null)};
   el.onpointerup=e=>{if(down===null)return;down=null;const kk=pieceAt(it,el,e.clientX,e.clientY),L=landing(it,el,kk,e.clientX,e.clientY);if(L){if(!SIGN(kk))tool[it.id]=kk;place(it,kk,L)}else{ghost(it,el,k(),null);say(hintFor(it,k()))}}})}
const HIST={},forget=()=>Object.keys(HIST).forEach(k=>delete HIST[k]);const push=it=>(HIST[it.id]??=[]).push(JSON.stringify(resp(it.id)??null));
on.st=(id,k)=>{const it=findIt(id),v={...(resp(id)||{})};
  if(k==='undo'){const h=HIST[id]?.pop();if(h)setResp(id,JSON.parse(h)??undefined);redraw(id);return}push(it);
  if(k==='clear'){setResp(id,undefined);redraw(id);return}if(k==='none'){setResp(id,v.none?undefined:{none:1,key:[]});redraw(id);return}
  if(k==='ks'){if(useKey(it)){delete v.ks;v.key=[];if(SIGN(tool[it.id]))tool[it.id]=lastNote(it)}else{tool['n'+it.id]=SIGN(armed(it))?lastNote(it):armed(it);v.ks=1;tool[it.id]='#'}}
  else if(k.startsWith('stem-')){if(it.mode==='scale'){if(!v.sel)return;const N=copyNotes(v),n=N[v.sel[0]]?.[v.sel[1]];if(n)n.s=k.slice(5);v.notes=N}else v.stem=k.slice(5)}
  else if(v.sel){const N=copyNotes(v),[c,i]=v.sel,n=N[c]?.[i];if(!n)return;if(k==='rm'){N[c].splice(i,1);v.sel=null}else{const d=n.d+ +k.slice(3),b=BOT[it.clef];if(d>=b-5&&d<=b+13&&!N[c].some(x=>x.d===d))n.d=d}v.notes=N}
  setResp(id,v);redraw(id)};
document.addEventListener('click',e=>{const sc=e.target.closest('[data-find]');if(!sc)return;const id=sc.dataset.find,it=findIt(id);if(!it||!act||act.id!==id)return;const sv=sc.querySelector('svg'),r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*it.p.w,y=(e.clientY-r.top)/r.height*it.p.h;let best=-1,bd=26;
  it.p.obj.forEach((o,i)=>{const dx=Math.max(o.x-x,0,x-o.x-o.w),dy=Math.max(o.y-y,0,y-o.y-o.h),d=Math.hypot(dx,dy)+Math.sqrt(o.w*o.h)/40;if(d<bd){bd=d;best=i}});if(best<0)return;push(it);const v=[...(resp(id)||[])];v[act.i]=best;setResp(id,v);
  let n=it.p.terms.findIndex((_,i)=>v[i]==null);act=n<0?null:{id,i:n};redraw(id)});

/* ---------- Results ---------- */
const num=x=>x%1?x.toFixed(1):String(x);
const SECN={ear:'Ear training',theory:'Written theory',history:'Music history'};
function byReq(atoms){const m=new Map;atoms.filter(a=>a.earned<a.pts).forEach(a=>{if(!m.has(a.req))m.set(a.req,[]);m.get(a.req).push(a)});return[...m].sort((a,b)=>b[1].reduce((s,x)=>s+x.pts-x.earned,0)-a[1].reduce((s,x)=>s+x.pts-x.earned,0))}
const strip=s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent};
function smsText(){const{t,g}=lastResult,n=store.get('name',''),parts=['ear','theory','history'].map(p=>{const a=g.atoms.filter(x=>x.part===p);return a.length?`${SECN[p]} ${num(a.reduce((s,x)=>s+x.earned,0))}/${a.reduce((s,x)=>s+x.pts,0)}`:''}).filter(Boolean);
  const miss=byReq(g.atoms);let s=`${n||'Student'}: ${KIND[t.kind]}, Form ${t.form}\n${num(g.earned)}/${t.pts} (${g.pct}%), ${rating(g.pct)}\n${parts.join(', ')}`;
  s+=miss.length?'\n\nMISSED'+miss.map(([r,l])=>`\n\n${REQ[r]}`+l.filter(a=>a.yours!=='No answer').map(a=>`\n- ${a.q} ${strip(a.ask)}: put ${strip(String(a.yours))}, answer ${strip(String(a.correct))}`).join('')+(l.some(a=>a.yours==='No answer')?`\n- Left blank: ${[...new Set(l.filter(a=>a.yours==='No answer').map(a=>a.q))].join(', ')}`:'')).join(''):'\n\nNothing missed!';return s}
/* phones, tablets and Macs open a filled-in text; on Windows, Chromebooks and Linux the link usually does nothing */
const CANTEXT=/iPhone|iPad|iPod|Android|Macintosh/.test(navigator.userAgent);
const smsHref=()=>`sms:${teacher()?'+1'+teacher():''}?&body=${encodeURIComponent(smsText())}`;
function missCard(a,i){ITEMS['m'+i]=a;const F=(x,c)=>x?`<div class="fig ${c||''}">${x}</div>`:'';const noteOnly=a.note&&a.earned===a.pts;
  return`<div class="miss ${/piece/.test((a.figY||'')+(a.figC||''))||(a.wideY||a.wideC||'').length>9000?'long':''} ${noteOnly?'okn':''}"><p class="q"><b>${a.q||''}</b> ${a.ask}</p>${F(a.fig)}<div class="cmp"><div class="you"><span>${noteOnly?'Your answer, correct':a.earned>0&&a.earned<a.pts?`Your answer, ${num(a.earned)} of ${a.pts}`:'Your answer'}</span><p><i>${a.yours}</i></p>${F(a.figY)}${F(a.wideY,'scroll')}</div><div class="right"><span>Correct answer</span><p>${a.correct}</p>${F(a.figC)}${F(a.wideC,'scroll')}</div></div><p class="why">${a.why}</p>${a.play?`<p class="ears">${playBtn('m'+i,'play','Hear it again')}${a.play2?playBtn('m'+i,'play2',a.play2.label):''}</p>`:''}</div>`}
function results(){const{t,g}=lastResult,miss=byReq(g.atoms),notes=g.atoms.filter(a=>a.note&&a.earned===a.pts);let i=0;pad.hidden=true;act=null;
  const parts=['ear','theory','history'].map(p=>{const a=g.atoms.filter(x=>x.part===p);return a.length&&t.kind==='full'?`<li>${SECN[p]} <b>${num(a.reduce((s,x)=>s+x.earned,0))} of ${a.reduce((s,x)=>s+x.pts,0)}</b></li>`:''}).join('');
  view(`<header class="bar">${btn('home','Home','link')}<span>Form ${t.form}</span></header>
  <section class="score"><div><h1>${num(g.earned)} out of ${t.pts}</h1><p class="rate">${g.pct}%, ${rating(g.pct)}</p><ul>${parts}</ul><p class="hint">Superior is 90 to 100. This is practice, not an official score.</p></div>
  <form class="send" id="send"><label for="nm">Your name</label><input id="nm" autocomplete="given-name" value="${esc(store.get('name',''))}">${CANTEXT?`<a class="pri btn" id="sms" href="#">Text results to my teacher</a><p class="hint" id="smsn">${teacher()?'Your messages open with everything filled in. Just press send.':'Your messages open with everything filled in. Choose your teacher and press send.'}</p>${btn('copy','Copy results instead','link')}`:`${btn('copy','Copy results for my teacher','pri')}<p class="hint" id="smsn">Most computers can’t send texts. Copy your results, then paste them into an email or message to your teacher.</p><a class="link" id="sms" href="#">This computer can text. Open my messages</a>`}</form></section>
  ${miss.length?`<section><div class="mh"><h2>What you missed</h2>${btn('practice','Practice these','pri')}</div>${miss.map(([r,l])=>`<div class="rq"><h3>${REQ[r].split(': ').slice(1).join(': ')?cap(REQ[r].split(': ')[1]):cap(REQ[r])}</h3><p class="req">${REQ[r].split(':')[0]}</p>${l.map(a=>missCard(a,i++)).join('')}</div>`).join('')}<div class="foot"><span></span>${btn('practice','Practice these','pri')}</div></section>`:'<section><h2>You didn’t miss anything</h2><p class="lead">Every answer was right. Try a new test to keep it that way.</p></section>'}
  ${notes.length?`<section><h2>Right, with a tip</h2>${notes.map(a=>missCard(a,i++)).join('')}</section>`:''}<div class="foot">${btn('printres','Print results','sec')}${btn('new:'+t.kind,'Take a new test','sec')}</div>`);
  const nm=$('#nm'),upd=()=>{store.set('name',nm.value.trim());$('#sms').href=smsHref()};nm.oninput=upd;upd();$('#send').onsubmit=e=>e.preventDefault()}
on.copy=async b=>{try{await navigator.clipboard.writeText(smsText());b.textContent='Copied. Paste it into a message'}catch{const p=document.createElement('textarea');p.value=smsText();p.rows=8;b.after(p);p.select();b.textContent='Copy the text below'}};
on.printres=()=>{document.body.classList.add('pr-res');window.print();setTimeout(()=>document.body.classList.remove('pr-res'),500)};
on.practice=()=>{const w={};lastResult.g.atoms.filter(a=>a.earned<a.pts).forEach(a=>w[a.skill]=(w[a.skill]||0)+a.pts-a.earned);const ks=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,10),q=[];while(q.length<Math.max(6,Math.min(10,ks.length)))q.push(ks[q.length%ks.length]);startDrill(q,'Practice what you missed',1)};

/* ---------- Skill practice: one question at a time ---------- */
on.drill=k=>startDrill(Array(k==='find'||k==='bars'?3:8).fill(k),SKNAME[k]);
function startDrill(q,title,back){drillState={q,title,back,i:0,right:0,resp:{},seed:Math.floor(Math.random()*1e6)};drillNext()}
function drillNext(){tool={};const D=drillState;if(D.i>=D.q.length)return drillDone();D.sec=drill(D.q[D.i],D.seed+D.i*13);D.done=0;act=null;pad.hidden=true;
  const s=D.sec;view(`<header class="bar">${btn(D.back?'back':'home',D.back?'Back to results':'Stop','link')}<span>${D.i+1} of ${D.q.length}</span></header><main class="sheet"><p class="where">${D.title}</p><h1>${SKNAME[s.kind]||s.title}</h1><p class="instr">${s.instr}</p><div id="items" class="k-${s.kind} one">${s.items.map(itemHtml).join('')}</div><div id="fb" aria-live="polite"></div></main><div class="foot"><span></span>${btn('check','Check answer','pri')}</div>`);bindStaff();if(s.items[0].slots)on.slot(s.items[0].id,0)}
on.check=b=>{const D=drillState,it=D.sec.items[0];if(D.done){D.i++;drillNext();return}if(resp(it.id)===undefined){$('#fb').innerHTML='<p class="warn">Answer the question first, then check it.</p>';return}
  const A=it.grade(resp(it.id));record(A);const ok=A.every(a=>a.earned===a.pts);D.right+=A.reduce((s,a)=>s+a.earned,0)/A.reduce((s,a)=>s+a.pts,0);D.done=1;act=null;pad.hidden=true;$('#items').inert=true;
  const show=A.filter(a=>a.earned<a.pts||a.note);$('#fb').innerHTML=ok?`<p class="good">Correct</p>${show.map((a,i)=>`<p class="why">${a.why}</p>`).join('')}${A[0].play?`<p class="ears">${(ITEMS.g=A[0],playBtn('g','play','Hear it again'))}${A[0].play2?playBtn('g','play2',A[0].play2.label):''}</p>`:''}`:`<p class="bad">Not quite</p>${show.map((a,i)=>missCard(a,'f'+i)).join('')}`;
  b.textContent=D.i+1<D.q.length?'Next question':'See how you did';$('#fb').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
function drillDone(){const D=drillState,ks=[...new Set(D.q)];view(`<header class="bar">${btn('home','Home','link')}<span></span></header><main class="sheet"><h1>${num(Math.round(D.right*10)/10)} out of ${D.q.length}</h1><p class="instr">${D.right/D.q.length>=.85?'Strong work.':'Another round will help these stick.'}</p><ul class="dlist">${ks.map(k=>`<li>${SKNAME[k]} <b>${STATE[stateOf(k)]}</b></li>`).join('')}</ul></main><div class="foot">${D.back?btn('back','Back to results','sec'):btn('home','Home','sec')}${btn('again','Practice again','pri')}</div>`)}
on.again=()=>startDrill(drillState.q,drillState.title,drillState.back);on.back=()=>{drillState=null;results()};

/* ---------- Printing ---------- */
on.print=()=>{store.get('pform')||store.set('pform',nextForm());printView()};
function printView(){const f=store.get('pform'),key=store.get('pkey',false);pad.hidden=true;view(`<div class="noprint"><header class="bar">${btn('home','Home','link')}<span></span></header><section class="pctl"><h1>Print a test</h1><p class="lead">Each form number is a different test. The same number always makes the same test, so you can reprint it or use it on screen.</p>
  <div class="row"><label for="fm">Form</label><input id="fm" inputmode="numeric" maxlength="4" value="${f}">${btn('pnew','Make a new test','sec')}</div><div class="row" role="group" aria-label="What to show">${btn('pkey:','Test','opt '+(key?'':'sel'))}${btn('pkey:1','Answer key and ear script','opt '+(key?'sel':''))}</div><div class="row">${btn('doprint',key?'Print the answer key':'Print this test','pri')}${btn('earplay','Play the ear training','sec')}${btn('onscreen','Take it on screen','sec')}</div></section></div><div class="pwrap">${printDoc(f,key)}</div>`);
  $('#fm').onchange=e=>{const n=parseInt(e.target.value,10);if(n>=1&&n<=9999)store.set('pform',n);printView()}}
on.pnew=()=>{store.set('pform',nextForm());printView()};on.pkey=k=>{store.set('pkey',!!k);const y=scrollY;printView();scrollTo(0,y)};on.doprint=()=>window.print();on.onscreen=()=>begin(store.get('pform'),'full');
on.earplay=()=>{const f=store.get('pform'),t=buildTest(f,'ear');view(`<header class="bar">${btn('print','Back to printing','link')}<span>Form ${f}</span></header><main class="sheet"><h1>Ear training for form ${f}</h1><p class="instr">Play each example while students write on the printed test.</p>${t.secs.map(s=>`<h2>${s.num}. ${s.title}</h2><p class="hint">${s.instr}</p><p class="ears">${s.items.map(it=>{ITEMS['e'+it.id]=it;return playBtn('e'+it.id,'play','Play '+(it.tag||'A'))}).join('')}</p>`).join('')}</main>`)};

/* ---------- Teacher setup ---------- */
on.teacher=()=>{pad.hidden=true;const p=teacher();view(`<header class="bar">${btn('home','Home','link')}<span></span></header><main class="sheet"><h1>Teacher setup</h1><p class="instr">Enter your cell number to make a link for your students. When they open it once, their “Text results” button is addressed to you.</p><form id="tf"><label for="ph">Your cell number</label><div class="row"><input id="ph" type="tel" autocomplete="tel" value="${p?fmtPhone(p):''}"><button class="pri">Make my link</button></div><p id="te" class="warn" hidden></p></form><div id="tl" ${p?'':'hidden'}><label for="lk">Link for your students</label><div class="row"><input id="lk" readonly value="${p?linkFor(p):''}">${btn('copylink','Copy link','sec')}</div><p class="hint">The link contains your number, so share it only with students and parents. The number is saved only on devices that open the link. It isn’t stored on the website.</p>${btn('forget','Remove my number from this device','link')}</div></main>`);
  $('#tf').onsubmit=e=>{e.preventDefault();const d=$('#ph').value.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,''),er=$('#te');if(d.length!==10){er.hidden=false;er.textContent='Enter a 10-digit number, with area code.';return}store.set('teacher',d);on.teacher()}};
const linkFor=p=>location.href.split('#')[0]+'#t='+p;
on.copylink=async b=>{const i=$('#lk');i.select();try{await navigator.clipboard.writeText(i.value);b.textContent='Copied'}catch{b.textContent='Press and hold to copy'}};on.forget=()=>{store.del('teacher');on.teacher()};
let fresh_=false;const VERSION='/*VERSION*/';
async function lookForUpdate(){if(location.protocol!=='https:'||fresh_)return;try{const v=(await(await fetch('version.txt?'+Date.now(),{cache:'no-store'})).text()).trim();fresh_=/^[0-9a-f]{10}$/.test(v)&&v!==VERSION}catch{}}
const TRIED=()=>{try{return sessionStorage.getItem('g6t.upd')}catch{return 1}};
async function update(resume){if(!fresh_||Date.now()-(+TRIED()||0)<6e5)return false;try{sessionStorage.setItem('g6t.upd',Date.now());if(resume)sessionStorage.setItem('g6t.resume',1);await fetch(location.pathname,{cache:'reload'});location.reload();return true}catch{return false}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lookForUpdate()});
{let r;try{r=sessionStorage.getItem('g6t.resume');sessionStorage.removeItem('g6t.resume')}catch{}if(r&&store.get('test'))on.resume();else{on.home();lookForUpdate().then(()=>{if($('.start'))update(0)})}}
