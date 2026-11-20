# Ripulisce i bordi delle illustrazioni scontornate dallo sfondo bianco:
# sulla fascia di bordo (pochi pixel dal trasparente) toglie il bianco "mescolato"
# (color-to-alpha rispetto al bianco), elimina i puntini chiari isolati e
# ammorbidisce appena il contorno. Le parti bianche interne (occhi, riflessi) restano.
# Uso: python3 tools/defringe.py file1.png file2.png ...   (modifica i file sul posto)
import sys
from PIL import Image
from collections import deque

BAND = 3  # pixel di bordo trattati


def defringe(path):
    im = Image.open(path).convert('RGBA'); w, h = im.size; px = im.load()
    # distanza (in pixel, 4-vicini) dal trasparente
    INF = 99; dist = [INF] * (w * h); q = deque()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] < 8: dist[y * w + x] = 0; q.append((x, y))
    for x in range(w):
        for y in (0, h - 1):
            if dist[y * w + x]: dist[y * w + x] = 1; q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if dist[y * w + x]: dist[y * w + x] = 1; q.append((x, y))
    while q:
        x, y = q.popleft(); d = dist[y * w + x]
        if d >= BAND: continue
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and dist[ny * w + nx] > d + 1:
                dist[ny * w + nx] = d + 1; q.append((nx, ny))
    out = im.copy(); po = out.load()
    # per ogni pixel di bordo: colore "pieno" stimato dai vicini interni, poi
    # pixel = a*C + (1-a)*bianco  ->  a = (255 - pixel) / (255 - C)
    for y in range(h):
        for x in range(w):
            d = dist[y * w + x]
            if d == 0 or d > 2: continue
            r, g, b, a = px[x, y]
            acc = [0, 0, 0]; n = 0
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and dist[ny * w + nx] > d and px[nx, ny][3] > 200:
                        q = px[nx, ny]; acc[0] += q[0]; acc[1] += q[1]; acc[2] += q[2]; n += 1
            if not n:
                if min(r, g, b) > 190: po[x, y] = (r, g, b, round(a * 0.25))
                continue
            C = [v / n for v in acc]
            ch = max(range(3), key=lambda i: 255 - C[i])
            den = 255 - C[ch]
            if den < 25: continue  # interno bianco (es. pelo bianco): lasciare
            al = max(0.0, min(1.0, (255 - (r, g, b)[ch]) / den))
            if al >= 0.97: continue
            na = a * al
            if na < 12: po[x, y] = (0, 0, 0, 0); continue
            po[x, y] = (round(C[0]), round(C[1]), round(C[2]), round(na))
    # puntini isolati sul bordo (1-2 pixel opachi circondati da trasparente)
    pc = out.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if pc[x, y][3] == 0: continue
            n = sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and pc[x + dx, y + dy][3] > 40)
            if n <= 1: pc[x, y] = (0, 0, 0, 0)
    out.save(path, optimize=True)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        defringe(p); print('ok', p)
