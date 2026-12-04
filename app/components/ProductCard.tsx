"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import { productClick, purchaseClick } from "@/lib/analytics";
import tvAdProductsRaw from "../data/tvAdProducts.json";
import type { ProductCardProps } from "../data/productTypes";

const TV_AD_SLUGS = new Set((tvAdProductsRaw as Array<{ slug: string }>).map((item) => item.slug));
import { getProductImageUrl } from "../lib/productImage";
import {
  getCoupangRedirectHref,
  getKnownSourceCoupangUrlBySlug,
  getNaverSearchUrl,
  getOfficialMallUrl,
  normalizeCoupangUrl,
} from "../lib/purchaseLinks";
import CardShareButton from "./CardShareButton";
import CompareButton from "./CompareButton";
import MetricBadgeGroup from "./MetricBadgeGroup";
import ProductBadge from "./ProductBadge";
import {
  formatProductBadgeLabel,
  getMetricBadgeAriaLabel,
  getMetricBadgeTooltip,
  getProductBadgeTone,
} from "./productBadgeUtils";
import PurchaseLinkRow from "./PurchaseLinkRow";

interface Review {
  id: string;
  rating: "up" | "mid" | "down";
  tags: string[];
  comment: string;
  createdAt: string;
}

interface ReviewSummary {
  recommendCount: number;
  reviewCount: number;
}

const reviewSummaryCache = new Map<string, ReviewSummary>();
const pendingReviewSummaryRequests = new Map<string, Promise<ReviewSummary>>();

async function fetchReviewSummary(slug: string): Promise<ReviewSummary> {
  const cached = reviewSummaryCache.get(slug);
  if (cached) return cached;

  const pending = pendingReviewSummaryRequests.get(slug);
  if (pending) return pending;

  const request = fetch(`/api/reviews/${slug}`)
    .then((response) => response.json())
    .then((data: { reviews?: Review[] }) => {
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      const summary = {
        recommendCount: reviews.filter((review) => review.rating === "up").length,
        reviewCount: reviews.length,
      };
      reviewSummaryCache.set(slug, summary);
      return summary;
    })
    .catch(() => {
      const emptySummary = { recommendCount: 0, reviewCount: 0 };
      reviewSummaryCache.set(slug, emptySummary);
      return emptySummary;
    })
    .finally(() => {
      pendingReviewSummaryRequests.delete(slug);
    });

  pendingReviewSummaryRequests.set(slug, request);
  return request;
}

function renderMetricValue(value: string, isDensity: boolean) {
  if (!isDensity) return value;

  const [metricValue, metricUnit] = value.split("/");
  if (!metricUnit) return value;

  return (
    <span className="flex min-w-0 flex-col">
      <span>{metricValue}</span>
      <span className="text-[10px] font-semibold leading-tight text-[#6b6b6b] md:text-[11px]">
        /{metricUnit}
      </span>
    </span>
  );
}

function ActionTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="group/action relative">
      {children}
      <span className="pointer-events-none absolute -bottom-8 right-0 whitespace-nowrap rounded-full border border-[#e5e7eb] bg-white px-2 py-1 text-[10px] font-semibold text-[#4b5563] opacity-0 shadow-[0_1px_4px_rgba(15,23,42,0.08)] transition-opacity duration-150 group-hover/action:opacity-100">
        {label}
      </span>
    </div>
  );
}

function getTasteAwardStars(rating?: string) {
  const count = Number(rating?.match(/\d+/)?.[0] ?? 0);
  if (!count) return null;
  return "★".repeat(Math.min(count, 3));
}

