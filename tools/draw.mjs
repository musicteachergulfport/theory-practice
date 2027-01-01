/* Drags notes and signs onto the staff with a real mouse and real touches, and checks that correct drawings earn full credit */
import {createRequire} from 'module';const require=createRequire('/');const{chromium}=require('playwright');import path from 'path';
const b=await chromium.launch(),out=process.argv[2];let bad=0,n=0;const no=(...a)=>{bad++;console.log(...a)};
await Promise.all([{viewport:{width:1100,height:900}},{viewport:{width:375,height:740},hasTouch:true,isMobile:true}].map(async(o,ph)=>{const c=await b.newContext(o),p=await c.newPage(),cdp=await c.newCDPSession(p),who=ph?'phone':'desktop';p.on('pageerror',e=>no(who,e.message));await p.goto('file://'+path.resolve('index.html'));
 const at=async(x,y)=>{const[r,w]=await p.locator('[data-staff]').first().evaluate(e=>{const r=e.getBoundingClientRect();return[{x:r.x,y:r.y,w:r.width,h:r.height},e.viewBox.baseVal.width]});return[r.x+x/w*r.w,r.y+y/134*r.h]};
 const go=async(a,z)=>{if(!ph){await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2);await p.mouse.move(...z);await p.mouse.up();return}
   const t=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{x:q[0],y:q[1]+(type==='touchMove'?44:0)}]:[]});await t('touchStart',a);await t('touchMove',[(a[0]+z[0])/2,(a[1]+z[1])/2]);await t('touchMove',z);await t('touchEnd')};
 const mid=async l=>{const r=await l.boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
 const drag=async(k,x,y)=>{await p.locator('.stf').first().evaluate(e=>e.scrollIntoView({block:'center'}));await go(await mid(p.locator(`[data-tray$=":${k}"]`).first()),await at(x,y))};
 const st=k=>p.locator(`[data-a$=":${k}"]`).first().click();
 const start=(k,s)=>p.evaluate(([k,s])=>{startDrill([k],'Test',0);drillState.sec=drill(k,s);const it=drillState.sec.items[0];app.querySelector('#items').innerHTML=itemHtml(it);tool={};bindStaff();redraw(it.id);const G=geo(it),a=it.grade(it.mode==='key'?{none:1}:undefined)[0];
   return{prompt:it.prompt,clef:it.clef,allowKey:!!it.allowKey,given:it.given,kd:it.kd,G,correct:a.correct,bot:BOT[it.clef]}},[k,s]);
 const grade=()=>p.evaluate(()=>{const it=drillState.sec.items[0];return it.grade(resp(it.id)).map(x=>[x.earned,x.pts,x.yours,x.correct])});
 for(const skill of ['noteWrite','keyWrite','triWrite','scaleWrite','scaleWriteKey','drawInt'])for(let seed=1;seed<=10;seed++){
  const use=skill==='scaleWriteKey'?'scaleWrite':skill,q=await start(use,seed);if(skill==='scaleWriteKey'&&!q.allowKey)continue;n++;
  const y=d=>46+(q.bot+8-d)*5,cx=i=>q.G.x0+i*q.G.cw+q.G.off+7,ps=/([A-G]) (Major|minor)/.exec(q.prompt);
  const sig=ps?await p.evaluate(([k,c])=>sigAcc(MAJSIG[k],c),[ps[1],q.clef]):[];
  if(skill==='scaleWriteKey'&&sig.length)await st('ks');const G2=await p.evaluate(()=>geo(drillState.sec.items[0]));q.G=G2;if(/Key$|^keyWrite/.test(skill)){if(!sig.length){if(skill==='keyWrite')await st('none')}else for(const s of sig)await drag(s.a,70,y(s.d))}
  if(use==='scaleWrite'||use==='triWrite'){const t=await p.evaluate(([k,q,c])=>penta(k,q==='Major'?'M':'m',tonicOct(k,c)),[ps[1],ps[2],q.clef]);let i=0;for(const x of use==='triWrite'?[t[0],t[2],t[4]]:t){const X=cx(use==='triWrite'?0:i);await drag(use==='triWrite'?'w':q.kd,X,y(x.d));if(use==='scaleWrite'&&q.kd!=='w')await st('stem-'+await p.evaluate(([d,c])=>stemDir(d,c),[x.d,q.clef]));if(x.a&&skill!=='scaleWriteKey')await drag(x.a,X-14,y(x.d));i++}}
  if(use==='drawInt'){const up=/^Up/.test(q.prompt),sz=+/\d/.exec(q.prompt)[0];await drag('q',cx(0),y(q.given.d+(up?1:-1)*(sz-1)));await st('stem-'+/stem (up|down)/.exec(q.correct)[1])}
  if(use==='noteWrite'){const m=/^([A-G])([♯♭♮]?)/.exec(q.correct),d=await p.evaluate(([l,z])=>{for(let d=z;;d++)if(letter(d)===l)return d},[m[1],q.bot]);await drag(q.kd,cx(0),y(d));if(m[2])await drag({'♯':'#','♭':'b','♮':'n'}[m[2]],cx(0)-14,y(d));if(q.kd!=='w'){const s=await p.evaluate(([d,c])=>stemDir(d,c),[d,q.clef]);await st('stem-'+s)}}
  if(seed===5)await p.screenshot({path:`${out}/drag${ph}-${skill}.png`});
  const r=await grade();if(r.some(x=>x[0]<x[1]))no(who,skill,seed,q.prompt,q.clef,JSON.stringify(r))}
 // move a note, take it off the staff, tap to place, sign with no note
 const q=await start('triWrite',3),y=d=>46+(q.bot+8-d)*5,X=q.G.x0+q.G.off+7,notes=()=>p.evaluate(()=>(resp(drillState.sec.items[0].id)?.notes||[]).flat().map(n=>[n.d,n.a,n.k]));
 await drag('#',X,y(q.bot+4));if((await notes()).length)no(who,'sign placed without a note');if(!await p.locator('#toast').isVisible())no(who,'no hint');
 await drag('h',X,y(q.bot+2));await go(await at(X,y(q.bot+2)),await at(X,y(q.bot+6)));let z=await notes();if(z.length!==1||z[0][0]!==q.bot+6||z[0][2]!=='h')no(who,'move',JSON.stringify(z));
 await p.screenshot({path:`${out}/drag${ph}-moved.png`});
 await go(await at(X,y(q.bot+6)),await at(X,-60));if((await notes()).length)no(who,'drag off',JSON.stringify(await notes()));
 await st('undo');if((await notes()).length!==1)no(who,'undo');await st('clear');
 const tap=async(a)=>ph?p.touchscreen.tap(...a):p.mouse.click(...a);await tap(await mid(p.locator('[data-tray$=":q"]')));await tap(await at(X,y(q.bot+3)));z=await notes();if(z.length!==1||z[0][2]!=='q'||z[0][0]!==q.bot+3)no(who,'tap',JSON.stringify(z));
 if(!ph){await st('clear');for(let i=0;i<3;i++){await p.locator('[data-tray$=":w"]').focus();await p.keyboard.press('Enter')}if((await notes()).length!==3)no('keyboard');}
}));
console.log('drawn answers',n,'problems',bad);await b.close();
