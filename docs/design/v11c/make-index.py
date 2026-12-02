# v11c 시안 목록 쪽(Plan 2026-12-02). 사용: python3 docs/design/v11c/make-index.py (compare.py 다음에)
import json, os, html
D = os.path.dirname(os.path.abspath(__file__))
met = json.load(open(os.path.join(D, 'metric.json')))
ov = json.load(open(os.path.join(D, 'overlap.json')))
SC = [('village', '1 해 질 녘 마을', '열기구', '집 창문에 불'), ('undersea', '2 바닷속', '거품(위로)', '산호·해파리 빛'), ('space', '3 우주', '별똥별', '별자리 점 잇기'), ('forest', '4 밤 숲', '반딧불', '나무에 등불'), ('snowpeak', '5 달빛 눈 산', '오로라', '산장·길 등불'),
      ('desert', '6 밤 사막', '연', '텐트 등불·모닥불'), ('fairground', '7 놀이공원', '관람차(돎)', '관람차 칸 불빛'), ('skyisland', '8 하늘 섬', '열기구', '크리스털 빛'), ('garden', '9 밤 정원', '나비', '꽃봉오리가 핌'), ('citynight', '10 도시 밤', '비행선', '빌딩 창문 불')]
m = lambda k: f"{met[k]['median']} / {met[k]['under3pct']}%"
rows = ''.join(f'<tr><td>{n}</td><td>{mv}</td><td>{lt}</td><td>{m(f"{i}-lit0-land")}</td><td>{m(f"{i}-lit10-land")}</td><td>{m(f"{i}-lit10-port")}</td><td><a href="shots/scene-{i}-land.png">가로</a> · <a href="shots/scene-{i}-port.png">세로</a></td></tr>' for i, n, mv, lt in SC)
extra = ''.join(f'<tr><td>{n}</td><td colspan="2">{t}</td><td>—</td><td>{m(k + "-land")}</td><td>{m(k + "-port")}</td><td></td></tr>' for k, n, t in [('village-char10', '② 곰인형 다 칠함(마을)', '캐릭터 = 밝은 면'), ('fairground-char10', '② 토끼인형 다 칠함(놀이공원)', '분홍 = 가장 밝음'), ('stickers10', '① 스티커 10개(20절)', '')])
ovr = ''.join(f'<tr><td>{html.escape(k)}</td><td>{", ".join(("<b>" + x["name"] + "</b> (" + x["info"][2] + ")") if x["word"] else x["name"] for x in v)}</td><td>{sum(x["word"] for x in v)} / {len(v)}</td></tr>' for k, v in ov.items())
def sec(t, img, links=''):
    return f'<section><h2>{html.escape(t)}</h2><a href="{img}"><img loading="lazy" src="{img}" alt="{html.escape(t)}"></a><p>{links}</p></section>'
