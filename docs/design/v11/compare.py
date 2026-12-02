# 지금 vs v11 시안 나란히(Plan 2026-12-02). 사용: python3 docs/design/v11/compare.py
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__))
FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
f = ImageFont.truetype(FONT, 30, index=6) if os.path.exists(FONT) else ImageFont.load_default()
ORIENT = {'land': '가로 1180×820', 'port': '세로 820×1180'}


def strip(paths, labels, out, colors=None):
    ims = [Image.open(p).convert('RGB') for p in paths]
    W, H = ims[0].size
    gap, top = 24, 56
    canvas = Image.new('RGB', (W * len(ims) + gap * (len(ims) - 1), H + top), '#141414')
    d = ImageDraw.Draw(canvas)
    for i, (im, lab) in enumerate(zip(ims, labels)):
        x = i * (W + gap)
        canvas.paste(im, (x, top))
        d.text((x + 16, 10), lab, font=f, fill=(colors or ['#fffdf7', '#ffd400', '#ffd400'])[i])
    canvas.save(os.path.join(D, 'compare', out), optimize=True)


PAIRS = [
    ('start', 'start', '시작'),
    ('handcheck', 'handcheck-small', '손 확인'),
    ('play', 'play-small', '놀이'),
    ('paused', 'paused-small', '일시정지'),
    ('result', 'result', '결과'),
]
for o in ORIENT:
    for a, b, name in PAIRS:
        pa, pb = os.path.join(D, 'now', f'now-{a}-{o}.png'), os.path.join(D, 'new', f'new-{b}-{o}.png')
        if os.path.exists(pa) and os.path.exists(pb):
            strip([pa, pb], [f'지금 — {name} {ORIENT[o]}', 'v11 시안 — 새 버튼 + 카메라 "작게"'], f'compare-{a}-{o}.png')
    modes = [os.path.join(D, 'new', f'new-play-{m}-{o}.png') for m in ['small', 'large', 'hidden']]
    if all(map(os.path.exists, modes)):
        strip(modes, ['카메라 "작게"(추천 기본값)', '카메라 "크게"(지금 방식)', '카메라 "숨기기"'], f'camview-modes-{o}.png', ['#ffd400', '#fffdf7', '#fffdf7'])

# 한 장 요약: 지금 vs 새(가로) — 위 줄 지금(시작·놀이), 아래 줄 새(시작·놀이 작게)
ims = [Image.open(os.path.join(D, p)).convert('RGB') for p in ['now/now-start-land.png', 'now/now-play-land.png', 'new/new-start-land.png', 'new/new-play-small-land.png']]
W, H = ims[0].size
gap, top = 24, 56
sheet = Image.new('RGB', (W * 2 + gap, (H + top) * 2 + gap), '#141414')
d = ImageDraw.Draw(sheet)
for i, im in enumerate(ims):
    x = (i % 2) * (W + gap)
    y = (i // 2) * (H + top + gap)
    sheet.paste(im, (x, y + top))
lab = ['지금 — 시작(하드 섀도 버튼)', '지금 — 놀이(내 모습이 화면 전체)', 'v11 — 시작(안쪽 베벨 버튼 + 카메라 화면 고르기)', 'v11 — 놀이(게임 바탕 + 큰 만화 손 + 작은 창)']
for i, t in enumerate(lab):
    d.text(((i % 2) * (W + gap) + 16, (i // 2) * (H + top + gap) + 10), t, font=f, fill='#fffdf7' if i < 2 else '#ffd400')
sheet.save(os.path.join(D, 'compare', 'overview-now-vs-new.png'), optimize=True)
print('ok')
