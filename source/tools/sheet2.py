import sys
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f) for f in fs]
S=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)),'white');x=0
for i in ims:S.paste(i,(x,0));x+=i.width
S.save(out)
