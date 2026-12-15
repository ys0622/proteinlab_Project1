import AffiliateDisclosure from "../components/AffiliateDisclosure";
import CommercialAdSection from "../components/CommercialAdSection";
import CategoryGuideLinks from "../components/CategoryGuideLinks";
import Footer from "../components/Footer";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import ProductListWithFilters from "../components/ProductListWithFilters";
import CategoryFaqSection, { getCategoryFaqs } from "../components/CategoryFaqSection";
import { getProductsByCategoryAsync } from "../lib/productData";
import { getCategoryProductsWithCountsAsync } from "../lib/productCounts";
import { formatProductLabel } from "../lib/productLabel";
import GoldboxStrip from "../components/GoldboxStrip";
import { getActiveGoldboxCards } from "../lib/activeGoldbox";
import { getYogurtAnswer } from "../lib/categoryAnswer";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 2026-10-21: 5분 캐시(ISR). 예전에는 ProductListWithFilters의 useSearchParams 때문에 정적 렌더링에서 목록이
// Suspense fallback으로 비어 force-dynamic이었다. 이제 URL 파라미터는 브라우저에서 읽어 서버 HTML에 목록 전체가 들어간다.
// 매 요청 렌더링으로 첫 응답이 3~6초 걸리던 것을 줄인다. 배포 후 회귀 검사(제품 링크 수)로 확인한다.
export const revalidate = 300;

export async function generateMetadata() {
  const products = await getProductsByCategoryAsync("yogurt");
  // 첫 문장을 성분표 데이터로 계산한 답으로 시작한다(2026-12-14, 다른 카테고리와 같은 형식).
  const description = `단백질 요거트 ${products.length}종 성분표 기준 ${getYogurtAnswer(products)} 그릭·드링킹·대용량 요거트의 단백질·당류·칼로리·밀도를 비교합니다.`;

  return {
    title: `단백질 요거트 추천 비교 ${products.length}종 — 그릭·드링킹·저당 기준 ${SEO_YEAR}`,
    description,
    alternates: {
      canonical: "https://proteinlab.kr/yogurt",
    },
    openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
      title: `단백질 요거트 추천 비교 ${products.length}종 — 그릭·드링킹·저당 기준 ${SEO_YEAR}`,
      description,
      url: "https://proteinlab.kr/yogurt",
      type: "website",
      locale: "ko_KR",
      siteName: "ProteinLab",
    },
    twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
      card: "summary",
      title: `단백질 요거트 추천 비교 ${products.length}종 — 그릭·드링킹·저당 기준 ${SEO_YEAR}`,
      description,
    },
  };
}

export default async function YogurtPage() {
  // 골드박스 줄을 첫 HTML에 바로 그린다(브라우저에서 늦게 끼어들며 목록을 밀어내지 않게). KV 캐시를 읽는다.
  const goldboxCards = (await getActiveGoldboxCards({ cacheOnly: true }).catch(() => ({ cards: [] }))).cards.filter((card) => card.href);
  const { products, categoryCounts, totalCount } =
    await getCategoryProductsWithCountsAsync("yogurt");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "단백질 요거트", item: "https://proteinlab.kr/yogurt" },
    ],
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "단백질 요거트 비교 목록",
    numberOfItems: products.length,
    itemListElement: products.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://proteinlab.kr/product/${p.slug}`,
      name: formatProductLabel(p.brand, p.name),
    })),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: getCategoryFaqs("yogurt").map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Header />
      <HeroSection totalCount={totalCount} categoryCount={products.length} answer={`단백질 요거트 ${products.length}종 성분표 기준 ${getYogurtAnswer(products)}`} />

      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-0 md:px-6 md:pb-3">
        <AffiliateDisclosure />
        <GoldboxStrip category="yogurt" placement="category" className="mb-3 mt-1" initialCards={goldboxCards} />
        <ProductListWithFilters
          productType="yogurt"
          products={products}
          categoryCounts={categoryCounts}
          tabsPlacement="before_grid"
        />
        <CategoryGuideLinks
          id="yogurt-guides"
          title="단백질 요거트 고르는 가이드"
          links={[
            { href: "/guides/product-selection-comparison/protein-yogurt-top5", label: "단백질 요거트 추천 TOP 5" },
            { href: "/guides/product-selection-comparison/protein-yogurt-guide", label: "단백질 요거트 고르는 법" },
            { href: "/guides/product-selection-comparison/greek-vs-protein-yogurt", label: "그릭 vs 단백질 요거트" },
          ]}
        />
        <CommercialAdSection pageType="category" className="mt-6" />
      </main>

      <CategoryFaqSection category="yogurt" />
      <Footer />
    </div>
  );
}
