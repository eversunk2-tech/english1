# v12 시안 붙이기(Plan 2026-12-02). 사용: python3 docs/design/v12/compare.py
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__))
SH, OUT = os.path.join(D, 'shots'), os.path.join(D, 'compare')
os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
f = ImageFont.truetype(FONT, 28, index=6) if os.path.exists(FONT) else ImageFont.load_default()
def grid(items, cols, scale, out):
    ims = [Image.open(os.path.join(SH, p)).convert('RGB') for p, _ in items]
    ims = [im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS) for im in ims]
    w, h = ims[0].size
    gap, top = 16, 44
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * w + (cols - 1) * gap, rows * (h + top) + (rows - 1) * gap), '#141414')
    d = ImageDraw.Draw(sheet)
    for i, (im, (_, lab)) in enumerate(zip(ims, items)):
        x, y = (i % cols) * (w + gap), (i // cols) * (h + top + gap)
        sheet.paste(im, (x, y + top))
        d.text((x + 8, y + 6), lab, font=f, fill='#ffd400' if lab.startswith('★') else '#fffdf7')
    sheet = sheet.quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE)
    sheet.save(os.path.join(OUT, out), optimize=True)
for o in ['land', 'port']:
    sc = 0.5 if o == 'land' else 0.42
    grid([(f'now-play-{o}.png', '지금(손이 카메라 가까이)'), (f'ab-play-{o}.png', '★ A+B 작게 + 카드 뒤'), (f'a-play-{o}.png', 'A만 — 작게(맨 위)'), (f'b-play-{o}.png', 'B만 — 카드 뒤(크기 그대로)')], 4 if o == 'port' else 2, sc, f'now-vs-new-{o}.png')
    grid([(f'ab-approach-{o}.png', '★ 다가가는 중(두 번째 손 화면 밖)'), (f'ab-play-{o}.png', '★ 카드 겨냥(편 손)'), (f'ab-fist-{o}.png', '★ 쥔 손'), (f'ab-handcheck-{o}.png', '★ 손 확인 START'), (f'ab-result-{o}.png', '★ 결과 AGAIN(맨 위)'), (f'old-cursor-large-{o}.png', '옛 커서(크게 — 그대로)')], 3, 0.42 if o == 'land' else 0.34, f'ab-states-{o}.png')
    grid([(f'now-handcheck-{o}.png', '지금 — 손 확인'), (f'ab-handcheck-{o}.png', '★ 새 — 손 확인'), (f'now-result-{o}.png', '지금 — 결과'), (f'ab-result-{o}.png', '★ 새 — 결과')], 4 if o == 'port' else 2, sc, f'screens-now-vs-new-{o}.png')
# 낱장도 256색으로(저장소 용량)
for fn in os.listdir(SH):
    p = os.path.join(SH, fn)
    Image.open(p).convert('RGB').quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE).save(p, optimize=True)
p = os.path.join(OUT, 'size-compare.png')
Image.open(p).convert('RGB').quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE).save(p, optimize=True)
print('ok')
