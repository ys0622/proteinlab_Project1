import type { Metadata } from "next";
import { mergeJsonLd } from "@/app/lib/guideJsonLd";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import AffiliateDisclosure from "@/app/components/AffiliateDisclosure";
import CommercialAdSection from "@/app/components/CommercialAdSection";
import CategoryDataSection from "@/app/components/CategoryDataSection";
import TrackedCoupangLink from "@/app/components/TrackedCoupangLink";
import GuideProductHeroCards, { resolveGuideHeroProducts } from "@/app/components/GuideProductHeroCards";
import GuideProductPhotoCards, { type GuideProductCardGroup } from "@/app/components/GuideProductPhotoCards";
import GuideBrowseMore from "@/app/components/GuideBrowseMore";
import GuidePickLinks from "@/app/components/GuidePickLinks";
import { buildGuideRankingList } from "@/app/components/GuideRankingList";
import { getDrinkProducts } from "@/app/data/drinkProductsData";
import { chickenProducts, powderProducts, shakeProducts, snackProducts, soymilkProducts, type ProductDetailProps } from "@/app/data/products";
import { getCoupangRedirectHref } from "@/app/lib/purchaseLinks";
import { formatProductLabel } from "@/app/lib/productLabel";
import { getGuideThumbnailUrl } from "@/app/lib/guideThumbnails";
import { getGuideAnswer, introHasNumber } from "@/app/lib/guideAnswer";

export interface RelatedGuideLink {
  title: string;
  href: string;
  description: string;
}

export interface PurchaseGuideLink {
  label: string;
  slug: string;
}

export interface CompareMetricRow {
  label: string;
  values: string[];
}

type DataSectionSpec = {
  category: "drink" | "bar" | "yogurt" | "shake" | "soymilk";
  brand?: string;
  mode?: "protein" | "lowSugar" | "lowCalorie" | "density";
  limit?: number;
  showCapacity?: boolean;
};

export interface ComparePageConfig {
  slug: string;
  title: string;
  /** 검색 결과·공유에 쓰는 제목. 없으면 title을 쓴다(title은 본문 H1에도 쓰여서 짧게 두는 경우). */
  seoTitle?: string;
  /** 라인업 가이드 하단에 붙이는 브랜드 전체 수치표(제품 데이터에서 계산). */
  dataSection?: DataSectionSpec | DataSectionSpec[];
  description: string;
  keywords: string[];
  badge: string;
  readingTime: string;
  updatedAt?: string;
  ogImage?: string;
  methodologyNote?: string;
  intro: string;
  summary: string[];
  comparisonTitle: string;
  comparisonColumns?: string[];
  comparisonRows: CompareMetricRow[];
  sections: {
    title: string;
    items: {
      title: string;
      body: string;
      /** 이 칸이 말하는 제품. 있으면 그 제품의 구매 버튼을 칸 안에 둔다. */
      slugs?: string[];
    }[];
  }[];
  faq?: {
    question: string;
    answer: string;
  }[];
  relatedGuides: RelatedGuideLink[];
  purchaseLinks: PurchaseGuideLink[];
  promoteAffiliateCtas?: boolean;
  /** 비교표 아래에 붙이는 사진 카드 목록(파우더 가이드, 2026-11-03). 없으면 아무것도 그리지 않는다. */
  productCards?: GuideProductCardGroup[];
  /** 첫 사진 카드 묶음을 비교표 앞(핵심 요약 바로 아래)에 둔다. 표가 길어 구매 진입이 늦은 가이드용(2026-12-03 시안). */
  firstProductCardsBeforeTable?: boolean;
  jsonLd?: Record<string, unknown>[];
}

const drinkProducts = getDrinkProducts();
const purchasableProducts = [...drinkProducts, ...shakeProducts, ...soymilkProducts, ...powderProducts, ...chickenProducts, ...snackProducts];
const trackBHubLink: RelatedGuideLink = {
  title: "다른 비교 가이드 더 보기",
  href: "/guides/product-selection-comparison",
  description: "브랜드 비교와 제품 선택 가이드를 이어서 볼 수 있습니다.",
};

