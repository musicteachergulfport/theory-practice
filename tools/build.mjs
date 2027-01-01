/* Joins src/ into one self-contained page: index.html */
import fs from 'fs';import crypto from 'crypto';
const r=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
let js=['glyphs.js','piano.js','data.js','music.js','gen.js','audio.js','print.js','app.js'].map(r).join('\n');
/* the fingerprint of this version: open pages compare it with version.txt and update themselves */
const V=crypto.createHash('sha256').update(js+r('style.css')+r('index.html')).digest('hex').slice(0,10);js=js.replace('/*VERSION*/',V);fs.writeFileSync(new URL('../version.txt',import.meta.url),V+'\n');
fs.writeFileSync(new URL('../index.html',import.meta.url),r('index.html').replace('/*CSS*/',()=>r('fonts.css')+r('style.css')).replace('/*JS*/',()=>js.replace(/<\/script/g,'<\\/script')));
console.log('built',Math.round(js.length/1024)+' KB');
/* the piano side: piano/index.html */
fs.mkdirSync(new URL('../piano/',import.meta.url),{recursive:true});
const pj=['glyphs.js','music.js','piano/skills.js','piano/ear.js','piano/follow.js'].map(r).join('\n')+'\nconst EARJ='+r('piano/ear.json').trim()+';\n'+r('piano/app.js');
fs.writeFileSync(new URL('../piano/index.html',import.meta.url),r('piano/index.html').replace('/*CSS*/',()=>r('fonts.css')+r('style.css')+r('piano/style.css')).replace('/*JS*/',()=>pj.replace(/<\/script/g,'<\\/script')));
console.log('built piano',Math.round(pj.length/1024)+' KB');
