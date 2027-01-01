import type { MetadataRoute } from "next";
import { RECENT_REVISIONS } from "./lib/recentRevisions";
import { getAllCompareLandings } from "./data/compareLandings";
import { compareCanonicalOverrides, compareNoindexSlugs } from "./data/compareCanonicalOverrides";
import { getAllCurations } from "./lib/curationSystem";
import { getBrandSummary } from "./lib/brandHubs";
import { getAllPickSlugs } from "./data/picksConfig";
import picksRetired from "./data/picksRetired.json";
import { getAllCompareGuideConfigs } from "./guides/product-selection-comparison/compareGuideContent";
import {
  dietProteinShakeConfig,
  labnoshLineupConfig,
  proteinCategoryGuideConfig,
  proteinShakeCalorieRankingConfig,
  proteinShakeTop7Config,
} from "./guides/product-selection-comparison/proteinCategoryContent";
import { proteinDrinkTop10Config } from "./guides/product-selection-comparison/proteinDrinkTop10Content";
import { convenienceProteinBarConfig, dietProteinBarConfig, proteinBarTop10Config } from "./guides/product-selection-comparison/proteinBarContent";
import { dietProteinYogurtConfig, greekVsProteinYogurtConfig, proteinYogurtTop5Config } from "./guides/product-selection-comparison/proteinYogurtContent";
import { morningProteinShakeConfig, proteinShakeForWomenConfig } from "./guides/product-selection-comparison/proteinShakeLifestyleContent";
import { oliveYoungProteinShakeConfig } from "./guides/product-selection-comparison/oliveYoungShakeContent";
import {
  mockProducts,
  barProductsWithGrades,
  shakeProducts,
  soymilkProducts,
  powderProducts,
  chickenProducts,
  snackProducts,
  yogurtProductsWithGrades,
} from "./data/products";

const SITE_URL = "https://proteinlab.kr";

// Known last-modified dates for key pages (avoid lying to Google with new Date())
const PAGE_DATES: Record<string, string> = {
  "/": "2026-10-07",
  "/drinks": "2026-08-29",
  "/bars": "2026-08-28",
  "/shake": "2026-09-30",
  "/yogurt": "2026-08-28",
  "/powder": "2026-11-03",
  "/chicken": "2026-12-03",
  "/snack": "2026-12-04",
  "/products": "2026-06-28",
  "/ranking": "2026-07-15",
  "/trending": "2026-07-03",
  "/recommend": "2026-07-15",
  "/guides": "2026-07-20",
  "/guides/market-insights/new-product-analysis": "2026-08-18",
  "/guides/product-selection-comparison/high-protein-40g-comparison": "2026-08-18",
  "/guides/product-selection-comparison/high-protein-50g-comparison": "2026-08-18",
  "/guides/product-selection-comparison/newcare-protein-water-guide": "2026-08-18",
  "/guides/product-selection-comparison/protein-shake-top7": "2026-10-01",
  "/guides/product-selection-comparison/protein-shake-guide": "2026-10-04",
  "/guides/product-selection-comparison/protein-shake-new-products-2026": "2026-09-30",
  "/guides/product-selection-comparison/delight-project-shake-flavors": "2026-09-30",
  "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake": "2026-09-30",
  "/compare/proteone-vs-itthefit-shake": "2026-10-25",
  "/guides/intake-strategy-health/protein-drink-daily": "2026-07-20",
  "/guides/intake-strategy-health/protein-drink-with-meals": "2026-10-04",
  "/guides/intake-strategy-health/protein-drink-diarrhea": "2026-07-20",
  "/guides/intake-strategy-health/protein-drink-empty-stomach": "2026-07-20",
  "/guides/intake-strategy-health/protein-drink-sugar": "2026-07-20",
  "/guides/intake-strategy-health/protein-drink-weight-gain": "2026-11-02",
  "/guides/intake-strategy-health/protein-shake-effects": "2026-11-02",
  "/guides/intake-strategy-health/protein-shake-diet": "2026-11-02",
  "/guides/intake-strategy-health/glp1-protein": "2026-11-02",
  "/guides/intake-strategy-health/pregnancy-protein": "2026-11-03",
  "/guides/intake-strategy-health/teen-protein": "2026-11-03",
  "/guides/intake-strategy-health/kidney-disease-protein": "2026-11-03",
  "/guides/product-selection-comparison/protein-powder-top10": "2026-11-03",
  "/guides/product-selection-comparison/chicken-breast-top10": "2026-12-04",
  "/guides/product-selection-comparison/protein-snack-top10": "2026-12-04",
  "/guides/product-selection-comparison/wpi-wpc-isp-powder-guide": "2026-11-03",
  "/guides/product-selection-comparison/protein-powder-by-purpose": "2027-01-01",
  "/guides/product-selection-comparison/protein-shake-nutrition-label-guide": "2027-01-01",
  "/guides/product-selection-comparison/protein-powder-scoop-guide": "2026-11-04",
  "/guides/basics/high-protein-foods": "2026-11-03",
  "/guides/intake-strategy-health/senior-protein-strategy": "2026-11-02",
  "/guides/intake-strategy-health/night-protein-drink": "2026-11-02",
  "/guides/intake-strategy-health/protein-drink-without-exercise": "2026-11-02",
  "/guides/product-selection-comparison/protein-drink-vs-protein-shake": "2026-07-20",
  "/guides/basics/daily-requirement": "2026-06-01",
  "/guides/basics/deficiency-symptoms": "2026-06-01",
  "/guides/basics/digestion": "2026-06-01",
  "/guides/basics/immunity-hormone": "2026-06-01",
  "/guides/basics/muscle": "2026-11-02",
  "/guides/basics/protein-drink-vs-powder": "2026-06-01",
  "/guides/basics/protein-source-types": "2026-10-08",
  "/guides/basics/role-overview": "2026-06-01",
  "/compare": "2026-07-15",
  "/topics": "2026-07-20",
  "/brands": "2026-06-01",
  "/about": "2026-03-01",
  "/methodology": "2026-10-26",
  "/contact": "2026-03-01",
  "/privacy": "2026-03-01",
  "/disclaimer": "2026-03-01",
  "/grade-criteria": "2026-06-01",
  "/search": "2026-06-01",
};

