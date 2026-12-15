import json,subprocess
tl=json.load(open('timeline.json'))
ins=[];f=[]
for k,s in enumerate(tl['segs']):
    ins+=['-i',f"vo_ali/{s['i']:02d}.mp3"]; ms=int(s['start']*1000); f.append(f"[{k+1}:a]adelay={ms}|{ms},aformat=channel_layouts=stereo[a{k}]")
n=len(tl['segs'])
fc=";".join(f)+";"+"".join(f"[a{k}]" for k in range(n))+f"amix=inputs={n}:normalize=0,apad,atrim=0:60,loudnorm=I=-16:TP=-1.5[aout]"
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','video_ali.mp4',*ins,'-filter_complex',fc,'-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','babar_khata_demo_ali.mp4'],check=True)
