/* ---------- Seeded test generator ---------- */
function rng(seed){let a=(seed*2654435761)>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  for(let i=0;i<5;i++)f();
  return{f,int:n=>Math.floor(f()*n),pick:a=>a[Math.floor(f()*a.length)],chance:p=>f()<p,
    shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}}}
const clefs=r=>r.shuffle(['treble','bass']);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/* An atom is one scored point: what was asked, what the student did, what is right and why. */
const atom=(skill,req,ask,ok,yours,correct,why,x={})=>({skill,req,ask,pts:1,earned:ok===true?1:+ok||0,yours:yours||'No answer',correct,why,...x});

/* Consecutive forms walk through every key, so any four forms in a row cover all seven. */
const rot=(form,n,k=0)=>Array.from({length:n},(_,i)=>KEYS[mod(form*n+i+k,7)]);
const tonicOct=(root,clef)=>clef==='treble'?4:(['F','G','A','B'].includes(root)?2:3);

const PART={
 letter:{label:'Letter',opts:[...'ABCDEFG']},acc:{label:'Sign',optional:1,opts:['#','b','n'],show:v=>ASYM[v],aria:v=>AG[v]},
 mode:{label:'Major or minor',opts:['Major','minor']},type:{label:'Type',opts:['M','H'],show:v=>v==='M'?'M (melodic)':'H (harmonic)',short:v=>v},
 size:{label:'Size',opts:[2,3,4,5,6,7,8],show:v=>ORD[v],short:v=>v},
 ts:{label:'Time signature',opts:['2/4','3/4','4/4','6/4','3/8','6/8'],show:v=>tsSvg(v),svg:1,aria:v=>v.replace('/',' ')},
 num:{label:'Beats',opts:[1,2,3,4,5,6,7,8]},
 note:{label:'Note',opts:['e','q','qd','h','hd','w'],show:v=>tok(v),svg:1,aria:v=>TNAME[v]},
 rest:{label:'Rest',opts:['re','rq','rqd','rh','rhd','rw'],show:v=>tok(v),svg:1,aria:v=>TNAME[v]},
 sym:{label:'Symbol',opts:Object.keys(SYM),show:v=>SYM[v].s(),svg:1,aria:v=>SYM[v].aria||'symbol'}};
const partText=(p,v)=>{const P=PART[p];return v===undefined?'':p==='note'||p==='rest'?TNAME[v]:p==='sym'?SYM[v].n:p==='acc'?ASYM[v]:p==='size'?ORD[v]:p==='type'?(v==='M'?'melodic ':'harmonic '):p==='mode'?' '+v:String(v)};
const slotText=(parts,v)=>v?parts.map(p=>partText(p,v[p])).join('').trim():'';
const noteAns=n=>({letter:letter(n.d),acc:n.a||undefined});
const eqNote=(v,n)=>!!v&&v.letter===letter(n.d)&&(ACC[v.acc||'']===ACC[n.a||'']);

const GEN={};
/* ---------- Ear training ---------- */
const LN=(m)=>({60:0});
const naturals=(lo,hi)=>{const o=[];for(let d=lo;d<=hi;d++)o.push({d,a:''});return o};
GEN.hl=(r,n)=>{const ups=r.shuffle(n>1?[true,false,...Array(n-2).fill(0).map(()=>r.chance(.5))]:[r.chance(.5)]);
  return{title:'Higher or lower',instr:'Listen to each set of notes. Is the 2nd note <b>higher</b> or <b>lower</b>?',pinstr:'Write ‘H’ if the 2nd note is higher, ‘L’ if the 2nd note is lower.',
   items:ups.map(up=>{const a={d:(up?28:36)+r.int(5),a:''},gap=5+r.int(6),b={d:a.d+(up?gap:-gap),a:''};
    return{w:'choice',opts:['Higher','Lower'],play:{seq:[[a],[b]],g:1},script:`${pname(a)}, then ${pname(b)}`,ans:up?0:1,
     grade(v){return[atom('hl','E1','Is the 2nd note higher or lower?',v===this.ans,this.opts[v],this.opts[this.ans],`The notes were ${pname(a)} and then ${pname(b)}, so the sound moved ${up?'up':'down'}. Sing both notes: your voice ${up?'rises to a brighter, thinner sound':'drops to a darker, fuller sound'}.`,{play:this.play})]}}})}};
GEN.earTri=(r,n,form=r.int(9999))=>{const qs=n>1?r.shuffle(['M','m']):[r.pick(['M','m'])];return{title:'Major or minor triad',instr:'Listen to each triad. Is it <b>Major</b> or <b>minor</b>?',pinstr:'Draw a ✓ on the blank to identify the triad as Major or minor.',
   items:qs.map((q,i)=>{const k=KEYS[mod(form*n+i,7)],t=triad(k,q,['A','B','G'].includes(k)?3:4);return{w:'choice',opts:['Major','minor'],play:{seq:[t],d:2.4},script:`${k} ${qual(q)} triad: ${t.map(pname).join(', ')} together`,ans:q==='M'?0:1,
     grade(v){const other=triad(k,q==='M'?'m':'M',octave(t[0].d));return[atom('earTri','E3','Major or minor triad?',v===this.ans,this.opts[v],this.opts[this.ans],`This was ${k} ${qual(q)} (${t.map(nname).join(', ')}). Major triads sound bright and settled. Minor triads sound darker. Only the middle note is different.`,{play:this.play,play2:{seq:[other],d:2.4,label:`Compare with ${k} ${qual(q==='M'?'m':'M')}`}})]}}})}};
const INTS=[['m2',1,1],['M2',1,2],['m3',2,3],['M3',2,4]];
const SONG={m2:['a tight squeeze to the very next key','“Für Elise” (its first two notes)'],M2:['a comfortable step','“Mary Had a Little Lamb” (its first two notes)'],m3:['a small, slightly sad skip','“Hey Jude” (its first two notes)'],M3:['a bright, open skip','“When the Saints Go Marching In” (its first two notes)']};
GEN.earInt=(r,n)=>{const ty=r.shuffle(INTS).slice(0,n),dir=r.shuffle([true,false]);return{title:'Intervals by ear',instr:'Listen to each interval. Is it a <b>M2, m2, M3</b> or <b>m3</b>?',pinstr:'Draw a ✓ on the blank to identify the interval played.',
   items:ty.map(([name,st,semi],i)=>{let lo,hi;do{const d=28+r.int(9);lo={d,a:''};const k=midi(lo)+semi-midi({d:d+st});hi={d:d+st,a:k===1?'#':k===-1?'b':k?'x':''}}while(hi.a==='x'||['F♭','C♭','E♯','B♯'].includes(nname(hi)));
    const up=dir[i%2],seq=up?[[lo],[hi]]:[[hi],[lo]];return{w:'choice',opts:['M2','m2','M3','m3'],play:{seq,g:1},script:`${seq.map(s=>pname(s[0])).join(', then ')} (${name}, ${up?'ascending':'descending'})`,ans:['M2','m2','M3','m3'].indexOf(name),
     grade(v){const y=this.opts[v];let why=`The notes were ${seq.map(s=>nname(s[0])).join(' and ')}, which are ${semi} half step${semi>1?'s':''} apart. A ${name} sounds like ${SONG[name][0]}. Think of ${SONG[name][1]}.`;
      if(y&&y[1]===name[1])why+=` You had the size right. Listen for Major as the wider one and minor as the narrower one.`;else if(y)why+=` A 2nd moves to a neighbor note. A 3rd skips over one.`;
      return[atom('earInt','E4','Which interval?',v===this.ans,y,name,why,{play:this.play})]}}})}};
GEN.earScale=(r,n,form=r.int(9999))=>{const qs=n>1?r.shuffle(['M','m']):[r.pick(['M','m'])];return{title:'Major or minor scale',instr:'Listen to each 5-note scale. Is it <b>Major</b> or <b>minor</b>?',pinstr:'Draw a ✓ on the blank to identify the 5-note scale as Major or minor.',
   items:qs.map((q,i)=>{const k=KEYS[mod(form*n+i+3,7)],o=['A','B','G'].includes(k)?3:4,t=penta(k,q,o);return{w:'choice',opts:['Major','minor'],play:{seq:t.map(x=>[x]),g:.48},script:`${k} ${qual(q)}: ${t.map(pname).join(' ')}`,ans:q==='M'?0:1,
     grade(v){const alt=penta(k,q==='M'?'m':'M',o);return[atom('earScale','E2','Major or minor scale?',v===this.ans,this.opts[v],this.opts[this.ans],`This was ${k} ${qual(q)} (${t.map(nname).join(' ')}). Listen closely to the 3rd note. It is higher in Major and a half step lower in minor.`,{play:this.play,play2:{seq:alt.map(x=>[x]),g:.48,label:`Compare with ${k} ${qual(q==='M'?'m':'M')}`}})]}}})}};
const EARBARS={'2/4':[['q','q'],['ee','q'],['q','ee'],['qd','e'],['eeee'],['h']],'3/4':[['q','q','q'],['h','q'],['ee','q','q'],['q','ee','q'],['qd','e','q'],['q','h'],['q','q','ee']],'4/4':[['q','q','h'],['h','q','q'],['ee','ee','h'],['q','ee','h'],['qd','e','h'],['q','q','ee','q'],['hd','q']]};
GEN.earRhythm=(r,n)=>({title:'Same or different',instr:'Listen to two rhythms. Are they the <b>same</b> or <b>different</b>?',pinstr:'Listen to two rhythms. Draw a ✓ on the blank to show if they are the same or different.',
   items:Array.from({length:n},()=>{const ts=r.pick(['2/4','3/4','4/4']),B=EARBARS[ts],one=[r.pick(B),r.pick(B)],is=r.chance(.5),two=[...one];if(!is){const i=r.int(2);do two[i]=r.pick(B);while(same(two[i],one[i]))}
    const show=x=>`<span class="rhy">${tsSvg(ts)}${x[0].map(t=>tok(t)).join('')}${barSvg()}${x[1].map(t=>tok(t)).join('')}${barSvg(1)}</span>`;
    const words=x=>x.map(b=>b.map(t=>TNAME[t]).join(', ')).join(' | ');
    return{w:'choice',opts:['Same','Different'],play:{rhythm:[one.flat(),two.flat()],bar:+ts[0]},script:`In ${ts}, on one note. First: ${show(one)} Second: ${show(two)}`,ans:is?0:1,
     grade(v){const k=two.findIndex((b,i)=>!same(b,one[i]));return[atom('earRhythm','E5r','Same or different rhythm?',v===this.ans,this.opts[v],this.opts[this.ans],(is?'Both rhythms were exactly alike. ':`Measure ${k+1} changed. `)+'Tap the first rhythm with your hand, then keep tapping it while the second one plays. If your hand stops matching, they are different.'+`<span class="two">${show(one)}${show(two)}</span>`,{play:this.play})]}}})});
