import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import GuideThumbImage from "./components/GuideThumbImage";
import productCategoryCountsData from "./data/productCategoryCounts.json";
import HomeGuideCardLink from "./components/HomeGuideCardLink";
import HomeHeroSearch from "./components/HomeHeroSearch";
import HomeIndexLinks from "./components/HomeIndexLinks";
import Footer from "./components/Footer";
import Header from "./components/Header";
import HomePopularCarousel, { type CarouselProduct } from "./components/HomePopularCarousel";
import GoldboxEntry from "./components/GoldboxEntry";
import HomeTrackedLink from "./components/HomeTrackedLink";
import ProductCard from "./components/ProductCard";
import AutoProductCarousel from "./components/AutoProductCarousel";
import newProductsRaw from "./data/newProducts.json";
import type { ProductDetailProps } from "./data/products";
import { getProductsByCategoryAsync } from "./lib/productData";
import { getCategoryProductCounts } from "./lib/productCounts";
import { getRecentPopularity } from "./lib/recentPopularity";
import { getCoupangCategoryBest, matchCoupangCategoryBest } from "./lib/coupangCategoryBest";
import { selectHomeDiscovery } from "./lib/homeDiscovery";
import { isPlaceholderImage } from "./lib/productImage";

export const revalidate = 300; // 5분마다 재생성 (조회수 반영)

// 홈 검색 제목·설명은 카테고리와 제품 수를 데이터에서 계산한다(2026-12-14 Scott: 구글에 3월 문구 '음료·바·요거트·쉐이크'가 그대로 뜸, 지금은 8개 카테고리).
const HOME_PRODUCT_TOTAL = Object.values(productCategoryCountsData as Record<string, number>).reduce((sum, n) => sum + n, 0);
const HOME_CATEGORY_TEXT = "단백질 음료·바·쉐이크·요거트·두유·파우더·닭가슴살·과자";
const HOME_DESCRIPTION = `프로틴랩은 ${HOME_CATEGORY_TEXT} ${HOME_PRODUCT_TOTAL}개를 성분표 기준으로 비교합니다. 1회 단백질·당류·칼로리 순위와 TOP 10 추천, 오늘 쿠팡 골드박스 특가까지 한곳에서 확인하세요.`;

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://proteinlab.kr/#website",
      url: "https://proteinlab.kr",
      name: "ProteinLab",
      alternateName: "프로틴랩",
      description: HOME_DESCRIPTION,
      inLanguage: "ko",
      potentialAction: { "@type": "SearchAction", target: "https://proteinlab.kr/search?q={search_term_string}", "query-input": "required name=search_term_string" },
    },
    {
      // 구글 검색 결과에 뜨는 대표 사진 지정(글자 적은 히어로 사진). 최종 선택은 구글이 한다.
      "@type": "WebPage",
      "@id": "https://proteinlab.kr/#webpage",
      url: "https://proteinlab.kr",
      isPartOf: { "@id": "https://proteinlab.kr/#website" },
      primaryImageOfPage: { "@type": "ImageObject", url: "https://proteinlab.kr/category-icons/hero-image.png", width: 1732, height: 908 },
    },
    {
      "@type": "Organization",
      "@id": "https://proteinlab.kr/#organization",
      name: "ProteinLab",
      url: "https://proteinlab.kr",
      logo: { "@type": "ImageObject", url: "https://proteinlab.kr/proteinlab-logo.png", width: 715, height: 717 },
      alternateName: "프로틴랩",
      description: `${HOME_CATEGORY_TEXT} ${HOME_PRODUCT_TOTAL}개를 성분표 기준으로 비교·추천하는 프로틴랩 ProteinLab입니다.`,
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const title = `프로틴랩 ProteinLab | 단백질 음료·바·쉐이크·파우더 ${HOME_PRODUCT_TOTAL}개 성분 비교`;
  const description = HOME_DESCRIPTION;
  return {
    title, description,
    alternates: { canonical: "https://proteinlab.kr" },
    openGraph: { title, description, url: "https://proteinlab.kr", type: "website", locale: "ko_KR", siteName: "ProteinLab", images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "프로틴랩 ProteinLab 단백질 제품 성분 비교" }] },
    twitter: { card: "summary_large_image", title, description, images: ["https://proteinlab.kr/og-image.jpg"] },
  };
}

