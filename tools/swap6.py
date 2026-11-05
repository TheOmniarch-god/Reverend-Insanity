import re,sys
sys.path.insert(0,'/home/user')
import apply_art as A
SW={'fang-zheng':('Fang Zheng.png','mc人祖'),'gu-yue-qing-shu':('Gu Yue Qing Shu.jpg','mc人祖'),'ren-zu':('Ren Zu.png','mc人祖'),'spring-autumn-cicada':('Spring Autumn Cicada.png','mc人祖'),'five-regions':('Bo Qing Sword Strike The Five Regions.jpeg','瑞光Pro'),'the-legends-of-ren-zu':('The Legends of Ren Zu.png','Kodoku Studio')}
p='index.html'; s=open(p,encoding='utf-8').read()
for slug,(f,who) in SW.items():
    path=A.make(f,f'art-{slug}.webp',720)
    pat=re.compile(r'("%s":\{t:"[^"]*",k:"[^"]*",)img:"[^"]*",art:"[^"]*"'%re.escape(slug))
    s,n=pat.subn(lambda m: m.group(1)+f'img:"{path}",art:"{who}"',s)
    assert n==1,(slug,n)
open(p,'w',encoding='utf-8').write(s)
print('swapped')
