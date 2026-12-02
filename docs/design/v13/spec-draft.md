# v13 spec 초안 — 버튼 움직임 + 시작 화면 모션그래픽 + 화면 들어오기

> **옮김(2026-12-02)**: 사용자 "추천대로 승인"(14.12 N1~N7 모두 ①) 뒤 Plan이 이 초안을 `spec.md`에 옮겼다 — 22절(승인 표시, ① 값만), 14.12(결정됨), 15절, 개정 기록, 부록 C, 본문 연결. 사람 확인 번호는 **12.4-19**(v12가 18을 씀), E 검사는 **E14**(빈 번호). **기준은 이제 `spec.md` 22절**이고 이 파일은 기록으로만 남긴다(아래 내용은 승인 전 원문 그대로).

- 작성: 2026-12-02, Plan 서브에이전트(지침 `docs/briefs/plan-brief-v13-motion.md`). 일시정지 → 같은 날 "이어서해줘"로 이어서 씀.
- **이 파일은 spec.md가 아니다.** 다른 Plan이 v12(21절)를 spec.md에 쓰는 중이라, 코디네이터가 나중에 아래 A~D를 spec.md에 옮긴다.
  - A. 맨 위 개정 기록 한 줄 → 아래 "개정 기록 줄"
  - B. 14.12 갈림길 → 아래 "14.12"
  - C. 15절 결정 기록(사용자 원문) → 아래 "15절 줄"
  - D. 새 22절 → 아래 "22. v13 …" 전체, 부록 C 끝 "v13" 줄
- **번호 주의**: v12가 새 E 검사(E14)나 사람 확인 12.4-18을 이미 쓰면, 이 초안의 **E14 → 다음 빈 번호, 12.4-18 → 다음 빈 번호**로 옮길 때 바꾼다(이 초안 안의 번호만 바꾸면 된다).
- 기준 코드: HEAD `3fc4e22`(v11d 배포본). 시안: `docs/design/v13/`(22.13).

---

## 개정 기록 줄 (spec.md 맨 위 "개정 기록"에 덧붙일 것)

- 2026-12-02 **Plan v13(버튼 움직임 + 시작 화면 모션그래픽 + 화면 들어오기) [추천 — 사용자 승인 전]**(지침 `docs/briefs/plan-brief-v13-motion.md`): 새 22절(조사 15곳·진단표·움직임 토큰·버튼 올림/누름/튕김/고른 칸 고리·시작 화면 첫 진입 1초 연출과 다시 들어올 때 0.3초·5초 움직임 창(WCAG 2.2.2)·장식 빈 낱말 카드·제목 글자 나눔·손 확인/일시정지/오류/결과 들어오기·다듬기 2개·테스트 모드에서 움직임 끔(`?motion=1`)·바뀌는 파일·E14 새·E11 덧붙임·사람 확인 18·Build M1~M6), 14.12(갈림길 N1~N7), 15, 부록 C(v13 자료). 시안 `docs/design/v13/`. 본문·17·19·20·21절은 바꾸지 않음. 게임 규칙·판정·문구·배치 식·놀이 화면은 그대로.

## 15절 줄 (결정 기록에 덧붙일 것)

- 2026-12-02 사용자 요청(원문): "그리고 메뉴 버튼에 마우스를 가져가면(태블릿에서는 터치하는 순간) 버튼에 움직임 애니메이션을 주고, 인트로 첫화면도 역동적으로 모션그래픽 느낌으로 구성되도록 해줘. 디자인을 좀더 전문적인 게임 회사에서 인간 프로 디자이너가 만든 것 느낌으로 (관련 레퍼런스 웹들 검색 및 분석하여) 수정해줘" → Plan v13 22절·14.12 [추천 — 사용자 승인 전].
- 2026-12-02 사용자 "일시정지해줘" → v13 Plan 멈춤, 같은 날 "이어서해줘" → 같은 Plan 이어서 씀.
- (Plan 판단, 사용자에게 한 줄로 알림) 반복 움직임은 "들어올 때·누를 때마다 5초"만 돌고 쉰다(N1 ① 추천) — 웹 접근성 기준 WCAG 2.2.2(A 등급: 저절로 5초 넘게 움직이는 것은 멈출 수 있어야 함) 때문. 사용자가 "계속 움직이게"를 고르면 ②.

---

## 14.12 v13(버튼 움직임 + 첫 화면 모션) 사용자 확인 — [추천 — 사용자 승인 전] (22절, 시안 `docs/design/v13/index.html`·`demo.html`)

각 줄 ①이 추천. "추천대로 승인"이면 N1~N7 모두 ①.

| # | 묻는 것 | ① 추천 | ② | ③ |
|---|---|---|---|---|
| N1 | 시작 화면의 **반복 움직임**(떠다니는 카드·망점 원 회전·`Word!` 숨쉬기·카메라 아이콘 셔터·흐르는 빛) | **5초 움직임 창**: 들어올 때와 화면을 누를 때마다 5초 동안 움직이고, 그 뒤 제자리에서 멈춤(WCAG 2.2.2 A 등급을 지킴, 22.5-3) | 계속 움직임(멈추지 않음). 기기의 "동작 줄이기"만 따름 — 게임 앱에 흔하지만 2.2.2 기준에 어긋남 | 계속 움직이고 시작 화면에 "움직임 멈춤" 버튼을 새로 둠(새 문구 필요) |
| N2 | **첫 진입 연출** 길이 | 첫 진입 약 1초(망점 원 → 제목 글자 떨어짐 → `Word!` 쾅 → 고르기 판 차례 → 시작 버튼 톡), **두 번째부터 0.3초** 짧게(22.5-2) | 매번 1초 전체 | 0.5초 간단(글자 나누지 않고 덩어리만 차례로) |
| N3 | **장식 카드**(시작 화면 빈 곳) | 글자 없는 빈 낱말 카드 4장(막대 두 줄 — 낱말·뜻 자리, 하나는 초록 + ✓ = "잡은 카드"), 빈 곳에만(22.5-4) | 없음(망점 원만 움직임) | 장갑 손이 카드를 잡는 장면(v12 장갑 모양이 정해진 뒤 다음 사이클) |
| N4 | **마우스 올림** | 진짜 마우스·트랙패드에서만: 버튼 2~3px 떠오름 + 아래 그늘 깊어짐 + 아이콘 움직임(카메라 셔터·손 흔들기), 고르기 칸은 안쪽 노란 테두리(칸은 움직이지 않음), Hard 별 72° 돎. 손가락 터치에는 올림 없음(22.5-1) | 올림 효과 없음(누름만) | |
| N5 | **누름·놓음** | 손가락이 **닿는 순간**(`pointerdown`) 0.96으로 눌림, 놓으면 1.03 → 1로 튕겨 돌아옴(0.28초) | 지금처럼(`:active`만 — iPad Safari에서는 터치 때 늦거나 안 보일 수 있음, 튕김 없음) | |
| N6 | **다른 화면 들어오기** | 손 확인 안내 스티커 톡·START 카드는 투명도만, 일시정지·오류 창 톡, 결과는 점수 쾅 + 줄 차례(0.2~0.6초). **나가기 연출은 없음**(흐름이 늦어지지 않게), **놀이 중 화면은 그대로**(22.5-6) | 시작 화면만 바꿈 | |
| N7 | **다듬기** 두 가지 | ① 외톨이 어절 줄이기(`text-wrap: balance` — 가로 1180 "…떨어져 / 서요", 1024 "…손으로 / 잡아요!"가 고르게 두 줄로) ② 노란 버튼 위 광택 띠를 각진 네모 → 둥근 알약(같은 흰 50%)(22.5-7) | 지금 그대로 | |