const GUIDE_CARDS: {
  category: string;
  title: string;
  desc: string;
  href: string;
  thumbImg: string;
  thumbProductImgs?: readonly string[];
  thumbBg: string;
  thumbEmoji: string;
  thumbIcon?: string;
  meta?: string;
}[] = [
  // 2026-11-03 데이터 기준 재편: 첫 방문 상위(10/24~30 GA4)·네이버 클릭 상위(11/2 서치어드바이저)·쿠팡 클릭이 난 랜딩.
  // MPI 가이드(첫 방문 1위·네이버 클릭 274), 쉐이크 TOP7(첫 방문 38·쿠팡 클릭 5), 바 TOP10(35·6), 프로티원 vs 잇더핏(네이버 클릭 155),
  // 당뇨 음료(네이버 CTR 10.4%), 쉐이크 칼로리 순위(쿠팡 클릭 3). 사진은 글자 없는 생활 장면(Codex 생성).
  // 2026-12-10 시안(GA4 11/11~12/8 홈): 50명 넘게 보고 0클릭인 바 TOP10·당뇨 음료·쉐이크 칼로리 순위를 빼고,
  // 첫 방문→쿠팡 클릭이 높은 파우더 TOP10(18세션·14클릭)·음료 TOP10·두유 단백질 순위(5·3)를 넣었다. 홈 카테고리 칸 클릭은 쉐이크 15·파우더 12·음료 11.
  { category: "보충제 랭킹", title: "단백질 보충제 추천 TOP 10", desc: "함량 높고 당류 낮은 파우더 10종", meta: `파우더 ${productCategoryCountsData.powder}종 비교`, href: "/guides/product-selection-comparison/protein-powder-top10", thumbImg: "/guide-thumbnails/home-threeway-v2.webp", thumbBg: "linear-gradient(135deg, #5a4a2e 0%, #8c7040 100%)", thumbEmoji: "🥄" },
  { category: "쉐이크 랭킹", title: "단백질 쉐이크 추천 TOP 7", desc: "성분표로 고른 쉐이크 7가지", meta: `쉐이크 ${productCategoryCountsData.shake}종 비교`, href: "/guides/product-selection-comparison/protein-shake-top7", thumbImg: "/guide-thumbnails/home-shake-top7.jpg", thumbBg: "linear-gradient(135deg, #1f3a2e 0%, #2f5a45 100%)", thumbEmoji: "🥤" },
  { category: "성분 가이드", title: "MPI·WPI·WPC 단백질 차이", desc: "우유·유청 단백질 원료별 특징 비교", meta: "가장 많이 읽는 글", href: "/guides/basics/protein-source-types", thumbImg: "/guide-thumbnails/protein-source-types-v1.png", thumbBg: "linear-gradient(135deg, #5a4a2e 0%, #8c7040 100%)", thumbEmoji: "🧪" },
  { category: "음료 랭킹", title: "단백질 음료 추천 TOP 10", desc: "40g 넘는 초고단백 RTD까지 비교", meta: `음료 ${productCategoryCountsData.drink}종 비교`, href: "/guides/product-selection-comparison/protein-drink-top10", thumbImg: "/guide-thumbnails/home-ranking-v3.webp", thumbBg: "linear-gradient(135deg, #1a6b5a 0%, #2d9e7f 100%)", thumbEmoji: "🥛" },
  { category: "두유 랭킹", title: "두유 단백질 함량 순위", desc: "1팩 단백질 높은 순으로 전체 비교", meta: `두유 ${productCategoryCountsData.soymilk}종`, href: "/guides/product-selection-comparison/soymilk-protein-ranking", thumbImg: "/guide-thumbnails/home-soymilk-ranking.webp", thumbBg: "linear-gradient(135deg, #8a7550 0%, #c4ab7c 100%)", thumbEmoji: "🫘", thumbIcon: "/category-icons/soymilk-v2.jpg" },
  { category: "쉐이크 비교", title: "프로티원 vs 잇더핏", desc: "저당 파우치형 쉐이크 맛별 성분 비교", meta: "맛별 성분표", href: "/compare/proteone-vs-itthefit-shake", thumbImg: "/guide-thumbnails/home-shake-compare-v3.webp", thumbBg: "linear-gradient(135deg, #6b4a2e 0%, #a67c4a 100%)", thumbEmoji: "🥤" },
];

