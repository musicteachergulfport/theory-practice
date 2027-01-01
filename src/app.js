/* ---------- Saved on this device only ---------- */
const store={get(k,d){try{return JSON.parse(localStorage.getItem('g6t.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('g6t.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('g6t.'+k)}catch{}}};
const $=(s,e=document)=>e.querySelector(s),app=$('#app'),pad=$('#pad');
let T=null,at=0,act=null,tool='note',drillState=null,lastResult=null;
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
on.resume=()=>{const s=store.get('test');T=buildTest(s.form,s.kind);T.resp=s.resp||{};at=Math.min(s.at||0,T.secs.length-1);drillState=null;section()};
function begin(form,kind){T=buildTest(form,kind);T.resp={};at=0;drillState=null;save();section()}
const save=()=>{if(T&&!drillState)store.set('test',{form:T.form,kind:T.kind,resp:T.resp,at})};
const resp=id=>(drillState?drillState.resp:T.resp)[id];
const setResp=(id,v)=>{const R=drillState?drillState.resp:T.resp;if(v===undefined)delete R[id];else R[id]=v;save()};
const curItems=()=>drillState?drillState.sec.items:T.secs[at].items;
const findIt=id=>curItems().find(i=>i.id===id);
function answered(it){const v=resp(it.id);if(v===undefined)return 0;if(it.slots)return it.slots.every((p,i)=>v[i]&&p.every(q=>PART[q].optional||v[i][q]!==undefined));if(it.w==='match')return it.right.every((_,i)=>v[i]!=null);if(it.w==='find')return it.p.terms.every((_,i)=>v[i]!=null);if(it.w==='bars')return v.length>0;if(it.w==='staff'){if(it.mode==='key')return !!(v.none||v.key?.length);if(it.mode==='interval')return !!(v.notes?.[0]?.[0]&&v.stem);return gotNotes(v).length>=(it.mode==='triad'?3:5)}return 1}
function section(){const s=T.secs[at];pad.hidden=true;act=null;const last=at===T.secs.length-1;
  const undone=i=>!T.secs[i].items.every(answered);
  view(`<header class="bar">${btn('home','Save and exit','link')}<span>Form ${T.form}</span></header>
  <nav class="steps" aria-label="Questions">${T.secs.map((x,i)=>`<button type="button" data-a="go:${i}" class="${i===at?'now':''} ${undone(i)?'':'done'}" aria-label="Question ${i+1}: ${x.title}${undone(i)?'':', answered'}" ${i===at?'aria-current="step"':''}></button>`).join('')}</nav>
  <main class="sheet"><p class="where">${{ear:'Ear training',theory:'Written theory',history:'Music history'}[s.part]}, question ${s.num}</p><h1>${s.title} <span class="pp">(${s.pts} point${s.pts>1?'s':''})</span></h1><p class="instr">${s.instr}</p><div id="items" class="k-${s.kind}">${s.items.map(itemHtml).join('')}</div>${s.part==='ear'?'<p class="hint">No sound? Turn up the volume and check that your phone isn’t on silent.</p>':''}</main>
  <div class="foot">${at?btn('go:'+(at-1),'Back','sec'):'<span></span>'}${last?btn('finish','Finish test','pri'):btn('go:'+(at+1),'Next','pri')}</div>`);bindStaff()}
on.go=i=>{at=+i;save();section()};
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
 if(it.w==='find'){const sel=act&&act.id===it.id?act.i:null;return`<div class="item fnd" ${R}>${lab(it)}<p class="fcap">${it.p.cap}</p><div class="opts terms" role="group">${it.p.terms.map((t,i)=>`<button type="button" class="opt ${sel===i?'sel':''} ${v&&v[i]!=null?'has':''}" aria-pressed="${sel===i}" data-a="term:${it.id}:${i}"><b>${String.fromCharCode(65+i)}</b> ${t}</button>`).join('')}</div><div class="scroll" data-find="${it.id}">${it.draw((v||[]).map((k,i)=>k!=null?[k,String.fromCharCode(65+i)]:null).filter(Boolean))}</div><p class="hint">${sel===null?'Choose a term first.':`Now tap an example of “${it.p.terms[sel]}” in the music.`}</p></div>`}
 if(it.w==='staff')return staffHtml(it)}
function redraw(id){const it=findIt(id),el=$('#i-'+id),sc=el.querySelector('.scroll')?.scrollLeft,f=document.activeElement?.dataset?.a;el.outerHTML=itemHtml(it);const n=$('#i-'+id);if(sc)n.querySelector('.scroll').scrollLeft=sc;if(f)n.querySelector(`[data-a="${CSS.escape(f)}"]`)?.focus({preventScroll:true});bindStaff(n)}
on.pick=(id,i)=>{setResp(id,+i);redraw(id)};
on.bar=(id,i)=>{const g=new Set(resp(id)||[]);i=+i;g.has(i)?g.delete(i):g.add(i);setResp(id,g.size?[...g].sort((a,b)=>a-b):undefined);redraw(id)};
on.term=(id,i)=>{const old=act;act={id,i:+i};if(old&&old.id!==id)redraw(old.id);redraw(id)};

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

/* ---------- Writing on the staff ---------- */
const SX={key:96,cols:232,triad:96,interval:120};
function geo(it){const kz=it.mode==='key'||it.allowKey?84:0,cols=it.mode==='scale'?5:it.mode==='key'?0:1,cw=it.mode==='scale'?44:80,x0=42+kz+(it.mode==='interval'?34:8);return{kz,cols,cw,x0,w:x0+cols*cw+14}}
function staffDraw(it,ghost){const v=resp(it.id)||{},G=geo(it),c=it.clef,top=46,h=134;let s='';
  if(G.kz)s+=`<rect class="kz ${tool==='key#'||tool==='keyb'||it.mode==='key'?'on':''}" x="40" y="${top-30}" width="${G.kz-2}" height="100"/>`;s+=staffLines(0,G.w,top)+clefG(c,4,top)+ln(G.w-.7,top,G.w-.7,top+40,1.3);if(G.kz)s+=`<g class="mine">${(v.key||[]).map((k,i)=>gl(AG[k.a],44+i*11,yOf(k.d,c,top))).join('')}</g>`;
  if(it.mode==='interval')s+=noteG(it.given,c,50,top,{head:'q',stem:stemDir(it.given.d,c)});
  const sel=v.sel;(v.notes||[]).forEach((col,ci)=>{if(!col||!col.length)return;const x=G.x0+ci*G.cw+(it.mode==='triad'?30:16);s+=`<g class="mine">${it.mode==='interval'?noteG(col[0],c,x,top,{head:'q',stem:v.stem}):chordG(col,c,x,top)}</g>`;
    if(sel&&sel[0]===ci&&col[sel[1]])s+=`<circle class="seln" cx="${x+(it.mode==='interval'?6:8)}" cy="${yOf(col[sel[1]].d,c,top)}" r="13"/>`});
  if(ghost)s+=`<g class="ghost">${ghost.acc?gl(AG[ghost.acc],ghost.x,yOf(ghost.d,c,top)):noteG({d:ghost.d,a:''},c,ghost.x,top,{head:it.mode==='interval'?'q':'w'})}</g>`;
  return`<svg class="mu edit" style="max-width:${Math.min(440,G.w*1.75)}px" data-staff="${it.id}" viewBox="0 0 ${G.w} ${h}" fill="currentColor" role="img" aria-label="Staff for ${it.prompt}, ${c} clef">${s}</svg>`}
function staffHtml(it){const v=resp(it.id)||{},t=(k,l,x='')=>`<button type="button" class="opt ${x}" data-a="st:${it.id}:${k}">${l}</button>`,ac=k=>`<svg viewBox="-4 -18 18 36" aria-hidden="true">${gl(AG[k],0,0)}</svg>`;const has=v.sel&&v.notes?.[v.sel[0]]?.[v.sel[1]],cur=has?.a||'';let tools='';
  const tog=(k,on)=>on?'sel':'';
  if(it.mode==='key')tools=`<span class="grp"><span>Add</span>${t('tool-key#',ac('#'),tog(0,tool==='key#')+' ac')}${t('tool-keyb',ac('b'),tog(0,tool==='keyb')+' ac')}</span>${t('none','None',v.none?'sel':'')}`;
  else if(it.mode==='interval')tools=`<span class="grp"><span>Stem</span>${t('stem-up','Up',tog(0,v.stem==='up'))}${t('stem-down','Down',tog(0,v.stem==='down'))}</span>`;
  else tools=(it.allowKey?`<span class="grp"><span>Key signature</span>${t('tool-key#',ac('#'),tog(0,tool==='key#')+' ac')}${t('tool-keyb',ac('b'),tog(0,tool==='keyb')+' ac')}</span>`:'')+`<span class="grp"><span>Notes</span>${t('tool-note',`<svg viewBox="-3 -9 23 18" aria-hidden="true">${gl('whole',0,0)}</svg>`,tog(0,!/^key/.test(tool))+' ac')}</span><span class="grp"><span>Beside the note</span>${['#','b'].map(k=>`<button type="button" class="opt ac ${cur===k?'sel':''}" ${has?'':'disabled'} data-a="st:${it.id}:acc-${k}" aria-label="${AG[k]}">${ac(k)}</button>`).join('')}</span>`;
  const mv=`<span class="grp"><span>Move</span><button type="button" class="opt" ${has?'':'disabled'} data-a="st:${it.id}:mv-1" aria-label="Move note up">▲</button><button type="button" class="opt" ${has?'':'disabled'} data-a="st:${it.id}:mv--1" aria-label="Move note down">▼</button></span>`;
  return`<div class="item stf" id="i-${it.id}">${lab(it)}<p class="prompt">${it.prompt}</p>${staffDraw(it)}<div class="tools">${tools}${it.mode==='key'?'':mv}${t('undo','Undo')}${t('clear','Clear')}</div></div>`}
function bindStaff(root=app){root.querySelectorAll('[data-staff]').forEach(el=>{const it=findIt(el.dataset.staff),G=geo(it),b=BOT[it.clef];let g=null;
   if(it.mode==='key'&&!/^key/.test(tool)){tool='key#'}if(!it.allowKey&&it.mode!=='key'&&/^key/.test(tool))tool='note';
   const pos=e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*G.w,y=(e.clientY-r.top)/r.height*134,d=Math.max(b-5,Math.min(b+13,b+8-Math.round((y-46)/5)));
     if(/^key/.test(tool)){const n=(resp(it.id)?.key||[]).length;return n<7?{acc:tool.slice(3),x:44+n*11,d}:null}
     const c=it.mode==='scale'?Math.max(0,Math.min(4,Math.floor((x-G.x0)/G.cw))):0;return{c,x:G.x0+c*G.cw+(it.mode==='triad'?30:16),d}};
   const paint=()=>{el.querySelector('.ghost')?.remove();if(g){const t=document.createElement('div');t.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg"><g class="ghost">${g.acc?gl(AG[g.acc],g.x,yOf(g.d,it.clef,46)):noteG({d:g.d,a:''},it.clef,g.x,46,{head:it.mode==='interval'?'q':'w'})}</g></svg>`;el.append(t.firstChild.firstChild)}};
   el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);g=pos(e);el.down=1;paint()};
   el.onpointermove=e=>{if(!el.down&&e.pointerType!=='mouse')return;g=pos(e);paint()};
   el.onpointerleave=()=>{if(!el.down){g=null;paint()}};el.onpointercancel=()=>{el.down=0;g=null;paint()};
   el.onpointerup=()=>{el.down=0;if(!g)return;push(it);const v={...(resp(it.id)||{})};
     if(g.acc){v.key=[...(v.key||[]),{d:g.d,a:g.acc}];delete v.none}
     else{const N=(v.notes||[]).map(c=>c?[...c]:c),c=g.c,col=N[c]||[];const ex=col.findIndex(n=>n.d===g.d);
       if(ex>=0){if(v.sel&&v.sel[0]===c&&v.sel[1]===ex){col.splice(ex,1);v.sel=null}else v.sel=[c,ex];N[c]=col}
       else if(it.mode==='triad'){if(col.length>=3){HIST[it.id].pop();return}col.push({d:g.d,a:''});N[c]=col;v.sel=[c,col.length-1]}else{N[c]=[{d:g.d,a:''}];v.sel=[c,0]}v.notes=N}
     setResp(it.id,v);redraw(it.id)}})}
