# ProteinLab 운영 지침

proteinlab.kr — 단백질 음료·바·요거트·쉐이크 제품 비교 서비스. 이 문서는 이 저장소에서 일하는 Claude가 매번 읽는다. 검증된 사실만 적는다.
작업 이력과 진단 결과는 `.claude/team-brief.md`, 사용자 결정 대기 목록은 `docs/owner-confirm-list.md`를 본다.
**사용자는 Scott이라고 부른다.** Scott이 승인할 것·직접 할 일·요청·오늘 상태는 운영실 페이지(https://claude.ai/artifact/D89GJZzP51Zkg2H7BMYiuW, ArtifactData로 읽고 씀)에 모은다. 새 승인 건은 채팅에만 쓰지 말고 거기에 카드로 넣는다. **채팅에서 한 작업도 끝날 때마다 운영실 `ops/log`(그날 날짜 한 줄)와 해당 `ops/status` 항목을 같이 고친다**(2026-10-26 Scott: 매번 말하지 않아도 되게).
**목표는 `docs/operating-plan.md` 0장 '11/30주 목표'다**(2026-11-08 Scott: 쿠팡 클릭 95·누른 사람 60·사용자 850·네이버 클릭 750·가이드→쿠팡 15%·proteinlab 채널 주문 30줄·수수료 2만 원/주). Scott이 "추가 작업/다음 작업"이라고만 하면 달성률이 가장 낮은 지표를 올릴 일을 백로그에서 골라 묻지 않고 진행하고, 시작할 때 "무엇을/어느 목표를/얼마나" 한 줄로 알린다(디자인 변경·외부 제출은 기존대로 먼저 승인). 고르기 전에 최근 1주 git log로 이미 한 일인지 확인한다.
**일의 기준은 `docs/operating-plan.md`(KPI·매일/매주 리듬·로드맵·백로그·이번 주 계획)다.** 새 요청은 백로그에 넣고 주간 계획에서 고른다. 급한 것(특가 만료·사이트 오류·잘못된 수치/링크)만 바로 한다. 주간 보고는 `docs/weekly/YYYY-MM-DD.md`(정기 주간 점검은 12/29에 없어짐, Scott이 시키면 쓴다).

## 구조
- Next.js 16 App Router, TypeScript, Cloudflare Workers(OpenNext), Windows에서 개발·배포. 빌드는 `next build --webpack`.
- 제품 데이터: `app/data/{drink,bar,shake,yogurt,soymilk,powder,chicken,snack}ProductsData.json` (2026-12-08: 음료 149, 바 125, 쉐이크 152, 요거트 100, 두유 88, 파우더 76, 닭가슴살 23, 과자·시리얼 40, 최신 수는 `productCategoryCounts.json`). 이미지 매핑은 `slugTo*Image.json`, 성분표 원본 이미지는 `public/*-spec/`.
- 카테고리 등록 기준(2026-11-06 Scott 승인, `/methodology` '카테고리별 등록 기준'에 공개): 음료 RTD 1병 단백질 8g 이상 · 바 1개 5g 이상(`BAR_MIN_PROTEIN_G`, 그 전 등록된 5g 미만 9개는 남기고 제품 페이지에 '단백질 보조 간식' 배지) · 쉐이크 1회분 파우치·스틱 10g 이상(통 제품은 파우더) · 요거트 1개 5g 이상 · 파우더 1회 제공량 10g 이상. 기준을 바꾸면 methodology·categories.ts·grade-criteria FAQ를 같이 고친다.
- 두유(`/soymilk`) 등록 기준: 소포장(250mL 이하) 대두 기반 두유 중 1팩 단백질 g 표기 5g 이상(% 표기만 있는 제품·대용량·유단백 혼합 프로틴밀류는 제외). 구간: 고단백 11g 이상(기준치 55g의 20%), 단백질 강화 8~10g, 일반 5~7g(`getSoymilkTier`). 링크는 파트너스 단축 링크를 받아 `coupangUrl`에 넣는다.
- 가이드는 대부분 `app/guides/**`에 있고, 비교 가이드는 `app/guides/product-selection-comparison/*Content.ts`의 config를 공통 템플릿이 렌더링한다. 비교 랜딩은 `app/data/compareLandings.ts`(손으로 쓴 것)와 `app/data/compareLandingsGenerated.ts`(데이터로 만드는 PAIRS·LINES, 맛별 비교 대부분)를 합친 것이다. 같은 slug면 손으로 쓴 쪽이 덮어쓴다 — 새 비교를 넣기 전에 `getAllCompareLandings()`로 두 곳 모두 확인한다(2026-10-29 이미 있는 맛별 5개를 새 페이지로 잘못 보고함).
- 쿠팡 골드박스: `/goldbox`, 상태 확인 `/api/goldbox/health`, 로직은 `app/lib/coupangGoldbox.ts`, 갱신 워크플로우 `.github/workflows/goldbox-refresh.yml`. 파트너스 API 피드(26개 안팎)는 앱 식품 탭 상품을 빠뜨린다(`coverage: confirmed_gap`).
- 골드박스 자동 등록(2026-10-20~): 평일 07:40·주말 08:40(PC를 평일 07:30, 주말 08:00~08:30에 켬. 놓치면 켜질 때 실행) Windows 작업 스케줄러 "ProteinLab Goldbox Daily"가 `scripts/goldbox/run-daily.cmd` → `daily-goldbox.mjs --write`를 실행한다. aside로 웹 골드박스(landingId=3712) 푸드·신선식품 탭을 읽고(앱 식품 탭과 같은 목록), 브랜드·용량·제품명 단어가 모두 맞는 제품만 KV `coupang-goldbox:verified-offers:v1`에 기록한다(배포 불필요). 결과는 `.goldbox-auto/latest.txt`, 로그 `.goldbox-auto/run.log`. "확인 필요" 후보는 등록하지 않는다. PC가 켜져 있어야 돈다. 운영은 자동 등록이 기본이다(2026-11-11 Scott): 확인 필요 후보 수동 대조·골드박스발 신제품 등록은 하지 않고, Scott이 캡처를 보내거나 물어볼 때만 그 건을 반영한다(10/20~11/11 특가 클릭 7·주문 0).
- 편의점 단백질 1+1·2+1 행사 자동 갱신(2026-11-28 Scott 승인, 12/1부터 노출): Windows 작업 "ProteinLab CVS Deals Daily"(이름과 달리 2026-12-29부터 매주 금요일 09:20, 월초에 급하면 직접 실행)가 `scripts/cvs/run-cvs.cmd` → `monthly-cvs.mjs --write`. 작업용 크롬(work-nologin)으로 CU 공식 행사·세븐일레븐 증정할인 목록을 읽고 `scripts/cvs/aliases.json`(편의점 상품명→slug, ignore) 대조표에 있는 것만 KV `cvs-deals:v1`에 쓴다(배포 불필요). 편의점 단백질 가이드 `#cvs-deals`(`ConvenienceStoreDeals`, `app/lib/convenienceDeals.ts`, 페이지 revalidate 300)가 읽고, 말일이 지나거나 값이 없으면 칸이 숨는다. 월초에 목록이 지난달과 똑같으면 쓰지 않는다. 대조표에 없는 이름은 `.cvs-auto/latest.txt` '확인 필요'에만 나오고 등록하지 않는다 — 같은 제품(브랜드·맛·용량)이면 alias, 아니면 ignore에 넣는다. GS25는 웹 목록이 없어 빠진다.
- 네이버 블로그(주소 proteinlab2026): 2026-11-03부터 단백질 전용에서 먹거리·건강 이슈로 넓힌 애드포스트형 블로그 '오늘의 먹거리픽'으로 바꿨다(2026-10-31 Scott 결정, 10월 7일 조회 73·애드포스트 0). 오늘의정보픽과 같은 구조로 하루 10편(09:30~12:30) 시험 11/3~9, 11/10 판정(docs/operating-plan.md 백로그 #11). 집필·발행 목록·발행(blogpilot `D:\네이버 블로그 자동화`)은 모두 블로그 세션 담당이고, 이 저장소에서는 블로그 원고·topics.json을 고치지 않는다. 사이트 링크는 단백질 제품 글에만 넣는다(`scripts/blog/add-utm.mjs`). 10/21~11/2의 단백질 원고 파이프라인은 `scripts/blog/`(README)에 남아 있다.
- 네이버 수집 요청 자동 제출(2026-10-22~): Windows 작업 "ProteinLab Naver Crawl Daily"(평일 07:55·주말 08:55)가 `scripts/naver/run-crawl.cmd` → `crawl-daily.mjs`. `docs/naver-crawl-queue.md` 대기열 → 사이트맵 미제출 주소(비교→가이드→브랜드→제품) 순으로 하루 50건(2026-10-22 관찰 한도, 51번째부터 안내 없이 접수 안 됨). 8건씩 나눠 넣고 요청 내역 맨 위 행으로 접수 확인. 제출 이력 `.naver-crawl/submitted.txt`, 결과 `.naver-crawl/latest.txt`. Aside에서 네이버 로그인이 풀리면 '로그인 필요'로 끝난다.
- 네이버 순위 주간 기록: `python -X utf8 scripts/naver/rank.py [검색어...]` → `docs/naver-rank-log.csv`(2026-11-16부터 작업용 크롬 `work-nologin`에서 `scripts/naver/rank.repl.js`로 DOM 링크를 직접 센 값, 에이전트 크레딧 안 씀. `--dry-run`은 기록 없이 출력). 정기 측정은 없고, 재측정일이 됐거나 Scott이 시키면 잰다. 2026-10-22 기준: 15개 중 7개 노출(블로그는 0).
- 블로그 원고 링크에는 `scripts/blog/add-utm.mjs`로 `utm_source=naver_blog&utm_medium=blog&utm_campaign=<원고ID>`를 붙인다. `middleware.ts`는 2026-10-22부터 utm_ 을 지우지 않는다(지우면 GA4가 캠페인을 못 읽음, 중복은 canonical이 막음). fbclid·gclid 등은 계속 308로 지운다.
- **운영안(2026-12-30부터 일주일 시험, Scott)**: 앱 예약 작업은 Scott이 12/29에 모두 삭제했다(`proteinlab-morning`·`proteinlab-weekly` 포함). 다시 만들지 않는다. 핵심 숫자(쿠팡 클릭·수수료, 방문자)는 운영 도구 방의 통합 점검(매일 09:00)과 통합 보고(월 13:30)가 본다. 순위·AI 인용·색인 같은 깊은 점검은 Scott이 프로틴랩 방에 일을 시켰을 때만 한다. 큰일이 끝나면 `docs/handoff.md`를 고치고 Scott에게 새 방에서 이어가도 된다고 알린다. **모든 일의 목표는 KPI 고점 돌파를 최단기간에**(docs/operating-plan.md '고점 돌파 최단 로드맵'). Windows 작업은 골드박스·네이버 수집(매일)·편의점 행사(금), BlogPilot_Daily(블로그 발행, 다른 세션).
- PC 예약 작업 점검(2026-12-09): Windows 작업은 프로그램이 끝나기만 하면 0x0(성공)이라 '실행됨 ≠ 실제로 함'. `node scripts/ops/routine-check.mjs`가 9개 작업(프로틴랩·블로그·정보픽·케어맵·kdp-tools)의 마지막 실행·결과 파일·처리 건수를 보고 `D:/ops-shared/routine-status.json`에 남긴다(`morning-summary.mjs`가 함께 부름, 다른 프로젝트는 읽기만). 모든 프로젝트 예약 시간표는 `D:/ops-shared/schedule.md`(작업을 더하거나 시간을 바꾸면 같이 고친다).
- 브라우저 배치(2026-10-25 Scott 결정, `docs/browser-accounts.md`): 웨일은 Scott 개인용. 크롬1 프로틴랩(블로그·쓰레드), 크롬2 케어맵, 크롬3 정보픽·@yslee7028, 크롬4 인스타, **Aside는 네이버 서치어드바이저 전용**(수집 요청·주간 지표). 그 밖의 자동화는 크롬(`scripts/browser/chrome-repl.mjs --profile <이름>`, `D:rowser-profiles\<이름>`; 골드박스는 `work-nologin`, 실패 시 Aside). Claude 내장 브라우저에는 계정을 로그인하지 않는다.
- 신규 쉐이크 등록은 `scripts/add-shake.mjs`(사진·성분표를 `inbox/shake/`에 넣고 실행). 다른 카테고리용 스크립트는 없다.
- 신제품은 사진 없이 먼저 등록한다(2026-11-03 Scott): `scripts/intake/run-intake.mjs`→성분표 대조→`register.mjs`(기본은 이미지 맵 `no-image.webp`, `--with-photo`일 때만 자동 사진). 사진이 필요한 제품은 `docs/image-needed.md`와 운영실 photos 표(쿠팡 링크 포함). Scott은 운영실 photos 표의 사진 칸에 Ctrl+V(파일 고르기)로 사진을, 옆 칸에 쿠파스 링크를 넣는다(2026-11-04, 케어맵 방식; photos 문서의 `photo`=asset id, `link`). 가져오기: ArtifactData query photos(out_dir=<작업>/db) → 각 photo id를 Artifact read path=<id>(out_dir=<작업>/assets) → `node scripts/ops/stage-ops-photos.mjs <작업>`. 채팅으로 받은 사진(`<slug>.jpg`)과 링크(`links.txt`: `<slug> <단축 링크>`)도 `inbox/photos/`에 넣고 `node scripts/apply-photos.mjs`(먼저 `--dry-run`). 링크는 지금 상품과 같은 상품일 때만 바꾸고, 끝나면 출력된 slug를 운영실 photos 표에서 done으로 바꾼다. 사진을 적용하기 전에 한 장씩 열어 제품명·맛·용량이 맞는지 본다(12/8 바닐라 제품에 초콜릿 사진, 190mL에 145mL 사진이 올라옴). 리뉴얼처럼 사진은 있지만 포장이 바뀐 제품은 `docs/photo-refresh.json`(slug→이유)에 적고 운영실 photos 표에도 todo로 넣는다(`image-needed.md` '사진 교체 필요'에 나오고, 새 사진을 적용하면 자동으로 빠진다).

## 배포
1. `npx tsc --noEmit -p .` 와 `npx eslint <바꾼 파일>`
2. 로컬 서버가 떠 있으면 먼저 종료한다(`.open-next`가 잠겨 삭제가 실패한다).
3. `rm -rf .open-next` 후 `npm run deploy`를 백그라운드로 실행하고 로그에서 `Current Version ID`를 확인한다. `predeploy`가 `check:assets`를 먼저 돌린다.
4. 라이브 URL을 curl로 확인한다(전파 지연으로 직후 404가 나면 한 번 재시도).
5. `git push origin master`. push하면 `.github/workflows/deploy.yml`이 같은 커밋을 **CI에서 새로 빌드해 다시 배포한다. 로컬 빌드를 덮어쓴다.** CI에는 `.env.local`이 없으므로 워크플로의 `write-public-env.mjs` 단계가 `wrangler.jsonc`의 `NEXT_PUBLIC_*`를 `.env.production`으로 내보낸다. 이 단계가 빠지면 GA4 직접 전송 이벤트와 애드센스가 번들에서 조용히 사라진다(2026-10-06~10-09에 실제로 발생). `predeploy`의 `check-build-env.mjs`가 값이 비면 배포를 막는다. push 후 CI 재배포가 끝나면 라이브 제품 페이지에서 `window.dataLayer`에 `page_view`, `product_detail_view`가 쌓이는지 확인한다. 배포하면 push까지 같이 한다.
   - 로컬 배포를 안 하고 push만 할 때(작업 트리에 다른 세션 변경)는 `node scripts/ops/verify-deploy.mjs <바꾼 경로...>`(백그라운드)가 CI 완료를 기다린 뒤 라이브 제목·설명·canonical·robots·구매 링크 수를 한 번에 확인한다(종료 코드 1이면 확인 필요).
- 커밋은 파일을 하나씩 지정해서 `git add` 한다(`git add -A` 금지). 작업 트리에 내가 만들지 않은 변경(`.claude/settings.local.json`, `app/official-events/EventsClient.tsx`, `public/products.json`, `app/sitemap.ts`의 날짜 변경 등)이 있을 수 있다.
- 커밋 전에 `git fetch origin master`로 어긋남을 확인한다.

- **Cloudflare Workers Paid(월 $5, 2026-12-18 Scott 결제, 6개 사이트 공용 계정)**: 요청당 CPU 30초(`wrangler.jsonc` `limits.cpu_ms`), 요청 월 1천만·KV 읽기 월 1천만·쓰기 월 1백만 포함, 넘으면 종량 과금. 아래 캐시·KV 절약 규칙은 그대로 둔다(과금·속도 때문).
- 엣지 캐시(2026-12-02): 무료 플랜의 요청당 처리 한도 때문에 무거운 페이지가 503(error code 1102)을 냈다. 그래서 `deploy` 스크립트가 `scripts/patch-worker-cache.mjs`로 `.open-next/worker.js` 앞에 Workers Cache API 캐시를 붙인다.
  - 대상: s-maxage/public인 200 HTML·XML. 6시간 캐시한다(12/2 30분→6시간). 골드박스 특가를 HTML에 담는 카테고리 목록 6개(/drinks /bars /shake /yogurt /soymilk /powder)만 30분.
  - 503의 원인은 렌더링(캐시 미스) 때 무료 플랜 CPU 한도 초과(`wrangler tail` outcome `exceededCpu`, 12/2 샘플 60건 중 6건)다. 확인은 `npx wrangler tail proteinlab-v2 --format json`. 요청 사이에 Promise를 공유하는 메모리 캐시를 만들지 않는다(만든 요청이 끊기면 다음 요청이 500).
  - 캐시 키에 빌드 ID가 들어가 배포 때마다 비워진다.
  - 12/7 장애(14:00~17:30, 테스트 40개 중 최대 36개 실패): 목록 한 번에 카드마다 링크 미리 불러오기(?_rsc)와 /api/reviews 요청이 동시에 몰려 exceededCpu → 끊긴 렌더가 인스턴스를 망가뜨림. 링크 기본 prefetch를 끄고(`patches/next+16.4.6.patch` — Next를 올리면 이 패치를 새 버전으로 다시 만든다, 필요한 링크만 `prefetch` 지정) 카드 리뷰 요청을 없애 40개 중 36~39개 정상, 남은 503은 캐시 미스 렌더에서 가끔(다시 부르면 열림). 카드·목록에 요청을 늘리는 코드(카드별 fetch, prefetch 켜기)를 넣지 않는다. 장애 중 연속 배포는 캐시를 계속 비워 더 나빠진다 — 한 번 배포하고 1·5·10분 측정.
  - 응답 헤더 `x-pl-cache: HIT/MISS`로 확인한다.
  - 캐시하지 않는 것: no-store 페이지(/goldbox), 관리자 쿠키가 있는 요청, RSC 요청.
  - KV override를 바꾸면 최대 6시간 늦게 보인다(배포하면 캐시가 비워진다). 월이 바뀔 때 편의점 행사 칸도 최대 6시간 지난달 것이 남을 수 있다.
- KV 무료 한도(하루 읽기 10만·list 1,000·쓰기 1,000, 09:00 KST 초기화 — 12/18 유료 전환으로 월 한도로 바뀜, 아래는 그 전 기록): 11/30·12/1·12/2~3에 읽기가 차서 골드박스·편의점 행사·인기 순위가 사라졌다(사이트는 200). 증상은 `npx wrangler kv key get ... --remote`가 429. 요청 경로에서 KV를 여러 번 읽는 코드를 넣지 않는다 — 12/4 네 번째 초과는 목록을 만들 때 제품 600개가 동시에 목록 키를 따로 읽은 것(새 인스턴스마다 약 800회)이라, 제품 override는 묶음 키 `product-index:override-bundle` 하나로 읽는다(`withProductOverrides`, 처음 만들기·재생성은 `node scripts/kv/build-override-bundle.mjs`, admin 저장·삭제가 함께 고침). 제품별 읽기는 목록 키(`product-index:*`, `review-index:v1`)로 거르고, 7일 인기 순위 재계산은 잠금 키 `popular:views:7d:lock`(2시간)으로 한 인스턴스만 한다(4ea3a691). 골드박스 스크립트는 읽기가 429면 오늘 특가만 쓴다.

## 배포 후 회귀 검사 (이 사이트에서 실제로 터진 것)
- `/drinks /bars /shake /yogurt /products`는 서버 렌더링 HTML에 상품 링크가 전부 있어야 한다: `grep -o 'href="/product/[a-zA-Z0-9-]*"' | sort -u | wc -l` 이 `productCategoryCounts.json`의 음료·바·쉐이크·요거트 수(12/8: 149/125/152/100)와 비슷해야 한다(과거에 정적 빌드가 Suspense fallback으로 빈 목록을 내보냈다). 2026-10-21부터 이 페이지들은 `revalidate = 300`이다. 목록 컴포넌트가 `useSearchParams`·`Suspense`를 쓰지 않게 바꿔(URL 파라미터는 브라우저에서 읽음) 정적 HTML에도 목록 전체가 들어간다. `next build` 후 `.next/server/app/<page>.html`의 제품 링크 수와 `<div hidden id="S:` 0개로 확인한다. 단, OpenNext 캐시 저장소(R2)가 없어 실제로는 매 요청 렌더링이다(`x-nextjs-cache: MISS`).
- 개발 서버(`next dev`)는 이 문제를 숨긴다. 프로덕션 빌드와 라이브 응답으로 확인한다.
- robots 메타 `index, follow`, canonical 자기 참조, `/robots.txt`, `og:image` 존재.
- 쿠팡 링크에 `rel="sponsored"`가 있다.

## 쿠팡·수익 규칙
- 제품의 `coupangUrl`은 (a) `link.coupang.com/a/...` 단축 링크(그대로 사용) 또는 (b) 쿠팡 상품 페이지 URL(`/api/out/coupang`이 딥링크로 변환)이다.
- `link.coupang.com/a/gaIdNRGs2u`는 쿠팡 **홈**으로 가는 공용 폴백이다(실제 구매 링크가 아님). 데이터에서 15개 제품이 이 링크를 쓰고 구매 버튼 대신 '판매 확인 안 됨'으로 보인다(`hasNoPurchasableCoupangLink`). 단, `app/data/productOverrideLocal.json`의 `coupangUrl`이 데이터보다 우선한다(KV override보다도 우선). 이 중 4개(랩노쉬 푸드바·크라운 고단백질바·켈로그 그래놀라바·요플레 블루베리)는 override의 쿠팡 상품이 판매 중이라 버튼이 있다(2026-10-24 확인).
- 링크를 지어내지 않는다. 쿠팡에 없는 제품은 링크 없이 둔다. 일반 검색 URL(`np/search`)은 수익이 나지 않는다. 단, 쿠팡이 옵션을 거부하고 같은 맛 단품도 없는 제품은 파트너스 검색 결과 링크(`link.coupang.com/a/...` → AFFSRP, subid=proteinlab)를 쓴다(2026-11-22 Scott 결정, 11/23 57개 적용, 목록 `docs/coupang-link-audit-2026-11-22.md`).
- **구매 버튼 같은 수익 진입점은 개편하면서 빼지 않는다.**
- 쿠팡파트너스 계정은 케어맵과 공용이다. 쿠팡 보고서 수치는 사이트별로 분리되지 않는다. GA4는 계정(`proteinlab`)만 같고 **속성은 분리**돼 있다(프로틴랩 526849422, 케어맵 531248967, 키즈픽 533061815). 프로틴랩 데이터는 반드시 `proteinlab` 속성에서 본다.
- 구분값(subId)은 모든 구매 링크에서 `proteinlab`이다(2026-10-24 Scott 결정, `getCoupangSubId`, `NEXT_PUBLIC_COUPANG_PARTNERS_SUB_ID`). 그 전에는 카테고리 이름(drink 등)이 들어갔고, 쿠팡파트너스에서 만든 단축 링크 364개는 subId가 비어 있었다. 지금은 단축 링크도 `app/data/coupangShortLinkTargets.json`(단축 코드→상품 번호)으로 `/api/out/coupang?short=<코드>`를 거쳐 subId=proteinlab 딥링크를 새로 만들고, 실패하면 원래 단축 링크로 보낸다. 새 단축 링크를 넣으면 `python -X utf8 scripts/coupang/resolve-short-links.py`를 돌린다. `AF2667911`은 subId가 아니라 계정 ID(lptag, 케어맵과 같음)다.
- 쿠팡은 **마이 페이지 → 채널 아이디 관리**에 등록된 subId(영문·숫자 8~20자, 밑줄 불가)만 리포트·API에 남기고, 나머지는 빈값으로 합친다. 2026-10-28 등록: proteinlab·threadsliving(쓰레드 생활)·instaseason(인스타). 기존 caremap7028·naverblog·ProteinLabThreads. 새 subId를 쓰기 전에 먼저 등록한다(등록은 본인 인증 필요, Scott이 인증하면 크롬5에서 Claude가 추가 가능).
- 골드박스 API는 두 사이트가 같은 키를 쓰므로 호출량 한도를 공유한다. 케어맵과 코드를 합치지 않는다.

## ⚠ 쿠팡 파트너스 API 한도 (공용 계정, 2026-11-22 사고 뒤 Scott 지시 — 매우 중요)
- 쿠팡 파트너스 계정·API 키는 프로틴랩·케어맵·K-RamenLab·키즈픽·마실맵·쓰레드/인스타 쿠파스·쇼핑쇼츠·블로그(kdp-tools)가 **모두 같이 쓴다**. 한도도 모든 프로젝트 호출을 합쳐서 센다.
- 딥링크 API 한도는 **1분당 100회(모든 프로젝트 합산)**. 넘으면 24시간 차단되고, **총 3회 넘으면 파트너스 이용이 제한된다**(수익 전체가 막힘). 2026-11-22 12:58~13:00에 K-RamenLab 링크 점검(약 100건)과 프로틴랩 구매 버튼 전수 점검(약 200건)이 겹쳐 **1회째 초과**, 11/23 12:59까지 차단됐다.
- 대량 호출(딥링크·검색·골드박스 등 한 번에 30건 넘게) 규칙:
  1. 시작 전에 다른 프로젝트가 같은 시간에 쿠팡 API를 쓰고 있는지 확인한다(다른 세션 상태, 예약 작업 시간: 프로틴랩 골드박스 평일 07:40·주말 08:40, 케어맵 매일 운영 08:40).
  2. **한 번에 50건 이하, 순차 호출(동시 호출 금지), 호출 간격 2초 이상**. 더 필요하면 시간을 나눠서 한다.
  3. 응답에 rCode 403·'사용 횟수 초과'·HTML 응답이 나오면 **즉시 멈추고** 안내된 해제 시각까지 아무 프로젝트에서도 부르지 않는다. 다른 프로젝트 세션에도 알린다.
  4. 저장된 링크가 있으면 API를 다시 부르지 말고 저장된 링크와 라이브 이동 주소를 비교해 점검한다.
- **2회째 초과: 2026-12-07 03:38 KST 전후**(쿠팡 안내 '12/8 03:38 이후 재시도' — 안내 시각은 한국 시간 +24시간). PC는 02:48~06:57 절전이라 PC 스크립트는 아니었고, 방문 요청마다 딥링크를 부르던 서버 경로(키즈픽 /api/out/coupang이 메모리 캐시뿐, 12/7 저장 링크만 쓰게 고침)가 유력하다. Scott: "절대 막히면 안돼".
- **2026-12-07부터 방문자 요청은 쿠팡 API를 아예 부르지 않는다**(dd5a0927): 구매 클릭(`/api/out/coupang`)은 KV에 저장된 딥링크, 없으면 subid=proteinlab 예비 링크(/re/AFFSDP, 주문 잡힘). 골드박스·카테고리 베스트는 KV만 읽는다. 쿠팡 API를 부르는 곳은 `/api/goldbox/health`(GitHub goldbox-refresh.yml 하루 4번, 골드박스 1회 + 12시간 지난 카테고리 베스트 2회 순차)와 관리자 골드박스 화면뿐이다. 방문자 경로에 API 호출을 다시 넣지 않는다. 쿠팡이 403·429·rCode≠0·HTML로 답하면 KV `coupang-api:tripped-until:v1`에 24시간 멈춤을 쓰고, API를 부르기 전 `takeCoupangApiCallChecked()`가 그 값을 본다(KV를 못 읽으면 안 부름, ec1e635a).
- **요청 경로(API 라우트·렌더링) 규칙**(app/lib/coupangApiGuard.ts): KV를 못 읽으면(429 포함) API 금지 → 예비 링크 · 봇 UA(빈 UA 포함) 금지 · 차단 해제 전 전면 금지 · 인스턴스당 1분 10회. 새 코드에서 쿠팡 API를 부를 때는 반드시 `takeCoupangApiCall()`을 거친다. 예약 작업은 차단 파일(`D:\쓰레드 쿠파스 자동화\data\coupang_block_until.txt`, `D:\네이버 블로그 자동화\kdp-tools\data\coupang_block.json`)을 먼저 본다.
- **PC 스크립트 공용 순번표**(2026-12-09, `D:/ops-shared/coupang-api/`, README): 이 PC에서 쿠팡 API를 부르는 스크립트는 모든 프로젝트가 호출 직전에 `takeCoupangSlot`(guard.mjs)·`take_coupang_slot`(guard.py)을 거친다 — PC 전체 2초 간격·60초 30회, 어느 프로젝트 차단 파일이든 걸리면 안 부름, 차단 응답은 모든 차단 파일에 기록. 붙인 곳: 쓰레드 threadpilot(kdp-tools 서버 경유 포함)·K-RamenLab·키즈픽 딥링크·프로틴랩 inspect-goldbox-feed. 새 쿠팡 API 스크립트에도 반드시 붙인다.
- 초과 횟수(현재 **2/3**, 11/22·12/7)가 바뀌면 이 항목을 모든 프로젝트에서 같이 고친다. 한 번 더면 파트너스 이용 제한(모든 사이트 수익 중단).

## 일하는 원칙
1. **수치·주장은 라벨이나 원문으로 검증한다.** 성분표 이미지가 수치의 1차 근거다. 근거 없는 효능 표현, 출처 없는 통계·순위는 쓰지 않는다. 불확실하면 "추정"이라고 쓴다.
2. **데이터를 먼저 확인하고 원인을 말한다.** 라이브 `<title>`·응답을 curl로 보기 전에는 "제목 문제" 같은 결론을 내지 않는다.
3. **화면 디자인 변경은 미리보기를 보여주고 승인받은 뒤 배포한다.** "분석해줘/제안해줘"는 구현하지 않는다. 사용자가 "진행해줘"라고 한 SEO·콘텐츠·데이터 수정은 바로 진행해도 된다. 특가 만료처럼 시간 제약이 있을 때만 먼저 배포하고 사후 보고한다.
4. **사용자가 결정할 것은 `docs/owner-confirm-list.md` 한 파일에 모은다.** 같은 질문을 반복하지 않는다.
5. **외부로 나가는 작업은 허용된 범위만 한다.** 키·토큰·시크릿 값을 파일이나 설정에 입력하지 않는다. 사용자가 터미널에서 `wrangler secret put`으로 직접 넣는다. 외부 서비스로 URL을 제출하는 일(IndexNow 등)은 먼저 확인한다.
6. **작업 후 반드시 검증한다.** 타입체크 → 빌드 → 라이브 URL 200 → 필요 시 모바일 미리보기. 보고에는 검증 결과를 그대로 적는다.
7. 에이전트가 낸 결과는 검토 없이 쓰지 않는다. 근거 없는 수치(순위, 가격, 판매량)가 섞였는지 확인한다.
8. GA4 일반 보고서는 하루 이상 늦게 채워진다. 실시간 화면으로 수집 여부를 먼저 보고, 일 단위 수치는 24~48시간 뒤에 판단한다.

## 크레딧 절약 원칙 (2026-10-28 Scott 승인 — 품질은 낮추지 않는다)
- 반복·대량 작업(콘텐츠 보강, 데이터 정리, 전수 조사 초안)은 Codex(`codex exec -C D:\proteinlab -s workspace-write -c approval_policy="never"`)가 쓰고, Claude는 diff 검토·수치 대조·배포만 한다. 배포 전 검사(tsc·라이브·회귀)와 성분표 판독은 줄이지 않는다.
- 브라우저 작업은 화면 글자 읽기 스크립트(`scripts/browser/chrome-repl.mjs`, `aside repl`)를 기본으로 하고, 스크린샷·좌표 클릭은 다른 방법이 없을 때만.
- KPI 점검을 시키면 `scripts/ops/morning-summary.mjs` 요약부터 보고, 이상이 없으면 짧게 기록만 하고 끝낸다.
- 한 대화를 며칠씩 이어 가지 않는다. 하루 일(또는 큰 주제)이 끝나면 새 세션으로 시작한다. 맥락은 운영실·docs·메모리에 남긴다.

## Windows 주의점
- 로컬 개발 서버(`next dev`)가 페이지 컴파일에서 멈추면 Tailwind v4가 프로젝트 전체를 스캔하는 것이 원인이다(크롬 임시 폴더·로그·워크트리 등). `app/globals.css`에서 `@import "tailwindcss" source(none)`와 `@source "../app"` 등으로 스캔 범위를 제한해 두었다. 새 소스 폴더에서 클래스를 쓰면 `@source`에 추가한다. 개발 서버는 `npx next dev --webpack -p 3111`로 띄우면 `/soymilk`가 7초 안에 열린다.
- 사용자에게 터미널 명령을 줄 때 Git Bash용인지 PowerShell용인지 구분한다. PowerShell에는 `&&`와 `/d/...` 경로가 없다.
- Git Bash의 `curl`로 한글 URL을 부르면 인코딩이 깨져 가짜 500이 난다. Python `urllib.parse.quote`를 쓰고 브라우저 User-Agent를 붙인다(Cloudflare가 기본 Python UA를 403한다).
- Node 스크립트에는 `C:/...` 형태의 Windows 경로를 넘긴다(`/c/...`는 인식하지 못한다).
- 스크립트로 파일 문자열을 바꿀 때 줄바꿈(CRLF/LF)을 보존하고 `git diff --stat`으로 파일 전체가 바뀌지 않았는지 본다.
- junction이 걸린 폴더를 `git worktree remove`로 지우면 junction 대상 내용이 지워질 수 있다(`node_modules`가 한 번 이렇게 삭제됐다).
- `.cc-wt`는 비어 있는 임시 폴더다. 사용자가 직접 지운다. 내가 지우지 않는다.

## 일 나누기 (2027-01-02 Scott: Claude 사용을 줄여 가며 Codex·Gemini를 같이 쓴다)
- Codex 먼저: 고칠 범위와 끝난 상태를 글로 적을 수 있는 코드 수정, 코드 검토, 오류 원인 찾기, 데이터 다시 세기.
  `python -X utf8 "D:\네이버 블로그 자동화\kdp-tools\codex.py" fix|check|ask "부탁" --dir <지금 작업 폴더>`
- Gemini 먼저: 웹 조사, 긴 문서 읽기, 글의 두 번째 검토.
  `python -X utf8 "D:\네이버 블로그 자동화\kdp-tools\gemini.py" research|read|check "부탁" --file <파일>`
- Claude가 직접: 화면 문구와 글, 디자인 판단, 로그인 브라우저, 숫자·가격·날짜·건강 정보의 최종 확인, 커밋, Scott 승인 뒤 배포. 도구 대여섯 번이면 끝나는 일도 직접 한다.
- 맡긴 결과는 초안이다. Codex가 고친 것은 `git diff`를 읽고 테스트를 직접 한 번 돌린 뒤 커밋한다. Codex가 고치는 동안 같은 파일을 만지지 않는다. Gemini가 찾은 사실은 공식 출처를 열어 확인한다.
- 키·개인정보·쿠팡 API·운영 DB가 필요한 일은 맡기지 않는다. 오래 걸리는 일은 백그라운드로 돌린다.
- 종료 코드 3(한도 부족)이면 다른 쪽에 맡기고, 둘 다 안 되면 Claude가 한다.
- 하위 에이전트는 15번 넘게 부를 조사·대조나 그림 5장 넘게 볼 일에 쓴다. 범용 에이전트는 전용 에이전트와 위 두 도구가 못 하는 일에만 쓴다.

## 에이전트
기본 구성은 메인 작업자(나) 1명과 읽기 전용 에이전트 3명이다(`.claude/agents/`: strategist 전략·로드맵, growth-analyst 유입·AI 인용·동선, auditor 데이터·코드 어긋남·완료 검증·모드 D 순위·개수 문장 검산; 2026-11-23 7개→5개, 2026-11-24 reality-checker를 auditor 모드 C로 합치고 release는 보관해 3개(Scott 승인), 원본 `.claude/agents-archive/`). 배포는 메인 작업자가 배포 절차대로 직접 한다. 검수자는 기본적으로 읽기 전용(auditor 모드 D는 지정된 결과 파일 하나만 작성)이며 파일 수정과 배포는 메인 작업자만 한다. 호출 기준은 `.claude/team-brief.md`에 있다.
프로젝트 스킬(`.claude/skills/`): `proteinlab-add-product`(사진·성분표로 신규 제품 등록→배포→골드박스), `proteinlab-goldbox-fix`(골드박스 확인 필요·잘못 붙은 특가 정정), `proteinlab-exposure-fix`(노출 하락 검색어→출처 페이지 원인 확인→첫 답·수치 보강→배포→1주 뒤 재측정, 2026-12-05). 반복 절차가 생기면 스킬로 묶자고 제안한다. 마케팅 스킬 9개(seo-audit, programmatic-seo, schema, site-architecture, ai-seo, content-strategy, copy-editing, cro, analytics — coreyhaines31/marketingskills, 2026-10-27)는 SaaS·구글 기준이라 `.claude/product-marketing.md`(프로틴랩 규칙)를 먼저 읽고, 충돌하면 그 파일과 이 문서가 우선한다.
