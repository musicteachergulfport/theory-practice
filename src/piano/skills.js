/* The technical skills as lists of steps. A step is what sounds together: {n:[{m,d,a,h}]}, m = piano key number, d = staff place, a = sign, h = hand.
   or: another key that will do in its place, or beside it (the 4th of the scale, which makes V6 into V6/5). */
const MAJ=[['F',-1],['C',0],['G',1],['D',2],['A',3],['E',4],['B',5],['B♭',-2],['E♭',-3],['A♭',-4],['D♭',-5],['G♭',-6]];
const MIN=[['F',-4],['C',-3],['G',-2],['D',-1],['A',0],['E',1],['B',2],['B♭',-5],['E♭',-6],['G♯',5],['C♯',4],['F♯',3]];
const KEYLIST=[...MAJ.map(([k,s])=>({k,s,q:'M'})),...MIN.map(([k,s])=>({k,s,q:'m'}))];
const DEG={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,10]};
/* the note on a scale degree (0 = keynote; may be negative or above 7), with the keynote at staff place d0 */
function degree(key,d0,g,lift=0){const r=LET.indexOf(key.k[0]),ra=key.k[1]==='♯'?1:key.k[1]==='♭'?-1:0,i=mod(g,7),o=Math.floor(g/7),d=d0+g,root=midi({d:d0})+ra,m=root+12*o+DEG[key.q][i]+lift,s=m-midi({d});return{m,d,a:s===0?'':s===1?'#':s===-1?'b':s===2?'x':'bb'}}
const place4=(key,lo)=>{let d=LET.indexOf(key.k[0])+7;while(degree(key,d,0).m<lo)d+=7;return d};      // lowest keynote at or above lo
const SKILLSET={
 five:{n:'Five-note scale',how:'Hands together, up and down.',make(key){const d=place4(key,60);return[0,1,2,3,4,3,2,1,0].map(g=>both(key,d,[g]))}},
 octave:{n:'Octave scale',how:'One octave, up and down.',majorOnly:1,hands:1,make(key,hand){const d=place4(key,60);return[0,1,2,3,4,5,6,7,6,5,4,3,2,1,0].map(g=>both(key,d,[g],hand))}},
 triad:{n:'Triad',how:'Root position, hands together.',make(key){return[both(key,place4(key,60),[0,2,4])]}},
 prog:{n:'Chord progression',how:'I, V6 or V6/5, I. Full chords in both hands.',make(key,hand,form){const d=place4(key,60),I=both(key,d,[0,2,4]),L=key.q==='m'?1:0;
   return[I,five(key,d,L,form),both(key,d,[0,2,4])]}},
 arp:{n:'Arpeggio',how:'Four octaves, hands taking turns. Left crosses over to the top note, then back down.',make(key){const d=place4(key,29),up=[];for(let o=0;o<4;o++)for(const g of[0,2,4])up.push({...degree(key,d,o*7+g),h:o%2?'R':'L'});
   const top={...degree(key,d,28),h:'L'};return[...up,top,...up.slice().reverse()].map(x=>({n:[x]}))}}};
function both(key,d,gs,hand='B'){const n=[];if(hand!=='R')gs.forEach(g=>n.push({...degree(key,d-7,g),h:'L'}));if(hand!=='L')gs.forEach(g=>n.push({...degree(key,d,g),h:'R'}));return{n}}
/* form '6': V6 (7 2 5 of the scale). '65': V6/5 (7 4 5; the 2nd may be there too). Otherwise either one will do. alt: the other note, for writing it out. */
function five(key,d,L,form){return{n:[['L',-7],['R',0]].flatMap(([h,o])=>{const two=degree(key,d+o,1),four=degree(key,d+o,3);return[{...degree(key,d+o,-1,L),h},form==='65'?{...four,h,also:two.m,alt:two}:form==='6'?{...two,h,not:four.m,alt:four}:{...two,h,or:four.m,alt:four},{...degree(key,d+o,4),h}]})}}