GEN.earDir=(r,n)=>({title:'Melody direction',instr:'Listen to the melody. Is it <b>ascending</b> (going up) or <b>descending</b> (going down)?',pinstr:'Draw a ✓ on the blank to show the direction of the melody.',
   items:Array.from({length:n},()=>{const up=r.chance(.5);let d=up?28+r.int(4):36+r.int(4);const m=[{d,a:''}];for(let i=0;i<5;i++){d+=(up?1:-1)*r.pick([1,1,2]);m.push({d,a:''})}
    return{w:'choice',opts:['Ascending','Descending'],play:{seq:m.map(x=>[x]),g:.5},script:m.map(pname).join(' '),ans:up?0:1,grade(v){return[atom('earDir','E5d','Ascending or descending?',v===this.ans,this.opts[v],this.opts[this.ans],`The melody was ${m.map(nname).join(' ')}. It started ${up?'low and climbed':'high and came down'}. Ascending goes up, like climbing stairs. Descending goes down.`,{play:this.play})]}}})});

/* The kind of note a student dragged in: w, h or q. kindWrong gives the sentence to show, or ''. */
const KN={w:'whole',h:'half',q:'quarter'};
const kindWrong=(ns,want)=>{const b=ns.find(n=>n.k&&n.k!==want);return b?`Use ${KN[want]} notes here. You used ${ns.every(n=>n.k===b.k)?'':'some '}${KN[b.k]} notes. `:''};
const kindText=(ns,want)=>kindWrong(ns,want)?` (${[...new Set(ns.map(n=>KN[n.k||want]))].join(' and ')} notes)`:'';
const mineNote=(n,clef,x,top,stem)=>noteG(n,clef,x,top,{head:n.k||'w',stem:n.k&&n.k!=='w'?n.s||stem||stemDir(n.d,clef):undefined});
const mineChord=(g,clef,x,top)=>g.some(n=>n.k&&n.k!=='w')?g.map(n=>mineNote(n,clef,x,top)).join(''):chordG(g,clef,x,top);

/* ---------- Notes and intervals ---------- */
const PLACE={treble:'Treble lines are E G B D F and the spaces spell F A C E.',bass:'Bass lines are G B D F A and the spaces are A C E G.'};
GEN.names=(r,n)=>{const plan=n>=4?[['treble',0],['treble',1],['bass',0],['bass',1]]:Array.from({length:n},()=>[r.pick(['treble','bass']),r.chance(.35)?1:0]);
  const signs=r.shuffle(['#','b','n','']);const used=new Set;
  const items=plan.map(([clef,out],i)=>{let x;do{const b=BOT[clef];let d;
     if(!out)d=b-1+r.int(11);else d=clef==='treble'?r.pick([26,27,28,27,40,41,42]):r.pick([28,29,30,29,14,15,16]);
     x={d,a:signs[i%4]};if(['E♯','B♯','F♭','C♭'].includes(nname(x)))x.a=''}while(used.has(clef+x.d));used.add(clef+x.d);return{clef,x}})
  return{title:'Note names',instr:'Write the <b>letter name</b> of each note. Include any sharp, flat or natural. <b>Look at the clef signs.</b>',pinstr:'Write the <b>letter name</b> of each note on the blank below. (<i>Ex.</i> G, C♯, D♭) <b>Look at the clef signs.</b>',
   items:items.map(({clef,x})=>({w:'slots',slots:[['letter','acc']],cell:o=>noteCell(x,clef,o),clef,ansT:[x.a==='n'?letter(x.d):nname(x)],ans:[noteAns(x)],
    grade(v){const s=v&&v[0],ok=eqNote(s,x),oc=clef==='treble'?'bass':'treble',ot=letter(x.d-BOT[clef]+BOT[oc]);let why;
     const b=BOT[clef],st=x.d-b,led=st<-1||st>9;
     if(s&&s.letter===letter(x.d))why=`The letter is right, but check the sign in front of the note. ${x.a==='#'?'It has a sharp (♯), which raises it a half step.':x.a==='b'?'It has a flat (♭), which lowers it a half step.':x.a==='n'?'It has a natural sign (♮), which means no sharp or flat.':'There is no sharp or flat here.'}`;
     else if(s&&s.letter===ot)why=`${s.letter} would be right in ${oc} clef, but this is ${clef} clef. ${PLACE[clef]}`;
     else why=led?`This note sits on ledger lines. Start at the ${st>9?'top':'bottom'} line of the staff, ${letter(st>9?b+8:b)}, and step ${st>9?'up':'down'} one letter for each line and space until you reach ${letter(x.d)}.`:`${PLACE[clef]} This note is ${st<0?'in the space just below the staff':st>8?'in the space just above the staff':st%2?'in space '+((st+1)/2):'on line '+(st/2+1)}, so it is ${letter(x.d)}.`;
     return[atom('names',s&&s.letter===letter(x.d)?'T1d':'T1c','Name the note',ok,slotText(['letter','acc'],s),this.ansT[0],why,{fig:this.cell({end:1})})]}}))}};
function countUp(a,b){const lo=Math.min(a,b),hi=Math.max(a,b),o=[];for(let d=lo;d<=hi;d++)o.push(letter(d)+' '+(d-lo+1));return o.join(', ')}
GEN.intervals=(r,n)=>{const sizes=r.shuffle([2,3,4,5,6,7,8]).slice(0,n),h=r.shuffle(n>1?[true,false,r.chance(.5)]:[r.chance(.5)]),cl=clefs(r);
  return{title:'Intervals',per:2,instr:'Identify the following intervals by <b>type</b> and <b>size</b>.',pinstr:'Identify the following intervals by <b>type</b> and <b>size</b>. Write “M” for melodic intervals and “H” for harmonic intervals. (1 point for type and 1 point for size)',ex:1,
   items:sizes.map((z,i)=>{const clef=cl[i%2],b=BOT[clef],lo=b-1+r.int(11-z+1),A={d:lo,a:''},B={d:lo+z-1,a:''},sw=r.chance(.4),harm=h[i%3],a=sw?B:A,bb=sw?A:B;
    return{w:'slots',slots:[['type','size']],clef,cell:o=>intervalCell(a,bb,harm,clef,o),ansT:[(harm?'H':'M')+z],ans:[{type:harm?'H':'M',size:z}],
     grade(v){const s=v&&v[0]||{},f={fig:this.cell({end:1})};const T=x=>x==='M'?'Melodic':x==='H'?'Harmonic':'';
      return[atom('intervals','T1e','Melodic or harmonic?',s.type===(harm?'H':'M'),T(s.type),harm?'Harmonic':'Melodic',harm?'The two notes are stacked, so they sound together. That is harmonic, like harmony.':'The notes come one after the other, like a melody. That is melodic.',f),
       atom('intervals','T1e','What size is the interval?',s.size===z,ORD[s.size]||'',ORD[z],`Count every line and space, and count the first note as 1: ${countUp(a.d,bb.d)}.`+(s.size===z-1?' You may have started counting after the first note.':''),f)]}}})}};
GEN.noteWrite=(r,n)=>{const kinds=r.shuffle(['w','h','q']),cl=clefs(r),signs=n>1?r.shuffle([r.pick(['#','b']),r.pick(['','n'])]):[r.pick(['#','b','n',''])];
  return{title:'Draw notes',instr:'Draw each note on the staff. Use the correct kind of note and any sharp, flat or natural. <b>Look at the clef signs.</b>',
   items:Array.from({length:n},(_,i)=>{const clef=cl[i%2],kd=kinds[i],a=signs[i%2],b=BOT[clef];let x;do x={d:b+r.int(9),a};while(['E♯','B♯','F♭','C♭'].includes(nname(x)));
    const L=letter(x.d),nm=L+(a?ASYM[a]:''),right=kd==='w'?undefined:stemDir(x.d,clef),pic=(m,hd,st,c)=>cell(110,clef,(q,y)=>noteG(m,clef,q+26,y,{head:hd,stem:hd==='w'?undefined:st}),{end:1,cls:c});
    return{w:'staff',mode:'note',clef,kd,prompt:`${cap(KN[kd])} note, ${nm}`,blank:()=>blankCell(150,clef),key:()=>pic(x,kd,right,'ans'),
     grade(v){const k=v&&v.notes&&v.notes[0]&&v.notes[0][0],hd=k?k.k||kd:kd,pOk=!!k&&letter(k.d)===L,aOk=!!k&&ACC[k.a||'']===ACC[a],nOk=pOk&&aOk&&hd===kd,sOk=!!k&&hd!=='w'&&!!v.stem&&(k.d===MID[clef]||v.stem===stemDir(k.d,clef)),near=k&&pOk?k.d:x.d,want=kd==='w'?undefined:stemDir(near,clef);let why='';
      if(k){if(hd!==kd)why+=`You drew a ${KN[hd]} note. ${SYMTIP[kd]} `;if(!pOk)why+=`You drew ${letter(k.d)}. ${PLACE[clef]} `;else if(!aOk)why+=a?`It needs a ${a==='#'?'sharp':a==='b'?'flat':'natural'} in front of the note. `:'It needs no sign in front of the note. '}else why+=PLACE[clef]+' ';
      if(kd!=='w'&&!sOk)why+=want==='down'?'Notes on the middle line or higher have stems down, on the left side.':'Notes below the middle line have stems up, on the right side.';
      return[atom('noteWrite',k&&!pOk?'T1c':k&&hd!==kd?'T1a':k&&!aOk?'T1d':nOk&&kd!=='w'&&!sOk?'T1s':'T1c',`Draw: ${this.prompt.toLowerCase().replace(/[^ ]+$/,nm)}`,kd==='w'?nOk:(nOk?.5:0)+(sOk?.5:0),k?`${nname(k)}, ${KN[hd]} note${hd==='w'?'':v.stem?', stem '+v.stem:', no stem'}`:'',`${nm}, ${KN[kd]} note${want?', stem '+want:''}`,why.trim(),{figY:k?pic(k,hd,v.stem,'mine'):'',figC:pic({d:near,a},kd,want,'ans')})]}}})}};
