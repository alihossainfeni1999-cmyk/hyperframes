# multi-scene: cut voice only inside real silences, add pauses; scenes = chapters
import json, subprocess, numpy as np, wave, re
SR=44100
S=json.load(open('data/script.json')); LT=json.load(open('data/lines.json'))
labels={1:'',2:'গাজীপুর, টিনের ঘর',3:'কারখানা',4:'বুবুর ট্রাঙ্ক',5:'রেজাল্টের দিন',6:'ঢাকা',7:'বিয়ার কার্ড',8:'বিয়ার দিন',9:'',10:'বিয়ার পরে',11:''}
# per-line extra pause AFTER line (scene, idx) ; lead at scene start ; tail at scene end
GAP=0.45
AFTER={(1,0):0.5,(1,2):0.6,(1,3):1.4,(2,0):0.5,(2,3):0.4,(2,4):0.6,(3,1):0.4,(3,3):0.3,(3,4):2.2,(4,1):0.6,(4,2):0.4,(4,3):0.8,
 (5,0):0.3,(5,1):0.4,(5,3):0.3,(6,1):0.6,(6,3):1.2,(7,2):0.4,(7,3):1.0,(8,2):0.5,(8,3):0.5,(8,4):0.4,(10,0):0.6,(10,1):1.2,(10,3):0.8}
LEAD={1:0.6,2:0.9,3:0.8,4:0.8,5:0.8,6:0.8,7:0.8,8:1.0,9:0.6,10:1.0,11:0.8}
TAIL={1:3.6,2:1.4,3:1.2,4:1.4,5:1.2,6:1.6,7:1.8,8:2.2,9:2.4,10:2.2,11:2.5}  # 1: title card; 8: hold; 9: cry
import os
def quotes(c,i,text,Wi,off,s0,e0):
    res=[]; segs=[(m.start(),m.end(),m.group(1)) for m in re.finditer(r'"([^"]+)"',text)]
    if not segs: return res
    wf=f'audio/v1/words_s{c:02d}.json'
    ws=None
    if os.path.exists(wf):
        ws=[w for w in json.load(open(wf)) if w.get('type','word')=='word' and Wi[0]-0.06<=w['start']<=Wi[1]+0.06]
    toks=text.split()
    for a,b,q in segs:
        ka=len(text[:a].split()); kb=len(text[:b].split())
        if ws and len(ws)==len(toks):
            res.append([round(ws[ka]['start']+off,3),round(ws[kb-1]['end']+off,3),q])
        else:
            L=len(text); res.append([round(s0+(e0-s0)*a/L,3),round(s0+(e0-s0)*b/L,3),q])
    return res
out=[]; t=0.0; tl=[]; scenes=[]
for c in range(1,12):
    f=f'audio/v1/s{c:02d}.mp3'
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,np.float32).copy(); dur=len(a)/SR
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','silencedetect=n=-40dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
    sil=list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)],[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]))
    W=LT[str(c)]; lines=S[str(c)]; n=len(W)
    cuts=[]
    for i in range(n-1):
        b=W[i+1][0]
        cand=[s for s in sil if s[0]<b+0.3 and s[1]>W[i][1]-0.5]
        if not cand: cand=sil
        cuts.append(min(cand,key=lambda s:abs(s[1]-b)))
    # voice start/end trimmed
    v0=max(0,W[0][0]-0.12); 
    st0=t
    out.append(np.zeros(int(LEAD[c]*SR),np.float32)); t+=LEAD[c]
    st=v0
    for i in range(n):
        en=(cuts[i][0]+cuts[i][1])/2 if i<n-1 else min(dur,W[-1][1]+0.35)
        seg=a[int(st*SR):int(en*SR)].copy(); fr=int(0.01*SR); seg[:fr]*=np.linspace(0,1,fr); seg[-fr:]*=np.linspace(1,0,fr)
        vs=(cuts[i-1][1] if i else W[0][0]); ve=(cuts[i][0] if i<n-1 else W[-1][1])
        tl.append(dict(scene=c,i=i,k='n',who=None,shot=lines[i][0],t=lines[i][1],s=round(t+vs-st,3),e=round(t+ve-st,3),q=quotes(c,i,lines[i][1],W[i],t-st,round(t+vs-st,3),round(t+ve-st,3))))
        out.append(seg); t+=len(seg)/SR
        if i<n-1:
            g=GAP+AFTER.get((c,i),0); out.append(np.zeros(int(g*SR),np.float32)); t+=g
        st=en
    out.append(np.zeros(int(TAIL[c]*SR),np.float32)); t+=TAIL[c]
    scenes.append(dict(id=c,label=labels[c],start=round(st0,3),end=round(t,3)))
pcm=(np.clip(np.concatenate(out),-1,1)*32767).astype(np.int16)
with wave.open('public/voice.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
json.dump(dict(duration=round(t,3),scenes=scenes,lines=tl),open('src/timeline.json','w'),ensure_ascii=False,indent=0)
print('total',round(t,2))
for s in scenes: print(s)
