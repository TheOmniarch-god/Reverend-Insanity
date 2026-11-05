import re,sys
sys.path.insert(0,'/home/user')
import apply_art as A
ROOT=A.ROOT
out={}
for slug,(f,who) in A.TILES.items():
    out[slug]=(A.make(f,f'tile-{slug}.webp',800),who)
for k,(f,who,name) in A.CARDS.items():
    out['card-'+k]=(A.make(f,name,960),who)
ART2={'gu-zhen-ren':('Gu Zhen Ren.jpg','mc人祖'),'bai-ning-bing':('Bai Ning Bing Male.jpg','灌木鸩')}
for slug,(f,who) in ART2.items():
    out['art-'+slug]=(A.make(f,f'art-{slug}.webp',720),who)
import json; print(json.dumps(out,ensure_ascii=False,indent=1))