// 2026-10-09에 본문(구매 섹션·데이터 표·수치 정정)이 실제로 바뀐 가이드. 실제 수정일만 lastmod로 쓴다.
const REVISED_2026_10_09 = new Set<string>([
  "/guides/basics/daily-requirement",
  "/guides/basics/deficiency-symptoms",
  "/guides/basics/digestion",
  "/guides/basics/immunity-hormone",
  "/guides/basics/muscle",
  "/guides/basics/protein-drink-vs-powder",
  "/guides/basics/protein-source-types",
  "/guides/basics/role-overview",
  "/guides/fitness-lifestyle/beginner-workout-guide",
  "/guides/fitness-lifestyle/commute-protein-guide",
  "/guides/fitness-lifestyle/marathon-distance-strategy",
  "/guides/fitness-lifestyle/office-worker-protein-routine",
  "/guides/fitness-lifestyle/sports-nutrition-guide",
  "/guides/fitness-lifestyle/strength-training-protein",
  "/guides/intake-strategy-health/high-protein-side-effects",
  "/guides/intake-strategy-health/lean-massup-protein-intake",
  "/guides/intake-strategy-health/light-protein-under-20g",
  "/guides/intake-strategy-health/meal-replacement-strategy",
  "/guides/intake-strategy-health/morning-protein-drink",
  "/guides/intake-strategy-health/muscle-maintenance-protein",
  "/guides/intake-strategy-health/night-protein-drink",
  "/guides/intake-strategy-health/post-workout-protein",
  "/guides/intake-strategy-health/pre-workout-protein",
  "/guides/intake-strategy-health/protein-50g-at-once",
  "/guides/intake-strategy-health/protein-drink-daily",
  "/guides/intake-strategy-health/protein-drink-diarrhea",
  "/guides/intake-strategy-health/protein-drink-empty-stomach",
  "/guides/intake-strategy-health/protein-drink-sugar",
  "/guides/intake-strategy-health/protein-drink-weight-gain",
  "/guides/intake-strategy-health/protein-drink-with-meals",
  "/guides/intake-strategy-health/protein-drink-without-exercise",
  "/guides/intake-strategy-health/protein-timing",
  "/guides/intake-strategy-health/senior-protein-strategy",
  "/guides/intake-strategy-health/weight-management-protein",
  "/guides/market-insights/brand-analysis",
  "/guides/market-insights/global-protein-market",
  "/guides/market-insights/ingredient-trends",
  "/guides/market-insights/new-product-analysis",
  "/guides/market-insights/protein-content-interest-data",
  "/guides/market-insights/protein-drink-ad-checklist",
  "/guides/market-insights/protein-drink-trend-2026",
  "/guides/market-insights/protein-market-history",
  "/guides/market-insights/protein-rtd-market",
  "/guides/market-insights/seoulmilk-protein-energy",
  "/guides/product-selection-comparison/convenience-protein-bar",
  "/guides/product-selection-comparison/danbaekhani-protein-shake",
  "/guides/product-selection-comparison/diet-protein-bar",
  "/guides/product-selection-comparison/diet-protein-drink-guide",
  "/guides/product-selection-comparison/diet-protein-yogurt",
  "/guides/product-selection-comparison/drinking-yogurt-guide",
  "/guides/product-selection-comparison/flymill-protein-shake",
  "/guides/product-selection-comparison/greek-yogurt-guide",
  "/guides/product-selection-comparison/high-protein-50g-comparison",
  "/guides/product-selection-comparison/labnoshe-slim-shake",
  "/guides/product-selection-comparison/low-sugar-protein-drink-guide",
  "/guides/product-selection-comparison/low-sugar-yogurt-guide",
  "/guides/product-selection-comparison/meal-replacement-protein-bar-guide",
  "/guides/product-selection-comparison/nutrition-criteria",
  "/guides/product-selection-comparison/protein-drink-guide",
  "/guides/product-selection-comparison/shakebaby-protein-shake",
  "/guides/product-selection-comparison/unsweetened-greek-yogurt-guide",
  "/guides/running/basics",
  "/guides/running/race-week",
  "/guides/tools",
]);
const REVISED_DATE = new Date("2026-10-09");

