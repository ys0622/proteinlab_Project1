import Header from "../components/Header";
import Footer from "../components/Footer";
import CommercialAdSection from "../components/CommercialAdSection";
import type { ProductDetailProps } from "../data/products";
import { getDensityValue, getDietScore, getPerformanceScore } from "../lib/gradeCalculation";
import type { FullCatalogProductCategory } from "../lib/categories";
import { getProductsByCategoryAsync } from "../lib/productData";
import { formatProductLabel } from "../lib/productLabel";
import { isComparableServing } from "../lib/servingScope";
import RankingClient from "./RankingClient";
import { buildRankingText } from "./rankingText";
import { notFound } from "next/navigation";
import { SEO_YEAR } from "@/app/lib/seoYear";

type GradeMetric = "density" | "diet" | "performance";
const PAGE_SIZE = 16;

export const metadata = {
  title: `단백질 랭킹 ${SEO_YEAR} — 밀도·다이어트·퍼포먼스 기준 순위`,
  description:
    "단백질 음료, 바, 요거트, 쉐이크, 두유, 파우더, 닭가슴살, 단백질 과자를 단백질 밀도, 다이어트 점수, 퍼포먼스 기준으로 계산한 순위입니다. 카테고리별로 상위 제품을 한눈에 확인하세요.",
  alternates: {
    canonical: "https://proteinlab.kr/ranking",
  },
  openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
    title: `단백질 랭킹 ${SEO_YEAR} — 밀도·다이어트·퍼포먼스 기준 순위`,
    description:
      "단백질 음료, 바, 요거트, 쉐이크, 두유, 파우더, 닭가슴살, 단백질 과자를 단백질 밀도, 다이어트 점수, 퍼포먼스 기준으로 계산한 순위입니다. 카테고리별로 상위 제품을 한눈에 확인하세요.",
    url: "https://proteinlab.kr/ranking",
    type: "website",
    locale: "ko_KR",
    siteName: "ProteinLab",
  },
  twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
    card: "summary",
    title: `단백질 랭킹 ${SEO_YEAR} — 밀도·다이어트·퍼포먼스 기준 순위`,
    description:
      "단백질 음료, 바, 요거트, 쉐이크, 두유, 파우더, 닭가슴살, 단백질 과자를 단백질 밀도, 다이어트 점수, 퍼포먼스 기준으로 계산한 순위입니다. 카테고리별로 상위 제품을 한눈에 확인하세요.",
  },
};

function prepareRankingData(products: ProductDetailProps[], metric: "density" | "diet" | "performance") {
  // 대용량 통(예: 요거트 800g)과 1회분 불명 제품은 용기 전체 수치라 1회 기준 순위에서 제외한다(상품·큐레이션과 같은 기준).
  // 100g당 수치만 있는 시리얼·그래놀라는 1회(1봉) 기준이 없어 1봉 제품과 칼로리·당류를 나란히 비교할 수 없으므로 뺀다(2026-12-07).
  // 카드·제품 페이지와 같은 등급을 보여준다(2026-12-14). 등급이 붙는 카테고리는 gradeCalculation이 낸 gradeTags를 그대로 쓰고,
  // 다이어트·퍼포먼스 등급이 없는 제품(당류 표기 없는 파우더 통)은 당류를 0g으로 계산하게 되므로 그 두 순위에서 뺀다.
  const tagPrefix = metric === "density" ? "밀도" : metric === "diet" ? "다이어트" : "퍼포먼스";
  const tagGradeOf = (product: ProductDetailProps) =>
    product.gradeTags?.find((tag) => tag.startsWith(`${tagPrefix} `))?.slice(tagPrefix.length + 1);
  const comparable = products.filter((product) =>
    !product.needsServingCheck && isComparableServing(product) && product.nutritionBasis !== "per_100g" &&
    !(product.gradeTags?.length && !tagGradeOf(product)));
  const scored = comparable.map((product) => {
    let rawScore: number;
    if (metric === "density") rawScore = getDensityValue(product);
    else if (metric === "diet") rawScore = getDietScore(product);
    else rawScore = getPerformanceScore(product);
    return { product, rawScore };
  });

  const higherIsBetter = metric !== "diet";
  // 점수가 같으면 1회 단백질이 많은 제품을 앞에 둔다(2027-01-01, 예전에는 데이터 파일 순서였다).
  scored.sort((a, b) => (higherIsBetter ? b.rawScore - a.rawScore : a.rawScore - b.rawScore) || b.product.proteinPerServing - a.product.proteinPerServing);
  const scoreByRawValue = new Map<number, number>();
  const denominator = Math.max(scored.length - 1, 1);

  let groupStart = 0;
  while (groupStart < scored.length) {
    let groupEnd = groupStart;
    while (
      groupEnd + 1 < scored.length &&
      scored[groupEnd + 1]?.rawScore === scored[groupStart]?.rawScore
    ) {
      groupEnd += 1;
    }

    const averageRankIndex = (groupStart + groupEnd) / 2;
    const percentile = scored.length === 1 ? 1 : 1 - averageRankIndex / denominator;
    const displayScore = Math.max(0, Math.min(100, Math.round(percentile * 100)));
    scoreByRawValue.set(scored[groupStart].rawScore, displayScore);
    groupStart = groupEnd + 1;
  }

  const len = scored.length;
  return scored.map((item, idx) => {
    const pct = idx / len;
    const grade = tagGradeOf(item.product) ?? (pct < 0.2 ? "A" : pct < 0.5 ? "B" : pct < 0.8 ? "C" : "D");
    const score = scoreByRawValue.get(item.rawScore) ?? 0;

    return { ...item, score, grade, rank: idx + 1 };
  });
}