export default function ProductCard({
  brand,
  name,
  capacity,
  variant = "일반",
  tags,
  proteinPerServing,
  calories,
  sugar,
  sugarLabel,
  density,
  productUrl: _productUrl = "#",
  coupangUrl,
  naverUrl,
  officialUrl,
  gradeTags = [],
  slug,
  priority = false,
  productType,
  yogurtType,
  servingSizeG,
  powderType,
  proteinPer100g,
  sodium,
  chickenType,
  storage,
  setOnly,
  snackType,
  nutritionBasis,
  purchaseLinkCategory,
  maxVisibleBadges,
  fixedTitleLines,
  hideSupplementalBadges,
  cardVariant,
  analyticsSource,
  analyticsPosition,
  awards,
}: ProductCardProps) {
  const router = useRouter();
  const cardRef = useRef<HTMLElement>(null);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(() =>
    slug ? reviewSummaryCache.get(slug) ?? null : null,
  );
  void _productUrl;

  const detailHref = slug ? `/product/${slug}` : "#";
  const usesUnifiedSurface = ["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"].includes(productType ?? "");
  const imageUrl = slug ? getProductImageUrl(slug) : null;
  const resolvedPurchaseLinkCategory = purchaseLinkCategory ?? productType ?? null;
  const rawCoupangUrl = normalizeCoupangUrl(coupangUrl) ?? getKnownSourceCoupangUrlBySlug(slug);
  const coupangHref = getCoupangRedirectHref(rawCoupangUrl, resolvedPurchaseLinkCategory, slug);
  const naverHref = naverUrl && naverUrl !== "#" && naverUrl !== "" ? naverUrl : getNaverSearchUrl(brand, name);
  const officialMallHref = officialUrl && officialUrl !== "#" && officialUrl !== "" ? officialUrl : getOfficialMallUrl(brand);
  const productId = slug ?? `${brand}-${name}`;
  const affiliateLinkPosition = analyticsSource?.startsWith("home_")
    ? "home_featured"
    : cardVariant === "ranking"
      ? "ranking"
      : cardVariant === "recommend"
        ? "recommend_result"
        : cardVariant === "related"
          ? "related_product"
          : "product_card";
  const hasCapacityInName = Boolean(capacity && name.includes(capacity));
  const packageTag = tags.find((tag) => ["팩", "PET", "CAN"].includes(tag));
  const capacitySuffix = packageTag ? `, ${packageTag}` : "";
  const capacityIndex = hasCapacityInName && capacity ? name.lastIndexOf(capacity) : -1;
  const titlePrefix = capacityIndex > 0 ? name.slice(0, capacityIndex).trim() : name;
  const titleCapacityLabel = capacity ? `${capacity}${capacitySuffix}` : "";
  const canOpenDetail = Boolean(detailHref && detailHref !== "#");
  // 요거트는 다이어트·퍼포먼스만 보인다. 통 제품(1컵 비교 밖)은 그 둘이 없어 배지가 비므로 100g당 밀도만 보인다(2026-11-07).
  const yogurtGradeTags =
    productType === "yogurt"
      ? gradeTags.filter((tag) => tag.includes("가성비") || tag.includes("다이어트") || tag.includes("퍼포먼스"))
      : [];
  const visibleGradeTags =
    productType === "yogurt"
      ? yogurtGradeTags.length > 0
        ? yogurtGradeTags
        : gradeTags.filter((tag) => tag.includes("밀도"))
      : gradeTags;
  const limitedGradeTags =
    typeof maxVisibleBadges === "number"
      ? visibleGradeTags.slice(0, maxVisibleBadges)
      : usesUnifiedSurface
        ? visibleGradeTags.slice(0, 3)
        : visibleGradeTags;
  const canShowSupplementalBadge = limitedGradeTags.length < 3;
  const hasVisibleVariant = Boolean(variant && variant !== "일반" && productType !== "yogurt" && productType !== "powder");
  const feedbackMeta = reviewSummary && reviewSummary.reviewCount > 0 ? reviewSummary : null;
  const cardSurfaceBg = "color-mix(in srgb, var(--hero-bg) 64%, white)";
  const tasteAward = awards?.[0];
  const isTvAdProduct = Boolean(slug && TV_AD_SLUGS.has(slug));
  const tasteAwardStars = getTasteAwardStars(tasteAward?.rating);
  const isCompactSquareImage = productType === "yogurt" || productType === "shake";
  const proteinPercentage = servingSizeG && servingSizeG > 0
    ? Math.round((proteinPerServing / servingSizeG) * 100)
    : null;
  const powderTypeLabel = powderType
    ? ({ whey: "웨이", isolate: "아이솔레이트(WPI)", plant: "식물성", blend: "혼합", senior: "시니어", gainer: "게이너", meal: "식사대용" } as const)[powderType]
    : null;
  const chickenTypeLabel = chickenType ? ({ whole: "통살", steak: "스테이크", sausage: "소시지", cube: "큐브", ball: "볼", crispy: "크리스피", smoked: "훈제", steamed: "스팀", slice: "슬라이스" } as const)[chickenType] : null;
  const storageLabel = storage ? ({ frozen: "냉동", chilled: "냉장", ambient: "실온" } as const)[storage] : null;
  const sodiumPerProtein = sodium != null && proteinPerServing > 0 ? Math.round(sodium / proteinPerServing) : null;
  const snackTypeLabel = snackType ? ({ chip: "칩·크래커", puff: "퍼프·볼", cookie: "쿠키·웨하스", cereal: "시리얼·그래놀라" } as const)[snackType] : null;

  useEffect(() => {
    if (!slug) return;

    let cancelled = false;
    let requested = false;
    const loadSummary = () => {
      if (requested) return;
      requested = true;
      void fetchReviewSummary(slug).then((summary) => {
        if (!cancelled) setReviewSummary(summary);
      });
    };

    const element = cardRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      loadSummary();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loadSummary();
        observer.disconnect();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [slug]);

  const shouldIgnoreCardClick = (target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("a, button, input, select, textarea, label"));
  };

  const openDetail = () => {
    if (!canOpenDetail) return;
    productClick({
      productId,
      productName: name,
      brand,
      category: productType,
      destinationUrl: detailHref,
      source: analyticsSource ?? cardVariant ?? "card",
      ctaText: "제품 상세 보기",
    });
    router.push(detailHref);
  };

  const handleCardClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (shouldIgnoreCardClick(event.target)) return;
    openDetail();
  };

  const handleCardKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (shouldIgnoreCardClick(event.target)) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetail();
    }
  };

  return (
    <article
      ref={cardRef}
      className={`product-card group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 ease-out hover:border-[#ddd] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 active:shadow-sm ${
        usesUnifiedSurface
          ? "px-2.5 pt-2.5 pb-0.5 md:px-[14px] md:pt-[14px] md:pb-[6px]"
          : "p-2.5 md:p-[14px]"
      } ${
        usesUnifiedSurface ? "self-start" : "h-full"
      } ${
        canOpenDetail ? "cursor-pointer" : ""
      }`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      role={canOpenDetail ? "link" : undefined}
      tabIndex={canOpenDetail ? 0 : undefined}
      aria-label={canOpenDetail ? `${brand} ${name} 제품 상세 보기` : undefined}
      style={{
        borderRadius: "16px",
        borderColor: usesUnifiedSurface ? "#e5ddd1" : "#e8e6e3",
        background: usesUnifiedSurface ? cardSurfaceBg : "#FFFDF8",
        boxShadow: usesUnifiedSurface ? "0 2px 10px rgba(60,45,30,0.08)" : undefined,
      }}
    >
      <div
        className={
          usesUnifiedSurface
            ? "-mx-2.5 -mt-2.5 relative overflow-hidden bg-white md:-mx-[14px] md:-mt-[14px]"
            : "relative"
        }
      >
        <div
          className={`product-card__media flex w-full flex-shrink-0 items-center justify-center overflow-hidden bg-white ${
            usesUnifiedSurface
              ? productType === "yogurt"
                ? "h-[136px] px-3 pb-4 pt-5 md:h-[170px] md:px-4 md:pb-6 md:pt-8"
                : productType === "shake"
                  ? "h-[136px] px-4 py-3 md:h-[170px] md:px-6 md:py-5"
                : "h-[136px] px-3 pb-1 pt-2 md:h-[170px] md:px-4 md:pb-2 md:pt-3"
              : "rounded-xl border border-[#eee] p-1 group-hover:border-[#e2e2e2] md:h-[200px] md:p-[10px]"
          }`}
          style={{ borderRadius: usesUnifiedSurface ? "0" : "12px" }}
        >
          {imageUrl ? (
            <div
              className={`product-card__image relative h-full w-full ${
                isCompactSquareImage ? "product-card__image--square " : ""
              }${
                usesUnifiedSurface
                  ? productType === "yogurt"
                    ? "max-w-[96px] md:max-w-[132px]"
                    : productType === "shake"
                      ? "max-w-[112px] md:max-w-[148px]"
                    : "max-w-[148px] md:max-w-[202px]"
                  : "max-w-[180px] md:max-w-[200px]"
              }`}
              style={{ minHeight: usesUnifiedSurface ? (isCompactSquareImage ? "96px" : "118px") : "140px" }}
            >
              <Image
                src={imageUrl}
                alt={`${brand} ${name}`}
                fill
                className="object-contain"
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 30vw, 200px"
                unoptimized
                priority={priority}
                loading={priority ? "eager" : "lazy"}
              />
            </div>
          ) : (
            <div className="product-card__image h-[118px] w-full max-w-[148px] md:h-[160px] md:max-w-[200px]" />
          )}
        </div>

        {isTvAdProduct || tasteAward ? (
          <div className="pointer-events-none absolute right-2 top-2 z-10 hidden flex-col items-end gap-1 md:flex">
            {isTvAdProduct ? (
              <div
                className="rounded-full px-1.5 py-0.5 text-[8px] font-bold shadow-sm md:px-2 md:text-[10px]"
                style={{ background: "#FDECEC", color: "#B3261E", border: "1px solid rgba(179,38,30,0.18)" }}
                aria-label="TV 광고 중"
              >
                📺 TV 광고
              </div>
            ) : null}
            {tasteAward ? (
              <div
                className="rounded-xl px-2 py-1 text-center shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #8a5a2b 0%, #b77933 100%)",
                  border: "1px solid rgba(255,255,255,.72)",
                  color: "#fff8ec",
                }}
                aria-label={`${tasteAward.organization} ${tasteAward.name} ${tasteAward.rating ?? ""}`}
              >
                <p className="text-[8.5px] font-black leading-none">국제미각상</p>
                {tasteAwardStars ? (
                  <p className="mt-0.5 text-[10px] font-black leading-none tracking-[0.5px]" style={{ color: "#ffe9a8" }}>
                    {tasteAwardStars}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {feedbackMeta ? (
          <>
            <div className="pointer-events-none absolute bottom-1 left-1 z-10 flex flex-col gap-0.5 md:hidden">
              {feedbackMeta.recommendCount > 0 ? (
                <span className="inline-flex min-h-[16px] items-center self-start rounded-full border border-[#d9e7df] bg-white/88 px-1 py-[1px] text-[7px] font-semibold leading-none text-[#2F5D46] shadow-[0_1px_2px_rgba(15,23,42,0.08)]">
                  <span aria-hidden="true" className="mr-0.5">
                    👍
                  </span>
                  {feedbackMeta.recommendCount}
                </span>
              ) : null}
              <span className="inline-flex min-h-[16px] items-center self-start rounded-full border border-[#e5e7eb] bg-white/88 px-1 py-[1px] text-[7px] font-semibold leading-none text-[#4b5563] shadow-[0_1px_2px_rgba(15,23,42,0.08)]">
                리뷰 {feedbackMeta.reviewCount}
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-2 right-2 z-10 hidden md:block">
              <div className="flex min-h-[24px] items-center rounded-full border border-[#e5e7eb] bg-white/92 px-2 py-1 text-[11px] leading-none text-[#6b7280] shadow-[0_1px_4px_rgba(15,23,42,0.08)] backdrop-blur-[2px]">
                {feedbackMeta.recommendCount > 0 ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[#2F5D46]">
                      <span aria-hidden="true">👍</span>
                      <span className="font-semibold">{feedbackMeta.recommendCount}</span>
                    </span>
                    <span className="mx-1.5 text-[#c4c4c4]">·</span>
                  </>
                ) : null}
                <span className="whitespace-nowrap">
                  <span className="font-semibold text-[#4b5563]">{feedbackMeta.reviewCount}</span> 리뷰
                </span>
              </div>
            </div>
          </>
        ) : null}
      </div>

      <div
        className={`flex min-h-0 flex-1 flex-col ${usesUnifiedSurface ? "-mx-2.5 mt-0 px-2.5 pb-0.5 md:-mx-[14px] md:px-[14px] md:pb-0.5" : ""}`}
        style={usesUnifiedSurface ? { background: cardSurfaceBg } : undefined}
      >
        <p
          className={`product-card__brand text-xs tracking-wide ${
            usesUnifiedSurface ? "mt-1 md:mt-1.5" : "mt-2 md:mt-3"
          }`}
          style={{ color: "#7a7a7a" }}
        >
          {brand}
        </p>

        <h3
          className={`product-card__title mt-1 font-semibold leading-snug ${
            fixedTitleLines === 2 || usesUnifiedSurface ? "product-card__title--fixed" : ""
          }`}
          style={{ fontWeight: 600, color: "#1a1a1a" }}
        >
          {canOpenDetail ? (
            <Link
              href={detailHref}
              tabIndex={-1}
              className="no-underline"
              style={{ color: "inherit", textDecoration: "none" }}
            >
              <span className="block text-[12px] md:text-[16px]">{titlePrefix}</span>
              {titleCapacityLabel ? (
                <span
                  className="mt-0.5 block text-[10px] font-normal md:mt-0 md:inline md:text-[13px]"
                  style={{ color: "#6b6b6b" }}
                >
                  <span className="hidden md:inline"> </span>
                  {titleCapacityLabel}
                </span>
              ) : null}
            </Link>
          ) : (
            <>
              <span className="block text-[12px] md:text-[16px]">{titlePrefix}</span>
              {titleCapacityLabel ? (
                <span
                  className="mt-0.5 block text-[10px] font-normal md:mt-0 md:inline md:text-[13px]"
                  style={{ color: "#6b6b6b" }}
                >
                  <span className="hidden md:inline"> </span>
                  {titleCapacityLabel}
                </span>
              ) : null}
            </>
          )}
        </h3>

        <MetricBadgeGroup className="product-card__badges mt-0.5">
          {limitedGradeTags.map((tag) => {
            const displayTag = formatProductBadgeLabel(tag);
            const tone = getProductBadgeTone(displayTag);
            const tooltip = getMetricBadgeTooltip(tag);

            return (
              <ProductBadge
                key={tag}
                label={displayTag}
                tone={tone}
                className="product-card__badge focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-1"
                tooltip={tooltip ?? undefined}
                tooltipAriaLabel={getMetricBadgeAriaLabel(tag)}
              />
            );
          })}
          {productType === "soymilk" ? (
            <>
              {/* 5~7g 구간에도 구간 배지를 붙여 세 구간이 모두 보이게(2026-11-07 Scott 요청: 새 제품 배지 빠짐) */}
              <ProductBadge
                label={proteinPerServing >= 11 ? "고단백" : proteinPerServing >= 8 ? "단백질 강화" : "일반(5~7g)"}
                tone={proteinPerServing >= 11 ? "grade-a" : proteinPerServing >= 8 ? "grade-b" : "grade-c"}
                className="product-card__badge"
              />
              {sugar != null && sugar < 3 ? <ProductBadge label="저당" tone="neutral" className="product-card__badge" /> : null}
            </>
          ) : null}
          {productType === "powder" && powderTypeLabel ? (
            <ProductBadge label={powderTypeLabel} tone="neutral" className="product-card__badge" />
          ) : null}
          {productType === "chicken" && chickenTypeLabel ? <ProductBadge label={chickenTypeLabel} tone="neutral" className="product-card__badge" /> : null}
          {productType === "chicken" && storageLabel ? <ProductBadge label={storageLabel} tone="neutral" className="product-card__badge" /> : null}
          {productType === "snack" && snackTypeLabel ? <ProductBadge label={snackTypeLabel} tone="neutral" className="product-card__badge" /> : null}
          {variant && variant !== "일반" && productType !== "yogurt" && productType !== "powder" && productType !== "chicken" && productType !== "snack" && !hideSupplementalBadges && canShowSupplementalBadge ? (
            <ProductBadge
              label={variant}
              tone="neutral"
              className="product-card__badge"
              tooltip={getMetricBadgeTooltip(variant) ?? undefined}
              tooltipAriaLabel={getMetricBadgeAriaLabel(variant)}
            />
          ) : null}
          {yogurtType && productType !== "yogurt" && !hideSupplementalBadges && canShowSupplementalBadge && !hasVisibleVariant ? (
            <ProductBadge label={yogurtType} tone="neutral" className="product-card__badge" />
          ) : null}
        </MetricBadgeGroup>

        {!usesUnifiedSurface ? <div className="mx-1 mt-1.5 border-t border-[#e8e6e3] md:mt-3" /> : null}

        <div
          className={`product-card__metrics grid grid-cols-2 gap-1 md:gap-2 ${
            usesUnifiedSurface ? "mt-1 md:mt-1.5" : "mt-1.5 md:mt-3"
          }`}
        >
          {(productType === "snack" ? [
            nutritionBasis === "per_100g"
              ? { label: "용량", value: capacity ?? "-", isDensity: false }
              : { label: `1봉(${capacity}) 단백질`, value: `${proteinPerServing}g`, isDensity: false },
            { label: "100g당 단백질", value: proteinPer100g != null ? `${proteinPer100g}g` : "-", isDensity: false },
            { label: nutritionBasis === "per_100g" ? "100g당 당류" : "1봉 당류", value: sugar != null ? `${sugar}g` : "-", isDensity: false },
            { label: nutritionBasis === "per_100g" ? "100g당 열량" : "1봉 열량", value: calories != null ? `${calories}kcal` : "-", isDensity: false },
          ] : productType === "chicken" ? [
            { label: "1팩 단백질", value: `${proteinPerServing}g`, isDensity: false },
            { label: "100g당 단백질", value: proteinPer100g != null ? `${proteinPer100g}g` : "-", isDensity: false },
            { label: "나트륨", value: sodium != null ? `${sodium}mg` : "-", isDensity: false },
            { label: "단백질 1g당 나트륨", value: sodiumPerProtein != null ? `${sodiumPerProtein}mg` : "-", isDensity: true },
          ] : productType === "powder" ? [
            { label: "1회 단백질", value: `${proteinPerServing}g`, isDensity: false },
            { label: "단백질 함량", value: proteinPercentage != null ? `${proteinPercentage}%` : "-", isDensity: false },
            { label: "당류", value: sugar != null ? (sugarLabel ?? `${sugar}g`) : "-", isDensity: false },
            { label: "칼로리", value: calories != null ? `${calories}` : "-", isDensity: false },
          ] : [
            { label: "단백질", value: `${proteinPerServing}g`, isDensity: false },
            { label: "칼로리", value: calories != null ? `${calories}` : "-", isDensity: false },
            { label: "당류", value: sugar != null ? (sugarLabel ?? `${sugar}g`) : "-", isDensity: false },
            { label: "단백질 밀도", value: density, isDensity: true },
          ]).map(({ label, value, isDensity }) => (
            <div
              key={label}
              className={`product-card__metric flex min-w-0 flex-col justify-center rounded-lg border px-2 text-left md:px-2.5 ${
                usesUnifiedSurface ? "border-[#e6ded2] bg-white" : "border-[#e8e8e8] bg-white"
              } ${usesUnifiedSurface ? "py-1 md:py-1.5" : "py-0 md:py-2"}`}
              style={{ borderRadius: "10px" }}
            >
              <span className="product-card__metric-label" style={{ fontSize: "11px", color: "#6b6b6b" }}>
                {label}
              </span>
              <span
                className={`product-card__metric-value ${isDensity ? "product-card__metric-value--compact" : ""}`}
                style={{
                  fontSize: isDensity ? "12px" : "13px",
                  fontWeight: 700,
                  color: "#3d3d3d",
                  lineHeight: 1.2,
                }}
              >
                {renderMetricValue(value, isDensity)}
              </span>
            </div>
          ))}
        </div>

        <div className="cta-group mt-auto pt-1 md:pt-2">
          <div className="flex items-center gap-1.5">
            <div className="min-w-0 flex-1">
              <PurchaseLinkRow
                coupangHref={coupangHref}
                naverHref={naverHref}
                officialMallHref={officialMallHref}
                coupangOnly
                size="sm"
                coupangImpressionTracking={{
                  productId,
                  productName: name,
                  productBrand: brand,
                  productCategory: productType,
                  linkPosition: affiliateLinkPosition,
                  contentId: analyticsSource ?? cardVariant ?? "product_card",
                  itemPosition: analyticsPosition,
                }}
                onCoupangClick={() =>
                  purchaseClick({
                    productName: name,
                    brand,
                    store: "coupang",
                    productId,
                    destinationUrl: coupangHref ?? undefined,
                    placement: "product_card_purchase_row",
                    category: productType,
                    source: analyticsSource ?? cardVariant ?? "product_card",
                    position: analyticsPosition,
                  })
                }
                onNaverClick={() =>
                  purchaseClick({
                    productName: name,
                    brand,
                    store: "naver",
                    productId,
                    destinationUrl: naverHref ?? undefined,
                    placement: "product_card_purchase_row",
                    category: productType,
                    source: analyticsSource ?? cardVariant ?? "product_card",
                    position: analyticsPosition,
                  })
                }
                onOfficialClick={() =>
                  purchaseClick({
                    productName: name,
                    brand,
                    store: "official",
                    productId,
                    destinationUrl: officialMallHref ?? undefined,
                    placement: "product_card_purchase_row",
                    category: productType,
                    source: analyticsSource ?? cardVariant ?? "product_card",
                    position: analyticsPosition,
                  })
                }
              />
              {(productType === "chicken" || productType === "snack") && setOnly ? <p className="mt-1 text-[10px] text-[var(--foreground-muted)]">혼합 세트로 판매</p> : null}
            </div>
            {slug && productType !== "chicken" && productType !== "snack" ? (
              <div className="flex shrink-0 items-center gap-1">
                <ActionTooltip label="비교 담기">
                  <CompareButton slug={slug} detailHref={detailHref} compact />
                </ActionTooltip>
              </div>
            ) : null}
            {slug && (
              <CardShareButton
                slug={slug}
                productName={`${brand} ${name}`}
                proteinG={proteinPerServing}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