GEN.drawInt=(r,n)=>{const sizes=r.shuffle([2,3,4,5,6,7,8]).slice(0,n),cl=clefs(r),dirs=r.shuffle(Array.from({length:n},(_,i)=>i%2===0));
  return{title:'Draw intervals',instr:'Draw the melodic intervals below using <b>quarter notes</b>. <b>Use stem placement rules.</b>',
   items:sizes.map((z,i)=>{const clef=cl[i%2],b=BOT[clef],up=n===1?r.chance(.5):dirs[i],s=up?b-1+r.int(11-z+1):b+9-r.int(11-z+1),t=s+(up?1:-1)*(z-1),giv={d:s,a:''},lab=`${up?'Up':'Down'} a${z===8?'n':''} ${ORD[z]}`;
    const right=stemDir(t,clef),pic=(d,st,c,hd='q',a='')=>cell(150,clef,(x,y)=>noteG(giv,clef,x+14,y,{head:'q',stem:stemDir(s,clef)})+(d===null?'':`<g class="${c}">${noteG({d,a},clef,x+62,y,{head:hd,stem:hd==='w'?undefined:st})}</g>`),{end:1});
    return{w:'staff',mode:'interval',clef,given:giv,prompt:lab,blank:()=>cell(150,clef,(x,y)=>noteG(giv,clef,x+12,y,{head:'q',stem:stemDir(s,clef)})),key:()=>pic(t,right,'ans'),
     grade(v){const k=v&&v.notes&&v.notes[0]&&v.notes[0][0],kw=k?kindWrong([k],'q'):'',nOk=!!k&&k.d===t&&!kw&&!ACC[k.a||''],sOk=!!k&&k.k!=='w'&&!!v.stem&&(k.d===MID[clef]||v.stem===stemDir(k.d,clef));let why=kw;
      if(k&&ACC[k.a||''])why+='This one needs no sharp or flat. ';
      if(!k||k.d!==t)why+=`Count the given note as 1 and go ${up?'up':'down'}: ${Array.from({length:z},(_,j)=>letter(s+(up?j:-j))+' '+(j+1)).join(', ')}. `;
      if(!sOk)why+=k&&k.k!=='w'&&!v.stem?'The note still needs a stem. ':'';
      if(!sOk||!nOk)why+=right==='down'?'Notes on the middle line or higher have stems down, on the left side.'+(t===MID[clef]?' On the middle line, up is fine too.':''):'Notes below the middle line have stems up, on the right side.';
      return[atom('drawInt',nOk?'T1s':'T1e',`Draw ${lab.toLowerCase()} from ${letter(s)}`,(nOk?.5:0)+(sOk?.5:0),k?`${nname(k)}${kindText([k],'q')}, ${v.stem&&k.k!=='w'?'stem '+v.stem:'no stem'}`:'',`${letter(t)}, stem ${right}`,why,{figY:k?pic(k.d,v.stem,'mine',k.k||'q',k.a):'',figC:pic(t,right,'ans')})]}}})}};

/* ---------- Key signatures ---------- */
const lastSharp=k=>{const c=MAJSIG[k];return c>0?`The last sharp is ${letter(SHARPS[c-1])}♯. Go up one half step and you land on ${k}.`:k==='F'?'One flat (B♭) is F Major. This is one to memorize.':'No sharps or flats is C Major.'};
const MINLIST='A none, E 1 sharp, B 2 sharps, D 1 flat, G 2 flats, C 3 flats, F 4 flats';
function keyItem(k,q,clef){const c=(q==='M'?MAJSIG:MINSIG)[k],list=sigAcc(c,clef);return{w:'slots',slots:[['letter']],suf:qual(q),clef,cell:o=>sigCell(list,clef,o),ansT:[k],ans:[{letter:k}],
  grade(v){const s=v&&v[0]&&v[0].letter;let why;if(q==='M')why=lastSharp(k);else{why=`${k} minor has ${sigText(c)}${c?' ('+sigNames(c)+')':''}. Minor keys to know: ${MINLIST}.`;if(s&&MAJSIG[s]===c)why=`${s} is the <b>Major</b> key with this signature, but the question asks for the <b>minor</b> key. `+why}
   return[atom(q==='M'?'keyMajor':'keyMinor',q==='M'?'T4M':'T4m',`Identify the ${qual(q)} key`,s===k,s?s+' '+qual(q):'',k+' '+qual(q),why,{fig:this.cell({end:1,w:120})})]}}}
GEN.keyId=(r,n,form)=>{const c=clefs(r);return{title:'Identify key signatures',instr:'Identify the <b>Major</b> or <b>minor</b> key for each key signature below. <b>Look at the word beside each blank.</b>',
  items:[...rot(form,2).map((k,i)=>keyItem(k,'M',c[i])),...rot(form,2,4).map((k,i)=>keyItem(k,'m',c[1-i]))]}};
GEN.keyMajor=(r,n,form)=>({title:'Major key signatures',instr:'Identify the <b>Major</b> key for the key signature.',items:rot(form,n).map(k=>keyItem(k,'M',r.pick(['treble','bass'])))});
GEN.keyMinor=(r,n,form)=>({title:'Minor key signatures',instr:'Identify the <b>minor</b> key for the key signature.',items:rot(form,n).map(k=>keyItem(k,'m',r.pick(['treble','bass'])))});
/* A key signature must have the right signs, in the right order, on the right lines and spaces. */
function checkSig(key,count,clef){const want=sigAcc(count,clef),L=x=>letter(x.d)+ASYM[x.a],w=want.map(L),g=(key||[]).map(L);
  const miss=w.filter(x=>!g.includes(x)),extra=g.filter((x,i)=>!w.includes(x)||g.indexOf(x)!==i);
  if(miss.length||extra.length)return{ok:false,msg:[miss.length?'It is missing '+miss.join(', ')+'.':'',extra.length?[...new Set(extra)].join(', ')+(extra.length>1?' do':' does')+' not belong.':''].join(' ').trim()};
  const wide=w.length>1,kind=wide?(count>0?'sharps':'flats'):(count>0?'sharp':'flat');
  if(!same(g,w))return{ok:false,place:1,msg:`You have the right ${kind}, but they are out of order. The order is ${w.join(', ')}.`};
  if(!same((key||[]).map(x=>x.d),want.map(x=>x.d)))return{ok:false,place:1,msg:`You have the right ${kind} in the right order, but not every one is on its usual line or space. Compare yours with the answer.`};
  return{ok:true}}
GEN.keyWrite=(r,n,form)=>{const c=clefs(r);return{title:'Write key signatures',instr:'Draw the key signature for each <b>Major</b> key. <b>Look at the clef signs.</b> If a key has none, choose “No sharps or flats.”',pinstr:'Draw the key signature for each <b>Major</b> key. <b>Look at the clef signs.</b> If a key has no sharps or flats, write “none.”',
  items:rot(form,n,1).map((k,i)=>{const clef=c[i%2],count=MAJSIG[k];return{w:'staff',mode:'key',clef,prompt:k+' Major',blank:()=>blankCell(190,clef),key:()=>sigCell(sigAcc(count,clef),clef,{w:190,cls:'ans'})+(count?'':'<i>none</i>'),
   grade(v){const key=v&&v.key||[],done=!!v&&(key.length||v.none),ch=checkSig(key,count,clef),ok=done&&ch.ok;
    return[atom('keyWrite','T4w',`Draw the ${k} Major key signature`,ok,done?(key.length?key.map(nname).join(', '):'none'):'',sigNames(count),(ok?'':done&&ch.place?ch.msg:(done?ch.msg+' ':'')+(count>0?`Sharps always come in this order: F C G D A E B. To find a key, stop at the sharp just below its name: ${k} Major stops at ${letter(SHARPS[count-1])}♯.`:k==='F'?'F Major has one flat, B♭.':'C Major has no sharps or flats.')),{figY:key.length?sigCell(key,clef,{w:140,end:1,cls:'mine'}):'',figC:sigCell(sigAcc(count,clef),clef,{w:140,end:1,cls:'ans'})})]}}})}};

/* ---------- Triads ---------- */
const TRIWHY=(k,q)=>{const t=triad(k,q,4).map(nname);return`${k} ${qual(q)} is ${t.join(', ')}. In a ${qual(q)} triad, the bottom two notes are ${q==='M'?'4':'3'} half steps apart and the top two are ${q==='M'?'3':'4'}.`};
function modes(form,n,k){if(n===1){const i=mod(form+k,14);return[[KEYS[i%7],i<7?'M':'m']]}return[[KEYS[mod(form*2+k,7)],'M'],[KEYS[mod(form*2+k+3,7)],'m']]}
GEN.triId=(r,n,form)=>{const c=clefs(r);return{title:'Identify triads',instr:'Choose the correct triad. <b>Look at the clef signs.</b>',pinstr:'Circle the correct triad. <b>Look at the clef signs.</b>',
  items:r.shuffle(modes(form,n,0)).map(([k,q],i)=>{const clef=c[i%2],o=tonicOct(k,clef),k2=r.pick(KEYS.filter(x=>x!==k)),C=r.shuffle([[k,q],[k,q==='M'?'m':'M'],[k2,q]]);
   return{w:'choice',pic:1,prompt:`${k} ${qual(q)}`,opts:C.map(([a,b])=>chordCell(triad(a,b,tonicOct(a,clef)),clef,{end:1,w:104})),names:C.map(([a,b])=>`${a} ${qual(b)}`),ans:C.findIndex(x=>x[0]===k&&x[1]===q),
    grade(v){const y=C[v];return[atom('triId','T3i',`Identify the ${k} ${qual(q)} triad`,v===this.ans,y?this.names[v]:'',`${k} ${qual(q)}`,(y&&y[0]===k?`You picked ${this.names[v]}. The root is right, but the middle note makes it ${qual(y[1])}. `:y?`The bottom note names a root-position triad, and the one you picked starts on ${y[0]}. `:'')+TRIWHY(k,q),{figY:y?this.opts[v]:'',figC:this.opts[this.ans]})]}}})}};
