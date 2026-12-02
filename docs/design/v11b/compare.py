# v11b 시안 나란히 붙이기 + 배경 읽기 재기(Plan 2026-12-02)
# 사용: python3 docs/design/v11b/compare.py <capture.cjs가 bgonly-*.png·meta.json을 둔 폴더>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(D, 'shots')
OUT = os.path.join(D, 'compare')
os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
f = ImageFont.truetype(FONT, 30, index=6) if os.path.exists(FONT) else ImageFont.load_default()


def grid(items, cols, scale, out):
    ims = [Image.open(os.path.join(SH, p)).convert('RGB') for p, _ in items]
    ims = [im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS) for im in ims]
    w, h = ims[0].size
    gap, top = 20, 50
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * w + (cols - 1) * gap, rows * (h + top) + (rows - 1) * gap), '#141414')
    d = ImageDraw.Draw(sheet)
    for i, (im, (_, lab)) in enumerate(zip(ims, items)):
        x, y = (i % cols) * (w + gap), (i // cols) * (h + top + gap)
        sheet.paste(im, (x, y + top))
        d.text((x + 10, y + 8), lab, font=f, fill='#ffd400' if lab.startswith('★') else '#fffdf7')
    sheet.save(os.path.join(OUT, out), optimize=True)


for o in ['land', 'port']:
    grid([(f'now-night-{o}.png', '지금(v11) — 밤색 + 망점'), (f'cand1-landscape-{o}.png', '1 흐르는 풍경'), (f'cand2-topic-{o}.png', '2 주제별 배경(집·부엌)'),
          (f'cand3-stickers-{o}.png', '3 채워지는 스티커 판(6번)'), (f'cand4-notebook-{o}.png', '4 공책 낙서'), (f'cand5-reactive-{o}.png', '5 반응하는 배경(콤보 순간)')],
         3, 0.5 if o == 'land' else 0.42, f'all-candidates-{o}.png')
    grid([(f'combo-q1-{o}.png', '★ 1+3 — 1번 문제'), (f'combo-q6-{o}.png', '★ 1+3 — 6번(스티커 5개)'), (f'combo-q10-{o}.png', '★ 1+3 — 10번 잡는 순간(완성)'), (f'combo-result-{o}.png', '★ 결과 — 완성 그림 축소판')],
         4 if o == 'port' else 2, 0.5 if o == 'land' else 0.42, f'combo-steps-{o}.png')
    grid([(f'now-night-{o}.png', '5 — 평소'), (f'cand5-reactive-{o}.png', '5 — 콤보 순간(0.6초)'), (f'cand5-reactive-wrong-{o}.png', '5 — 오답 순간(0.3초)')], 3, 0.5 if o == 'land' else 0.42, f'reactive-states-{o}.png')
grid([(f'scene-{g}-land.png', n) for g, n in [('forest', '숲 — animal·nature'), ('kitchen', '집·부엌 — food·home·clothes'), ('town', '마을 — school·place·people·transport'), ('stage', '무대 — music·sports·action·body'), ('sky', '밤하늘 — time·feeling')]],
     3, 0.45, 'topic-scenes-land.png')
# 한 장 요약(가로): 후보 6장 + 추천 조합 3장면
grid([('now-night-land.png', '지금(v11)'), ('cand1-landscape-land.png', '1 흐르는 풍경'), ('cand2-topic-land.png', '2 주제별'), ('cand3-stickers-land.png', '3 스티커 판'), ('cand4-notebook-land.png', '4 공책 낙서'),
      ('cand5-reactive-land.png', '5 반응(콤보)'), ('combo-q1-land.png', '★ 추천 1+3 — 1번'), ('combo-q6-land.png', '★ 추천 1+3 — 6번'), ('combo-q10-land.png', '★ 추천 1+3 — 10번')], 3, 0.45, 'overview.png')

# ── 배경 읽기 재기: 카드가 지나는 곳(설명 띠 아래, 작은 창 빼고)에서 종이 카드 몸통(#fffdf7)과 배경의 대비 ──
MET = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '.metric')
meta = json.load(open(os.path.join(MET, 'meta.json')))


def lum(c):
    v = [x / 255 for x in c]
    v = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]


PAPER = lum((0xff, 0xfd, 0xf7))
res = {}
for o in ['land', 'port']:
    m = meta[o]
    mini = m['mini']
    for name in ['now-night', 'cand1-landscape', 'cand2-topic', 'cand3-stickers', 'cand4-notebook', 'cand5-reactive', 'cand5-reactive-wrong', 'combo-q1', 'combo-q6', 'combo-q10']:
        p = os.path.join(MET, f'bgonly-{name}-{o}.png')
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert('RGB')
        W, H = im.size
        px = im.load()
        n = low = 0
        ls, edges = [], 0
        for y in range(int(m['bandH']) + 6, H, 3):
            for x in range(0, W, 3):
                if mini['x'] - 4 <= x <= mini['x'] + mini['w'] + 4 and mini['y'] - 4 <= y <= mini['y'] + mini['h'] + 4:
                    continue
                L = lum(px[x, y])
                cr = (PAPER + 0.05) / (L + 0.05)
                n += 1
                low += cr < 3
                ls.append(cr)
                if x + 3 < W and abs(lum(px[x + 3, y]) - L) > 0.06:
                    edges += 1
        ls.sort()
        res[f'{name}-{o}'] = {'paperContrastMedian': round(ls[len(ls) // 2], 1), 'paperContrastP5': round(ls[len(ls) // 20], 1), 'under3pct': round(100 * low / n, 1), 'edgePct': round(100 * edges / n, 1)}
json.dump(res, open(os.path.join(D, 'metric.json'), 'w'), indent=1, ensure_ascii=False)
for k, v in res.items():
    print(k, v)
