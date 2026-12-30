# Слайд про Мрію: фото й живі уривки відео на весь екран 1080×1350, прямі склейки, без ефектів, тексту й звуку.
# python3 carousel/render-year-dog-cuts.py <тека з N.jpg> <тека з IMG_*.MOV> [секунд на фото] → out/year/mriya-cuts.mp4 (у git не потрапляє)
import sys, os, subprocess
from PIL import Image
SRC, VID, SEC = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .8
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year', 'mriya-cuts.mp4')
# фото: (номер, x, y, ширина вікна 4:5) · відео: (файл, початок с, тривалість с, x, y) — вікно 1080×1350 після масштабу
# 6-й елемент 'квадрат': горизонтальне відео квадратом SQ×SQ по центру майже білого слайда (x — зсув вікна у відео 1920×1080)
# перші чотири — Саша разом з Мрією, далі впереміш: люди, сон, крупний план
CUTS = [('IMG_0890',0,3.5,560,0), ('IMG_6954',0,4.95,0,500), ('IMG_3079',5.0,2.2,0,420), ('IMG_0073',0,2.6,0,130),
        ('IMG_6258',.1,2.3,0,520), ('IMG_0969',5.0,2,0,480), ('IMG_0139_2',.2,2.4,0,170), ('IMG_5092',2.6,2.8,430,0,'квадрат'),
        ('IMG_3663',2.4,2.2,0,480), ('IMG_0199',2,1.7,0,450)]
SQ, PAPER = 920, '0xF7F6F3'
p = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1350','-r','30','-i','-','-vf','scale=out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','17','-preset','fast','-movflags','+faststart','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',OUT], stdin=subprocess.PIPE)
n = 0
for c in CUTS:
    if isinstance(c[0], int):
        i, x, y, w = c; im = Image.open(f'{SRC}/{i}.jpg').convert('RGB'); h = min(w * 1.25, im.height - y)
        k = round(SEC * 30); d = im.resize((1080, 1350), Image.LANCZOS, box=(x, y, x + w, y + h)).tobytes() * k
    else:
        f, t, s, x, y = c[:5]; k = round(s * 30)
        vf = (f"fps=30,crop=1080:1080:{x}:{y},scale={SQ}:{SQ}:flags=lanczos:in_color_matrix=bt709,format=gbrp,pad=1080:1350:(ow-iw)/2:(oh-ih)/2:{PAPER}" if len(c) > 5 else
              f"fps=30,scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1350,-2)':flags=lanczos:in_color_matrix=bt709,crop=1080:1350:{x}:{y}")
        d = subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',f'{VID}/{f}.MOV','-an','-vf',vf,'-frames:v',str(k),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
        assert len(d) == k * 1080 * 1350 * 3, (f, 'закороткий уривок')
    p.stdin.write(d); print(f'{n/30:5.1f} с', c[0]); n += k
p.stdin.close(); sys.exit(p.wait())
