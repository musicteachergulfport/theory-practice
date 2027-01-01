/* ---------- Music theory helpers and the SVG engraver ---------- */
const LET='CDEFGAB', PC=[0,2,4,5,7,9,11], KEYS=['F','C','G','D','A','E','B'];
const ACC={'':0,'#':1,b:-1,n:0}, ASYM={'':'','#':'♯',b:'♭',n:'♮'};
const MAJSIG={F:-1,C:0,G:1,D:2,A:3,E:4,B:5}, MINSIG={F:-4,C:-3,G:-2,D:-1,A:0,E:1,B:2};
const SHARPS=[38,35,39,36,33,37,34], FLATS=[34,37,33,36];      // staff places in treble clef
const BOT={treble:30,bass:18}, MID={treble:34,bass:22};        // bottom and middle lines
const mod=(a,b)=>((a%b)+b)%b;
const letter=d=>LET[mod(d,7)], octave=d=>Math.floor(d/7);
const midi=n=>12*(octave(n.d)+1)+PC[mod(n.d,7)]+ACC[n.a||''];
const nname=n=>letter(n.d)+ASYM[n.a||''];
const pname=n=>nname(n)+octave(n.d);
const sigAcc=(count,clef='treble')=>{const s=clef==='bass'?-14:0;return count>=0?SHARPS.slice(0,count).map(d=>({a:'#',d:d+s})):FLATS.slice(0,-count).map(d=>({a:'b',d:d+s}))};
const sigNames=c=>c?sigAcc(c).map(nname).join(', '):'none';
const sigText=c=>c===0?'no sharps or flats':Math.abs(c)+(c>0?' sharp':' flat')+(Math.abs(c)>1?'s':'');
const PENTA={M:[0,2,4,5,7],m:[0,2,3,5,7]};
function penta(root,q,oct){const d0=oct*7+LET.indexOf(root),b=midi({d:d0});
  return PENTA[q].map((s,i)=>{const d=d0+i,k=b+s-midi({d});return{d,a:k===1?'#':k===-1?'b':''}})}
const triad=(root,q,oct)=>{const p=penta(root,q,oct);return[p[0],p[2],p[4]]};
const qual=q=>q==='M'?'Major':'minor';
const ORD=['','','2nd','3rd','4th','5th','6th','7th','8th'];

const S=10;
const gl=(n,x,y,k=1,c='')=>`<path ${c?`class="${c}" `:''}transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.04*k).toFixed(4)} ${(-.04*k).toFixed(4)})" d="${GLYPH[n].d}"/>`;
const ln=(x1,y1,x2,y2,w=1.2,c='')=>`<path ${c?`class="${c}" `:''}d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="currentColor" stroke-width="${w}" fill="none"/>`;
const yOf=(d,clef,top)=>top+(8-(d-BOT[clef]))*S/2;
const AG={'#':'sharp',b:'flat',n:'natural'};
const staffLines=(x1,x2,top)=>[0,1,2,3,4].map(i=>ln(x1,top+i*S,x2,top+i*S,1)).join('');
const clefG=(clef,x,top)=>clef==='treble'?gl('gClef',x,top+3*S):gl('fClef',x,top+S);
const sigG=(list,clef,x,top)=>list.map((s,i)=>gl(AG[s.a],x+i*10.5,yOf(s.d,clef,top))).join('');
function tsG(ts,x,top){const[a,b]=ts.split('/');return gl('t'+a,x,top+S)+gl('t'+b,x,top+3*S)}
function ledgers(d,clef,x,top,w){let o='';const b=BOT[clef];
  for(let k=b-2;k>=d;k-=2)o+=ln(x-4,yOf(k,clef,top),x+w+4,yOf(k,clef,top),1.3);
  for(let k=b+10;k<=d;k+=2)o+=ln(x-4,yOf(k,clef,top),x+w+4,yOf(k,clef,top),1.3);return o}
/* one note; o: head w|h|q, stem up|down, flag, dot, accX */
function noteG(n,clef,x,top,o={}){const y=yOf(n.d,clef,top),h=o.head||'w',w=h==='w'?16.9:11.8;let s=ledgers(n.d,clef,x,top,w);
  s+=gl({w:'whole',h:'half',q:'black'}[h],x,y);
  if(n.a)s+=gl(AG[n.a],x-13-(o.accX||0),y);
  if(o.stem==='up'){const e=o.stemTo??y-35;s+=ln(x+w-.6,y-1.6,x+w-.6,e,1.3);if(o.flag)s+=gl('flagUp',x+w-1.2,e)}
  if(o.stem==='down'){const e=o.stemTo??y+35;s+=ln(x+.6,y+1.6,x+.6,e,1.3);if(o.flag)s+=gl('flagDown',x,e)}
  if(o.dot)s+=gl('dot',x+w+4,mod(n.d-BOT[clef],2)?y:y-5);
  return s}
