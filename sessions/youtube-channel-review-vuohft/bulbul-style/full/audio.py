# Full-length synthesised score + phone SFX. Writes music.wav and sfx.wav.
import numpy as np, wave, json
T=json.load(open('timing.json')); L=T['lines']; S=lambda i:L[i]['start']; E=lambda i:(L[i+1]['start'] if i+1<len(L) else T['voiceEnd'])
SR=44100; DUR=T['voiceEnd']+7; N=int(SR*DUR)
def note(n): return 440*2**((n-69)/12)
def write(name,x):
    x=np.clip(x,-1,1); st=np.stack([x,x],1)
    with wave.open(name,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
SAD=[[57,60,64],[53,57,60],[48,55,64],[52,55,59]]      # Am F C Em
WARM=[[48,55,64],[55,59,62],[57,60,64],[53,57,60]]     # C G Am F
DARK=[[57,60,64],[52,55,59],[53,57,60],[52,56,59]]     # Am Em F E
# sections: (start, end, chords, melody, pluck level)
secs=[(0,S(0),SAD,1,1),(S(0),S(11),WARM,1,0.8),(S(11),S(15),SAD,1,1),(S(15),S(23),DARK,0,0.6),
      (S(23),S(28),DARK,1,0.7),(S(28),S(35),DARK,0,0.5),(S(35),S(45),SAD,1,1),(S(45),DUR,SAD,1,1.1)]
mel=[76,74,72,71,72,69,67,69,76,77,76,72,71,72,74,71]
music=np.zeros(N); CH=4.0
for (a0,b0,ch,dom,lev) in secs:
    k=0; s0=a0
    while s0<b0:
        c=ch[k%4]; a=int(max(0,s0-0.8)*SR); b=min(N,int((min(b0,s0+CH)+0.8)*SR)); tt=np.arange(b-a)/SR-(s0-max(0,s0-0.8)); ln=min(CH,b0-s0)
        env=np.clip((tt+0.8)/1.6,0,1)*np.clip((ln+0.8-tt)/1.6,0,1)
        for n in c+[c[0]-12]:
            f=note(n)
            for det in (-0.6,0.6): music[a:b]+=0.05*env*0.5*np.sin(2*np.pi*(f+det)*tt)
        if dom:
            for j in range(2):
                p0=s0+j*2+0.3
                if p0>=b0: break
                n=mel[(k*2+j)%16]; f=note(n); pa=int(p0*SR); pb=min(N,pa+int(2.5*SR)); u=np.arange(pb-pa)/SR
                music[pa:pb]+=0.035*lev*np.exp(-u*2.2)*np.clip(u/0.005,0,1)*(np.sin(2*np.pi*f*u)+0.3*np.sin(4*np.pi*f*u)+0.1*np.sin(6*np.pi*f*u))
        k+=1; s0+=CH
t=np.arange(N)/SR; music*=np.clip(t/2,0,1)*np.clip((DUR-0.3-t)/4,0,1)
write('music.wav',music)
sfx=np.zeros(N)
def add(start,sig):
    a=int(start*SR); b=min(N,a+len(sig)); sfx[a:b]+=sig[:b-a]
def ring(start,end,vol=0.06):
    lt=0.15
    while lt<end-start:
        on=min(0.7,end-start-lt); tt=np.arange(int(on*SR))/SR; trem=(np.sin(2*np.pi*16*tt)>0).astype(float)
        add(start+lt,vol*(np.sin(2*np.pi*1046*tt)+0.6*np.sin(2*np.pi*1318*tt))*trem*np.clip(tt/0.01,0,1)*np.clip((on-tt)/0.02,0,1)); lt+=1.1
def buzz(start,end):
    tt=np.arange(int((end-start)*SR))/SR; add(start,0.022*np.sign(np.sin(2*np.pi*160*tt))*((tt%1.0)<0.55)*np.clip(tt/0.02,0,1))
def click(start):
    tt=np.arange(int(0.08*SR))/SR; add(start,0.25*np.exp(-tt*80)*np.sin(2*np.pi*900*tt))
def ding(start):
    tt=np.arange(int(0.9*SR))/SR; add(start,0.09*np.exp(-tt*5)*(np.sin(2*np.pi*1568*tt)+0.5*np.sin(2*np.pi*2093*tt)))
def busy(start,end):   # fast busy tone
    tt=np.arange(int((end-start)*SR))/SR; add(start,0.03*np.sin(2*np.pi*480*tt)*((tt%0.5)<0.25))
def ringback(start,end):
    tt=np.arange(int((end-start)*SR))/SR; add(start,0.025*(np.sin(2*np.pi*425*tt))*((tt%3)<1.0))
# demo part (same as demo)
buzz(1.0,3.0); buzz(4.2,6.2); ring(6.92,9.02); click(9.02); ding(9.62); ring(61.4,64.1); click(64.1)
Tf=lambda i,f:S(i)+f*L[i]['dur']
ding(S(0)+0.5); ding(Tf(0,0.42)+0.3)
ring(Tf(8,0),Tf(8,0.32))
ringback(S(26)+0.5,S(26)+3.5); busy(S(26)+3.5,Tf(26,0.72))
ringback(S(28)+1,S(28)+4)
ding(S(31)+0.4); ding(Tf(31,0.55)+0.6)
ring(Tf(47,0.55),Tf(47,0.55)+0.45*(E(47)-Tf(47,0.55)),0.035)
write('sfx.wav',sfx); print('ok',DUR)
