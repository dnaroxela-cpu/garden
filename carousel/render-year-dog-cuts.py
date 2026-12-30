# Слайд про Мрію: живі уривки відео (і за бажання фото) на весь екран 1080×1350, прямі склейки, без ефектів, тексту й звуку.
# python3 carousel/render-year-dog-cuts.py <тека з N.jpg> <тека з IMG_*.MOV> [секунд на фото] → out/year/mriya-cuts.mp4 (у git не потрапляє)
import sys, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SRC, VID, SEC = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .8
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year', 'mriya-cuts.mp4')
# відео: (файл, початок с, тривалість с, x, y) — вікно 1080×1350 після масштабу · фото: (номер, x, y, ширина вікна 4:5)
# 6-й елемент 'квадрат' — для горизонтальних відео: квадрат SQ×SQ по центру майже білого слайда (x — зсув вікна у відео 1920×1080)
# перші три — Саша разом з Мрією, далі впереміш: люди, сон, прогулянки, крупний план; разом до 60 с (межа каруселі в Instagram)
CUTS = [('IMG_0890',0,3.5,560,0), ('IMG_3079',5.0,2.2,0,420), ('IMG_0073',0,2.6,0,130),
        ('IMG_8667',4.25,1.7,640,0,'квадрат'), ('IMG_6258',.1,2.1,0,520), ('IMG_7893',1,1.7,0,430), ('IMG_4189',.5,1.8,0,180),
        ('IMG_1207',4,1.3,0,450), ('IMG_3594',3.8,1.9,0,300), ('IMG_0139_2',.2,2,0,170), ('IMG_0199',2,1.5,0,450), ('IMG_6954',0,4.95,0,500), ('IMG_1081',4.45,1.4,0,330),
        ('IMG_5092',2.6,2.1,430,0,'квадрат'), ('IMG_1776',2.6,1.7,0,300), ('IMG_1210',6.2,2,0,400), ('IMG_1181',4.6,2,0,570),
        ('IMG_4572',.3,1.9,0,500), ('IMG_6857',14.2,2.2,0,420), ('IMG_0690',.3,1.5,0,200), ('IMG_5857',1,1.6,0,400), ('IMG_8712',8.2,2,540,0,'квадрат'),
        ('IMG_1924',3,2.4,0,300), ('IMG_0969',5,1.6,0,480), ('IMG_9186',8.7,2,0,150), ('IMG_3663',2.4,1.9,0,480), ('IMG_3024',1,1.6,0,350),
        ('IMG_0651',3,2,0,400), ('IMG_4126',.3,2.2,0,60)]
SQ, PAPER = 920, '0xF7F6F3'
def clip(c):
    if isinstance(c[0], int):
        i, x, y, w = c; im = Image.open(f'{SRC}/{i}.jpg').convert('RGB'); h = min(w * 1.25, im.height - y)
        return im.resize((1080, 1350), Image.LANCZOS, box=(x, y, x + w, y + h)).tobytes() * round(SEC * 30)
    f, t, s, x, y = c[:5]; k = round(s * 30)
    vf = (f"fps=30,crop=1080:1080:{x}:{y},scale={SQ}:{SQ}:flags=lanczos:in_color_matrix=bt709,format=gbrp,pad=1080:1350:(ow-iw)/2:(oh-ih)/2:{PAPER}" if len(c) > 5 else
          f"fps=30,scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1350,-2)':flags=lanczos:in_color_matrix=bt709,crop=1080:1350:{x}:{y}")
    d = subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',f'{VID}/{f}.MOV','-an','-vf',vf,'-frames:v',str(k),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    assert len(d) == k * 1080 * 1350 * 3, (f, 'закороткий уривок')
    return d
p = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1350','-r','30','-i','-','-vf','scale=out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','18','-preset','fast','-movflags','+faststart','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',OUT], stdin=subprocess.PIPE)
n, pool, todo = 0, ThreadPoolExecutor(2), list(CUTS); ahead = [pool.submit(clip, c) for c in todo[:2]]   # наступний уривок готується, поки пишеться поточний
for j, c in enumerate(todo):
    d = ahead.pop(0).result(); j + 2 < len(todo) and ahead.append(pool.submit(clip, todo[j + 2]))
    p.stdin.write(d); print(f'{n/30:5.1f} с', c[0]); n += len(d) // (1080 * 1350 * 3)
p.stdin.close(); sys.exit(p.wait())
