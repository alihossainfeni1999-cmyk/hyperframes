import numpy as np,subprocess,glob,os,sys
import noisereduce as nr
sr=44100
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
files=sorted(glob.glob('vo_ali_raw/*.mp3'));X=[load(f) for f in files]
# collect quietest 50ms frames (pauses) from all takes as noise profile
fr=2205;noise=[]
for x in X:
    n=len(x)//fr;F=x[:n*fr].reshape(n,fr);r=20*np.log10(np.sqrt((F**2).mean(1))+1e-9)
    noise+= [F[i] for i in np.where(r<-33)[0]]
noise=np.concatenate(noise);print('noise sec',len(noise)/sr)
os.makedirs('vo_ali_dn',exist_ok=True)
for f,x in zip(files,X):
    y=nr.reduce_noise(y=x,sr=sr,y_noise=noise,stationary=True,prop_decrease=float(sys.argv[1]),n_std_thresh_stationary=1.5)
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','192k','vo_ali_dn/'+os.path.basename(f)],input=y.astype(np.float32).tobytes())
    n=len(y)//fr;r=20*np.log10(np.sqrt((y[:n*fr].reshape(n,fr)**2).mean(1))+1e-9)
    print(os.path.basename(f),'floor %.1f median %.1f'%(np.percentile(r,5),np.median(r)))
