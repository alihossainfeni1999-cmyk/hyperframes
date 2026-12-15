import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; out=sys.argv[1]
ims=[Image.open(f'qa/st/t{float(t):.1f}.png') for t in fs]
w,h=ims[0].size; cols=min(3,len(ims)); rows=(len(ims)+cols-1)//cols
cs=Image.new('RGB',(cols*w,rows*h),'white'); d=ImageDraw.Draw(cs)
for i,(im,t) in enumerate(zip(ims,fs)):
    x,y=(i%cols)*w,(i//cols)*h; cs.paste(im,(x,y)); d.rectangle([x,y,x+70,y+26],fill='black'); d.text((x+6,y+6),t,fill='white')
cs.save(out)
