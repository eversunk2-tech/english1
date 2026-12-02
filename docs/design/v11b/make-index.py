# v11b 시안 목록 쪽 만들기(Plan 2026-12-02). 사용: python3 docs/design/v11b/make-index.py (compare.py 다음에)
import json, os, html
D = os.path.dirname(os.path.abspath(__file__))
met = json.load(open(os.path.join(D, 'metric.json')))
NAMES = [('now-night', '지금(v11) 밤색'), ('cand1-landscape', '1 흐르는 풍경'), ('cand2-topic', '2 주제별(집·부엌)'), ('cand3-stickers', '3 스티커 판(6번)'), ('cand4-notebook', '4 공책 낙서'),
         ('cand5-reactive', '5 반응(콤보 순간)'), ('cand5-reactive-wrong', '5 반응(오답 순간)'), ('combo-q1', '★ 1+3 1번'), ('combo-q6', '★ 1+3 6번'), ('combo-q10', '★ 1+3 10번')]
rows = ''.join(f"<tr><td>{n}</td>" + ''.join(f"<td>{met[f'{k}-{o}']['paperContrastMedian']} / {met[f'{k}-{o}']['paperContrastP5']} / {met[f'{k}-{o}']['under3pct']}%</td>" for o in ['land', 'port']) + '</tr>' for k, n in NAMES)
def sec(title, img, links=''):
    return f'<section><h2>{html.escape(title)}</h2><a href="{img}"><img loading="lazy" src="{img}" alt="{html.escape(title)}"></a><p>{links}</p></section>'
def ln(pairs):
    return ' · '.join(f'<a href="{h}">{t}</a>' for t, h in pairs)
shots = lambda base: ln([('가로', f'shots/{base}-land.png'), ('세로', f'shots/{base}-port.png')])
body = ''.join([
    sec('한 장 요약 — 후보 1~5와 추천 조합(1+3)의 세 장면(가로 1180×820)', 'compare/overview.png'),
    sec('후보 모두 · 가로 1180×820', 'compare/all-candidates-land.png', '지금(v11) ' + shots('now-night') + ' | 1 ' + shots('cand1-landscape') + ' | 2 ' + shots('cand2-topic') + ' | 3 ' + shots('cand3-stickers') + ' | 4 ' + shots('cand4-notebook') + ' | 5 ' + shots('cand5-reactive')),
    sec('후보 모두 · 세로 820×1180', 'compare/all-candidates-port.png'),
    sec('★ 추천 1+3 — 1번 문제 / 6번(스티커 5개) / 10번 잡는 순간(완성) / 결과 완성 그림 · 가로', 'compare/combo-steps-land.png', ln([('1번', 'shots/combo-q1-land.png'), ('6번', 'shots/combo-q6-land.png'), ('10번', 'shots/combo-q10-land.png'), ('결과', 'shots/combo-result-land.png'), ('숨기기 1번', 'shots/combo-hidden-q1-land.png')])),
    sec('★ 추천 1+3 — 세로', 'compare/combo-steps-port.png', ln([('1번', 'shots/combo-q1-port.png'), ('6번', 'shots/combo-q6-port.png'), ('10번', 'shots/combo-q10-port.png'), ('결과', 'shots/combo-result-port.png'), ('숨기기 1번', 'shots/combo-hidden-q1-port.png')])),
    sec('2 주제별 배경 — 다섯 장면(15개 주제를 5묶음) · 가로', 'compare/topic-scenes-land.png', ln([(g, f'shots/scene-{g}-land.png') for g in ['forest', 'kitchen', 'town', 'stage', 'sky']]) + ' | 세로 ' + ln([(g, f'shots/scene-{g}-port.png') for g in ['forest', 'kitchen', 'town', 'stage', 'sky']])),
    sec('5 반응하는 배경 — 평소 / 콤보 순간 / 오답 순간 · 가로', 'compare/reactive-states-land.png'),
    sec('5 반응하는 배경 · 세로', 'compare/reactive-states-port.png'),
])
page = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>v11b 배경 시안 모음</title>
<style>
:root{{--paper:#f3ead8;--paper-2:#fffdf7;--ink:#141414;--yellow:#ffd400}}
body{{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 system-ui,-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all}}
header{{padding:24px 16px;border-bottom:4px solid var(--ink);background:var(--yellow)}}
h1{{margin:0;font-size:30px;letter-spacing:-.02em}} main{{max-width:1240px;margin:0 auto;padding:16px}}
section{{margin:28px 0;padding:16px;background:var(--paper-2);border:3px solid var(--ink);border-radius:10px;overflow-x:auto}}
h2{{margin:0 0 8px;font-size:20px}} img{{display:block;width:100%;height:auto;border:2px solid var(--ink)}} a{{color:#2b4bff;font-weight:700}}
table{{border-collapse:collapse;font-size:14px}} td,th{{border:1px solid var(--ink);padding:4px 8px;text-align:left}}
</style></head><body>
<header><h1>Catch the Word! — v11b 시안: 놀이 화면 배경 그림</h1>
<p>spec.md 20절 [추천 — 사용자 승인 전], 갈림길은 14.9. 모두 v11(19절: 새 버튼·카메라 "작게"·장갑 손·왼쪽 아래 작은 창) 위에 그렸다. 작은 창 속 교실은 시안용 그림(실제 영상 아님). 배경 그림은 모두 코드(인라인 SVG·CSS) — 그림 파일·외부 요청 0.</p>
<p>원본: <a href="mock-bg.js">mock-bg.js</a>(배경 그리기) · <a href="bg.css">bg.css</a>(층·구름 움직임·움직임 줄이기) · capture.cjs(찍기) · compare.py(붙이기·재기) · make-index.py · <a href="metric.json">metric.json</a></p></header>
<main>
<section><h2>배경 읽기 재기 — 카드가 지나는 곳(설명 띠 아래, 작은 창 뺌)에서 종이 카드 몸통(#fffdf7)과 배경의 대비</h2>
<p>칸마다 "가운데값 / 아래 5% / 3:1 미만 비율". 3:1 미만인 곳에서는 카드 경계를 4px 검은 테두리만 만든다.</p>
<table><tr><th>배경</th><th>가로 1180×820</th><th>세로 820×1180</th></tr>{rows}</table></section>
{body}
</main></body></html>'''
open(os.path.join(D, 'index.html'), 'w').write(page)
print('ok')
