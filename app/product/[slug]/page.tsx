import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminQuickEdit from "../../components/AdminQuickEdit";
import ProductViewTracker from "../../components/ProductViewTracker";
import RecentlyViewedTracker from "../../components/RecentlyViewedTracker";
import RecentlyViewedSection from "../../components/RecentlyViewedSection";
import ShareButton from "../../components/ShareButton";
import AffiliateDisclosure from "../../components/AffiliateDisclosure";
import CommercialAdSection from "../../components/CommercialAdSection";
import BackButton from "../../components/BackButton";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import MetricBadgeGroup from "../../components/MetricBadgeGroup";
import NutritionDetailSection from "../../components/NutritionDetailSection";
import { withTopic } from "../../lib/koreanParticle";
import ProductBadge from "../../components/ProductBadge";
import { getSoymilkProteinRange } from "../../lib/productFilters";
import ProductDetailBuyWrapper from "../../components/ProductDetailBuyWrapper";
import RankingReturnLink from "../../components/RankingReturnLink";
import GoldboxStrip from "../../components/GoldboxStrip";
import ProductCvsDealNote from "../../components/ProductCvsDealNote";
import PurchaseLinkButton from "../../components/PurchaseLinkButton";
import RelatedLinkCards from "../../components/RelatedLinkCards";
import TrackedLink from "../../components/TrackedLink";
import YoutubeLiteEmbed from "../../components/YoutubeLiteEmbed";
import {
  type ProductDetailProps,
} from "../../data/products";
import newProductsRaw from "../../data/newProducts.json";
import tvAdProductsRaw from "../../data/tvAdProducts.json";
import {
  formatProductBadgeLabel,
  getMetricBadgeAriaLabel,
  getMetricBadgeTooltip,
  getProductBadgeTone,
} from "../../components/productBadgeUtils";
import ProductReviewSection from "../../components/ProductReviewSection";
import ServingBasisNotice from "../../components/ServingBasisNotice";
import { getAllProducts, getNutritionDetail } from "../../data/products";
import { getAllCompareLandings } from "../../data/compareLandings";
import { compareLandingHref as canonicalCompareHref, compareNoindexSlugs } from "../../data/compareCanonicalOverrides";
import { brandToSlug } from "../../lib/brandHubs";
import productEditorialData from "../../data/productEditorial.json";
import { BAR_MIN_PROTEIN_G, getCategoryHref, getCategoryLabel, isProteinSnackBar } from "../../lib/categories";
import {
  getAllStaticProducts,
  getStaticProductBySlug,
  getStaticProductsByCategory,
} from "../../lib/productDataStatic";
import { getProductImageUrl, getProductSeoImage, getProductSpecImageUrl } from "../../lib/productImage";
import specSearchTitleSlugs from "../../data/specSearchTitleSlugs.json";
import { formatProductLabel } from "../../lib/productLabel";
import { getSimilarProducts } from "../../lib/similarProducts";
import { getProductPosition } from "../../lib/productPosition";
import {
  getCoupangRedirectHref,
  getKnownSourceCoupangUrlBySlug,
  getNaverSearchUrl,
  getOfficialMallUrl,
  normalizeCoupangUrl,
} from "../../lib/purchaseLinks";
import { isComparableServing } from "../../lib/servingScope";
import { brandHeadingName, labelWithSearchAlias } from "@/app/lib/brandSearchAliases";
import { formatSugar } from "@/app/lib/sugarLabel";
import { POWDER_SCOOPS_PER_SERVING } from "@/app/data/powderScoopCounts";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const NEW_PRODUCT_SLUGS = new Set((newProductsRaw as Array<{ slug: string }>).map((item) => item.slug));
// 2026-12부터는 신제품을 쿠팡 링크 없이 먼저 등록한다. 링크가 없다고 '단종'으로 적지 않는다.
const LINK_PENDING_SLUGS = new Set((newProductsRaw as Array<{ slug: string; addedAt: string }>).filter((item) => item.addedAt >= "2026-12-01").map((item) => item.slug));
const TV_AD_PRODUCTS_MAP = new Map(
  (tvAdProductsRaw as Array<{ slug: string; model: string; year: number; adUrl?: string }>).map((item) => [
    item.slug,
    item,
  ]),
);

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getAllStaticProducts()
    .filter((product) => product.slug)
    .map((product) => ({
      slug: product.slug,
    }));
}

function getProductKindLabel(productType?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack") {
  return getCategoryLabel(productType ?? "drink");
}

function getMetricLine(product: ProductDetailProps) {
  const parts = [
    `${product.productType === "snack" && product.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${product.proteinPerServing}g`,
    product.calories != null ? `${product.calories}kcal` : null,
    product.sugar != null ? `당류 ${formatSugar(product)}` : null,
    product.density ? product.density : null,
  ].filter(Boolean);

  return parts.join(" · ");
}

function getProductFaqs(product: ProductDetailProps) {
  const categoryHref = getCategoryHref((product.productType ?? "drink") as "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack");
  const categoryLabel = getProductKindLabel(product.productType);

  const baseFaqs = [
    {
      question: `${formatProductLabel(product.brand, product.name)}은 어떤 기준으로 보면 되나요?`,
      answer: `${formatProductLabel(product.brand, product.name)}은 ${getMetricLine(product)} 기준으로 먼저 보는 편이 좋습니다. 같은 ${categoryLabel} 안에서는 단백질 총량, 당류, 칼로리, 용량당 밀도를 같이 비교해야 실제 체감 차이가 잘 보입니다.`,
    },
    {
      question: `이 제품과 비슷한 ${withTopic(categoryLabel)} 어디서 더 볼 수 있나요?`,
      answer: `ProteinLab ${categoryLabel} 목록 페이지(${categoryHref})와 비교 페이지에서 비슷한 스펙 제품을 한 번에 볼 수 있습니다. 특히 같은 카테고리 제품끼리 비교하면 목적별 차이가 더 명확합니다.`,
    },
    {
      question: `구매 전에 마지막으로 확인할 포인트는 무엇인가요?`,
      answer: `제품 자체 스펙만 보지 말고, 박스 가격, 맛 옵션, 구매 채널, 그리고 내 사용 목적에 맞는지까지 같이 보는 편이 좋습니다. 다이어트 목적이면 당류와 칼로리, 운동 목적이면 단백질 총량과 밀도를 우선 확인하면 됩니다.`,
    },
  ];

  if ((product.proteinPerServing ?? 0) >= 40 && !(product.productType === "snack" && product.nutritionBasis === "per_100g")) {
    baseFaqs.push({
      question: `${formatProductLabel(product.brand, product.name)}, 단백질 ${product.proteinPerServing}g을 한 번에 먹어도 되나요?`,
      answer: `신장 기능이 정상인 성인이라면 일시적으로 섭취하는 것 자체가 즉시 위험하지는 않지만, 소화 부담(더부룩함·가스)이 흔하게 나타날 수 있습니다. 평소 운동을 자주 하지 않거나 식사에서 단백질을 충분히 섭취하고 있다면 20~30g대 제품이 더 부담 없을 수 있습니다. 자세한 기준은 고단백 음료 부담·부작용 가이드(/guides/intake-strategy-health/high-protein-side-effects)에서 확인할 수 있습니다.`,
    });
  }

  return baseFaqs;
}

function renderSummaryMetricValue(value: string, isCompact: boolean) {
  if (!isCompact) {
    return value;
  }

  const [metricValue, metricUnit] = value.split("/");

  if (!metricUnit) {
    return value;
  }

  return (
    <span className="flex min-w-0 flex-col">
      <span>{metricValue}</span>
      <span className="text-[11px] font-semibold leading-tight text-[#6b6b6b]">
        /{metricUnit}
      </span>
    </span>
  );
}

function getTasteAwardStars(rating?: string) {
  const count = Number(rating?.match(/\d+/)?.[0] ?? 0);
  if (!count) return null;
  return "★".repeat(Math.min(count, 3));
}

function getShakePositioning(product: ProductDetailProps) {
  const calories = product.calories ?? 0;
  const fiber = product.nutritionPerBottle?.fiberG ?? 0;
  const sugar = product.sugar ?? 0;

  if (calories >= 150 && product.proteinPerServing >= 15 && fiber >= 4) {
    return "식사대용형";
  }
  if (sugar <= 3) {
    return "저당형";
  }
  return "운동보충형";
}

// 제품별 고유 설명(성분표·데이터로 계산한 근거만, sources는 내부 기록용이라 화면에 내지 않는다).
type ProductEditorial = {
  summary: string;
  points: string[];
  goodFor: string[];
  watchOut: string[];
  compareSlugs: string[];
};
const PRODUCT_EDITORIAL = productEditorialData as unknown as Record<string, ProductEditorial>;

const PRODUCT_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  // 라벨에 1개 무게가 없어 35g 환산값 대신 라벨 그대로 100g당으로 적는다(2026-12-29).
  "nobrand-proteinbar-mini": {
    title: "노브랜드 단백질바 미니 100g당 단백질 20g · 당류 19g · 470kcal — 바 성분 비교",
    description: "노브랜드 단백질바 미니(총 224g) 성분표는 100g당 단백질 20g·당류 19g·470kcal입니다. 1개 무게는 성분표에 없어, 35g으로 환산하면 단백질 7g·165kcal입니다. 다른 단백질 바와 비교하세요.",
  },
  "labnosh-protein-perfect-choco-350": {
    title: "랩노쉬 프로틴 드링크 퍼펙트 초코 | 27g·125kcal·당류 0g",
    description: "랩노쉬 프로틴 드링크 퍼펙트 초코 350mL의 단백질 27g·125kcal·당류 0g 성분과 저당 운동 보충 적합성을 확인하고 다른 맛과 비교합니다.",
  },
  "labnosh-protein-perfect-cookie-cream-350": {
    title: "랩노쉬 프로틴 드링크 퍼펙트 쿠키앤크림 | 27g·135kcal·당류 0g",
    description: "랩노쉬 프로틴 드링크 퍼펙트 쿠키앤크림 350mL의 단백질 27g·135kcal·당류 0g 성분과 저당 운동 보충 적합성을 확인하고 초코 등 다른 맛과 비교합니다.",
  },
};

