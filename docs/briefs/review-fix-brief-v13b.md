# Review 수정 검증 지침 v13b — Review 29절 권장 3건 반영 확인

작성: 2026-12-02, 코디네이터
대상: Review 서브에이전트 (Sonnet) — Build와 다른 새 서브에이전트

## 배경
- 지침 `docs/briefs/fix-brief-v13b.md`(사용자 "네, 고쳐줘"). spec 22.4·22.5-1·22.5-3·22.6·22.9 E14 ⑦ 반영됨.
- Build 보고: 고친 파일 `src/styles.css`, `src/motion.css`, `src/ui/motion.ts`, `src/ui/screens.ts`(`startMotionWindow(panel)`로 시작·결과 공용), `tests/e2e/e14-motion.spec.ts`(⑧b·⑧c 추가). `npm run check` 통과(단위 289+1, e2e 246).

## 할 일
1. `git status`, `git diff` — 위 파일과 `spec.md`만 바뀌었는지.
2. `E2E_PORT=4209 npm run check; echo "EXIT=$?"` 직접(파이프 없이).
3. 검토: 시작 화면 5초 창이 리팩터 뒤에도 그대로인지(첫 진입·두 번째 진입·다시 5초), 결과 화면 창이 들어올 때 시작·5초 뒤 멈춤·누르면 다시·화면 나가면 정리(AGAIN·처음으로)되는지, 두 화면 타이머가 서로 섞이지 않는지, `?test=1`·움직임 줄이기 규칙, `#btn-camera` 빛은 그대로인지, `PRESSABLE`에서 뺀 뒤 다른 버튼 눌림 그대로인지, 고리 1.10이 설명 글을 덮지 않는지(직접 프레임 확인). spec 22절 문장과 코드가 맞는지.
4. `review.md` 끝에 `## 30. v13b 권장 반영 재검증 (2026-12-02)`, 1절 판정 아래 한 줄 요약.

## 범위
- 고쳐도 되는 파일: `review.md`만. git 쓰기·npm install 금지. 서버는 끈다(8791은 우리 것 아님). 사용자 Chrome 창 사용 금지. 경로 한글 → 항상 따옴표.
- 임시 파일: `/private/tmp/claude-501/-Users-sungchul-Desktop-play2-----/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/review-v13b`

## 보고 (한국어, 짧게)
판정, `npm run check` 숫자, 반드시 수정(있으면 파일:줄·이유), 권장.
