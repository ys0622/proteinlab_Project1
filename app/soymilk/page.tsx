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
import { getCategoryAnswer } from "../lib/categoryAnswer";
import GoldboxStrip from "../components/GoldboxStrip";
import { getActiveGoldboxCards } from "../lib/activeGoldbox";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 2026-10-21: 5분 캐시(ISR). 예전에는 ProductListWithFilters의 useSearchParams 때문에 정적 렌더링에서 목록이
// Suspense fallback으로 비어 force-dynamic이었다. 이제 URL 파라미터는 브라우저에서 읽어 서버 HTML에 목록 전체가 들어간다.
// 매 요청 렌더링으로 첫 응답이 3~6초 걸리던 것을 줄인다. 배포 후 회귀 검사(제품 링크 수)로 확인한다.
export const revalidate = 300;

export async function generateMetadata() {
  const products = await getProductsByCategoryAsync("soymilk");

  return {
    title: `두유 추천 비교 ${products.length}종 — 고단백·저당 기준 ${SEO_YEAR}`,
    description: `소포장 두유 ${products.length}개를 1팩 단백질(고단백 11g 이상), 당류, 칼로리, 단백질 밀도 기준으로 비교합니다. 고단백·플레인·검은콩·저당 두유 추천과 순위까지 한 번에 확인하세요.`,
    alternates: {
      canonical: "https://proteinlab.kr/soymilk",
    },
    openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
      title: `두유 추천 비교 ${products.length}종 — 고단백·저당 기준 ${SEO_YEAR}`,
      description: `소포장 두유 ${products.length}개를 1팩 단백질(고단백 11g 이상), 당류, 칼로리, 단백질 밀도 기준으로 비교합니다. 고단백·플레인·검은콩·저당 두유 추천과 순위까지 한 번에 확인하세요.`,
      url: "https://proteinlab.kr/soymilk",
      type: "website",
      locale: "ko_KR",
      siteName: "ProteinLab",
    },
    twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
      card: "summary",
      title: `두유 추천 비교 ${products.length}종 — 고단백·저당 기준 ${SEO_YEAR}`,
      description: `소포장 두유 ${products.length}개를 1팩 단백질(고단백 11g 이상), 당류, 칼로리, 단백질 밀도 기준으로 비교합니다. 고단백·플레인·검은콩·저당 두유 추천과 순위까지 한 번에 확인하세요.`,
    },
  };
}

export default async function SoymilkPage() {
  // 골드박스 줄을 첫 HTML에 바로 그린다(브라우저에서 늦게 끼어들며 목록을 밀어내지 않게). KV 캐시를 읽는다.
  const goldboxCards = (await getActiveGoldboxCards({ cacheOnly: true }).catch(() => ({ cards: [] }))).cards.filter((card) => card.href);
  const { products, categoryCounts, totalCount } =
    await getCategoryProductsWithCountsAsync("soymilk");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "두유", item: "https://proteinlab.kr/soymilk" },
    ],
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "두유 비교 목록",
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
    mainEntity: getCategoryFaqs("soymilk").map((item) => ({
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
      <HeroSection totalCount={totalCount} categoryCount={products.length} answer={`소포장 두유 ${products.length}종 성분표 기준 ${getCategoryAnswer(products, "1팩", 11)}`} />

      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-0 md:px-6 md:pb-3">
        <AffiliateDisclosure />
        <GoldboxStrip category="soymilk" placement="category" className="mb-3 mt-1" initialCards={goldboxCards} />
        <ProductListWithFilters
          productType="soymilk"
          products={products}
          categoryCounts={categoryCounts}
          tabsPlacement="before_grid"
        />
        <CategoryGuideLinks
          id="soymilk-guides"
          title="두유 고르는 가이드"
          links={[
            { href: "/guides/product-selection-comparison/soymilk-protein-ranking", label: "두유 단백질 순위" },
            { href: "/guides/product-selection-comparison/high-protein-soymilk-guide", label: "고단백 두유 고르는 법" },
            { href: "/guides/product-selection-comparison/soymilk-vs-protein-drink", label: "두유 vs 단백질 음료" },
          ]}
        />
        <CommercialAdSection pageType="category" className="mt-6" />
      </main>

      <CategoryFaqSection category="soymilk" />
      <Footer />
    </div>
  );
}
