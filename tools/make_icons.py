"""Genera le icone PNG dell'app (sfera con anello orbitale) senza dipendenze esterne.
Uso:  python3 tools/make_icons.py
"""
import math, struct, zlib, os

def png(path, w, h, pixels):
    raw = b''.join(b'\x00' + bytes(pixels[y * w * 4:(y + 1) * w * 4]) for y in range(h))
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) \
        + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(data)

def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def icon(size):
    px = [0] * (size * size * 4)
    c = size / 2
    R = size * 0.30
    ang = math.radians(-18)
    ca, sa = math.cos(ang), math.sin(ang)
    for y in range(size):
        for x in range(size):
            # sfondo: gradiente viola
            t = y / size
            col = mix((43, 33, 96), (16, 12, 40), t)
            dx, dy = x + .5 - c, y + .5 - c * 1.02
            # anello (coordinate ruotate)
            rx, ry = dx * ca - dy * sa, dx * sa + dy * ca
            ring = abs(math.hypot(rx / (size * 0.44), ry / (size * 0.12)) - 1) < 0.075
            d = math.hypot(dx, dy)
            if ring and ry < 0:
                col = (255, 209, 102)
            if d < R + size * 0.018:
                col = (26, 20, 38)
            if d < R:
                k = max(0.0, min(1.0, (dx + dy) / (2 * R) * 0.6 + 0.5))
                col = mix((140, 240, 248), (24, 140, 170), k)
                if math.hypot(dx + R * 0.38, dy + R * 0.38) < R * 0.22:
                    col = (235, 255, 255)
            if ring and ry >= 0:
                col = (255, 209, 102)
            # scintilla
            sx, sy = x - size * 0.78, y - size * 0.22
            if abs(sx) * abs(sy) < (size * 0.006) ** 2 * 6 and max(abs(sx), abs(sy)) < size * 0.07:
                col = (255, 246, 176)
            i = (y * size + x) * 4
            px[i:i + 4] = [int(col[0]), int(col[1]), int(col[2]), 255]
    return px

out = os.path.join(os.path.dirname(__file__), '..', 'icons')
os.makedirs(out, exist_ok=True)
for s in (180, 192, 512):
    png(os.path.join(out, f'icon-{s}.png'), s, s, icon(s))
print('icone generate in', os.path.abspath(out))
