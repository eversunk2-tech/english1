#!/usr/bin/env python3
"""원본 녹화에서 카메라 창 부분만 잘라 PNG로 저장한다(Vision 마스크 입력용).
사용: python3 extract_crops.py <src.mov> <crops 폴더>
파일 이름: <프레임 번호 4자리>_<big|small>.png (30fps 기준) — make_promo.py --masks 가 같은 이름을 찾는다.
"""
import subprocess, sys, os
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
W, H = 3012, 1648
BIG = (33, 1175, 837, 1616)
SMALL = (33, 1303, 608, 1616)
os.makedirs(OUT, exist_ok=True)

def blk(p):
    return max(p) < 35

fs = W * H * 3
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', 'fps=30', '-f', 'rawvideo',
                        '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
i = n = 0
while True:
    b = dec.stdout.read(fs)
    if len(b) < fs:
        break
    fr = Image.frombytes('RGB', (W, H), b); g = fr.getpixel
    st = 'big' if blk(g((45, 1190))) and blk(g((80, 1190))) else (
        'small' if blk(g((45, 1318))) and blk(g((80, 1318))) else None)
    if st:
        fr.crop(BIG if st == 'big' else SMALL).save(os.path.join(OUT, f'{i:04d}_{st}.png')); n += 1
    i += 1
print('frames', i, 'crops', n)
