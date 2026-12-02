# Embed 지침 v11 — 버튼 새 입체 방식 + 카메라 화면 작게 커밋·푸시

작성: 2026-12-02, 코디네이터
대상: Embed 서브에이전트 (Sonnet)

## 배경
사용자 요청(버튼 그림자 받침 없애기, 카메라 화면 아래 구석에 작게) → 14.8 "추천대로 승인" → Build P1~P6 → Review 25절 **통과**(반드시 수정 0건, 권장 3건).
주의: 지금 Plan 서브에이전트가 `spec.md` 20절(배경, 승인 전 개정 중)과 `docs/design/v11c/`를 고치고 있다. `spec.md`는 지금 상태 그대로 커밋에 넣는다(19절 v11 반영 포함). `docs/design/v11c/`와 `plan-brief-v11c-bg10.md`는 넣지 않는다.

## 할 일 (프로젝트 루트 `/Users/sungchul/Desktop/play2/영어게임`, 항상 따옴표)
1. `git status` 확인. 커밋할 파일(이것만, 이름을 적어 `git add`):
   - 바뀐 것: `review.md`, `spec.md`, `src/app/App.ts`, `src/app/params.ts`, `src/config.ts`, `src/platform/storage.ts`, `src/render/canvasRenderer.ts`, `src/styles.css`, `src/ui/screens.ts`, `src/ui/strings.ts`, `tests/e2e/e11-design.spec.ts`, `tests/e2e/e6-layout.spec.ts`, `tests/unit/params.test.ts`, `tests/unit/storage.test.ts`, `tests/unit/strings.test.ts`
   - 새 것: `src/app/camView.ts`, `src/render/glove.ts`, `tests/e2e/e12-camview.spec.ts`, `tests/unit/camView.test.ts`, `tests/unit/glove.test.ts`, `docs/design/v11/`, `docs/design/v11b/`, `docs/briefs/plan-brief-v11-ui.md`, `docs/briefs/build-brief-v11-ui.md`, `docs/briefs/review-brief-v11-ui.md`, `docs/briefs/plan-brief-v11b-bg.md`, `docs/briefs/build-brief-v11b-bg.md`, `docs/briefs/embed-brief-v11.md`
   - `src/**`·`tests/**`에 이 목록 밖의 변경이 있으면 멈추고 보고.
2. `E2E_PORT=4184 npm run check; echo "EXIT=$?"` 종료 코드 0 직접 확인(파이프 없이). 실패면 커밋하지 말고 보고.
3. 커밋 하나. 제목 예: "메뉴 버튼 새 입체 방식, 카메라 화면 작게·크게·숨기기" + 본문 몇 줄(버튼 하드 섀도 → 안쪽 베벨, 카메라 기본 작게 + 장갑 손, Review 25절 통과, spec 20절은 배경 개정 중·승인 전). 끝에 빈 줄 다음 정확히:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. `git push origin main`(강제 푸시 금지).
5. `CI`·`Deploy to GitHub Pages` 끝까지 기다리기(`gh run watch <id> --repo eversunk2-tech/english1 --exit-status`). **재실행 금지** — 실패하면 원인 줄과 테스트 이름 보고.
6. 배포 성공이면 사이트 https://eversunk2-tech.github.io/english1/ 200, 배포 HTML의 JS 파일 이름이 로컬 `dist/`와 같은지 확인(`npm run build`로 dist 만든 뒤 비교).

## 하지 않는 것
코드·문서 수정, 강제 푸시, 브랜치·태그, 저장소 설정 변경, CI 재실행. 서버를 띄우면 끈다(8791은 우리 것 아님).

## 보고 (한국어, 짧게)
커밋 해시(전체), 파일 수, `npm run check` 종료 코드와 숫자, 푸시, 워크플로별 첫 시도 결과, 배포 확인, 커밋 후 `git status`.
