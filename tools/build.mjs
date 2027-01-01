/* Joins src/ into one self-contained page: index.html */
import fs from 'fs';import crypto from 'crypto';
const r=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
let js=['glyphs.js','piano.js','data.js','music.js','gen.js','audio.js','print.js','app.js'].map(r).join('\n');
/* the fingerprint of this version: open pages compare it with version.txt and update themselves */
const V=crypto.createHash('sha256').update(js+r('style.css')+r('index.html')).digest('hex').slice(0,10);js=js.replace('/*VERSION*/',V);fs.writeFileSync(new URL('../version.txt',import.meta.url),V+'\n');
fs.writeFileSync(new URL('../index.html',import.meta.url),r('index.html').replace('/*CSS*/',()=>r('fonts.css')+r('style.css')).replace('/*JS*/',()=>js.replace(/<\/script/g,'<\\/script')));
console.log('built',Math.round(js.length/1024)+' KB');
/* the piano side: piano/ is the exam, piano/testing/ is the teacher's listening test */
const listen=['glyphs.js','music.js','piano/skills.js','piano/ear.js','piano/follow.js','piano/chords.js'].map(r).join('\n')+'\nconst EARJ='+r('piano/ear.json').trim()+';\n'+r('piano/listen.js');
for(const[dir,files]of[['piano/',['piano/exam.js','piano/judges.js','piano/app.js']],['piano/testing/',['piano/testing.js']]]){const to=new URL('../'+dir,import.meta.url);fs.mkdirSync(to,{recursive:true});let pj=[listen,...files.map(r)].join('\n');
 const PV=crypto.createHash('sha256').update(pj+r('piano/style.css')+r('piano/index.html')+r('style.css')).digest('hex').slice(0,10);pj=pj.replace('/*VERSION*/',PV);fs.writeFileSync(new URL('version.txt',to),PV+'\n');
 fs.writeFileSync(new URL('index.html',to),r('piano/index.html').replaceAll('/*UP*/',dir==='piano/'?'':'../').replace('/*CSS*/',()=>r('fonts.css')+r('style.css')+r('piano/style.css')).replace('/*JS*/',()=>pj.replace(/<\/script/g,'<\\/script')));
 console.log('built',dir,Math.round(pj.length/1024)+' KB')}
