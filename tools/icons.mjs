/* Draws the home-screen icons: icon.png (theory) and piano/icon.png (technical exam). Run again only if the drawings change. */
import {createRequire} from 'module';import fs from 'fs';const{chromium}=createRequire('/')('playwright');const r=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:180,height:180}});
const shot=async(body,to)=>{await p.setContent(`<style>body{margin:0;background:#2456c7;overflow:hidden}svg{display:block;width:180px;height:180px}.glad,.oops{display:none}</style><body><script>${body}</script>`);await p.screenshot({path:new URL('../'+to,import.meta.url).pathname})};
await shot(r('piano/judges.js')+`;document.write('<svg viewBox="-4 4 208 208"><g transform="translate(0 6)">'+JUDGES.mozart.body+spring+JUDGES.mozart.head+'</g></svg>')`,'piano/icon.png');
await shot(r('glyphs.js')+`;document.write('<svg viewBox="0 0 180 180"><g stroke="#9db8ee" stroke-width="3">'+[0,1,2,3,4].map(i=>'<path d="M0 '+(50+i*20)+'H180"/>').join('')+'</g><g fill="#fff" transform="translate(56 110) scale(.08 -.08)"><path d="'+(GLYPH.treble||GLYPH.gClef||GLYPH.G).d+'"/></g></svg>')`,'icon.png');
await b.close();
