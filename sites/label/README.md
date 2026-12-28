# 구글 색인 시험 8쪽 (proteinlab.kr/label/*)

2026-12-29 Scott 승인: 새 도메인을 사는 대신 같은 사이트의 새 주소에 올려 구글이 색인하는지 본다. 배경·판정일은 `docs/google-new-domain-plan-2026-12-28.md`.

- 만들기: `node sites/label/build.mjs` → `app/data/labelPages.json` → `app/label/[slug]/route.ts`가 그대로 내보낸다. 배포 전(`predeploy`)에도 자동으로 다시 만든다.
- 점검: `node sites/label/check.mjs [주소]` (봇별 응답·링크·사이트맵)
- 구글만 색인한다: 네이버·다음은 robots.txt, 빙은 머리글로 막고 `/sitemap.xml`에 넣지 않는다. 쪽을 더하면 `googleIndexKeep.json`에도 넣는다.
- 수치는 제품 데이터에서 계산한다. 원고(`pages.mjs`)의 주장이 데이터와 어긋나면 `must()`가 멈춘다(배포 때는 지난번 것을 쓴다).
- 원고 규칙: 먹어 본 것처럼 쓰지 않는다. 맛 평가, 근거 없는 효능, 가격은 쓰지 않는다. 같은 문단 틀을 돌려쓰지 않는다.
