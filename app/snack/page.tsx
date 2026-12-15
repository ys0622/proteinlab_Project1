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
import { getSnackAnswer } from "../lib/categoryAnswer";
import type { CatalogProductCategory } from "../lib/categories";
import { SEO_YEAR } from "@/app/lib/seoYear";

export const revalidate = 300;

export async function generateMetadata() {
  const products = await getProductsByCategoryAsync("snack");
  const title = `단백질 과자 추천 비교 ${products.length}종 — 칩·쿠키·그래놀라 100g당 단백질 기준 ${SEO_YEAR}`;
  const description = `단백질 과자·시리얼 ${products.length}종 성분표 기준 ${getSnackAnswer(products)} 당류·열량·100g당 단백질을 비교합니다.`;
  return {
    title,
    description,
    alternates: { canonical: "https://proteinlab.kr/snack" },
    openGraph: { images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 과자·시리얼 비교" }], title, description, url: "https://proteinlab.kr/snack", type: "website", locale: "ko_KR", siteName: "ProteinLab" },
    twitter: { images: ["https://proteinlab.kr/og-image.jpg"], card: "summary", title, description },
  };
}

export default async function SnackPage() {
  const goldboxCards = (await getActiveGoldboxCards({ cacheOnly: true }).catch(() => ({ cards: [] }))).cards.filter((card) => card.href);
  const { products, categoryCounts, totalCount } = await getCategoryProductsWithCountsAsync("snack" as CatalogProductCategory);
  const breadcrumbJsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
    { "@type": "ListItem", position: 2, name: "단백질 과자·시리얼", item: "https://proteinlab.kr/snack" },
  ] };
  const itemListJsonLd = { "@context": "https://schema.org", "@type": "ItemList", name: "단백질 과자·시리얼 비교 목록", numberOfItems: products.length, itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://proteinlab.kr/product/${p.slug}`, name: formatProductLabel(p.brand, p.name) })) };
  const faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: getCategoryFaqs("snack").map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Header />
      <HeroSection totalCount={totalCount} categoryCount={products.length} answer={`단백질 과자·시리얼 ${products.length}종 성분표 기준 ${getSnackAnswer(products)}`} />
      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-0 md:px-6 md:pb-3">
        <AffiliateDisclosure />
        <GoldboxStrip category="snack" placement="category" className="mb-3 mt-1" initialCards={goldboxCards} />
        <ProductListWithFilters productType="snack" products={products} categoryCounts={categoryCounts} tabsPlacement="before_grid" />
        <CategoryGuideLinks id="snack-guides" title="단백질 과자·시리얼 고르는 가이드" links={[
          { href: "/guides/product-selection-comparison/protein-snack-top10", label: "단백질 과자 추천 TOP 10" },
          { href: "/methodology", label: "단백질 과자·시리얼 등록·비교 기준" },
          { href: "/grade-criteria", label: "성분 비교 기준 보기" },
          { href: "/products", label: "전체 단백질 제품 비교" },
        ]} />
        <CommercialAdSection pageType="category" className="mt-6" />
      </main>
      <CategoryFaqSection category="snack" />
      <Footer />
    </div>
  );
}