// recentRevisions.ts에 기록된 실제 수정일(RSS와 공유). REVISED_2026_10_09보다 우선한다.
const RECENT_REVISION_DATES = new Map<string, Date>();
for (const batch of [...RECENT_REVISIONS].sort((a, b) => a.date.localeCompare(b.date))) {
  for (const path of batch.paths) RECENT_REVISION_DATES.set(path, new Date(batch.date));
}

const FALLBACK_PRODUCT_DATE = "2026-10-09";
const PRODUCT_DATES: Record<string, string> = {
  drink: "2026-10-09",
  bar: "2026-10-09",
  yogurt: "2026-10-09",
  shake: "2026-10-09",
  soymilk: "2026-10-12",
  powder: "2026-11-03",
  chicken: "2026-12-03",
  snack: "2026-12-04",
};

const CATEGORY_GUIDE_CONFIGS = [
  proteinCategoryGuideConfig,
  proteinShakeTop7Config,
  labnoshLineupConfig,
  dietProteinShakeConfig,
  proteinShakeCalorieRankingConfig,
  proteinDrinkTop10Config,
  proteinBarTop10Config,
  convenienceProteinBarConfig,
  dietProteinBarConfig,
  proteinYogurtTop5Config,
  greekVsProteinYogurtConfig,
  dietProteinYogurtConfig,
  proteinShakeForWomenConfig,
  morningProteinShakeConfig,
  oliveYoungProteinShakeConfig,
];

// 카테고리·기준별 순위 1쪽(2027-01-01). 음료 밀도 1쪽은 /ranking과 같은 화면이라 뺀다. 두유는 밀도만 있다.
const RANKING_ROUTES = ["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"].flatMap((category) =>
  (category === "soymilk" ? ["density"] : ["density", "diet", "performance"])
    .filter((metric) => !(category === "drink" && metric === "density"))
    .map((metric) => `/ranking/${category}/${metric}/1`),
);

