import sys, glob
from PIL import Image, ImageDraw
out=sys.argv[1]; ids=sys.argv[2].split(','); d=sys.argv[3]; sc=float(sys.argv[4]) if len(sys.argv)>4 else 0.6
rows=[]
for i in ids:
    fs=sorted(glob.glob(f'{d}/{i}-s*.png'))
    rows.append([Image.open(f) for f in fs])
w=int(390*sc); h=int(430*sc)
S=Image.new('RGB',(w*5,(h+14)*len(rows)),'white'); D=ImageDraw.Draw(S)
for r,(i,ims) in enumerate(zip(ids,rows)):
    D.text((4,r*(h+14)),i,fill='black')
    for c,im in enumerate(ims): S.paste(im.resize((w,h)),(c*w,r*(h+14)+14))
S.save(out)
