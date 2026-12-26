# 구글 색인 회복 작업 (2026-10-26 시작, Scott: "가장 중요한 task 중 하나")

## 진단 (10/26 서치콘솔, 크롬5)
| 항목 | 값 |
|---|---|
| 색인됨 | 1 (7월 말부터 그대로) |
| 크롤링됨 - 현재 색인 생성되지 않음 | 141 |
| 발견됨 - 현재 색인 생성되지 않음 | 623 |
| noindex 2 · 404 1 | |
| 크롤링 응답 | 200 97%, 평균 371ms, 호스트 문제 없음 |
| 크롤링 목적 | 새로고침 99% · 검색(새 주소) 1% |
| 구글봇 유형 | 데스크톱 47 · AdsBot 27 · 리소스 14 · 이미지 10 · 스마트폰 3 (%) |
| `/bars` URL 검사 | 10/16 스마트폰 구글봇이 가져감, 크롤링·색인 허용, 사용자 canonical 자기 참조 → "크롤링됨 - 색인 안 됨" |
| 사이트맵 6개 | 모두 성공(products 460, compare 95, hubs 136, guides 133, sitemap.xml 730, rss) |
| 수동 조치 | 감지된 문제 없음 |

기술적으로 막힌 곳은 없다. 구글이 사이트 전체를 낮게 평가해 색인하지 않는 상태로 본다(추정 근거: 7개월 도메인, 외부 링크 1개, 836개 중 대부분 같은 틀의 제품·비교 페이지, 제휴 링크·광고, 제품 페이지 본문 약 3,400자). 네이버는 같은 페이지로 주 500~700클릭이 나와 콘텐츠 자체는 검색 수요가 있다.

## 조치 1 — 구글에만 보여 줄 페이지를 112개로 줄임 (10/26 배포)
- `app/data/googleIndexKeep.json`: 핵심 허브 16 + 네이버 90일 클릭 기준 가이드(10 이상) 59, 비교(8 이상) 18, 브랜드(10 이상) 7, 제품(20 이상) 11, /trending + 새 /methodology. 이 112개가 네이버 90일 클릭의 86%(6,055/7,002).
- `middleware.ts`: 목록에 없는 페이지에 `X-Robots-Tag: googlebot: noindex, follow`. **구글봇에만 적용**되고 네이버봇·빙 등은 영향 없다. 링크는 계속 따라간다(follow).
- `/sitemap-google.xml`: 같은 112개만 담은 구글 제출용 사이트맵. 기존 사이트맵(네이버도 쓰는 /sitemap.xml 등)은 그대로 둔다.
- 되돌리기: middleware의 `GOOGLE_INDEX_KEEP` 분기를 지우면 끝.
- 목록 갱신: 매주 토요일 주간 점검에서 네이버·구글 클릭이 생긴 페이지를 넣는다. 새 가이드는 검사 통과 후 넣는다.

## 조치 2 — 신뢰 페이지 (10/26 배포)
- `/methodology`(데이터 방법론): 성분표 확보 현황(빌드 시점 실제 수), 수치 입력·대조 방법, 표시 규칙('1g 미만', 빈칸 원칙), 계산식, 두유 기준, 구매 링크·특가 원칙, 수정 이력. `/about`에서 연결.

## 다음
3. 외부 링크: 데이터 글(티스토리·브런치) 1편, 쓰레드·인스타·블로그 프로필 링크.
4. 남긴 112개 보강: 상위 가이드·비교에 고유 비교 근거 추가(백로그 '상위 30개 고유 설명'을 이 목록 기준으로).
5. 서치콘솔: sitemap-google.xml 제출, 나머지 구글 제출 사이트맵 정리(Scott 확인).