// '제품명 + 성분표' 검색어 시험(2026-11-07): 성분표 원본이 있는 조회 상위 30개만 제목·설명에 '성분표'를 넣는다.
const SPEC_SEARCH_TITLE_SLUGS = new Set<string>(specSearchTitleSlugs.slugs);

// 같은 카테고리 안 위치(화면 '카테고리 내 위치'와 검색 설명이 같은 값을 쓴다). 파우더는 게이너를 빼고, 닭가슴살·과자는 내지 않는다.
function getPositionFor(product: ProductDetailProps) {
  const category = (product.productType ?? "drink") as "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  if (category === "chicken" || category === "snack") return null;
  const pool = getStaticProductsByCategory(category);
  if (category === "powder") {
    return product.powderType === "gainer" ? null : getProductPosition(product, pool.filter((p) => p.powderType !== "gainer"));
  }
  return getProductPosition(product, pool);
}

const POSITION_KIND_LABEL: Record<string, string> = {
  drink: "단백질 음료",
  bar: "단백질 바",
  yogurt: "단백질 요거트",
  shake: "단백질 쉐이크",
  soymilk: "두유",
  powder: "단백질 파우더",
};

// 검색 설명에 넣을 순위(2026-12-19 실험 1219-2): 상위 20% 안에 드는 것만, 최대 2개.
function buildPositionFacts(product: ProductDetailProps): string | null {
  const position = getPositionFor(product);
  if (!position) return null;
  const top = (rank: number) => rank <= Math.max(3, Math.floor(position.total * 0.2));
  const facts: string[] = [];
  if (top(position.ranks.protein)) facts.push(`단백질 ${position.ranks.protein}위`);
  if (product.sugar !== 0 && top(position.ranks.sugar)) facts.push(`당류 낮은 순 ${position.ranks.sugar}위`);
  if (facts.length < 2 && top(position.ranks.efficiency)) facts.push(`100kcal당 단백질 ${position.ranks.efficiency}위(${position.ranks.efficiencyValue}g)`);
  if (facts.length === 0) return null;
  return `${POSITION_KIND_LABEL[product.productType ?? "drink"] ?? getProductKindLabel(product.productType)} ${position.total}종 중 ${facts.slice(0, 2).join("·")}.`;
}

function buildProductDescription(product: ProductDetailProps): string {
  const override = PRODUCT_SEO_OVERRIDES[product.slug];
  if (override) return override.description;

  const metrics = [
    `${product.productType === "snack" && product.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${product.proteinPerServing}g`,
    product.calories != null ? `${product.calories}kcal` : null,
    product.sugar != null ? `당류 ${formatSugar(product)}` : null,
  ].filter(Boolean);
  const tail =
    product.productType === "drink"
      ? "비슷한 제품과 성분 비교, 구매 전 체크포인트를 바로 확인하세요."
      : product.productType === "shake"
        ? "다이어트·벌크업 기준으로 비슷한 쉐이크와 바로 비교해보세요."
        : product.productType === "bar"
          ? "칼로리·당류 기준으로 비슷한 단백질 바와 한눈에 비교하세요."
          : product.productType === "soymilk"
            ? "단백질·당류 기준으로 비슷한 두유와 한눈에 비교하세요."
            : product.productType === "powder"
              ? "1회 제공량 기준으로 비슷한 단백질 파우더와 한눈에 비교하세요."
              : product.productType === "chicken"
                ? "1팩 단백질·100g당 단백질·단백질 1g당 나트륨 기준으로 다른 닭가슴살과 비교하세요."
                : product.productType === "snack"
                  ? "1봉 단백질·100g당 단백질·당류·열량 기준으로 다른 단백질 과자·시리얼과 비교하세요."
              : "당류·단백질 기준으로 비슷한 요거트와 한눈에 비교하세요.";
  const facts = buildPositionFacts(product);
  const rest = facts ? `${facts} ${tail}` : tail;
  if (SPEC_SEARCH_TITLE_SLUGS.has(product.slug)) {
    return `${formatProductLabel(product.brand, product.name)} 성분표 원본으로 확인한 영양성분 — ${metrics.join(" · ")}. ${rest}`;
  }
  return `${formatProductLabel(product.brand, product.name).replace(product.brand, brandHeadingName(product.brand))} — ${metrics.join(" · ")}. ${rest}`;
}

function buildProductTitle(product: ProductDetailProps): string {
  const override = PRODUCT_SEO_OVERRIDES[product.slug];
  if (override) return override.title;

  const kind = getProductKindLabel(product.productType);
  if (product.productType === "chicken") {
    const metrics = [`단백질 ${product.proteinPerServing}g`, product.sodium != null ? `나트륨 ${product.sodium}mg` : null, product.calories != null ? `${product.calories}kcal` : null].filter(Boolean).join(" · ");
    return `${labelWithSearchAlias(formatProductLabel(product.brand, product.name), product.brand)} ${metrics} — 닭가슴살 성분 비교`;
  }
  if (product.productType === "snack") {
    const protein = `${product.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${product.proteinPerServing}g`;
    const metrics = [protein, product.sugar != null ? `당류 ${formatSugar(product)}` : null, product.calories != null ? `${product.calories}kcal` : null].filter(Boolean).join(" · ");
    return `${labelWithSearchAlias(formatProductLabel(product.brand, product.name), product.brand)} ${metrics} — 단백질 과자·시리얼 성분 비교`;
  }
  // 이름이 '단백질'로 끝나면(예: 검은콩 저당 식물성 단백질) '단백질 단백질 9g'이 되지 않게 숫자만 붙인다(2026-12-17).
  const protein = product.name.trim().endsWith("단백질") ? `${product.proteinPerServing}g` : `단백질 ${product.proteinPerServing}g`;
  // 네이버 자동완성에 "○○ 칼로리"가 많아(닥터유 단백질바·커클랜드 프로틴바·그릭요거트, 2026-10-20) 칼로리도 같이 넣는다.
  const metrics = [
    protein,
    product.sugar != null ? `당류 ${formatSugar(product)}` : null,
    product.calories != null ? `${product.calories}kcal` : null,
  ].filter(Boolean).join(" · ");
  const suffix = SPEC_SEARCH_TITLE_SLUGS.has(product.slug) ? `성분표·${kind} 비교` : `${kind} 성분 비교`;
  return `${labelWithSearchAlias(formatProductLabel(product.brand, product.name), product.brand)} ${metrics} — ${suffix}`;
}

function getCategoryDetailHref(category: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack"): string {
  if (category === "drink") return "/drinks";
  return getCategoryHref(category);
}

function buildRecommendedFor(product: ProductDetailProps): string[] {
  if (product.productType === "snack" && product.nutritionBasis === "per_100g") {
    return ["우유를 붓기 전 100g당 영양성분으로 시리얼·그래놀라를 비교하려는 분"];
  }
  const recs: string[] = [];
  if ((product.proteinPerServing ?? 0) >= 20) recs.push("운동 후 단백질 보충이 필요한 분");
  if ((product.sugar ?? 10) <= 2) recs.push("당류가 낮은 단백질 제품을 찾는 분");
  if (product.calories != null && product.calories <= 130) recs.push("칼로리 부담 없이 단백질을 보충하고 싶은 분");
  if (recs.length === 0) recs.push("영양성분을 비교해 자신에게 맞는 제품을 선택하려는 분");
  return recs.slice(0, 3);
}

/** 이 제품(없으면 같은 브랜드 제품)이 들어간 비교 랜딩을 찾는다. 예전에는 카테고리마다 랜딩 1개로 고정돼 있었다. */
function findRelevantCompareLanding(product: ProductDetailProps) {
  const landings = getAllCompareLandings();
  const brandBySlug = new Map(getAllProducts().map((item) => [item.slug, item.brand]));
  // 이 제품이 들어간 랜딩이 여러 개면 같은 브랜드 제품 비율이 높은 것(맛별·종류별 비교)을 먼저 쓴다(2026-10-21).
  // 예전에는 목록의 첫 번째 일치 랜딩을 써서 다른 브랜드와의 1:1 비교가 잡히는 경우가 많았다.
  const share = (landing: (typeof landings)[number]) =>
    landing.productSlugs.filter((slug) => brandBySlug.get(slug) === product.brand).length / landing.productSlugs.length;
  const exact = landings
    .filter((landing) => landing.productSlugs.includes(product.slug))
    .sort((a, b) => share(b) - share(a) || b.productSlugs.length - a.productSlugs.length)[0];
  if (exact) return exact;
  return (
    landings.find((landing) => landing.productSlugs.some((slug) => brandBySlug.get(slug) === product.brand)) ?? null
  );
}

