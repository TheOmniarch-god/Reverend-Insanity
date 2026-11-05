import re
p='index.html'; s=open(p,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    assert n==count, (n,old[:80])
    s=s.replace(old,new)
# nav tiles
TILE={'chapters':'tile-chapters','authors-preface':'tile-authors-preface','characters':'tile-characters','gu':'tile-gu','clans':'tile-clans','locations':'tile-locations','cultivation':'tile-cultivation','glossary':'tile-glossary','the-legends-of-ren-zu':'tile-the-legends-of-ren-zu','volume-1':'tile-volume-1','timeline':'tile-timeline','community':'tile-community'}
lines=s.split('\n'); changed=0
for i,l in enumerate(lines):
    if 'template-navpill' in l:
        m=re.search(r'href="#/wiki/([a-z0-9-]+)"',l)
        if m and m.group(1) in TILE:
            l2=re.sub(r"--img:url\('/assets/inline/[^']+'\)", f"--img:url('/assets/inline/{TILE[m.group(1)]}.webp')", l)
            if l2!=l: changed+=1; lines[i]=l2
assert changed==12, changed
s='\n'.join(lines)
# cards
rep('<img src="/assets/inline/6fcf59bf87.webp" alt="A Gu Master with a cicada alighting on his open hand">','<img src="/assets/inline/card-spring-autumn-cicada.webp" alt="Spring Autumn Cicada">')
rep('<div class="credit">Art: noazari571 · community archive</div>','<div class="credit">Art: OSOT</div>')
rep('<img src="/assets/inline/3d9add4931.webp" alt="Saga of Gu banner">','<img src="/assets/inline/card-saga-of-gu.webp" alt="Saga of Gu banner">')
rep('<div class="credit">Banner · Saga of Gu</div>','<div class="credit">Art: mc人祖</div>')
rep('<img src="/assets/inline/851a644088.webp" alt="Readers gathered at the bench">','<img src="/assets/inline/card-bench.webp" alt="Readers gathered at the bench">')
rep('<div class="credit"><a href="https://discord.gg/UgwTKn4sQf"','<div class="credit">Art: bubbly_quail_93071 · <a href="https://discord.gg/UgwTKn4sQf"')
# articles
rep('img:"/assets/bnb_a.jpg",art:"artist unknown"','img:"/assets/inline/art-bai-ning-bing.webp",art:"灌木鸩"')
m=re.search(r'"gu-zhen-ren":\{t:"Gu Zhen Ren",k:"([^"]*)",',s)
assert m, 'gu-zhen-ren not found'
s=s[:m.end()]+'img:"/assets/inline/art-gu-zhen-ren.webp",art:"mc人祖",'+s[m.end():]
open(p,'w',encoding='utf-8').write(s)
j='js/app.js'; t=open(j,encoding='utf-8').read()
old="'Art: '+esc(a.art||'community artist')+' · community archive — '+esc(a.t)+'.'"
assert t.count(old)==1
t=t.replace(old,"'Art: '+esc(a.art||'community artist')+' — '+esc(a.t)+'.'")
open(j,'w',encoding='utf-8').write(t)
print('ok')
