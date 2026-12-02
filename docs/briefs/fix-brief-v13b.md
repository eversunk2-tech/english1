# 수정 지침 v13b — Review 29절 권장 3건 고치기

작성: 2026-12-02, 코디네이터
대상: Plan 몫(spec.md) — Plan 서브에이전트 / Build 몫(코드·테스트) — Build 서브에이전트(Sonnet). 서로 다른 파일만 고치므로 동시에 돈다.

## 배경
- v13(버튼 움직임·첫 화면 모션) 배포(`beebc46`), Review 29절 통과 + 권장 3건. 사용자: "남은 작은 개선점 3가지도 지금 고칠까요?" → **"네, 고쳐줘"**.
- 권장 3건(review.md 29절):
  1. `src/styles.css` 약 795줄: 결과 화면 `#btn-again` 흐르는 빛이 끝없이 돎(v6부터). 5초 쉼 규칙이 시작 화면에만 걸림 → **결과 화면에도 5초 창을 건다**(시작 화면과 같은 규칙: 들어올 때 5초, 결과 화면 안에서 pointerdown·keydown이면 다시 5초, 화면 나가면 정리, 움직임 줄이기면 0, `?test=1`이면 끄고 `&motion=1`일 때만).
  2. `src/ui/motion.ts` 약 58줄: `PRESSABLE`의 `.pause-btn`은 처리기가 `#screens`에만 있어 맞는 요소가 없는 선택자 → 뺀다(코디네이터 판단: 일시정지 버튼은 `:active`만).
  3. `src/motion.css` 약 161줄: 고른 칸 고리가 1.16배로 퍼지며 아래 설명 글을 약 0.2초 덮음 → **1.10배**로.

## Plan 몫 — `spec.md`만
- 22절에 위 세 가지를 반영(결과 화면 5초 창 규칙, 22.5-1 `PRESSABLE` 목록, 고리 퍼짐 1.10), 관련 테스트 줄(E14 등)에 결과 화면 5초 멈춤 검사 한 줄, 15절에 사용자 원문 "네, 고쳐줘"와 내용, 개정 기록 한 줄. 다른 곳은 바꾸지 않는다.

## Build 몫 — `src/styles.css`, `src/motion.css`, `src/ui/motion.ts`, `src/ui/screens.ts`, `tests/**`만
1. 위 1~3을 고친다. 결과 화면 5초 창은 시작 화면이 쓰는 `MotionWindow`·`data-live`/`data-rest`·`--m-play` 방식을 그대로 다시 쓴다(새 방식 만들지 않기).
2. 테스트: E14에 "결과 화면 흐르는 빛이 `?test=1&motion=1`에서 5초 뒤 멈추고, 누르면 다시 움직임" 검사, 움직임 줄이기면 0. `motion.test`에 필요하면 덧붙임. 기존 기대값은 바꾸지 않는다(고리 1.10 관련 기대값이 있으면 그것만).
3. `E2E_PORT=4208 npm run check; echo "EXIT=$?"` 종료 코드 0을 직접 확인(파이프 없이). 숫자 기록.
- 금지: 그 밖의 파일, git 쓰기, npm install. 서버는 끈다(8791은 우리 것 아님). 경로 한글 → 항상 따옴표. 임시 파일: `/private/tmp/claude-501/-Users-sungchul-Desktop-play2-----/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/build-v13b`

## 보고 (한국어, 짧게)
고친 곳(파일:줄), `npm run check` 숫자(Build), 바뀐 절(Plan).