function getShakeGuideLink(product: ProductDetailProps) {
  const brandGuides: Record<string, { href: string; title: string; description: string }> = {
    "랩노쉬": {
      href: "/guides/product-selection-comparison/labnosh-lineup",
      title: "랩노쉬 쉐이크 라인업 비교",
      description: "랩노쉬 쉐이크와 고단백 제품군의 차이를 한 번에 확인합니다.",
    },
    "플라이밀": {
      href: "/guides/product-selection-comparison/flymill-protein-shake",
      title: "플라이밀 쉐이크 맛별 비교",
      description: "플라이밀 맛별 단백질·당류·칼로리 차이를 확인합니다.",
    },
    "단백하니": {
      href: "/guides/product-selection-comparison/danbaekhani-protein-shake",
      title: "단백하니 쉐이크 맛별 비교",
      description: "단백하니 라인업을 저당과 칼로리 기준으로 비교합니다.",
    },
    "쉐이크베이비": {
      href: "/guides/product-selection-comparison/shakebaby-protein-shake",
      title: "쉐이크베이비 5종 비교",
      description: "쉐이크베이비 맛별 성분과 선택 기준을 확인합니다.",
    },
    "프로티원": {
      href: "/compare/proteone-vs-itthefit-shake",
      title: "프로티원 쉐이크 비교",
      description: "프로티원 맛별 단백질 밀도와 저당 기준을 확인합니다.",
    },
    "테이크핏": {
      href: "/guides/product-selection-comparison/takefit-breadmeal-protein-shake",
      title: "테이크핏 브레드밀 4종 비교",
      description: "브레드밀 맛별 단백질·당류·칼로리를 비교합니다.",
    },
    "딜라이트 프로젝트": {
      href: "/guides/product-selection-comparison/delight-project-shake-flavors",
      title: "딜라이트 프로젝트 맛별 비교",
      description: "딜라이트 프로젝트 쉐이크의 맛과 성분 차이를 확인합니다.",
    },
    "매일한끼": {
      href: "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake",
      title: "매일한끼 vs 한손한끼 비교",
      description: "두 한 끼형 쉐이크 브랜드의 성분과 맛 구성을 비교합니다.",
    },
    "한손한끼": {
      href: "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake",
      title: "한손한끼 vs 매일한끼 비교",
      description: "두 한 끼형 쉐이크 브랜드의 성분과 맛 구성을 비교합니다.",
    },
    "스포식스": {
      href: "/guides/product-selection-comparison/protein-shake-new-products-2026",
      title: "2026 쉐이크 신제품 비교",
      description: "스포식스를 포함한 신규 쉐이크 24종을 함께 비교합니다.",
    },
  };

  if (brandGuides[product.brand]) return brandGuides[product.brand];

  const fiber = product.nutritionPerBottle?.fiberG ?? 0;
  if ((product.sugar ?? 99) <= 3) {
    return {
      href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide",
      title: "저당 단백질 쉐이크 추천",
      description: "당류 3g 이하 제품군에서 비슷한 후보를 비교합니다.",
    };
  }
  if ((product.calories ?? 0) >= 150 && fiber >= 4) {
    return {
      href: "/guides/product-selection-comparison/meal-replacement-protein-shake-guide",
      title: "식사대용 단백질 쉐이크 가이드",
      description: "칼로리와 식이섬유를 함께 보고 식사대용 적합성을 확인합니다.",
    };
  }
  if ((product.calories ?? 999) <= 150) {
    return {
      href: "/guides/product-selection-comparison/protein-shake-calorie-ranking",
      title: "단백질 쉐이크 칼로리 순위",
      description: "저칼로리 쉐이크 안에서 이 제품의 위치를 확인합니다.",
    };
  }
  return {
    href: "/guides/product-selection-comparison/protein-shake-flavor-guide",
    title: "단백질 쉐이크 맛 추천",
    description: "초코·곡물·과일·디저트 계열별 제품을 함께 비교합니다.",
  };
}