pv = lambda v: f'<a href="compare/progress-{v}-land.png">가로</a> · <a href="compare/progress-{v}-port.png">세로</a>'
body = ''.join([
    sec('배경 10장면(가로 1180×820, 6번 문제 — ④ 불빛 5개 켜짐)', 'compare/scenes-10-land.png', '세로: <a href="compare/scenes-10-port.png">scenes-10-port.png</a> · 작게/숨기기: <a href="compare/camview-small-hidden-land.png">같은 배경</a>'),
    sec('완성 방식 비교 — ① 스티커 / ② 인형 색칠 / ③ 섞기 / ★ ④ 장면이 살아나기(불 켜기) · 1번·5번·10번·결과(마을, 가로)', 'compare/methods-compare-land.png'),
    sec('★ ④ 마을 — 창문에 불이 하나씩', 'compare/progress-m4-light-village-land.png', pv('m4-light-village')),
    sec('★ ④ 바닷속 — 산호·해파리 빛', 'compare/progress-m4-light-undersea-land.png', pv('m4-light-undersea')),
    sec('★ ④ 우주 — 별자리 점 잇기', 'compare/progress-m4-light-space-land.png', pv('m4-light-space')),
    sec('★ ④ 정원 — 꽃봉오리가 핌(세로)', 'compare/progress-m4-light-garden-port.png', pv('m4-light-garden')),
    sec('② 인형 색칠 — 곰인형(마을)', 'compare/progress-m2-color-village-land.png', pv('m2-color-village')),
    sec('② 인형 색칠 — 펭귄인형(바닷속)', 'compare/progress-m2-color-undersea-land.png', pv('m2-color-undersea')),
    sec('② 인형 색칠 — 로봇인형(우주)', 'compare/progress-m2-color-space-land.png', pv('m2-color-space')),
    sec('③ 섞기(인형 색칠 + 불빛)', 'compare/progress-m3-mix-village-land.png', pv('m3-mix-village')),
    sec('① 스티커(20절, 비교용)', 'compare/progress-m1-stickers-village-land.png', pv('m1-stickers-village')),
])
page = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>v11c 배경 시안 모음</title>
<style>
:root{{--paper:#f3ead8;--paper-2:#fffdf7;--ink:#141414;--yellow:#ffd400}}
body{{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all}}
header{{padding:24px 16px;border-bottom:4px solid var(--ink);background:var(--yellow)}}
h1{{margin:0;font-size:30px;letter-spacing:-.02em}} main{{max-width:1240px;margin:0 auto;padding:16px}}
section{{margin:28px 0;padding:16px;background:var(--paper-2);border:3px solid var(--ink);border-radius:10px;overflow-x:auto}}
h2{{margin:0 0 8px;font-size:20px}} img{{display:block;width:100%;height:auto;border:2px solid var(--ink)}} a{{color:#2b4bff;font-weight:700}}
table{{border-collapse:collapse;font-size:14px}} td,th{{border:1px solid var(--ink);padding:4px 8px;text-align:left;vertical-align:top}} b{{color:#b3261e}}
</style></head><body>
<header><h1>Catch the Word! — v11c 시안: 배경 10장면 + 완성 방식</h1>
<p>spec.md 20절 [v11c 개정 — 사용자 승인 전], 갈림길 14.10. 모두 v11(새 버튼·카메라 "작게"·장갑 손·작은 창) 위. 작은 창 속 교실은 시안용 그림. 배경·인형은 모두 코드(인라인 SVG) — 그림 파일·외부 요청 0, 기존 캐릭터를 닮게 그리지 않은 독자 그림.</p>
<p>원본: <a href="mock-v11c.js">mock-v11c.js</a>(장면·불빛·인형) · capture.cjs · compare.py · make-index.py · <a href="metric.json">metric.json</a> · <a href="overlap.json">overlap.json</a></p></header>
<main>
<section><h2>스티커·그림이 단어 고르기를 헷갈리게 하나 — 그림에 나오는 것 vs 문항 낱말 349개(부록 A 230 + 부록 D 119)</h2>
<p>빨간 굵은 글씨 = 문항 낱말과 같은 것(괄호는 뜻). 배경은 판마다 문제와 상관없이 고르고 판 내내 같으므로 정답 정보는 0이다. 문제는 "정답 순간에 새 그림이 생기는 것"(①)이다 — spec 20.1.</p>
<table><tr><th>무리</th><th>그림에 나오는 것(영어 이름)</th><th>겹침</th></tr>{ovr}</table></section>
<section><h2>배경 읽기 재기 — 카드가 지나는 곳에서 종이 카드 몸통(#fffdf7)과 배경의 대비</h2>
<p>칸마다 "가운데값 / 3:1 미만 비율". 불빛 10개를 다 켠 때가 가장 나쁜 때. 기준(가운데값 ≥ 7:1, 3:1 미만 ≤ 3%, spec 20.1 H5) — 장면 10개는 모두 지킨다. ② 토끼인형을 다 칠하면 3.5%로 넘는다.</p>
<table><tr><th>장면</th><th>움직이는 것</th><th>④ 켜지는 것</th><th>가로 · 불 0개</th><th>가로 · 불 10개</th><th>세로 · 불 10개</th><th>낱장</th></tr>{rows}{extra}</table></section>
{body}
</main></body></html>'''
open(os.path.join(D, 'index.html'), 'w').write(page)
print('ok')
