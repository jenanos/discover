import sys,os
from PIL import Image
from rembg import new_session,remove
s=new_session('isnet-general-use')
for a in sys.argv[1:]:
    src,dst=a.split('=');im=Image.open(src).convert('RGB');im.thumbnail((1920,1920));remove(im,session=s,post_process_mask=False).save(dst);print(dst,im.size,flush=True)
