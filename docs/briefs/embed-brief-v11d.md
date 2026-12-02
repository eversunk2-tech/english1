# Embed 지침 v11d — "크게"여도 결과 축소판 보이기 커밋·푸시

작성: 2026-12-02, 코디네이터
대상: Embed 서브에이전트 (Sonnet)

## 배경
사용자 원문: "카메라 크게 놓고 해도 그림 안 숨기는 걸로 할게. 바로 푸시하고 마무리해줘". 앞 결정 "네, 숨기기"를 되돌리고, 그 때문에 넣었다가 CI(46827967488)에서 시간 초과로 실패한 e2e "E13 ⑤ … 크게 한 판"을 지웠다. 사용자가 바로 푸시를 요청해 Review는 생략했다(코디네이터가 diff 확인, Build `npm run check` 통과 — 단위 270+1, e2e 219).

## 할 일 (프로젝트 루트 `/Users/sungchul/Desktop/play2/영어게임`, 항상 따옴표)
1. `git status` 확인. 커밋할 파일(이것만, 이름을 적어 `git add`): `spec.md`, `src/app/App.ts`, `tests/e2e/e13-playbg.spec.ts`, `docs/STATUS.md`, `docs/briefs/build-fix-brief-v11c-ci.md`, `docs/briefs/fix-brief-v11d-thumb.md`, `docs/briefs/embed-brief-v11d.md`. 목록 밖 변경이 있으면 멈추고 보고.
2. `E2E_PORT=4194 npm run check; echo "EXIT=$?"` 종료 코드 0 직접 확인(파이프 없이). 실패면 커밋하지 말고 보고.
3. 커밋 하나. 제목: "카메라 크게여도 결과 그림 보이기, 멈춘 테스트 정리" + 본문 몇 줄(결정 되돌림, E13 ⑤ 지움 — CI 시간 초과 원인, Review 생략은 사용자 "바로 푸시" 요청). 끝에 빈 줄 다음 정확히:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
4. `git push origin main`(강제 푸시 금지).
5. `CI`·`Deploy to GitHub Pages` 끝까지 기다리기(`gh run watch <id> --repo eversunk2-tech/english1 --exit-status`). **재실행 금지** — 실패하면 원인 줄과 테스트 이름 보고.
6. 배포 성공이면 https://eversunk2-tech.github.io/english1/ 200, 배포 HTML의 JS 파일 이름이 로컬 `npm run build` 결과 `dist/`와 같은지.

## 하지 않는 것
코드·문서 수정, 강제 푸시, 브랜치·태그, 저장소 설정 변경, CI 재실행. 서버를 띄우면 끈다(8791은 우리 것 아님).

## 보고 (한국어, 짧게)
커밋 해시(전체), 파일 수, `npm run check` 종료 코드와 숫자, 푸시, 워크플로별 첫 시도 결과, 배포 확인, 커밋 후 `git status`.
