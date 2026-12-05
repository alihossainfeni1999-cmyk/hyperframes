# Synthesised soundtrack: soft sad pad + piano plucks + phone SFX. Writes music.wav and sfx.wav (44.1k stereo).
import numpy as np, wave
SR=44100; DUR=74.0; N=int(SR*DUR); t=np.arange(N)/SR
def note(n): return 440*2**((n-69)/12)
def write(name,x):
    x=np.clip(x,-1,1); st=np.stack([x,x],1)
    with wave.open(name,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
rng=np.random.default_rng(7)
# chords (midi): Am, F, C, Em  — 4 s each
chords=[[57,60,64],[53,57,60],[48,55,64],[52,55,59]]
pad=np.zeros(N); CH=4.0
for i in range(int(DUR/CH)+1):
    s0=i*CH; c=chords[i%4]
    a=int(max(0,s0-0.8)*SR); b=min(N,int((s0+CH+0.8)*SR))
    if a>=N: break
    tt=t[a:b]-s0; env=np.clip((tt+0.8)/1.6,0,1)*np.clip((CH+0.8-tt)/1.6,0,1)
    for n in c+[c[0]-12]:
        f=note(n)
        for det in (-0.6,0.6):
            pad[a:b]+=env*0.5*np.sin(2*np.pi*(f+det)*tt)*(1+0.15*np.sin(2*np.pi*0.2*tt))
pad*=0.05
# piano-ish plucks, a simple melody from chord tones
pl=np.zeros(N)
mel=[76,74,72,71, 72,69,67,69, 76,77,76,72, 71,72,74,71]
for k in range(int(DUR/2)):
    s0=k*2.0+0.3; n=mel[k%len(mel)]; f=note(n)
    a=int(s0*SR); L=int(2.5*SR); b=min(N,a+L)
    if a>=N: break
    tt=np.arange(b-a)/SR; env=np.exp(-tt*2.2)*np.clip(tt/0.005,0,1)
    pl[a:b]+=env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt)+0.1*np.sin(6*np.pi*f*tt))
pl*=0.035
music=pad+pl
fade=np.clip((t-0)/2.0,0,1)*np.clip((DUR-0.3-t)/2.5,0,1)
music*=fade
write('music.wav',music)
# SFX
sfx=np.zeros(N)
def add(start,sig):
    a=int(start*SR); b=min(N,a+len(sig)); sfx[a:b]+=sig[:b-a]
def ring(start,end):  # rings while (lt%1.1)<0.7, from lt 0.15
    lt=0.15
    while lt<end-start:
        on=min(0.7,end-start-lt)
        tt=np.arange(int(on*SR))/SR
        trem=(np.sin(2*np.pi*16*tt)>0).astype(float)
        sig=(np.sin(2*np.pi*1046*tt)+0.6*np.sin(2*np.pi*1318*tt))*trem*np.clip(tt/0.01,0,1)*np.clip((on-tt)/0.02,0,1)
        add(start+lt,0.06*sig); lt+=1.1
def buzz(start,end):
    tt=np.arange(int((end-start)*SR))/SR
    sig=np.sign(np.sin(2*np.pi*160*tt))*((tt%1.0)<0.55)*np.clip(tt/0.02,0,1)
    add(start,0.022*sig)
def click(start):
    tt=np.arange(int(0.08*SR))/SR; add(start,0.25*np.exp(-tt*80)*np.sin(2*np.pi*900*tt))
def ding(start):
    tt=np.arange(int(0.9*SR))/SR; add(start,0.09*np.exp(-tt*5)*(np.sin(2*np.pi*1568*tt)+0.5*np.sin(2*np.pi*2093*tt)))
buzz(1.0,3.0); buzz(4.2,6.2)
ring(6.92,6.92+2.1); click(6.92+2.1); ding(6.92+2.7)
ring(61.4,61.4+2.7); click(61.4+2.7)
write('sfx.wav',sfx)
print('ok')