- 문구는 하나도 바뀌지 않는다(갈림길에도 문구 변경 없음, N1 ③만 새 문구가 필요해 추천하지 않음).
- 승인되면 Plan이 22절의 "[추천 — 사용자 승인 전]"을 승인으로 바꾸고, ②③을 근거로만 남기며, 본문 연결(6.2 한 줄, 10절 한 줄, 11절 파일, 12.1·12.2 E14, 12.4-18, 17.7 움직임 줄이기 줄에 "→ 22.6")을 한다(22.10 M0).

---

## 22. v13 — 버튼 움직임 + 시작 화면 모션그래픽 + 화면 들어오기 [추천 — 사용자 승인 전]

- **사용자 요청(원문, 2026-12-02)**:
  > 그리고 메뉴 버튼에 마우스를 가져가면(태블릿에서는 터치하는 순간) 버튼에 움직임 애니메이션을 주고, 인트로 첫화면도 역동적으로 모션그래픽 느낌으로 구성되도록 해줘. 디자인을 좀더 전문적인 게임 회사에서 인간 프로 디자이너가 만든 것 느낌으로 (관련 레퍼런스 웹들 검색 및 분석하여) 수정해줘
- 지침 `docs/briefs/plan-brief-v13-motion.md`. 시안 `docs/design/v13/`(22.13) — `demo.html`을 브라우저로 열면 움직임이 재생된다.
- **바꾸지 않는 것**: 게임 규칙·점수·난이도·문항·손 판정(4절)·판정 여유·좌표 변환·카드 배치 식(5.4)·글자 크기 식·화면 흐름·버튼 수·**모든 문구(글자 하나까지)**·외부 요청 0·v6 색·글꼴·v11 버튼 안쪽 베벨(19.2 — **받침 그림자는 되살리지 않는다**)·v11c 배경(20절)·**놀이 중 화면(설명 띠·카드·손 그림·HUD)**·v12 몫(`src/render/glove.ts`, 놀이 화면 층 — 21절). 모든 id·클래스·`data-*`는 그대로이고 새 클래스만 더한다.
- **판정과 그림이 같아야 하는 상자는 움직이지 않는다**: START·AGAIN 카드(`.grab-card` — `getBoundingClientRect`가 곧 잡기 판정 사각형, 17.5-3·v6b M1)와 고르기 칸(`.seg` — E6가 난이도 4칸 top이 같은지 잼, 17.5 공통)은 자기 `transform`·크기·자리를 바꾸지 않는다. 움직임은 그 **안쪽 아이콘·`::after` 고리**에만 준다.
- 기준 화면: HEAD `3fc4e22`를 scratchpad에 따로 빌드해(포트 4213) 찍었다.

### 22.1 조사 요약 (모두 2026-12-02 열람, 주소는 부록 C 끝 "v13" 줄)

| # | 출처 | 배운 것 | 이 게임에 |
|---|---|---|---|
| 1 | NN/g "Executing UX Animations: Duration and Motion Characteristics"(직접 읽음) | 작은 피드백(체크·토글)은 **약 100ms**, 큰 화면 변화는 200~300ms, 대부분 100~400ms, **500ms 넘으면 끈다고 느낌**. 들어오기는 나가기보다 조금 길게(300 vs 200~250). 기본 이징은 **ease-out**. "**자주 보는 움직임일수록 짧고 약하게**" | 누름 70ms·올림 140ms·고른 칸 고리 320ms·덩어리 들어오기 360ms. 들어오기는 ease-out(quint), 나가기는 없음. 자주 보는 "다시 들어오기"는 짧게(N2) |
| 2 | Emil Kowalski "You don't need animations"(직접 읽음) | 하루에 여러 번 보는 것은 움직임이 오히려 방해(Raycast 예). UI 움직임은 300ms 아래, 목적(피드백·공간 일관·즐거움)을 먼저 정함. 키보드로 자주 하는 동작은 움직이지 않음 | 키보드 포커스 표시는 **움직임 없이 바로**(지금 그대로). 첫 진입만 길게(1초), 두 번째부터 0.3초 |
| 3 | Jakub Krehel "Details that make interfaces feel better — enter animation"(직접 읽음) | 한 덩어리를 통째로 띄우지 말고 **제목·설명·버튼으로 나눠 차례로**(덩어리 사이 지연), 8px 위로 + 투명도. (블러도 쓰지만) | 제목 → 고르기 판 3덩어리(70ms 간격) → 시작 버튼. 블러는 쓰지 않음(태블릿 성능, 17.8) |
| 4 | Josh W. Comeau "Squash and Stretch"(직접 읽음) | 디즈니 12원칙의 첫째. **부풀림·찌그러짐은 은은하게**(과하면 우스움). 상태(hover 동안 유지)보다 **사건(한 번 튕기고 돌아옴)**으로 쓰면 장난스럽다. 움직임 줄이기를 지킴 | 제목 글자가 떨어져 닿을 때 1.12×0.84로 한 번 찌그러짐, 아이콘은 올릴 때 한 번 움직이고 돌아옴(계속 유지 안 함) |
| 5 | Game Developer "How to create immersive game intros"(직접 읽음) | **메인 메뉴는 살아 있어야**(배경·캐릭터·로고의 간단한 트윈), 버튼은 누르면 커졌다 돌아오게, 트윈은 0.2~0.4초 "스냅". **메뉴는 게임과 같은 느낌**을 나눠야 하고 게임 속 트윈·입자를 다시 써도 좋다. 플레이까지 빨리 | 장식 = 놀이의 낱말 카드·초록 ✓·노란 고리를 다시 씀. 연출 중에도 0ms부터 누를 수 있음(기다리게 하지 않음) |
| 6 | Game Developer "Instant game feel: springs explained"(직접 읽음) | 버튼을 스프링으로 누르고, 누름에 찌그러짐, 다시 누르거나 놓으면 **중간에서 바로 이어짐**(끊기지 않음) | 놓을 때 튕김(0.96 → 1.03 → 1). 튕기는 중에 또 누르면 튕김을 바로 지우고 누름으로(22.5-1) |
| 7 | GDC Europe 2012 "Juice It or Lose It"(Jonasson·Purho, GDC Vault — 검색 요약) | "최소 입력에 최대 출력" — 흔들리고 튀고 반응하는 작은 손질이 게임을 더 재미있고 **더 전문적으로** 느끼게 함. 같은 GDC의 반론 "Don't Juice It or Lose It"(과하면 몰입을 깸) | 손맛은 버튼·고르기에 몰아 주고, **화면 흔들림·멈춤은 계속 넣지 않음**(17.2 판단 그대로 — 카드 위치 감각) |
| 8 | Duolingo 블로그 "Shape language: Duolingo's art style"(직접 읽음) | 적은 디테일의 단순한 모양, 리듬 있는 크기 차이, **눈은 움직이는 것을 먼저 봄**(움직이는 아이콘이 더 오래 시선을 잡음), 기울인 선으로 시선 유도 | 움직임은 "볼 곳"에만(제목 → 시작 버튼). 장식 카드는 살짝 기울여 제목·판 쪽으로 시선이 모이게 |
| 9 | W3C WCAG 2.2 Understanding 2.2.2 Pause, Stop, Hide(직접 읽음) | **저절로 시작해 5초 넘게 움직이고 다른 내용과 함께 보이는 것**은 멈추거나 숨길 수단이 있어야 함(A 등급). 장식도 해당(꼭 필요한 것이 아니므로). **5초 안에 스스로 멈추면 해당 없음** | 반복 움직임은 5초 움직임 창(N1 ①). 지금의 "흐르는 빛 7초마다 끝없이"도 이 규칙 안으로 |
| 10 | W3C Understanding 2.3.3 Animation from Interactions(검색 요약) | 사용자 동작이 일으키는 꼭 필요하지 않은 움직임은 끌 수 있어야 함(AAA), `prefers-reduced-motion`이 충분한 방법(C39) | 움직임 줄이기면 v13 움직임 0(색·그늘 바뀜만) |
| 11 | CSS-Tricks "Solving Sticky Hover States with @media (hover: hover)"(직접 읽음) | 터치 기기에서 `:hover`가 눌린 뒤 남는 문제 → `@media (hover: hover)` 안에만. 마우스·터치를 함께 쓰는 기기는 테스트 필요 | 올림 효과는 `(hover: hover) and (pointer: fine)` 안에만 |
| 12 | WebKit 버그 138816 ":active behavior for touch depends on the presence of touch event handlers"(검색 요약) | iOS Safari는 터치 때 `:active`가 터치 이벤트 처리기 유무에 따라 다르게 동작 — 믿고 쓰기 어려움, 처리기로 클래스를 붙이는 방법이 흔함 | "터치하는 순간" = `pointerdown`에 `.is-pressed` 클래스(사용자 요청 그대로) |
| 13 | Game UI Database(Edd Coates, 80.lv 소개 — 검색 요약) | 1,300여 게임의 메뉴·화면·영상 참고 모음 — 메인 메뉴는 화면 종류로 걸러 봄 | 원리만 봄(베끼지 않음): 제목 로고가 먼저, 플레이 버튼이 가장 강함, 배경이 살아 있음 |
| 14 | "AI가 만든 듯한 디자인" 글들(dev.to "AI purple problem", uxdesign.cc "AI design isn't ugly, it's fluent" — 검색 요약) | AI 티 = 평균값으로 돌아감: 보라 그라데이션·기본 글꼴·가운데 대칭·같은 간격 카드 3개·유리 효과. 처방 = 미리 정한 규칙(글자 크기 단계·간격·하나의 주인공)과 **일부러 고른 개성** | 17절이 이미 피함(종이·잉크·원색, 비대칭). v13은 "움직임의 AI 티"를 피함(아래) |
| 15 | Material Design 3 motion(검색 요약 — 공식 쪽 직접 못 읽음) | 들어오는 것은 감속(emphasized decelerate `cubic-bezier(0.05,0.7,0.1,1)`), 나가는 것은 가속 | 들어오기 이징 = 비슷한 감속 곡선 `cubic-bezier(0.22,1,0.36,1)` |

