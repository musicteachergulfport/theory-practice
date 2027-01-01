/* Draws correct answers on the staff with real taps and checks they earn full credit */
import {createRequire} from 'module';const require=createRequire('/');const{chromium}=require('playwright');import path from 'path';
const b=await chromium.launch(),out=process.argv[2];let bad=0,n=0;
await Promise.all([{viewport:{width:1100,height:900}},{viewport:{width:375,height:740},hasTouch:true,isMobile:true}].map(async(o,oi)=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>{bad++;console.log(e.message)});await p.goto('file://'+path.resolve('docs/index.html'));
 const tap=async(x,y,it)=>{const s=p.locator('[data-staff]').first();await s.scrollIntoViewIfNeeded();const r=await s.boundingBox(),w=await s.evaluate(e=>e.viewBox.baseVal.width);const X=r.x+x/w*r.width,Y=r.y+y/134*r.height;if(oi)await p.touchscreen.tap(X,Y);else await p.mouse.click(X,Y)};
 const st=k=>p.locator(`[data-a$=":${k}"]`).first().click();
 for(const skill of ['keyWrite','triWrite','scaleWrite','scaleWriteKey','drawInt'])for(let seed=1;seed<=14;seed++){const sk=skill.replace('Key','');const use=skill==='scaleWriteKey'?'scaleWrite':skill;
  const q=await p.evaluate(([k,s])=>{startDrill([k],'Test',0);drillState.sec=drill(k,s);const it=drillState.sec.items[0];app.querySelector('#items').innerHTML=itemHtml(it);tool='note';bindStaff();redraw(it.id);const d=(c)=>46+(BOT[it.clef]+8-c)*5,G=geo(it);
    const parse=it.prompt.replace(/^Draw (a|the) /,'');const a=it.grade(k==='keyWrite'?{none:1}:{notes:[[{d:BOT[it.clef],a:''}]],stem:'up'});return{prompt:it.prompt,clef:it.clef,allowKey:!!it.allowKey,given:it.given,G,correct:a[0].correct,bot:BOT[it.clef]}},[use,seed]);
  if(skill==='scaleWriteKey'&&!q.allowKey)continue;n++;
  const y=d=>46+(q.bot+8-d)*5,ps=[...q.prompt.matchAll(/([A-G]) (Major|minor)/g)][0];
  const sig=await p.evaluate(([k,c])=>({C:0,G:1,D:2,A:3,E:4,B:5,F:-1}[k]===undefined?[]:sigAcc({C:0,G:1,D:2,A:3,E:4,B:5,F:-1}[k],c)),[ps?.[1],q.clef]);
  if(skill==='keyWrite'||skill==='scaleWriteKey'){if(!sig.length){if(skill==='keyWrite')await st('none')}else{await st('tool-key'+sig[0].a);for(const s of sig)await tap(70,y(s.d))}}
  if(skill.startsWith('scale')||skill==='triWrite'){await st('tool-note');const t=await p.evaluate(([k,q,c])=>penta(k,q==='Major'?'M':'m',c==='bass'?3:4),[ps[1],ps[2],q.clef]);const use=skill==='triWrite'?[t[0],t[2],t[4]]:t;let i=0;
    for(const x of use){await tap(q.G.x0+(skill==='triWrite'?0:i)*q.G.cw+24,y(x.d));if(x.a&&skill!=='scaleWriteKey')await st('acc-'+x.a);i++}}
  if(skill==='drawInt'){const[,l,dir]=/^(.*), stem (up|down)/.exec(q.correct)||[];const up=/^Up/i.test(q.prompt),sz=+/\d/.exec(q.prompt)[0];await tap(q.G.x0+20,y(q.given.d+(up?1:-1)*(sz-1)));await st('stem-'+(dir||'up'))}
  if(seed===4)await p.screenshot({path:`${out}/draw${oi}-${skill}.png`});
  const r=await p.evaluate(()=>{const it=drillState.sec.items[0];const a=it.grade(resp(it.id));return a.map(x=>[x.earned,x.pts,x.yours,x.correct])});
  if(r.some(x=>x[0]<x[1])){bad++;console.log(oi?'phone':'desktop',skill,seed,q.prompt,q.clef,JSON.stringify(r))}}}));
console.log('drawn answers',n,'not full credit',bad);await b.close();
