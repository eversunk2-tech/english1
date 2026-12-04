# Embed 지침 — STATUS 마지막 커밋 기록 커밋·푸시

작성: 2026-12-04, 코디네이터
대상: Embed 서브에이전트 (Sonnet)

## 배경
사용자 "지금까지 규칙과 진행 상황 등을 CLAUDE.md와 docs/STATUS.md에 정리해줘" → STATUS에 `0754c2f` 기록 추가. 사용자 "네, 푸시". 게임 코드 변경 없음.

## 할 일 (프로젝트 루트 `/Users/sungchul/Desktop/play2/영어게임`, 항상 따옴표)
1. `git status --short -uall` 확인. 커밋할 파일(이것만, 이름을 적어 `git add`): `docs/STATUS.md`, `docs/briefs/embed-brief-status-1204.md`. 목록 밖 변경이 있으면 멈추고 보고.
2. `E2E_PORT=4212 npm run check; echo "EXIT=$?"` 종료 코드 0 직접 확인(파이프 없이). 실패면 커밋하지 말고 보고.
3. 커밋 하나. 제목: "진행 상황에 문서 정리 커밋 기록" + 본문 한두 줄. 끝에 빈 줄 다음 정확히:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. `git push origin main`(강제 푸시 금지).
5. `CI`·`Deploy to GitHub Pages` 끝까지 기다리기(`gh run watch <id> --repo eversunk2-tech/english1 --exit-status`). **재실행 금지** — 실패하면 원인 줄과 테스트 이름 보고.
6. 배포 성공이면 https://eversunk2-tech.github.io/english1/ 200, 배포 HTML의 JS 파일 이름이 로컬 `npm run build` 결과 `dist/`와 같은지.

## 하지 않는 것
코드·문서 수정, 강제 푸시, 브랜치·태그, 저장소 설정 변경, CI 재실행. 서버를 띄우면 끈다(8791은 우리 것 아님).

## 보고 (한국어, 짧게)
커밋 해시(전체), 파일 수, `npm run check` 종료 코드와 숫자, 푸시, 워크플로별 첫 시도 결과, 배포 확인, 커밋 후 `git status`.