## 판단 기준
- 2주(11/9): 색인 수가 1에서 움직이는지, '크롤링됨 - 색인 안 됨'에 남긴 페이지가 줄어드는지.
  - **11/9 점검 결과: 움직임 없음.** 색인 보고서는 아직 10/23 값(색인 1·크롤링됨-색인 안 됨 145·발견됨-색인 안 됨 740). sitemap-google.xml은 11/7에 읽힘(성공, 115개). URL 검사 5개(크롬5): 홈 = 색인됨, /bars = 크롤링됨-색인 안 됨(최근 크롤링 10/16), /drinks = 같음(9/12), soymilk-protein-ranking = 같음(10/16), protein-timing(새 허브) = 구글이 아직 모름. 5개 모두 10/26 조치 뒤 다시 크롤링되지 않았고 '참조 사이트맵 없음'으로 나온다. 구글봇이 다시 오기 전이라 조치 효과는 아직 판단할 수 없다 → 11/23 4주 판단을 그대로 둔다.
  - **11/13 재점검(크롬5, 보고서 최종 업데이트 11/9):** 전체 색인 1 · 크롤링됨-색인 안 됨 141 · 발견됨-색인 안 됨 83(740에서 줄어듦: 사이트맵 밖 주소를 구글이 잊음). sitemap-google.xml 기준(115개) 색인 1 · **발견됨-색인 안 됨 76(한 번도 안 가져감)** · 크롤링됨-색인 안 됨 38.
  - 크롤링 통계 90일: 하루 약 110건(새로고침 98%), 그중 HTML 30%. 에이전트는 데스크톱 46%·AdsBot 29%, **색인용인 스마트폰 구글봇은 3%**. HTML 예시 866건 중 다수가 ads.txt·noindex 제품·`?utm_source=chatgpt.com` 주소. /drinks는 데스크톱 봇이 11/9·11/11에 가져갔지만 URL 검사의 최근 크롤링(스마트폰)은 여전히 9/12.
  - 홈(유일한 색인 페이지, 스마트폰 봇이 다시 오는 곳)에서 남긴 124개 중 25개만 링크한다(11/13 측정).
  - **판단:** 병목은 콘텐츠 판정 이전에 '색인용 크롤러가 안 온다'(크롤 수요 = 사이트 신뢰도 부족). 목록을 50개로 줄여도 크롤러를 부르지 못하므로 축소는 보류. 대신 (1) 남긴 핵심 페이지 색인 생성 요청(스마트폰 크롤 유도, 하루 약 10건, Scott 확인), (2) 홈에서 남긴 페이지로 가는 링크 묶음(디자인 승인 필요), (3) 10/9 외부 링크 글 초안 3편 게시(Scott, 5주째 대기)로 전환.
- 4주(11/23): 색인 20개(11월 목표). 안 움직이면 남길 목록을 더 줄이고(50개) 외부 링크에 집중.
- 네이버 클릭이 떨어지면 즉시 원인 확인(이 조치는 네이버에 영향이 없어야 한다).

