# Review 지침 v13 — 버튼 움직임 + 역동적인 첫 화면

작성: 2026-12-02, 코디네이터
대상: Review 서브에이전트 (Opus 5.5) — Build와 다른 새 서브에이전트

## 배경
- 사용자 요청·결정: `docs/briefs/plan-brief-v13-motion.md` 1절 원문, 14.12 N1~N7 모두 ①("추천대로 승인"). 기준 `spec.md` 22절(22.4 토큰, 22.5 화면별, 22.8 파일, 22.9 테스트 E14, 22.10 M1~M6)과 연결 본문, 시안 `docs/design/v13/`(`demo.html`).
- Build 지침 `docs/briefs/build-brief-v13-motion.md`. Build 보고: `npm run check` 통과(단위 289+1, e2e 240). 직접 확인.
- Build가 spec과 다르게 한 것(타당한지 판정): ① Word! 숨쉬기를 `.accent > .tw`에, ② 5초 쉼을 `--m-play` 변수로(시안 규칙이 덮여 안 멈추던 문제), ③ `#btn-camera` 등장 fill `backwards`, ④ hover 그늘에 `:not(.is-pressed):not(:active)`.
- 코디네이터 판단: 일시정지 버튼(`.pause-btn`, #hud 안)은 `.is-pressed` 대상에서 빼고 지금처럼 `:active` — Plan이 22.5-1을 고치는 중(동시에 spec.md 수정 중일 수 있음, 읽기만).

## 할 일
1. `git status`, `git diff` — 고친 파일이 22.8 + `tests/**` 안인지(`src/app/App.ts`, `src/app/params.ts`, `src/main.ts`, `src/styles.css`, `src/ui/screens.ts`, 새 `src/motion.css`, `src/ui/motion.ts`, 테스트). `src/game/*`, `src/hand/*`, 캔버스 그리기 변경 없음.
2. `E2E_PORT=4205 npm run check; echo "EXIT=$?"` 직접(파이프 없이).
3. 코드 검토
   - 판정·문구·화면 흐름·놀이 화면 불변. START/AGAIN 카드와 고르기 칸의 크기·위치가 움직임 중에도 판정·E6에 영향 없는지(transform이 판정 사각형 재기·v12 START 비침 사각형에 끼어들지 않는지 — 들어오는 연출 중 START 사각형 캐시 시점 포함).
   - 연출 중 0ms부터 누를 수 있는지(pointer-events·opacity 0 요소가 클릭을 막지 않는지).
   - 5초 창: 실제로 멈추는지, pointerdown·keydown으로 다시 시작, 화면 나갈 때 타이머 정리(누수), 두 번째 진입 짧은 연출.
   - iPad Safari 고려: hover는 진짜 마우스에서만(`@media (hover: hover) and (pointer: fine)` 등), 터치 `pointerdown` 즉시 눌림, `pointercancel`·스크롤 시 눌림 해제.
   - `prefers-reduced-motion`이면 v13 움직임 0(색·그늘 상태 표시는 유지), `?test=1`이면 저절로 움직임 끔·`?motion=1`일 때만 켬 — 기존 `?test=1` 규칙과 맞음.
   - 움직이는 속성은 `transform`·`opacity`만, 무거운 filter 없음. 접근성: 제목 글자 나눔 뒤 읽기(aria-label), 포커스 표시, 대비, 장식 카드 `aria-hidden`.
   - 외부 요청 0. v11~v12 회귀(버튼 베벨, 카메라 화면 고르기, 배경, 장갑 손).
4. 직접 화면 확인: scratchpad 빌드로 화면 4종에서 첫 진입 프레임·두 번째 진입·버튼 상태·다른 화면 등장·움직임 줄이기를 찍어 시안과 비교하고 직접 열어 본다.
5. `review.md` 끝에 `## 29. v13 버튼 움직임·첫 화면 모션 검증 (2026-12-02)`, 1절 판정 아래 한 줄 요약.

## 범위
- 고쳐도 되는 파일: `review.md`만. git 쓰기·npm install 금지.
- 임시 파일: `/private/tmp/claude-501/-Users-sungchul-Desktop-play2-----/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/review-v13` (빌드 `--outDir`도 여기).
- 서버 포트 4205 이상, 끝나면 끈다(8791은 우리 것 아님). 사용자 Chrome 창 사용 금지. 경로 한글 → 항상 따옴표.

## 보고 (한국어, 쉬운 말)
판정, `npm run check` 숫자, 반드시 수정(파일:줄·이유·고칠 방법), 권장, Build가 다르게 한 ①~④ 판정, 비교 그림 경로와 소감, 사람 확인 남은 것.
