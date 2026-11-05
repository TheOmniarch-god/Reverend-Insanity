import re,json,unicodedata,subprocess,os,io
from PIL import Image
ROOT='/home/user/Reverend-Insanity'
ART='/home/user/uploads/art_picks.md'
def norm(x): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKC',x).lower())
md=open(ART,encoding='utf-8').read()
links=re.findall(r'\[([^\]]+)\]\(https://drive\.google\.com/file/d/([A-Za-z0-9_-]+)/view\)',md)
idx={}
for t,i in links: idx.setdefault(norm(t),i)
def drive_id(name):
    k=norm(name)
    if k in idx: return idx[k]
    c=[v for kk,v in idx.items() if k and kk.startswith(k)]
    return c[0] if c else None
def fetch(i):
    p=f'/home/user/art-src/{i}.bin'
    if not os.path.exists(p) or os.path.getsize(p)<1000:
        subprocess.run(['curl','-sL','-A','Mozilla/5.0','--max-time','120','-o',p,f'https://drive.google.com/uc?export=download&id={i}'])
    return p
def make(name,out,width,quality=86):
    i=drive_id(name)
    if not i: raise SystemExit('NO ID: '+name)
    im=Image.open(fetch(i)).convert('RGB')
    h=round(im.height*width/im.width)
    im.resize((width,h),Image.LANCZOS).save(f'{ROOT}/assets/inline/{out}','WEBP',quality=quality)
    return f'/assets/inline/{out}'

# article slug -> (file name in drive, pseudonym credit)
ARTICLES={
 'fang-yuan':('Fang Yuan.jpg','pakawad'),
 'fang-zheng':('Fang Zheng.png','mc人祖'),
 'gu-yue-qing-shu':('Gu Yue Qing Shu.jpg','mc人祖'),
 'bai-ning-bing':('Bai Ning Bing Male.jpg','灌木鸩'),
 'ren-zu':('Ren Zu.png','mc人祖'),
 'the-legends-of-ren-zu':('The Legends of Ren Zu.png','Kodoku Studio'),
 'spring-autumn-cicada':('Spring Autumn Cicada.png','mc人祖'),
 'five-regions':('Bo Qing Sword Strike The Five Regions.jpeg','瑞光Pro'),
 'gu-zhen-ren':('Gu Zhen Ren.jpg','mc人祖'),
 'authors-preface':('Wu Yi Hai Poeme.jpg','瑞光Pro'),
 'volume-1':('Fang Yuan vol 1.jpg','灌木鸩'),
 'chapters':('Fang Yuan Chapter 1.png','TOUZI'),
 'community':('HxH x RI x Naruto.jpeg','第三只紧闭的眼'),
 'shen-cui':('Shen Cui.png','mc人祖'),
 'gu-yue-clan-leader':('Fang Zheng and Gu Yue Bo.png','新邻星'),
 'flower-wine-monk':('Flower Wine Monk.png','mc人祖'),
 'moonlight-gu':('Moonlight Gu.png','mc人祖'),
 'liquor-worm':('Liquor Worm Gu.png','mc人祖'),
 'one-qi-golden-light-worm':('Treasure Light Gu.jpg','mc人祖'),
 'hope-gu':('Hope Gu.png','mc人祖'),
 'gu':('Fate Gu.png','mc人祖'),
 'gu-master':('Fang Yuan - \'\'There are no useless Gu worms, only useless Gu Masters.\'\'.webp','琼楼魔尊'),
 'nine-ranks':('Tai Bai Yun Sheng to Rank 6.jpeg','瑞光Pro'),
 'aperture':('Second Aperture Gu 2.png','mc人祖'),
 'aptitude-grades':('"My aptitude has really improved!" (p1).webp','卯月的理想世界'),
 'aperture-opening-ceremony':('Hope Gu - humanoid.webp','欧卡Q'),
 'primeval-essence':('Heavenly Essence Treasure Lotus Gu.png','mc人祖'),
 'righteous-path':('Feng Jiu Ge.jpg','mc人祖'),
 'demonic-path':('Fang Yuan Zombie.png','mc人祖'),
 'gu-yue-clan':('Fang Yuan in Gu Yue Village (p1).webp','琼楼魔尊'),
 'bai-clan':('Bai Ning Bing.png','mc人祖'),
 'xiong-clan':('Qing Mao Mountain.jfif','春天'),
 'hidden-inheritances':('Three Kings Inheritance.jpg','mc人祖'),
 'qing-mao-mountain':('Qing Mao Mountain.jfif','春天'),
 'gu-yue-village':('Fang Yuan in Gu Yue Village (p1).webp','琼楼魔尊'),
 'xiong-village':('Fang Yuan in Gu Yue Village (p2).webp','琼楼魔尊'),
 'ancestral-path':('Gu Yue First Ancestor (p1).jpeg','饕餮童子'),
 'timeline':('Fang Yuan River of Time.jpeg','瑞光Pro'),
 'glossary':('Bookworm Gu.png','mc人祖'),
 'quotes':('Heaven would never seal all of one’s paths! (p1).jpg','OSOT'),
 'contents':('Reverend Insanity.webp','diouer'),
 'characters':('Fang Yuan And His Clones (p1).jpg','TOUZI'),
 'locations':('Heaven Overseeing Tower.jpg','mc人祖'),
 'cultivation':('Fang Yuan on the raod of cultivation.jpg','夜观梧'),
 'clans':('Fang Yuan getting the title \'\'Little Beast King\'\' in Shang Clan Battle Arena.webp','琼楼魔尊'),
}
TILES={  # nav tile slug -> (file, pseudonym)
 'chapters':('Fang Yuan Chapter 1.png','TOUZI'),
 'authors-preface':('Wu Yi Hai Poeme.jpg','瑞光Pro'),
 'characters':('Reverend Insanity (invincible meme).jfif','方大头儿'),
 'gu':('Moonlight Gu.png','mc人祖'),
 'clans':('Entering the Shang Clan Arena.jpeg','Rachapuu'),
 'locations':('Sacred Feather City.jpg','mc人祖'),
 'cultivation':('Refinement Cauldron.jpg','mc人祖'),
 'glossary':('Bookworm Gu 2.jpg','mc人祖'),
 'the-legends-of-ren-zu':('The Legends Of Ren Zu - Ren Zu.jpeg','Rachapuu'),
 'volume-1':('Fang Yuan vol 1 (p2).jpg','灌木鸩'),
 'timeline':('Immortal Killer Move - Time Cutting Edge.jpg','mc人祖'),
 'community':('Fang Yuan Chibi Douyin Meme (p1).jpeg','Ullasseu'),
}
CARDS={
 'article':('Red Lotus and SAC.jpg','OSOT','card-spring-autumn-cicada.webp'),
 'saga':('Ren Zu, Mutation Gu, Adaptation Gu and Attitude Gu.jpg','mc人祖','card-saga-of-gu.webp'),
 'bench':('Fang Yuan scenery.png','bubbly_quail_93071','card-bench.webp'),
}
def run():
    done={}
    for slug,(f,who) in ARTICLES.items():
        done[('a',slug)]=make(f,f'art-{slug}.webp',720)
    for slug,(f,who) in TILES.items():
        done[('t',slug)]=make(f,f'tile-{slug}.webp',800)
    for k,(f,who,out) in CARDS.items():
        done[('c',k)]=make(f,out,960)
    return done
if __name__=='__main__':
    done=run(); print('images made',len(done))
