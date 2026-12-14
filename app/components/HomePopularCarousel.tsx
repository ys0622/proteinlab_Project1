"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TouchEvent } from "react";
import AutoProductCarousel from "./AutoProductCarousel";
import type { ProductCardProps } from "../data/productTypes";
import ProductCard from "./ProductCard";
import HomePopularList from "./HomePopularList";
import { event as trackEvent } from "@/lib/analytics";
import type { DiscoveryReason } from "../lib/homeDiscovery";

export type CarouselProduct = ProductCardProps & { rank?: number; discoveryReason?: DiscoveryReason };

type CategoryKey = "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";

// 2026-12-10 시안: 첫 탭을 홈 카테고리 칸에서 가장 많이 누른 쉐이크로(GA4 11/11~12/8: 쉐이크 15·파우더 12·음료 11명).
// PC는 84명 중 2명만 탭을 바꿔, 첫 탭이 사실상 유일하게 보이는 목록이다.
// 2026-12-14 Scott: 탭 순서는 위 카테고리 칸과 같게, 처음 선택은 그대로 쉐이크(INITIAL_TAB).
const TABS: { key: CategoryKey; label: string; href: string }[] = [
  { key: "drink", label: "음료", href: "/drinks" },
  { key: "bar", label: "바", href: "/bars" },
  { key: "yogurt", label: "요거트", href: "/yogurt" },
  { key: "shake", label: "쉐이크", href: "/shake" },
  { key: "soymilk", label: "두유", href: "/soymilk" },
  { key: "powder", label: "파우더", href: "/powder" },
  { key: "chicken", label: "닭가슴살", href: "/chicken" },
  { key: "snack", label: "과자·시리얼", href: "/snack" },
];
const INITIAL_TAB = TABS.findIndex((tab) => tab.key === "shake");

interface Props {
  products: Record<CategoryKey, CarouselProduct[]>;
  available: boolean;
}

const MAX_PRODUCTS = 10;
const MOBILE_LIST_COUNT = 5;
// 옆으로 확실히 민 경우만 카테고리를 넘긴다(위아래 스크롤과 헷갈리지 않게).
const SWIPE_MIN_PX = 50;
const SWIPE_DOMINANCE = 1.5;
// 처음 보는 사람에게 한 번만 목록을 옆으로 살짝 밀어 보여 준다(밀어서 넘길 수 있다는 신호).
const NUDGE_SEEN_KEY = "proteinlab:home-popular-nudge:v1";

