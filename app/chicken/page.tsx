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
import { getCategoryAnswer } from "../lib/categoryAnswer";
import type { CatalogProductCategory } from "../lib/categories";
import { SEO_YEAR } from "@/app/lib/seoYear";

export const revalidate = 300;

export async function generateMetadata() {
  const products = await getProductsByCategoryAsync("chicken");
  const title = `닭가슴살 추천 비교 ${products.length}종 — 100g당 단백질·나트륨 기준 ${SEO_YEAR}`;
  const description = `닭가슴살 ${products.length}종 성분표 기준 ${getCategoryAnswer(products, "1팩", 22)} 100g당 단백질·단백질 1g당 나트륨·열량을 비교합니다.`;
  return {
    title,
    description,
    alternates: { canonical: "https://proteinlab.kr/chicken" },
    openGraph: { images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 닭가슴살 비교" }], title, description, url: "https://proteinlab.kr/chicken", type: "website", locale: "ko_KR", siteName: "ProteinLab" },
    twitter: { images: ["https://proteinlab.kr/og-image.jpg"], card: "summary", title, description },
  };
}

export default async function ChickenPage() {
  const goldboxCards = (await getActiveGoldboxCards({ cacheOnly: true }).catch(() => ({ cards: [] }))).cards.filter((card) => card.href);
  const { products, categoryCounts, totalCount } = await getCategoryProductsWithCountsAsync("chicken" as CatalogProductCategory);
  const breadcrumbJsonLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
    { "@type": "ListItem", position: 2, name: "닭가슴살", item: "https://proteinlab.kr/chicken" },
  ] };
  const itemListJsonLd = { "@context": "https://schema.org", "@type": "ItemList", name: "닭가슴살 비교 목록", numberOfItems: products.length, itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://proteinlab.kr/product/${p.slug}`, name: formatProductLabel(p.brand, p.name) })) };
  const faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: getCategoryFaqs("chicken").map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Header />
      <HeroSection totalCount={totalCount} categoryCount={products.length} answer={`닭가슴살 ${products.length}종 성분표 기준 ${getCategoryAnswer(products, "1팩", 22)}`} />
      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-0 md:px-6 md:pb-3">
        <AffiliateDisclosure />
        <GoldboxStrip category="chicken" placement="category" className="mb-3 mt-1" initialCards={goldboxCards} />
        <ProductListWithFilters productType="chicken" products={products} categoryCounts={categoryCounts} tabsPlacement="before_grid" />
        <CategoryGuideLinks id="chicken-guides" title="닭가슴살 고르는 가이드" links={[
          { href: "/guides/product-selection-comparison/chicken-breast-top10", label: "닭가슴살 추천 TOP 10" },
          { href: "/methodology", label: "닭가슴살 등록·비교 기준" },
          { href: "/grade-criteria", label: "성분 비교 기준 보기" },
          { href: "/products", label: "전체 단백질 제품 비교" },
        ]} />
        <CommercialAdSection pageType="category" className="mt-6" />
      </main>
      <CategoryFaqSection category="chicken" />
      <Footer />
    </div>
  );
}
