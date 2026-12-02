# 지금 vs v13 시안 나란히·프레임 연속 그림(Plan 2026-12-02). 사용: python3 docs/design/v13/compare.py (capture.cjs now·new 뒤)
import os
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'shots')
OUT = os.path.join(D, 'compare')
os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'


def font(px):
    return ImageFont.truetype(FONT, px, index=6) if os.path.exists(FONT) else ImageFont.load_default()


def grid(paths, labels, out, cols, scale=1.0, colors=None, lab_px=28):
    ims = [Image.open(os.path.join(S, p)).convert('RGB') for p in paths]
    if scale != 1.0:
        ims = [im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS) for im in ims]
    W, H = ims[0].size
    gap, top = 16, int(lab_px * 1.7)
    rows = (len(ims) + cols - 1) // cols
    canvas = Image.new('RGB', (W * cols + gap * (cols - 1), (H + top) * rows + gap * (rows - 1)), '#141414')
    d = ImageDraw.Draw(canvas)
    f = font(lab_px)
    for i, (im, lab) in enumerate(zip(ims, labels)):
        x = (i % cols) * (W + gap)
        y = (i // cols) * (H + top + gap)
        canvas.paste(im, (x, y + top))
        d.text((x + 12, y + 6), lab, font=f, fill=(colors[i] if colors else '#ffd400'))
    canvas.save(os.path.join(OUT, out), optimize=True)


# 1. 시작 화면 지금 vs 새(움직임이 멈춘 3초 시점)
for o, name in [('land', '가로 1180×820'), ('port', '세로 820×1180')]:
    grid([f'now-start-{o}.png', f'new-start-{o}.png'], [f'지금 — {name}', f'v13 시안 — {name}(3초 시점)'], f'compare-start-{o}.png', 2,
         colors=['#fffdf7', '#ffd400'])

# 2. 첫 진입 연출 프레임
T = [0, 150, 300, 450, 600, 800, 1000, 1400]
for o, sc in [('land', 0.5), ('port', 0.42)]:
    grid([f'new-intro-{o}-{t:04d}.png' for t in T], [f'{t}ms' for t in T], f'intro-frames-{o}.png', 4, scale=sc)
# 3. 다시 들어올 때(짧은 연출)
for o, sc in [('land', 0.5), ('port', 0.42)]:
    T2 = [0, 80, 160, 300]
    grid([f'new-short-{o}-{t:04d}.png' for t in T2], [f'{t}ms' for t in T2], f'short-frames-{o}.png', 4, scale=sc)

# 4. 버튼 상태 지금 vs 새
STATES = [('0-normal', '보통'), ('1-hover', '마우스 올림'), ('2-press', '누르는 중(90ms)'), ('3-release100', '놓은 뒤 100ms'),
          ('4-seg-hover', 'Hard 칸에 올림'), ('5-seg-pick110', 'Hard 고른 뒤 110ms'), ('6-seg-picked', 'Hard 고른 뒤 600ms')]
paths, labels, colors = [], [], []
for k, lab in STATES:
    paths += [f'now-btn-{k}.png', f'new-btn-{k}.png']
    labels += [f'지금 · {lab}', f'v13 · {lab}']
    colors += ['#fffdf7', '#ffd400']
grid(paths, labels, 'buttons-now-vs-new.png', 2, lab_px=24)

# 5. 다른 화면 들어오기
for o, sc in [('land', 0.5), ('port', 0.42)]:
    grid([f'new-handcheck-{o}-0100.png', f'new-handcheck-{o}-aim060.png', f'new-handcheck-{o}-aimed.png', f'new-paused-{o}-0070.png'],
         ['손 확인 들어오기 100ms', '겨냥 고리 60ms(착 조여짐)', '겨냥 끝', '일시정지 창 70ms'], f'screens-{o}.png', 4, scale=sc)
    T3 = [0, 120, 240, 600]
    grid([f'new-result-{o}-{t:04d}.png' for t in T3], [f'결과 {t}ms' for t in T3], f'result-frames-{o}.png', 4, scale=sc)

# 6. 화면 4종 + 움직임 줄이기
grid(['now-start-land.png', 'new-start-reduced-land.png'], ['지금', 'v13 · 움직임 줄이기(장식은 그 자리에 멈춤, 움직임 0)'], 'start-reduced.png', 2, scale=0.6, colors=['#fffdf7', '#ffd400'])
grid(['new-start-1024x768.png'], ['v13 · 1024×768'], 'start-1024x768.png', 1, scale=0.7)
grid(['new-start-768x1024.png'], ['v13 · 768×1024'], 'start-768x1024.png', 1, scale=0.6)
print('ok')
