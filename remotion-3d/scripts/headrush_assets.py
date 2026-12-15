"""Build captions.json (Remotion Caption[]) and an SFX/music bed for the HeadRush Short."""
import json, wave, numpy as np, os
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "headrush")

# Word timings of voice_take1.mp3 (from ElevenLabs).
W = [("Stand",0,0.288),("up",0.32,0.48),("too",0.56,0.747),("fast",0.8,1.32),("and",1.44,1.653),("the",1.68,1.813),("world",1.84,2.16),("goes",2.24,2.48),("dark",2.64,2.88),("for",2.96,3.04),("a",3.08,3.12),("second.",3.2,3.84),
("When",4.08,4.16),("you",4.24,4.32),("stand,",4.4,5.12),("gravity",5.36,5.6),("pulls",5.68,5.92),("blood",6,6.32),("down",6.4,6.64),("toward",6.72,6.96),("your",7.04,7.12),("legs.",7.2,7.68),
("For",8.08,8.16),("a",8.24,8.28),("moment,",8.32,9.04),("less",9.12,9.36),("blood",9.44,9.76),("reaches",9.8,10.08),("your",10.16,10.24),("head.",10.32,10.84),
("Your",11.04,11.2),("brain",11.28,11.52),("and",11.6,11.68),("eyes",11.76,12.16),("need",12.24,12.4),("steady",12.48,12.8),("blood",12.88,13.12),("flow.",13.2,13.84),
("So",13.92,14.16),("your",14.4,14.56),("vision",14.64,14.88),("dims",15.04,15.52),("or",15.68,15.84),("fills",16,16.24),("with",16.32,16.4),("sparkles,",16.6,17.28),("and",17.4,17.52),("you",17.6,17.68),("may",17.76,17.84),("feel",17.92,18.08),("dizzy.",18.16,18.8),
("Sensors",19.04,19.44),("in",19.48,19.52),("your",19.6,19.68),("neck",19.76,20.08),("notice",20.16,20.48),("the",20.52,20.56),("drop,",20.64,21.2),("and",21.28,21.36),("your",21.4,21.44),("heart",21.52,21.76),("speeds",21.84,22.2),("up",22.24,22.4),("to",22.48,22.56),("fix",22.68,22.8),("it.",22.88,23.04),
("Usually",23.44,23.92),("it's",24,24.2),("over",24.24,24.4),("in",24.48,24.56),("seconds.",24.64,25.32),("If",25.52,25.6),("you",25.68,25.84),("faint",25.88,26.24),("or",26.48,26.64),("it",26.72,26.8),("happens",26.84,27.2),("often,",27.44,27.92),("see",28,28.08),("a",28.12,28.16),("doctor.",28.24,28.96)]
caps = []
for i,(t,s,e) in enumerate(W):
    nxt = W[i+1][1] if i+1 < len(W) else e+0.3
    caps.append({"text": (" " if i else "") + t, "startMs": int(s*1000), "endMs": int(max(e, nxt)*1000), "timestampMs": int(s*1000), "confidence": 1})
json.dump(caps, open(os.path.join(OUT, "captions.json"), "w"))

SR = 44100; DUR = 30.6
n = int(SR*DUR); t = np.arange(n)/SR; out = np.zeros(n)
rng = np.random.default_rng(7)
def env(start, length, attack=0.01, release=None):
    e = np.zeros(n); i0 = int(start*SR); L = int(length*SR)
    seg = np.ones(L); a = max(1,int(attack*SR)); seg[:a] = np.linspace(0,1,a)
    r = int((release or length*0.7)*SR); seg[-r:] *= np.linspace(1,0,r)
    e[i0:i0+L] = seg[:max(0,min(L,n-i0))]; return e
# ambient drone (whole video), mysterious
drone = (np.sin(2*np.pi*55*t) + 0.6*np.sin(2*np.pi*82.4*t) + 0.3*np.sin(2*np.pi*110.3*t)) * (0.6+0.4*np.sin(2*np.pi*0.15*t))
fade = np.clip(t/1.5,0,1)*np.clip((DUR-t)/2,0,1)
out += 0.05*drone*fade
# whooshes: filtered noise sweeps
def whoosh(start, length=0.6, amp=0.35):
    global out
    noise = rng.standard_normal(n)
    k = np.ones(40)/40; low = np.convolve(noise, k, mode="same")
    out += amp*low*env(start, length, attack=length*0.6, release=length*0.4)
for s in [0.0, 3.92, 7.9, 10.9, 13.85, 18.9, 23.3]: whoosh(s)
# ear ringing during dizziness
out += 0.02*np.sin(2*np.pi*4200*t)*env(1.0, 2.8, attack=0.8, release=1.5)
out += 0.02*np.sin(2*np.pi*3900*t)*env(14.5, 4.2, attack=1.0, release=2.0)
# heartbeat, speeding up (19-23 s)
def thump(s, amp):
    global out
    L = 0.12; e = env(s, L, attack=0.005, release=0.11)
    out += amp*np.sin(2*np.pi*48*t)*e + amp*0.5*np.sin(2*np.pi*90*t)*e
beat = 19.0; interval = 0.85
while beat < 23.3:
    thump(beat, 0.55); thump(beat+0.2, 0.4)
    beat += interval; interval = max(0.45, interval*0.9)
# calm chime at the resolution
for f,d in [(880,0),(1318.5,0.08),(1760,0.16)]:
    out += 0.06*np.sin(2*np.pi*f*t)*env(23.45+d, 2.5, attack=0.01, release=2.4)
out = np.tanh(out*1.2)*0.8
pcm = (out*32767).astype(np.int16)
with wave.open(os.path.join(OUT, "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", len(caps))
