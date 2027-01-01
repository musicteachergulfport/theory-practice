/* Copied from the teacher's solo practice app. Sound in, "was this key just struck?" out: a probability for every key, 100 times a second,
   about 70 ms behind the sound. Runs in a worker. The model in ear.json is for non-commercial use only (see README). */
function listenEar(M,rate,emit){
 const SR=22050,HOP=220,LO=24,HI=104,BINS=(129-20)*3,KEEP=32;
 // sound at the device's rate -> 22050 Hz
 const step=rate/SR,HALF=Math.ceil(16*step),PH=128,cut=.97/Math.max(1,step),tab=[];
 for(let p=0;p<=PH;p++){const h=new Float32Array(2*HALF);let s=0;for(let i=0;i<2*HALF;i++){const x=i-HALF+1-p/PH,w=Math.abs(x)<HALF?.5+.5*Math.cos(Math.PI*x/HALF):0;h[i]=(x?Math.sin(Math.PI*x*cut)/(Math.PI*x):cut)*w;s+=h[i]}for(let i=0;i<h.length;i++)h[i]/=s;tab.push(h)}
 let inp=new Float32Array(2*HALF),pos=HALF-1; // unread input, and where the next output sample falls in it
 const L=4096,ring=new Float32Array(L);let n=0,frames=0;
 // spectra: long windows for low notes, short for high ones, each weighted towards the newest sound
 const fq=k=>440*2**((20+k/3-69)/12),sizes=[[4096,0,340],[2048,340,1300],[1024,1300,1e9]].map(([N,a,b])=>{
  const w=new Float32Array(N),A=Math.floor(N*.78);let s=0;for(let i=0;i<N;i++){w[i]=i<A?.5-.5*Math.cos(Math.PI*i/A):.5+.5*Math.cos(Math.PI*(i-A)/(N-A));s+=w[i]}for(let i=0;i<N;i++)w[i]*=2/s;
  const bins=[];for(let k=0;k<BINS;k++){const f=fq(k);if(f>=a&&f<b&&f<SR/2-60){const q=f*2*N/SR;bins.push([k,Math.floor(q),q%1])}}
  const P=2*N,cos=new Float32Array(P/2),sin=new Float32Array(P/2),rev=new Uint32Array(P),bits=Math.log2(P);for(let i=0;i<P/2;i++){cos[i]=Math.cos(2*Math.PI*i/P);sin[i]=Math.sin(2*Math.PI*i/P)}for(let i=0;i<P;i++){let r=0;for(let b=0;b<bits;b++)r=r<<1|i>>b&1;rev[i]=r}
  return{N,P,w,bins,cos,sin,rev,re:new Float32Array(P),im:new Float32Array(P)}});
 const fft=z=>{const{P,re,im,cos,sin}=z;for(let s=2;s<=P;s*=2){const h=s/2,q=P/s;for(let i=0;i<P;i+=s)for(let j=0,k=0;j<h;j++,k+=q){const a=i+j,b=a+h,c=cos[k],d=sin[k],x=re[b]*c+im[b]*d,y=im[b]*c-re[b]*d;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}};
 const S=Array.from({length:KEEP},()=>new Float32Array(BINS)),lg=Array.from({length:M.off.length},()=>new Float32Array(BINS+180));
 // how loud this piano is here: the level of its louder moments, following at once when it gets louder
 const loud=[];let level=M.floor||2e-4;const recent=[];
 const D=M.D,W=M.W,B=M.B,x=new Float32Array(D[0]),h1=new Float32Array(D[1]),h2=new Float32Array(D[2]),out=new Float32Array(128);
 const dense=(i,o,w,b)=>{o.set(b);const n=o.length;for(let r=0,q=0;r<i.length;r++,q+=n){const v=i[r];if(v)for(let c=0;c<n;c++)o[c]+=v*w[q+c]}};
 function frame(){
  const s=S[frames%KEEP];s.fill(0);
  for(const z of sizes){const{N,P,w,re,im,rev}=z;im.fill(0);re.fill(0);for(let i=0;i<N;i++)re[rev[i]]=ring[(n-N+i+L*2)%L]*w[i];fft(z);for(const[k,i,u]of z.bins)s[k]=Math.hypot(re[i],im[i])*(1-u)+Math.hypot(re[i+1],im[i+1])*u}
  let mx=0;for(let k=0;k<BINS;k++)if(s[k]>mx)mx=s[k];recent.push(mx);if(recent.length>12)recent.shift();loud.push(mx);if(loud.length>1500)loud.shift();
  if(frames%10==0){const q=loud.slice().sort((a,b)=>a-b);level=Math.max(M.floor||2e-4,q[Math.floor(q.length*.95)])}
  const ref=Math.max(level,.8*Math.max(...recent)),t=frames-M.look;frames++;if(t<0)return;
  M.off.forEach((d,j)=>{const f=t+d,g=lg[j];g.fill(0);if(f<0)return;const q=S[f%KEEP];let a=0,b=Math.log1p(200*q[0]/ref);for(let k=0;k<BINS;k++){const c=k+1<BINS?Math.log1p(200*q[k+1]/ref):0;g[k+60]=Math.max(a,b,c);a=b;b=c}});
  const K=M.ko.length;out.fill(0);
  for(let m=LO;m<HI;m++){const k=60+(m-20)*3;let i=0;for(let j=0;j<lg.length;j++){const g=lg[j];for(let c=0;c<K;c++,i++)x[i]=(g[k+M.ko[c]]-M.mu[i])/M.sg[i]}
   const z=(m-60)/24;x[i]=(z-M.mu[i])/M.sg[i];i++;x[i]=(z*z-M.mu[i])/M.sg[i];
   dense(x,h1,W[0],B[0]);for(let c=0;c<D[1];c++)if(h1[c]<0)h1[c]=0;dense(h1,h2,W[1],B[1]);let y=B[2][0];for(let c=0;c<D[2];c++)if(h2[c]>0)y+=h2[c]*W[2][c];out[m]=1/(1+Math.exp(-y))}
  emit(t*HOP/SR,out,mx/ref,mx,S[t%KEEP])}
 return{push(a){const q=new Float32Array(inp.length+a.length);q.set(inp);q.set(a,inp.length);
  while(pos+HALF<q.length){const i=Math.floor(pos),h=tab[Math.round((pos-i)*PH)];let y=0;for(let j=0,o=i-HALF+1;j<h.length;j++)y+=q[o+j]*h[j];ring[n%L]=y;n++;if(n%HOP==0)frame();pos+=step}
  const cutAt=Math.max(0,Math.floor(pos)-HALF+1);inp=q.slice(cutAt);pos-=cutAt}}}

/* unpacks ear.json */
function listenModel(J){const s=atob(J.data),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const q=new Int16Array(u.buffer),D=J.D,n=[D[0]*D[1],D[1]*D[2],D[2],D[1],D[2],1,D[0],D[0]];let p=0;
 const a=n.map((k,i)=>{const o=new Float32Array(k);for(let j=0;j<k;j++)o[j]=q[p++]*J.scale[i];return o});return{off:J.off,look:J.look,ko:J.ko,D,W:a.slice(0,3),B:a.slice(3,6),mu:a[6],sg:a[7]}}
