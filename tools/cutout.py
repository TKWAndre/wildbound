# Scontorna le immagini delle creature (sfondo bianco -> trasparente) e le ritaglia
import sys, os, glob
from PIL import Image
from collections import deque
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from defringe import defringe  # bordi puliti, senza alone bianco
SRC = sys.argv[1]; OUT = sys.argv[2]
M = dict(scintillo='w6a0xa', fulgore='f5rooj', tempestra='mnqh4v', muschio='8s45kj', silvano='pn2ukq', tizzo='n00zxe', fornacio='rkww72',
  gocciola='mllapm', marea='b7n61f', svolazzo='o3zo98', ventaglio='esahki', ciottolo='i826lz', monolito='vo0xkg', ombrino='wn73yf',
  penombra='f1mfs9', zampetto='nl5wbp', zampone='ll2gwm', lumaris='qbgss3')
for key, suf in M.items():
    f = glob.glob(os.path.join(SRC, f'*{suf}.png'))[0]
    im = Image.open(f).convert('RGBA'); w, h = im.size; px = im.load()
    if px[0, 0][3] > 0:  # sfondo bianco: riempimento dai bordi
        seen = bytearray(w * h); q = deque()
        for x in range(w): q.extend([(x, 0), (x, h - 1)])
        for y in range(h): q.extend([(0, y), (w - 1, y)])
        while q:
            x, y = q.popleft()
            if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]: continue
            seen[y * w + x] = 1; r, g, b, a = px[x, y]
            if min(r, g, b) < 222 or max(r, g, b) - min(r, g, b) > 26: continue
            px[x, y] = (r, g, b, 0); q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
        # bordo morbido: pixel chiari accanto al trasparente diventano semitrasparenti
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                r, g, b, a = px[x, y]
                if a and min(r, g, b) > 200 and any(px[x + dx, y + dy][3] == 0 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    px[x, y] = (r, g, b, 110)
    bb = im.getbbox(); im = im.crop(bb)
    im.save(os.path.join(OUT, key + '.png'), optimize=True)
    defringe(os.path.join(OUT, key + '.png'))
    print(key, im.size)
