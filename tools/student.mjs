/* Takes whole tests through the real buttons: answers wrongly first, then fixes every answer, and expects 100 points. Usage: student.mjs <folder> <phone 0|1> <forms...> */
import {createRequire} from 'module';const require=createRequire('/');const{chromium}=require('playwright');import path from 'path';
const[,,out,ph_,...forms]=process.argv,ph=+ph_,b=await chromium.launch();let bad=0;const no=(...a)=>{bad++;console.log(ph?'phone':'desktop',...a)};
await Promise.all(forms.map(async f=>{const p=await(await b.newContext(ph?{viewport:{width:375,height:740},hasTouch:true,isMobile:true}:{viewport:{width:1180,height:820}})).newPage();p.on('pageerror',e=>no('error',e.message));p.setDefaultTimeout(4000);await p.goto('file://'+path.resolve('index.html'));await p.evaluate(f=>begin(f,'full'),+f);
 const ev=(fn,a)=>p.evaluate(fn,a),click=s=>p.locator(s).first().click(),q=(x)=>x.replace(/"/g,'\\"');
 const press=async(x,y)=>ph?p.touchscreen.tap(x,y):p.mouse.click(x,y);
 const n=await ev(()=>T.secs.length);
 for(let s=0;s<n;s++){const kind=await ev(()=>T.secs[at].kind);const items=await ev(()=>T.secs[at].items.map(it=>({id:it.id,w:it.w,slots:it.slots,ans:it.ans,want:it.want,nright:it.right?.length,map:it.w==='match'?it.right.map(x=>it.left.indexOf(x.t)):0,nl:it.left?.length,mode:it.mode,kd:it.kd,allowKey:it.allowKey,clef:it.clef,prompt:it.prompt,given:it.given,correct:it.grade(undefined)[0].correct})));
  const pix=async(id,x,y,svg='data-staff')=>{const l=p.locator(svg==='data-staff'?`[data-staff="${id}"]`:`[data-find="${id}"] svg`);await l.evaluate((e,X)=>{e.scrollIntoView({block:'center'});const sc=e.closest('.scroll');if(sc){const r=e.getBoundingClientRect();sc.scrollLeft=X/e.viewBox.baseVal.width*r.width-sc.clientWidth/2}},x);return l.evaluate((e,[x,y])=>{const r=e.getBoundingClientRect(),v=e.viewBox.baseVal;return[r.x+x/v.width*r.width,r.y+y/v.height*r.height]},[x,y])};
  for(const it of items){const id=it.id,$=k=>`[data-a="st:${id}:${k}"]`,tray=k=>`[data-tray="${id}:${k}"]`;try{
   if(it.w==='choice'){await click(`[data-a="pick:${id}:${it.ans?0:1}"]`);await click(`[data-a="pick:${id}:${it.ans}"]`)}
   else if(it.w==='bars'){await click(`[data-a="bar:${id}:${it.want[0]===1?2:1}"]`);await click(`[data-a="bar:${id}:${it.want[0]===1?2:1}"]`);for(const g of it.want)await click(`[data-a="bar:${id}:${g}"]`)}
   else if(it.w==='match'){for(const shift of[1,0])for(let i=0;i<it.nright;i++){await click(`[data-a="slot:${id}:${i}"]`);await click(`[data-a="key:term:${(it.map[i]+shift)%it.nl}"]`)}if(await p.locator('#pad').isVisible())await click('[data-a=padclose]')}
   else if(it.w==='find'){const g=await ev(id=>{const it=findIt(id);return it.p.terms.map(t=>{const o=it.p.obj[it.good(t)];return[o.x+o.w/2,o.y+o.h/2]})},id);
     for(const turn of[1,0])for(let i=0;i<5;i++){await click(`[data-a="term:${id}:${i}"]`);await press(...await pix(id,...g[(i+turn)%5],'data-find'))}}
   else if(it.slots){for(const wrong of[1,0])for(let i=0;i<it.slots.length;i++){await click(`[data-a="slot:${id}:${i}"]`);if(!wrong)await click('[data-a=clear]');const a=it.ans[i];
       for(const k of it.slots[i]){if(a[k]===undefined)continue;const o=await ev(([k,v,w])=>{const o=PART[k].opts;return w?o.find(x=>x!==v):v},[k,a[k],wrong]);await click(`[data-a="key:${k}:${q(String(o))}"]`)}
       if(wrong&&await ev(()=>!document.querySelector('#pad').hidden))await click('[data-a=padclose]')}
     if(await p.locator('#pad').isVisible())await click('[data-a=padclose]')}
   else if(it.w==='staff'){const m=/([A-G]) (Major|minor)/.exec(it.prompt),g=await ev(([id,m,c])=>{const it=findIt(id);return{bot:BOT[it.clef],sig:m?sigAcc(MAJSIG[m[1]],it.clef):[],t:m?penta(m[1],m[2]==='Major'?'M':'m',tonicOct(m[1],it.clef)):[]}},[id,m,it.correct]);
     const Y=d=>46+(g.bot+8-d)*5,cx=async i=>ev(([id,i])=>{const it=findIt(id),G=geo(it);return colX(it,G,i)+6},[id,i]),tapAt=async(x,d)=>press(...await pix(id,x,Y(d)));
     if(it.mode==='key'){if(!g.sig.length){await click($('none'))}else{await click(tray('b'));await tapAt(60,g.bot+4);await click($('undo'));await click(tray('#'));await click(tray(g.sig[0].a));for(const s of g.sig)await tapAt(70,s.d)}}
     else if(it.mode==='triad'){const t=[g.t[0],g.t[2],g.t[4]];await click(tray('q'));await tapAt(await cx(0),t[0].d+1);await click($('rm'));await click(tray('w'));for(const x of t){await tapAt(await cx(0),x.d);if(x.a){await click(tray('b'));if(x.a!=='b')await click(tray(x.a))}}}
     else if(it.mode==='scale'){const key=it.allowKey&&g.sig.length&&+f%2;if(key){await click($('ks'));await click(tray(g.sig[0].a));for(const s of g.sig)await tapAt(70,s.d)}
       await click(tray(it.kd));for(let i=0;i<5;i++)await tapAt(await cx(i),g.t[i].d+1); // every note one step too high, then corrected in place
       for(let i=0;i<5;i++){await tapAt(await cx(i),g.t[i].d);if(it.kd!=='w')await click($('stem-'+await ev(([d,c])=>stemDir(d,c),[g.t[i].d,it.clef])));if(g.t[i].a&&!key)await click(tray(g.t[i].a))}}
     else{let d,a='';if(it.mode==='interval'){d=it.given.d+(/^Up/.test(it.prompt)?1:-1)*(+/\d/.exec(it.prompt)[0]-1)}else{const c=/^([A-G])([♯♭♮]?)/.exec(it.correct);a={'♯':'#','♭':'b','♮':'n'}[c[2]]||'';d=await ev(([l,b])=>{for(let d=b;;d++)if(letter(d)===l)return d},[c[1],g.bot])}
       const kd=it.kd||'q';await click(tray(kd==='w'?'q':'w'));await tapAt(await cx(0),d+2);await click(tray(kd));await tapAt(await cx(0),d);if(a)await click(tray(a));if(kd!=='w')await click($('stem-'+await ev(([d,c])=>stemDir(d,c),[d,it.clef])))}}
   const r=await ev(id=>{const it=findIt(id);return it.grade(resp(id)).filter(a=>a.earned<a.pts).map(a=>[a.ask,a.yours,a.correct])},id);if(r.length)no('form',f,kind,it.prompt||'',JSON.stringify(r).slice(0,260));
  }catch(e){no('form',f,kind,id,it.prompt||'',e.message.split('\n').slice(0,2).join(' ').slice(0,220));await p.screenshot({path:`${out}/stuck${ph}-${f}-${kind}.png`});await ev(()=>{if(act)on.padclose()})}}
  const w=await ev(()=>document.documentElement.scrollWidth-innerWidth);if(w>1)no('sideways scroll',kind,w);
  if(+f===+forms[0])await p.screenshot({path:`${out}/st${ph}-${String(s).padStart(2,'0')}-${kind}.png`,fullPage:true});
  await click('.foot .pri')}
 if(!await p.locator('.score').count()){no('form',f,'not finished:',await p.locator('.warn').innerText().catch(()=>''));return}
 const sc=await p.locator('.score h1').innerText();if(sc!=='100 out of 100')no('form',f,'scored',sc);else console.log(ph?'phone':'desktop','form',f,sc);
}));console.log(ph?'phone':'desktop','problems',bad);await b.close();