function buildProductInternalLinks(product: ProductDetailProps) {
  const relevantLanding = findRelevantCompareLanding(product);
  const category = (product.productType ?? "drink") as "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  const categoryHref = getCategoryDetailHref(category);
  const categoryLabel = getProductKindLabel(product.productType);
  if (category === "powder") {
    // 파우더 비교 랜딩(2026-11-04)은 파우더끼리만 고른다. 셀렉스·하이뮨처럼 음료도 있는 브랜드에서 음료 비교가 잡히지 않게.
    const powderSlugs = new Set(getAllProducts().filter((item) => item.productType === "powder").map((item) => item.slug));
    const powderLandings = getAllCompareLandings().filter((landing) => !compareNoindexSlugs.has(landing.slug) && landing.productSlugs.every((slug) => powderSlugs.has(slug)));
    const brandBySlug = new Map(getAllProducts().map((item) => [item.slug, item.brand]));
    const powderLanding =
      powderLandings.find((landing) => landing.productSlugs.includes(product.slug)) ??
      powderLandings.find((landing) => landing.productSlugs.some((slug) => brandBySlug.get(slug) === product.brand)) ??
      null;
    const purposeType = product.powderType === "senior" || product.powderType === "gainer" || product.powderType === "meal";
    return [
      ...(powderLanding
        ? [{ href: `/compare/${powderLanding.slug}`, title: powderLanding.title.split(" | ")[0], description: "이 제품이 들어간 파우더 비교를 1회 단백질·함량·당류로 확인합니다." }]
        : []),
      {
        href: categoryHref,
        title: "단백질 파우더 전체 보기",
        description: "1회 단백질과 단백질 함량 기준으로 파우더 제품을 비교합니다.",
      },
      purposeType
        ? {
            href: "/guides/product-selection-comparison/protein-powder-by-purpose",
            title: "목적별 단백질 파우더 비교",
            description: "시니어·식사대용·게이너·운동용 파우더의 1회 제공량과 열량을 비교합니다.",
          }
        : {
            href: "/guides/product-selection-comparison/wpi-wpc-isp-powder-guide",
            title: "WPI·WPC·분리대두 차이",
            description: "원료 유형별 평균 단백질 함량과 당류를 비교합니다.",
          },
      {
        href: "/guides/product-selection-comparison/protein-powder-scoop-guide",
        title: "단백질 보충제 1스쿱 단백질 비교",
        description: "다른 파우더의 1회 제공량·1회 단백질·한 통 회분과 나란히 봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/protein-powder-top10",
        title: "단백질 파우더 추천 TOP 10",
        description: "단백질 함량(%)이 높고 당류가 낮은 순으로 고른 10종입니다.",
      },
      {
        href: `/brands/${brandToSlug(product.brand)}`,
        title: `${product.brand} 브랜드 보기`,
        description: "같은 브랜드의 등록 제품을 확인합니다.",
      },
    ];
  }
  if (category === "chicken") {
    return [
      { href: categoryHref, title: "닭가슴살 전체 보기", description: "1팩 단백질·100g당 단백질·나트륨 기준으로 닭가슴살을 비교합니다." },
      { href: "/guides/product-selection-comparison/chicken-breast-top10", title: "닭가슴살 추천 TOP 10", description: "100g당 단백질이 높고 단백질 1g당 나트륨이 낮은 순으로 고른 10종입니다." },
      { href: "/methodology", title: "닭가슴살 등록·비교 기준", description: "등록 범위와 수치 계산 방법을 확인합니다." },
      { href: `/brands/${brandToSlug(product.brand)}`, title: `${product.brand} 브랜드 보기`, description: "같은 브랜드의 등록 제품을 확인합니다." },
    ];
  }
  if (category === "snack") {
    return [
      { href: categoryHref, title: "단백질 과자·시리얼 전체 보기", description: "1봉 단백질·100g당 단백질·당류·열량으로 제품을 비교합니다." },
      { href: "/guides/product-selection-comparison/protein-snack-top10", title: "단백질 과자 추천 TOP 10", description: "100g당 단백질이 높고 당류가 낮은 순으로 고른 10개 제품입니다." },
      { href: "/methodology", title: "단백질 과자·시리얼 등록·비교 기준", description: "종류별 등록 범위와 비교 단위를 확인합니다." },
      { href: `/brands/${brandToSlug(product.brand)}`, title: `${product.brand} 브랜드 보기`, description: "같은 브랜드의 등록 제품을 확인합니다." },
    ];
  }
  const sugar = product.sugar ?? null;
  const calories = product.calories ?? null;
  const protein = product.proteinPerServing;
  const compareLandingHref =
    category === "drink"
      ? "/guides/product-selection-comparison/newcare-vs-sellex" // /compare/newcare-vs-sellex-drink 의 대표 주소(compareCanonicalOverrides)
      : category === "bar"
        ? "/compare/doctoru-vs-benof-bar"
        : category === "yogurt"
          ? "/compare/greek-yogurt-brand-compare"
          : category === "soymilk"
            ? "/compare/maeil-vs-vegemil-soymilk"
            : "/compare/labnosh-vs-flymill-shake";
  const compareLandingTitle =
    category === "drink"
      ? "음료 비교 랜딩 보기"
      : category === "bar"
        ? "바 비교 랜딩 보기"
        : category === "yogurt"
          ? "요거트 비교 랜딩 보기"
          : category === "soymilk"
            ? "매일 vs 베지밀 두유 비교 보기"
            : "쉐이크 비교 랜딩 보기";
  const topicLink =
    category === "drink"
      ? product.variant?.trim() === "락토프리"
        ? {
            href: "/topics/lactose-free-protein-drink",
            title: "락토프리 단백질 음료 보기",
            description: "유당 부담이 적은 제품 후보만 먼저 모아서 비교합니다.",
          }
        : sugar != null && sugar <= 1
          ? {
              href: "/topics/low-sugar-protein-drink",
              title: "저당 단백질 음료 보기",
              description: "당류 기준으로 비슷한 음료만 다시 좁혀서 비교합니다.",
            }
          : protein >= 20
            ? {
                href: "/topics/high-protein-drink-20g",
                title: "고단백 단백질 음료 보기",
                description: "단백질 20g 이상 제품군과 함께 놓고 차이를 확인합니다.",
              }
            : {
                href: "/topics/protein-drink-recommend",
                title: "단백질 음료 추천 토픽 보기",
                description: "같은 의도로 많이 찾는 음료 묶음을 바로 이어서 확인합니다.",
              }
      : category === "bar"
        ? sugar != null && sugar <= 5
          ? {
              href: "/topics/low-sugar-protein-bar",
              title: "저당 단백질 바 보기",
              description: "당류 부담이 적은 단백질 바 후보를 먼저 모아서 비교합니다.",
            }
          : calories != null && calories <= 200
            ? {
                href: "/topics/low-calorie-protein-bar",
                title: "저칼로리 단백질 바 보기",
                description: "가벼운 열량 기준으로 비슷한 단백질 바를 다시 좁혀봅니다.",
              }
            : {
                href: "/topics/high-protein-bar",
                title: "고단백 단백질 바 보기",
                description: "고단백 바 제품군 안에서 비슷한 후보를 이어서 비교합니다.",
              }
        : category === "yogurt"
          ? sugar != null && sugar <= 5
            ? {
                href: "/topics/low-sugar-yogurt",
                title: "저당 단백질 요거트 보기",
                description: "당류 기준으로 비슷한 요거트 후보만 먼저 비교합니다.",
              }
            : {
                href: "/topics/high-protein-greek-yogurt",
                title: "고단백 그릭요거트 보기",
                description: "고단백 요거트와 그릭요거트 후보를 함께 이어서 볼 수 있습니다.",
              }
          : category === "soymilk"
            ? sugar != null && sugar <= 3
              ? {
                  href: "/curation/soymilk-low-sugar",
                  title: "저당 두유 보기",
                  description: "당류 3g 미만 두유만 모아 단백질과 함께 비교합니다.",
                }
              : {
                  href: "/curation/popular?category=soymilk",
                  title: "인기 두유 보기",
                  description: "많이 찾는 두유를 이어서 비교합니다.",
                }
          : getShakePositioning(product) === "식사대용형"
            ? {
                href: "/topics/meal-replacement-protein-shake",
                title: "식사대용 단백질 쉐이크 보기",
                description: "포만감과 식사 대용 흐름으로 많이 찾는 쉐이크 후보를 이어서 봅니다.",
              }
            : sugar != null && sugar <= 3
              ? {
                  href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide",
                  title: "저당 단백질 쉐이크 보기",
                  description: "당류 기준으로 더 가벼운 쉐이크 후보를 다시 좁혀봅니다.",
                }
              : {
                  href: "/topics/post-workout-protein-shake",
                  title: "운동 후 단백질 쉐이크 보기",
                  description: "운동 후 보충용으로 많이 찾는 쉐이크 후보를 함께 비교합니다.",
                };
  const guideHref =
    category === "drink"
      ? "/guides/product-selection-comparison/protein-drink-guide"
      : category === "bar"
        ? "/guides/product-selection-comparison/protein-bar-top10"
        : category === "yogurt"
          ? "/guides/product-selection-comparison/protein-yogurt-top5"
          : category === "soymilk"
            ? "/guides/product-selection-comparison/high-protein-soymilk-guide"
            : "/guides/product-selection-comparison/protein-shake-guide";
  const guideLink = category === "shake"
    ? getShakeGuideLink(product)
    : {
        href: guideHref,
        title: `${categoryLabel} 선택 가이드`,
        description: "단백질, 당류, 칼로리를 어떤 순서로 볼지 바로 확인합니다.",
      };

  return [
    {
      href: categoryHref,
      title: `${categoryLabel} 더 보기`,
      description: `같은 카테고리 안에서 비슷한 스펙 제품을 한 번에 비교합니다.`,
    },
    topicLink,
    guideLink,
    {
      href: `/compare?slugs=${encodeURIComponent(product.slug)}`,
      title: "이 제품과 비교",
      description: "현재 제품을 기준으로 다른 제품과 수치를 나란히 비교합니다.",
    },
    relevantLanding
      ? {
          // 대표 주소를 가이드로 넘긴 비교 페이지는 대표 주소로 바로 링크한다(2026-10-23).
          href: canonicalCompareHref(relevantLanding.slug),
          title: relevantLanding.title,
          description: "이 제품이 들어간 대표 비교입니다. 수치를 나란히 보고 차이를 바로 읽습니다.",
        }
      : {
          href: compareLandingHref,
          title: compareLandingTitle,
          description: "대표 비교 조합을 먼저 보고 비슷한 제품 차이를 빠르게 읽습니다.",
        },
    {
      href: `/brands/${brandToSlug(product.brand)}`,
      title: `${product.brand} 브랜드 보기`,
      description: "같은 브랜드 안에서 라인업 차이를 빠르게 확인합니다.",
    },
  ];
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const product = getStaticProductBySlug(slug);
  if (!product) return { title: "제품을 찾을 수 없음 | ProteinLab" };

  const seoImage = getProductSeoImage(slug, product.productType);
  const ogImage = seoImage ? `https://proteinlab.kr${seoImage.url}` : undefined;

  return {
    title: buildProductTitle(product),
    description: buildProductDescription(product),
    alternates: {
      canonical: `https://proteinlab.kr/product/${slug}`,
    },
    openGraph: ogImage
      ? {
          title: buildProductTitle(product),
          description: buildProductDescription(product),
          url: `https://proteinlab.kr/product/${slug}`,
          images: [
            seoImage?.isSpec
              ? { url: ogImage, alt: `${formatProductLabel(product.brand, product.name)} 성분표` }
              : { url: ogImage, width: 800, height: 800, alt: formatProductLabel(product.brand, product.name) },
          ],
        }
      : undefined,
    twitter: {
      card: "summary_large_image",
      title: buildProductTitle(product),
      description: buildProductDescription(product),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getStaticProductBySlug(slug);
  if (!product) notFound();

  const gradeLabels = product.gradeTags ?? [];
  // 두유는 등급 대신 1팩 단백질 구간을 카드와 같은 기준으로 제품 페이지 위에도 보여준다(2026-12-14).
  const soymilkTierLabel = product.productType === "soymilk" && product.proteinPerServing > 0
    ? `${getSoymilkProteinRange(product)} 두유`
    : null;
  const isNewProduct = NEW_PRODUCT_SLUGS.has(product.slug);
  const tvAdInfo = TV_AD_PRODUCTS_MAP.get(product.slug);
  const gradeDescs = product.gradeDescriptions ?? ["-", "-", "-"];
  const isBar = product.productType === "bar";
  const isYogurt = product.productType === "yogurt";
  const isShake = product.productType === "shake";
  const isPowder = product.productType === "powder";
  const isChicken = product.productType === "chicken";
  const isSnack = product.productType === "snack";
  const isSnackBar = isProteinSnackBar(product);
  const editorial = product.slug ? PRODUCT_EDITORIAL[product.slug] : undefined;
  const editorialCompare = (editorial?.compareSlugs ?? [])
    .map((compareSlug) => getStaticProductBySlug(compareSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item?.slug));
  const productImageUrl = getProductImageUrl(product.slug);
  const productSpecImageUrl = getProductSpecImageUrl(product.slug, product.productType);
  const productSeoImage = getProductSeoImage(product.slug, product.productType);
  const category = (product.productType ?? "drink") as "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  const faqItems = getProductFaqs(product);
  const hasCapacityInName = Boolean(product.capacity && product.name.includes(product.capacity));
  const metaParts = [
    product.manufacturer,
    hasCapacityInName ? null : product.capacity,
    product.variant && product.variant !== "일반" ? product.variant : null,
  ].filter(Boolean);
  const metaLine = metaParts.join(" ");
  const rawCoupangUrl =
    normalizeCoupangUrl(product.coupangUrl) ??
    getKnownSourceCoupangUrlBySlug(product.slug);
  const resolvedCoupangHref = getCoupangRedirectHref(
    rawCoupangUrl,
    product.productType ?? null,
    product.slug,
  );
  // 판매 중단(쿠팡 링크 없음) 제품: 같은 카테고리에서 실제 쿠팡 링크가 있는 대체 후보 3개.
  // 같은 브랜드 우선, 1회 단백질 차이가 작은 순, 당류가 더 높으면 감점. 두유는 링크 준비 중이라 제외.
  const discontinuedAlternatives =
    !resolvedCoupangHref && category !== "soymilk"
      ? getAllProducts()
          .filter((item) => item.slug !== product.slug && (item.productType ?? "drink") === category && !item.needsServingCheck)
          .map((item) => ({
            item,
            href: getCoupangRedirectHref(normalizeCoupangUrl(item.coupangUrl) ?? getKnownSourceCoupangUrlBySlug(item.slug), item.productType ?? null, item.slug),
          }))
          .filter((entry): entry is { item: ProductDetailProps; href: string } => Boolean(entry.href))
          .map((entry) => ({
            ...entry,
            score:
              (entry.item.brand === product.brand ? 0 : 10) +
              Math.abs(entry.item.proteinPerServing - product.proteinPerServing) +
              Math.max(0, (entry.item.sugar ?? 0) - (product.sugar ?? 0)) * 0.5,
          }))
          .sort((x, y) => x.score - y.score)
          .slice(0, 3)
          .map(({ item, href }) => ({
            slug: item.slug,
            brand: item.brand,
            name: formatProductLabel(item.brand, item.name),
            imageUrl: getProductImageUrl(item.slug) ?? null,
            href,
            facts: [`${item.productType === "snack" && item.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${item.proteinPerServing}g`, item.sugar != null ? `당류 ${formatSugar(item)}` : null].filter((x): x is string => Boolean(x)),
            reason: item.brand === product.brand ? "같은 브랜드" : "단백질·당류가 비슷한 다른 브랜드",
          }))
      : [];
  // 1회 기준 비교가 가능한 제품만 버튼 위에 핵심 수치를 보여준다(대용량 통은 용기 전체 수치라 제외).
  const quickFacts =
    !product.needsServingCheck && isComparableServing(product)
      ? [
          product.proteinPerServing != null ? `${isSnack && product.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${product.proteinPerServing}g` : null,
          isChicken
            ? product.sodium != null ? `나트륨 ${product.sodium}mg` : null
            : product.sugar != null ? `당류 ${formatSugar(product)}` : null,
          product.calories != null ? `${product.calories}kcal` : null,
        ].filter((fact): fact is string => Boolean(fact))
      : [];
  const naverHref =
    product.naverUrl && product.naverUrl !== "#" && product.naverUrl !== ""
      ? product.naverUrl
      : getNaverSearchUrl(product.brand, product.name);
  const officialMallHref =
    product.officialUrl && product.officialUrl !== "#" && product.officialUrl !== ""
      ? product.officialUrl
      : getOfficialMallUrl(product.brand);
  const detailCategoryHref = getCategoryDetailHref(category);
  const categoryProducts = getStaticProductsByCategory(category);
  const similarProducts = getSimilarProducts(product, categoryProducts, 6);
  // 2026-11-15 시안 ①: 구매 버튼 바로 아래 '다른 맛·비슷한 제품' 최대 3개(쿠팡 링크 있는 것만).
  // 같은 브랜드·같은 용량의 다른 맛 1개를 먼저, 나머지는 비슷한 제품(다른 브랜드 우선) 순.
  const withCoupangHref = (item: ProductDetailProps) => ({
    item,
    href: getCoupangRedirectHref(
      normalizeCoupangUrl(item.coupangUrl) ?? getKnownSourceCoupangUrlBySlug(item.slug),
      item.productType ?? null,
      item.slug,
    ),
  });
  // '같은 제품 다른 맛'은 괄호 안 맛 이름을 뺀 제품명이 같을 때만 쓴다. 이름이 다르면 '같은 브랜드'(2026-12-24, ISO 100처럼 다른 라인이 잡히던 것).
  const lineName = (name: string) => name.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
  const isSameLine = (item: ProductDetailProps) => lineName(item.name) === lineName(product.name);
  const flavorSibling = resolvedCoupangHref
    ? categoryProducts
        .filter(
          (item) =>
            item.slug !== product.slug &&
            item.brand === product.brand &&
            item.capacity === product.capacity &&
            Math.abs((item.proteinPerServing ?? 0) - (product.proteinPerServing ?? 0)) <= 2,
        )
        .sort((a, b) => Number(isSameLine(b)) - Number(isSameLine(a)))
        .map(withCoupangHref)
        .find((entry) => Boolean(entry.href))
    : undefined;
  const quickAlternatives = resolvedCoupangHref
    ? [
        ...(flavorSibling ? [{ ...flavorSibling, reason: isSameLine(flavorSibling.item) ? "같은 제품 다른 맛" : "같은 브랜드" }] : []),
        ...[
          ...similarProducts.filter((item) => item.brand !== product.brand),
          ...similarProducts.filter((item) => item.brand === product.brand && item.slug !== flavorSibling?.item.slug),
        ]
          .map(withCoupangHref)
          .filter((entry) => Boolean(entry.href))
          .map((entry) => ({ ...entry, reason: entry.item.brand === product.brand ? "같은 브랜드" : "비슷한 제품" })),
      ].slice(0, 3)
    : [];
  // 파우더는 게이너(1회 400kcal 이상)를 빼고 비교한다. 게이너 자체는 비교할 제품이 적어 위치를 내지 않는다.
  const position = getPositionFor(product);
  // 첫 FAQ 답을 일반론 대신 같은 카테고리 순위로(2026-11-15, AI 답변 인용용). 화면 첫 줄 답과 같은 문장.
  if (position && faqItems[0]) {
    faqItems[0].answer = `${position.lead} 자세한 순위와 비슷한 제품은 이 페이지의 '카테고리 내 위치'에서 볼 수 있습니다.`;
  }
  const internalLinks = buildProductInternalLinks(product).slice(0, 6);
  const recommendedFor = buildRecommendedFor(product);
  const tasteAwards = product.awards ?? [];

  const chickenTypeLabel = product.chickenType ? ({ whole: "통살", steak: "스테이크", sausage: "소시지", cube: "큐브", ball: "볼", crispy: "크리스피", smoked: "훈제", steamed: "스팀", slice: "슬라이스" } as const)[product.chickenType] : "-";
  const chickenStorageLabel = product.storage ? ({ frozen: "냉동", chilled: "냉장", ambient: "실온" } as const)[product.storage] : "-";
  const snackTypeLabel = product.snackType ? ({ chip: "칩·크래커", puff: "퍼프·볼", cookie: "쿠키·웨하스", cereal: "시리얼·그래놀라" } as const)[product.snackType] : "-";
  const snackBasisLabel = product.nutritionBasis === "per_100g" ? "100g당" : `1봉(${product.capacity})`;
  const summaryMetrics = isSnack
    ? [
        product.nutritionBasis === "per_100g"
          ? { label: "용량", value: product.capacity ?? "-", isCompact: false }
          : { label: `${snackBasisLabel} 단백질`, value: `${product.proteinPerServing}g`, isCompact: false },
        { label: "100g당 단백질", value: product.proteinPer100g != null ? `${product.proteinPer100g}g` : "-", isCompact: false },
        { label: `${snackBasisLabel} 당류`, value: product.sugar != null ? (formatSugar(product) ?? "-") : "-", isCompact: false },
        { label: `${snackBasisLabel} 열량`, value: product.calories != null ? `${product.calories}kcal` : "-", isCompact: false },
        { label: "종류", value: snackTypeLabel, isCompact: false },
      ]
    : isChicken
    ? [
        { label: "1팩 용량", value: product.capacity ?? "-", isCompact: false },
        { label: "100g당 단백질", value: product.proteinPer100g != null ? `${product.proteinPer100g}g` : "-", isCompact: false },
        { label: "단백질 1g당 나트륨", value: product.sodium != null && product.proteinPerServing > 0 ? `${Math.round(product.sodium / product.proteinPerServing)}mg` : "-", isCompact: false },
        { label: "형태", value: chickenTypeLabel, isCompact: false },
        { label: "보관", value: chickenStorageLabel, isCompact: false },
        { label: "닭가슴살 함량", value: product.chickenContentPct != null ? `${product.chickenContentPct}%` : "-", isCompact: false },
      ]
    : isPowder
    ? [
        { label: "1회 제공량", value: product.servingSizeG != null ? `${product.servingSizeG}g` : "-", isCompact: false },
        { label: "통 전체", value: product.servingsPerContainer != null ? `${product.servingsPerContainer}회분` : "-", isCompact: false },
        { label: "단백질 원료", value: product.proteinSource ?? "-", isCompact: true },
        { label: "단백질 함량", value: product.servingSizeG ? `${Math.round((product.proteinPerServing / product.servingSizeG) * 100)}%` : "-", isCompact: false },
      ]
    : isBar
    ? [
        { label: "단백질 밀도", value: product.density ?? "-", isCompact: true },
        { label: "중량", value: product.capacity ?? "-", isCompact: false },
        { label: "지방", value: product.fat !== undefined ? `${product.fat}g` : "-", isCompact: false },
        { label: "나트륨", value: product.sodium !== undefined ? `${product.sodium}mg` : "-", isCompact: false },
      ]
    : isYogurt
      ? [
          { label: "단백질 밀도", value: product.density ?? "-", isCompact: true },
          { label: "중량", value: product.capacity ?? "-", isCompact: false },
          { label: "요거트 유형", value: product.yogurtType ?? "-", isCompact: false },
          { label: "지방", value: product.fat !== undefined ? `${product.fat}g` : "-", isCompact: false },
        ]
      : isShake
        ? [
            { label: "단백질 밀도", value: product.density ?? "-", isCompact: true },
            { label: "용량", value: product.capacity ?? "-", isCompact: false },
            { label: "식이섬유", value: product.nutritionPerBottle?.fiberG != null ? `${product.nutritionPerBottle.fiberG}g` : "-", isCompact: false },
            { label: "지방", value: product.fat !== undefined ? `${product.fat}g` : "-", isCompact: false },
          ]
      : [
          { label: "단백질 밀도", value: product.density ?? "-", isCompact: true },
          { label: "용량", value: product.capacity ?? "-", isCompact: false },
          { label: "지방", value: product.fat !== undefined ? `${product.fat}g` : "-", isCompact: false },
          { label: "나트륨", value: product.sodium !== undefined ? `${product.sodium}mg` : "-", isCompact: false },
        ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "ProteinLab",
          item: "https://proteinlab.kr/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: getProductKindLabel(product.productType),
          item: `https://proteinlab.kr${detailCategoryHref}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: formatProductLabel(product.brand, product.name),
          item: `https://proteinlab.kr/product/${slug}`,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: formatProductLabel(product.brand, product.name),
      url: `https://proteinlab.kr/product/${slug}`,
      sku: slug,
      brand: { "@type": "Brand", name: product.brand },
      description: buildProductDescription(product),
      ...(productSeoImage ? { image: `https://proteinlab.kr${productSeoImage.url}` } : {}),
      category: getProductKindLabel(product.productType),
      nutrition: {
        "@type": "NutritionInformation",
        ...(isSnack && product.nutritionBasis === "per_100g" ? { servingSize: "100 g" } : {}),
        proteinContent: `${product.proteinPerServing} g`,
        ...(product.calories != null ? { calories: `${product.calories} kcal` } : {}),
        ...(product.sugar != null && !product.sugarLabel ? { sugarContent: `${product.sugar} g` } : {}),
        ...(product.fat != null ? { fatContent: `${product.fat} g` } : {}),
        ...(product.sodium != null ? { sodiumContent: `${product.sodium} mg` } : {}),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  const servingBasisLabel = isSnack
    ? snackBasisLabel
    : isChicken
    ? `1팩(${product.capacity})`
    : isPowder
    ? `1회${product.servingSizeG ? `(${product.servingSizeG}g)` : ""}`
    : isBar ? "1개 기준" : isYogurt ? "1컵 기준" : isShake ? "1포 기준" : product.productType === "soymilk" ? "1팩 기준" : "1병 기준";

  return (
    <div className="min-h-screen" style={{ background: "#FAF8F3" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductViewTracker slug={slug} productType={product.productType ?? "drink"} />
      <Header />

      <section className="w-full bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-3 md:px-6 md:py-7">
          <div className="flex items-center justify-between">
            <BackButton />
            <div className="flex items-center gap-2">
              <ShareButton
                url={`/product/${slug}`}
                title={`${formatProductLabel(product.brand, product.name)} — ${isSnack && product.nutritionBasis === "per_100g" ? "100g당 " : ""}단백질 ${product.proteinPerServing}g`}
                description={buildProductDescription(product)}
              />
              <AdminQuickEdit slug={slug} />
            </div>
          </div>
          <RankingReturnLink />

          {/*
            레이아웃:
            - 바(가로형 이미지): 상단 가로 이미지 박스 → 하단 정보 카드 (모바일·데스크톱 동일)
            - 음료·요거트·쉐이크(세로형 이미지): 모바일=세로 스택 / 데스크톱=좌 20% 세로 이미지 | 우 80% 정보
          */}
          <div className={`mt-3 flex gap-3 md:mt-4 md:gap-4 ${isBar ? "flex-col" : "flex-col lg:flex-row lg:items-stretch"}`}>

            {/* ── 이미지 영역 ── */}
            {isBar ? (
              /* 바: 가로형 — 전체 너비, 낮은 높이로 가로 이미지에 최적화 */
              <div
                className="relative h-[128px] w-full overflow-hidden rounded-[16px] border md:h-[160px]"
                style={{ backgroundColor: "#FFFFFF", borderColor: "#E8E4DC" }}
              >
                {productImageUrl ? (
                  <Image
                    src={productImageUrl}
                    alt={formatProductLabel(product.brand, product.name)}
                    fill
                    sizes="(max-width: 1024px) calc(100vw - 40px), 1120px"
                    className="object-contain p-3 md:p-4"
                    unoptimized
                    priority
                  />
                ) : (
                  <div className="text-[12px]" style={{ color: "#8A938B" }}>이미지 준비 중</div>
                )}
              </div>
            ) : (
              /* 음료·요거트·쉐이크: 세로형 — 모바일 200px, 데스크톱 좌 20% 세로 직사각형 */
              <div
                className="flex items-center justify-center overflow-hidden rounded-[16px] border lg:sticky lg:top-20 lg:w-[32%] lg:shrink-0 lg:self-start"
                style={{ backgroundColor: "#FFFFFF", borderColor: "#E8E4DC" }}
              >
                <div className="relative h-[156px] w-full sm:h-[180px] lg:h-[460px]">
                  {productImageUrl ? (
                    <Image
                      src={productImageUrl}
                      alt={formatProductLabel(product.brand, product.name)}
                      fill
                      sizes="(max-width: 1024px) calc(100vw - 40px), 320px"
                      className="object-contain p-3 lg:p-6"
                      unoptimized
                      priority
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[12px]" style={{ color: "#8A938B" }}>
                      이미지 준비 중
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 정보 카드 ── */}
            <div
              className="flex flex-1 flex-col gap-2.5 rounded-[16px] border bg-white p-3 md:gap-3 md:p-5"
              style={{ borderColor: "#E8E4DC" }}
            >
              {/* 브레드크럼 + 제품명 */}
              <div>
                <div className="flex flex-wrap items-center gap-1 text-[11px]" style={{ color: "#8A938B" }}>
                  <Link href="/" className="hover:text-[#1F5A3D]">홈</Link>
                  <span>/</span>
                  <Link href={detailCategoryHref} className="hover:text-[#1F5A3D]">
                    {getProductKindLabel(product.productType)}
                  </Link>
                  <span>/</span>
                  <span style={{ color: "#5F6B61" }}>{product.brand}</span>
                </div>
                <h1
                  className="mt-1.5 break-keep leading-snug"
                  style={{ fontSize: "clamp(17px, 2.5vw, 22px)", fontWeight: 800, color: "#16412D", letterSpacing: "-0.02em" }}
                >
                  {product.name}
                </h1>
                {metaLine && (
                  <p className="mt-0.5 text-[12px]" style={{ color: "#8A938B" }}>{metaLine}</p>
                )}
                {position ? (
                  <p className="mt-1.5 break-keep text-[13px] leading-[1.55]" style={{ color: "#3F4A42" }}>{position.lead}</p>
                ) : null}
                {(isNewProduct || Boolean(tvAdInfo) || isSnackBar || soymilkTierLabel || gradeLabels.length > 0) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {isNewProduct ? (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ background: "#FFF3D8", color: "#8A5A1D" }}
                      >
                        new
                      </span>
                    ) : null}
                    {tvAdInfo ? (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ background: "#FDECEC", color: "#B3261E" }}
                      >
                        📺 TV 광고 {tvAdInfo.year}
                      </span>
                    ) : null}
                    {isSnackBar ? (
                      <Link
                        href="/methodology"
                        title={`단백질 바 등록 기준(1개 ${BAR_MIN_PROTEIN_G}g 이상)보다 단백질이 적은 제품`}
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ background: "#F1EFEA", color: "#6B6B6B" }}
                      >
                        단백질 보조 간식 · 1개 {BAR_MIN_PROTEIN_G}g 미만
                      </Link>
                    ) : null}
                    {soymilkTierLabel ? (
                      <Link
                        href="/grade-criteria"
                        title="두유는 A~D 등급 대신 1팩 단백질 구간(고단백 11g 이상·단백질 강화 8~10g·일반 5~7g)으로 나눕니다"
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ background: "#E6F2EC", color: "#1F5A3D" }}
                      >
                        {soymilkTierLabel}
                      </Link>
                    ) : null}
                    {gradeLabels.map((label) => {
                      const displayLabel = formatProductBadgeLabel(label);
                      return (
                        <span
                          key={label}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          style={{ background: "#E6F2EC", color: "#1F5A3D" }}
                        >
                          {displayLabel}
                        </span>
                      );
                    })}
                  </div>
                )}
                {tasteAwards.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tasteAwards.map((award) => {
                      const awardStars = getTasteAwardStars(award.rating);
                      return (
                        <span
                          key={`${award.organization}-${award.year}-${award.name}`}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                          style={{ background: "#FFF3D8", color: "#8A5A1D", border: "1px solid #E4BF7C" }}
                        >
                          <span>국제미각상</span>
                          {awardStars ? <span style={{ color: "#B77933" }}>{awardStars}</span> : null}
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* 핵심 영양성분 3종 */}
              <div className="grid grid-cols-3 gap-2">
                <div
                  className="flex flex-col items-center rounded-[14px] border py-2.5 text-center md:py-3"
                  style={{ background: "#F0F6F2", borderColor: "#D6E5DA" }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>단백질</p>
                  <p className="mt-1 font-extrabold leading-none" style={{ fontSize: "clamp(20px, 3.5vw, 28px)", color: "#1F5A3D" }}>
                    {product.proteinPerServing}
                  </p>
                  <p className="text-[10px] font-semibold" style={{ color: "#5F6B61" }}>g</p>
                  <p className="mt-0.5 text-[10px]" style={{ color: "#8A938B" }}>{servingBasisLabel}</p>
                </div>
                <div
                  className="flex flex-col items-center rounded-[14px] border py-2.5 text-center md:py-3"
                  style={{ background: "#F0F6F2", borderColor: "#D6E5DA" }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>칼로리</p>
                  {product.calories != null ? (
                    <>
                      <p className="mt-1 font-extrabold leading-none" style={{ fontSize: "clamp(20px, 3.5vw, 28px)", color: "#1E2A22" }}>
                        {product.calories}
                      </p>
                      <p className="text-[10px] font-semibold" style={{ color: "#5F6B61" }}>kcal</p>
                      <p className="mt-0.5 text-[10px]" style={{ color: "#8A938B" }}>{servingBasisLabel}</p>
                    </>
                  ) : (
                    <p className="mt-1 font-extrabold text-[22px] leading-none" style={{ color: "#8A938B" }}>—</p>
                  )}
                </div>
                <div
                  className="flex flex-col items-center rounded-[14px] border py-2.5 text-center md:py-3"
                  style={{ background: "#F0F6F2", borderColor: "#D6E5DA" }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>{isChicken ? "나트륨" : "당류"}</p>
                  {isChicken ? (
                    product.sodium != null ? (
                      <>
                        <p className="mt-1 font-extrabold leading-none" style={{ fontSize: "clamp(20px, 3.5vw, 28px)", color: "#1E2A22" }}>
                          {product.sodium}
                        </p>
                        <p className="text-[10px] font-semibold" style={{ color: "#5F6B61" }}>mg</p>
                        <p className="mt-0.5 text-[10px]" style={{ color: "#8A938B" }}>{servingBasisLabel}</p>
                      </>
                    ) : (
                      <p className="mt-1 font-extrabold text-[22px] leading-none" style={{ color: "#8A938B" }}>—</p>
                    )
                  ) : product.sugar != null ? (
                    <>
                      <p
                        className="mt-1 font-extrabold leading-none"
                        style={{ fontSize: "clamp(20px, 3.5vw, 28px)", color: product.sugar <= 1 ? "#1B7F5B" : "#1E2A22" }}
                      >
                        {product.sugarLabel ? product.sugarLabel.replace(/g.*$/, "") : product.sugar}
                      </p>
                      <p className="text-[10px] font-semibold" style={{ color: "#5F6B61" }}>
                        {product.sugarLabel ? product.sugarLabel.replace(/^[\d.]+/, "") : "g"}
                      </p>
                      <p className="mt-0.5 text-[10px]" style={{ color: "#8A938B" }}>{servingBasisLabel}</p>
                    </>
                  ) : (
                    <p className="mt-1 font-extrabold text-[22px] leading-none" style={{ color: "#8A938B" }}>—</p>
                  )}
                </div>
              </div>

              {/* 상세 성분 그리드 */}
              <div className="grid grid-cols-4 gap-1.5">
                {summaryMetrics.map(({ label, value, isCompact }) => (
                  <div
                    key={label}
                    className="flex min-w-0 flex-col justify-center rounded-xl border bg-white px-2.5 py-2 text-left"
                    style={{ borderColor: "#E6DDCC" }}
                  >
                    <span style={{ fontSize: "10px", color: "#8A938B" }}>{label}</span>
                    <span
                      style={{
                        fontSize: isCompact ? "13px" : "14px",
                        fontWeight: 700,
                        color: "#1E2A22",
                        lineHeight: 1.2,
                      }}
                    >
                      {renderSummaryMetricValue(value, isCompact)}
                    </span>
                  </div>
                ))}
              </div>

              {/* 구매 버튼 */}
              <div className="mt-auto">
                <ProductCvsDealNote slug={product.slug} />
                <ProductDetailBuyWrapper
                  brand={product.brand}
                  coupangHref={resolvedCoupangHref}
                  naverHref={naverHref}
                  officialMallHref={officialMallHref}
                  productName={product.name}
                  slug={product.slug}
                  proteinG={product.proteinPerServing}
                  quickFacts={quickFacts}
                  imageUrl={productImageUrl ?? undefined}
                  description={buildProductDescription(product)}
                  productType={category}
                  linkPending={LINK_PENDING_SLUGS.has(product.slug)}
                  officialOnly={product.officialOnly === true}
                  alternatives={discontinuedAlternatives}
                />
                {(isChicken || isSnack) && product.setOnly ? <p className="mt-1 text-center text-xs text-[var(--foreground-muted)]">혼합 세트로 판매</p> : null}
              </div>

              {quickAlternatives.length > 0 ? (
                <div className="rounded-2xl border bg-white p-3" style={{ borderColor: "#E6DDCC" }}>
                  <p className="mb-2 text-[12px] font-bold" style={{ color: "#1F5A3D" }}>다른 맛·비슷한 제품도 같이 보기</p>
                  <ul className="grid grid-cols-3 gap-2">
                    {quickAlternatives.map(({ item, href, reason }) => {
                      const label = formatProductLabel(item.brand, item.name);
                      const image = getProductImageUrl(item.slug);
                      return (
                        <li key={item.slug} className="flex min-w-0 flex-col rounded-xl border p-2" style={{ borderColor: "#EFE9DD" }}>
                          <TrackedLink
                            href={`/product/${item.slug}`}
                            trackingLabel={label}
                            trackingSection="product_detail_quick_alternatives"
                            trackingPageType="product_detail"
                            className="flex min-w-0 flex-1 flex-col"
                          >
                            <span className="flex h-16 w-full items-center justify-center rounded-lg bg-white">
                              {image ? <Image src={image} alt={label} width={56} height={64} className="h-full w-auto object-contain p-0.5" /> : null}
                            </span>
                            <span className="mt-1 text-[10px] font-semibold" style={{ color: "#1F5A3D" }}>{reason}</span>
                            <span className="line-clamp-2 break-keep text-[11px] font-semibold leading-snug" style={{ color: "#1E2A22" }}>{label}</span>
                            <span className="mt-0.5 text-[11px] leading-snug" style={{ color: "#5F6B61" }}>
                              <b style={{ color: "#1E2A22" }}>단백질 {item.proteinPerServing}g</b>
                              {item.sugar != null ? <><br />당류 {formatSugar(item)}</> : null}
                            </span>
                          </TrackedLink>
                          <div className="mt-1.5">
                            <PurchaseLinkButton
                              href={href as string}
                              label="쿠팡 가격"
                              tone="coupang"
                              size="sm"
                              tracking={{
                                productId: item.slug,
                                productName: item.name,
                                productBrand: item.brand,
                                productCategory: item.productType,
                                linkPosition: "quick_alternative",
                              }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {/* 오늘의 골드박스: 같은 카테고리 특가(이 제품이 특가면 강조). 특가가 없으면 그리지 않는다. */}
              <GoldboxStrip category={category} currentSlug={product.slug} placement="product" />

              {/* 추천 대상 */}
              {recommendedFor.length > 0 && (
                <div
                  className="rounded-2xl border p-3"
                  style={{ borderColor: "#E6DDCC", background: "#FFFDF7" }}
                >
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>
                    추천 대상
                  </p>
                  <ul className="space-y-1">
                    {recommendedFor.map((rec) => (
                      <li key={rec} className="flex items-start gap-2 text-[12px]" style={{ color: "#1E2A22" }}>
                        <span className="mt-0.5 shrink-0 font-bold" style={{ color: "#1F5A3D" }}>✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <main style={{ background: "#FAF8F3" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
          <AffiliateDisclosure />
          {tvAdInfo?.adUrl ? (
            <section
              className="mb-6 flex flex-col gap-4 rounded-[20px] border px-5 py-4 sm:flex-row sm:items-center"
              style={{ borderColor: "#F1D3D1", background: "#FFF8F7" }}
            >
              <div className="w-full sm:w-[380px] sm:shrink-0 md:w-[440px]">
                <YoutubeLiteEmbed url={tvAdInfo.adUrl} title={`${product.brand} ${tvAdInfo.year}년 TV 광고`} />
              </div>
              <div>
                <p className="text-[14px] font-bold" style={{ color: "#B3261E" }}>
                  📺 {product.brand} {tvAdInfo.year}년 TV 광고 방영
                </p>
                <p className="mt-1 text-[13px]" style={{ color: "#8A5A57" }}>
                  {tvAdInfo.model} 광고 캠페인
                </p>
              </div>
            </section>
          ) : null}
          {tasteAwards.length > 0 ? (
            <section
              className="mb-6 rounded-[20px] border px-5 py-4"
              style={{ borderColor: "#D6B16F", background: "linear-gradient(135deg, #FFF8EC 0%, #FFFDF9 62%, #F5E2BD 100%)" }}
            >
              <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: "#8A5A1D" }}>
                맛 수상 이력
              </p>
              <div className="mt-3 grid gap-3">
                {tasteAwards.map((award) => {
                  const awardStars = getTasteAwardStars(award.rating);
                  return (
                    <div key={`${award.organization}-${award.year}-${award.name}`}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "#9C641F", color: "#FFF8EC" }}>
                          국제미각상
                        </span>
                        {award.rating ? (
                          <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "#FFFDF8", color: "#8A5A1D", border: "1px solid #E4BF7C" }}>
                            {awardStars ?? award.rating}
                          </span>
                        ) : null}
                        {award.year ? (
                          <span className="text-[12px] font-semibold" style={{ color: "#8A6B3D" }}>
                            {award.year}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-2 text-[15px] font-bold" style={{ color: "#1E2A22" }}>
                        {award.organization} {award.name}
                      </h2>
                      {award.note ? (
                        <p className="mt-1.5 text-[13px] leading-6" style={{ color: "#5F4B2E" }}>
                          {award.note}
                        </p>
                      ) : null}
                      {award.sourceUrl && award.sourceLabel ? (
                        <a
                          href={award.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex text-[12px] font-semibold underline"
                          style={{ color: "#7A4F1B" }}
                        >
                          {award.sourceLabel}
                        </a>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}
          {product.proteinPerServing >= 40 ? (
            <section
              className="mb-6 rounded-[20px] border px-5 py-4"
              style={{ borderColor: "#E6DDCC", background: "#FDFAF5" }}
            >
              <p className="text-[13px] font-bold" style={{ color: "#7A5230" }}>
                💡 단백질 {product.proteinPerServing}g, 이런 분께 적합합니다
              </p>
              <p className="mt-1.5 text-[13px] leading-6" style={{ color: "#5F6B61" }}>
                운동 강도가 높고 하루 단백질 목표량이 많은 분에게 적합한 초고단백 제품입니다. 평소 운동을 자주 하지 않거나
                식사에서 단백질을 충분히 섭취하고 있다면 20~30g대 제품이 더 부담 없을 수 있습니다.
              </p>
              <Link
                href="/guides/intake-strategy-health/high-protein-side-effects"
                className="mt-2 inline-block text-[12px] font-semibold underline"
                style={{ color: "#1F5A3D" }}
              >
                고단백 음료 부담·부작용 가이드 보기 →
              </Link>
            </section>
          ) : null}
          {editorial ? (
            <section className="mb-6 rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC", boxShadow: "0 8px 22px rgba(31,90,61,0.05)" }}>
              <p className="mb-0.5 text-[12px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>성분표로 본 특징</p>
              <h2 className="font-bold" style={{ fontSize: "17px", color: "#1E2A22" }}>{product.brand} {product.name} 한눈에 보기</h2>
              <p className="mt-2 text-[14px] leading-7" style={{ color: "#3D4A41" }}>{editorial.summary}</p>
              <ul className="mt-3 space-y-1.5">
                {editorial.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[13px] leading-6" style={{ color: "#3D4A41" }}>
                    <span className="mt-0.5 shrink-0 font-bold" style={{ color: "#1F5A3D" }}>·</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl px-4 py-3" style={{ background: "#F3F8F4" }}>
                  <p className="text-[12px] font-bold" style={{ color: "#1F5A3D" }}>이런 분께 맞아요</p>
                  <ul className="mt-1 space-y-1">
                    {editorial.goodFor.map((item) => (
                      <li key={item} className="text-[13px] leading-6" style={{ color: "#3D4A41" }}>· {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl px-4 py-3" style={{ background: "#FBF6EC" }}>
                  <p className="text-[12px] font-bold" style={{ color: "#8A5A1D" }}>고르기 전에 확인할 점</p>
                  <ul className="mt-1 space-y-1">
                    {editorial.watchOut.map((item) => (
                      <li key={item} className="text-[13px] leading-6" style={{ color: "#3D4A41" }}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {editorialCompare.length > 0 ? (
                <p className="mt-3 text-[13px] leading-6" style={{ color: "#5F6B61" }}>
                  함께 비교해 볼 제품:{" "}
                  {editorialCompare.map((item, index) => (
                    <span key={item.slug}>
                      {index > 0 ? ", " : null}
                      <Link href={`/product/${item.slug}`} className="font-semibold underline" style={{ color: "#1F5A3D" }}>
                        {item.brand} {item.name}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </section>
          ) : null}
          {gradeLabels.length > 0 ? (
            <section className="rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC", boxShadow: "0 8px 22px rgba(31,90,61,0.05)" }}>
              <div className="mb-4">
                <p className="mb-0.5 text-[12px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>ProteinLab 평가</p>
                <h2 className="font-bold" style={{ fontSize: "17px", color: "#1E2A22" }}>등급 요약</h2>
                <p className="mt-0.5 text-[13px]" style={{ color: "#5F6B61" }}>단백질 함량, 당류, 칼로리 등 영양성분 기준으로 평가했습니다.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {gradeLabels.map((label, index) => {
                  const displayLabel = formatProductBadgeLabel(label);

                  return (
                    <div
                      key={`${label}-${index}`}
                      className="rounded-[18px] border p-4"
                      style={{ borderColor: "#E6DDCC", background: "#FFFDF8" }}
                    >
                      <MetricBadgeGroup>
                        <ProductBadge
                          label={displayLabel}
                          tone={getProductBadgeTone(displayLabel)}
                          tooltip={getMetricBadgeTooltip(label) ?? undefined}
                          tooltipAriaLabel={getMetricBadgeAriaLabel(label)}
                        />
                      </MetricBadgeGroup>
                      <p className="mt-3 text-[13px] leading-relaxed text-[var(--foreground-muted)]">
                        {gradeDescs[index] ?? "-"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          <div className="mt-8">
            {isBar ? (
              <ServingBasisNotice
                className="mb-3"
                detail
                needsServingCheck={product.needsServingCheck}
                note={product.servingCheckNote}
              />
            ) : null}
            <NutritionDetailSection
              rows={getNutritionDetail(product)}
              capacity={product.capacity}
              unit={isPowder ? "serving" : isBar ? "piece" : isYogurt ? "cup" : isShake || isChicken || isSnack || product.productType === "soymilk" ? "pack" : "bottle"}
              servingSizeG={product.servingSizeG}
              unitLabelOverride={isSnack ? snackBasisLabel : isChicken ? `1팩(${product.capacity})` : undefined}
            />
            {productSpecImageUrl ? (
              <section className="mt-6 rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC" }}>
                <h2 className="text-[17px] font-bold" style={{ color: "#1E2A22" }}>{formatProductLabel(product.brand, product.name)} 성분표</h2>
                <div className="relative mt-4 min-h-[320px] w-full overflow-hidden rounded-xl bg-white">
                  <Image src={productSpecImageUrl} alt={`${formatProductLabel(product.brand, product.name)} 성분표`} fill className="object-contain" unoptimized />
                </div>
              </section>
            ) : null}
            {resolvedCoupangHref ? (
              <section className="mt-6 rounded-[20px] border bg-white p-4 md:p-5" style={{ borderColor: "#E6DDCC" }}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <p className="break-keep text-[14px] font-bold leading-snug" style={{ color: "#1E2A22" }}>{formatProductLabel(product.brand, product.name)}</p>
                    {product.capacity ? <p className="mt-0.5 text-[13px]" style={{ color: "#5F6B61" }}>{product.capacity}</p> : null}
                  </div>
                  <div className="sm:w-[240px] sm:shrink-0">
                    <PurchaseLinkButton
                      href={resolvedCoupangHref}
                      label="쿠팡에서 가격·옵션 보기"
                      tone="coupang"
                      size="md"
                      tracking={{
                        productId: product.slug,
                        productName: product.name,
                        productBrand: product.brand,
                        productCategory: category,
                        linkPosition: "product_label_row",
                        contentId: "product_label_row",
                      }}
                    />
                  </div>
                </div>
                <p className="mt-3 break-keep text-[12px] leading-5" style={{ color: "#5F6B61" }}>쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
              </section>
            ) : null}
          </div>

          <div className="mt-6">
            <ProductReviewSection slug={slug} />
          </div>

          {position ? (
            <section className="mt-8 rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC", boxShadow: "0 8px 22px rgba(31,90,61,0.05)" }}>
              <div className="mb-4">
                <p className="mb-0.5 text-[12px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>ProteinLab 분석</p>
                <h2 className="font-bold" style={{ fontSize: "17px", color: "#1E2A22" }}>카테고리 내 위치</h2>
                <p className="mt-0.5 text-[13px]" style={{ color: "#5F6B61" }}>1회 제공량({isPowder ? `${product.servingSizeG ?? "-"}g${POWDER_SCOOPS_PER_SERVING[product.slug] ? `, 라벨 표기 ${POWDER_SCOOPS_PER_SERVING[product.slug]}스푼` : ""}` : isBar ? "1개" : isYogurt ? "1컵" : isShake ? "1포" : product.productType === "soymilk" ? "1팩" : "1병"}) 기준, 같은 카테고리 {position.total}종{isPowder ? "(게이너 제외)" : ""}과 비교한 순위입니다.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {position.rows.map((row) => (
                  <div key={row.label} className="rounded-[16px] border p-3" style={{ borderColor: "#E6DDCC", background: "#FFFDF8" }}>
                    <p className="text-[12px]" style={{ color: "#5F6B61" }}>{row.label}</p>
                    <p className="mt-1 text-[16px] font-bold" style={{ color: "#1E2A22" }}>{row.value}</p>
                    <p className="mt-0.5 text-[12px]" style={{ color: "#1F5A3D" }}>{row.note}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[13px] leading-6" style={{ color: "#5F6B61" }}>{position.summary}</p>
              {position.alternative ? (
                <p className="mt-2 text-[13px] leading-6" style={{ color: "#5F6B61" }}>
                  단백질 함량이 비슷하고 열량이 더 낮은 대안:{" "}
                  <Link href={`/product/${position.alternative.slug}`} className="font-semibold underline" style={{ color: "#1F5A3D" }}>
                    {position.alternative.label}
                  </Link>{" "}
                  ({position.alternative.detail})
                </p>
              ) : null}
            </section>
          ) : null}

          {similarProducts.length > 0 ? (
            // 2026-11-02 시안: 카드 묶음(본 사람 중 0.6% 클릭)을 비교표로. 표 안 버튼은 11.0%, 제품 카드 목록은 19.7%(GA4 28일).
            <section className="mt-8 rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC", boxShadow: "0 8px 22px rgba(31,90,61,0.05)" }}>
              <div className="mb-4">
                <p className="mb-0.5 text-[12px] font-bold uppercase tracking-wider" style={{ color: "#1F5A3D" }}>ProteinLab 비교</p>
                <h2 className="font-bold" style={{ fontSize: "17px", color: "#1E2A22" }}>비슷한 제품과 나란히 비교</h2>
                <p className="mt-0.5 text-[13px]" style={{ color: "#5F6B61" }}>
                  같은 카테고리에서 단백질·당류가 가까운 제품을 1회 제공량 기준으로 모았습니다.
                </p>
              </div>
              <ul className="break-keep divide-y divide-[#F0EBE0]">
                <li className="flex items-center gap-3 rounded-xl px-3 py-3" style={{ background: "#F3F8F4" }}>
                  <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-white">
                    {productImageUrl ? <Image src={productImageUrl} alt={formatProductLabel(product.brand, product.name)} width={56} height={64} className="h-full w-full object-contain p-1" /> : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="mb-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: "#1F5A3D" }}>지금 보는 제품</span>
                    <p className="text-[13px] font-bold leading-snug" style={{ color: "#1E2A22" }}>{formatProductLabel(product.brand, product.name)}</p>
                    <p className="mt-0.5 text-[12px]" style={{ color: "#5F6B61" }}>
                      <b style={{ color: "#1E2A22" }}>단백질 {product.proteinPerServing}g</b><br />
                      {product.sugar != null ? `당류 ${formatSugar(product)}` : ""}
                      {product.calories != null ? ` · ${product.calories}kcal` : ""}
                    </p>
                  </div>
                  {resolvedCoupangHref ? (
                    <div className="shrink-0">
                      <PurchaseLinkButton
                        href={resolvedCoupangHref}
                        label="쿠팡 가격"
                        tone="coupang"
                        size="sm"
                        tracking={{
                          productId: product.slug,
                          productName: product.name,
                          productBrand: product.brand,
                          productCategory: category,
                          linkPosition: "product_compare_self",
                          contentId: "product_compare_self",
                        }}
                      />
                    </div>
                  ) : null}
                </li>
                {similarProducts.map((candidate) => {
                  const candidateCoupangHref = getCoupangRedirectHref(
                    normalizeCoupangUrl(candidate.coupangUrl) ?? getKnownSourceCoupangUrlBySlug(candidate.slug),
                    candidate.productType ?? null,
                    candidate.slug,
                  );
                  const candidateLabel = formatProductLabel(candidate.brand, candidate.name);
                  const candidateImage = getProductImageUrl(candidate.slug);
                  return (
                    <li key={candidate.slug} className="flex items-center gap-3 px-3 py-3">
                      <TrackedLink
                        href={`/product/${candidate.slug}`}
                        trackingLabel={candidateLabel}
                        trackingSection="product_detail_similar_products"
                        trackingPageType="product_detail"
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-white">
                          {candidateImage ? <Image src={candidateImage} alt={candidateLabel} width={56} height={64} className="h-full w-full object-contain p-1" /> : null}
                        </span>
                        <div className="min-w-0">
                        <p className="text-[13px] font-semibold leading-snug" style={{ color: "#1E2A22" }}>{candidateLabel}</p>
                        <p className="mt-0.5 text-[12px]" style={{ color: "#5F6B61" }}>
                          <b style={{ color: "#1E2A22" }}>단백질 {candidate.proteinPerServing}g</b><br />
                          {candidate.sugar != null ? `당류 ${formatSugar(candidate)}` : ""}
                          {candidate.calories != null ? ` · ${candidate.calories}kcal` : ""}
                        </p>
                        </div>
                      </TrackedLink>
                      <div className="shrink-0">
                        {candidateCoupangHref ? (
                          <PurchaseLinkButton
                            href={candidateCoupangHref}
                            label="쿠팡 가격"
                            tone="coupang"
                            size="sm"
                            tracking={{
                              productId: candidate.slug,
                              productName: candidate.name,
                              productBrand: candidate.brand,
                              productCategory: candidate.productType,
                              linkPosition: "related_product",
                            }}
                          />
                        ) : (
                          <span className="text-[12px]" style={{ color: "#5F6B61" }}>판매 확인 안 됨</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 break-keep text-[12px] leading-5" style={{ color: "#5F6B61" }}>쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
            </section>
          ) : null}

          <section className="mt-8 rounded-[24px] border bg-white p-5 md:p-6" style={{ borderColor: "#E6DDCC", boxShadow: "0 8px 22px rgba(31,90,61,0.05)" }}>
            <div className="mb-4">
              <h2 className="font-bold" style={{ fontSize: "17px", color: "#1E2A22" }}>자주 묻는 질문</h2>
              <p className="mt-0.5 text-[13px]" style={{ color: "#5F6B61" }}>
                구매 전 많이 확인하는 기준만 빠르게 정리했습니다.
              </p>
            </div>
            <div className="space-y-3">
              {faqItems.map((item) => (
                <div
                  key={item.question}
                  className="rounded-[16px] border p-4"
                  style={{ borderColor: "#E6DDCC", background: "#FFFDF8" }}
                >
                  <h3 className="text-[14px] font-bold" style={{ color: "#1E2A22" }}>{item.question}</h3>
                  <p className="mt-2 text-[13px] leading-6" style={{ color: "#5F6B61" }}>{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <RelatedLinkCards
            title="같이 보면 좋은 링크"
            description="비슷한 제품 비교와 카테고리 이동을 바로 이어갈 수 있습니다."
            links={internalLinks}
            sectionId="product_detail_internal_links"
          />



          <div className="mt-4 flex flex-wrap gap-3">
            <TrackedLink
              href={detailCategoryHref}
              trackingLabel="제품 목록으로 돌아가기"
              trackingSection="product_detail_bottom_cta"
              trackingPageType="product_detail"
              className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--accent-light)]"
            >
              제품 목록으로
            </TrackedLink>
          </div>
        </div>
      </main>

      <RecentlyViewedTracker slug={slug} />
      <div className="mx-auto max-w-[1200px] px-4 pb-8 md:px-6">
        <RecentlyViewedSection
          products={getAllStaticProducts().map((p) => ({
            slug: p.slug ?? "",
            brand: p.brand,
            name: p.name,
            proteinPerServing: p.proteinPerServing,
          }))}
          currentSlug={slug}
        />
      </div>
      <div className="mx-auto max-w-[1200px] px-4 pb-8 md:px-6">
        <CommercialAdSection pageType="product" />
      </div>
      <Footer />
    </div>
  );
}