export default function HomePopularCarousel({ products, available }: Props) {
  const [tabIdx, setTabIdx] = useState(INITIAL_TAB);
  const [switched, setSwitched] = useState(false);
  const [nudging, setNudging] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);

  // 탭을 눌렀는지 밀었는지 GA4로 남긴다(2026-11-07, 밀기·힌트가 실제로 쓰이는지 보려고).
  const handleTabClick = (idx: number, method: "tap" | "swipe" | "nav" | "dots" = "tap") => {
    if (idx === tabIdx) return;
    trackEvent("home_popular_tab", {
      product_category: TABS[idx].key,
      content_id: `home_popular_${method}`,
      method,
    });
    setSwitched(true);
    setNudging(false);
    setTabIdx(idx);
  };

  useEffect(() => {
    const el = mobileListRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (window.localStorage.getItem(NUDGE_SEEN_KEY)) return;
    } catch {
      return;
    }
    let timer: number | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        window.localStorage.setItem(NUDGE_SEEN_KEY, "1");
      } catch {}
      timer = window.setTimeout(() => setNudging(true), 400);
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // 모바일 목록을 왼쪽으로 밀면 다음 카테고리, 오른쪽으로 밀면 이전 카테고리(끝에서는 멈춤).
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * SWIPE_DOMINANCE) return;
    const next = dx < 0 ? tabIdx + 1 : tabIdx - 1;
    if (next >= 0 && next < TABS.length) handleTabClick(next, "swipe");
  };

  const curTab = TABS[tabIdx];
  const prevTab = tabIdx > 0 ? TABS[tabIdx - 1] : null;
  const nextTab = tabIdx < TABS.length - 1 ? TABS[tabIdx + 1] : null;
  const curProducts = (products[curTab.key] ?? []).slice(0, MAX_PRODUCTS);

  return (
    <div>
      {/* Header */}
      <div className="mb-1 flex items-center justify-between gap-2 md:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <h2
            className="shrink-0 font-extrabold text-[15px] md:text-[24px]"
            style={{ color: "#1A2B1E", letterSpacing: "-0.02em" }}
          >
            지금 인기 제품
          </h2>
          <span className="rounded-full bg-[#EEF3EF] px-2 py-0.5 text-[10px] font-bold text-[#5E6E61] md:text-[11px]">
            {curTab.label}
          </span>
        </div>
        {/* 밀어서 넘길 수 있다는 안내(2026-11-07 Scott 시안 B). 화살표는 처음에 세 번만 흔들린다. */}
        <span aria-hidden className="home-swipe-hint inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[#6b7a6e]">
          <i>‹</i>밀어서 넘기기<i>›</i>
        </span>
      </div>
      {/* Mobile category selector */}
      {/* 카테고리 8개(2026-12-07 닭가슴살·과자·시리얼 추가)를 4칸 × 2줄로 다 보이게 나눠 쓴다. 2026-11-07 제품 위로 옮김: 아래에 있으면 작은 폰 첫 화면에서 탭이 안 보였다. */}
      {/* 2026-12-10 시안 v2: 초록 알약 8개 대신 옅은 바탕 위에 흰 선택 칸이 미끄러지는 분할 버튼 */}
      <div className="relative mb-2.5 grid grid-cols-4 gap-1 rounded-[14px] bg-[#EFEAE0] p-1 md:hidden">
        {TABS.map((tab, i) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabClick(i)}
            aria-pressed={i === tabIdx}
            className="inline-flex h-8 min-w-0 items-center justify-center whitespace-nowrap rounded-[10px] px-1 text-[12px] font-bold transition-colors"
            style={{ color: i === tabIdx ? "transparent" : "#6B7A70" }}
          >
            {tab.label}
          </button>
        ))}
        {/* 선택 표시가 고른 탭으로 미끄러져 간다(바깥 여백 4px, 칸 너비 = (전체 - 여백 8px - 간격 4px×3) / 4, 5번째부터 둘째 줄) */}
        <span
          aria-hidden
          className="popular-tab-pill pointer-events-none absolute left-1 top-1 inline-flex h-8 items-center justify-center rounded-[10px] bg-white text-[12px] font-extrabold text-[#16412D] shadow-[0_1px_3px_rgba(20,32,26,0.12),0_1px_1px_rgba(20,32,26,0.06)]"
          style={{
            width: "calc((100% - 20px) / 4)",
            transform: `translate(calc(${tabIdx % 4} * (100% + 4px)), calc(${Math.floor(tabIdx / 4)} * (100% + 4px)))`,
          }}
        >
          {curTab.label}
        </span>
      </div>

      {/* 2026-12-10 시안 v2: PC 탭을 11px 알약에서 제목 아래 밑줄 탭(14px)으로 */}
      <div className="mb-4 hidden md:block">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[24px] font-extrabold" style={{ color: "#1A2B1E", letterSpacing: "-0.02em" }}>
              지금 인기 제품
            </h2>
            <p className="mt-0.5 text-[14px] text-[#6B7A70]">최근 7일 많이 본 제품 · 쿠팡 베스트 · 신제품</p>
          </div>
          <Link href={curTab.href} className="group/all inline-flex shrink-0 items-center gap-1 pb-0.5 text-[14px] font-bold text-[#1F5A3D]">
            {curTab.label} 전체 보기
            <span aria-hidden className="transition-transform duration-200 group-hover/all:translate-x-0.5">→</span>
          </Link>
        </div>
        <div role="tablist" aria-label="인기 제품 카테고리" className="mt-3 flex gap-1 border-b border-[#E6E0D4]">
          {TABS.map((tab, i) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={tabIdx === i}
              onClick={() => handleTabClick(i)}
              className={`relative -mb-px px-3.5 pb-2.5 pt-1 text-[14.5px] font-bold transition-colors ${
                tabIdx === i ? "text-[#14201A]" : "text-[#8A958D] hover:text-[#1F5A3D]"
              }`}
            >
              {tab.label}
              <span
                aria-hidden
                className={`absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#1F5A3D] transition-opacity duration-200 ${tabIdx === i ? "opacity-100" : "opacity-0"}`}
              />
            </button>
          ))}
        </div>
      </div>
      {curProducts.length === 0 ? (
        <div className="rounded-xl border border-[#E3E8E4] bg-white px-4 py-6 text-center text-sm text-[#5E6E61]">
          {available ? "최근 7일 조회 기록이 없습니다." : "조회 순위를 잠시 불러올 수 없습니다."}
        </div>
      ) : <>
      <div ref={mobileListRef} className="touch-pan-y overscroll-x-contain md:hidden" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div
          key={curTab.key}
          className={nudging ? "popular-list-nudge" : switched ? "popular-list-stagger" : undefined}
          onAnimationEnd={nudging ? (event) => { if (event.target === event.currentTarget) setNudging(false); } : undefined}
        >
          <HomePopularList products={curProducts.slice(0, MOBILE_LIST_COUNT)} category={curTab.key} />
        </div>
        {/* 이전·다음 카테고리 줄(2026-11-07 Scott 시안 A): 늘 보이고 눌러도 넘어간다. */}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleTabClick(tabIdx - 1, "nav")}
            disabled={!prevTab}
            className="min-w-[72px] py-1.5 text-left text-[12px] font-bold text-[#1F5A3D] disabled:invisible"
          >
            {prevTab ? `‹ ${prevTab.label}` : ""}
          </button>
          <span className="flex items-center gap-[5px]" aria-hidden>
            {TABS.map((tab, i) => (
              <span
                key={tab.key}
                className="h-[5px] rounded-full transition-all duration-300"
                style={{ width: i === tabIdx ? 18 : 5, background: i === tabIdx ? "#1F5A3D" : "#D5CFC7" }}
              />
            ))}
          </span>
          <button
            type="button"
            onClick={() => handleTabClick(tabIdx + 1, "nav")}
            disabled={!nextTab}
            className="min-w-[72px] py-1.5 text-right text-[12px] font-bold text-[#1F5A3D] disabled:invisible"
          >
            {nextTab ? `${nextTab.label} ›` : ""}
          </button>
        </div>
        <Link
          href={`/trending#${curTab.key}`}
          className="mt-1.5 block rounded-xl border border-[#d9e3db] bg-white py-2 text-center text-[12px] font-bold"
          style={{ color: "#1F5A3D" }}
        >
          {curTab.label} 인기 순위 더 보기 →
        </Link>
      </div>
      <div className="hidden md:block">
      <AutoProductCarousel key={curTab.key} label="지금 인기 제품">
        {curProducts.map((product, i) => {
          const reasonLabel = product.discoveryReason === "coupang_best" ? "쿠팡 베스트"
            : product.discoveryReason === "recently_added" ? "NEW" : null;
          return (
            <div
              key={product.slug ?? i}
              className="home-popular-carousel-card relative flex w-[41.5%] shrink-0 md:w-[calc((100%-36px)/4)] [&>:last-child]:min-w-0 [&>:last-child]:flex-1 [&>:last-child]:self-stretch"
              style={{ scrollSnapAlign: "start" }}
            >
              {reasonLabel && <div
                className="absolute left-2 top-2 z-10 flex items-center gap-0.5 rounded-[7px] font-extrabold text-white"
                style={{
                  height: 20,
                  padding: "0 6px",
                  background: "#16412D",
                  fontSize: "11px",
                  letterSpacing: "-0.02em",
                  boxShadow: "0 2px 6px rgba(22,65,45,0.28)",
                }}
              >
                {reasonLabel}
              </div>}
              <ProductCard
                {...product}
                productType={curTab.key}
                priority={i < 3}
                maxVisibleBadges={3}
                fixedTitleLines={2}
                hideSupplementalBadges
                coupangOnly
                analyticsSource={`home_popular_${curTab.key}`}
                analyticsPosition={i + 1}
              />
            </div>
          );
        })}
      </AutoProductCarousel>
      </div>
      </>}

      {/* Desktop tab dots — existing desktop UI preserved */}
      <div className="mt-3 hidden items-center justify-center gap-1.5 md:flex">
        {TABS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleTabClick(i, "dots")}
            aria-label={`${TABS[i].label} 탭`}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === tabIdx ? 18 : 5,
              height: 5,
              background: i === tabIdx ? "#1F5A3D" : "#D5CFC7",
            }}
          />
        ))}
      </div>
    </div>
  );
}
