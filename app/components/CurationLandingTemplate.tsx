import Link from "next/link";
import AffiliateDisclosure from "./AffiliateDisclosure";
import ProductCard from "./ProductCard";
import TrackedLink from "./TrackedLink";
import type { ProductDetailProps } from "../data/products";
import type { CurationDefinition } from "../lib/curationSystem";

interface CurationLandingTemplateProps {
  curation: CurationDefinition;
  drinkProducts: ProductDetailProps[];
  recommendedDrinks: ProductDetailProps[];
  barProducts: ProductDetailProps[];
  recommendedBars: ProductDetailProps[];
  yogurtProducts: ProductDetailProps[];
  recommendedYogurts: ProductDetailProps[];
  shakeProducts: ProductDetailProps[];
  recommendedShakes: ProductDetailProps[];
  soymilkProducts: ProductDetailProps[];
  recommendedSoymilks: ProductDetailProps[];
  powderProducts?: ProductDetailProps[];
  recommendedPowders?: ProductDetailProps[];
  chickenProducts?: ProductDetailProps[];
  recommendedChickens?: ProductDetailProps[];
  snackProducts?: ProductDetailProps[];
  recommendedSnacks?: ProductDetailProps[];
  focusCategory?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
}

function ProductSection({
  title,
  note,
  products,
  totalCount,
  allProductsHref,
  hideWhenEmpty = false,
}: {
  title: string;
  note?: string;
  products: ProductDetailProps[];
  totalCount?: number;
  allProductsHref?: string;
  hideWhenEmpty?: boolean;
}) {
  if (hideWhenEmpty && products.length === 0) return null;
  return (
    <section className="mt-6 md:mt-8">
      <div className="mb-3 space-y-1 md:mb-4">
        <h2 className="text-base font-bold text-[var(--foreground)] md:text-lg">{title}</h2>
        {note ? <p className="text-[13px] leading-6 text-[var(--foreground-muted)] md:text-sm">{note}</p> : null}
      </div>

      {products.length > 0 ? (
        <div className="product-grid" aria-label={title}>
          {products.map((product) => (
            <ProductCard
              key={product.slug ?? `${product.brand}-${product.name}`}
              {...product}
              purchaseLinkCategory="ranking"
            />
          ))}
        </div>
      ) : (
        <div
          className="rounded-xl border border-[var(--border)] bg-[var(--background-card)] px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)]"
          style={{ borderRadius: "12px" }}
        >
          현재 조건에 맞는 제품이 충분하지 않아 이 구간은 비워 두었습니다.
        </div>
      )}
      {allProductsHref && totalCount && totalCount > products.length ? (
        <Link href={allProductsHref} className="mt-4 inline-flex rounded-lg border border-[#DCE6DE] bg-white px-4 py-2 text-sm font-semibold text-[#16412D] hover:bg-[#F5F8F5]">
          전체 {totalCount}개 제품 보기 →
        </Link>
      ) : null}
    </section>
  );
}

/** 비교 목록에서 위 '추천' 섹션에 이미 나온 제품을 빼고(필요하면 개수를 제한해) 돌려준다. */
function restOf(list: ProductDetailProps[], recommended: ProductDetailProps[], limit?: number) {
  const shown = new Set(recommended.map((product) => product.slug));
  const rest = list.filter((product) => !shown.has(product.slug));
  return limit ? rest.slice(0, limit) : rest;
}

