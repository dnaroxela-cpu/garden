# Слайд про Мрію, кадр за кадром: кожне фото на весь екран 1080×1350, прямі склейки, без ефектів і тексту.
# python3 carousel/render-year-dog-cuts.py <тека з 1.jpg…20.jpg> [секунд на кадр] → out/year/mriya-cuts.mp4 (у git не потрапляє)
import sys, os, subprocess
from PIL import Image
SRC, SEC = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else .8
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year', 'mriya-cuts.mp4')
# (номер, x, y, ширина) — вікно 4:5 у вихідному фото
CUTS = [(3,0,64,768),(4,0,168,323),(5,0,50,768),(17,0,40,768),(6,0,130,360),(1,0,40,768),(10,0,0,360),(16,0,0,1169),(8,0,130,323),(2,0,0,768),
        (15,0,110,323),(9,0,0,768),(13,150,0,288),(18,0,140,360),(11,0,20,768),(14,0,130,360),(20,330,0,288),(7,0,120,360),(19,0,100,360),(12,200,230,568)]
p = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1350','-r','30','-i','-','-vf','scale=out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','16','-preset','fast','-movflags','+faststart','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',OUT], stdin=subprocess.PIPE)
for i, x, y, w in CUTS:
    im = Image.open(f'{SRC}/{i}.jpg').convert('RGB'); h = min(w * 1.25, im.height - y)
    b = im.resize((1080, 1350), Image.LANCZOS, box=(x, y, x + w, y + h)).tobytes()
    for _ in range(round(SEC * 30)): p.stdin.write(b)
p.stdin.close(); sys.exit(p.wait())
