# Build 수정 지침 v11c-ci — CI에서 멈춘 E13 ⑤ 테스트 고치기

작성: 2026-12-02, 코디네이터
대상: Build 서브에이전트 (Opus 5.5) — 새 서브에이전트

## 배경
- v11c 커밋 `fe9c87a`를 푸시했다. Pages 배포는 성공했지만 **CI(46827967488)가 실패**했다.
- 실패: `tests/e2e/e13-playbg.spec.ts:234` "E13 ⑤ 가짜 카메라 › 크게 한 판 → 결과에 축소판·문구 없음, 작게·숨기기 → 있음". `tablet-landscape`·`tablet-portrait` 두 프로젝트에서 각각 약 8.2분 뒤 `Test timeout of 450000ms exceeded`, 오류 줄 `page.evaluate` (243줄, `between` 247줄).
- 로컬 `npm run check`에서는 통과했다고 보고됨(`small-landscape` 58초). 로컬에서 tablet 프로젝트로 돌았는지는 확인 필요.
- 이 테스트는 `build-fix-brief-v11c.md` 수정 때 새로 넣은 것이다. 가짜 카메라엔 손이 없어 문제를 모두 놓치며, 3초마다 자동 일시정지 → [계속하기] → `step(3100)`을 되풀이한다.

## 할 일
1. 원인을 찾는다: `npx playwright test tests/e2e/e13-playbg.spec.ts --project tablet-landscape`(포트는 `E2E_PORT=4192` 등) 로컬 재현, 필요하면 `gh run view 46827967488 --repo eversunk2-tech/english1 --log-failed`(읽기만)로 CI 로그 확인. 자동 일시정지와 `step(3100)`이 맞물려 판이 끝나지 않는 무한 반복인지, 단지 느린지, `page.evaluate`가 멈추는지 가린다. 프로젝트마다 다르게 도는 이유도 적는다.
2. 테스트를 **빠르고 결정적으로** 고친다. 확인하려는 것(spec 12.2 E13 ②: `?camview=large` 가짜 카메라 판 → 결과에 축소판·문구 없음, small·hidden은 있음)은 그대로 지킨다. 방법은 자유(예: 자동 일시정지를 피하는 진행, 결과까지 가는 짧은 길, 반복 횟수·시간 상한을 둔 루프). 테스트 시간 상한을 늘리기만 하는 것은 해결로 치지 않는다.
3. 원인이 **앱 버그**(예: 카메라 모드에서 판이 끝나지 않음)라면 앱은 고치지 말고 멈추고 보고한다.
4. `tests/e2e/e13-playbg.spec.ts`를 세 프로젝트 모두로 돌려 통과·시간을 기록하고, 마지막에 `E2E_PORT=4192 npm run check; echo "EXIT=$?"` 종료 코드 0을 직접 확인(파이프 없이).

## 범위 (엄수)
- 고쳐도 되는 파일: `tests/**`만. `src/**`, `spec.md`, `docs/**`, `review.md` 수정 금지. git 쓰기·npm install·CI 재실행 금지.
- 임시 파일: `/private/tmp/claude-501/-Users-sungchul--claude-spares-spare-ackpGw/a681e206-8442-4a96-9efa-0cd27fdbc5aa/scratchpad/build-v11c-ci`
- 서버는 끈다(8791은 우리 것 아님). 사용자 Chrome 창 사용 금지. 경로 한글 → 항상 따옴표.

## 보고 (한국어, 짧게)
원인(근거), 고친 곳(파일:줄), 프로젝트별 시간, `npm run check` 숫자, 앱 버그 여부.