**"AI가 만든 듯한" 움직임 vs "사람 프로가 만든" 움직임 — 이 게임의 판단 기준**

| AI 티(피함) | 사람 프로(따름) |
|---|---|
| 모든 것이 한꺼번에 같은 페이드, 또는 아무 연출 없이 "툭" | **위계 순서**: 배경 → 주인공(제목) → 고를 것 → **마지막에 시작 버튼이 "톡"**(눈이 따라갈 길) |
| 모든 움직임이 같은 시간·같은 `ease` | 동작마다 다른 시간·이징: 들어오기 = 감속, 튕김 = 넘침, 반복 = 사인 곡선(22.4) |
| 올리면 무조건 `scale(1.05)` + 그림자 커짐 | 버튼 성격대로: 큰 버튼은 3px·보조는 2px 떠오름, 아이콘마다 다른 몸짓(셔터·손 흔들기·별 돌기) |
| 뜻 없는 입자·물결이 끝없이 | **게임 속 말을 다시 씀**(빈 낱말 카드·초록 ✓·노란 고리), 5초 뒤 쉼 |
| 판정 상자까지 흔들어 "눌러도 안 되는" 순간 | 판정 상자(START·고르기 칸)는 그대로 — 기능이 먼저 |
| 자주 보는 화면도 매번 긴 연출 | 첫 진입만 1초, 다시 올 때 0.3초 |
| 손가락을 뗄 때(click) 반응 | 손가락이 **닿는 순간** 반응(`pointerdown`) |
| 움직임 줄이기 무시 | 움직임 줄이기면 v13 움직임 0 |

### 22.2 지금 화면 진단 (움직임·마감 12항목, 각 0~2점 — 17.1과 같은 방식, 지금 화면 `docs/design/v13/shots/now-*`)

| # | 항목 | 지금 | 근거 | 목표 |
|---|---|---|---|---|
| 1 | 첫인상(들어오는 연출) | 0 | 시작 화면이 0ms에 한 번에 나타나고 멈춰 있음 | 2 |
| 2 | 누를 수 있다는 예고(마우스 올림) | 0 | 마우스를 올려도 커서만 바뀜(`now-btn-1-hover`) | 2 |
| 3 | 누름 손맛(태블릿 터치 순간) | 1 | `:active` 0.96은 있으나 iPad Safari 터치에서 늦거나 안 보일 수 있음(22.1-12), 놓을 때 반동 없음 | 2 |
| 4 | 고른 칸 바뀜 | 1 | 색만 바로 바뀜(대비 규칙 R1 때문에 색 전환 없음 — 그 규칙은 지킴) | 2 |
| 5 | 화면이 살아 있음 | 0 | 흐르는 빛 하나(7초마다)뿐, 나머지는 정지 | 2 |
| 6 | 빈 곳·키 아트 | 0 | 가로 1180×820에서 위·아래 각 약 160px 빈 종이, 게임 속 물건(카드·손)이 하나도 안 보임 — 설정 폼 같음 | 2 |
| 7 | 화면 전환 | 0 | 모든 화면이 0ms 바꿔 끼움 | 2 |
| 8 | 움직임 체계(토큰) | 1 | 100/160/400ms 세 값과 이징 하나 | 2 |
| 9 | 글줄 다듬기 | 1 | 가로 1180 "…한 걸음 반(1~1.5m) 떨어져 / 서요", 1024 "…단어를 손으로 / 잡아요!" — 외톨이 어절 | 2 |
| 10 | 광택 띠 세부 | 1 | 노란 버튼 위 흰 띠가 각진 네모라 둥근 버튼 안에서 따로 노는 판처럼 보임 | 2 |
| 11 | 아이콘 일관 | 1 | 라벨 넷 중 둘(소리·카메라 화면)만 아이콘 | 1(이번엔 안 함 — 다음 후보) |
| 12 | 접근성(움직임) | 1 | 움직임 줄이기는 지원, 그러나 흐르는 빛이 끝없이 반복(2.2.2 기준 없음) | 2 |
| | **합계** | **7 / 24** | | **23 / 24** |

### 22.3 디자인 방향

- **한 문장**: 종이 포스터 위 스티커들이 **"착, 착, 쾅!" 하고 붙으며** 열리고, 손가락이 닿는 순간 버튼이 눌렸다 튕겨 오른다 — 놀이에서 쓰는 카드·✓·노란 고리가 메뉴에서도 같은 말로 움직인다.
- **원칙**
  - M-a. **판정·재기 상자는 움직이지 않는다** — `.grab-card`·`.seg`는 안쪽·`::after`만.
  - M-b. **누를 수 있는 것은 언제나 0ms부터** — 연출이 입력을 막지 않는다(`pointer-events`를 끄지 않음).
  - M-c. **`transform`·`opacity`만 움직인다** — `filter`·`blur`·`box-shadow` 애니메이션·레이아웃 속성 애니메이션 없음(그늘 깊이 바뀜은 짧은 `transition`만, 지금도 있음).
  - M-d. **놀이 중 화면은 0** — v13 규칙은 시작·손 확인·일시정지·오류·결과 화면 선택자 안에만. 놀이 fps에 영향 0.
  - M-e. **자주 보는 것은 짧게** — 첫 진입 1초, 두 번째부터 0.3초. 키보드 포커스는 움직임 없음.
  - M-f. **5초 뒤 쉼**(N1 ①) — 반복 움직임은 들어올 때와 누를 때마다 5초.
  - M-g. **움직임 줄이기 = v13 움직임 0** — 색·그늘·고리 표시는 그대로(상태는 보임).
  - M-h. **나가기 연출 없음** — 화면 바뀜이 늦어지지 않는다(손 인식 흐름·테스트 시간 그대로).