GEN.triName=(r,n,form)=>{const c=clefs(r);return{title:'Name triads',instr:'Name the following triads. Be sure to label <b>Major</b> or <b>minor</b>.',ex:1,
  items:r.shuffle(modes(form,n,2)).map(([k,q],i)=>{const clef=c[i%2],t=triad(k,q,tonicOct(k,clef));return{w:'slots',slots:[['letter','mode']],clef,cell:o=>chordCell(t,clef,o),ansT:[`${k} ${qual(q)}`],ans:[{letter:k,mode:qual(q)}],
   grade(v){const s=v&&v[0]||{},ok=s.letter===k&&s.mode===qual(q);return[atom('triName','T3n','Name the triad',ok,slotText(['letter','mode'],s),`${k} ${qual(q)}`,(s.letter===k?'The letter is right. Now check the middle note. ':s.letter?`A root-position triad is named for its bottom note, ${k}. `:'')+TRIWHY(k,q),{fig:this.cell({end:1})})]}}})}};
GEN.triSpell=(r,n,form)=>({title:'Spell triads',instr:'Spell the triads on the blanks below.',items:r.shuffle(modes(form,n,4)).map(([k,q])=>{const t=triad(k,q,4);return{w:'slots',slots:t.map(()=>['letter','acc']),prompt:`${k} ${qual(q)}`,ansT:t.map(nname),ans:t.map(noteAns),
   grade(v){const ok=!!v&&t.every((x,i)=>eqNote(v[i],x)),y=v?t.map((_,i)=>slotText(['letter','acc'],v[i])||'?').join(', '):'',L=v&&t.every((x,i)=>v[i]&&v[i].letter===letter(x.d));return[atom('triSpell','T3s',`Spell ${k} ${qual(q)}`,ok,y,t.map(nname).join(', '),(L?'The letters are right, so check the sharps and flats. ':'Start on the root and skip a letter each time. ')+TRIWHY(k,q))]}}})});
function gotNotes(v){return(v&&v.notes||[]).flat().filter(Boolean)}
GEN.triWrite=(r,n,form)=>{const c=clefs(r);return{title:'Write triads',instr:'Draw the following root-position triads using <b>whole</b> notes. <b>Look at clef signs.</b>',items:r.shuffle(modes(form,n,6)).map(([k,q],i)=>{const clef=c[i%2],t=triad(k,q,tonicOct(k,clef));
  return{w:'staff',mode:'triad',clef,cols:1,prompt:`${k} ${qual(q)}`,blank:()=>blankCell(190,clef),key:()=>chordCell(t,clef,{w:190,cls:'ans'}),
   grade(v){const g=gotNotes(v).sort((a,b)=>a.d-b.d),kw=kindWrong(g,'w'),shape=g.length===3&&g[1].d-g[0].d===2&&g[2].d-g[1].d===2,ok=shape&&!kw&&t.every((x,j)=>letter(g[j].d)===letter(x.d)&&ACC[g[j].a||'']===ACC[x.a||'']);
    const why=!g.length?'':g.length!==3?'A triad needs three notes. ':!shape?'A root-position triad stacks up evenly, all on lines or all in spaces. ':letter(g[0].d)!==k?`The bottom note must be ${k}. `:kw||'The notes are in the right places, so check the sharps and flats. ';
    return[atom('triWrite','T3w',`Draw a ${k} ${qual(q)} triad`,ok,g.map(nname).join(', ')+kindText(g,'w'),t.map(nname).join(', '),why+TRIWHY(k,q),{figY:g.length?cell(100,clef,(x,y,w)=>mineChord(g,clef,(x+w)/2-2,y),{end:1,cls:'mine'}):'',figC:chordCell(t,clef,{end:1,cls:'ans'})})]}}})}};

/* ---------- Five-note scales ---------- */
const PAT={M:'whole, whole, half, whole',m:'whole, half, whole, whole'};
const SCWHY=(k,q)=>`${k} ${qual(q)} is ${penta(k,q,4).map(nname).join(' ')}. The steps in a ${qual(q)} 5-note scale go ${PAT[q]}.`;
const plain=ns=>ns.map(n=>({d:n.d,a:''}));
const underSig=(ns,c)=>{const m=Object.fromEntries(sigAcc(c).map(x=>[letter(x.d),x.a]));return ns.map(n=>({d:n.d,a:m[letter(n.d)]||''}))};
const shape=ns=>ns.map(n=>midi(n)-midi(ns[0])).join();
function scaleIdItem(r,k,q,useSig,clef){const o=tonicOct(k,clef),mk=(a,b)=>penta(a,b,tonicOct(a,clef));let C;
  const k2=r.pick(KEYS.filter(x=>x!==k));
  if(useSig){const P=plain(mk(k,'M'));const bad=r.pick(KEYS.filter(x=>{const s=shape(underSig(P,MAJSIG[x]));return x!==k&&s!==PENTA.M.join()&&s!==PENTA.m.join()&&midi(underSig(P,MAJSIG[x])[0])===midi(P[0])}).concat([]))||null;
    C=[{t:`${k} Major`,ns:P,s:MAJSIG[k],ok:1},{t:`${k2} Major`,ns:plain(mk(k2,'M')),s:MAJSIG[k2]}];
    if(bad!==null)C.push({t:`notes on ${k} with the key signature of ${bad} Major`,ns:P,s:MAJSIG[bad],sg:1});
    else{const k3=r.pick(KEYS.filter(x=>x!==k&&x!==k2));C.push({t:`${k3} Major`,ns:plain(mk(k3,'M')),s:MAJSIG[k3]})}}
  else C=[{t:`${k} ${qual(q)}`,ns:mk(k,q),ok:1},{t:`${k} ${qual(q==='M'?'m':'M')}`,ns:mk(k,q==='M'?'m':'M'),par:1},{t:`${k2} ${qual(q)}`,ns:mk(k2,q)}];
  C=r.shuffle(C);const pic=c=>scaleCell(c.ns,clef,{w:useSig?262:230,sig:c.s!==undefined?sigAcc(c.s,clef):null,end:1});
  return{w:'choice',pic:2,prompt:`${k} ${qual(q)}`,opts:C.map(pic),names:C.map(c=>c.t),ans:C.findIndex(c=>c.ok),how:useSig?'sig':'acc',
   grade(v){const y=C[v];let w='';if(y&&!y.ok)w=y.sg?`The notes start on ${k}, but the key signature is wrong. ${k} Major has ${sigText(MAJSIG[k])}${MAJSIG[k]?' ('+sigNames(MAJSIG[k])+')':''}. `:y.par?`You picked ${y.t}. It starts on ${k}, but the 3rd note makes it ${qual(q==='M'?'m':'M')}. `:`You picked ${y.t}. The first note names the scale. `;
    return[atom('scaleId','T4i',`Identify the ${k} ${qual(q)} scale`,v===this.ans,y?y.t:'',`${k} ${qual(q)}`,w+SCWHY(k,q)+(useSig?' Here the key signature supplies the sharps or flats.':''),{figY:y?this.opts[v]:'',figC:this.opts[this.ans]})]}}}
GEN.scaleId=(r,n,form)=>{const c=clefs(r),K=(i)=>KEYS[mod(form+i,7)];const all=[[KEYS[mod(form*2,7)],'M',1],[KEYS[mod(form*2+1,7)],'M',0],[KEYS[mod(form*2+5,7)],'m',0]];
  const use=n===1?[[...modes(form,1,0)[0],0]].map(([k,q])=>[k,q,q==='M'&&r.chance(.5)?1:0]):r.shuffle(all);
  return{title:'Identify scales',instr:'Choose the correct 5-note scale. <b>Look at the clef signs</b> and check for key signatures.',pinstr:'Circle the correct 5-note scale. <b>Look at the clef signs</b> and check for key signatures.',items:use.map(([k,q,s],i)=>scaleIdItem(r,k,q,s,c[i%2]))}};
GEN.scaleName=(r,n,form)=>({title:'Name scales',instr:'Write the note names for each 5-note scale.',items:r.shuffle(modes(form,n,5)).map(([k,q])=>{const t=penta(k,q,4);return{w:'slots',slots:t.map(()=>['letter','acc']),prompt:`${k} ${qual(q)}`,ansT:t.map(nname),ans:t.map(noteAns),
   grade(v){const ok=!!v&&t.every((x,i)=>eqNote(v[i],x)),y=v?t.map((_,i)=>slotText(['letter','acc'],v[i])||'?').join(' '):'',L=v&&t.every((x,i)=>v[i]&&v[i].letter===letter(x.d));return[atom('scaleName','T4n',`Name the notes of ${k} ${qual(q)}`,ok,y,t.map(nname).join(' '),(L?'The letters are right, so check the sharps and flats. ':'Use five letters in a row, starting on '+k+'. ')+SCWHY(k,q))]}}})});
