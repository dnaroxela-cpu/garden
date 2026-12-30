# Слайд про Мрію: живі уривки відео (і за бажання фото) на весь екран 1080×1350, прямі склейки, без ефектів, тексту й звуку.
# python3 carousel/render-year-dog-cuts.py <тека з N.jpg> <тека з IMG_*.MOV> [секунд на фото] → out/year/mriya-cuts.mp4 (у git не потрапляє)
import sys, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SLIDE = os.environ.get('SLIDE', 'mriya')
SRC, VID, SEC = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .8
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'year', SLIDE + '-cuts.mp4')
# SLIDE=house — слайд про будинок біля озера (house-cuts.mp4): спершу десять вибраних кадрів, далі осінь → зима → відлига; список — HOUSE
# SLIDE=landscape — слайд з пейзажами (landscape-cuts.mp4); список — LAND
# відео: (файл, початок с, тривалість с, x, y) — вікно 1080×1350 після масштабу · фото: (номер, x, y, ширина вікна 4:5)
# 6-й елемент 'квадрат' — для горизонтальних відео: квадрат SQ×SQ по центру майже білого слайда (x — зсув вікна у відео 1920×1080)
# перші три — Саша разом з Мрією, далі впереміш: люди, сон, прогулянки, крупний план; разом до 60 с (межа каруселі в Instagram)
CUTS = [('IMG_0890',0,3.5,560,0), ('IMG_3079',5.0,2.2,0,420), ('IMG_0073',0,2.6,0,130), ('IMG_0690',0.3,1.5,0,200),
        ('IMG_6258',0.1,2.1,0,520), ('IMG_4126',0.3,2.2,0,60), ('IMG_4189',0.5,1.8,0,180), ('IMG_3594',3.8,1.9,0,300),
        ('IMG_0139_2',0.2,2,0,170), ('IMG_0199',2,1.5,0,450), ('IMG_3437_2',0.9,2.5,0,450), ('IMG_6954',0,4.95,0,500),
        ('IMG_1081',4.45,1.4,0,330), ('IMG_5092',2.6,2.1,430,0,'квадрат'), ('IMG_1776',2.6,1.7,0,300), ('IMG_9186',8.7,2,0,150),
        ('IMG_1181',4.6,2,0,570), ('IMG_8712',8.2,2,540,0,'квадрат'), ('IMG_0969',5,1.6,0,480), ('IMG_1924',3,2.4,0,300),
        ('IMG_1207',4,1.3,0,450), ('IMG_3663',2.4,1.9,0,480), ('IMG_7893',1,1.7,0,430), ('IMG_0651',3,2,0,400)]
K = 'квадрат'
HOUSE = [('IMG_4619',0,1.5,320,0,K), ('IMG_5341',6.4,2.5,570,0,K), ('IMG_4557',1,2.5,540,0,K), ('IMG_2959',1,2.3,640,0,K),
         ('IMG_4552',3.2,2.3,300,0,K), ('IMG_4592',4.5,2.1,600,0,K), ('IMG_4261',2,2.5,420,0,K), ('IMG_5334',3.2,2.3,0,330),
         ('IMG_4258',1,2.5,250,0,K), ('IMG_4229',.5,2.4,560,0,K), ('IMG_2826',2.9,2.6,100,0,K), ('IMG_4185',17.3,2.4,340,0,K),
         # далі осінь → зима → відлига
         ('IMG_4207',1,2.1,440,0,K), ('IMG_4038',3,2.2,400,0,K), ('IMG_4218',2,1.9,420,0,K),
         ('IMG_3736',1,2.2,0,420), ('IMG_2926',.3,2.2,560,0,K), ('IMG_2710',8,3.2,0,350),
         ('IMG_4886',.2,2.3,840,0,K), ('IMG_4922',8.5,2.3,0,420),
         ('IMG_4915',28,2.2,200,0,K), ('IMG_4562',.1,2.6,0,250), ('IMG_5217',.9,2.3,0,400)]
# пейзажі: поле й дорога на заході сонця → рожеве небо у воді → сонце над водою → вікно з накритим столом
LAND = [('IMG_1180',1,3.4,0,400), ('IMG_1187',2,3.2,250,0,K), ('IMG_1336',2.2,3.4,560,0,K), ('IMG_1312',24.7,3.2,420,0,K), ('IMG_1309',53,3,300,0,K),
        ('IMG_1319',62.5,3.4,400,0,K), ('IMG_0887',1,3.4,300,0,K), ('IMG_9414',1,3.2,700,0,K), ('IMG_9415',1,3.4,0,100), ('IMG_9417',2,3.2,500,0,K),
        ('IMG_9260',2,3.6,0,400), ('IMG_9254',2,3,500,0,K), ('IMG_2657',0,3.4,0,370)]
CUTS = {'mriya': CUTS, 'house': HOUSE, 'landscape': LAND}[SLIDE]
SQ, PAPER = 920, '0xF7F6F3'
def clip(c):
    if isinstance(c[0], int):
        i, x, y, w = c; im = Image.open(f'{SRC}/{i}.jpg').convert('RGB'); h = min(w * 1.25, im.height - y)
        return im.resize((1080, 1350), Image.LANCZOS, box=(x, y, x + w, y + h)).tobytes() * round(SEC * 30)
    f, t, s, x, y = c[:5]; k = round(s * 30)
    vf = (f"fps=30,scale=-2:1080:flags=lanczos,crop=1080:1080:{x}:{y},scale={SQ}:{SQ}:flags=lanczos:in_color_matrix=bt709,format=gbrp,pad=1080:1350:(ow-iw)/2:(oh-ih)/2:{PAPER}" if len(c) > 5 else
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
