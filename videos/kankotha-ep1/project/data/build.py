import json,subprocess,numpy as np,wave
SR=44100
S=json.load(open('data/sent.json'))
# scene chapters: list of (part,para) ranges
CH=[(1,'',[(1,0),(1,1),(1,2)]),(2,'চার বছর আগে',[(1,3),(1,4)]),(3,'মালয়েশিয়া',[(1,5),(1,6)]),
    (4,'তৃতীয় বছর',[(2,0),(2,1)]),(5,'এক শুক্রবার',[(2,2),(2,3),(2,4)]),(6,'দেশে ফেরা',[(3,0),(3,1),(3,2)]),
    (7,'রহিমা খালার টিনের ঘর',[(3,3),(3,4),(3,5),(3,6)]),(8,'',[(4,0),(4,1),(4,2),(4,3),(4,4)]),
    (9,'',[(4,5),(4,6)]),(10,'এখন',[(4,7),(4,8),(4,9)])]
QU={(1,0):[('জসিমের বউ','তোমরা?','jamila')],
 (1,3):[('দুই বছরে শোধ','মনে রাখিস।','halim')],
 (1,4):[('আর কতদিন?','আর কতদিন?','lucky'),('লোনটা শোধ','চইলা আসমু।','jasim')],
 (2,0):[('ফাল্গুনের মধ্যে','লইয়া আসমু।','halim'),('তুমি চিন্তা','ব্যবস্থা হইবো।','lucky')],
 (2,1):[('আইজ শইলটা','ভালো না।','lucky'),('দুল কই?','দুল কই?','jasim'),('বাক্সে রাখছি','খুইলা পড়ে।','lucky'),('লাকিরে নিয়া','আমি আছি।','amma'),('এই মাসে দুইশ','সলতা লাগবো।','amma'),('আম্মা, বাড়িতে','কারেন্ট আছে।','jasim')],
 (2,2):[('ভাই, একটা কথা','রাগ কইরো না।','palash'),('প্রবাসীর বউ, জামাই','বাইর হইবোই।','tea')],
 (2,3):[('কাইল রাইতে','টের পাই নাই।','lucky')],
 (3,0):[('গেলে চাকরি','কইতে পারি না।','sup')],
 (3,2):[('চুপ, আয়।','চুপ, আয়।','amma')],
 (3,4):[('লাকি, আইজ ৪২','৫০৪ টাকা।','rahima')],
 (4,0):[('১৪ মাস ধইরা সেলাই','লাগবো না।','lucky')],
 (4,1):[('রাইতে কেন?','দিনে কেন না?','jasim'),('দিনে বাইর হইলে','শুনতে পারমু না।','lucky')],
 (4,3):[('একলা ছাড়ি নাই','এইজন্যই চাইতাম।','amma')],
 (4,4):[('কথাটা আমিই','মাফ করিস।','jamila')],
 (4,6):[('জসিমের বউ রাইতে','জানো তোমরা?','jasim'),('সেলাই করতে যায়।','ভিটা বাঁচাইতে।','jasim')],
 (4,7):[('ওইটা খুইলা','আর লাগে না।','amma'),('থাকুক আম্মা।','বিশ্বাস কইরা বাঁচতাম।','jasim')]}
# extra pause after a sentence that ends with this text
PAUSE={'জমিলা চাচি।':1.6,'—আম্মা।':0.3,'ঠান্ডা হইয়া গেল।':0.6,'এই মানুষটারে আমি চিনি না।':0.6,'১৪ মাসের।':1.0,'শব্দ না কইরা।':0.8,'আর কেউ হাসে নাই।':0.8,'ঘরে ফিরাইয়া আনলো।':1.4}
LEAD=0.8; TAIL=1.0; GAP=0.0
aud={}
for p in range(1,5):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'audio/p{p}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    aud[p]=np.frombuffer(raw,np.float32).copy()
bypp={}
for x in S: bypp.setdefault((x['part'],x['para']),[]).append(x)
out=[];t=0.0;lines=[];scenes=[]
def sil(d):
    global t; out.append(np.zeros(int(d*SR),np.float32)); t+=d
for sid,label,pps in CH:
    st0=t; sil(LEAD if sid>1 else 0.5)
    for li,pp in enumerate(pps):
        ss=bypp[pp]; a=aud[pp[0]]; para_s=None; sent_t=[]
        for x in ss:
            seg=a[int(max(0,x['s']-0.06)*SR):int((x['e']+0.12)*SR)].copy()
            fr=int(0.008*SR); seg[:fr]*=np.linspace(0,1,fr); seg[-fr:]*=np.linspace(1,0,fr)
            s0=t+0.06 if x['s']>0.06 else t; out.append(seg); t+=len(seg)/SR
            sent_t.append((x['t'],s0,t-0.12))
            g=min(0.75,max(0.32,0.0)); # natural inter-sentence gap
            nat=None
            sil(0.30+PAUSE.get(next((k for k in PAUSE if x['t'].endswith(k)),None),0) if True else 0)
        text=' '.join(z[0] for z in sent_t)
        # quotes
        q=[]
        for a1,b1,who in QU.get(pp,[]):
            i=text.find(a1); j=text.find(b1,i); assert i>=0 and j>=0,(pp,a1,b1)
            j+=len(b1)
            def tm(ci):
                off=0
                for (tx,s0,e0) in sent_t:
                    if ci<=off+len(tx): return s0+(e0-s0)*max(0,ci-off)/max(1,len(tx))
                    off+=len(tx)+1
                return sent_t[-1][2]
            q.append([round(tm(i),3),round(tm(j),3),text[i:j],who])
        lines.append(dict(scene=sid,i=li,k='n',who=None,t=text,s=round(sent_t[0][1],3),e=round(sent_t[-1][2],3),q=q,sents=[[z[0],round(z[1],3),round(z[2],3)] for z in sent_t]))
    sil(TAIL)
    scenes.append(dict(id=sid,label=label,start=round(st0,3),end=round(t,3)))
pcm=(np.clip(np.concatenate(out),-1,1)*32767).astype(np.int16)
with wave.open('public/voice.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
json.dump(dict(duration=round(t,3),scenes=scenes,lines=lines),open('src/timeline.json','w'),ensure_ascii=False,indent=0)
print('dur',round(t,2)); [print(s) for s in scenes]