const HIST={};const push=it=>(HIST[it.id]??=[]).push(JSON.stringify(resp(it.id)??null));
on.st=(id,k)=>{const it=findIt(id),v={...(resp(id)||{})};if(k.startsWith('tool-')){tool=k.slice(5);redraw(id);return}
  if(k==='undo'){const h=HIST[id]?.pop();if(h)setResp(id,JSON.parse(h)??undefined);redraw(id);return}push(it);
  if(k==='clear'){setResp(id,undefined);redraw(id);return}if(k==='none'){setResp(id,v.none?undefined:{none:1,key:[]});redraw(id);return}
  if(k.startsWith('stem-'))v.stem=k.slice(5);
  else if(v.sel){const N=v.notes.map(c=>c?c.map(n=>({...n})):c),n=N[v.sel[0]][v.sel[1]];if(k.startsWith('acc-')){const a=k.slice(4);n.a=n.a===a?'':a}else{const d=n.d+ +k.slice(3),b=BOT[it.clef];if(d>=b-5&&d<=b+13&&!N[v.sel[0]].some(x=>x.d===d))n.d=d}v.notes=N}
  setResp(id,v);redraw(id)};
document.addEventListener('click',e=>{const sc=e.target.closest('[data-find]');if(!sc)return;const id=sc.dataset.find,it=findIt(id);if(!it||!act||act.id!==id)return;const sv=sc.querySelector('svg'),r=sv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*it.p.w,y=(e.clientY-r.top)/r.height*it.p.h;let best=-1,bd=26;
  it.p.obj.forEach((o,i)=>{const dx=Math.max(o.x-x,0,x-o.x-o.w),dy=Math.max(o.y-y,0,y-o.y-o.h),d=Math.hypot(dx,dy)+Math.sqrt(o.w*o.h)/40;if(d<bd){bd=d;best=i}});if(best<0)return;const v=[...(resp(id)||[])];v[act.i]=best;setResp(id,v);
  let n=it.p.terms.findIndex((_,i)=>v[i]==null);act=n<0?null:{id,i:n};redraw(id)});

