# Embed 지침 v12 — 장갑 손 작게·카드 뒤·비침 커밋·푸시

작성: 2026-12-02, 코디네이터
대상: Embed 서브에이전트 (Sonnet)

## 배경
사용자 요청(장갑 손이 너무 큼 → 획기적으로 줄이기, 카드 뒤에, 카드 너머로 비쳐 보이게) → 14.11 "모두 추천대로" + 비침 → Build C1~C3 → Review 28절 **통과**(반드시 수정 0, 권장 1은 Plan이 spec 21.3-1 문장 반영). 
주의: 다른 Plan 서브에이전트가 `docs/design/v13/`와 `docs/briefs/plan-brief-v13-motion.md`를 쓰는 중 — **커밋에 넣지 않는다.**

## 할 일 (프로젝트 루트 `/Users/sungchul/Desktop/play2/영어게임`, 항상 따옴표)
1. `git status` 확인. 커밋할 파일(이것만, 이름을 적어 `git add`):
   - 바뀐 것: `spec.md`, `review.md`, `docs/STATUS.md`, `src/app/App.ts`, `src/app/camView.ts`, `src/config.ts`, `src/render/canvasRenderer.ts`, `src/render/glove.ts`, `tests/unit/camView.test.ts`, `tests/unit/glove.test.ts`
   - 새 것: `tests/unit/ghostContrast.test.ts`, `docs/design/v12/`, `docs/briefs/plan-brief-v12-glove.md`, `docs/briefs/build-brief-v12-glove.md`, `docs/briefs/review-brief-v12-glove.md`, `docs/briefs/embed-brief-v12.md`
   - `src/**`·`tests/**`에 목록 밖 변경이 있으면 멈추고 보고.
2. `E2E_PORT=4202 npm run check; echo "EXIT=$?"` 종료 코드 0 직접 확인(파이프 없이). 실패면 커밋하지 말고 보고.
3. 커밋 하나. 제목: "장갑 손 작게 고정, 카드 뒤에 그리고 카드 너머로 비치게" + 본문 몇 줄(크기 0.06·min(W,H) 고정, 카드 아래 층 + 비침, 판정 불변, Review 28절 통과). 끝에 빈 줄 다음 정확히:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. `git push origin main`(강제 푸시 금지).
5. `CI`·`Deploy to GitHub Pages` 끝까지 기다리기(`gh run watch <id> --repo eversunk2-tech/english1 --exit-status`). **재실행 금지** — 실패하면 원인 줄과 테스트 이름 보고.
6. 배포 성공이면 https://eversunk2-tech.github.io/english1/ 200, 배포 HTML의 JS 파일 이름이 로컬 `npm run build` 결과 `dist/`와 같은지.

## 하지 않는 것
코드·문서 수정, 강제 푸시, 브랜치·태그, 저장소 설정 변경, CI 재실행. 서버를 띄우면 끈다(8791은 우리 것 아님).

## 보고 (한국어, 짧게)
커밋 해시(전체), 파일 수, `npm run check` 종료 코드와 숫자, 푸시, 워크플로별 첫 시도 결과, 배포 확인, 커밋 후 `git status`.
