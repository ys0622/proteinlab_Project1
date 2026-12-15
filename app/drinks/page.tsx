import type { Metadata } from "next";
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

export async function generateMetadata(): Promise<Metadata> {
  const products = await getProductsByCategoryAsync("drink");

  const title = `단백질 음료 추천 비교 ${products.length}종 — 저당·고단백·40g 기준 ${SEO_YEAR}`;
  // 검색·AI 답변 요약에 바로 쓰이도록 첫 문장을 데이터로 계산한 답으로 시작한다(2026-11-15, 빙 AI 인용 상위 페이지).
const description = `단백질 음료 ${products.length}종 성분표 기준 ${getCategoryAnswer(products, "1병", 20)} 셀렉스·하이뮨·뉴케어·테이크핏 등 단백질 함량·당류·칼로리·밀도를 비교합니다.`;

  return {
    title,
    description,
    alternates: {
      canonical: "https://proteinlab.kr/drinks",
    },
    openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
      title,
      description,
      url: "https://proteinlab.kr/drinks",
      type: "website",
      locale: "ko_KR",
      siteName: "ProteinLab",
    },
    twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
      card: "summary",
      title,
      description,
    },
  };
}

export default async function DrinksPage() {
  // 골드박스 줄을 첫 HTML에 바로 그린다(브라우저에서 늦게 끼어들며 목록을 밀어내지 않게). KV 캐시를 읽는다.
  const goldboxCards = (await getActiveGoldboxCards({ cacheOnly: true }).catch(() => ({ cards: [] }))).cards.filter((card) => card.href);
  const { products, categoryCounts, totalCount } =
    await getCategoryProductsWithCountsAsync("drink");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "단백질 음료", item: "https://proteinlab.kr/drinks" },
    ],
  };
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "단백질 음료 비교 목록",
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
    mainEntity: getCategoryFaqs("drink").map((item) => ({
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
      <HeroSection totalCount={totalCount} categoryCount={products.length} answer={`단백질 음료 ${products.length}종 성분표 기준 ${getCategoryAnswer(products, "1병", 20)}`} />

      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-0 md:px-6 md:pb-3">
        <AffiliateDisclosure />
        <GoldboxStrip category="drink" placement="category" className="mb-3 mt-1" initialCards={goldboxCards} />
        <ProductListWithFilters
          productType="drink"
          products={products}
          categoryCounts={categoryCounts}
          stickyTabs={false}
          tabsPlacement="before_grid"
        />
        <CategoryGuideLinks
          id="drink-guides"
          title="단백질 음료 고르는 가이드"
          links={[
            { href: "/guides/product-selection-comparison/protein-drink-top10", label: "단백질 음료 추천 TOP 10" },
            { href: "/guides/product-selection-comparison/protein-drink-guide", label: "단백질 음료 고르는 법" },
            { href: "/guides/product-selection-comparison/protein-drink-for-50s", label: "50대 이상 단백질 음료" },
          ]}
        />
        <CommercialAdSection pageType="category" className="mt-6" />
      </main>

      <CategoryFaqSection category="drink" />
      <Footer />
    </div>
  );
}
