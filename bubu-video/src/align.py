import re, subprocess, json, sys
T=open('script/bubur_betoner_kham_voice_script.txt',encoding='utf-8').read().split('-'*60)[1]
blocks=[b.strip() for b in re.split(r'\n\s*\*\*\*\s*\n',T) if b.strip()]
sents=[]
for bi,b in enumerate(blocks):
    for para in b.split('\n\n'):
        for s in re.findall(r'[^।?!]+[।?!]?',para.replace('\n',' ')):
            s=s.strip()
            if s: sents.append({'block':bi,'text':s})
# merge tiny fragments (quote closers etc.)
merged=[]
for s in sents:
    if merged and len(s['text'])<4 and s['block']==merged[-1]['block']: merged[-1]['text']+=' '+s['text']
    else: merged.append(s)
sents=merged
audio='voice/final/narration.mp3'
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio],capture_output=True,text=True).stdout)
out=subprocess.run(['ffmpeg','-hide_banner','-i',audio,'-af','silencedetect=noise=-35dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
sil=[]; cur=None
for line in out.splitlines():
    m=re.search(r'silence_start: ([\d.]+)',line)
    if m: cur=float(m.group(1))
    m=re.search(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',line)
    if m and cur is not None: sil.append((cur,float(m.group(1)))); cur=None
if cur is not None: sil.append((cur,dur))
# speech start = end of leading silence if starts at 0
lead=sil[0][1] if sil and sil[0][0]<0.05 else 0.0
inner=[s for s in sil if s[0]>0.05 and s[1]<dur-0.05]
tail_start=sil[-1][0] if sil and sil[-1][1]>=dur-0.05 else dur
# cumulative speech time at start of each inner silence
cum=[];acc=lead
prev_end=lead
speech_before=[]
for (a,b) in inner:
    speech_before.append(a-lead-sum(y-x for x,y in inner if y<=a))
total_speech=tail_start-lead-sum(y-x for x,y in inner)
chars=[len(re.sub(r'\s','',s['text'])) for s in sents]
tot=sum(chars); cumc=[];c=0
for x in chars: c+=x; cumc.append(c)
N=len(sents)-1  # boundaries to choose (after sentences 0..N-1)
K=len(inner)
INF=1e18
# dp[i][j]: boundary i placed at silence j
exp=[cumc[i]/tot*total_speech for i in range(N)]
dp=[[INF]*K for _ in range(N)]; bp=[[-1]*K for _ in range(N)]
for j in range(K): dp[0][j]=(speech_before[j]-exp[0])**2
for i in range(1,N):
    best=INF;bj=-1
    for j in range(K):
        if j>0 and dp[i-1][j-1]<best: best=dp[i-1][j-1];bj=j-1
        if best<INF: dp[i][j]=best+(speech_before[j]-exp[i])**2; bp[i][j]=bj
j=min(range(K),key=lambda j:dp[N-1][j]); path=[j]
for i in range(N-1,0,-1): j=bp[i][j]; path.append(j)
path=path[::-1]
res=[];start=lead
for i,s in enumerate(sents):
    if i<N: a,b=inner[path[i]]; end=a; nxt=b
    else: end=tail_start; nxt=dur
    res.append({'i':i,'block':s['block'],'text':s['text'],'start':round(start,2),'end':round(end,2)}); start=nxt
errs=[abs(speech_before[path[i]]-exp[i]) for i in range(N)]
print("sentences",len(sents),"silences",K,"mean|err| s",round(sum(errs)/N,2),"max",round(max(errs),2),"dur",dur)
json.dump(res,open('subs/timings.json','w'),ensure_ascii=False,indent=1)
def ts(x): h=int(x//3600);m=int(x%3600//60);s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
with open('subs/narration.srt','w',encoding='utf-8') as f:
    for r in res: f.write(f"{r['i']+1}\n{ts(r['start'])} --> {ts(r['end'])}\n{r['text']}\n\n")
bs={}
for r in res: bs.setdefault(r['block'],[r['start'],r['end']]); bs[r['block']][1]=r['end']
for b,(a,e) in bs.items(): print("block",b,round(a,1),"-",round(e,1))