### 22.4 움직임 토큰 (`src/motion.css` `:root` — 시안 `docs/design/v13/v13.css` 맨 위와 같음)

| 토큰 | 값 | 쓰는 곳 | 근거 |
|---|---|---|---|
| `--m-press` | 70ms ease-out | 누르는 순간 0.96 | NN/g 작은 피드백 약 100ms, 손가락 닿는 순간 바로(22.1-1·12) — 100보다 짧게 해 "바로" |
| `--m-hover` | 140ms `--ease-out-quint` | 마우스 올림 떠오름·그늘 | 올림 150~200ms 관례, 자주 보므로 짧게 |
| `--m-release` | 280ms(0.96 → 1.03 → 0.995 → 1) | 놓을 때 튕김 | 게임 버튼 트윈 0.2~0.4초(22.1-5), 스프링 느낌(22.1-6) |
| `--m-pick` | 320ms `--ease-out-quint` | 고른 칸 노란 고리 퍼짐(0.92 → 1.16, 투명도 1 → 0) | 200~300ms대 상태 바뀜 |
| `--m-enter` / `--m-stagger` | 360ms / 70ms | 시작 화면 덩어리 들어오기 / 덩어리 사이 | 들어오기 300ms 안팎(22.1-1), 덩어리 차례(22.1-3) |
| `--m-enter-short` | 220ms(위로 8px) | 두 번째부터 다시 들어올 때 | 자주 보는 것은 짧게(22.1-1·2) |
| `--m-letter` / `--m-letter-stagger` | 300ms / 28ms | 제목 글자 떨어짐 | 글자 8개 × 28 = 224ms 안에 모두 출발 |
| `--ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | 들어오기·올림·고리 | 감속(22.1-1·15) |
| `--ease-pop` | `cubic-bezier(0.34, 1.56, 0.64, 1)`(지금 토큰 그대로) | 스티커 붙이기·망점 원·겨냥 고리 | 넘침 = 스티커 "착" |
| `--ease-in-out-sine` | `cubic-bezier(0.37, 0, 0.63, 1)` | 숨쉬기·떠다니기 반복 | 반복은 양끝이 부드러워야 |
| `--m-lift` / `--m-lift-big` | −2px / −3px | 버튼 떠오름 | 2px 관례(22.1 검색 요약), 큰 버튼은 한 단계 크게 |
| `--m-rise` | 18px(다시 들어올 때 8px, 결과 12px) | 들어오기 거리 | 8px(22.1-3)보다 크게 — 1~2m 떨어진 아이에게 보이게 |
| 움직임 창 | 5000ms | 반복 움직임 | WCAG 2.2.2(22.1-9) |

- 지금 토큰 `--t-fast` 100ms·`--t-mid` 160ms·`--t-pop` 400ms·`--press-scale` 0.96은 그대로(놀이 화면·HUD가 씀).
- 움직임 크기 상한: 회전 ±10°(글자 쾅은 순간 −10°), 크기 0.84~1.25(글자 떨어짐 한 순간), 반복 움직임 8px·3° 이하.

### 22.5 화면별 바뀌는 점

#### 22.5-1 버튼 움직임 (시안 `compare/buttons-now-vs-new.png`)

| 대상 | 마우스 올림(N4, `(hover: hover) and (pointer: fine)` 안에서만) | 누름(N5, `pointerdown` 순간 `.is-pressed`, `:active`도 같은 모양) | 놓음 | 키보드 포커스 |
|---|---|---|---|---|
| `.btn`(보조·노랑: `#btn-touch`·`#btn-home`·`#btn-resume`·`#btn-again`·`#btn-retry`) | `translateY(-2px)` + 아래 그늘 6 → 8px, 140ms. 아이콘 있으면 손 흔들기(−16° → 12° → 0, 420ms, 한 번) | `scale(.96)` + `--press-in`(지금 그대로), 70ms. 노란 버튼은 광택 띠 꺼짐(지금 그대로) | `.is-released` 280ms: 0.96 → 1.03 → 0.995 → 1. **튕기는 중에 다시 누르면 `.is-released`를 바로 지움**(끊김 없이 누름으로) | 지금 그대로(코발트 4px 바깥선, **움직임 없이 바로**) |
| `.btn-big`(`#btn-camera`) | `translateY(-3px)` + 그늘 8 → 10px, 카메라 아이콘 셔터(0.75 → 1.15·−8° → 1, 360ms 한 번) | 같음 | 같음 | 같음 |
| `.seg`(학년·소리·카메라 화면·난이도 칸) | **칸은 움직이지 않음**(E6). 안 고른 칸만 안쪽 흰 테두리 → **노란 3px + 흰 2px 안쪽 테두리**. Hard·Very Hard 별은 72° 돌며 1.15배 | `--press-in`(지금 그대로) — 크기·자리 그대로 | — | 같음 |
| 고른 칸 바뀜(`aria-pressed`가 true가 되는 순간, `.just-picked` 420ms) | — | — | `::after` 고리(노랑 3px + 검정 2px 테 — 종이 위에서도 보이게)가 0.92 → 1.16으로 퍼지며 사라짐 320ms. Hard·Very Hard 별은 −144°·0.4배에서 돌아 들어옴(380ms, 둘째 별 60ms 늦게). 한 줄 설명(`#difficulty-desc`)은 바뀔 때 8px 밀려 들어옴(200ms, `.changed`) | — |
| `.pause-btn`(놀이 중 일시정지) | **바꾸지 않음**(놀이 화면 — M-d) | `.is-pressed`만 붙음(모양은 지금 `:active`와 같음) | 없음 | 그대로 |
| `.grab-card`(START·AGAIN, 손 확인·결과) | 상자 그대로. 안 겨냥일 때 안쪽 노란 5px 테두리(마우스만) | 상자 그대로(`:active` 변화 없음 — v6b M1) | — | 그대로 |
| 겨냥(`.aimed`) | 지금의 `box-shadow` 노란 8px + 검정 3px 고리를 **`::after`로 옮겨** 1.1배·투명에서 1배로 "착" 조여짐(투명도 90ms, 크기 160ms `--ease-pop`). `.grab-card` 자신의 `box-shadow`는 안쪽 베벨만(E11 ⑥ 바깥 그림자 0 그대로) | | | |
| `.word-btn`(복습표 단어) | 바꾸지 않음(글자 링크 모양) | | | |

- **전환 속성**: `.btn`은 `transform`(280ms `--ease-pop` — 올림에서 내려올 때도 살짝 넘침)과 `box-shadow`(100ms)만 전환. 고르기 칸은 지금처럼 `box-shadow`만(배경·글자색 전환 금지 — review 22 R1).
- **누름 클래스 붙이기**(`src/ui/motion.ts` `installPressFeedback(root)`, `Screens` 생성자에서 한 번): `#screens`에 `pointerdown`(캡처) → `closest('.btn, .seg, .pause-btn')`에 `.is-pressed`(그리고 `.is-released` 지움). `window`의 `pointerup`·`pointercancel`·`blur`와 `visibilitychange` → 모든 `.is-pressed`를 지우고 `.btn`이면 `.is-released`(움직임 끔이면 안 붙임)를 300ms. 화면이 바뀌어 요소가 없어져도 문제 없음(요소와 함께 사라짐). `pointerdown` 처리기는 `preventDefault`하지 않는다(클릭·포커스 그대로).
- 고른 칸 바뀜(`.just-picked`)은 `screens.ts`의 각 `onclick`에서 새로 고른 칸에 붙인다(`motion.ts` `pulse(el, 'just-picked', 420)` — 클래스를 지웠다 다시 붙여 연달아 눌러도 다시 재생).