## 타임라인 (2026-10-26 확정안)
| 기간 | 할 일 | 담당 | 완료 기준 |
|---|---|---|---|
| 10/26(월) | 1단계: 구글 색인 목록 112개, /methodology, sitemap-google.xml 제출 | Claude | 완료(bd99043) |
| 10/26 | 서치콘솔 예전 사이트맵 5개 구글 제출 해제(Scott 승인) | Claude | 완료: 제출 목록 sitemap-google.xml(112, 10/26 읽음)·rss만 |
| 10/27~31 | 남긴 상위 20개(클릭순) 보강: 페이지마다 고유 비교 근거(성분표 수치 표·선택 기준·FAQ) 추가, 제품·비교 페이지끼리 내부 링크 정리 | Claude | 20개 배포, 본문 글자 수 전후 기록 |
| 10/28~30 | 외부 링크 1(보류: Scott 시간 날 때 게시): 데이터 글 1편(예: 단백질 음료 136종 당류·단백질 밀도 분포) 초안 → 티스토리·브런치 게시 | Claude 초안 / Scott 게시 | 사이트 인용 링크 2곳 |
| 10/31(토) | 주간 점검: 색인 3개 수치 기준선, 남긴 112개 중 10/26 뒤 다시 크롤링된 수 | 주간 작업 | docs/weekly/2026-10-31.md |
| 11/2~8 | 다음 30개 보강(데이터 글은 Scott 시간 날 때 게시) | Claude | 누적 50개 보강 |
| **11/9(월) 1차 판단** | 색인 수가 1에서 움직였는지, 남긴 페이지의 '크롤링됨-색인 안 됨'이 줄었는지 | Claude 보고 | 색인 ≥ 5면 계속, 그대로면 목록 50개로 축소 |
| 11/9~22 | 나머지 62개 보강, 목록 페이지(HTML 1MB) 가볍게, 외부 링크 2곳 추가 | Claude | 112개 보강 완료 |
| **11/23(월) 2차 판단** | 11월 목표 색인 20개 | Claude 보고 | 달성: 목록을 주 20개씩 늘림 / 미달: 제품 페이지 템플릿 자체 보강(고유 설명)과 외부 링크 집중으로 전환 |
| 12월 | 색인 늘린 범위만큼 제품 페이지 고유 설명 확대, 구글 유입을 주간 KPI에 반영 | Claude | 구글 클릭 주 50 |

- 10/26 확인: 쓰레드 @proteinlab_2026 프로필에 proteinlab.kr 링크 있음, 네이버 블로그 프로필 소개에 proteinlab.kr 표기 있음(블로그 글 본문에도 사이트 링크).


## 2026-12-26 재점검 (크롬5 서치콘솔, 보고서 12/21 기준)

| 항목 | 값 |
|---|---|
| 색인 | 1(홈) · 크롤링됨-색인 안 됨 80(가장 최근 크롤링 10/25) · 발견됨-색인 안 됨 146 |
| 사이트맵 | sitemap-google.xml 39개, 12/26 읽음, 성공 |
| 외부 링크 | 1(naver.com → 홈). 12/17 글 3편은 아직 안 잡힘 |
| 직접 조치·삭제 요청 | 없음 |
| 허용 39개 | 구글봇 UA로 모두 200, noindex 없음, canonical 자기 주소 |

새로 확인한 것:
1. **이 도메인은 전에 다른 쇼핑몰이 썼다.** 웹 아카이브에 2019-12~2022-09 고도몰 형식 주소(/goods/goods_view.php, /board/list.php)가 남아 있고 whois 등록일은 2026-02-25. 스마트폰 구글봇 90일 295건 중 99건(약 1/3)이 아직 그 옛 주소다. 어떤 쇼핑몰이었는지는 못 봤다(아카이브 요청 제한).
2. **색인용(스마트폰) 봇이 가져가도 남지 않는다.** 12/9에 200으로 가져간 wpi-protein-guide, 12/19에 가져간 protein-shake-top7 둘 다 URL 검사는 '아직 알려지지 않은 URL', 최근 크롤링 '해당사항 없음'. 품질 미달로 뺀 것(크롤링됨-색인 안 됨)과도 다르다.
3. 우리 페이지를 가져간 횟수(홈 포함, 옛 주소·DNS 오류 제외)는 10/8~10/25 약 70건 → 그 뒤 두 달 약 35건이고 대부분 홈이다. 10/23 색인 요청 중단과 10/26 noindex가 겹쳐 어느 쪽 영향인지는 구분할 수 없다.
4. www·m 주소 DNS 오류가 스마트폰 봇에서만 90건 안팎 있었고, 12/17 301 뒤로는 12/16이 마지막이다.

판단(추정): 페이지 문제가 아니라 도메인 단위 신뢰 문제다. 옛 쇼핑몰 이력은 원인일 수도 있지만 증명할 수 없다(빙은 같은 도메인을 15개 중 14개 첫 페이지에 올린다). 페이지 보강·허용 목록 조정·색인 요청은 더 해도 효과가 없을 것으로 본다. 남은 수단은 구글이 이미 자주 읽는 사이트에서 오는 링크다.

