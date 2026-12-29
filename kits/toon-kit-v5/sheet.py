import sys,glob,os
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2];cols=int(sys.argv[3]) if len(sys.argv)>3 else 6
fs=sorted(glob.glob(d+'/f*.jpg'));tw,th=270,480
rows=(len(fs)+cols-1)//cols;S=Image.new('RGB',(cols*tw,rows*th),'white')
for i,f in enumerate(fs):
    im=Image.open(f).resize((tw,th));dr=ImageDraw.Draw(im);dr.rectangle([0,0,60,18],fill='black');dr.text((3,3),os.path.basename(f)[1:5],fill='white');S.paste(im,((i%cols)*tw,(i//cols)*th))
S.save(out,quality=85)
