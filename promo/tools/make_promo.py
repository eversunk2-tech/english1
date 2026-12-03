#!/usr/bin/env python3
"""Catch the Word! 홍보 영상 (가로 1920x1080).
- 원본 녹화의 왼쪽 아래 카메라 창 속 사람을 실루엣 모양 그대로 한 색으로 칠한다(얼굴·옷 안 보임).
- 손바닥 점(노랑·하늘)은 다시 그려 손 움직임이 보인다.
- 앞뒤 소개 카드, 장면 자막.
사용: python3 make_promo.py <src.mov> <out.mp4> --masks <마스크 폴더> [--check DIR]
순서는 promo/tools/README.md 참고.
"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

SRC, OUT = sys.argv[1], sys.argv[2]
CHECK = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
W, H, FPS = 3012, 1648, 30
OW, OH = 1920, 1080
SC = OW / W
FH = round(H * SC)
YOFF = (OH - FH) // 2

# 카메라 창(원본 px, 테두리 포함): 손 확인 화면은 큰 창, 놀이는 작은 창
BIG = (33, 1175, 837, 1616)
SMALL = (33, 1303, 608, 1616)

FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
def font(size, w='heavy'):
    return ImageFont.truetype(FONT, size, index={'heavy': 16, 'xbold': 14, 'bold': 6, 'semi': 4, 'med': 2}[w])

INK = (20, 20, 20); PAPER = (243, 234, 216); PAPER2 = (255, 253, 247)
YELLOW = (255, 212, 0); RED = (255, 74, 28); NIGHT = (43, 37, 64); SKY = (127, 212, 255); GREEN = (47, 210, 122)

def blk(p):
    return max(p) < 35

def window_state(fr):
    g = fr.getpixel
    if blk(g((45, 1190))) and blk(g((80, 1190))):
        return 'big'
    if blk(g((45, 1318))) and blk(g((80, 1318))):
        return 'small'
    return None

def thr(ch, lo=None, hi=None):
    return ch.point(lambda v: 255 if ((lo is None or v > lo) and (hi is None or v < hi)) else 0)

def find_dot(crop, kind):
    r, g, b = crop.split()
    if kind == 'y':
        m = ImageChops.multiply(ImageChops.multiply(thr(r, 225), thr(g, 165, 235)), thr(b, None, 80))
    else:
        m = ImageChops.multiply(ImageChops.multiply(thr(r, 70, 190), thr(g, 180)), thr(b, 225))
    m = m.filter(ImageFilter.MinFilter(5))
    bb = m.getbbox()
    if not bb:
        return None
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    if w > 60 or h > 60:
        return None
    return ((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2)

def draw_hand(d, cx, cy, s, color):
    """편 손 아이콘(검은 외곽 + 색). s = 손바닥 반지름."""
    fingers = [(-0.75, -1.55, 0.36, 1.25), (-0.25, -1.85, 0.38, 1.45), (0.27, -1.75, 0.38, 1.35), (0.75, -1.35, 0.34, 1.05)]
    def shapes(pad, col):
        d.rounded_rectangle([cx - s * 1.05 - pad, cy - s * 0.85 - pad, cx + s * 1.05 + pad, cy + s * 1.05 + pad], radius=s * 0.55 + pad, fill=col)
        for fx, fy, fw, fh in fingers:
            x0 = cx + fx * s - fw * s / 2 - pad; x1 = cx + fx * s + fw * s / 2 + pad
            y0 = cy + fy * s - pad; y1 = cy + (fy + fh) * s + pad
            d.rounded_rectangle([x0, y0, x1, y1], radius=fw * s / 2 + pad, fill=col)
        # 엄지
        tx, ty = cx - s * 1.0, cy + s * 0.05
        poly = [(tx + s * 0.2, ty - s * 0.25), (tx - s * 0.75, ty - s * 0.95), (tx - s * 1.05, ty - s * 0.6), (tx - s * 0.1, ty + s * 0.45)]
        if pad:
            d.line(poly + [poly[0]], fill=col, width=int(pad * 2), joint='curve')
        d.polygon(poly, fill=col)
    o = max(3, s * 0.16)
    shapes(o, INK)
    shapes(0, color)
    d.ellipse([cx - s * 0.28, cy - s * 0.1, cx + s * 0.28, cy + s * 0.46], outline=INK, width=max(2, int(s * 0.1)))

def cover_window(fr, rect, dots):
    x0, y0, x1, y1 = rect
    d = ImageDraw.Draw(fr)
    d.rounded_rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], radius=26, fill=INK)
    d.rounded_rectangle([x0 + 6, y0 + 6, x1 - 6, y1 - 6], radius=18, fill=PAPER2)
    d.rounded_rectangle([x0 + 12, y0 + 12, x1 - 12, y1 - 12], radius=14, fill=NIGHT)
    # 옅은 점무늬
    for yy in range(y0 + 34, y1 - 20, 34):
        for xx in range(x0 + 34, x1 - 20, 34):
            d.ellipse([xx - 2, yy - 2, xx + 2, yy + 2], fill=(62, 55, 88))
    # 꼬리표
    d.rounded_rectangle([x0 - 4, y0 - 4, x0 + 150, y0 + 52], radius=14, fill=INK)
    d.text((x0 + 18, y0 + 2), '카메라', font=font(36, 'bold'), fill=PAPER2)
    lab = '얼굴은 가렸어요 · 손만 보여요'
    f = font(30, 'semi')
    tw = d.textlength(lab, font=f)
    d.text(((x0 + x1) / 2 - tw / 2, y1 - 56), lab, font=f, fill=(190, 184, 214))
    s = 26 if rect == SMALL else 34
    for (pos, col) in dots:
        if pos:
            draw_hand(d, x0 + pos[0], y0 + pos[1], s, col)

MASKS = sys.argv[sys.argv.index('--masks') + 1] if '--masks' in sys.argv else None
SIL = (66, 74, 104)      # 실루엣 색
SIL_EDGE = (170, 178, 206)
_mask_cache = {}

def load_mask(i, st):
    """그 프레임 마스크. 사람을 거의 못 찾았으면(어두운 첫 장면) 가까운 뒤 프레임 마스크를 빌린다."""
    def area(m):
        return m.histogram()[255] / (m.width * m.height)
    for j in range(i, i + 15):
        p = os.path.join(MASKS, f'{j:04d}_{st}.png')
        if not os.path.exists(p):
            continue
        m = Image.open(p).convert('L').point(lambda v: 255 if v > 50 else 0)
        if area(m) >= 0.08:
            return m
    return None

def silhouette_window(fr, rect, i, st, prev_mask):
    """창 안의 사람을 실루엣 모양 그대로 한 색으로 칠한다(얼굴·옷 안 보임). 배경과 손 점은 남긴다."""
    x0, y0, x1, y1 = rect
    crop = fr.crop(rect)
    dots = [(find_dot(crop, 'y'), YELLOW), (find_dot(crop, 'b'), SKY)]
    m = load_mask(i, st)
    if m is None:
        m = prev_mask
    if m is None:  # 안전: 마스크가 전혀 없으면 창 안을 통째로 가린다
        m = Image.new('L', crop.size, 255)
    cur = m
    if prev_mask is not None and prev_mask.size == m.size:
        m = ImageChops.lighter(m, prev_mask)  # 앞 프레임과 합쳐 깜빡임·새어 나옴 줄이기
    fill = m.filter(ImageFilter.MaxFilter(13))          # 가장자리 넉넉히 덮기
    edge = ImageChops.subtract(fill.filter(ImageFilter.MaxFilter(7)), fill)
    # 창 테두리(흰 선·모서리)는 그대로 두고 안쪽만
    inner = Image.new('L', crop.size, 0)
    ImageDraw.Draw(inner).rounded_rectangle([9, 9, crop.width - 10, crop.height - 10], radius=14, fill=255)
    fill = ImageChops.multiply(fill, inner)
    edge = ImageChops.multiply(edge, inner)
    out = crop.copy()
    out.paste(Image.new('RGB', crop.size, SIL_EDGE), (0, 0), edge)
    out.paste(Image.new('RGB', crop.size, SIL), (0, 0), fill)
    d = ImageDraw.Draw(out)
    r = 13 if st == 'big' else 11
    for pos, col in dots:
        if pos:
            cx, cy = pos
            d.ellipse([cx - r - 4, cy - r - 4, cx + r + 4, cy + r + 4], fill=INK)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
    fr.paste(out, (x0, y0))
    return cur

def sticker(img, text, alpha, x_right, y):
    if alpha <= 0:
        return
    f = font(46, 'heavy')
    pad = 26
    tmp = Image.new('RGBA', (1, 1)); dd = ImageDraw.Draw(tmp)
    tw = int(dd.textlength(text, font=f)); th = 58
    w, h = tw + pad * 2, th + pad
    layer = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([0, 0, w, h], radius=14, fill=INK)
    d.rounded_rectangle([5, 5, w - 5, h - 5], radius=10, fill=YELLOW)
    d.rectangle([14, 11, w - 14, 15], fill=(255, 236, 128))
    d.text((pad, pad // 2 + 2), text, font=f, fill=INK)
    if alpha < 1:
        a = layer.getchannel('A').point(lambda v: int(v * alpha)); layer.putalpha(a)
    img.alpha_composite(layer, (int(x_right - w), int(y)))

CAPTIONS = [  # (시작초, 끝초, 글)
    (0.3, 3.3, '① 학년·난이도를 고르고 [카메라로 시작]'),
    (3.5, 5.9, '② 손바닥을 펴면 장갑 손이 따라와요'),
    (6.1, 8.9, '③ 3 · 2 · 1, 준비!'),
    (9.0, 12.2, '④ 영어 설명을 읽고 정답 카드로 손을 뻗어요'),
    (12.3, 15.6, '⑤ 정답 카드 위에서 주먹을 꽉! 쥐면 캐치'),
    (15.7, 19.9, '맞히면 Great! 점수가 쑥쑥 올라가요'),
]

def caption_at(t):
    for a, b, s in CAPTIONS:
        if a <= t <= b:
            fade = 0.25
            al = min(1, (t - a) / fade, (b - t) / fade)
            return s, max(0, al)
    return None, 0

# ── 카드 ──
def title_block(d, x, y, size):
    f = font(size, 'heavy')
    sw = max(4, size // 16)
    d.text((x, y), 'Catch the', font=f, fill=PAPER2, stroke_width=sw, stroke_fill=INK)
    d.text((x, y + size * 0.95), 'Word!', font=f, fill=RED, stroke_width=sw, stroke_fill=INK)

def card_base():
    img = Image.new('RGBA', (OW, OH), PAPER + (255,))
    d = ImageDraw.Draw(img)
    for yy in range(0, OH, 22):
        for xx in range(0, OW, 22):
            d.ellipse([xx - 1, yy - 1, xx + 1, yy + 1], fill=(226, 214, 190))
    return img, d

def intro_card():
    img, d = card_base()
    d.ellipse([-380, -420, 760, 720], fill=YELLOW, outline=INK, width=6)
    title_block(d, 120, 250, 190)
    f = font(48, 'xbold')
    d.rounded_rectangle([120, 690, 1180, 790], radius=14, fill=INK)
    d.rounded_rectangle([126, 696, 1174, 784], radius=10, fill=PAPER2)
    d.text((156, 712), '손으로 잡는 초등 영어 단어 게임', font=f, fill=INK)
    f2 = font(40, 'bold')
    d.text((124, 840), '영어 설명을 듣고 읽고, 떨어지는 단어를 허공에서 손으로 캐치!', font=f2, fill=(74, 68, 60))
    # 장식 카드
    for (x, y, w, col, rot) in [(1330, 200, 380, PAPER2, -8), (1470, 470, 330, GREEN, 6), (1290, 700, 300, SKY, -4)]:
        c = Image.new('RGBA', (w + 20, 150), (0, 0, 0, 0)); cd = ImageDraw.Draw(c)
        cd.rounded_rectangle([0, 0, w, 120], radius=16, fill=INK); cd.rounded_rectangle([6, 6, w - 6, 114], radius=12, fill=col)
        cd.rounded_rectangle([40, 50, w - 40, 70], radius=10, fill=INK)
        c = c.rotate(rot, expand=True, resample=Image.BICUBIC)
        img.alpha_composite(c, (x, y))
    return img

def outro_card():
    img, d = card_base()
    d.ellipse([1380, -300, 2300, 620], fill=YELLOW, outline=INK, width=6)
    title_block(d, 110, 70, 120)
    items = [
        '카메라로 내 손을 인식해, 허공에서 단어를 잡아요',
        '초등 3~6학년 영어 단어 230개 + 도전 단어 119개',
        'Easy · Normal · Hard · Very Hard 4단계 난이도',
        '설치 없이 웹 브라우저로 바로 · 터치로도 할 수 있어요',
        '카메라 영상은 기기 밖으로 나가지 않아요',
    ]
    f = font(46, 'xbold')
    y = 380
    for it in items:
        d.rounded_rectangle([112, y + 10, 148, y + 46], radius=8, fill=GREEN, outline=INK, width=4)
        d.line([(120, y + 28), (128, y + 37), (141, y + 19)], fill=INK, width=5)
        d.text((176, y), it, font=f, fill=INK)
        y += 92
    url = 'eversunk2-tech.github.io/english1'
    f3 = font(52, 'heavy')
    tw = d.textlength(url, font=f3)
    d.rounded_rectangle([110, 880, 110 + tw + 80, 990], radius=16, fill=INK)
    d.rounded_rectangle([116, 886, 104 + tw + 80, 984], radius=12, fill=YELLOW)
    d.text((150, 904), url, font=f3, fill=INK)
    return img

def fade_black(img, a):
    if a >= 1:
        return img
    black = Image.new('RGBA', img.size, (14, 14, 14, 255))
    return Image.blend(black, img, max(0, a))

# ── 출력 ──
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
frame_no = 0
def emit(img):
    global frame_no
    enc.stdin.write(img.convert('RGB').tobytes())
    if CHECK and frame_no % 15 == 0:
        img.convert('RGB').resize((640, 360)).save(os.path.join(CHECK, f'o_{frame_no:04d}.jpg'), quality=80)
    frame_no += 1

INTRO_S, OUTRO_S, FADE = 3.5, 5.0, 0.4
ic = intro_card()
n = int(INTRO_S * FPS)
for i in range(n):
    t = i / FPS
    emit(fade_black(ic, min(t / FADE, (INTRO_S - t) / FADE, 1)))

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', f'fps={FPS}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
fs = W * H * 3
last = {'y': None, 'b': None}; miss = {'y': 0, 'b': 0}
stats = {'frames': 0, 'big': 0, 'small': 0, 'none': 0}
frames = []
prev_mask = None; prev_st = None
i = 0
src_total = 20.1
while True:
    buf = dec.stdout.read(fs)
    if len(buf) < fs:
        break
    fr = Image.frombytes('RGB', (W, H), buf)
    t = i / FPS
    st = window_state(fr)
    stats['frames'] += 1; stats[st or 'none'] += 1
    if st:
        rect = BIG if st == 'big' else SMALL
        if prev_st != st:
            prev_mask = None
        prev_mask = silhouette_window(fr, rect, i, st, prev_mask)
    else:
        prev_mask = None
    prev_st = st
    out = Image.new('RGBA', (OW, OH), (14, 14, 14, 255))
    out.paste(fr.resize((OW, FH), Image.LANCZOS), (0, YOFF))
    cap, al = caption_at(t)
    if cap:
        sticker(out, cap, al, OW - 40, OH - 150)
    a = min(1, t / FADE, (src_total - t) / FADE)
    emit(fade_black(out, a))
    i += 1
dec.wait()

oc = outro_card()
n = int(OUTRO_S * FPS)
for j in range(n):
    t = j / FPS
    emit(fade_black(oc, min(t / FADE, (OUTRO_S - t) / FADE, 1)))
enc.stdin.close(); enc.wait()
print('done', stats, 'out frames', frame_no)