export type RankingItem = {
  product: ProductDetailProps;
  score: number;
  grade: string;
  rank: number;
};

/** 검색 제목·설명용. 페이지와 같은 순위 계산을 쓴다. */
export async function getRankingText(category: FullCatalogProductCategory, metric: GradeMetric, page: number) {
  return buildRankingText(category, metric, page, prepareRankingData(await getProductsByCategoryAsync(category), metric));
}

export async function renderRankingPage(category: FullCatalogProductCategory, metric: GradeMetric, requestedPage: number) {
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [drinkProducts, barProducts, yogurtProducts, shakeProducts, soymilkProducts, powderProducts, chickenProducts, snackProducts] = await Promise.all([
    getProductsByCategoryAsync("drink"),
    getProductsByCategoryAsync("bar"),
    getProductsByCategoryAsync("yogurt"),
    getProductsByCategoryAsync("shake"),
    getProductsByCategoryAsync("soymilk"),
    getProductsByCategoryAsync("powder"),
    getProductsByCategoryAsync("chicken"),
    getProductsByCategoryAsync("snack"),
  ]);

  const productsByCategory: Record<FullCatalogProductCategory, ProductDetailProps[]> = {
    drink: drinkProducts, bar: barProducts, yogurt: yogurtProducts, shake: shakeProducts,
    soymilk: soymilkProducts, powder: powderProducts, chicken: chickenProducts, snack: snackProducts,
  };
  const categoryCounts = Object.fromEntries(
    (Object.entries(productsByCategory) as [FullCatalogProductCategory, ProductDetailProps[]][])
      .map(([key, products]) => [key, products.length]),
  ) as Record<FullCatalogProductCategory, number>;
  const allItems = prepareRankingData(productsByCategory[category], metric);
  const totalPages = Math.max(1, Math.ceil(allItems.length / PAGE_SIZE));
  if (page > totalPages) notFound();
  const currentPage = page;
  const items = allItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const text = buildRankingText(category, metric, currentPage, allItems);
  const pageUrl = category === "drink" && metric === "density" && currentPage === 1
    ? "https://proteinlab.kr/ranking"
    : `https://proteinlab.kr/ranking/${category}/${metric}/${currentPage}`;
  // 화면에 보이는 순위만 넣는다(예전에는 모든 순위 페이지가 8개 카테고리의 밀도 순위를 똑같이 담았다).
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: text.heading,
    description: text.description,
    url: pageUrl,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: items.length,
    itemListElement: items.map((item) => ({
      "@type": "ListItem",
      position: item.rank,
      name: formatProductLabel(item.product.brand, item.product.name),
      url: `https://proteinlab.kr/product/${item.product.slug}`,
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "단백질 랭킹", item: "https://proteinlab.kr/ranking" },
      ...(pageUrl === "https://proteinlab.kr/ranking" ? [] : [{ "@type": "ListItem", position: 3, name: text.heading, item: pageUrl }]),
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Header />
      <div className="mx-auto max-w-[1200px] px-4 pt-4 md:px-6">
        <a
          href="/trending"
          className="flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-sm font-semibold transition-colors hover:bg-[#E8F0EA]"
          style={{ borderColor: "#DCE6DE", background: "#F5F8F5", color: "#16412D" }}
        >
          <span>🔥 최근 7일 실제 방문자 조회 순위도 확인해보세요</span>
          <span className="shrink-0">바로가기 →</span>
        </a>
      </div>
      <RankingClient
        category={category}
        metric={metric}
        heading={text.heading}
        answer={text.answer}
        items={items}
        categoryCounts={categoryCounts}
        totalCount={allItems.length}
        currentPage={currentPage}
        totalPages={totalPages}
      />
      <div className="mx-auto max-w-[1200px] px-4 pb-6 md:px-6">
        <CommercialAdSection pageType="category" />
      </div>
      <Footer />
    </div>
  );
}