export function getDrinkProduct(slug: string): ProductDetailProps {
  const product = purchasableProducts.find((item) => item.slug === slug);
  if (!product) throw new Error(`Unknown purchasable product slug: ${slug}`);
  return product;
}

export function getMl(product: ProductDetailProps) {
  return Number.parseFloat(product.capacity?.replace(/[^0-9.]/g, "") ?? "0");
}

export function formatDensity(product: ProductDetailProps) {
  const ml = getMl(product);
  if (!ml) return "-";
  return `${(product.proteinPerServing / ml * 100).toFixed(1)}g`;
}

export function formatCalories100(product: ProductDetailProps) {
  const ml = getMl(product);
  if (!ml) return "-";
  return `${((product.calories ?? 0) / ml * 100).toFixed(1)}kcal`;
}

export function buildGuideMetadata(config: ComparePageConfig): Metadata {
  const canonical = `https://proteinlab.kr/guides/product-selection-comparison/${config.slug}`;
  const generatedThumbnail = getGuideThumbnailUrl(config.slug);
  const ogImage = config.ogImage ?? generatedThumbnail ?? "/og-image.jpg";
  return {
    title: config.seoTitle ?? config.title,
    description: config.description,
    keywords: config.keywords,
    alternates: { canonical },
    openGraph: {
      title: config.seoTitle ?? config.title,
      description: config.description,
      url: canonical,
      type: "article",
      locale: "ko_KR",
      siteName: "ProteinLab",
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${config.title} - ProteinLab` }],
      ...(config.updatedAt ? { modifiedTime: config.updatedAt } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: config.seoTitle ?? config.title,
      description: config.description,
      images: [ogImage],
    },
  };
}

function PurchaseLinks({ links, linkPosition = "mid_content", compactMobile = false }: { links: PurchaseGuideLink[]; linkPosition?: "hero" | "mid_content" | "bottom_cta"; compactMobile?: boolean }) {
  return (
    <div className={compactMobile ? "grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-3" : "-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0 md:pb-0"}>
      {links.map((item) => {
        const product = getDrinkProduct(item.slug);
        const href = getCoupangRedirectHref(product.coupangUrl, "guide", product.slug);
        return (
          <TrackedCoupangLink
            key={item.slug}
            href={href}
            productId={product.slug}
            productName={formatProductLabel(product.brand, product.name)}
            productBrand={product.brand}
            productCategory={product.productType ?? "drink"}
            linkPosition={linkPosition}
            contentId="compare_guide_buy"
            className={compactMobile ? "flex min-h-12 min-w-0 items-center justify-between gap-2 rounded-xl border border-[#d9e4f0] bg-[#f7f9fc] px-3 py-2.5 transition-colors hover:bg-[#eef3f9] md:p-4" : "min-w-[74vw] shrink-0 rounded-2xl border border-[#d9e4f0] bg-[#f7f9fc] px-4 py-4 transition-colors hover:bg-[#eef3f9] md:min-w-0"}
          >
            {compactMobile ? (
              <>
                <span className="min-w-0 flex-1 break-keep text-sm font-semibold leading-5 text-[var(--foreground)]">{item.label.replace(/( 박스)? 보기$/, "")}</span>
                <span className="shrink-0 text-xs font-bold text-[#24543d]">가격 보기 →</span>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold tracking-[0.08em] text-[#4a6178]">쿠팡에서 가격 확인</p>
                <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{item.label}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--foreground-muted)]">
                  {formatProductLabel(product.brand, product.name)}
                </p>
                <p className="mt-3 text-xs font-medium text-[#24543d]">옵션과 최신 가격 보기 →</p>
              </>
            )}
          </TrackedCoupangLink>
        );
      })}
    </div>
  );
}

// 추천 문단이 언급한 제품만 골라 그 자리에 구매 버튼을 둔다(구매 결정이 나는 곳에 버튼이 없어 5화면 아래 FAQ 뒤에서야 나왔다).
// 비교표 열 이름("뉴케어 41g")을 구매 링크 제품과 이어 상세 페이지로 보낸다(2026-10-30, 상세를 본 사람의 약 1/3이 쿠팡으로 감).
// 열 이름의 단어가 모두 한 제품의 라벨·브랜드·이름·용량에 들어 있을 때만 잇고, 둘 이상 맞거나 없으면 글자로 둔다.
function matchColumnSlugs(columns: string[], links: PurchaseGuideLink[]): (string | null)[] {
// 브랜드 이름만 있는 열("매일두유")이나 여러 브랜드 페이지의 맛 이름 열("복숭아")은 한 제품이 아니라서 잇지 않는다.
  const words = (text: string) => text.replace(/[()·,/]/g, " ").split(/\s+/).filter(Boolean);
  const productOf = (slug: string) => purchasableProducts.find((item) => item.slug === slug);
  const brands = new Set(links.map((link) => productOf(link.slug)?.brand).filter(Boolean));
  return columns.map((column) => {
    const need = words(column);
    if (need.length === 0 || brands.has(column.trim())) return null;
    const hits = links.filter((link) => {
      const product = productOf(link.slug);
      const hay = words(`${link.label} ${product?.brand ?? ""} ${product?.name ?? ""} ${product?.capacity ?? ""}`).join(" ");
      return need.every((word) => hay.includes(word));
    });
    if (new Set(hits.map((link) => link.slug)).size !== 1) return null;
    const brand = productOf(hits[0].slug)?.brand ?? "";
    if (brands.size > 1 && !column.includes(brand)) return null;
    return hits[0].slug;
  });
}

function ColumnHeading({ column, slug }: { column: string; slug: string | null }) {
  if (!slug) return <>{column}</>;
  return (
    <Link href={`/product/${slug}`} className="underline decoration-[#b8c7d9] underline-offset-4 hover:text-[var(--accent)]">
      {column}
    </Link>
  );
}

function findMentionedLinks(links: PurchaseGuideLink[], text: string) {
  return links.filter((item) => {
    const brandWord = item.label.split(" ")[0];
    return brandWord.length >= 2 && text.includes(brandWord);
  });
}

function InlinePurchaseLinks({ links }: { links: PurchaseGuideLink[] }) {
  if (links.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {links.map((item) => {
        const product = getDrinkProduct(item.slug);
        return (
          <TrackedCoupangLink
            key={item.slug}
            href={getCoupangRedirectHref(product.coupangUrl, "guide", product.slug)}
            productId={product.slug}
            productName={formatProductLabel(product.brand, product.name)}
            productBrand={product.brand}
            productCategory={product.productType ?? "drink"}
            linkPosition="mid_content"
            contentId="compare_guide_quick"
            className="inline-flex min-h-10 items-center gap-1 rounded-full bg-[#24543d] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1b4330]"
          >
            {item.label.replace(" 박스 보기", "")} 가격 보기 →
          </TrackedCoupangLink>
        );
      })}
    </div>
  );
}

function buildCompareJsonLd(config: ComparePageConfig): Record<string, unknown>[] {
  const canonical = `https://proteinlab.kr/guides/product-selection-comparison/${config.slug}`;
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: config.title,
      description: config.description,
      inLanguage: "ko-KR",
      mainEntityOfPage: canonical,
      author: { "@type": "Organization", name: "ProteinLab", url: "https://proteinlab.kr" },
      publisher: {
        "@type": "Organization",
        name: "ProteinLab",
        url: "https://proteinlab.kr",
        logo: { "@type": "ImageObject", url: "https://proteinlab.kr/proteinlab-logo.png", width: 715, height: 717 },
      },
      ...(config.updatedAt ? { dateModified: config.updatedAt } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr" },
        { "@type": "ListItem", position: 2, name: "가이드", item: "https://proteinlab.kr/guides" },
        { "@type": "ListItem", position: 3, name: "제품 선택·비교", item: "https://proteinlab.kr/guides/product-selection-comparison" },
        { "@type": "ListItem", position: 4, name: config.title, item: canonical },
      ],
    },
  ];
  if (config.faq && config.faq.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: config.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }
  return mergeJsonLd(schemas, config.jsonLd);
}