#### 22.5-2 시작 화면 첫 진입 연출 (N2 ①, 시안 `compare/intro-frames-land.png`·`-port.png`, 영상 `video/new-start.gif`)

`#app[data-motion='on'] .screen-start.intro-full`일 때(0 = 화면이 들어온 순간). **모든 요소는 0ms부터 누를 수 있다**(M-b). 끝 모습 = 지금 배치 그대로(E6 48/48, 22.9).

| 시각(ms) | 무엇 | 움직임 |
|---|---|---|
| 0 → 520 | 망점 노란 원(`.screen-start::before`) | 0.35배·−50°·투명 → 1(`--ease-pop`, 넘침) |
| 80 → 600 | 제목 `Catch the` 글자 8개 | 글자마다 28ms 늦게, 위 0.7em에서 떨어져 닿을 때 1.12×0.84로 한 번 찌그러지고 0.97×1.05 → 제자리(300ms) |
| 160 → 660 | 고르기 판 3덩어리(`.options` → `.diff-block` → `.start-actions`) | 70ms 간격, 아래 18px·투명 → 제자리(360ms 감속) |
| 300 → 1030 | 장식 카드 4장(22.5-4) | 90ms 간격, 위 48px·−24° 돌아간 채 떨어져 살짝 넘쳤다 제자리(460ms) |
| 400 → 828 | `Word!` 글자 5개 | 32ms 간격, 2.1배·−10°·투명에서 "쾅"(0.9배·3° → 1.04 → 1, 300ms) |
| 600 → 900 | 부제 스티커 | 1.35배·−8°에서 "착" 붙어 원래 기울기 −1.5°로(300ms) |
| 620 → 920 | `#btn-camera` | 0.88 → 1.05 → 1 "톡"(300ms) — **눈이 마지막에 머무는 곳** |
| 720 / 800 → 1060 | 서는 방법 줄 / 개인정보 상자 | 투명도만(260ms) — 읽을 안내는 움직이지 않음 |
| 약 1060 | 끝 | 이후 22.5-3 |

- **두 번째부터**(같은 페이지에서 결과 → 처음으로, 오류 → 처음 등): `.intro-short` — 자식 덩어리가 위로 8px·투명 → 제자리 220ms, 0/40/80ms 차례, 제목·부제는 투명도만. 망점 원·카드는 바로 그 자리. 끝 약 300ms. 첫 진입 여부는 `Screens`가 기억(페이지를 새로 열면 다시 첫 진입).
- `pageshow`(뒤로 가기 bfcache, App.ts 219줄)로 다시 보일 때도 "두 번째부터"로 친다.

#### 22.5-3 살아 있는 화면과 5초 움직임 창 (N1 ①)

- `#app[data-motion='on'] .screen-start[data-live]`일 때만 반복 움직임이 돈다:
  - 망점 원: 48초에 한 바퀴(1초에 7.5° — 5초 동안 약 37°, 망점이 천천히 돌며 인쇄물 무아레 느낌).
  - 장식 카드 4장: 위로 8px·3° 떠다니기(2.2~3.0초 주기, 카드마다 달리 — 같은 박자로 움직이면 기계 같음).
  - `Word!`: 위로 4px·−2° 숨쉬기(1.4초, 왕복).
  - `#btn-camera` 아이콘: 2.4초마다 셔터 한 번(0.78 → 1.12·−8° → 1).
  - 흐르는 빛(지금 `sheen`, 7초 주기·1.2초 지연): 그대로 돌되 아래 "쉼"에서 꺼짐 → 사실상 들어올 때·누를 때마다 1.2초 뒤 한 번.
- **움직임 창**(`src/ui/motion.ts` `MotionWindow`): 시작 화면이 들어올 때 `data-live`를 켜고 5000ms 타이머. 시작 화면 안에서 `pointerdown`·`keydown`이 있으면 타이머를 다시 5000ms로(`data-rest`를 지우고 `data-live`). 타이머가 끝나면 `data-rest`:
  - 원·카드·`Word!`는 `animation-play-state: paused` — **그 자리에서 멈춤**(튀지 않음).
  - 셔터·흐르는 빛은 `animation: none`(꺼짐 — 반짝이는 중간에 멈춰 보이지 않게).
- 화면이 바뀌면(`Screens.set`·`clear`) 타이머를 지운다. 움직임 끔(22.8)·움직임 줄이기면 `data-live`를 아예 켜지 않는다.
- 근거: WCAG 2.2.2 — 5초 안에 스스로 멈추면 "멈춤 수단"이 필요 없다(22.1-9). 누를 때 다시 움직이는 것은 사용자 동작이 일으킨 움직임(2.3.3 — 움직임 줄이기로 끔).

#### 22.5-4 장식 카드 (N3 ①)

- DOM: `start()`가 `section.screen-start`의 **맨 앞 자식**으로 `div.start-deco[aria-hidden=true]` + `i.dc.dc1.y`·`i.dc.dc2.c`·`i.dc.dc3`·`i.dc.dc4.g`(`.g` 안에 ✓ 동그라미용 `b` 하나)를 넣는다. 글자·문항 낱말 없음 — 카드 안은 "낱말 막대(잉크, 높이 20%)"와 "뜻 막대(옅은 잉크, 10%)"뿐(놀이의 정답 카드 두 줄 배치를 닮게, 읽을 것은 없음).
- 모양: 3px 검은 테두리·모서리 10px·안쪽 흰 2px + 아래 안쪽 그늘(버튼과 같은 말 — 바깥 그림자 0). 색 = 종이 / 노랑 / 하늘(`#a8e6ff`, 난이도 칩 Normal 색) / 초록 + 노란 ✓ 동그라미(정답 카드와 같은 말).
- 자리(`vmin`·`vw`·`vh` — 화면 4종에서 빈 곳에만, 글자와 겹치지 않음을 시안 4종으로 확인):
  - 가로: dc1 오른쪽 위(너비 17vmin, 8°), dc2 오른쪽 위 안쪽(11vmin, −10°), dc3 오른쪽 아래(15vmin, −6°), dc4 가운데 아래(12vmin, 12° — 초록 ✓).
  - 세로: dc1 왼쪽 위(13vmin), dc2 위 가운데(10vmin), dc3 오른쪽 아래(14vmin), dc4 왼쪽 아래(10vmin).
- `.start-deco`는 `position: absolute; inset: 0; overflow: hidden; z-index: 0; pointer-events: none` — 화면 밖으로 나가지 않아 E6의 "모든 자식이 창 안"이 그대로 맞고(상자 = 화면), 그리드 칸을 차지하지 않는다. 지금 `.screen-start > * { position: relative; z-index: 1 }` 규칙보다 구체적인 선택자로 덮는다.
- 누르기·읽기 방해 없음: `pointer-events: none`, `aria-hidden`.

#### 22.5-5 제목 글자 나눔

- `h1.title`에 `aria-label="Catch the Word!"`, 안은 낱말마다 `span.tw[aria-hidden=true]`(`white-space: nowrap` — 글자 사이에서 줄이 바뀌지 않음) 안에 글자마다 `span.ch`(`display: inline-block`, `--i` = 순서). `Word!`는 지금처럼 `span.accent` 안(세로 화면 `display: block` 그대로). 낱말 사이 띄어쓰기는 글자 노드 그대로.
- `textContent`는 `Catch the Word!` 그대로 — E1 `toHaveText` 통과. 화면 읽기 프로그램은 `aria-label`을 읽는다(글자 하나씩 읽지 않게).
- 글자마다 inline-block이어도 외곽선·그림자 이음매가 보이지 않음을 시안에서 확인(`new-start-*`). 글자 수 13개.
- 만드는 곳: `src/ui/motion.ts` `titleChars(text)`(순수 — 낱말·글자·강조 여부 배열, 단위 테스트) + `screens.ts`의 지금 `titleParts()`를 이것으로 바꿈.