const staticRoutes = [
  "/",
  "/about",
  "/methodology",
  "/contact",
  "/privacy",
  "/disclaimer",
  "/drinks",
  "/bars",
  "/products",
  "/recommend",
  "/ranking",
  "/trending",
  "/grade-criteria",
  "/guides",
  "/compare",
  "/shake",
  "/soymilk",
  "/powder",
  "/chicken",
  "/snack",
  "/yogurt",
  "/brands",
] as const;

const REDIRECT_ONLY_ROUTES = new Set([
  "/curation/running/bar",
  "/curation/running/drink",
  "/guides/basics",
  "/guides/by-goal",
  "/guides/how-to-choose",
  "/guides/how-to-choose/checklist",
  "/guides/product-selection-comparison/doctoru-lineup",
]);

// Static guide routes — generated from app/guides directory (no fs at runtime)
const STATIC_GUIDE_ROUTES: string[] = [
  "/guides/basics/daily-requirement",
  "/guides/basics/deficiency-symptoms",
  "/guides/basics/high-protein-foods",
  "/guides/basics/digestion",
  "/guides/basics/immunity-hormone",
  "/guides/basics/muscle",
  "/guides/basics/protein-drink-vs-powder",
  "/guides/basics/protein-source-types",
  "/guides/basics/role-overview",
  "/guides/fitness-lifestyle/beginner-workout-guide",
  "/guides/fitness-lifestyle/commute-protein-guide",
  "/guides/fitness-lifestyle/marathon-distance-strategy",
  "/guides/fitness-lifestyle/office-worker-protein-routine",
  "/guides/fitness-lifestyle/running-protein-category-guide",
  "/guides/fitness-lifestyle/sports-nutrition-guide",
  "/guides/fitness-lifestyle/strength-training-protein",
  "/guides/intake-strategy-health/protein-shake-diet",
  "/guides/intake-strategy-health/high-protein-side-effects",
  "/guides/intake-strategy-health/lean-massup-protein-intake",
  "/guides/intake-strategy-health/light-protein-under-20g",
  "/guides/intake-strategy-health/meal-replacement-strategy",
  "/guides/intake-strategy-health/morning-protein-drink",
  "/guides/intake-strategy-health/muscle-maintenance-protein",
  "/guides/intake-strategy-health/night-protein-drink",
  "/guides/intake-strategy-health/post-workout-protein",
  "/guides/intake-strategy-health/pre-workout-protein",
  "/guides/intake-strategy-health/protein-50g-at-once",
  "/guides/intake-strategy-health/protein-drink-daily",
  "/guides/intake-strategy-health/protein-drink-diarrhea",
  "/guides/intake-strategy-health/protein-drink-empty-stomach",
  "/guides/intake-strategy-health/protein-drink-with-meals",
  "/guides/intake-strategy-health/protein-drink-sugar",
  "/guides/intake-strategy-health/protein-drink-weight-gain",
  "/guides/intake-strategy-health/protein-drink-without-exercise",
  "/guides/intake-strategy-health/protein-shake-effects",
  "/guides/intake-strategy-health/protein-shake-per-day",
  "/guides/intake-strategy-health/protein-bar-per-day",
  "/guides/intake-strategy-health/soymilk-per-day",
  "/guides/intake-strategy-health/greek-yogurt-per-day",
  "/guides/product-selection-comparison/greek-yogurt-calories",
  "/guides/product-selection-comparison/soymilk-calories",
  "/guides/product-selection-comparison/protein-bar-calories",
  "/guides/product-selection-comparison/protein-drink-calories",
  "/guides/product-selection-comparison/protein-powder-calories",
  "/guides/intake-strategy-health/protein-powder-per-day",
  "/guides/product-selection-comparison/wpi-protein-guide",
  "/guides/product-selection-comparison/isolated-soy-protein-guide",
  "/guides/product-selection-comparison/milk-protein-mpc-mpi-guide",
  "/guides/intake-strategy-health/glp1-protein",
  "/guides/intake-strategy-health/pregnancy-protein",
  "/guides/intake-strategy-health/teen-protein",
  "/guides/intake-strategy-health/kidney-disease-protein",
  "/guides/intake-strategy-health/protein-timing",
  "/guides/intake-strategy-health/senior-protein-strategy",
  "/guides/intake-strategy-health/weight-management-protein",
  "/guides/market-insights/brand-analysis",
  "/guides/market-insights/global-protein-market",
  "/guides/market-insights/ingredient-trends",
  "/guides/market-insights/new-product-analysis",
  "/guides/market-insights/protein-drink-ad-checklist",
  "/guides/market-insights/protein-content-interest-data",
  "/guides/market-insights/protein-drink-trend-2026",
  "/guides/market-insights/protein-market-history",
  "/guides/market-insights/protein-rtd-market",
  "/guides/market-insights/seoulmilk-protein-energy",
  "/guides/product-selection-comparison/convenience-protein-bar",
  "/guides/product-selection-comparison/convenience-store-protein-guide",
  "/guides/product-selection-comparison/danbaekhani-protein-shake",
  "/guides/product-selection-comparison/danbaek-lineup",
  "/guides/product-selection-comparison/danbaek-vs-himune",
  "/guides/product-selection-comparison/danbaek-vs-selexs",
  "/guides/product-selection-comparison/diet-protein-bar",
  "/guides/product-selection-comparison/diet-protein-drink-guide",
  "/guides/product-selection-comparison/diet-protein-shake",
  "/guides/product-selection-comparison/diet-protein-yogurt",
  "/guides/product-selection-comparison/doctoru-40g-vs-takefit-monster-43g",
  "/guides/product-selection-comparison/drinking-yogurt-guide",
  "/guides/product-selection-comparison/dryou-lineup",
  "/guides/product-selection-comparison/flymill-protein-shake",
  "/guides/product-selection-comparison/flymill-vs-danbaekhani",
  "/guides/product-selection-comparison/greek-vs-protein-yogurt",
  "/guides/product-selection-comparison/greek-yogurt-guide",
  "/guides/product-selection-comparison/high-protein-40g-comparison",
  "/guides/product-selection-comparison/high-protein-50g-comparison",
  "/guides/product-selection-comparison/himune-lineup",
  "/guides/product-selection-comparison/labnoshe-slim-shake",
  "/guides/product-selection-comparison/labnosh-lineup",
  "/guides/product-selection-comparison/lactose-free-protein-drink",
  "/guides/product-selection-comparison/low-calorie-protein-products-guide",
  "/guides/product-selection-comparison/low-sugar-protein-drink-guide",
  "/guides/product-selection-comparison/low-sugar-protein-products-guide",
  "/guides/product-selection-comparison/high-protein-soymilk-guide",
  "/guides/product-selection-comparison/low-sugar-soymilk-guide",
  "/guides/product-selection-comparison/blackbean-soymilk-guide",
  "/guides/product-selection-comparison/soymilk-vs-protein-drink",
  "/guides/product-selection-comparison/diet-soymilk-guide",
  "/guides/product-selection-comparison/soymilk-protein-ranking",
  "/guides/product-selection-comparison/soymilk-brand-comparison",
  "/guides/product-selection-comparison/morning-soymilk-guide",
  "/guides/product-selection-comparison/pregnancy-soymilk-guide",
  "/guides/product-selection-comparison/protein-powder-top10",
  "/guides/product-selection-comparison/chicken-breast-top10",
  "/guides/product-selection-comparison/protein-snack-top10",
  "/guides/product-selection-comparison/wpi-wpc-isp-powder-guide",
  "/guides/product-selection-comparison/protein-powder-by-purpose",
  "/guides/product-selection-comparison/protein-powder-scoop-guide",
  "/guides/product-selection-comparison/low-sugar-protein-shake-guide",
  "/guides/product-selection-comparison/low-sugar-yogurt-guide",
  "/guides/product-selection-comparison/meal-replacement-protein-bar-guide",
  "/guides/product-selection-comparison/meal-replacement-protein-shake-guide",
  "/guides/product-selection-comparison/morning-protein-products-guide",
  "/guides/product-selection-comparison/morning-protein-shake",
  "/guides/product-selection-comparison/newcare-41g-vs-25g",
  "/guides/product-selection-comparison/newcare-allprotein",
  "/guides/product-selection-comparison/newcare-for-50s",
  "/guides/product-selection-comparison/newcare-plant-vs-lactosefree",
  "/guides/product-selection-comparison/newcare-protein-water-guide",
  "/guides/product-selection-comparison/newcare-vs-hymune",
  "/guides/product-selection-comparison/newcare-vs-sellex",
  "/guides/product-selection-comparison/nutrition-criteria",
  "/guides/product-selection-comparison/oliveyoung-protein-products-guide",
  "/guides/product-selection-comparison/oliveyoung-protein-shake",
  "/guides/product-selection-comparison/post-workout-protein-shake-guide",
  "/guides/product-selection-comparison/protein-bar-top10",
  "/guides/product-selection-comparison/protein-bar-protein-ranking",
  "/guides/product-selection-comparison/protein-category-guide",
  "/guides/product-selection-comparison/protein-density-ranking",
  "/guides/product-selection-comparison/protein-drink-beginners-guide",
  "/guides/product-selection-comparison/protein-drink-box-value",
  "/guides/product-selection-comparison/protein-drink-by-content",
  "/guides/product-selection-comparison/protein-drink-by-flavor",
  "/guides/product-selection-comparison/protein-drink-for-50s",
  "/guides/product-selection-comparison/protein-drink-for-diabetes",
  "/guides/product-selection-comparison/protein-drink-guide",
  "/guides/product-selection-comparison/protein-drink-taste-tips",
  "/guides/product-selection-comparison/protein-drink-top10",
  "/guides/product-selection-comparison/protein-drink-vs-protein-shake",
  "/guides/product-selection-comparison/protein-shake-calorie-ranking",
  "/guides/product-selection-comparison/protein-shake-protein-ranking",
  "/guides/product-selection-comparison/protein-shake-for-women",
  "/guides/product-selection-comparison/protein-shake-flavor-guide",
  "/guides/product-selection-comparison/protein-shake-guide",
  "/guides/product-selection-comparison/protein-shake-nutrition-label-guide",
  "/guides/product-selection-comparison/protein-shake-top7",
  "/guides/product-selection-comparison/takefit-breadmeal-protein-shake",
  "/guides/product-selection-comparison/protein-yogurt-top5",
  "/guides/product-selection-comparison/selexs-lineup",
  "/guides/product-selection-comparison/selex-vs-himune",
  "/guides/product-selection-comparison/selex-vs-takefit-vs-himune",
  "/guides/product-selection-comparison/shakebaby-protein-shake",
  "/guides/product-selection-comparison/shakebaby-vs-danbaekhani",
  "/guides/product-selection-comparison/protein-shake-new-products-2026",
  "/guides/product-selection-comparison/delight-project-shake-flavors",
  "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake",
  "/guides/product-selection-comparison/takefit-lineup",
  "/guides/product-selection-comparison/takefit-vs-himune",
  "/guides/product-selection-comparison/unsweetened-greek-yogurt-guide",
  "/guides/running/basics",
  "/guides/running/race-week",
  "/guides/tools",
].filter((r) => !REDIRECT_ONLY_ROUTES.has(r));

