// 사이트맵 lastmod와 RSS(/rss.xml)가 함께 쓰는 "실제로 내용이 바뀐 날짜" 기록.
// 가이드·페이지 내용을 실제로 고쳤을 때만 새 배치를 맨 위에 추가한다(날짜가 최신일수록 RSS 상단).
// 제목·설명은 app/data/feedPageMeta.json에서 가져온다.
export const RECENT_REVISIONS: { date: string; paths: string[] }[] = [
  {
    // 뉴케어 41g·25g 비교 글 첫 답에 성분표 수치, 요즘·매일바이오 요거트 비교를 같은 용량끼리로 바꿈
    date: "2027-01-02",
    paths: ["/guides/product-selection-comparison/newcare-41g-vs-25g", "/compare/yozm-greek-yogurt-flavor-comparison", "/compare/maeilbio-greek-yogurt-lineup-comparison"],
  },
  {
    // 올리브영 글을 단백질바·쿠키·칩·음료 비교표로 다시 씀
    date: "2027-01-01",
    paths: ["/guides/product-selection-comparison/oliveyoung-protein-products-guide"],
  },
  {
    // 단백질 많은 음식 25→65가지·종류별 순위, 편의점 글에 CU·세븐일레븐에서 확인한 음료 30개·바·쉐이크 11개 비교표, 파우더 스쿱·칼로리·하루 섭취량 글에 라벨 스쿱 수, 올리브영 쉐이크 글에 자체 브랜드 포함 10개 브랜드
    date: "2026-12-31",
    paths: ["/guides/product-selection-comparison/oliveyoung-protein-shake", "/guides/product-selection-comparison/protein-powder-calories", "/guides/intake-strategy-health/protein-powder-per-day", "/guides/product-selection-comparison/protein-powder-scoop-guide", "/guides/product-selection-comparison/convenience-store-protein-guide", "/guides/basics/high-protein-foods"],
  },
  {
    // 네이버 '종류' 검색에 맞춰 바·분말·쉐이크까지 넣은 브랜드 글 3개, 당류 1g 이하 제품을 모두 넣은 임산부 두유 글
    date: "2026-12-30",
    paths: [
      "/guides/product-selection-comparison/pregnancy-soymilk-guide",
      "/guides/product-selection-comparison/selexs-lineup",
      "/guides/product-selection-comparison/takefit-lineup",
      "/compare/benof-proteinbar-flavor-comparison",
    ],
  },
  {
    // 파우더 브랜드 종류별 비교 3개
    date: "2026-12-26",
    paths: [
      "/compare/dymatize-protein-powder-lineup-comparison",
      "/compare/calobye-powershake-lineup-comparison",
      "/compare/myprotein-impact-whey-lineup-comparison",
    ],
  },
  {
    date: "2026-12-04",
    paths: ["/snack", "/products", "/methodology", "/grade-criteria"],
  },
  {
    date: "2026-12-03",
    paths: ["/chicken", "/products", "/methodology", "/grade-criteria"],
  },
  {
    // 단백질 파우더 1스쿱 가이드와 파우더 비교 랜딩 6개(브랜드 1:1 3개, 브랜드 종류별 3개)
    date: "2026-11-04",
    paths: [
      "/guides/product-selection-comparison/protein-powder-scoop-guide",
      "/compare/optimum-gold-standard-vs-dymatize-elite-whey",
      "/compare/optimum-hydrowhey-vs-dymatize-iso100",
      "/compare/selex-vs-hymune-protein-powder",
      "/compare/newyorkwhey-protein-powder-lineup-comparison",
      "/compare/selex-protein-powder-lineup-comparison",
      "/compare/optimum-nutrition-protein-powder-lineup-comparison",
    ],
  },
  {
    // 단백질 파우더 가이드 3편(TOP 10·원료별·목적별)
    date: "2026-11-03",
    paths: [
      "/guides/product-selection-comparison/protein-powder-top10",
      "/guides/product-selection-comparison/wpi-wpc-isp-powder-guide",
      "/guides/product-selection-comparison/protein-powder-by-purpose"
    ],
  },
  {
    // 질문 허브 A-2 둘째 묶음(대상별: 임산부·청소년·신장 질환)과 단백질 많은 음식
    date: "2026-11-03",
    paths: [
      "/guides/intake-strategy-health/pregnancy-protein",
      "/guides/intake-strategy-health/teen-protein",
      "/guides/intake-strategy-health/kidney-disease-protein",
      "/guides/basics/high-protein-foods"
    ],
  },
  {
    // 질문 허브 1·2차와 A-2(2026-11-01~02 다시 쓴 정보형 가이드)
    date: "2026-11-02",
    paths: [
      "/guides/basics/daily-requirement",
      "/guides/intake-strategy-health/high-protein-side-effects",
      "/guides/basics/deficiency-symptoms",
      "/guides/intake-strategy-health/protein-50g-at-once",
      "/guides/intake-strategy-health/protein-timing",
      "/guides/intake-strategy-health/protein-shake-effects",
      "/guides/intake-strategy-health/protein-shake-diet",
      "/guides/intake-strategy-health/protein-drink-weight-gain",
      "/guides/intake-strategy-health/glp1-protein",
      "/guides/basics/muscle",
      "/guides/intake-strategy-health/senior-protein-strategy",
      "/guides/intake-strategy-health/night-protein-drink",
      "/guides/intake-strategy-health/protein-drink-without-exercise"
    ],
  },
  {
    date: "2026-10-12",
    paths: [
      "/soymilk",
      "/guides/product-selection-comparison/high-protein-soymilk-guide",
      "/products"
    ],
  },
  {
    date: "2026-10-11",
    paths: [
      "/guides/product-selection-comparison/takefit-lineup",
      "/guides/product-selection-comparison/himune-lineup",
      "/guides/product-selection-comparison/newcare-41g-vs-25g",
      "/guides/product-selection-comparison/newcare-for-50s",
      "/guides/product-selection-comparison/selexs-lineup",
      "/guides/product-selection-comparison/newcare-vs-sellex",
      "/guides/product-selection-comparison/selex-vs-himune",
      "/guides/product-selection-comparison/takefit-vs-himune",
      "/guides/product-selection-comparison/danbaek-vs-himune",
      "/guides/product-selection-comparison/newcare-vs-hymune",
      "/guides/product-selection-comparison/selex-vs-takefit-vs-himune",
      "/guides/basics/protein-source-types"
    ],
  },
  {
    date: "2026-10-11",
    paths: [
      "/products",
      "/ranking",
      "/trending",
      "/drinks",
      "/bars",
      "/yogurt",
      "/shake",
      "/guides/basics/daily-requirement",
      "/guides/basics/deficiency-symptoms",
      "/guides/basics/digestion",
      "/guides/basics/immunity-hormone",
      "/guides/basics/muscle",
      "/guides/fitness-lifestyle/sports-nutrition-guide",
      "/guides/market-insights/ingredient-trends",
      "/guides/product-selection-comparison/diet-protein-drink-guide",
      "/guides/product-selection-comparison/low-sugar-protein-drink-guide",
      "/guides/product-selection-comparison/meal-replacement-protein-bar-guide",
      "/guides/product-selection-comparison/nutrition-criteria",
      "/guides/product-selection-comparison/ranking-content",
      "/guides/product-selection-comparison/recommendation-lists",
      "/guides/product-selection-comparison/unsweetened-greek-yogurt-guide",
      "/guides/running/basics",
      "/guides/running/race-week",
      "/guides/tools",
      "/guides/product-selection-comparison/danbaekhani-protein-shake",
      "/guides/product-selection-comparison/flymill-protein-shake",
      "/guides/product-selection-comparison/flymill-vs-danbaekhani",
      "/guides/product-selection-comparison/labnoshe-slim-shake",
      "/guides/product-selection-comparison/shakebaby-protein-shake",
      "/guides/product-selection-comparison/shakebaby-vs-danbaekhani",
      "/guides/product-selection-comparison/drinking-yogurt-guide",
      "/guides/product-selection-comparison/greek-yogurt-guide",
      "/guides/product-selection-comparison/low-sugar-yogurt-guide",
      "/guides/product-selection-comparison/low-sugar-protein-shake-guide",
      "/guides/product-selection-comparison/meal-replacement-protein-shake-guide",
      "/guides/product-selection-comparison/post-workout-protein-shake-guide",
      "/guides/product-selection-comparison/protein-drink-vs-protein-shake",
      "/guides/fitness-lifestyle/running-protein-category-guide",
      "/guides/product-selection-comparison/protein-drink-taste-tips",
      "/guides/product-selection-comparison/convenience-protein-bar",
      "/guides/product-selection-comparison/danbaek-lineup",
      "/guides/product-selection-comparison/danbaek-vs-selexs",
      "/guides/product-selection-comparison/diet-protein-yogurt",
      "/guides/product-selection-comparison/dryou-lineup",
      "/guides/product-selection-comparison/greek-vs-protein-yogurt",
      "/guides/product-selection-comparison/newcare-allprotein",
      "/guides/product-selection-comparison/newcare-protein-water-guide",
      "/guides/product-selection-comparison/protein-drink-box-value",
      "/guides/product-selection-comparison/protein-drink-by-content",
      "/guides/product-selection-comparison/protein-drink-by-flavor",
      "/guides/product-selection-comparison/protein-drink-for-50s"
],
  },
];