#### 22.5-6 다른 화면 들어오기 (N6 ①, 시안 `compare/screens-*.png`·`result-frames-*.png`)

모두 `#app[data-motion='on']` 안에서만, 나가기 연출 없음(M-h), 놀이 화면 없음(M-d).

| 화면 | 들어오기 |
|---|---|
| 손 확인 | 안내 스티커(`.hc-text`) 1.2배·−4°에서 "톡"(260ms `--ease-pop`). START 카드는 **투명도만**(160ms — 판정 상자, M-a). 힌트 그대로 |
| 3·2·1 | 그대로 |
| 일시정지·오류 창(`.card-panel`) | 0.94배·투명 → 1(200ms `--ease-pop`) |
| 결과 | 왼쪽 묶음 자식이 아래 12px·투명 → 제자리(300ms, 0/140/180/220/260ms 차례), 큰 점수(`#result-score`)는 0.5배·−6°에서 "쾅"(420ms). 복습표 상자 120ms 뒤 올라옴, 줄은 투명도만 25ms 간격(10줄 → 225ms 안에 모두). AGAIN 카드는 투명도만(160ms). 끝 약 600ms |
| 준비(로딩) | 그대로(스피너가 이미 움직임) |

- 결과 숫자 세기(카운트업)는 **하지 않는다** — 글자가 바뀌는 동안 점수 글자를 읽는 테스트·화면 읽기가 틀린 값을 볼 수 있다.

#### 22.5-7 다듬기 (N7 ①)

1. **외톨이 어절**: `.screen-start .subtitle`, `.stand-hint > span`, `.diff-desc`에 `text-wrap: balance`. 어절 묶음(`keepWords`)은 그대로라 어절 가운데서 끊기지 않는다(E6 그대로). 지원하지 않는 브라우저(Safari 17.4 이하 등)는 지금과 같음.
2. **광택 띠**: `.btn-primary`의 `--gloss-strip`(배경 그라데이션 네모)을 `::before` 둥근 알약(위 5px, 좌우 8px 안쪽, 높이 20%, 흰 50%, `border-radius: 99px`)으로. 배경색은 노랑 그대로(E11 ① 대비 재기 같음), 누르면 알약 꺼짐(지금처럼). `#btn-camera`·`#btn-again`의 `::after`(흐르는 빛)와 겹치지 않음(`::before`는 비어 있던 자리).
- 이번에 하지 않는 것(다음 후보): 라벨 아이콘 맞추기(학년·난이도에도 아이콘 — 진단 11), 결과 화면 키 아트.

### 22.6 접근성

- **움직임 줄이기**(`prefers-reduced-motion: reduce`): v13의 모든 `animation`·`transform`·`transition`(올림·누름 크기·튕김·고리·별·들어오기·반복) 없음. 남는 것 = 색·그늘 바뀜(누름 `--press-in`, 올림 안쪽 노란 테두리, 고른 칸 코발트, 겨냥 고리 — 바로 나타남). JS는 `matchMedia`를 읽어 `.intro-*`·`data-live`·`.is-released`·`.just-picked`를 붙이지 않는다(바뀌면 다시 읽음, 17.7 렌더러와 같은 방식). 장식 카드·나눈 제목은 그 자리에 정지.
- **WCAG 2.2.2**: 반복 움직임은 5초 창(N1 ①). 지금 흐르는 빛도 이 규칙 안으로 들어온다.
- **깜빡임**: 초당 3회 넘는 깜빡임 없음(셔터 2.4초에 1번, 흐르는 빛 7초 주기).
- **대비**: 배경색·글자색은 바뀌지 않는다(애니메이션은 `transform`·`opacity`만). 고른 칸 고리는 노랑 + 검은 테(종이 위 노랑만으로는 약함 — 시안에서 처음에 안 보여 고침). 들어오는 중 투명도가 1보다 작은 순간(최대 0.4초)은 "전환 중"이며 끝 모습의 대비는 모두 17.3 값 그대로.
- **포커스**: `button:focus-visible` 코발트 4px 바깥선 그대로, 움직임 없음. 올림·누름 `transform`은 바깥선과 함께 움직여 어긋나지 않는다.
- **화면 읽기**: 제목은 `aria-label`, 장식은 `aria-hidden`. 새 문구 0.
- **색만으로 구분하지 않기**: 고른 칸 = 색 + 눌린 그늘(지금) + 고리 퍼짐(움직임 — 줄이기면 없음, 앞의 둘은 남음).

### 22.7 성능 (10절 목표 유지)

- 움직이는 속성은 `transform`·`opacity`뿐(합성 단계만). `filter`·`backdrop-filter`·`blur`·`box-shadow` 애니메이션 없음. `will-change`는 쓰지 않는다(브라우저가 애니메이션 동안만 층을 만든다 — 층이 오래 남아 메모리를 쓰지 않게).
- 동시에 움직이는 것: 첫 진입 1초 동안 약 26개(글자 13·덩어리 7·카드 4·원 1·버튼 1), 반복 5초 동안 7개(원·카드 4·`Word!`·아이콘) + 흐르는 빛. 쉬는 중 0.
- **놀이 중 0**: v13 선택자는 `.screen-start`·`.screen-handcheck`·`.screen-paused`·`.screen-error`·`.screen-result`·`.btn`·`.seg`·`.grab-card` 안뿐, 놀이 화면(`playing`)에는 새 애니메이션·새 층 없음. 누름 위임 처리기는 `pointerdown`마다 `closest()` 한 번(놀이 중 터치 입력은 `#stage`·`pointerInput`이 따로 받고, 여기는 클래스만 붙임 — 버튼이 아니면 아무것도 안 함).
- 재 본 값(시안, 맥 Chromium 헤드리스, `perf.json`): 시작 화면 진입 2초 동안 rAF 간격 중앙값 16.7ms, 95% 16.8ms, 33ms 넘는 프레임 0 — CPU 4배 느리게 해도 같음(지금 화면과 같음). 실제 iPad·보급형 안드로이드는 사람 확인(12.4-18 ④).

### 22.8 테스트 모드에서 움직임 끔, 바뀌는 파일

- **`#app[data-motion]`**: App이 화면을 만들 때 정한다. `'on'` = 보통. `'off'` = `?test=1`이면서 `?motion=1`이 없을 때. v13의 **시간에 따라 저절로 움직이는 것**(첫 진입·다시 들어오기·반복·다른 화면 들어오기)은 모두 `#app[data-motion='on']` 선택자 안에 둔다. **사용자 동작에 대한 반응**(올림·누름·튕김·고른 칸 고리·겨냥 고리)은 테스트 모드에서도 켠다(테스트가 그대로 지나가며 확인되게).
  - 이유: E6·E2·E13 등은 화면이 바뀐 바로 뒤 `getBoundingClientRect`로 자리를 잰다. 들어오는 중의 `transform`이 재기를 흔들지 않게 한다. 흐르는 빛(E11 ③)은 v6 것이라 테스트 모드에서도 지금처럼 돈다(쉼 규칙은 `data-rest`가 켜질 때만 — 테스트 모드에서는 `data-live`/`data-rest` 자체가 없음).
  - `?motion=1`은 `?test=1`이 함께 있을 때만 뜻이 있다(보통 주소에서는 언제나 `'on'`) — CLAUDE.md "테스트용 주소 옵션은 `?test=1`이 함께 있을 때만"과 같은 규칙.
- **바뀌는 파일**

