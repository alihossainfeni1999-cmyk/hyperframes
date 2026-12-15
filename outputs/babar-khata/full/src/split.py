import numpy as np, subprocess, json, re
exec(open('story.py', encoding='utf-8').read())
chs = []; cur = None
for l in S.strip().split('\n'):
    l = l.strip()
    if not l: continue
    if l.startswith('# '): cur = dict(title=l[2:], lines=[]); chs.append(cur)
    else: cur['lines'].append(l)
SR = 16000; HOP = 160  # 10ms
out = []
for ci, ch in enumerate(chs):
    f = f'vo/ch{ci+1:02d}.mp3'
    x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32)
    n = len(x)//HOP; r = 20*np.log10(np.sqrt((x[:n*HOP].reshape(n,HOP)**2).mean(1))+1e-9)
    sm = np.convolve(r, np.ones(5)/5, 'same'); thr = np.percentile(sm, 95) - 32
    sil = sm < thr
    # speech start/end
    sp = np.where(~sil)[0]; s0, s1 = sp[0]*0.01, sp[-1]*0.01
    gaps = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            if (j-i)*0.01 >= 0.15 and i*0.01 > s0 and j*0.01 < s1: gaps.append(((i+j)/2*0.01, (j-i)*0.01, i*0.01, j*0.01))
            i = j
        else: i += 1
    L = [re.sub(r'\s+', '', l) for l in ch['lines']]; cc = np.cumsum([len(l) for l in L]); tot = cc[-1]
    exp = [s0 + (s1-s0)*c/tot for c in cc[:-1]]
    K = len(exp); G = len(gaps)
    rate = tot/(s1-s0)
    pts = [s0]+[g[0] for g in gaps]+[s1]   # index 0 = start, G+1 = end
    glen = [9]+[g[1] for g in gaps]+[9]
    import math
    INF=1e18; D=np.full((K+2,G+2),INF); P={}
    D[0,0]=0
    Lc=[len(l) for l in L]
    for k in range(1,K+2):
        for g in range(1,G+2):
            if (k==K+1)!=(g==G+1): continue
            best=INF;arg=None
            for h in range(0,g):
                if D[k-1,h]>=INF: continue
                dur=pts[g]-pts[h]; e=Lc[k-1]/rate
                c=D[k-1,h]+4*math.log(max(dur,0.2)/e)**2 - (1.5*min(glen[g],1.0) if g<=G else 0)
                if c<best: best=c;arg=h
            D[k,g]=best;P[(k,g)]=arg
    sel=[];g=G+1
    for k in range(K+1,0,-1):
        h=P[(k,g)]
        if k<=K: sel.append(g-1)
        g=h
    sel=sel[::-1]
    bounds = [s0] + [gaps[s][0] for s in sel] + [s1]
    lines = []
    for k, l in enumerate(ch['lines']):
        a = s0 if k == 0 else gaps[sel[k-1]][3] - 0.03
        b = s1 if k == K else gaps[sel[k]][2] + 0.03
        lines.append(dict(text=l, a=round(a, 2), b=round(b, 2), cps=round(len(L[k])/(b-a), 1), gap=0 if k == K else round(gaps[sel[k]][1], 2)))
    out.append(dict(title=ch['title'], file=f, dur=round(len(x)/SR, 2), lines=lines))
    print(ch['title'], [ (l['cps'], l['gap']) for l in lines])
json.dump(out, open('lines.json', 'w'), ensure_ascii=False, indent=1)
