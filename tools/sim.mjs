/* A pretend player on recordings of a real grand piano, heard by a small microphone in a noisy room. Used by hear.mjs and chords.mjs. */
import fs from 'fs';import vm from 'vm';import{execFileSync}from'child_process';
export function sim(bank,C){const R=new URL('../src/',import.meta.url);fs.mkdirSync(C,{recursive:true});
const c={console,atob,Float32Array,Uint32Array,Uint8Array,Int16Array,Math};vm.createContext(c);vm.runInContext(['glyphs.js','music.js','piano/skills.js','piano/ear.js','piano/follow.js','piano/chords.js'].map(f=>fs.readFileSync(new URL(f,R),'utf8')).join('\n')+'\nglobalThis.X={SKILLSET,KEYLIST,listenEar,listenModel,listenFollow,listenChords,verdictOf,both}',c);const X=c.X,SR=48000;
const M=X.listenModel(JSON.parse(fs.readFileSync(new URL('piano/ear.json',R)))),J=JSON.parse(fs.readFileSync(bank+'/index.json')),zone={},gain={};J.zones.forEach(([k,l,r])=>zone[k+'/'+l]=r);J.clips.forEach(([r,l,g])=>gain[r+'/'+l]=g);
const clips={};function clip(r,l){const k=r+'-'+l;if(clips[k])return clips[k];const f=`${C}/${k}.f32`;if(!fs.existsSync(f)){const t=f+'.'+process.pid;execFileSync('ffmpeg',['-v','error','-i',`${bank}/${k}.mp3`,'-ac','1','-ar',SR,'-f','f32le',t]);fs.renameSync(t,f)}const b=fs.readFileSync(f),x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));let i=0;while(i<9600&&Math.abs(x[i])<.012)i++;return clips[k]=x.subarray(Math.max(0,i-140))}
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* one take: keys [{m,t,d,v}] -> what a small microphone hears */
function render(keys,rnd,room){const gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd()),n=Math.ceil((Math.max(...keys.map(k=>k.t+k.d))+1.2)*SR),x=new Float32Array(n),tune=2**((room.cents)/1200);
 for(const k of keys){const l=k.v<.45?0:k.v<.62?1:k.v<.8?2:3,r=zone[k.m+'/'+l],s=clip(r,l),q=2**((k.m-r)/12)*tune,a=10**((gain[r+'/'+l]+(k.v-1)*28)/20)*.1,o=Math.round(k.t*SR),rel=k.m<48?.1:.08;
  for(let i=0;o+i<n;i++){const u=i*q,j=u|0;if(j+1>=s.length)break;const over=i/SR-k.d,g=over>0?Math.exp(-over/rel):1;if(g<1e-3)break;x[o+i]+=a*g*(s[j]+(s[j+1]-s[j])*(u-j))}}
 // room echo (a few dozen late reflections), thin microphone, noise
 if(room.colour)for(const[f,db,q]of room.colour){const A=10**(db/40),w=2*Math.PI*f/SR,al=Math.sin(w)/2/q,a0=1+al/A,b0=(1+al*A)/a0,b1=-2*Math.cos(w)/a0,b2=(1-al*A)/a0,a2=(1-al/A)/a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<n;i++){const v=x[i],o=b0*v+b1*x1+b2*x2-b1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=o;x[i]=o}}
 const y=new Float32Array(n);for(let e=0;e<60;e++){const d=Math.round((.006+.34*rnd()**1.6)*SR),g=room.wet*Math.exp(-7*d/SR/.4)*(rnd()<.5?-1:1);for(let i=d;i<n;i++)y[i]+=g*x[i-d]}
 let hp=0,px=0;const al=1/(1+2*Math.PI*room.hp/SR);let e=0;for(let i=0;i<n;i++){const v=x[i]+y[i];hp=al*(hp+v-px);px=v;y[i]=hp;e+=hp*hp}e=Math.sqrt(e/n);for(let i=0;i<n;i++)y[i]=.05*(y[i]/e*.3+.3*room.noise*gs());return y}
return{X,M,SR,rng,render}}
