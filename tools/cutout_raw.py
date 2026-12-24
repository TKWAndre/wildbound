# Scontorna le illustrazioni grezze (creature e pose): assets/raw/<file>.png -> assets/mons/<file>.png
import sys, os, glob
from PIL import Image
from collections import deque
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from defringe import defringe  # bordi puliti, senza alone bianco
FLYING = {'glowbug', 'glimmerwing', 'flurrfly', 'lunaria', 'zephyrfly', 'sailsquirr', 'solaphyre', 'nightmoth', 'umbramoth', 'eclipsera'}
# buchi bianchi chiusi dal disegno (fra collo e ala, fra le zampe): un punto dentro ciascuno, sull'immagine ritagliata
HOLES = {'aerodrax': [(98, 98)], 'kitefly': [(44, 148)], 'thornet': [(77, 153), (117, 177)], 'galvacaw': [(87, 207)],
         'fornacio': [(83, 182)], 'monolito': [(43, 100), (93, 86)], 'smudgeon': [(35, 192)], 'ventaglio': [(70, 138), (133, 150)], 'voltacula': [(36, 156), (101, 177)], 'voltbeet': [(45, 188)],
         'ammonix': [(44, 186)], 'ashfang': [(29, 205)], 'blightnewt': [(70, 184)], 'chilibun': [(121, 19)], 'hoolark': [(87, 204)], 'kilnbug': [(53, 139)], 'mallardo': [(84, 199)], 'monolito_attack': [(100, 90)], 'pyrangutan': [(180, 185)], 'sparrot': [(77, 185)], 'spiraltide': [(51, 192), (97, 197)], 'swiftail': [(100, 93)], 'tempestra': [(139, 149)], 'venomire': [(202, 168)], 'zampone': [(64, 90)], 'zampone_attack': [(97, 76)], 'halopup': [(55, 12)],
         'belladrake': [(101, 126)], 'cyclornis': [(116, 182)], 'dawnling': [(67, 196)], 'gobblet': [(103, 206)], 'ravenoir': [(99, 224)], 'radicorn': [(114, 183)], 'blizzaria': [(88, 182, 176)]} # terzo numero: non salire oltre questa riga
# disegni bianchi su bianco con il contorno spezzato: lo sfondo passa solo dove è largo più di 2N pixel
TIGHT = {'blizzaria': 3}
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if len(ARGS) > 0 else 'assets/raw'
OUT = ARGS[1] if len(ARGS) > 1 else 'assets/mons'
for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
    name = os.path.basename(f)
    dst = os.path.join(OUT, name)
    # già scontornata: si rifà solo con --force (un clone di git azzera le date dei file)
    if os.path.exists(dst) and '--force' not in sys.argv: continue
    im = Image.open(f).convert('RGBA'); w, h = im.size; px = im.load()
    if px[0, 0][3] > 0:
        seen = bytearray(w * h); q = deque()
        for x in range(w): q.extend([(x, 0), (x, h - 1)])
        for y in range(h): q.extend([(0, y), (w - 1, y)])
        N = TIGHT.get(name[:-4], 0); wall = None
        if N:
            from PIL import ImageFilter, Image as I
            line = I.new('L', (w, h)); lp = line.load()
            for y in range(h):
                for x in range(w): c = px[x, y][:3]; lp[x, y] = 255 if min(c) < 222 or max(c) - min(c) > 26 else 0
            wall = line.filter(ImageFilter.MaxFilter(2 * N + 1)).load()
        while q:
            x, y = q.popleft()
            if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]: continue
            seen[y * w + x] = 1; r, g, b, a = px[x, y]
            if min(r, g, b) < 222 or max(r, g, b) - min(r, g, b) > 26: continue
            if wall and wall[x, y]: seen[y * w + x] = 2; continue
            px[x, y] = (r, g, b, 0); q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
        for _ in range(N + 1 if N else 0): # torna fino al contorno
            grow = [(x, y) for y in range(1, h - 1) for x in range(1, w - 1) if px[x, y][3] and min(px[x, y][:3]) >= 222 and max(px[x, y][:3]) - min(px[x, y][:3]) <= 26 and any(px[x + a, y + b][3] == 0 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
            for x, y in grow: px[x, y] = (*px[x, y][:3], 0)
        # ombra a terra (FLUX la disegna spesso): grigio chiaro poco saturo nella parte bassa, attaccato allo sfondo
        # (non per chi vola: ali e corpi chiari verrebbero bucati; --noshadow per forzarlo)
        LOW = int(h * (0.85 if N else 0.55))
        q = deque() if ('--noshadow' in sys.argv or name[:-4] in FLYING) else deque((x, y) for y in range(LOW, h) for x in range(w) if px[x, y][3] == 0)
        while q:
            x, y = q.popleft()
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if nx < 0 or ny < LOW or nx >= w or ny >= h: continue
                r, g, b, a = px[nx, ny]
                if a and min(r, g, b) > 165 and max(r, g, b) - min(r, g, b) < 34:
                    px[nx, ny] = (r, g, b, 0); q.append((nx, ny))
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                r, g, b, a = px[x, y]
                if a and min(r, g, b) > 200 and any(px[x + dx, y + dy][3] == 0 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    px[x, y] = (r, g, b, 110)
    im = im.crop(im.getbbox())
    px = im.load(); hs = HOLES.get(name[:-4], []); top = max([p[2] for p in hs if len(p) > 2], default=0); q = deque(p[:2] for p in hs)
    while q:
        x, y = q.popleft()
        if 0 <= x < im.width and top <= y < im.height and px[x, y][3] and (min(px[x, y][:3]) >= 225 or y > im.height * 0.8 and min(px[x, y][:3]) > 165 and max(px[x, y][:3]) - min(px[x, y][:3]) < 34): # in basso c'è anche il grigio dell'ombra
            px[x, y] = (*px[x, y][:3], 0); q.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    im.save(dst, optimize=True)
    defringe(dst)
    print(name, im.size)
