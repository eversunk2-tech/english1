# Embed 지침 v13 — 버튼 움직임·첫 화면 모션 커밋·푸시

작성: 2026-12-02, 코디네이터
대상: Embed 서브에이전트 (Sonnet)

## 배경
사용자 요청(메뉴 버튼 움직임, 첫 화면 모션그래픽, 프로 디자이너 느낌) → 14.12 "추천대로 승인" → Build M1~M6 → Review 29절 **통과**(반드시 수정 0, 권장 3은 STATUS 선택 과제로).

## 할 일 (프로젝트 루트 `/Users/sungchul/Desktop/play2/영어게임`, 항상 따옴표)
1. `git status` 확인. 커밋할 파일(이것만, 이름을 적어 `git add`):
   - 바뀐 것: `review.md`, `spec.md`, `docs/STATUS.md`, `src/app/App.ts`, `src/app/params.ts`, `src/main.ts`, `src/styles.css`, `src/ui/screens.ts`, `tests/e2e/e11-design.spec.ts`, `tests/unit/params.test.ts`
   - 새 것: `src/motion.css`, `src/ui/motion.ts`, `tests/e2e/e14-motion.spec.ts`, `tests/unit/motion.test.ts`, `docs/design/v13/`, `docs/briefs/plan-brief-v13-motion.md`, `docs/briefs/build-brief-v13-motion.md`, `docs/briefs/review-brief-v13-motion.md`, `docs/briefs/embed-brief-v13.md`
   - 목록 밖 변경이 있으면 멈추고 보고. `docs/design/v13/`에 큰 파일(영상 등)이 있으면 크기를 보고에 적는다(10MB 넘는 파일이 있으면 커밋하지 말고 멈춰 보고).
2. `E2E_PORT=4207 npm run check; echo "EXIT=$?"` 종료 코드 0 직접 확인(파이프 없이). 실패면 커밋하지 말고 보고.
3. 커밋 하나. 제목: "버튼 움직임과 첫 화면 모션그래픽" + 본문 몇 줄(닿는 순간 눌림·튕김, 첫 진입 1초·다음 0.3초, 반복 움직임 5초 뒤 멈춤, 움직임 줄이기 0, Review 29절 통과). 끝에 빈 줄 다음 정확히:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. `git push origin main`(강제 푸시 금지).
5. `CI`·`Deploy to GitHub Pages` 끝까지 기다리기(`gh run watch <id> --repo eversunk2-tech/english1 --exit-status`). **재실행 금지** — 실패하면 원인 줄과 테스트 이름 보고.
6. 배포 성공이면 https://eversunk2-tech.github.io/english1/ 200, 배포 HTML의 JS 파일 이름이 로컬 `npm run build` 결과 `dist/`와 같은지.

## 하지 않는 것
코드·문서 수정, 강제 푸시, 브랜치·태그, 저장소 설정 변경, CI 재실행. 서버를 띄우면 끈다(8791은 우리 것 아님).

## 보고 (한국어, 짧게)
커밋 해시(전체), 파일 수, `npm run check` 종료 코드와 숫자, 푸시, 워크플로별 첫 시도 결과, 배포 확인, 커밋 후 `git status`.