function chordG(ns,clef,x,top){let o='',last=null,ax=0;
  [...ns].sort((a,b)=>b.d-a.d).forEach(n=>{let acc=0;if(n.a){acc=last!==null&&last-n.d<6&&ax===0?12:0;ax=acc;last=n.d}
    o+=noteG(n,clef,x,top,{head:'w',accX:acc})});return o}
const stemDir=(d,clef)=>d>=MID[clef]?'down':'up';
const svg=(w,h,b,c='',attr='')=>`<svg class="mu ${c}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${attr} fill="currentColor" aria-hidden="true">${b}</svg>`;

/* A staff cell. Cells set side by side join into one staff. */
const TOP=36, CELLH=112;
function cell(w,clef,body,o={}){let x=o.clef===false?8:42,s=staffLines(0,w,TOP);
  if(o.clef!==false)s+=clefG(clef,4,TOP);
  if(o.sig){s+=sigG(o.sig,clef,x,TOP);x+=o.sig.length*10.5+(o.sig.length?6:0)}
  s+=body?body(x,TOP,w):'';
  if(o.bar!==false)s+=ln(w-.7,TOP,w-.7,TOP+40,1.3);
  if(o.end)s+=ln(w-5,TOP,w-5,TOP+40,1.3)+ln(w-1.5,TOP,w-1.5,TOP+40,3);
  return svg(w,CELLH,s,o.cls||'')}
const noteCell=(n,clef,o={})=>cell(o.w||96,clef,(x,t,w)=>noteG(n,clef,(x+w)/2-4,t,{head:'w'}),o);
const chordCell=(ns,clef,o={})=>cell(o.w||100,clef,(x,t,w)=>chordG(ns,clef,(x+w)/2-2,t),o);
const scaleCell=(ns,clef,o={})=>cell(o.w||230,clef,(x,t,w)=>{const g=(w-x-12)/5;return ns.map((n,i)=>noteG(n,clef,x+14+i*g,t,{head:o.hd||'w',stem:o.hd&&o.hd!=='w'?stemDir(n.d,clef):undefined})).join('')},o);
function intervalCell(a,b,harm,clef,o={}){return cell(o.w||112,clef,(x,t,w)=>{
  if(!harm)return noteG(a,clef,x+10,t,{head:'h',stem:stemDir(a.d,clef)})+noteG(b,clef,x+38,t,{head:'h',stem:stemDir(b.d,clef)});
  const lo=a.d<b.d?a:b,hi=a.d<b.d?b:a,c=(x+w)/2-10;return noteG(lo,clef,c,t)+noteG(hi,clef,c+(hi.d-lo.d===1?17:0),t)},o)}
const sigCell=(list,clef,o={})=>cell(o.w||110,clef,null,{...o,sig:list});
const blankCell=(w,clef,o={})=>cell(w,clef,null,o);