function toCarouselProduct(p: ProductDetailProps): CarouselProduct {
  return {
    slug: p.slug ?? "",
    name: p.name,
    brand: p.brand,
    capacity: p.capacity ?? "",
    variant: p.variant,
    tags: p.tags ?? [],
    proteinPerServing: p.proteinPerServing,
    sugar: p.sugar,
    calories: p.calories,
    density: p.density ?? "-",
    coupangUrl: p.coupangUrl,
    naverUrl: p.naverUrl,
    officialUrl: p.officialUrl,
    gradeTags: p.gradeTags ?? [],
    productType: (p.productType as CarouselProduct["productType"]) ?? undefined,
    yogurtType: p.yogurtType,
    proteinPer100g: p.proteinPer100g,
    sodium: p.sodium,
    chickenType: p.chickenType,
    storage: p.storage,
    setOnly: p.setOnly,
    snackType: p.snackType,
    nutritionBasis: p.nutritionBasis,
    awards: p.awards,
  };
}

// 사진 없이 먼저 등록한 제품은 홈에 올리지 않는다(2026-12-24 Scott: 구글 검색 결과에 '사진 준비 중' 그림이 홈 사진으로 뜸). 사진을 넣으면 자동으로 나온다.
const withPhoto = (list: ProductDetailProps[]) => list.filter((p) => !isPlaceholderImage(p.slug ?? ""));

