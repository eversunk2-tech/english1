# v11c 시안 붙이기 + 배경 읽기 재기 + 문항 낱말 겹침표(Plan 2026-12-02)
# 사용: python3 docs/design/v11c/compare.py <capture.cjs가 bgonly-*.png·meta.json을 둔 폴더>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(D, '../../..'))
SH, OUT = os.path.join(D, 'shots'), os.path.join(D, 'compare')
os.makedirs(OUT, exist_ok=True)
FONT = '/System/Library/Fonts/AppleSDGothicNeo.ttc'
f = ImageFont.truetype(FONT, 30, index=6) if os.path.exists(FONT) else ImageFont.load_default()
SCENES = [('village', '1 해 질 녘 마을'), ('undersea', '2 바닷속'), ('space', '3 우주'), ('forest', '4 밤 숲'), ('snowpeak', '5 달빛 눈 산'), ('desert', '6 밤 사막'), ('fairground', '7 놀이공원'), ('skyisland', '8 하늘 섬'), ('garden', '9 밤 정원'), ('citynight', '10 도시 밤')]


def grid(items, cols, scale, out):
    ims = [Image.open(os.path.join(SH, p)).convert('RGB') for p, _ in items]
    ims = [im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS) for im in ims]
    w, h = ims[0].size
    gap, top = 16, 46
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * w + (cols - 1) * gap, rows * (h + top) + (rows - 1) * gap), '#141414')
    d = ImageDraw.Draw(sheet)
    for i, (im, (_, lab)) in enumerate(zip(ims, items)):
        x, y = (i % cols) * (w + gap), (i // cols) * (h + top + gap)
        sheet.paste(im, (x, y + top))
        d.text((x + 8, y + 6), lab, font=f, fill='#ffd400' if lab.startswith('★') else '#fffdf7')
    sheet.save(os.path.join(OUT, out), optimize=True)


for o in ['land', 'port']:
    grid([(f'scene-{i}-{o}.png', n) for i, n in SCENES], 5, 0.34 if o == 'land' else 0.3, f'scenes-10-{o}.png')
    for v, n in [('m1-stickers-village', '① 스티커'), ('m2-color-village', '② 곰인형 색칠'), ('m2-color-undersea', '② 펭귄인형 색칠'), ('m2-color-space', '② 로봇인형 색칠'), ('m3-mix-village', '③ 섞기(색칠+불빛)'),
                 ('m4-light-village', '★ ④ 마을 — 창문 불'), ('m4-light-undersea', '★ ④ 바닷속 — 산호·해파리 빛'), ('m4-light-space', '★ ④ 우주 — 별자리 잇기'), ('m4-light-garden', '★ ④ 정원 — 꽃 피기')]:
        grid([(f'{v}-q1-{o}.png', f'{n} · 1번'), (f'{v}-q5-{o}.png', '5번(4개)'), (f'{v}-q10-{o}.png', '10번(완성)'), (f'{v}-result-{o}.png', '결과')], 4, 0.4 if o == 'land' else 0.34, f'progress-{v}-{o}.png')
grid([(f'{v}-{q}-land.png', f'{n} · {t}') for v, n in [('m1-stickers-village', '① 스티커'), ('m2-color-village', '② 인형 색칠'), ('m3-mix-village', '③ 섞기'), ('m4-light-village', '★ ④ 불 켜기')] for q, t in [('q1', '1번'), ('q5', '5번'), ('q10', '10번'), ('result', '결과')]], 4, 0.3, 'methods-compare-land.png')
grid([('scene-village-land.png', '작게(작은 창)'), ('scene-village-hidden-land.png', '숨기기(같은 배경)')], 2, 0.45, 'camview-small-hidden-land.png')

# ── 재기 ──
MET = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '.metric')
meta = json.load(open(os.path.join(MET, 'meta.json')))
def lum(c):
    v = [x / 255 for x in c]
    v = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
PAPER = lum((0xff, 0xfd, 0xf7))
res = {}
names = [f'{i}-lit{n}' for i, _ in SCENES for n in (0, 10)] + [f'{s}-char10' for s in ['village', 'undersea', 'space', 'garden', 'fairground']] + ['stickers10']
for o in ['land', 'port']:
    m = meta[o]; mini = m['mini']
    for name in names:
        p = os.path.join(MET, f'bgonly-{name}-{o}.png')
        im = Image.open(p).convert('RGB'); W, H = im.size; px = im.load()
        ls = []
        for y in range(int(m['bandH']) + 6, H, 3):
            for x in range(0, W, 3):
                if mini['x'] - 4 <= x <= mini['x'] + mini['w'] + 4 and mini['y'] - 4 <= y <= mini['y'] + mini['h'] + 4:
                    continue
                ls.append((PAPER + 0.05) / (lum(px[x, y]) + 0.05))
        ls.sort()
        res[f'{name}-{o}'] = {'median': round(ls[len(ls) // 2], 1), 'p5': round(ls[len(ls) // 20], 1), 'under3pct': round(100 * sum(1 for v in ls if v < 3) / len(ls), 1)}
json.dump(res, open(os.path.join(D, 'metric.json'), 'w'), indent=1, ensure_ascii=False)

# ── 문항 낱말 겹침표: 그림에 나오는 것(영어 이름) vs 부록 A·D 낱말 349개 ──
words = {}
for fn in ['questions.json', 'veryhard.json']:
    for q in json.load(open(os.path.join(ROOT, 'src/data', fn)))['questions']:
        words[q['word'].lower()] = (fn[:2], q['topic'], q['ko'])
ITEMS = {
    '① 스티커(20절, 정답 순간 새로 생김)': ['star', 'balloon', 'kite', 'bird', 'rainbow', 'tree', 'house', 'flag', 'flower', 'fireworks'],
    '배경 정지 그림(10장면 전체)': ['moon', 'star', 'hill', 'house', 'roof', 'window', 'tree', 'village', 'sea', 'ocean', 'seaweed', 'coral', 'jellyfish', 'sand', 'rock', 'planet', 'crater', 'space', 'forest', 'lantern', 'mountain', 'snow', 'cabin', 'aurora', 'desert', 'dune', 'cactus', 'tent', 'campfire', 'ferris wheel', 'circus tent', 'island', 'crystal', 'waterfall', 'garden', 'fence', 'hedge', 'flower', 'bud', 'building', 'city', 'road', 'night', 'sky'],
    '움직이는 것(장면마다 하나)': ['hot-air balloon', 'bubble', 'comet', 'firefly', 'aurora', 'kite', 'ferris wheel', 'butterfly', 'blimp'],
    '② 인형 캐릭터': ['bear', 'rabbit', 'penguin', 'robot', 'fox', 'panda'],
    '④ 켜지는 것(새 물건 아님 — 이미 있는 것이 빛남)': ['window', 'coral', 'jellyfish', 'star', 'lantern', 'cabin', 'crystal', 'flower', 'tent'],
}
ov = {k: [{'name': n, 'word': n in words, 'info': words.get(n)} for n in v] for k, v in ITEMS.items()}
json.dump(ov, open(os.path.join(D, 'overlap.json'), 'w'), indent=1, ensure_ascii=False)
for k, v in ov.items():
    print(k, '겹침:', [x['name'] for x in v if x['word']])
for k, v in res.items():
    if k.endswith('land'):
        print(k, v)