export function ComparisonGuidePage({ config }: { config: ComparePageConfig }) {
  const relatedGuides = [...config.relatedGuides, trackBHubLink].filter(
    (item, index, array) => array.findIndex((candidate) => candidate.href === item.href) === index,
  );
  const jsonLd = buildCompareJsonLd(config);
  // 열이 3개 이하이고 값이 짧으면 모바일에서도 옆 스크롤 없이 모든 제품이 한 화면에 보이게 한다.
  // (예전에는 min-w-[640px]로 고정돼 390px 화면에서 첫 제품 하나만 보이고 나머지는 스크롤해야 했다.)
  const columnCount = (config.comparisonColumns ?? []).length;
  const longestValue = Math.max(0, ...config.comparisonRows.flatMap((row) => row.values.map((value) => value.length)));
  const compactMobileTable = columnCount > 0 && columnCount <= 3 && longestValue <= 16;
  const mobileRankingList = buildGuideRankingList({ columns: config.comparisonColumns ?? [], rows: config.comparisonRows });
  const columnSlugs = matchColumnSlugs(config.comparisonColumns ?? [], config.purchaseLinks);
  const compactPriorityMobile = config.slug === "selex-vs-takefit-vs-himune";
  const heroProducts = resolveGuideHeroProducts(config.purchaseLinks);
  const earlyCards = config.firstProductCardsBeforeTable ? config.productCards?.[0] : undefined;
  // 첫 문장에 이미 수치가 있으면(예: '…단백질 20g…') 계산 답을 덧붙이지 않는다.
  const guideAnswer = introHasNumber(config.intro)
    ? ""
    : getGuideAnswer([...config.purchaseLinks.map((link) => link.slug), ...(config.productCards ?? []).flatMap((group) => group.items.map((item) => item.slug))]);

  return (
    <div className="min-h-screen bg-white">
      {jsonLd.map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />
      ))}
      <Header />
      <section className="w-full border-t border-b bg-[var(--hero-bg)]" style={{ borderColor: "var(--hero-border)" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides">가이드</Link>
            <span>/</span>
            <Link href="/guides/product-selection-comparison">제품 선택 · 비교</Link>
            <span>/</span>
            <span>{config.title}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-[#eaf0f6] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4a6178]">TRACK B</span>
            <span className="rounded-md bg-[#f7f9fc] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4a6178]">{config.badge}</span>
            <span className="text-[11px] font-medium text-[var(--foreground-muted)]">{config.readingTime}</span>
            {config.updatedAt ? <span className="text-[11px] font-medium text-[var(--foreground-muted)]">업데이트 {config.updatedAt}</span> : null}
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">{config.title}</h1>
          <GuideProductHeroCards products={heroProducts} />
          {guideAnswer ? <p className="mt-2 max-w-3xl break-keep text-sm font-semibold leading-6 text-[#2F3B33]">{guideAnswer}</p> : null}
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">{config.intro}</p>
        </div>
      </section>
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className={`rounded-[28px] border border-[#d9e4f0] bg-[#f7f9fc] shadow-[0_18px_50px_rgba(32,46,68,0.05)] ${compactPriorityMobile ? "px-4 py-4 md:px-5 md:py-5" : "px-5 py-5"}`}>
            <p className="text-xs font-semibold tracking-[0.08em] text-[#4a6178]">📌 핵심 요약</p>
            <ul className={`grid text-[var(--foreground-muted)] md:mt-4 md:gap-3 ${compactPriorityMobile ? "mt-2 gap-1.5 text-[13px] leading-5 md:text-sm md:leading-6" : "mt-3 gap-2 text-sm leading-6"}`}>
              {config.summary.map((item) => (
                <li key={item} className={`flex items-start gap-2.5 rounded-xl border border-[#d9e4f0] bg-white px-3 md:px-4 md:py-3 ${compactPriorityMobile ? "py-2" : "py-2.5"}`}>
                  <span className="mt-0.5 shrink-0 text-[#4a8c6e]">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
          {heroProducts.length === 0 && config.promoteAffiliateCtas && config.purchaseLinks.length > 0 ? (
            <section className="rounded-[28px] border border-[#d9e4f0] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--foreground)]">추천 제품 가격·옵션 빠르게 확인</h2>
                <AffiliateDisclosure className="mb-0" />
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">비교표의 대표 후보를 바로 확인할 수 있습니다.</p>
              <div className="mt-4"><PurchaseLinks links={config.purchaseLinks} linkPosition="hero" compactMobile={config.slug === "selex-vs-takefit-vs-himune"} /></div>
            </section>
          ) : null}
          {earlyCards ? <GuideProductPhotoCards group={earlyCards} contentId={`guide:${config.slug}`} /> : null}
          <section className="rounded-[28px] border border-[#d9e4f0] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
            <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between md:gap-4">
              <h2 className="break-keep text-xl font-bold text-[var(--foreground)]">{config.comparisonTitle}</h2>
              <span className="break-keep text-xs leading-5 text-[var(--foreground-muted)]">{config.methodologyNote ?? "ProteinLab DB 기준"}</span>
            </div>
            {/* Mobile: 행이 모두 제품이면 사진·수치 목록, 아니면 표 */}
            {mobileRankingList ?? (<div className={`mt-4 rounded-2xl border border-[#d9e4f0] bg-[#f7f9fc] md:hidden ${compactMobileTable ? "" : "overflow-x-auto"}`}>
              <table className={`border-collapse text-left text-xs ${compactMobileTable ? "w-full table-fixed" : "w-max min-w-full"}`}>
                <thead>
                  <tr className="border-b border-[#e8edf3] text-[var(--foreground)]">
                    <th className={`px-2 py-2 font-semibold ${compactMobileTable ? "w-[64px]" : "sticky left-0 z-10 w-[84px] min-w-[84px]! bg-[#eef3f9]"}`}>항목</th>
                    {(config.comparisonColumns ?? []).map((column, index) => (
                      <th key={column} className={`px-2 py-2 font-semibold ${compactMobileTable ? "break-keep leading-4" : "min-w-[92px] max-w-[132px] break-keep px-3 leading-4"}`}><ColumnHeading column={column} slug={columnSlugs[index]} /></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {config.comparisonRows.map((row) => (
                    <tr key={row.label} className="border-b border-[#eef2f6] last:border-b-0">
                      <td className={`px-2 py-2 font-medium text-[var(--foreground)] ${compactMobileTable ? "break-keep" : "sticky left-0 z-10 w-[84px] min-w-[84px]! break-keep bg-[#eef3f9]"}`}>{row.label}</td>
                      {row.values.map((value, index) => (
                        <td key={`${row.label}-${index}`} className={`px-2 py-2 leading-5 text-[var(--foreground-muted)] ${compactMobileTable ? "break-keep" : "min-w-[92px] max-w-[132px] break-keep px-3"}`}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>)}
            {/* Desktop: table */}
            <div className="mt-5 hidden overflow-x-auto md:block">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8edf3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">항목</th>
                    {(config.comparisonColumns ?? []).map((column, index) => (
                      <th key={column} className="px-3 py-3 font-semibold"><ColumnHeading column={column} slug={columnSlugs[index]} /></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {config.comparisonRows.map((row) => (
                    <tr key={row.label} className="border-b border-[#eef2f6] last:border-b-0">
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-[var(--foreground)]">{row.label}</td>
                      {row.values.map((value, index) => (
                        <td key={`${row.label}-${index}`} className="px-3 py-3 text-[var(--foreground-muted)]">{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {config.purchaseLinks.length > 0 ? (
              <div className="mt-4 border-t border-[#eef2f6] pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--foreground)]">표의 제품 쿠팡 가격 보기</p>
                  <span className="text-[11px] text-[var(--foreground-muted)]">쿠팡 파트너스 링크</span>
                </div>
                <PurchaseLinks links={config.purchaseLinks} linkPosition="mid_content" compactMobile />
              </div>
            ) : null}
            <GuideBrowseMore slugs={config.purchaseLinks.map((link) => link.slug)} contentId={`guide:${config.slug}`} />
          </section>
          {config.productCards?.filter((group) => group !== earlyCards).map((group) => (
            <GuideProductPhotoCards key={group.title} group={group} contentId={`guide:${config.slug}`} />
          ))}
          {config.sections.map((section) => (
            <section key={section.title} className="rounded-[28px] border border-[#d9e4f0] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
              <h2 className="text-xl font-bold text-[var(--foreground)]">{section.title}</h2>
              {/* 모바일에서 가로 스와이프 카드로 두면 첫 카드만 보이고 나머지 결론이 숨는다. 세로로 쌓아 모두 보이게 한다. */}
              <div className="mt-4 grid gap-3 md:mt-5 md:grid-cols-3">
                {section.items.map((item, iIdx) => (
                  <article key={item.title} className="rounded-2xl border border-[#d9e4f0] bg-[#f7f9fc] p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ddeaf3] text-[10px] font-bold text-[#4a6178]">
                        {iIdx + 1}
                      </span>
                      <h3 className="text-sm font-semibold leading-5 text-[#4a6178]">{item.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                    {item.slugs ? (
                      <GuidePickLinks slugs={item.slugs} />
                    ) : section.title.includes("추천") ? (
                      <InlinePurchaseLinks links={findMentionedLinks(config.purchaseLinks, `${item.title} ${item.body}`)} />
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ))}
          {config.faq?.length ? (
            <section className="rounded-[28px] border border-[#e5deca] bg-[#fdfaf5] px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
              <h2 className="text-xl font-bold text-[var(--foreground)]">💬 자주 묻는 질문</h2>
              <div className="mt-5 space-y-3">
                {config.faq.map((item) => (
                  <article key={item.question} className="rounded-2xl border border-[#e8e3da] bg-white p-4">
                    <h3 className="text-sm font-semibold text-[#6b5a3e]">Q. {item.question}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.answer}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
          <section className="rounded-[28px] border border-[#d9e4f0] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">📖 관련 가이드</h2>
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-5 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4">
              {relatedGuides.map((item) => (
                <Link key={item.href} href={item.href} className="min-w-[76vw] shrink-0 rounded-2xl border border-[#d9e4f0] bg-[#f7f9fc] p-4 transition-colors hover:bg-[#eef3f9] md:min-w-0">
                  <p className="text-sm font-semibold text-[#4a6178]">→ {item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.description}</p>
                </Link>
              ))}
            </div>
          </section>
          <section className="rounded-[28px] border border-[#d9e4f0] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(32,46,68,0.05)]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-[var(--foreground)]">🛒 쿠팡에서 가격 보기</h2>
              <AffiliateDisclosure />
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              후보가 좁혀졌다면 옵션과 최신 가격을 결제 전 한 번 더 확인해보세요.
            </p>
            <div className="mt-3">
              <PurchaseLinks links={config.purchaseLinks} linkPosition="bottom_cta" compactMobile={config.slug === "selex-vs-takefit-vs-himune"} />
            </div>
          </section>
        </div>
        <div className="mt-6">
          <CommercialAdSection pageType="guide" />
        </div>
      </main>
      {config.dataSection
        ? (Array.isArray(config.dataSection) ? config.dataSection : [config.dataSection]).map((spec) => (
            <CategoryDataSection
              key={`${spec.category}-${spec.brand ?? spec.mode ?? "protein"}`}
              category={spec.category}
              mode={spec.mode ?? "protein"}
              brand={spec.brand}
              limit={spec.limit ?? (spec.brand ? 20 : 8)}
              showCapacity={spec.showCapacity}
            />
          ))
        : null}
      <Footer />
    </div>
  );
}
