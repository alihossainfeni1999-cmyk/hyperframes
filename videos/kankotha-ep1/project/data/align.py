import re,json,subprocess
md=open('data/script.md').read()
body=md.split('━━━━━━━━━━')[1].strip()
paras=[p.strip() for p in body.split('\n\n') if p.strip()]
starts=['জসিমের বউ','তৃতীয় বছরে','ছুটির কথা','লাকি মাটির']
parts=[[] for _ in range(4)]; k=-1
for p in paras:
    for i,s in enumerate(starts):
        if p.startswith(s) and (i>k): k=i
    parts[k].append(p)
def sents(p):
    out=re.findall(r'[^।?!]+[।?!]?',p)
    return [s.strip() for s in out if s.strip()]
res=[]
for pi in range(4):
    f=f'audio/p{pi+1}.mp3'
    dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','silencedetect=n=-36dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
    sil=list(zip(ss,se))
    S=[]; P=[]
    for qi,p in enumerate(parts[pi]):
        for s in sents(p): S.append(s); P.append(qi)
    v0=sil[0][1] if sil and sil[0][0]<0.05 else 0.0
    vE=sil[-1][0] if sil and sil[-1][1]>dur-0.05 else dur
    inner=[s for s in sil if s[0]>v0+0.3 and s[1]<vE-0.3]
    C=[len(s.replace(' ','')) for s in S]; N=len(S)
    pause=sum(b-a for a,b in inner)
    r=(vE-v0-pause)/sum(C)
    # nodes: boundary candidates 0..M-1 inner silences, plus start(-1) and end(M)
    M=len(inner)
    def segspeech(a,b):  # speech time between end of boundary a and start of boundary b
        ta=v0 if a<0 else inner[a][1]; tb=vE if b==M else inner[b][0]
        sp=sum(max(0,min(y,tb)-max(x,ta)) for x,y in inner)
        return tb-ta-sp
    INF=1e18; import math
    dp=[[INF]*(M+1) for _ in range(N)]; bk=[[None]*(M+1) for _ in range(N)]
    for b in range(M+1):
        if N==1 and b!=M: continue
        e=r*C[0]; d=segspeech(-1,b); dp[0][b]=((d-e)/(0.18*e+0.4))**2 - (2.5*min(inner[b][1]-inner[b][0],0.7) if b<M else 0)
    for k in range(1,N):
        e=r*C[k]
        for b in range(k,M+1):
            if k<N-1 and b==M: continue
            if k==N-1 and b!=M: continue
            best=INF;arg=None
            for a in range(k-1,b):
                if dp[k-1][a]>=INF: continue
                d=segspeech(a,b); c=dp[k-1][a]+((d-e)/(0.18*e+0.4))**2 - (2.5*min(inner[b][1]-inner[b][0],0.7) if b<M else 0)
                if c<best: best=c;arg=a
            dp[k][b]=best; bk[k][b]=arg
    path=[M]; b=M
    for k in range(N-1,0,-1): b=bk[k][b]; path.append(b)
    path=path[::-1]
    prev=-1
    for k in range(N):
        b=path[k]; s=v0 if prev<0 else inner[prev][1]; e=vE if b==M else inner[b][0]
        res.append(dict(part=pi+1,para=P[k],t=S[k],s=round(s,3),e=round(e,3)))
        prev=b
    print('part',pi+1,'dur',round(dur,1),'sent',N,'sil',M,'rate',round(r,4),'cost',round(dp[N-1][M],1))
json.dump(res,open('data/sent.json','w'),ensure_ascii=False,indent=0)