export default function CurationLandingTemplate({
  curation,
  drinkProducts,
  recommendedDrinks,
  barProducts,
  recommendedBars,
  yogurtProducts,
  recommendedYogurts,
  shakeProducts,
  recommendedShakes,
  soymilkProducts,
  recommendedSoymilks,
  powderProducts = [],
  recommendedPowders = [],
  chickenProducts = [],
  recommendedChickens = [],
  snackProducts = [],
  recommendedSnacks = [],
  focusCategory,
}: CurationLandingTemplateProps) {
  const drinkCopy = curation.categories.drink?.landingCopy;
  const barCopy = curation.categories.bar?.landingCopy;
  const yogurtCopy = curation.categories.yogurt?.landingCopy;
  const shakeCopy = curation.categories.shake?.landingCopy;
  const soymilkCopy = curation.categories.soymilk?.landingCopy;
  const hasDrinkCategory = Boolean(curation.categories.drink);
  const hasBarCategory = Boolean(curation.categories.bar);
  const hasYogurtCategory = Boolean(curation.categories.yogurt);
  const hasShakeCategory = Boolean(curation.categories.shake);
  const hasSoymilkCategory = Boolean(curation.categories.soymilk);
  const powderCopy = curation.categories.powder?.landingCopy;
  const hasPowderCategory = Boolean(curation.categories.powder);
  const chickenCopy = curation.categories.chicken?.landingCopy;
  const snackCopy = curation.categories.snack?.landingCopy;
  const isPopularLanding = curation.slug === "popular";
  // ?category= 로 들어온 경우 그 카테고리만 보여준다(큐레이션이 지원하지 않는 카테고리면 무시하고 전체를 보여준다).
  const focus = focusCategory && curation.categories[focusCategory] ? focusCategory : undefined;
  const relatedLinksTitle = curation.relatedLinksTitle ?? "관련 가이드";

  return (
    <>
      <section
        className="relative w-full border-b border-t"
        style={{
          background: "var(--hero-bg)",
          borderColor: "var(--hero-border)",
          paddingTop: "12px",
          paddingBottom: "14px",
        }}
      >
        <div className="mx-auto max-w-[1200px] px-4 md:px-6">
          <nav className="mb-2 text-[12px] text-[var(--foreground-muted)] md:mb-2.5 md:text-sm">
            <Link href="/" className="hover:text-[var(--accent)]">
              단백질 제품
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[var(--foreground)]">{curation.label} 큐레이션</span>
          </nav>

          <div className="flex items-center gap-2.5 md:items-start md:gap-3">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm md:mt-0.5 md:h-11 md:w-11 md:text-lg"
              style={{ background: "var(--curation-chip-bg)" }}
              aria-hidden
            >
              {curation.icon}
            </span>
            <div>
              <h1 className="text-lg font-bold leading-tight text-[var(--foreground)] md:text-3xl">
                {curation.heroTitle ?? `${curation.label} 큐레이션`}
              </h1>

              {curation.introText ? (
                <p className="mt-1.5 max-w-3xl text-[13px] font-medium leading-6 text-[var(--foreground-muted)] md:mt-2 md:text-sm">
                  {curation.introText}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 pb-2 pt-4 md:px-6">
        {/* 광고 고지는 첫 구매 링크보다 위에 둔다(2027-01-01). */}
        <AffiliateDisclosure className="mb-0 md:mb-0" />
        {isPopularLanding && curation.relatedGuideLinks?.length ? (
          <section className="mt-6 md:mt-8">
            <div className="mb-3 space-y-1 md:mb-4">
              <h2 className="text-base font-bold text-[var(--foreground)] md:text-lg">{relatedLinksTitle}</h2>
              <p className="text-[13px] leading-6 text-[var(--foreground-muted)] md:text-sm">
                이 조건과 함께 많이 보는 비교 페이지와 가이드를 묶어 두었습니다.
              </p>
            </div>
            <div className="grid gap-2.5 md:grid-cols-3 md:gap-3">
              {curation.relatedGuideLinks.map((guide) => (
                <TrackedLink
                  key={guide.href}
                  href={guide.href}
                  trackingLabel={guide.title}
                  trackingSection="curation_related_links"
                  trackingPageType="curation"
                  className="rounded-xl border border-[var(--border)] bg-[var(--background-card)] px-4 py-3.5 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-light)] md:py-4"
                  style={{ borderRadius: "12px" }}
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{guide.title}</p>
                  <p className="mt-2 text-xs leading-5 text-[var(--foreground-muted)] md:text-sm">
                    {guide.description}
                  </p>
                </TrackedLink>
              ))}
            </div>
          </section>
        ) : null}

        {hasDrinkCategory && (!focus || focus === "drink") ? (
          <>
            <ProductSection
              title={drinkCopy?.recommendationTitle ?? "추천 단백질 음료"}
              note={drinkCopy?.recommendationNote}
              products={recommendedDrinks}
            />
            <ProductSection
              title={drinkCopy?.comparisonTitle ?? "단백질 음료 비교"}
              products={restOf(drinkProducts, recommendedDrinks, isPopularLanding ? 12 : undefined)}
              hideWhenEmpty
              note={recommendedDrinks.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={drinkProducts.length}
              allProductsHref={isPopularLanding ? "/drinks?curation=popular" : undefined}
            />
          </>
        ) : null}

        {hasBarCategory && (!focus || focus === "bar") ? (
          <>
            <ProductSection
              title={barCopy?.recommendationTitle ?? "추천 단백질 바"}
              note={barCopy?.recommendationNote}
              products={recommendedBars}
            />
            <ProductSection
              title={barCopy?.comparisonTitle ?? "단백질 바 비교"}
              products={restOf(barProducts, recommendedBars, isPopularLanding ? 12 : undefined)}
              hideWhenEmpty
              note={recommendedBars.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={barProducts.length}
              allProductsHref={isPopularLanding ? "/bars?curation=popular" : undefined}
            />
          </>
        ) : null}

        {hasYogurtCategory && (!focus || focus === "yogurt") ? (
          <>
            <ProductSection
              title={yogurtCopy?.recommendationTitle ?? "추천 단백질 요거트"}
              note={yogurtCopy?.recommendationNote}
              products={recommendedYogurts}
            />
            <ProductSection
              title={yogurtCopy?.comparisonTitle ?? "단백질 요거트 비교"}
              products={restOf(yogurtProducts, recommendedYogurts, isPopularLanding ? 12 : undefined)}
              hideWhenEmpty
              note={recommendedYogurts.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={yogurtProducts.length}
              allProductsHref={isPopularLanding ? "/yogurt?curation=popular" : undefined}
            />
          </>
        ) : null}

        {hasShakeCategory && (!focus || focus === "shake") ? (
          <>
            <ProductSection
              title={shakeCopy?.recommendationTitle ?? "추천 단백질 쉐이크"}
              note={shakeCopy?.recommendationNote}
              products={recommendedShakes}
            />
            <ProductSection
              title={shakeCopy?.comparisonTitle ?? "단백질 쉐이크 비교"}
              products={restOf(shakeProducts, recommendedShakes, isPopularLanding ? 12 : undefined)}
              hideWhenEmpty
              note={recommendedShakes.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={shakeProducts.length}
              allProductsHref={isPopularLanding ? "/shake?curation=popular" : undefined}
            />
          </>
        ) : null}

        {hasSoymilkCategory && (!focus || focus === "soymilk") ? (
          <>
            <ProductSection
              title={soymilkCopy?.recommendationTitle ?? "추천 두유"}
              note={soymilkCopy?.recommendationNote}
              products={recommendedSoymilks}
            />
            <ProductSection
              title={soymilkCopy?.comparisonTitle ?? "두유 비교"}
              products={restOf(soymilkProducts, recommendedSoymilks, isPopularLanding ? 12 : undefined)}
              hideWhenEmpty
              note={recommendedSoymilks.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={soymilkProducts.length}
              allProductsHref={isPopularLanding ? "/soymilk?curation=popular" : undefined}
            />
          </>
        ) : null}

        {hasPowderCategory && (!focus || focus === "powder") ? (
          <>
            <ProductSection
              title={powderCopy?.recommendationTitle ?? "추천 단백질 파우더"}
              note={powderCopy?.recommendationNote}
              products={recommendedPowders}
            />
            <ProductSection
              title={powderCopy?.comparisonTitle ?? "단백질 파우더 비교"}
              products={restOf(powderProducts, recommendedPowders)}
              hideWhenEmpty
              note={recommendedPowders.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={powderProducts.length}
            />
          </>
        ) : null}

        {curation.categories.chicken && (!focus || focus === "chicken") ? (
          <>
            <ProductSection title={chickenCopy?.recommendationTitle ?? "추천 닭가슴살"} note={chickenCopy?.recommendationNote} products={recommendedChickens} />
            <ProductSection
              title={chickenCopy?.comparisonTitle ?? "닭가슴살 비교"}
              products={restOf(chickenProducts, recommendedChickens)}
              hideWhenEmpty
              note={recommendedChickens.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={chickenProducts.length}
            />
          </>
        ) : null}

        {curation.categories.snack && (!focus || focus === "snack") ? (
          <>
            <ProductSection title={snackCopy?.recommendationTitle ?? "추천 단백질 과자"} note={snackCopy?.recommendationNote} products={recommendedSnacks} />
            <ProductSection
              title={snackCopy?.comparisonTitle ?? "단백질 과자 비교"}
              products={restOf(snackProducts, recommendedSnacks)}
              hideWhenEmpty
              note={recommendedSnacks.length > 0 ? "위 추천 제품을 제외한 나머지입니다." : undefined}
              totalCount={snackProducts.length}
            />
          </>
        ) : null}

        {!isPopularLanding && curation.relatedGuideLinks?.length ? (
          <section
            className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--background-card)] px-4 py-4 md:mt-10"
            style={{ borderRadius: "12px" }}
          >
            <h2 className="text-sm font-semibold text-[var(--foreground)]">{relatedLinksTitle}</h2>
            <div className="mt-3 grid gap-2.5 md:grid-cols-2 md:gap-3">
              {curation.relatedGuideLinks.map((guide) => (
                <TrackedLink
                  key={guide.href}
                  href={guide.href}
                  trackingLabel={guide.title}
                  trackingSection="curation_related_links"
                  trackingPageType="curation"
                  className="rounded-xl border border-[var(--border)] bg-[var(--filter-box-bg)] px-4 py-3 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-light)]"
                  style={{ borderRadius: "12px" }}
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{guide.title}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--foreground-muted)] md:text-sm">
                    {guide.description}
                  </p>
                </TrackedLink>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
