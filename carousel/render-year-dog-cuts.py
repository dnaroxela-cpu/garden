# Слайд про Мрію: фото й живі уривки відео на весь екран 1080×1350, прямі склейки, без ефектів, тексту й звуку.
# python3 carousel/render-year-dog-cuts.py <тека з N.jpg> <тека з IMG_*.MOV> [секунд на фото] → out/year/mriya-cuts.mp4 (у git не потрапляє)
import sys, os, subprocess
from PIL import Image
SRC, VID, SEC = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .8
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year', 'mriya-cuts.mp4')
# фото: (номер, x, y, ширина вікна 4:5) · відео: (файл, початок с, тривалість с, x, y) — вікно 1080×1350 після масштабу
CUTS = [(3,0,64,768), ('IMG_0139_2',1.5,2.2,0,430), (5,0,50,768), ('IMG_3079',5.0,2.2,0,420), (17,0,40,768), ('IMG_6258',.1,2.3,0,520),
        (1,0,40,768), ('IMG_0969',5.0,2,0,480), (16,0,0,1169), ('IMG_0890',1.2,2.3,560,0), (2,0,0,768), ('IMG_0199',2,1.7,0,450),
        (9,0,0,768), ('IMG_6954',8.0,2.1,0,500), (11,0,20,768), ('IMG_3663',2.4,2.2,0,480), (12,200,230,568)]
p = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1350','-r','30','-i','-','-vf','scale=out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','17','-preset','fast','-movflags','+faststart','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',OUT], stdin=subprocess.PIPE)
n = 0
for c in CUTS:
    if isinstance(c[0], int):
        i, x, y, w = c; im = Image.open(f'{SRC}/{i}.jpg').convert('RGB'); h = min(w * 1.25, im.height - y)
        k = round(SEC * 30); d = im.resize((1080, 1350), Image.LANCZOS, box=(x, y, x + w, y + h)).tobytes() * k
    else:
        f, t, s, x, y = c; k = round(s * 30)
        d = subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',f'{VID}/{f}.MOV','-an','-vf',
            f"fps=30,scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1350,-2)':flags=lanczos:in_color_matrix=bt709,crop=1080:1350:{x}:{y}",'-frames:v',str(k),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
        assert len(d) == k * 1080 * 1350 * 3, (f, 'закороткий уривок')
    p.stdin.write(d); print(f'{n/30:5.1f} с', c[0]); n += k
p.stdin.close(); sys.exit(p.wait())
