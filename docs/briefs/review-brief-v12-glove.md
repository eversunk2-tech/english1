# Review 지침 v12 — 장갑 손 작게(크기 고정) + 카드 뒤 + 카드 너머 비침

작성: 2026-12-02, 코디네이터
대상: Review 서브에이전트 (Opus 5.5) — Build와 다른 새 서브에이전트

## 배경
- 사용자 요청·결정: `docs/briefs/plan-brief-v12-glove.md`(1절 원문, 끝 결정 기록). 기준: `spec.md` 21절과 연결 본문(10·11·12.1·12.4-18·19.3-3), 시안 `docs/design/v12/`.
- Build 지침 `docs/briefs/build-brief-v12-glove.md`. Build 보고: `npm run check` 통과(단위 283+1, e2e 219) — check 뒤 `src/config.ts` 주석 한 줄을 고치고 전체 check는 다시 안 돌림. 직접 확인할 것.
- Build가 spec과 다르게 한 것(타당한지 판정): ① 캔버스 비침을 globalAlpha 0.3 대신 미리 섞은 불투명 색(`mixHex`, 종이·0.7 + 색·0.3)으로 — 두 손 겹친 곳은 나중 손이 위(가장 진한 곳 8.1), ② START 비침은 `destination-in`으로 알파 0.3, ③ `gloveBounds`에 소매 모서리까지, ④ START 사각형을 손 확인 안내 글이 바뀔 때도 다시 잼, ⑤ `mixHex`·`GLOVE_FINGER_W` 내보냄.
- 다른 Plan 서브에이전트가 `docs/design/v13/`에서 일하는 중 — 대상 아님.

## 할 일
1. `git status`, `git diff` — 고친 파일이 21.6 + `tests/**` 안인지(`src/config.ts`, `src/render/glove.ts`, `src/render/canvasRenderer.ts`, `src/app/camView.ts`, `src/app/App.ts`, 테스트 3개). `src/game/*`, `src/hand/*` 변경 없음.
2. `E2E_PORT=4199 npm run check; echo "EXIT=$?"` 직접(파이프 없이).
3. 코드 검토
   - 판정 불변: 판정 점·여유·기준이 v11과 같은지(크기 고정이 판정 좌표를 건드리지 않는지).
   - 크기 고정: 거리와 상관없이 0.06·min(W,H), 회전·손가락 모양 유지, 화면 4종 값.
   - 층: 장갑이 카드 아래·배경과 작은 창 위, 판정 고리·옛 커서·창 속 점 맨 위, 결과 AGAIN은 맨 위. 일시정지·손 확인·3·2·1 화면.
   - 비침: 떨어지는 카드에만, 정답·오답·흐려지는 카드 없음, 글자가 늘 위, 대비 4.5:1 이상(①의 섞은 색 방식이 21.3-1 표의 의도 — "뒤에 있는데 보이는" 옅음, 외곽선 구별 — 를 지키는지 직접 계산), START 비침 `destination-in`이 맨 위 층의 다른 것(판정 고리·창 속 점 등)을 지우지 않는지(그리는 순서).
   - 성능: 새 캔버스 없음, 프레임당 할당·레이아웃 읽기, 겹치는 짝만 다시 그림.
   - 회귀: 카메라 "크게"·터치 옛 커서, v11c 배경·E12·E13, 외부 요청 0, `prefers-reduced-motion`.
4. 직접 화면 확인: scratchpad 빌드, 재생 모드로 화면 4종에서 편 손·쥔 손·두 손·반쯤 걸침·글자 위·START·결과 AGAIN·일시정지, 시안과 비교, 직접 열어 본다.
5. `review.md` 끝에 `## 28. v12 장갑 손 작게·카드 뒤·비침 검증 (2026-12-02)`, 1절 판정 아래 한 줄 요약.

## 범위
- 고쳐도 되는 파일: `review.md`만. git 쓰기·npm install 금지.
- 임시 파일: `/private/tmp/claude-501/-Users-sungchul-Desktop-play2-----/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/review-v12` (빌드 `--outDir`도 여기).
- 서버 포트 4199 이상, 끝나면 끈다(8791은 우리 것 아님). 사용자 Chrome 창 사용 금지. 경로 한글 → 항상 따옴표.

## 보고 (한국어, 쉬운 말)
판정, `npm run check` 숫자, 반드시 수정(파일:줄·이유·고칠 방법), 권장, Build가 다르게 한 ①~⑤ 판정, 비교 그림 경로와 소감, 사람 확인 남은 것.
