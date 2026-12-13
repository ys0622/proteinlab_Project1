import type { Metadata } from "next";
import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CommercialAdSection from "../components/CommercialAdSection";
import ProductCard from "../components/ProductCard";
import type { ProductDetailProps } from "../data/products";
import { getCategoryHref, getCategoryLabel, type CatalogProductCategory } from "../lib/categories";
import { getProductsByCategoryAsync } from "../lib/productData";
import { selectHomeDiscovery } from "../lib/homeDiscovery";
import { getRecentPopularity } from "../lib/recentPopularity";
import { formatProductLabel } from "../lib/productLabel";

export const revalidate = 300; // 5분마다 재생성 (조회수 실시간 반영)
type ProductCategory = Exclude<CatalogProductCategory, "chicken">;

const canonical = "https://proteinlab.kr/trending";
const title = "최근 7일 인기 단백질 제품 순위";
const description = "최근 7일 상세페이지 조회수에 단백질 밀도·당류·칼로리 기준을 함께 반영한 단백질 음료, 바, 요거트, 쉐이크, 두유, 파우더 인기 순위를 카테고리별로 확인해보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    images: [{ url: "https://proteinlab.kr/opengraph-image", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
    title,
    description,
    url: canonical,
    type: "website",
    locale: "ko_KR",
    siteName: "ProteinLab",
  },
  twitter: {
    images: ["https://proteinlab.kr/opengraph-image"],
    card: "summary",
    title,
    description,
  },
};

const CATEGORIES: { type: ProductCategory; emoji: string }[] = [
  { type: "drink", emoji: "🥤" },
  { type: "bar", emoji: "🍫" },
  { type: "yogurt", emoji: "🥛" },
  { type: "shake", emoji: "🥣" },
  { type: "soymilk", emoji: "🫘" },
  { type: "powder", emoji: "🥄" },
];

export default async function TrendingPage() {
  const [drinks, bars, yogurts, shakes, soymilks, powders, popularRes] = await Promise.all([
    getProductsByCategoryAsync("drink"),
    getProductsByCategoryAsync("bar"),
    getProductsByCategoryAsync("yogurt"),
    getProductsByCategoryAsync("shake"),
    getProductsByCategoryAsync("soymilk"),
    getProductsByCategoryAsync("powder"),
    getRecentPopularity(),
  ]);

  const { views, available } = popularRes;

  const byCategory: Record<ProductCategory, ProductDetailProps[]> = {
    drink: drinks,
    bar: bars,
    yogurt: yogurts,
    shake: shakes,
    soymilk: soymilks,
    powder: powders,
  };

  // 홈 "지금 인기 제품"과 같은 기준: 최근 7일 조회수 + 영양 품질 + 쿠팡 순위(확인될 때) + 신제품 소량 가점, 브랜드당 최대 2개.
  const topByCategory = (type: ProductCategory) =>
    selectHomeDiscovery(byCategory[type], views[type] ?? {}, {}).slice(0, 8).map(({ product }) => product);
  const hasRankedProducts = CATEGORIES.some(({ type }) => topByCategory(type).length > 0);

  // 첫 문단이 '단백질 음료 순위' 같은 검색에 바로 답하도록 순위를 문장으로도 쓴다(2026-12-13, 네이버 AI 브리핑 인용 12/5 → 12/12 빠짐).
  const spec = (p: ProductDetailProps) =>
    `${formatProductLabel(p.brand, p.name)}(단백질 ${p.proteinPerServing}g·당류 ${p.sugar}g·${p.calories}kcal)`;
  const drinkTop = topByCategory("drink").slice(0, 3);
  const otherFirsts = CATEGORIES.filter(({ type }) => type !== "drink")
    .map(({ type }) => {
      const first = topByCategory(type)[0];
      const label = { bar: "단백질바", yogurt: "요거트", shake: "쉐이크", soymilk: "두유", powder: "프로틴 파우더" }[type as Exclude<ProductCategory, "drink">];
      return first ? `${label} 1위는 ${spec(first)}` : null;
    })
    .filter(Boolean);
  const rankingSummary = [
    drinkTop.length > 0 ? `최근 7일 단백질 음료 인기 순위는 ${drinkTop.map((p, i) => `${i + 1}위 ${spec(p)}`).join(", ")}입니다.` : "",
    otherFirsts.length > 0 ? `${otherFirsts.join(", ")}입니다.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "최근 7일 조회 순위", item: canonical },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Header />

      <section className="w-full border-b border-t" style={{ background: "#FAF8F3", borderColor: "#E7DFC9" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-7">
          <h1 className="text-2xl font-bold leading-[1.25] md:text-3xl" style={{ color: "#16412D" }}>
            최근 7일 많이 본 단백질 제품
          </h1>
          <p className="mt-2 max-w-[760px] text-sm leading-6 text-[var(--foreground-muted)] md:text-[15px]">
            최근 7일 조회수(같은 브라우저 탭의 반복 방문은 한 번으로 집계)를 중심으로, 단백질 밀도·당류·칼로리 기준과 신제품을 소량 반영해 정합니다. 한 브랜드가 순위를 독점하지 않도록 브랜드당 최대 2개까지만 보여줍니다. 순위는 약 30분 간격으로 갱신됩니다.
          </p>
          {rankingSummary ? (
            <p className="mt-2 max-w-[760px] text-sm leading-6 text-[var(--foreground)] md:text-[15px]">{rankingSummary}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/ranking"
              className="inline-flex min-h-9 items-center rounded-[10px] border bg-white px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-[#E8F0EA] md:text-sm"
              style={{ borderColor: "#DCE6DE", color: "#16412D" }}
            >
              스펙 기준 랭킹 보기
            </Link>
            <Link
              href="/recommend"
              className="inline-flex min-h-9 items-center rounded-[10px] border bg-white px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-[#E8F0EA] md:text-sm"
              style={{ borderColor: "#DCE6DE", color: "#16412D" }}
            >
              맞춤 추천 받기
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 pb-12 pt-6 md:px-6">
        {!hasRankedProducts ? (
          <div className="rounded-xl border border-[#E3E8E4] bg-white px-4 py-8 text-center text-sm text-[#5E6E61]">
            {available ? "최근 7일 조회 기록이 없습니다." : "조회 순위를 잠시 불러올 수 없습니다."}
          </div>
        ) : null}
        {CATEGORIES.map(({ type, emoji }) => {
          const top = topByCategory(type);
          if (top.length === 0) return null;

          return (
            <section key={type} id={type} className="mb-10 scroll-mt-20">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                  <span>{emoji}</span>
                  {getCategoryLabel(type)} 인기 순위
                </h2>
                <Link
                  href={getCategoryHref(type)}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  전체 {getCategoryLabel(type)} 보기 →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
                {top.map((product, index) => (
                  <div key={product.slug} className="relative">
                    <span
                      className="absolute left-2 top-2 z-10 flex items-center gap-0.5 rounded-[7px] font-extrabold text-white shadow-sm"
                      style={{
                        height: 20,
                        padding: "0 6px",
                        background: "#16412D",
                        fontSize: "11px",
                        letterSpacing: "-0.02em",
                        boxShadow: "0 2px 6px rgba(22,65,45,0.28)",
                      }}
                    >
                      {index + 1}<span style={{ fontSize: "9px", fontWeight: 700, opacity: 0.85 }}>위</span>
                    </span>
                    <ProductCard {...product} purchaseLinkCategory="ranking" />
                  </div>
                ))}
              </div>
            </section>
          );
        })}
        <CommercialAdSection pageType="category" />
      </main>

      <Footer />
    </div>
  );
}