GEN.scaleWrite=(r,n,form)=>{const stemmed=r.int(n);const c=clefs(r),use=n===1?modes(form,1,3):r.shuffle([[KEYS[mod(form*2+3,7)],'M'],[KEYS[mod(form*2+4,7)],'M'],[KEYS[mod(form*2+2,7)],'m']]);
  return{title:'Write scales',instr:'Draw the following 5-note scales, going up. Use the <b>kind of note</b> named for each one, and <b>use stem placement rules.</b> For <b>Major</b>, you may use a key signature or accidentals. For <b>minor</b>, use accidentals only. <b>Look at clef signs.</b>',
   items:use.map(([k,q],i)=>{const clef=c[i%2],t=penta(k,q,tonicOct(k,clef)),cnt=MAJSIG[k],hd=(n===1?r.chance(.5):i===stemmed)?r.pick(['h','q']):'w';
    return{w:'staff',mode:'scale',clef,cols:5,kd:hd,allowKey:q==='M',prompt:`${k} ${qual(q)}, ${KN[hd]} notes`,blank:()=>blankCell(312,clef),key:()=>q==='M'&&cnt?`<span class="two">${scaleCell(t,clef,{w:250,cls:'ans',hd})}<i>or</i>${scaleCell(plain(t),clef,{w:290,sig:sigAcc(cnt,clef),cls:'ans',hd})}</span>`:scaleCell(t,clef,{w:250,cls:'ans',hd}),
     grade(v){const cols=v&&v.notes||[],g=[0,1,2,3,4].map(j=>cols[j]&&cols[j][0]),have=g.filter(Boolean),key=v&&v.key||[],sg=key.length>0,ch=sg?checkSig(key,cnt,clef):{ok:true};
      const places=have.length===5&&g.every((x,j)=>letter(x.d)===letter(t[j].d)&&x.d-g[0].d===j);const sm=Object.fromEntries(key.map(x=>[letter(x.d),x.a]));
      const eff=x=>ACC[x.a||(sg?sm[letter(x.d)]||'':'')],pit=places&&g.every((x,j)=>eff(x)===ACC[t[j].a]);
      const kw=kindWrong(have,hd),ok=places&&pit&&!kw&&ch.ok&&(!sg||q==='M');const red=ok&&sg&&g.some(x=>x.a),stems=hd!=='w',sOk=!stems||(have.length===5&&have.every(x=>x.k!=='w'&&(x.d===MID[clef]||x.s===stemDir(x.d,clef))));let why='';
      if(ok)why=red?'Correct. The key signature already covers those sharps or flats, so you don’t need to write them beside the notes too.':'';
      else{if(have.length||sg){if(!places)why=have.length<5?'A 5-note scale needs five notes. ':`Start on ${k} and fill every line and space in a row. `;else if(sg&&!ch.ok)why=ch.place?ch.msg+' ':`Your key signature for ${k} Major isn’t right. ${ch.msg} It has to show the whole key, even sharps or flats that aren’t in the five notes. `;else why=kw||'The notes are in the right places, so check the sharps and flats. '}
       why+=SCWHY(k,q)+(q==='M'&&cnt?` With a key signature, draw ${sigNames(cnt)} first and then plain notes.`:!t.some(x=>x.a)?' This one needs no sharps or flats.':'')}
      if(stems&&!sOk)why=(ok?'The notes are right. ':why+' ')+'Check the stems: notes below the middle line have stems up, on the right side. Notes on the middle line or higher have stems down, on the left side.'+(have.some(x=>x.d===MID[clef])?' On the middle line, up is fine too.':'');
      const fy=have.length||sg?cell(262,clef,(x,y,w)=>{const gp=(w-x-12)/5;return g.map((n,j)=>n?mineNote(n,clef,x+14+j*gp,y):'').join('')},{sig:key,end:1,cls:'mine'}):'';
      return[atom('scaleWrite',ok&&!sOk?'T1s':'T4s',`Draw a ${k} ${qual(q)} 5-note scale in ${KN[hd]} notes`,stems?(ok?.5:0)+(sOk?.5:0):ok,(sg?'key signature '+key.map(nname).join(', ')+'; ':'')+have.map(nname).join(' ')+kindText(have,hd)+(stems&&have.length&&!sOk?', stems not all correct':''),t.map(nname).join(' '),why,{note:red,figY:fy,figC:scaleCell(t,clef,{w:240,end:1,cls:'ans',hd})})]}}})}};

/* ---------- Rhythm ---------- */
const BARS={
 '2/4':['q q','h','qd e','ee q','q ee','q rq','rq q','eeee','ee rq','e re q','q e re'],
 '3/4':['q q q','h q','hd','qd e q','ee q q','q ee q','q rh','rh q','ee h','q q rq','eeee q','qd e rq','q h'],
 '4/4':['w','h h','h q q','hd q','qd e h','ee q h','q ee h','q q h','h rh','rh h','qd e q q','hd rq','eeee h','q rq h','eeee q q','h qd e','q h q','rh qd e','qd e rh','qd re h'],
 '6/4':['hd hd','h q h q','hd q q q','hd h q','q q q hd','hd h rq','h q hd','hd rhd','hd ee q q','h q q q q','rhd hd','h rq hd'],
 '3/8':['eee','q e','qd','e q','re ee','ee re','q re'],
 '6/8':['eee eee','q e q e','qd qd','hd','qd q e','q e eee','eee qd','qd rqd','qd eee','eee q e','rqd eee','q e qd','eee q re']};
const PROOF={'3/4':['q q q','h q','ee q q','q ee q','eeee q','q h','q q rq','ee h','q rh','rh q'],'6/8':['eee eee','q e q e','q e eee','eee q e','qd eee','eee qd']};
/* Fingerprints of rhythm lines that must never be produced */
const AVOID=[1768557920, 3181006697, 2962708601, 1076040859, 3472643962, 2740477922, 2879282279, 2340537383, 433227227, 1498775697, 1820397317, 1037927901, 3345032415, 2042245571],hash=s=>[...s].reduce((a,c)=>(Math.imul(a,33)^c.charCodeAt(0))>>>0,5381);
const split=s=>s.split(' ');
const measures=(r,ts,n)=>{const b=r.shuffle(BARS[ts]);let o=b.slice(0,n);if(PROOF[ts]&&!o.some(x=>PROOF[ts].includes(x)))o[r.int(n)]=r.pick(PROOF[ts].filter(x=>!o.includes(x)));return o.map(split)};
const fresh=(make,sig)=>{let m;do m=make();while(AVOID.includes(hash(sig(m))));return m};
const TSWHY=ts=>{const[a,b]=ts.split('/');return`In ${ts}, each measure holds ${a} beats and ${b==='4'?'a quarter note':'an eighth note'} gets one beat.`};
const inBeats=(t,ts)=>ts[2]==='4'?totalText(tdur(t)):String(tdur(t));
const tally=(m,ts)=>m.map(t=>`${TNAME[t]} = ${inBeats(t,ts)}`).join(', ');
const rhy=(ms,ts,end=1)=>`<span class="rhy">${ts?tsSvg(ts):''}${ms.map(m=>m.map(t=>tok(t)).join('')).join(barSvg())}${end?barSvg(1):barSvg()}</span>`;
GEN.bars=(r,n,form,x={})=>({title:'Bar lines',per:4,instr:'Add bar lines as needed. <b>Look at the time signature.</b>',items:Array.from({length:n},()=>{const ts=x.ts||r.pick(Object.keys(BARS)),ms=fresh(()=>measures(r,ts,5),m=>ts+':'+m.flat().join(' ')),toks=ms.flat(),want=[];let k=0;ms.slice(0,4).forEach(m=>{k+=m.length;want.push(k)});
   return{w:'bars',ts,toks,want,ms,keyT:()=>rhy(ms,ts),sig:ts+':'+toks.join(' '),
    grade(v){const g=v||[],hit=want.filter(w=>g.includes(w)).length,ex=g.filter(w=>!want.includes(w)).length,e=Math.max(0,hit-ex);const row=(L,c)=>`<span class="rhy ${c}">${tsSvg(ts)}${toks.map((t,i)=>tok(t)+(L.includes(i+1)?barSvg():'')).join('')}${barSvg(1)}</span>`;
     const A=atom('bars','T2a',`Add bar lines in ${ts}`,false,g.length?`${hit} of 4 in the right place${ex?', '+ex+' extra':''}`:'','4 bar lines, as shown',`${TSWHY(ts)} Add up the notes and draw a bar line each time you reach ${ts[0]}. The first measure is ${tally(ms[0],ts)}.`,{wideY:g.length?row(g,'mineb'):'',wideC:row(want,'ansb')});A.pts=4;A.earned=e;return[A]}}})});
GEN.timesig=(r,n,form,x={})=>{const list=x.ts||r.shuffle(Object.keys(BARS)).slice(0,n);return{title:'Time signatures',instr:'Write the correct time signature for each example below.',items:list.map(ts=>{const ms=fresh(()=>measures(r,ts,ts[0]==='6'&&ts[2]==='4'?3:4),m=>m.map(x=>x.join(' ')).join('|'));
   return{w:'slots',slots:[['ts']],wide:()=>rhy(ms,''),ansT:[ts],ans:[{ts}],sig:ms.map(m=>m.join(' ')).join('|'),
    grade(v){const y=v&&v[0]&&v[0].ts;return[atom('timesig','T2a','Write the time signature',y===ts,y,ts,`Add up the first measure: ${tally(ms[0],ts)}. That makes ${ts[0]} ${ts[2]==='4'?'quarter-note':'eighth-note'} beats. `+(y==='3/4'&&ts==='6/8'?'3/4 and 6/8 hold the same total, but here the eighth notes group in threes, which means 6/8.':y==='6/8'&&ts==='3/4'?'3/4 and 6/8 hold the same total, but here the notes group in quarter-note beats, which means 3/4.':''),{wideC:rhy(ms,ts)})]}}})}};
