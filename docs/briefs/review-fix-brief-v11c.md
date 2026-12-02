# Review 수정 검증 지침 v11c — "크게"면 결과 축소판 숨김 + 일시정지 중 불 켜짐

작성: 2026-12-02, 코디네이터
대상: Review 서브에이전트 (Sonnet) — Build와 다른 새 서브에이전트

## 배경
- v11c Review 26절 통과 뒤 두 가지를 고쳤다(지침 `docs/briefs/build-fix-brief-v11c.md`):
  1. 사용자 결정("네, 숨기기"): 카메라 "크게"로 한 판이면 결과 화면 축소판·문구를 보이지 않는다(spec 5.8·20.5·12.2 E13 ②).
  2. 코디네이터 판단(26절 권장 1): 켜짐 예약 시각에 놀이 중이 아니면 미뤘다가 놀이로 돌아오면 켠다(spec 20.5 "언제" 줄).
- Build 보고: 고친 파일 `src/app/App.ts`(bgThumb 약 930줄, 켜짐 예약 약 657줄), `tests/e2e/e13-playbg.spec.ts`(E13 ②-2, ⑤ 추가). `npm run check` 통과(단위 270+1, e2e 222). 보류 조건을 "playing 아닐 때 전부(일시정지·카운트다운)"로 잡았다고 함. E13 ⑤는 가짜 카메라 판을 맞힌 0개로 끝까지 감.

## 할 일
1. `git diff -- src/app/App.ts tests/e2e/e13-playbg.spec.ts`로 이번 수정분 확인(26절 이후 바뀐 부분). 다른 파일 변경이 26절 때와 같은지 `git status`.
2. `E2E_PORT=4190 npm run check; echo "EXIT=$?"` 직접(파이프 없이).
3. 검토: 크게 판정이 "그 판을 크게로 했는지" 기준인지(결과 화면에서 고르기가 바뀌어도 꼬이지 않는지), 터치·재생·작게·숨기기는 그대로 보이는지. 켜짐 보류가 켜진 수 = 맞힌 수를 깨지 않는지(보류 중 판 끝·AGAIN·처음으로·카메라 끊김), 보류가 영원히 남지 않는지, 새 판에 넘어가지 않는지. 테스트가 실제로 그 동작을 잡는지.
4. `review.md` 끝에 `## 27. v11c 수정 재검증 (2026-12-02)`, 1절 판정 아래 한 줄 요약.

## 범위
- 고쳐도 되는 파일: `review.md`만. git 쓰기·npm install 금지. 서버는 끈다(8791은 우리 것 아님). 사용자 Chrome 창 사용 금지. 경로 한글 → 항상 따옴표.
- 임시 파일: `/private/tmp/claude-501/-Users-sungchul--claude-spares-spare-ackpGw/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/review-v11c-fix`

## 보고 (한국어, 짧게)
판정, `npm run check` 숫자, 반드시 수정(있으면 파일:줄·이유), 권장.