| 파일 | 바뀌는 것 |
|---|---|
| `src/motion.css`(새) | 22.4 토큰, 22.5-1~22.5-7 규칙, 22.6 움직임 줄이기 — 시안 `docs/design/v13/v13.css`가 기준이되 선택자에 `#app[data-motion='on']`를 붙여(22.8) 다시 씀. v12가 `src/styles.css`를 고치는 중일 수 있어 **새 파일로 나눔**(겹침 줄임) |
| `src/main.ts` | `import './motion.css'`(지금 `styles.css` import 바로 다음) |
| `src/styles.css` | 22.5-7 ②만: `.btn-primary` 배경을 노랑만으로, `--gloss-strip` 토큰 지움(다른 곳에서 안 쓰면), 누름 때 알약 끄기. (①은 motion.css에) |
| `src/ui/motion.ts`(새) | `titleChars(text)`(순수), `installPressFeedback(root, isOn)`, `pulse(el, cls, ms)`, `MotionWindow`(5000ms, 타이머 함수를 주입받아 단위 테스트), `reducedMotion()` |
| `src/ui/screens.ts` | 생성자에서 `installPressFeedback`. `start()`: 제목 글자 나눔(`aria-label`), `.start-deco` 맨 앞 자식, `intro-full`/`intro-short`(`Screens`의 시작 화면 횟수), `MotionWindow` 시작. 각 고르기 `onclick`에서 `pulse(새 칸, 'just-picked')`, `updateDesc()`에서 `pulse(descEl, 'changed')`. `result()`: 복습표 줄 `--ri`. `set()`·`clear()`에서 움직임 창 멈춤. 문구·id·클래스 그대로 |
| `src/app/params.ts` | `motion: boolean` — `test && q.get('motion') === '1'` |
| `src/app/App.ts` | `this.els.app.dataset.motion = params.test && !params.motion ? 'off' : 'on'`(시작 때 한 번). `pageshow`에서 다시 보일 때 "두 번째부터"(22.5-2) |
| `tests/e2e/e14-motion.spec.ts`(새) | 22.9 |
| `tests/e2e/e11-design.spec.ts` | 22.9 덧붙임 |
| `tests/unit/motion.test.ts`(새), `tests/unit/params.test.ts` | 22.9 |
| `spec.md` | (Plan 몫, 승인 뒤) 6.2·10·11·12.1·12.2·12.4-18·17.7 연결 |

- **바꾸지 않는 것**: `strings.ts`(문구), `src/game/*`, `src/hand/*`, `src/render/*`(v12 몫 포함), `config.ts`, `hud.ts`, `index.html`, 모든 id·`data-*`·기존 클래스.

### 22.9 바뀌는·새 테스트

- **그대로 통과해야 함(기대값 안 바뀜)**: E1(`h1` 글자 — 나눠도 `textContent` 같음), E6(테스트 모드 = 움직임 끔이라 지금과 같은 재기. 장식 상자는 화면 크기라 "모든 자식이 창 안" 그대로 — 시안에 움직임을 켠 채 끝 모습으로 48/48 확인, `capture-meta.json`), E8(`#band-row` 투명도 — 들어오기는 부모 덩어리의 투명도라 이 값 안 바뀜), E11 ①②④⑤⑥ R1 M1(겨냥 고리가 `::after`로 가도 `.grab-card`의 바깥 그림자 0·판정 사각형 그대로), E2·E3·E4·E12·E13.
- **E11 덧붙임**: ③에 "움직임 줄이기면 `?test=1&motion=1`에서도 `document.getAnimations()` 중 v13 애니메이션(이름이 `v13-`로 시작) 0개, `#btn-touch`·`.seg`의 `transitionDuration` 0 그대로" 추가. ⑥에 "마우스를 `#btn-touch`·Hard 칸 위에 올린 상태에서도 바깥 그림자 0" 추가.
- **새 E14(움직임, `?test=1&motion=1`)**:
  1. 첫 진입: `.screen-start.intro-full`, `h1` `aria-label`·`textContent` = `Catch the Word!`, `.title .ch` 13개, `.start-deco[aria-hidden=true] .dc` 4개.
  2. **움직이는 속성은 `transform`·`opacity`뿐**: `document.getAnimations()`의 모든 v13 애니메이션 `effect.getKeyframes()`에 나오는 속성이 `transform`·`opacity`(·`offset`·`easing`·`composite`) 밖에 없음.
  3. **끝 모습 = 움직임 끔 모습**: 1180×820·820×1180에서 `getAnimations().forEach(a => a.finish())` 뒤(반복은 `cancel`) 시작 화면 자식·난이도 칸·`#btn-camera` 사각형이 `?test=1`(끔) 때와 0.5px 안에서 같음.
  4. **0ms부터 누를 수 있음**: 페이지가 뜬 바로 뒤(연출 중) `[data-difficulty="hard"]`를 `page.evaluate`로 `click()` → `aria-pressed=true`.
  5. **고른 칸**: Hard를 누르면 그 칸에 `.just-picked`, 칸 사각형은 누르기 전과 같음(0px), 420ms 뒤 클래스 없음.
  6. **누름**: `#btn-touch` 위에서 `mouse.down()` → 바로 `.is-pressed`(클릭을 기다리지 않음), 120ms 뒤 계산된 `transform`이 `matrix(0.96, 0, 0, 0.96, 0, 0)`; 버튼 밖으로 옮겨 놓으면(`mouse.up()`) `.is-pressed` 없음·`.is-released` 생김, 300ms 뒤 `transform`이 `none`.
  7. **움직임 창**: `page.clock.install()` 뒤 시작 화면 → `data-live`; `clock.runFor(5100)` → `data-rest`, `v13-spin`·`v13-bob` 애니메이션 `playState`가 `paused`; 시작 화면을 한 번 누르면 다시 `data-live`.
  8. **다시 들어오기**: 터치로 한 판 → 결과 → 처음으로 → `.screen-start.intro-short`(`intro-full` 아님).
  9. **겨냥 고리**: 손 확인에서 `.grab-card`에 `aimed`를 붙여도 카드 사각형 그대로, `::after` 투명도 1로 감.
  10. **움직임 줄이기**: `reducedMotion: 'reduce'`면 `intro-*`·`data-live` 없음, v13 애니메이션 0, `#btn-touch`를 눌러도 계산된 `transform`이 `none`.
  11. 외부 요청 0(E1과 같은 감시).
- **단위**: `motion.test.ts` — `titleChars('Catch the Word!')`가 낱말 3개·글자 13개·마지막 낱말만 강조, 글자를 이으면 원문(띄어쓰기 포함)과 같음. `MotionWindow`(가짜 타이머) — 시작 → live, 5000ms → rest, 4999ms에 `poke()` → 9999ms까지 live, `stop()` 뒤 타이머 0. `params.test.ts` — `?motion=1`은 `?test=1`일 때만 `true`.
- 캔버스(놀이)는 바뀌지 않으므로 그리기 테스트 없음.

### 22.10 Build 단계 (사용자 승인 뒤. 각 단계 끝에 `npm run typecheck && npm test`, 마지막에 `npm run check`)

- **누가 하나**: M0 = Plan(승인 반영·본문 연결). **M1~M6 = Build**(Opus 권장 — UI 규칙 변경이 넓음). M7 = 사람 확인. Review는 Build와 따로(UI·움직임 — Opus 권장).
- Build의 수정 범위: 22.8 표의 파일만. `spec.md`·`docs/design/**`·`strings.ts`·`src/game/*`·`src/hand/*`·`src/render/*`·`config.ts`는 고치지 않는다. v12 Build가 같은 때 돌면 `src/styles.css`·`src/ui/screens.ts`·`src/app/App.ts`가 겹칠 수 있다 — **v12 커밋 뒤에 시작**(코디네이터가 순서 정함).

