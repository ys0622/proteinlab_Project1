# 단백픽 (danbaekpick.com)

구글 유입 시험용 정적 사이트. 배경·판정일: `docs/google-new-domain-plan-2026-12-28.md`.

- 만들기: `node sites/danbaekpick/build.mjs` → `dist/`. 구매 버튼까지 보려면 `PREVIEW_BUY=1`.
- 수치는 `app/data/*ProductsData.json`을 그대로 읽는다. 원고(`pages.mjs`)에 숫자를 손으로 적지 않고, 주장이 데이터와 어긋나면 `must()`가 빌드를 멈춘다.
- 원고 규칙: 직접 먹어 본 것처럼 쓰지 않는다. 맛·식감 평가, 근거 없는 효능, 가격은 쓰지 않는다. 페이지마다 그 주제에만 있는 비교를 넣고 같은 문단 틀을 돌려쓰지 않는다.

## 공개 전 확인
1. Scott이 도메인을 사고 화면을 승인했는지
2. `config.mjs`의 `launched: true` → 네이버(robots.txt), 빙(noindex)은 막히고 구글만 열리는지 응답으로 확인
3. `buyLinks: true`는 쿠팡 파트너스에 이 주소를 등록한 뒤에만. 지금 버튼은 proteinlab.kr의 `/api/out/coupang`을 거치므로 subId가 `proteinlab`으로 잡힌다. 따로 세려면 새 subId를 등록해야 한다