조치: 옛 쇼핑몰 주소(.php, /data/goods 등)에 410 응답(middleware). 케어맵(구글 색인 359)의 단백질 글에서 프로틴랩으로 가는 링크는 확인한 27쪽에 0개 → Scott 승인, 12/26 케어맵 3곳(케어푸드 vs 단백질보충제·노인 단백질 음료 추천·소개)에 링크 반영, 라이브 확인.
판정: 1/7·1/14 그대로. 1/14에도 1이면 새 도메인 시험 여부를 정한다(네이버 유입이 걸려 있어 사이트 전체 이전은 하지 않는다).

## 2026-12-17 허용 목록 165→39 (Scott 승인)

도메인 신뢰가 낮을 때(색인 1·발견됨-색인 안 됨 148) 구글이 가져갈 몫을 강한 페이지에 모은다. 남긴 39개는 `app/data/googleIndexKeep.json`. 같은 날 robots.txt에서 Googlebot의 `/product/` 크롤링을 막았다(제품 753개는 어차피 noindex, 무료 플랜 렌더 부담을 줄임). 외부 링크 3곳(티스토리·블로거·velog)·www/m 301도 같은 날. 1/7·1/14 서치콘솔로 판정하고, 색인이 풀리면 아래 목록을 다시 넣는다.