const CANMISS={note:{'2/4':[1,2],'3/4':[1,2,4],'4/4':[1,2,4,6],'6/4':[2,4,6],'6/8':[1,2,3],'3/8':[1,2]},rest:{'2/4':[1,2],'3/4':[1,2,4],'4/4':[1,2,4],'6/4':[2,4,6],'6/8':[1,3],'3/8':[1]}};
function missing(kind){const R=kind==='rest',sk=R?'missRest':'missNote';return(r,n,form,x={})=>{const ts=x.ts||r.pick(R?['2/4','3/4','4/4','6/4','6/8']:['2/4','3/4','4/4','6/4','6/8']),ok=CANMISS[kind][ts];
  const pool=[];BARS[ts].forEach(s=>{const m=split(s);if(m.length<2)return;m.forEach((t,i)=>{if(/^ee/.test(t))return;if(!ok.includes(DUR[t]))return;if(R&&t[0]==='r'||!R&&t[0]!=='r'||R&&DUR[t]===2&&ts!=='6/8'||R&&DUR[t]===1&&m[i-1]&&/d$/.test(m[i-1])){if(m.some((u,j)=>j!==i&&u[0]==='r'))return;pool.push([m,i,DUR[t]])}})});
  let out=[],tries=0;do{out=[];const p=r.shuffle(pool);for(const q of p){const b=q[0].filter((_,j)=>j!==q[1]).join(' ')+q[1];if(out.length<n&&!out.some(o=>o.b===b)&&out.filter(o=>o.q[2]===q[2]).length<Math.ceil(n/2)+(tries>8?1:0))out.push({b,q})}tries++}while(out.length<n&&tries<20);
  return{title:R?'Missing rest':'Missing note',ts,instr:`Fill in the <b>ONE ${R?'REST':'NOTE'}</b> that has been left out of each measure. <b>Look at the time signature.</b>`,pinstr:`Above each arrow, place the <b>ONE ${R?'REST':'NOTE'}</b> that has been left out in each measure. <b>Look at the time signature.</b>`,items:out.map(({q:[m,i,d]})=>{const a=(R?RESTOF:NOTEOF)[d];
   return{w:'gap',slots:[[kind]],ts,m,at:i,a,ansT:[TNAME[a]],ans:[{[kind]:a}],grade(v){const y=v&&v[0]&&v[0][kind],rest=m.filter((_,j)=>j!==i),sum=rest.reduce((s,t)=>s+DUR[t],0),show=(t,c)=>`<span class="rhy">${tsSvg(ts)}${m.map((u,j)=>j===i?tok(t,{cls:c}):tok(u)).join('')}${barSvg(1)}</span>`;const un=e=>ts[2]==='4'?totalText(e):String(e);
     return[atom(sk,'T2a',`Find the missing ${kind} in ${ts}`,y===a,y?TNAME[y]:'',TNAME[a],`${TSWHY(ts)} The measure already has ${un(sum)}: ${tally(rest,ts)}. It needs ${un(d)} more, which is ${/^e/.test(TNAME[a])?'an':'a'} ${TNAME[a]}.`,{wideC:show(a,'ans')})]}}})}}}
GEN.missNote=missing('note');GEN.missRest=missing('rest');
GEN.beats=(r,n,form)=>{const asNote=n===1?r.chance(.5):form%2===0,T=['q','h','hd','qd','e','ee','rq','rh','rqd','re','w','rw','q~h','h~q'];const seen=new Set,items=[];
  while(items.length<n){const tie=items.length===0&&n>1,k=2+r.int(2),l=Array.from({length:k},()=>r.pick(T));if(tie)l[0]=r.pick(['q~h','h~q','q~q','hd~q']);const s=l.reduce((a,t)=>a+tdur(t),0);if(s%2||s>16||s<4||l.every(t=>t[0]==='r')||(asNote&&![4,6,8].includes(s))||seen.has(l.join())||l.filter(t=>t==='w'||t==='rw').length>1)continue;seen.add(l.join());
   const a=asNote?NOTEOF[s]:s/2,part=asNote?'note':'num',eq=`<span class="rhy eq">${l.map(t=>tok(t)).join('<b>+</b>')}<b>=</b></span>`;
   items.push({w:'slots',slots:[[part]],eq,ansT:[asNote?TNAME[a]:a],ans:[{[part]:a}],grade(v){const y=v&&v[0]&&v[0][part];const nm=t=>t.split('~').map(u=>TNAME[u]).join(' tied to ')+' = '+totalText(tdur(t));
     return[atom('beats',l.some(t=>t.includes('~'))?'T2b':'T1a',asNote?'Add the beats and write one note':'Add the beats',y===a,y===undefined?'':asNote?TNAME[y]:y,asNote?`${TNAME[a]} (${s/2} beats)`:a,`${l.map(nm).join(', ')}. That adds up to ${s/2}.`+(l.some(t=>t.includes('~'))?' A tie joins two notes into one longer sound, so add them together.':'')+(l.some(t=>/d(~|$)/.test(t)&&t!=='rhd')?' A dot adds half of the note’s own value.':''),{wideC:eq})]}})}
  return{title:'Music math',instr:asNote?'Write <b>one note</b> (not a number) that receives the total number of beats in 4/4 time for each group.':'Write the total number of beats in 4/4 time for each music math problem.',items}};

/* ---------- Symbols ---------- */
const SYMREQ=k=>['sharp','flat','natural'].includes(k)?'T1d':['pp','p','mp','mf','f','ff'].includes(k)?'T1b':k==='fermata'?'T2b':['cresc','dim'].includes(k)?'H6':k==='stacc'?'H5':'T1a';
const SYMTIP={w:'A whole note is open with no stem.',h:'A half note is open with a stem.',hd:'A dotted half note is open, with a stem and a dot.',q:'A quarter note is filled in with a stem.',qd:'A dotted quarter note is filled in, with a stem and a dot.',e:'An eighth note is filled in, with a stem and one flag.',ee:'Two eighth notes share one beam.',rw:'A whole rest hangs down from the line.',rh:'A half rest sits on top of the line, like a hat.',rhd:'A half rest sits on the line like a hat. The dot goes beside it.',rq:'A quarter rest looks like a zigzag.',rqd:'A dotted quarter rest is a zigzag with a dot beside it.',re:'An eighth rest looks like a slanted 7.',sharp:'A sharp has two lines up and two lines across. It raises a note a half step.',flat:'A flat looks like a narrow b. It lowers a note a half step.',natural:'A natural looks like a small box with tails. It cancels a sharp or flat.',pp:'Pianissimo is very soft.',p:'Piano is soft.',mp:'Mezzo means “moderately,” so mezzo piano is moderately soft.',mf:'Mezzo means “moderately,” so mezzo forte is moderately loud.',f:'Forte is loud.',ff:'Fortissimo is very loud.',fermata:'A fermata looks like an eye over the note. Hold it.',accent:'An accent is a small wedge that fits over one note.',cresc:'A crescendo opens up as the sound gets louder.',dim:'A decrescendo (or diminuendo) closes as the sound gets softer.',stacc:'A staccato dot goes above or below the notehead. A dot beside the note makes it longer instead.',repeat:'A repeat sign is a double bar with two dots.'};
GEN.symbols=(r,n)=>{const P=[['w','hd','h','q','qd','e','ee'],['rw','rh','rhd','rq','rqd','re'],['sharp','flat','natural'],['pp','p','mp','mf','f','ff'],['fermata','accent','repeat','cresc','dim','stacc']];let L=n>=6?P.map(p=>r.pick(p)):[r.pick(r.pick(P))];while(L.length<n){const k=r.pick(r.pick([P[0],P[1],P[4]]));if(!L.includes(k))L.push(k)}
  return{title:'Symbols',instr:'Choose the correct musical symbol for each name.',pinstr:'Draw the correct musical symbol in the boxes below.',items:r.shuffle(L).map(k=>({w:'slots',slots:[['sym']],symName:k==='dim'?r.pick(['decrescendo','diminuendo']):SYM[k].n.replace(' (soft)',''),k,ansT:[SYM[k].n],ans:[{sym:k}],
   grade(v){const y=v&&v[0]&&v[0].sym;return[atom('symbols',SYMREQ(k),`Draw: ${this.symName}`,y===k,y?SYM[y].n:'',this.symName,SYMTIP[k]+(y&&y!==k?` You chose the ${SYM[y].n}.`:''),{figY:y?SYM[y].s():'',figC:SYM[k].s()})]}}))}};

/* ---------- Matching and history ---------- */
const COMP=TERMS.filter(t=>t.c),WORDS=TERMS.filter(t=>!t.c);
const clash=(a,b)=>(a.no||[]).includes(b.t)||(b.no||[]).includes(a.t);
const GROUPS=(()=>{const g=[[],[],[],[]],R=rng(77);R.shuffle(WORDS).sort((a,b)=>(b.no?1:0)-(a.no?1:0)).forEach(t=>{const c=g.filter(x=>!x.some(y=>clash(t,y))&&x.length<11).sort((a,b)=>a.length-b.length)[0];c.push(t)});return g})();
const termWhy=(t,y)=>(y?`${cap(y.t)} means “${y.d}.” `:'')+(t.c?TIP[t.t]:`${cap(t.t)}: ${t.d}. ${TIP[t.t]||''}`);
const cap=s=>s[0].toUpperCase()+s.slice(1);
GEN.match=(r,n,form)=>{const L=[...COMP,...GROUPS[mod(form,4)]];for(const t of r.shuffle(WORDS)){if(L.length>=17)break;if(!L.includes(t)&&!L.some(x=>clash(x,t)))L.push(t)}
  const left=[...L].sort((a,b)=>a.t.toLowerCase()<b.t.toLowerCase()?-1:1),right=r.shuffle(L).map(t=>({t,say:t.x&&r.chance(.5)?t.x:t.d}));
  return{title:'Terms and composers',per:17,instr:'Match the terms with their definitions.',pinstr:'Match the correct term in the left column to its definition in the right column. Write the matching letter in the blank.',items:[{w:'match',left,right,
   grade(v){return right.map(({t,say},i)=>{const y=v&&v[i]!==undefined&&v[i]!==null?left[v[i]]:null;return atom(t.c?'composers':'terms'+t.g,'H'+t.g,`“${say}”`,y===t,y?y.t:'',t.t,termWhy(t,y))})}}]}};
function termMC(r,t){const pool=r.shuffle(WORDS).filter(x=>x!==t&&!clash(x,t)),o=[t];for(const x of pool){if(o.length>3)break;if(!o.some(y=>clash(x,y)))o.push(x)}const O=r.shuffle(o),rev=r.chance(.35),say=t.x&&r.chance(.5)?t.x:t.d;
  return{w:'choice',col:1,prompt:rev?`What does <b>${esc(t.t)}</b> mean?`:`Which term means “${esc(say)}”?`,opts:O.map(x=>rev?cap(x.d):x.t),ans:O.indexOf(t),grade(v){const y=O[v];return[atom('terms'+t.g,'H'+t.g,rev?t.t:`“${say}”`,y===t,y?this.opts[v]:'',this.opts[this.ans],termWhy(t,rev||y===t?null:y))]}}}