const STATIC_CURATION_ROUTES: string[] = [
  "/curation/running",
].filter((r) => !REDIRECT_ONLY_ROUTES.has(r));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const compareGuideLastModified = new Map(
    getAllCompareGuideConfigs()
      .filter((config) => Boolean(config.updatedAt))
      .map((config) => [
        `/guides/product-selection-comparison/${config.slug}`,
        new Date(config.updatedAt!),
      ]),
  );
  for (const config of CATEGORY_GUIDE_CONFIGS) {
    if (config.updatedAt) {
      compareGuideLastModified.set(
        `/guides/product-selection-comparison/${config.slug}`,
        new Date(config.updatedAt),
      );
    }
  }

  const curationRoutes = getAllCurations().map((curation) => `/curation/${curation.slug}`);
  // /topics/* 는 얇은 랜딩이라 noindex 처리했으므로 사이트맵에서 제외한다
  const topicRoutes: string[] = [];
  const compareRoutes = getAllCompareLandings()
    .filter((landing) => !(landing.slug in compareCanonicalOverrides) && !compareNoindexSlugs.has(landing.slug))
    .map((landing) => `/compare/${landing.slug}`);
  const pickRoutes = getAllPickSlugs()
    .filter((slug) => !(slug in picksRetired))
    .map((slug) => `/picks/${slug}`);

  const allRoutes = Array.from(
    new Set([
      ...staticRoutes,
      ...RANKING_ROUTES,
      ...STATIC_GUIDE_ROUTES,
      ...STATIC_CURATION_ROUTES,
      ...curationRoutes,
      ...topicRoutes,
      ...compareRoutes,
      ...pickRoutes,
    ]),
  );

  const allProducts = [
    ...mockProducts,
    ...barProductsWithGrades,
    ...shakeProducts,
    ...soymilkProducts,
    ...powderProducts,
    ...chickenProducts,
    ...snackProducts,
    ...yogurtProductsWithGrades,
  ];
  const productRoutes = allProducts
    .filter((p) => p.slug)
    .map((p) => ({ slug: p.slug!, productType: p.productType }));
  // 제품 1~2개짜리 브랜드 페이지는 내용이 얇아 사이트맵에서 뺀다(페이지 자체는 유지). 구글이 이미
  // 발견됨-크롤링 안 됨 상태로 쌓아 둔 URL이 많아, 색인될 가능성이 높은 페이지에 크롤링을 집중시킨다.
  const brandEntries: MetadataRoute.Sitemap = getBrandSummary(allProducts)
    .filter((brand) => brand.total >= 3)
    .map((brand) => ({
    url: `${SITE_URL}/brands/${brand.slug}`,
    lastModified: new Date("2026-10-09"),
    changeFrequency: "monthly" as const,
    priority: 0.72,
  }));

  const staticEntries: MetadataRoute.Sitemap = allRoutes.map((route) => {
    const configDate = compareGuideLastModified.get(route);
    const knownDate = PAGE_DATES[route];
    // Google only uses lastmod when it reflects a real content update. Omit unknown dates.
    const lastModified = RECENT_REVISION_DATES.get(route) ?? (route.startsWith("/ranking/") ? new Date("2027-01-01") : undefined) ?? (REVISED_2026_10_09.has(route) ? REVISED_DATE : (configDate ?? (knownDate ? new Date(knownDate) : undefined)));
    return {
      url: `${SITE_URL}${route}`,
      lastModified,
      changeFrequency:
        route === "/" || route === "/drinks" || route === "/bars" || route === "/yogurt" || route === "/shake" || route === "/soymilk" || route === "/powder" || route === "/chicken" || route === "/snack" || route === "/ranking"
          ? ("daily" as const)
          : route.startsWith("/guides/") || route.startsWith("/curation/") || route.startsWith("/topics/") || route.startsWith("/compare/") || route.startsWith("/picks/")
            ? ("weekly" as const)
            : ("monthly" as const),
      priority:
        route === "/"
          ? 1
          : route === "/guides" || route === "/recommend" || route === "/ranking"
            ? 0.9
            : route === "/drinks" || route === "/bars" || route === "/yogurt" || route === "/shake" || route === "/soymilk" || route === "/powder" || route === "/chicken" || route === "/snack"
              ? 0.88
              : route.startsWith("/curation/")
                ? 0.85
                : route.startsWith("/picks/")
                  ? 0.84
                  : route.startsWith("/topics/")
                    ? 0.83
                    : route.startsWith("/compare/")
                      ? 0.82
                      : route.startsWith("/guides/")
                        ? 0.8
                        : 0.7,
    };
  });

  const productEntries: MetadataRoute.Sitemap = productRoutes.map(({ slug, productType }) => ({
    url: `${SITE_URL}/product/${slug}`,
    lastModified: new Date(PRODUCT_DATES[productType ?? ""] ?? FALLBACK_PRODUCT_DATE),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticEntries, ...brandEntries, ...productEntries];
}
