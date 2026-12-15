import json,sys,subprocess,re
d=json.load(open(sys.argv[1]))
print('all',d['all_completed'],'fail',d['has_failures'])
tones={'[sad, softly]':2,'[warm, tender]':3,'[softly, emotional]':4,'[warm, emotional]':5,'[regretful, quiet]':6,'[guilty, softly]':7,'[emotional, slow]':8,'[crying, broken voice]':9,'[tearful, emotional]':10,'[warm, sincere]':11}
for m in d.get('media',[]):
    tag=m['prompt'].split('\n')[0]; c=tones[tag]
    subprocess.run(['curl','-s','-o',f'audio/v1/s{c:02d}.mp3',m['url']],check=True)
    w=[x for x in m['words'] if x['type']=='word' and not x['text'].startswith('[') and not x['text'].endswith(']')]
    json.dump(w,open(f'audio/v1/words_s{c:02d}.json','w'),ensure_ascii=False)
    print(c,m['duration_secs'],len(w))