/* ---------- Results ---------- */
const num=x=>x%1?x.toFixed(1):String(x);
const SECN={ear:'Ear training',theory:'Written theory',history:'Music history'};
function byReq(atoms){const m=new Map;atoms.filter(a=>a.earned<a.pts).forEach(a=>{if(!m.has(a.req))m.set(a.req,[]);m.get(a.req).push(a)});return[...m].sort((a,b)=>b[1].reduce((s,x)=>s+x.pts-x.earned,0)-a[1].reduce((s,x)=>s+x.pts-x.earned,0))}
const strip=s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent};
function smsText(){const{t,g}=lastResult,n=store.get('name',''),parts=['ear','theory','history'].map(p=>{const a=g.atoms.filter(x=>x.part===p);return a.length?`${SECN[p]} ${num(a.reduce((s,x)=>s+x.earned,0))}/${a.reduce((s,x)=>s+x.pts,0)}`:''}).filter(Boolean);
  const miss=byReq(g.atoms);let s=`${n||'Student'}: ${KIND[t.kind]}, Form ${t.form}\n${num(g.earned)}/${t.pts} (${g.pct}%), ${rating(g.pct)}\n${parts.join(', ')}`;
  s+=miss.length?'\n\nMISSED'+miss.map(([r,l])=>`\n\n${REQ[r]}`+l.filter(a=>a.yours!=='No answer').map(a=>`\n- ${a.q} ${strip(a.ask)}: put ${strip(String(a.yours))}, answer ${strip(String(a.correct))}`).join('')+(l.some(a=>a.yours==='No answer')?`\n- Left blank: ${[...new Set(l.filter(a=>a.yours==='No answer').map(a=>a.q))].join(', ')}`:'')).join(''):'\n\nNothing missed!';return s}