| 단계 | 할 일 | 완료 기준 |
|---|---|---|
| M0 (Plan) | 14.12 결정 반영, 22절 승인 표시, 본문 연결 | spec 갱신 |
| M1 | `params.ts` `motion`, `App.ts` `data-motion`, `motion.ts`(`titleChars`·`MotionWindow`·`pulse`·`reducedMotion`·`installPressFeedback`), 단위 테스트 | 단위 통과 |
| M2 | `motion.css` 토큰 + 버튼 올림·누름·튕김·고른 칸 고리·별·설명 밀림·겨냥 고리(`::after`로 옮김), `screens.ts` 누름 위임·`pulse` | E6·E11 전부 통과, 버튼 상태 스크린샷을 시안 `compare/buttons-now-vs-new.png`와 나란히 |
| M3 | 시작 화면: 제목 글자 나눔·장식 카드·첫 진입/두 번째부터·움직임 창·반복·쉼 | E1·E6·E7·E8 통과, `?test=1&motion=1`로 0·300·600·1000ms 프레임을 시안 `compare/intro-frames-*`와 나란히 |
| M4 | 손 확인·일시정지·오류·결과 들어오기 | E2·E3·E4·E11 M1·E13 통과 |
| M5 | 다듬기(`text-wrap: balance`, 광택 알약) | E6·E11 ① 통과 |
| M6 | 움직임 줄이기 전부, E14 새로, E11 덧붙임 | `npm run check` 전부 통과 |
| M7 (**사람**) | 12.4-18 | Build 완료 조건이 아님 |

### 22.11 사람 확인 — 12.4-18(새, 승인 뒤 12.4에 옮겨 적음)

iPad Safari·안드로이드 Chrome·맥(마우스)에서:
1. 손가락이 **닿는 순간** 버튼이 눌려 보이는지(떼기 전에), 떼면 튕겨 오르는지, 누른 채 손가락을 밀어 내도 눌린 모양이 남지 않는지.
2. iPad에서 버튼을 누른 뒤 **올림 모양(떠오름·노란 테두리)이 남지 않는지**(트랙패드·마우스를 붙인 iPad에서는 올림이 보여야 함).
3. 첫 진입 1초가 "역동적"으로 느껴지는지, 길지 않은지, 결과 → 처음으로가 짧은지(아이들·선생님 반응).
4. `?debug=1` fps가 시작 화면 진입·5초 움직임 동안 떨어지지 않는지, 놀이 중 fps가 v13 전과 같은지(10절).
5. 5초 뒤 멈추는 것이 어색하지 않은지(N1 ①을 고른 경우), 누르면 다시 살아나는지.
6. 기기의 "동작 줄이기"를 켜면 움직임이 모두 멈추고 상태(고른 칸·눌림)는 보이는지.
7. 장식 카드가 낱말 카드로 오해되어 아이들이 누르려 하지 않는지(누를 수 없음 — 반응 없음).
사진·화면 녹화를 남긴다.

### 22.12 사용자 확인 → 14.12

### 22.13 시안 파일 (`docs/design/v13/`) — Plan이 직접 열어 확인함

- `index.html` — 모든 그림·영상을 한 쪽에서(오프라인으로 열림, 외부 요청 0).
- `demo.html` — **움직이는 시안**: 지금 빌드의 시작 화면 DOM + 빌드 CSS + `v13.css` + `mock-v13.js`를 한 파일에. 열면 첫 진입 연출이 재생되고, 고르기 칸·버튼을 눌러 볼 수 있다(게임은 시작 안 함). 아래 오른쪽 "시안 조작"에서 다시 재생·두 번째부터·지금 모습(v13 끄기). file://로 열어 외부 요청 0·오류 0 확인.
- `video/now-vs-new.mp4`(지금 | v13 나란히, 8초), `video/new-start-1180x820.mp4`, `video/new-start.gif` — 실제 재생 녹화(올림·누름·고르기·5초 쉼 포함). 녹화 도구는 Playwright 영상 + 이미 설치된 ffmpeg(새로 설치한 것 없음).
- `compare/` — `compare-start-<land|port>`(지금 vs v13), `intro-frames-<land|port>`(0·150·300·450·600·800·1000·1400ms), `short-frames-*`(다시 들어올 때 0·80·160·300ms), `buttons-now-vs-new`(보통·올림·누름·놓은 뒤 100ms·칸 올림·고른 뒤 110ms·600ms), `screens-*`(손 확인 100ms·겨냥 60ms·겨냥 끝·일시정지 70ms), `result-frames-*`, `start-1024x768`·`start-768x1024`, `start-reduced`(움직임 줄이기).
- `shots/` — 낱장. `capture-meta.json` — 화면 4종 × 학년 3 × 난이도 4 맞춤 재기 **48/48**(스크롤 없음·모든 자식 창 안·난이도 한 줄·높이 ≥ 56·제목 낱말 안에서 줄바꿈 없음), 움직임 줄이기 때 v13 애니메이션 0. `perf.json` — 프레임 간격.
- 원본: `v13.css`(토큰·규칙), `mock-v13.js`(DOM 흉내 — 앱 코드 아님), `capture.cjs`(찍기·녹화), `compare.py`(나란히), `make-demo.cjs`(demo.html 만들기).
- 시안과 Build의 차이: 시안은 테스트 모드 끔(`data-motion`)을 흉내 내지 않고 언제나 움직인다. 시안의 프레임 그림은 Web Animations `currentTime`으로 그 시각에 세워 찍었다(실제 재생은 영상).

---

## 부록 C 끝에 덧붙일 줄 — v13(모두 2026-12-02 열람)

- NN/g "Executing UX Animations: Duration and Motion Characteristics" https://www.nngroup.com/articles/animation-duration/ (직접 읽음)
- Emil Kowalski "You don't need animations" https://emilkowal.ski/ui/you-dont-need-animations (직접 읽음)
- Jakub Krehel "Details that make interfaces feel better" https://jakub.kr/work/enter-animation (직접 읽음)
- Josh W. Comeau "Squash and Stretch" https://www.joshwcomeau.com/animation/squash-and-stretch/ (직접 읽음)
- Game Developer "How to create immersive game intros" https://www.gamedeveloper.com/design/how-to-create-immersive-game-intros (직접 읽음)
- Game Developer "Instant game feel: springs explained" https://www.gamedeveloper.com/game-platforms/instant-game-feel---springs-explained (직접 읽음)
- GDC Vault "Juice It or Lose It"(Jonasson·Purho, GDC Europe 2012) https://gdcvault.com/play/1016487/Juice-It-or-Lose · 반론 "Don't Juice It or Lose It" https://gdcvault.com/play/1020861/Don-t-Juice-It-or (검색 요약)
- Duolingo 블로그 "Shape language: Duolingo's art style" https://blog.duolingo.com/shape-language-duolingos-art-style/ (직접 읽음)
- W3C Understanding SC 2.2.2 Pause, Stop, Hide https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html (직접 읽음)
- W3C Understanding SC 2.3.3 Animation from Interactions https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions (검색 요약)
- CSS-Tricks "Solving Sticky Hover States with @media (hover: hover)" https://css-tricks.com/solving-sticky-hover-states-with-media-hover-hover/ (직접 읽음)
- WebKit 버그 138816 https://bugs.webkit.org/show_bug.cgi?id=138816 (검색 요약)
- 80.lv "UI Artist Created a Database of Games Menus"(Game UI Database) https://80.lv/articles/ui-artist-created-a-database-of-games-menus (검색 요약)
- dev.to "AI purple problem: make your UI unmistakable" https://dev.to/jaainil/ai-purple-problem-make-your-ui-unmistakable-3ono · uxdesign.cc "AI design isn't ugly, it's fluent — and that's the problem" https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c (검색 요약)
- Material Design 3 motion(감속 곡선 값은 2차 자료) https://m3.material.io/styles/motion/overview (검색 요약 — 공식 쪽 직접 못 읽음)
