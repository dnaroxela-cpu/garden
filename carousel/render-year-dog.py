# Підсумки року, слайд про Мрію: три колонки фото повільно пливуть (середня — назустріч), 1080×1350, 60 к/с, у петлю, без тексту.
# python3 carousel/render-year-dog.py <тека з фото 1.jpg…20.jpg> → out/year/mriya.mp4 і mriya.png (фото особисті — у git їх немає)
import sys, os, subprocess, numpy as np
from PIL import Image, ImageOps
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year')
W, H, GAP, CW, STRIP, STEP, BG = 1080, 1350, 12, 352, 3240, 2, (13, 13, 13)   # рівно 2px за кадр — рух без дрижання
COLS = [[3, 6, 13, 12, 8, 2, 14], [4, 17, 15, 1, 10, 7], [16, 18, 9, 20, 5, 19, 11]]
START, DIR = [0, 0, 0], [1, -1, 1]
CROP = {12: (200, 230, 768, 987), 10: (0, 0, 360, 470)}
def strip(ids):
    ims = [Image.open(f'{SRC}/{i}.jpg').convert('RGB') for i in ids]
    ims = [im.crop(CROP[i]) if i in CROP else im for i, im in zip(ids, ims)]
    hs = [CW * im.height / im.width for im in ims]
    wide = sum(h for h in hs if h < 300); k = (STRIP - GAP * len(ims) - wide) / (sum(hs) - wide)
    hs = [round(h if h < 300 else h * k) for h in hs]; hs[0] += STRIP - GAP * len(ims) - sum(hs)
    s, y = Image.new('RGB', (CW, STRIP), BG), 0
    for im, h in zip(ims, hs):
        s.paste(ImageOps.fit(im, (CW, h), Image.LANCZOS), (0, y)); y += h + GAP
    return np.asarray(s)
S = [np.concatenate([a, a[:H]]) for a in map(strip, COLS)]
def frame(f):
    o = np.full((H, W, 3), BG, np.uint8)
    for c in range(3):
        y = (START[c] + DIR[c] * STEP * f) % STRIP; o[:, c * (CW + GAP):c * (CW + GAP) + CW] = S[c][y:y + H]
    return o
Image.fromarray(frame(0)).save(f'{OUT}/mriya.png')
p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-movflags', '+faststart', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', f'{OUT}/mriya.mp4'], stdin=subprocess.PIPE)
for f in range(STRIP // STEP): p.stdin.write(frame(f).tobytes())
p.stdin.close(); sys.exit(p.wait())
