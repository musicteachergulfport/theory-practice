/* Drives the built page like a student. Usage: browse.mjs <screenshot dir> */
import {createRequire} from 'module';const require=createRequire('/');const{chromium}=require('playwright');import path from 'path';
const out=process.argv[2],url='file://'+path.resolve('docs/index.html');const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const errs=[];const mk=async(o)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto(url);return p};
const shot=(p,n,full=true)=>p.screenshot({path:`${out}/${n}.png`,fullPage:full});
const wide=async(p,n)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>1)errs.push('sideways scroll '+n+' '+w)};
async function run(tag,o){const p=await mk(o);await shot(p,tag+'-home');await wide(p,'home');await p.evaluate(()=>{store.set('form',11);on.new('full')});
  const n=await p.evaluate(()=>T.secs.length);const seen=[];
  for(let i=0;i<n;i++){const k=await p.evaluate(()=>T.secs[at].kind);await wide(p,tag+k);
    // answer through the real controls: first slot, first choice, staff taps
    if(await p.locator('#items .slot').count()){await p.locator('#items .slot').first().click();await wide(p,tag+k+' pad');if(k!=='match'){for(const g of await p.locator('#pad .keys').all()){if(await g.isVisible())await g.locator('.key').first().click().catch(()=>{})}}else await p.locator('#pad .key').nth(3).click();await p.waitForTimeout(40)}
    else if(await p.locator('[data-staff]').count()){const s=p.locator('[data-staff]').first();await s.scrollIntoViewIfNeeded();const r=await s.boundingBox();await p.mouse.click(r.x+r.width*.6,r.y+r.height*.5);await s.scrollIntoViewIfNeeded()}
    else if(k==='find'){await p.locator('.opt').first().click();const s=p.locator('[data-find] svg').first();await s.click({position:{x:200,y:60}})}
    else if(k==='bars'){await p.locator('.bgap').nth(2).click()}
    else await p.locator('.opt').first().click();
    await shot(p,`${tag}-${String(i).padStart(2,'0')}-${k}`,false);seen.push(k);if(i<n-1){await p.evaluate(()=>on.padclose&&act&&!pad.hidden&&on.padclose());await p.locator('.foot .pri').click()}}
  await p.evaluate(()=>{if(act)on.padclose()});await p.locator('.foot .pri').click();await p.locator('.warn').waitFor();await p.locator('.foot .pri').click();await p.locator('.score').waitFor();await wide(p,'results');await shot(p,tag+'-results');
  const sms=await p.evaluate(()=>[smsHref().slice(0,60),smsText().length,smsText().slice(0,900)]);console.log(tag,sms.join('\n'));
  await p.locator('[data-a=practice]').first().click();await p.locator('#items').waitFor();await shot(p,tag+'-drill',false);return p}
const[d,m]=await Promise.all([run('d',{viewport:{width:1180,height:820}}),run('m',{viewport:{width:375,height:740},hasTouch:true,isMobile:true})]);
await m.close();
// audio: every sample decodes and playback ends
const au=await d.evaluate(async()=>{await Sound.load();return await new Promise(r=>{const t=performance.now();Sound.play({seq:[[{d:28,a:''}],[{d:33,a:''}]],g:.3},()=>r(Math.round(performance.now()-t)))})});console.log('sound finished after ms',au);
await d.evaluate(()=>{on.home();store.set('pform',11);store.set('pkey',false);on.print()});await shot(d,'print-screen',false);
await d.pdf({path:out+'/test.pdf',preferCSSPageSize:true,printBackground:true});await d.evaluate(()=>on.pkey('1'));await shot(d,'key-screen');await d.pdf({path:out+'/key.pdf',preferCSSPageSize:true,printBackground:true});
await d.evaluate(()=>on.teacher());await d.fill('#ph','(228) 555-0123');await d.click('#tf .pri');const l=await d.inputValue('#lk');const s=await mk({viewport:{width:375,height:700}});await s.goto(url+'#'+l.split('#')[1]);await s.reload();console.log('student link saved number:',await s.evaluate(()=>store.get('teacher')),'hash cleared:',await s.evaluate(()=>location.hash===''));
console.log('errors',errs.length,[...new Set(errs)]);await b.close();
