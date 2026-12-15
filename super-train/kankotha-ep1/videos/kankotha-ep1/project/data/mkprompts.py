import re,json
src=open('বুবুর_বেতনের_খাম_চূড়ান্ত_স্ক্রিপ্ট.txt').read().split('\n')
tones={1:'[regretful, softly]',2:'[sad, softly]',3:'[warm, tender]',4:'[softly, emotional]',5:'[warm, emotional]',6:'[regretful, quiet]',7:'[guilty, softly]',8:'[emotional, slow]',9:'[crying, broken voice]',10:'[tearful, emotional]',11:'[warm, sincere]'}
bn='০১২৩৪৫৬৭৮৯'
def n(s): return int(''.join(str(bn.index(c)) for c in s))
ch=0; out={}; shots={}
for l in src:
    m=re.match(r'অধ্যায় ([০-৯]+) –',l)
    if m: ch=n(m.group(1)); out[ch]=[]; continue
    m=re.match(r'([০-৯]+\.[০-৯]+) \[',l)
    if m: cur=m.group(1); continue
    m=re.match(r'\s+ভয়েস: (.*)',l)
    if m and ch: out[ch].append((cur,m.group(1).strip()))
tot=0
for c,ls in out.items():
    txt=tones[c]+'\n'+'\n'.join(t for _,t in ls)
    open(f'data/v1_{c:02d}.txt','w').write(txt); tot+=len(txt)
    print(c,len(ls),len(txt))
json.dump({c:ls for c,ls in out.items()},open('data/script.json','w'),ensure_ascii=False,indent=1)
print('total',tot)