const smsHref=()=>`sms:${teacher()?'+1'+teacher():''}?&body=${encodeURIComponent(smsText())}`;
function missCard(a,i){ITEMS['m'+i]=a;const F=(x,c)=>x?`<div class="fig ${c||''}">${x}</div>`:'';const noteOnly=a.note&&a.earned===a.pts;
  return`<div class="miss ${/piece/.test((a.figY||'')+(a.figC||''))||(a.wideY||a.wideC||'').length>9000?'long':''} ${noteOnly?'okn':''}"><p class="q"><b>${a.q||''}</b> ${a.ask}</p>${F(a.fig)}<div class="cmp"><div class="you"><span>${noteOnly?'Your answer, correct':a.earned>0&&a.earned<a.pts?`Your answer, ${num(a.earned)} of ${a.pts}`:'Your answer'}</span><p><i>${a.yours}</i></p>${F(a.figY)}${F(a.wideY,'scroll')}</div><div class="right"><span>Correct answer</span><p>${a.correct}</p>${F(a.figC)}${F(a.wideC,'scroll')}</div></div><p class="why">${a.why}</p>${a.play?`<p class="ears">${playBtn('m'+i,'play','Hear it again')}${a.play2?playBtn('m'+i,'play2',a.play2.label):''}</p>`:''}</div>`}
