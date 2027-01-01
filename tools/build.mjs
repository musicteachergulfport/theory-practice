/* Joins src/ into one self-contained page: index.html */
import fs from 'fs';
const r=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const js=['glyphs.js','piano.js','data.js','music.js','gen.js','audio.js','print.js','app.js'].map(r).join('\n');
fs.writeFileSync(new URL('../index.html',import.meta.url),r('index.html').replace('/*CSS*/',()=>r('fonts.css')+r('style.css')).replace('/*JS*/',()=>js.replace(/<\/script/g,'<\\/script')));
console.log('built',Math.round(js.length/1024)+' KB');
