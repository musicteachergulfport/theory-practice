/* Taps through "Find it in the music" like a student: right answers, mistakes, Undo and Clear */
import {createRequire} from 'module';const require=createRequire('/');const{chromium}=require('playwright');import path from 'path';
const b=await chromium.launch(),out=process.argv[2];let bad=0,n=0;const no=(...a)=>{bad++;console.log(...a)};
await Promise.all([{viewport:{width:1100,height:900}},{viewport:{width:375,height:740},hasTouch:true,isMobile:true}].map(async(o,ph)=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>no(e.message));await p.goto('file://'+path.resolve('index.html'));
 for(let seed=1;seed<=12;seed++){await p.evaluate(s=>{drillState={q:['find'],title:'Test',back:0,i:0,right:0,resp:{},seed:s};drillNext()},seed);
  const q=await p.evaluate(()=>{const it=drillState.sec.items[0];return{terms:it.p.terms,w:it.p.w,sym:it.p.terms.map(t=>it.p.obj[it.good(t)]),note:it.p.terms.map(t=>it.p.obj.find(o=>o.also.includes(t))||null)}});
  const tap=async o=>{const c=p.locator('[data-find]'),x=o.x+o.w/2,y=o.y+o.h/2;await c.evaluate((e,[x,w])=>{e.scrollIntoView({block:'center'});const s=e.querySelector('svg').getBoundingClientRect();e.scrollLeft=x/w*s.width-e.clientWidth/2},[x,q.w]);const r=await p.locator('[data-find] svg').evaluate(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width]});const X=r[0]+x/q.w*r[2],Y=r[1]+y/q.w*r[2];ph?await p.touchscreen.tap(X,Y):await p.mouse.click(X,Y)};
  const got=()=>p.evaluate(()=>{const it=drillState.sec.items[0],v=resp(it.id);return{v:v||null,ok:it.grade(v).map(a=>a.earned)}}),btn=k=>p.locator(`[data-a$=":${k}"]`).click();
  await p.locator('[data-a$=":0"]').first().click();
  for(let i=0;i<5;i++)await tap(q.sym[i]);let g=await got();n++;if(g.ok.some(x=>!x))no('sign not accepted',seed,q.terms.filter((_,i)=>!g.ok[i]).join());
  await btn('undo');g=await got();if(g.v.filter(x=>x!=null).length!==4)no('undo');await tap(q.sym[4]);if((await got()).ok.some(x=>!x))no('redo after undo',seed);
  if(seed===3)await p.locator('.fnd').screenshot({path:`${out}/find${ph}.png`});
  await btn('clear');if((await got()).v!==null)no('clear');
  for(let i=0;i<5;i++)await tap(q.note[i]||q.sym[i]);g=await got();if(g.ok.some(x=>!x))no('note carrying the sign not accepted',seed,q.terms.filter((_,i)=>!g.ok[i]).join())}}));
console.log('find pieces',n,'problems',bad);await b.close();