function compMC(r,f){const O=['Bach','Beethoven','Mozart'];return{w:'choice',prompt:esc(f[2]),opts:O,ans:O.indexOf(f[0]),grade(v){return[atom('composers','H'+f[1],f[2],O[v]===f[0],O[v],f[0],TIP[f[0]])]}}}
GEN.composers=(r,n)=>({title:'Composers',instr:'Choose the correct composer.',items:r.shuffle(FACTS).slice(0,n).map(f=>compMC(r,f))});
for(const g of[4,5,6])GEN['terms'+g]=(r,n)=>({title:`Grade ${g} terms`,instr:'Choose the correct answer.',items:r.shuffle(WORDS.filter(t=>t.g===g)).slice(0,n).map(t=>termMC(r,t))});

/* ---------- Find it in the music ---------- */
const DYN={pp:'pianissimo',p:'piano',mp:'mezzo piano',mf:'mezzo forte',f:'forte',ff:'fortissimo'};
function melody(r,sig,len,lo,hi){let d=lo+2+r.int(hi-lo-3);const o=[];for(let i=0;i<len;i++){o.push(d);let s;do s=r.pick([1,-1,1,-1,2,-2]);while(d+s<lo||d+s>hi);d+=s}return o}
function pianoPiece(r){const key=r.pick(['F','G','D','A']),ts=r.pick(['3/4','4/4']),b=+ts[0],W=620,T=44,B=146,X0=104+Math.abs(MAJSIG[key])*10.5,mw=(W-X0-14)/3,obj=[];let s='';
  const add=(tags,x,y,w,h,m,also=[])=>{obj.push({tags,x,y,w,h,m,also})}; // also: signs this note carries, so tapping the note counts for them
  const sg=sigAcc(MAJSIG[key]),sb=sigAcc(MAJSIG[key],'bass');
  s+=staffLines(22,W,T)+staffLines(22,W,B)+ln(22,T,22,B+40,1.3);
  const bh=B+40-T;s+=`<path transform="translate(8 ${B+40}) scale(.045 ${(-bh/1000).toFixed(4)})" d="${GLYPH.brace.d}"/>`;add(['brace'],4,T,16,bh,0);
  s+=clefG('treble',26,T)+clefG('bass',26,B)+sigG(sg,'treble',60,T)+sigG(sb,'bass',60,B);const ks=sg.length*10.5;add(['key signature'],58,T-6,ks+4,52,1);add(['key signature'],58,B-6,ks+4,52,1);
  s+=tsG(ts,64+ks+4,T)+tsG(ts,64+ks+4,B);add(['time signature'],66+ks,T,20,40,1);add(['time signature'],66+ks,B,20,40,1);
  for(let m=1;m<3;m++){const x=X0+m*mw;s+=ln(x,T,x,B+40,1.3);add(['bar line'],x-4,T,8,bh,m)}s+=ln(W-7,T,W-7,B+40,1.3)+ln(W-2,T,W-2,B+40,4);add(['double bar'],W-10,T,10,bh,3);
  const mel=melody(r,key,b*2,31,37),pos=[];for(let i=0;i<b*2;i++){const m=Math.floor(i/b);pos.push(X0+m*mw+16+(i%b)*(mw-20)/b)}
  mel[b]=mel[b-1];const acc=r.pick([0,1,b+1]);                       // tie crosses the first bar line
  mel.forEach((d,i)=>{const x=pos[i],dir=stemDir(d,'treble'),y=yOf(d,'treble',T);s+=noteG({d,a:''},'treble',x,T,{head:'q',stem:dir});add(['note'],x-2,y-7,16,14,Math.floor(i/b)+1,[...(i===acc?['accent']:[]),...(i===b||i===b-1?['tied notes']:[])]);
    if(i===acc){const ay=T-14;s+=gl('accent',x-1,ay+4);add(['accent'],x-4,ay-8,22,14,Math.floor(i/b)+1)}});
  {const d=mel[b],x1=pos[b-1]+6,x2=pos[b]+6,dn=stemDir(d,'treble')==='up',y=yOf(d,'treble',T)+(dn?9:-9),c=dn?11:-11;s+=`<path d="M${x1} ${y}Q${(x1+x2)/2} ${y+c*1.3} ${x2} ${y}Q${(x1+x2)/2} ${y+c*.9} ${x1} ${y}Z"/>`;add(['tied notes'],x1,Math.min(y,y+c),x2-x1,12,1)}
  const last=mel[2*b-1],fin={d:last>34?last-1:last+1,a:''},fx=X0+2*mw+(mw-30)/2;
  s+=b===4?noteG(fin,'treble',fx,T,{head:'w'}):noteG(fin,'treble',fx,T,{head:'h',stem:stemDir(fin.d,'treble'),dot:1});add(['note'],fx-2,yOf(fin.d,'treble',T)-7,20,14,3,['fermata']);s+=gl('fermata',fx-4,T-10);add(['fermata'],fx-8,T-30,34,24,3);
  for(let m=0;m<3;m++){const d=r.pick([19,20,21,22,23]),x=m===2?fx:X0+m*mw+16,o={head:b===4?'w':'h',stem:b===4?null:stemDir(d,'bass'),dot:b===3};s+=noteG({d,a:''},'bass',x,B,o);add(['note'],x-2,yOf(d,'bass',B)-7,20,14,m+1)}
  const dy=r.pick(Object.keys(DYN));s+=gl(dy,X0+6,T+80);add([DYN[dy]],X0+2,T+64,GLYPH[dy].w*.04+8,22,1);
  const dir=r.pick(['cresc','dim']),hx=X0+mw+14,hw=mw-34;s+=`<g transform="translate(${hx} ${T+66})">${hair(dir,hw)}</g>`;const hn=dir==='cresc'?['crescendo']:['decrescendo','diminuendo'];add(hn,hx,T+64,hw,20,2);
  const P=B+74,ps=r.int(3),e1=X0+mw*2-22;
  if(ps===0){s+=gl('ped',X0+8,P)+gl('pedUp',e1-10,P);add(['pedal mark'],X0+4,P-22,38,26,1);add(['pedal mark'],e1-14,P-20,26,24,2)}
  else{const x1=X0+12,xm=X0+mw+14;s+=`<path d="M${x1} ${P-12}V${P}H${ps===1?e1:xm}${ps===2?`l7 -11l7 11H${e1}`:''}V${P-12}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;add(['pedal mark'],x1,P-14,e1-x1,16,1)}
  const extra=r.shuffle([r.pick(hn),DYN[dy],r.pick(['brace','bar line','double bar']),'accent',r.pick(['key signature','time signature'])]).slice(0,2);
  return{w:W+16,h:B+90,body:s,obj,terms:r.shuffle(['tied notes','fermata','pedal mark',...extra]),cap:'For piano'}}
function violinPiece(r){const key=r.pick(['G','D','A']),ts=r.pick(['3/4','4/4']),b=+ts[0],W=620,T=54,ks=MAJSIG[key]*10.5,X0=72+ks+12,obj=[];let s='';const add=(tags,x,y,w,h,m)=>obj.push({tags,x,y,w,h,m,also:[]});
  s+=staffLines(0,W,T)+clefG('treble',4,T)+sigG(sigAcc(MAJSIG[key]),'treble',40,T)+tsG(ts,44+ks,T);add(['key signature'],38,T-6,ks+4,52,0);add(['time signature'],44+ks,T,20,40,0);
  const n=1+2*b+(b-1),mel=melody(r,key,n,31,38),uw=34,mw=(W-X0-uw-10)/(2*b+b-1+.6);const pos=[X0];for(let i=1;i<n;i++)pos.push(X0+uw+8+(i-1)*mw+Math.floor((i-1)/b)*6);
  const bar=x=>{s+=ln(x,T,x,T+40,1.3);add(['bar line'],x-4,T,8,40,0)};bar(pos[1]-10);bar(pos[1+b]-10);bar(pos[1+2*b]-10);
  const lastI=b===4?n-2:n-1;                                            // final note: half or quarter, so the last measure is one beat short
  const N=[];for(let i=0;i<=lastI;i++){const d=mel[i],x=pos[i],y=yOf(d,'treble',T),long=b===4&&i===lastI,dir=stemDir(d,'treble');s+=noteG({d,a:''},'treble',x,T,{head:long?'h':'q',stem:dir});const q=d-30,pl=q%2===0?`a note on line ${q/2+1}`:`a note in space ${(q+1)/2}`;
    const tags=['note'];if(q>=0&&q<=8)tags.push(pl);if(i===0)tags.push('upbeat');add(tags,x-2,y-7,16,14,i===0?0:Math.floor((i-1)/b)+1);N.push({d,x,y,dir,pl:q>=0&&q<=8?pl:null,o:obj.at(-1)})}
  const bow=(i,k)=>{s+=gl(k,N[i].x-1,T-14);add([k==='upBow'?'up bow':'down bow'],N[i].x-4,T-34,20,24,i?1:0);N[i].o.also.push(k==='upBow'?'up bow':'down bow')};const bows=r.shuffle(['upBow','downBow']);bow(1,bows[0]);bow(1+2*b,bows[1]); /* never on the upbeat, so upbeat and bowing have separate answers */
  const sl=b===4?[2,4]:[2,3];{const A=N[sl[0]],Z=N[sl[1]],lowY=Math.max(...N.slice(sl[0],sl[1]+1).map(q=>q.dir==='down'?q.y+36:q.y+8)),y=Math.max(lowY+5,T+44);s+=`<path d="M${A.x+6} ${y}Q${(A.x+Z.x)/2+6} ${y+17} ${Z.x+6} ${y}Q${(A.x+Z.x)/2+6} ${y+13} ${A.x+6} ${y}Z"/>`;add(['slur'],A.x+4,y,Z.x-A.x+6,16,1);for(let i=sl[0];i<=sl[1];i++)N[i].o.also.push('slur')}
  for(const i of[1+b,2+b]){const q=N[i],y=q.dir==='up'?q.y+11:q.y-11;const y2=mod(q.d-30,2)===0&&q.d>=30&&q.d<=38?y+(q.dir==='up'?4:-4):y;s+=gl('dot',q.x+3.6,y2);add(['staccato'],q.x-1,y2-6,14,12,2);q.o.also.push('staccato')}
  const rep=r.chance(.5);if(rep)s+=gl('dot',W-20,T+15)+gl('dot',W-20,T+25);s+=ln(W-10,T,W-10,T+40,1.3)+ln(W-3.500,T,W-3.5,T+40,4.5);add([rep?'repeat sign':'double bar'],W-24,T,24,40,3);
  const spots=N.slice(1).filter(q=>q.pl&&!q.o.also.length).map(q=>q.pl); /* a plain note, carrying no other sign */const extra=r.shuffle(['slur','staccato',rep?'repeat sign':'double bar']).slice(0,2);
  return{w:W+16,h:T+88,body:s,obj,terms:r.shuffle(['upbeat',r.pick(['up bow','down bow']),r.pick(spots),...extra]),cap:'For violin'}}
const FREQ=t=>/^a note/.test(t)?'G5ls':/bow/.test(t)?'G5bow':({'tied notes':'T2b',fermata:'T2b','pedal mark':'T1f',upbeat:'T2c',brace:'G5st','bar line':'G5st','double bar':'G5st',accent:'T1a','repeat sign':'T1a','key signature':'T4M','time signature':'T2a',slur:'H4',staccato:'H5',crescendo:'H6',decrescendo:'H6',diminuendo:'H6',pianissimo:'H6',fortissimo:'H6'})[t]||'T1b';
const FWHY={'tied notes':'A tie joins two notes that are the <b>same</b> pitch. A slur joins different ones.',fermata:'A fermata looks like an eye above the note. It means hold.','pedal mark':'Pedal marks sit below the staff: Ped. with a star, or a bracket line. They tell you when to press and lift the pedal.',upbeat:'An upbeat is the note before the first full measure. That first bit of music doesn’t have enough beats to be a whole measure.',brace:'The brace is the curly line on the left that joins the two staffs of the grand staff.','bar line':'A bar line crosses the staff and separates two measures.','double bar':'A double bar is the thin and thick pair of lines at the very end.','repeat sign':'A repeat sign looks like a double bar with two dots.',accent:'An accent is the small wedge (>) over one note.','key signature':'The key signature is the group of sharps or flats right after the clef.','time signature':'The time signature is the two stacked numbers near the beginning.',slur:'A slur is a curve over or under <b>different</b> notes. It means play smoothly.',staccato:'A staccato dot sits right above or below the notehead.','up bow':'The up bow sign looks like a V.','down bow':'The down bow sign looks like a square with no bottom.',crescendo:'A crescendo hairpin starts closed and opens up.',decrescendo:'A decrescendo hairpin starts open and closes. It can also be called diminuendo.',diminuendo:'A diminuendo hairpin starts open and closes. It can also be called decrescendo.'};
function findItem(p){const good=t=>{const c=p.obj.map((o,i)=>[o,i]).filter(([o])=>o.tags.includes(t)); // the clearest example: nothing else going on there
   if(t==='bar line')return c.at(-1)[1];return(c.find(([o])=>!o.also.length&&(t==='upbeat'||!o.tags.includes('upbeat')))||c[0]||[0,-1])[1]};const ring=i=>{const o=p.obj[i];return{cx:o.x+o.w/2,cy:o.y+o.h/2,rx:Math.max(12,o.w/2+6),ry:Math.max(12,o.h/2+6)}};
  const box=(i,L,c_)=>{const e=ring(i),w=L.length*9+2;
    // the letter goes at the first corner of the ring with nothing under it
    const C=[[1,-1],[1,1],[-1,-1],[-1,1]].map(([a,b])=>{const x=e.cx+a*(e.rx*.72+2),y=e.cy+b*e.ry*.72+(b<0?-1:12);return{a,x,y,l:a>0?x:x-w,t:y-12}}).filter(c=>c.l>0&&c.l+w<p.w&&c.t>0&&c.y<p.h);
    const hit=c=>p.obj.reduce((n,q,k)=>n+(k!==i&&q.x<c.l+w&&q.x+q.w>c.l&&q.y<c.y+1&&q.y+q.h>c.t?q.tags[0]==='note'?3:1:0),0),c=C.sort((a,b)=>hit(a)-hit(b))[0];
    return`<g class="${c_}"><ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="none" stroke="currentColor" stroke-width="2"/><text x="${c.x}" y="${c.y}" ${c.a<0?'text-anchor="end"':''} font-size="15" font-weight="700" stroke="#fff" stroke-width="3" paint-order="stroke">${L}</text></g>`};
  // two answers on the same object share one ring, so neither letter hides the other
  const merge=m=>{const o=[];m.forEach(([i,L,k])=>{const f=o.find(x=>x[0]===i&&x[2]===k);f?f[1]+=', '+L:o.push([i,L,k])});return o};
  return{w:'find',p,box,ring,good,pts:5,draw(marks=[],c='mine'){return svg(p.w,p.h,p.body+merge(marks).map(([i,L,k])=>box(i,L,k||c)).join(''),'piece')},
   grade(v){return p.terms.map((t,i)=>{const k=v&&v[i],y=k!==undefined&&k!==null?p.obj[k]:null,ok=!!y&&(y.tags.includes(t)||y.also.includes(t));const nm=y?(y.tags.find(z=>z!=='note'&&!/^a note/.test(z))||y.tags[y.tags.length-1]):'';
     return atom('find',FREQ(t),`Find: ${t}`,ok,nm,t,FWHY[t]||(/^a note/.test(t)?`Count from the bottom up. The lowest line is line 1, and the lowest space is space 1.`:`The letters ${Object.keys(DYN).find(q=>DYN[q]===t)} stand for ${t}. Dynamics sit near the staff and tell how loud to play.`),{wideC:this.draw([...(y&&!ok?[[k,'yours','mine']]:[]),[good(t),'here','ans']])})})}}}
GEN.find=(r,n,form)=>({title:'Find it in the music',per:5,instr:'Choose a term, then tap an example of it in the music.',pinstr:'Circle an example of each term in the music and draw a line to the matching term.',items:n===1?[findItem(r.chance(.5)?pianoPiece(r):violinPiece(r))]:[findItem(pianoPiece(r)),findItem(violinPiece(r))]});

/* ---------- Assembling a test ---------- */
const PLAN={ear:[['hl',2],['earTri',2],['earInt',2],['earScale',2],['earRhythm',1],['earDir',1]],
 theory:[['names',4],['noteWrite',2],['intervals',3],['drawInt',4],['keyId',4],['keyWrite',2],['triId',2],['triName',2],['triSpell',2],['triWrite',2],['scaleId',3],['scaleName',2],['scaleWrite',3],['bars',1],['missNote',4],['missRest',4],['timesig',3],['beats',4],['symbols',6],['find',2],['match',1]]};
const secPts=s=>s.items.length*(s.per||1);
function buildTest(form,kind='full'){const r=rng(form*31+7),out=[];
  const all=r.shuffle(Object.keys(BARS));                                // six meters, each used once
  const pickTs=ok=>{const i=all.findIndex(t=>ok.includes(t));return all.splice(i,1)[0]};
  const xn={ts:pickTs(['3/4','4/4','6/4','6/8','2/4'])},xr={ts:pickTs(['3/4','4/4','6/4'].filter(t=>t!==xn.ts))},xb={ts:all.pop()},xt={ts:all};
  const mk=(part,[k,n])=>{const s=GEN[k](r,n,form,k==='missNote'?xn:k==='missRest'?xr:k==='bars'?xb:k==='timesig'?xt:{});s.kind=k;s.part=part;s.pts=secPts(s);s.items.forEach((it,i)=>{it.id=k+i;it.tag=s.items.length>1?String.fromCharCode(65+i):''});return s};
  const ear=PLAN.ear.map(x=>mk('ear',x)),th=r.shuffle(PLAN.theory.map(x=>mk('theory',x)));
  ear.forEach((s,i)=>s.num=i+1);th.forEach((s,i)=>s.num=i+1);
  if(kind==='full'||kind==='ear')out.push(...ear);if(kind==='full'||kind==='theory')out.push(...th);
  if(kind==='history'){const R=rng(form*17+3),f=R.shuffle(FACTS),c=['Bach','Beethoven','Mozart'].map(n=>f.find(x=>x[0]===n)),more=f.filter(x=>!c.includes(x)).slice(0,2);
    const w=GROUPS[mod(form,4)].slice(0,10);const S=[{title:'Composers',kind:'composers',part:'history',instr:'Choose the correct composer.',items:R.shuffle([...c,...more]).map(x=>compMC(R,x))},{title:'Terms',kind:'terms',part:'history',instr:'Choose the correct answer.',items:R.shuffle(w).map(t=>termMC(R,t))}];
    S.forEach((s,i)=>{s.num=i+1;s.pts=s.items.length;s.items.forEach((it,j)=>{it.id=s.kind+j;it.tag=String.fromCharCode(65+j)})});out.push(...S)}
  return{form,kind,secs:out,pts:out.reduce((a,s)=>a+s.pts,0)}}
function drill(skill,seed){const r=rng(seed),n=1,s=GEN[skill](r,n,seed);s.kind=skill;s.items=s.items.slice(0,1);s.items[0].id='d'+seed;s.items[0].tag='';return s}
const KIND={full:'Full practice test',ear:'Ear training',theory:'Written theory',history:'Music history'};
function gradeTest(t,resp){let e=0;const atoms=[];t.secs.forEach(s=>s.items.forEach(it=>it.grade(resp[it.id]).forEach(a=>{e+=a.earned;a.q=(s.part==='ear'?'Ear ':'')+s.num+(it.tag||'');a.part=s.part;atoms.push(a)})));return{earned:e,pts:t.pts,pct:Math.round(e/t.pts*100),atoms}}
const rating=p=>p>=90?'Superior':p>=80?'Excellent':p>=70?'Good':'Needs Improvement';