/* ---------- Rhythm tokens (length counted in eighth notes) ---------- */
const DUR={w:8,hd:6,h:4,qd:3,q:2,e:1,ee:2,eee:3,eeee:4,rw:8,rhd:6,rh:4,rqd:3,rq:2,re:1};
const TNAME={w:'whole note',hd:'dotted half note',h:'half note',qd:'dotted quarter note',q:'quarter note',e:'eighth note',ee:'pair of eighth notes',eee:'three eighth notes',eeee:'four eighth notes',rw:'whole rest',rhd:'dotted half rest',rh:'half rest',rqd:'dotted quarter rest',rq:'quarter rest',re:'eighth rest'};
const NOTEOF={1:'e',2:'q',3:'qd',4:'h',6:'hd',8:'w'}, RESTOF={1:'re',2:'rq',3:'rqd',4:'rh',6:'rhd',8:'rw'};
const tdur=t=>t.split('~').reduce((a,k)=>a+DUR[k],0);
function tokBody(t,x){const y=46;
  if(t.includes('~')){const[a,b]=t.split('~'),A=tokBody(a,x),B=tokBody(b,x+A[1]+10);
    return[A[0]+B[0]+`<path d="M${x+7} 54Q${x+A[1]/2+8} 64 ${x+A[1]+15} 54Q${x+A[1]/2+8} 60.500 ${x+7} 54Z"/>`,A[1]+10+B[1]]}
  if(/^ee+$/.test(t)){const n=t.length,g=19;let o='';for(let i=0;i<n;i++)o+=gl('black',x+i*g,y)+ln(x+i*g+11.2,y-1.6,x+i*g+11.2,11,1.3);
    return[o+`<path d="M${x+10.6} 9h${(n-1)*g+1.3}v5h-${(n-1)*g+1.3}z"/>`,(n-1)*g+12]}
  const dot=/d$/.test(t),b=dot?t.slice(0,-1):t;
  if(b[0]==='r'){const yy={rw:20,rh:30,rq:30,re:30}[b],w={rw:13,rh:13,rq:11,re:10}[b];
    let o=gl(b,x+(b==='rw'||b==='rh'?4:0),yy);if(b==='rw'||b==='rh'){o+=ln(x,yy,x+19,yy,1.2)}
    const W=b==='rw'||b==='rh'?19:w;if(dot)o+=gl('dot',x+W+3,26);return[o,W+(dot?8:0)]}
  let o,w=11.8;if(b==='w'){o=gl('whole',x,y);w=16.9}else{o=gl(b==='h'?'half':'black',x,y)+ln(x+11.2,y-1.6,x+11.2,11,1.3);if(b==='e'){o+=gl('flagUp',x+10.6,11);w=21}}
  if(dot){o+=gl('dot',x+w+4,y-4);w+=9}return[o,w]}
function tok(t,o={}){const[b,w]=tokBody(t,o.pad??5);const W=w+2*(o.pad??5);return svg(W,68,b,'tok '+(o.cls||''),`data-t="${t}"`)}
const tsSvg=ts=>{const[a,b]=ts.split('/');return svg(20,68,gl('t'+a,0,21)+gl('t'+b,0,41),'tok')};
const barSvg=end=>end?svg(14,68,ln(3,8,3,52,1.3)+ln(9,8,9,52,3.4),'tok'):svg(8,68,ln(4,8,4,52,1.4),'tok');
const totalText=e=>{const q=Math.floor(e/2),h=e%2;return (q||'')+(h?'½':'')||'0'};

/* ---------- Symbols students draw or recognize ---------- */
const hair=(dir,w=54)=>dir==='cresc'?`<path d="M${w} 2L2 9L${w} 16" stroke="currentColor" stroke-width="1.5" fill="none"/>`:`<path d="M2 2L${w} 9L2 16" stroke="currentColor" stroke-width="1.5" fill="none"/>`;
const SYM={};
for(const k of['w','hd','h','qd','q','e','ee','rw','rhd','rh','rqd','rq','re'])SYM[k]={n:TNAME[k],s:()=>tok(k)};
Object.assign(SYM,{ee:{n:'pair of eighth notes',s:()=>tok('ee')},sharp:{n:'sharp',g:'sharp'},flat:{n:'flat',g:'flat'},natural:{n:'natural',g:'natural'},
 pp:{n:'pianissimo',g:'pp'},p:{n:'piano (soft)',g:'p'},mp:{n:'mezzo piano',g:'mp'},mf:{n:'mezzo forte',g:'mf'},f:{n:'forte',g:'f'},ff:{n:'fortissimo',g:'ff'},
 fermata:{n:'fermata',g:'fermata'},accent:{n:'accent',g:'accent'},
 cresc:{n:'crescendo',s:()=>svg(58,68,`<g transform="translate(1 24)">${hair('cresc')}</g>`,'tok')},
 dim:{n:'decrescendo',s:()=>svg(58,68,`<g transform="translate(1 24)">${hair('dim')}</g>`,'tok')},
 stacc:{n:'staccato note',s:()=>svg(22,68,tokBody('q',5)[0]+gl('dot',8.600,57),'tok')},
 repeat:{n:'repeat sign',s:()=>svg(26,68,gl('dot',4,26)+gl('dot',4,36)+ln(13,11,13,51,1.3)+ln(19,11,19,51,3.4),'tok')}});
for(const k in SYM)if(SYM[k].g){const g=SYM[k].g;SYM[k].s=()=>{const w=GLYPH[g].w*.04;return svg(w+12,68,gl(g,6,g==='fermata'?38:36),'tok')}}
