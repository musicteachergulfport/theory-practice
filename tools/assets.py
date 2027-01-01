"""Builds src/glyphs.js, src/piano.js and src/fonts.css from downloaded sources. Usage: assets.py <download dir>"""
import sys,json,base64,subprocess,os,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
D=sys.argv[1]; O=os.path.join(os.path.dirname(__file__),'..','src')
f=TTFont(glob.glob(D+'/x/vexflow-fonts-bravura*/package/bravura.otf')[0]);gs=f.getGlyphSet();cm=f.getBestCmap()
G=dict(gClef=0xE050,fClef=0xE062,whole=0xE0A2,half=0xE0A3,black=0xE0A4,flagUp=0xE240,flagDown=0xE241,flat=0xE260,natural=0xE261,sharp=0xE262,rw=0xE4E3,rh=0xE4E4,rq=0xE4E5,re=0xE4E6,dot=0xE1E7,p=0xE520,f=0xE522,pp=0xE52B,mp=0xE52C,mf=0xE52D,ff=0xE52F,fermata=0xE4C0,accent=0xE4A0,stacc=0xE4A2,ped=0xE650,pedUp=0xE655,brace=0xE000,downBow=0xE610,upBow=0xE612)
for i in range(10):G['t%d'%i]=0xE080+i
out={}
for k,c in G.items():
    p=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[cm[c]].draw(p)
    out[k]={'d':p.getCommands(),'w':gs[cm[c]].width}
open(O+'/glyphs.js','w').write('/* Outlines from Bravura, (c) Steinberg, SIL Open Font License 1.1 */\nconst GLYPH='+json.dumps(out,separators=(',',':'))+';\n')
N={'C':0,'D#':3,'F#':6,'A':9};s={}
import array
for n in ['A2','C3','D#3','F#3','A3','C4','D#4','F#4','A4','C5','D#5','F#5','A5','C6','D#6']:
    src=f'{D}/v10/package/audio/{n}v10.ogg';t='/tmp/_s.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-t','5','-af','afade=t=out:st=4:d=1','-b:a','160k',t],check=True)
    raw=array.array('h',subprocess.run(['ffmpeg','-v','error','-i',t,'-ac','1','-ar','44100','-f','s16le','-'],capture_output=True,check=True).stdout)
    pk=max(map(abs,raw));on=next(i for i,v in enumerate(raw) if abs(v)>pk*.05)/44100
    m=12*(int(n[-1])+1)+N[n[:-1]]
    import numpy as np
    a=np.array(raw[int((on+.2)*44100):int((on+1.7)*44100)],float);F=440*2**((m-69)/12);S=abs(np.fft.rfft(a*np.hanning(len(a)),2**19));fr=np.fft.rfftfreq(2**19,1/44100);w=(fr>F*.94)&(fr<F*1.06);pf=fr[w][S[w].argmax()]
    print(n,m,'onset %.3f'%on,'peak',pk,'cents %.1f'%(1200*np.log2(pf/F)),os.path.getsize(t))
    s[m]=[round(max(0,on-.004),3),base64.b64encode(open(t,'rb').read()).decode()]
open(O+'/piano.js','w').write('/* Salamander Grand Piano (Yamaha C5) by Alexander Holm, CC BY 3.0 */\nconst PIANO='+json.dumps(s)+';\n')
c=''
def face(fam,pat,w):
    global c
    b=base64.b64encode(open(glob.glob(D+pat)[0],'rb').read()).decode()
    c+="@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(fam,w,b)
face('Besley','/x/fontsource-variable-besley*/package/files/besley-latin-wght-normal.woff2','400 900')
face('Atkinson','/x/fontsource-variable-atkinson*/package/files/*next-latin-wght-normal.woff2','200 800')
open(O+'/fonts.css','w').write(c)