export default async function Home() {
  const [drinks, bars, yogurts, shakes, soymilks, powders, chickens, snacks, popularRes, bestSnapshot] = await Promise.all([
    getProductsByCategoryAsync("drink"),
    getProductsByCategoryAsync("bar"),
    getProductsByCategoryAsync("yogurt"),
    getProductsByCategoryAsync("shake"),
    getProductsByCategoryAsync("soymilk"),
    getProductsByCategoryAsync("powder"),
    getProductsByCategoryAsync("chicken"),
    getProductsByCategoryAsync("snack"),
    // Worker 자기 호출 대신 공유 KV 스냅샷을 직접 읽는다.
    getRecentPopularity(),
    getCoupangCategoryBest(),
  ]);

  // views: { drink: {slug: count}, bar: {...}, ... }
  const { views, available } = popularRes;

  const categoryCounts = getCategoryProductCounts({ drink: drinks, bar: bars, yogurt: yogurts, shake: shakes, soymilk: soymilks, powder: powders, chicken: chickens, snack: snacks } as Parameters<typeof getCategoryProductCounts>[0]) as ReturnType<typeof getCategoryProductCounts> & { chicken: number; snack: number };

  const coupangRanks = matchCoupangCategoryBest([...drinks, ...bars, ...yogurts, ...shakes, ...soymilks, ...powders, ...chickens, ...snacks], bestSnapshot);
  const topDrinks = selectHomeDiscovery(withPhoto(drinks), views.drink ?? {}, coupangRanks);
  const topBars = selectHomeDiscovery(withPhoto(bars), views.bar ?? {}, coupangRanks);
  const topYogurts = selectHomeDiscovery(withPhoto(yogurts), views.yogurt ?? {}, coupangRanks);
  const topShakes = selectHomeDiscovery(withPhoto(shakes), views.shake ?? {}, coupangRanks);
  const topSoymilks = selectHomeDiscovery(withPhoto(soymilks), views.soymilk ?? {}, coupangRanks);
  const topPowders = selectHomeDiscovery(withPhoto(powders), views.powder ?? {}, coupangRanks);
  const topChickens = selectHomeDiscovery(withPhoto(chickens), views.chicken ?? {}, coupangRanks);
  const topSnacks = selectHomeDiscovery(withPhoto(snacks), views.snack ?? {}, coupangRanks);

  const productBySlug = new Map(
    [...drinks, ...bars, ...yogurts, ...shakes, ...soymilks, ...powders, ...chickens, ...snacks].map((p) => [p.slug ?? "", p] as const),
  );
  // 한 브랜드를 몰아 등록한 날에도 칸이 한 브랜드로 차지 않게 최대 2개(인기 제품 칸과 같은 규칙).
  const newBrandCounts = new Map<string, number>();
  const newlyAdded = [...(newProductsRaw as { slug: string; addedAt: string }[])]
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .map((entry) => ({ entry, product: productBySlug.get(entry.slug) }))
    .filter((item): item is { entry: { slug: string; addedAt: string }; product: ProductDetailProps } => item.product != null && !isPlaceholderImage(item.entry.slug))
    .filter(({ product }) => {
      const used = newBrandCounts.get(product.brand) ?? 0;
      newBrandCounts.set(product.brand, used + 1);
      return used < 2;
    })
    .slice(0, 12);

  const carouselProducts = {
    drink: topDrinks.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    bar: topBars.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    yogurt: topYogurts.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    shake: topShakes.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    soymilk: topSoymilks.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    powder: topPowders.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    chicken: topChickens.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
    snack: topSnacks.map(({ product, reason }) => ({ ...toCarouselProduct(product), discoveryReason: reason })),
  };


  return (
    <div className="min-h-screen" style={{ background: "#FAF8F3" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      <Header />

      {/* ─── 1. Hero (베이직 톤 박스 + 검색창) ─── */}
      <section className="mx-auto max-w-[1180px] px-4 pt-1.5 md:px-5 md:pt-4">
        {/* 모바일은 헤더 안에 고정되는 특가 버튼. PC는 상단 메뉴의 골드박스 특가와 겹쳐 숨긴다(2026-12-17 Scott). */}
        <div className="md:hidden">
          <GoldboxEntry />
        </div>
        <div className="relative overflow-hidden rounded-[16px]" style={{ background: "#F2ECDD" }}>
          {/* 데스크톱: 우측 배경 블렌딩 이미지 */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] md:block"
            style={{
              backgroundImage: "url(/category-icons/hero-image.png)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              maskImage: "linear-gradient(to right, transparent, black 8%)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 8%)",
            }}
          />

          <div className="relative z-10 px-4 py-2 md:max-w-[56%] md:px-10 md:py-8">
            <div className="md:hidden">
              <h1
                className="whitespace-nowrap text-[16px] font-extrabold leading-tight"
                style={{ color: "#16412D", letterSpacing: "-0.04em" }}
              >
                나에게 맞는 단백질 제품, 수치로 비교하세요
              </h1>
              <div className="grid grid-cols-[minmax(0,1fr)_108px] items-center gap-x-2">
                <div className="min-w-0 py-0.5">
                  <p className="break-keep text-[12px] leading-[1.4]" style={{ color: "#5E6E61" }}>
                    단백질·당류·칼로리를 한눈에 비교하고
                    <br />
                    목적에 맞는 제품을 찾아보세요.
                  </p>
                  <div className="mt-1">
                    <HomeHeroSearch />
                  </div>
                </div>
                {/* 모바일: 별도 열에 고정해 검색·비교 버튼과 절대 겹치지 않는다. */}
                <div aria-hidden className="relative h-[84px] w-[108px]">
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage: "url(/category-icons/hero-image.png)",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: "radial-gradient(ellipse farthest-corner at 50% 50%, transparent 38%, #F2ECDD 92%)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="hidden md:block">
              {/* H1은 위 모바일 제목 하나만 둔다(구글은 모바일 화면 기준으로 색인). 데스크톱 제목은 같은 모양의 p. */}
              <p className="text-[38px] font-extrabold leading-[1.25]" style={{ color: "#16412D", letterSpacing: "-0.02em" }}>
                나에게 맞는 단백질 제품,
                <br />
                수치로 비교하세요
              </p>
              <p className="mt-2.5 break-keep text-[16px] leading-[1.5]" style={{ color: "#5E6E61" }}>
                단백질·당류·칼로리를 한눈에 비교하고
                <br />
                목적에 맞는 제품을 찾아보세요.
              </p>
              <div className="mt-4 max-w-[560px]">
                <HomeHeroSearch />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. 카테고리 (센터 정렬 아이콘 카드) — 12/4 Scott: 모바일은 2행 유지하고 아이콘 왼쪽·글자 오른쪽 가로형으로 세로 공간을 줄인다. PC(lg)는 아이콘+글자를 칸 가운데로 모아 좌우 여백을 같게. 12/7: 8칸이 되면서 PC 가로형은 글자가 칸 밖으로 넘쳐 PC도 세로형(아이콘 위·글자 아래), 모바일 과자·시리얼은 두 줄 ─── */}
      <section data-nosnippet className="mx-auto max-w-[1180px] px-2.5 pt-2 md:px-5 md:pt-4">
        <div className="grid grid-cols-4 gap-1 md:grid-cols-8 md:gap-2 lg:gap-3">
          {([
            { label: "단백질 음료", icon: "drink", href: "/drinks", countKey: "drink" as const },
            { label: "단백질 바", icon: "bar", href: "/bars", countKey: "bar" as const },
            { label: "단백질 요거트", icon: "yogurt", href: "/yogurt", countKey: "yogurt" as const },
            { label: "단백질 쉐이크", icon: "shake", href: "/shake", countKey: "shake" as const },
            { label: "두유", icon: "soymilk", href: "/soymilk", countKey: "soymilk" as const },
            { label: "단백질 파우더", icon: "powder", href: "/powder", countKey: "powder" as const },
            { label: "닭가슴살", icon: "chicken", href: "/chicken", countKey: "chicken" as const },
            { label: "과자·시리얼", icon: "snack", href: "/snack", countKey: "snack" as const },
          ] as const).map((cat) => (
            <HomeTrackedLink
              key={cat.href}
              href={cat.href}
              eventName="home_category_click"
              eventParams={{ category: cat.countKey, destination_url: cat.href }}
              className="group flex min-w-0 flex-row items-center justify-center gap-1 rounded-[10px] border border-[#E3E8E4] bg-white px-[3px] py-[5px] text-left shadow-[0_2px_6px_rgba(20,32,26,0.07)] transition-all duration-150 hover:shadow-[0_6px_16px_rgba(20,32,26,0.10)] md:flex-col md:gap-1.5 md:rounded-[12px] md:border-0 md:px-0.5 md:py-2.5 md:text-center lg:gap-2 lg:py-3"
            >
              <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-[8px] transition-transform duration-150 group-hover:scale-105 md:h-[60px] md:w-[60px] md:rounded-[12px] lg:h-[72px] lg:w-[72px] lg:rounded-[14px]">
                <Image src={`/category-icons/${cat.icon}-v2.jpg`} alt="" fill className="scale-[1.45] object-cover" sizes="(min-width: 1024px) 72px, (min-width: 768px) 60px, 32px" />
              </span>
              <div className="min-w-0">
                <p className="whitespace-nowrap text-[clamp(11px,3.1vw,12px)] font-extrabold leading-tight tracking-[-0.04em] md:text-[16px] md:tracking-[-0.02em] lg:text-[17px]" style={{ color: "#14201A" }}>
                  {cat.icon === "snack" ? <>과자·<br className="md:hidden" />시리얼</> : cat.label.replace("단백질 ", "").replace("고단백 ", "")}
                </p>
                <p className="break-keep text-[10px] font-bold leading-tight md:mt-[3px] md:leading-normal md:text-[13px] lg:text-[14px]" style={{ color: "#1F5A3D" }}>
                  {categoryCounts[cat.countKey]}종
                </p>
              </div>
            </HomeTrackedLink>
          ))}
        </div>
      </section>


      {/* ─── 4. 이번 주 인기 제품 ─── */}
      <section data-nosnippet className="mx-auto max-w-[1180px] px-4 pt-3 md:px-5 md:pt-4">
        <HomePopularCarousel products={carouselProducts} available={available} />
        <div className="mt-2 hidden justify-end md:flex">
          <Link href="/trending" className="text-[12px] font-semibold text-[#1F5A3D] hover:underline">
            카테고리별 최근 7일 조회 순위 보기 →
          </Link>
        </div>
      </section>

      {newlyAdded.length > 0 ? (
        <section data-nosnippet className="mx-auto hidden max-w-[1180px] px-4 pt-4 md:block md:px-5 md:pt-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-extrabold text-[24px]" style={{ color: "#1A2B1E", letterSpacing: "-0.02em" }}>
              새로 등록된 제품
            </h2>
            <span className="text-[12px] font-medium text-[#6b7a70]">
              {newlyAdded[0].entry.addedAt} 업데이트
            </span>
          </div>
          <AutoProductCarousel label="새로 등록된 제품">
            {newlyAdded.map(({ product }) => (
              <div key={product.slug} className="flex w-[calc((100%-36px)/4)] shrink-0 snap-start [&>*]:min-w-0 [&>*]:flex-1 [&>*]:self-stretch">
              <ProductCard
                key={product.slug}
                {...toCarouselProduct(product)}
                maxVisibleBadges={3}
                fixedTitleLines={2}
                hideSupplementalBadges
                coupangOnly
              />
              </div>
            ))}
          </AutoProductCarousel>
        </section>
      ) : null}

      {/* ─── 5. 가이드 & 인사이트 ─── */}
      <section className="mx-auto max-w-[1180px] px-4 pt-4 md:px-5 md:pt-6">
        <div className="mb-3 flex items-end justify-between gap-3 md:mb-4">
          <div className="min-w-0">
            <h2 className="font-extrabold text-[17px] md:text-[24px]" style={{ color: "#1A2B1E", letterSpacing: "-0.02em" }}>
              가이드 & 인사이트
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B7A70] md:text-[14px]">성분표 수치로 고른 순위와 비교</p>
          </div>
          <Link
            href="/guides"
            className="group/all inline-flex shrink-0 items-center gap-1 pb-0.5 text-[12.5px] font-bold text-[#1F5A3D] md:text-[14px]"
          >
            전체 가이드
            <span aria-hidden className="transition-transform duration-200 group-hover/all:translate-x-0.5">→</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-4">
          {GUIDE_CARDS.map((guide, i) => (
            <HomeGuideCardLink
              key={guide.href}
              href={guide.href}
              category={guide.category}
              className="group block overflow-hidden rounded-[16px] border border-[#EAE5DB] bg-white shadow-[0_1px_2px_rgba(20,32,26,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-14px_rgba(22,65,45,0.35)] md:rounded-[18px]"
            >
              <GuideThumbImage
                src={guide.thumbImg}
                productSrcs={guide.thumbProductImgs}
                alt={guide.title}
                title={guide.title}
                desc={guide.desc}
                fallbackBg={guide.thumbBg}
                fallbackEmoji={guide.thumbEmoji}
                fallbackIcon={guide.thumbIcon}
                category={guide.category}
                meta={guide.meta}
                featured={i === 0}
              />
            </HomeGuideCardLink>
          ))}
        </div>
      </section>

      {/* ─── 5-1. 자주 찾는 비교·가이드(구글 색인 대상 링크) ─── */}
      <HomeIndexLinks />

      {/* ─── 6. 플랫폼 특징 ─── */}
      <section className="mx-auto max-w-[1180px] px-4 pb-8 pt-4 md:px-5 md:pb-16 md:pt-6">
        <div
          className="rounded-[20px] border p-5 md:p-6"
          style={{ background: "#FFFDF7", borderColor: "#E4D9CC", boxShadow: "0 2px 8px rgba(60,45,30,0.07)" }}
        >
          <p className="mb-4 text-center text-[12px] font-bold" style={{ color: "#9AA39C", letterSpacing: "0.04em" }}>
            ProteinLab이 다른 이유
          </p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { icon: "📊", title: "성분 기반 비교", desc: "단백질·당류·칼로리 데이터로 객관적 비교" },
              { icon: "🏅", title: "등급·랭킹 시스템", desc: "밀도·다이어트·퍼포먼스 기준 자체 평가" },
              { icon: "🎯", title: "목적별 추천", desc: "운동·다이어트·아침대용 등 목적에 맞게" },
              { icon: "🔄", title: "최신 정보 업데이트", desc: "신제품 출시·영양성분 변경 빠르게 반영" },
            ].map((item) => (
              <div key={item.title} className="flex flex-col items-center gap-2 text-center">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-[12px]"
                  style={{ background: "#E4EDEA" }}
                >
                  <span style={{ fontSize: "18px" }}>{item.icon}</span>
                </div>
                <p className="font-bold leading-tight" style={{ fontSize: "12px", color: "#1A2B1E" }}>{item.title}</p>
                <p className="leading-snug" style={{ fontSize: "10px", color: "#9AA39C" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