뺀 126개:
- /grade-criteria
- /recommend
- /brands
- /ranking
- /contact
- /products
- /compare
- /guides/product-selection-comparison/newcare-vs-hymune
- /guides/product-selection-comparison/danbaek-vs-selexs
- /guides/product-selection-comparison/protein-drink-for-50s
- /guides/intake-strategy-health/night-protein-drink
- /guides/product-selection-comparison/diet-protein-bar
- /guides/product-selection-comparison/danbaek-vs-himune
- /guides/intake-strategy-health/lean-massup-protein-intake
- /guides/intake-strategy-health/protein-drink-empty-stomach
- /guides/product-selection-comparison/high-protein-soymilk-guide
- /guides/product-selection-comparison/protein-shake-calorie-ranking
- /guides/intake-strategy-health/protein-drink-without-exercise
- /guides/product-selection-comparison/protein-shake-guide
- /guides/product-selection-comparison/himune-lineup
- /guides/product-selection-comparison/protein-drink-vs-protein-shake
- /guides/product-selection-comparison/newcare-41g-vs-25g
- /guides/product-selection-comparison/newcare-vs-sellex
- /guides/basics/protein-drink-vs-powder
- /guides/product-selection-comparison/oliveyoung-protein-shake
- /guides/fitness-lifestyle/marathon-distance-strategy
- /guides/intake-strategy-health/protein-drink-weight-gain
- /guides/product-selection-comparison/convenience-store-protein-guide
- /guides/product-selection-comparison/selexs-lineup
- /guides/product-selection-comparison/lactose-free-protein-drink
- /guides/intake-strategy-health/morning-protein-drink
- /guides/fitness-lifestyle/running-protein-category-guide
- /guides/product-selection-comparison/meal-replacement-protein-shake-guide
- /guides/product-selection-comparison/convenience-protein-bar
- /guides/product-selection-comparison/protein-shake-for-women
- /guides/product-selection-comparison/doctoru-40g-vs-takefit-monster-43g
- /guides/product-selection-comparison/newcare-allprotein
- /guides/product-selection-comparison/danbaekhani-protein-shake
- /guides/intake-strategy-health/senior-protein-strategy
- /guides/product-selection-comparison/protein-density-ranking
- /guides/basics/role-overview
- /guides/product-selection-comparison/newcare-plant-vs-lactosefree
- /guides/product-selection-comparison/takefit-vs-himune
- /guides/product-selection-comparison/high-protein-40g-comparison
- /guides/intake-strategy-health/light-protein-under-20g
- /guides/product-selection-comparison/morning-protein-shake
- /guides/product-selection-comparison/morning-protein-products-guide
- /guides/product-selection-comparison/diet-protein-shake
- /guides/product-selection-comparison/labnosh-lineup
- /guides/basics/digestion
- /guides/product-selection-comparison/flymill-protein-shake
- /guides/product-selection-comparison/protein-drink-by-content
- /guides/product-selection-comparison/protein-drink-by-flavor
- /guides/intake-strategy-health/pre-workout-protein
- /guides/intake-strategy-health/protein-drink-sugar
- /guides/intake-strategy-health/protein-drink-daily
- /compare/proteone-vs-itthefit-shake
- /compare/flymill-vs-allthebetter-shake
- /compare/takefit-max-vs-takefit-monster
- /compare/sellex-vs-takefit
- /compare/takefit-vs-hymune-drink
- /compare/doctoru-vs-kirkland-bar
- /compare/takefit-vs-newcare
- /compare/greekday-vs-maeilbio-yogurt
- /compare/labnosh-vs-flymill-shake
- /compare/labnosh-vs-danbaekhani-shake
- /compare/takefit-pro-500-vs-max-250
- /compare/newcare-vs-hymune
- /compare/yopro-vs-yoplait-yogurt
- /compare/doctoru-vs-benof-crunch-bar
- /compare/newcare-vs-danbaek-drink
- /compare/greek-yogurt-brand-compare
- /compare/protein-water-vs-rtd-drink
- /compare/drink-vs-bar-post-workout
- /brands/labnosh
- /brands/cruntin
- /brands/itthefit
- /brands/milit
- /brands/newcare
- /brands/hymune
- /brands/kkobak-kobab
- /product/labnosh-protein-perfect-choco-350
- /product/labnosh-protein-max-choco-400
- /product/labnosh-protein-max-strawberry-400
- /product/ottogi-dayprotein-banana-250
- /product/cruntin-proteinshake-cornflaky-55
- /product/labnosh-protein-perfect-cookie-cream-350
- /product/hamsoa-minions-proteinact-choco-330
- /product/sellex-protein-lactosefree-original-190
- /product/dryou-protein-62g-matcha-450
- /product/sellex-profit-sports-wildchoco-350
- /product/dryou-proteinbar-bite-crunch
- /trending
- /brands/myprotein
- /guides/product-selection-comparison/soymilk-brand-comparison
- /guides/product-selection-comparison/low-sugar-yogurt-guide
- /guides/product-selection-comparison/protein-shake-nutrition-label-guide
- /brands/shakebaby
- /compare/flymill-vs-itthefit-shake
- /guides/intake-strategy-health/greek-yogurt-per-day
- /guides/intake-strategy-health/protein-bar-per-day
- /guides/intake-strategy-health/protein-powder-per-day
- /guides/intake-strategy-health/protein-shake-per-day
- /guides/intake-strategy-health/soymilk-per-day
- /guides/product-selection-comparison/greek-yogurt-calories
- /guides/product-selection-comparison/protein-bar-calories
- /guides/product-selection-comparison/protein-drink-calories
- /guides/product-selection-comparison/protein-powder-calories
- /guides/product-selection-comparison/soymilk-calories
- /guides/product-selection-comparison/protein-bar-protein-ranking
- /guides/product-selection-comparison/protein-shake-protein-ranking
- /guides/product-selection-comparison/isolated-soy-protein-guide
- /brands/flymill
- /brands/danbaek
- /compare/maeil-vs-vegemil-soymilk
- /compare/maeil-vs-vegemil-blackbean-soymilk
- /compare/danbaek-vs-takefit
- /guides/intake-strategy-health/protein-drink-with-meals
- /guides/product-selection-comparison/protein-powder-by-purpose
- /brands/bodylab
- /brands/optimum-nutrition
- /brands/bsn
- /product/danbaek-water-grapefruit-400
- /product/proutin-protein-shake-grain-40
- /compare/dryou-proteinbar-lineup-comparison
- /guides/basics/high-protein-foods