function results(){const{t,g}=lastResult,miss=byReq(g.atoms),notes=g.atoms.filter(a=>a.note&&a.earned===a.pts);let i=0;pad.hidden=true;act=null;
  const parts=['ear','theory','history'].map(p=>{const a=g.atoms.filter(x=>x.part===p);return a.length&&t.kind==='full'?`<li>${SECN[p]} <b>${num(a.reduce((s,x)=>s+x.earned,0))} of ${a.reduce((s,x)=>s+x.pts,0)}</b></li>`:''}).join('');
  view(`<header class="bar">${btn('home','Home','link')}<span>Form ${t.form}</span></header>
  <section class="score"><div><h1>${num(g.earned)} out of ${t.pts}</h1><p class="rate">${g.pct}%, ${rating(g.pct)}</p><ul>${parts}</ul><p class="hint">Superior is 90 to 100. This is practice, not an official score.</p></div>
  <form class="send" id="send"><label for="nm">Your name</label><input id="nm" autocomplete="given-name" value="${esc(store.get('name',''))}"><a class="pri btn" id="sms" href="#">Text results to my teacher</a><p class="hint" id="smsn">${teacher()?'Your messages open with everything filled in. Just press send.':'Your messages open with everything filled in. Choose your teacher and press send.'}</p>${btn('copy','Copy results instead','link')}</form></section>
  ${miss.length?`<section><div class="mh"><h2>What you missed</h2>${btn('practice','Practice these','pri')}</div>${miss.map(([r,l])=>`<div class="rq"><h3>${REQ[r].split(': ').slice(1).join(': ')?cap(REQ[r].split(': ')[1]):cap(REQ[r])}</h3><p class="req">${REQ[r].split(':')[0]}</p>${l.map(a=>missCard(a,i++)).join('')}</div>`).join('')}<div class="foot"><span></span>${btn('practice','Practice these','pri')}</div></section>`:'<section><h2>You didn’t miss anything</h2><p class="lead">Every answer was right. Try a new test to keep it that way.</p></section>'}
  ${notes.length?`<section><h2>Right, with a tip</h2>${notes.map(a=>missCard(a,i++)).join('')}</section>`:''}<div class="foot">${btn('printres','Print results','sec')}${btn('new:'+t.kind,'Take a new test','sec')}</div>`);
  const nm=$('#nm'),upd=()=>{store.set('name',nm.value.trim());$('#sms').href=smsHref()};nm.oninput=upd;upd();$('#send').onsubmit=e=>e.preventDefault()}
on.copy=async b=>{try{await navigator.clipboard.writeText(smsText());b.textContent='Copied. Paste it into a message'}catch{const p=document.createElement('textarea');p.value=smsText();p.rows=8;b.after(p);p.select();b.textContent='Copy the text below'}};
on.printres=()=>{document.body.classList.add('pr-res');window.print();setTimeout(()=>document.body.classList.remove('pr-res'),500)};
on.practice=()=>{const w={};lastResult.g.atoms.filter(a=>a.earned<a.pts).forEach(a=>w[a.skill]=(w[a.skill]||0)+a.pts-a.earned);const ks=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,10),q=[];while(q.length<Math.max(6,Math.min(10,ks.length)))q.push(ks[q.length%ks.length]);startDrill(q,'Practice what you missed',1)};

/* ---------- Skill practice: one question at a time ---------- */
on.drill=k=>startDrill(Array(k==='find'||k==='bars'?3:8).fill(k),SKNAME[k]);
function startDrill(q,title,back){drillState={q,title,back,i:0,right:0,resp:{},seed:Math.floor(Math.random()*1e6)};drillNext()}
function drillNext(){const D=drillState;if(D.i>=D.q.length)return drillDone();D.sec=drill(D.q[D.i],D.seed+D.i*13);D.done=0;act=null;pad.hidden=true;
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
on.home();
