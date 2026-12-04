"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ProductCard from "../components/ProductCard";
import TrackedLink from "../components/TrackedLink";
import type { ProductCardProps } from "../data/productTypes";

type ProductEntry = Omit<ProductCardProps, "calories" | "sugar"> & {
  category: string;
  protein: number | null;
  calories: number | null;
  sugar: number | null;
};

interface ProductsJson {
  products: ProductEntry[];
}

const CATEGORY_LABEL: Record<string, string> = {
  drinks: "음료",
  bars: "바",
  yogurt: "요거트",
  shake: "쉐이크",
  soymilk: "두유",
  powder: "파우더",
  chicken: "닭가슴살",
  snack: "과자·시리얼",
};

const CATEGORY_ORDER = ["drinks", "bars", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"];

const PRODUCT_CARD_TYPE: Record<string, "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack"> = {
  drinks: "drink",
  bars: "bar",
  yogurt: "yogurt",
  shake: "shake",
  soymilk: "soymilk",
  powder: "powder",
  chicken: "chicken",
  snack: "snack",
};

const START_LINKS = [
  {
    href: "/guides/product-selection-comparison/selex-vs-himune",
    label: "셀렉스 vs 하이뮨",
    desc: "브랜드 비교부터 시작",
  },
  {
    href: "/guides/product-selection-comparison/high-protein-40g-comparison",
    label: "40g 이상 비교",
    desc: "고단백 제품만 보기",
  },
  {
    href: "/guides/product-selection-comparison/morning-protein-products-guide",
    label: "아침 대용 찾기",
    desc: "출근 전 바로 고르기",
  },
  {
    href: "/recommend",
    label: "맞춤 추천 받기",
    desc: "조건별로 좁히기",
  },
] as const;

export default function SearchPageClient({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<{ query: string; products: ProductEntry[]; more: boolean }>({
    query: "",
    products: [],
    more: false,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const trimmed = query.trim().toLowerCase();

  // 전체 데이터를 내려받지 않고 검색어에 맞는 제품만 서버에서 받는다(app/api/products/search).
  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/products/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((data: ProductsJson & { more?: boolean }) =>
          setResult({ query: trimmed, products: data.products ?? [], more: Boolean(data.more) }),
        )
        .catch((error: unknown) => {
          if ((error as { name?: string })?.name !== "AbortError") setResult({ query: trimmed, products: [], more: false });
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const loaded = !trimmed || result.query === trimmed;
  const filtered = trimmed && result.query === trimmed ? result.products : [];

  const grouped = CATEGORY_ORDER.reduce<Record<string, ProductEntry[]>>((accumulator, category) => {
    const items = filtered.filter((product) => product.category === category);
    if (items.length > 0) accumulator[category] = items;
    return accumulator;
  }, {});

  const totalCount = filtered.length;
  const handleQueryChange = (value: string) => {
    setQuery(value);
    const params = new URLSearchParams();
    if (value.trim()) params.set("q", value.trim());
    router.replace(`/search${value.trim() ? `?${params.toString()}` : ""}`, { scroll: false });
  };

  return (
    <div>
      <div className={trimmed ? "hidden max-w-3xl md:block" : "max-w-3xl"}>
        <h1 className="text-2xl font-bold text-[var(--foreground)] md:text-3xl">
          단백질 제품 검색
        </h1>
        <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)] md:text-base">
          브랜드명이나 제품명으로 검색하면 제품 상세를 보고, 바로 비교 페이지나 추천 흐름까지
          이어서 볼 수 있습니다.
        </p>
      </div>

      <div className={`relative ${trimmed ? "mb-4 mt-0 md:mb-6 md:mt-6" : "mb-6 mt-6"}`}>
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)]">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="브랜드명 또는 제품명으로 검색"
          className="w-full rounded-xl border border-[#e8e6e3] bg-white py-2 pl-11 pr-4 text-sm focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] md:py-3"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
            aria-label="검색어 지우기"
          >
            ×
          </button>
        ) : null}
      </div>

      {!loaded ? (
        <div className="py-20 text-center text-sm text-[var(--foreground-muted)]">불러오는 중입니다.</div>
      ) : null}

      {loaded && !trimmed ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#ebe5dc] bg-[#fcfaf6] px-5 py-10 text-center text-sm text-[var(--foreground-muted)]">
            브랜드명이나 제품명을 입력해보세요. 예: 셀렉스, 하이뮨, 랩노쉬, 테이크핏
          </div>
          <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {START_LINKS.map((link) => (
              <TrackedLink
                key={link.href}
                href={link.href}
                trackingLabel={link.label}
                trackingSection="search_start_links"
                trackingPageType="search"
                className="rounded-2xl border border-[#e8e6e3] bg-[#fffdf8] px-4 py-4 transition-colors hover:bg-[var(--accent-light)]"
              >
                <p className="text-sm font-semibold text-[var(--foreground)]">{link.label}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{link.desc}</p>
              </TrackedLink>
            ))}
          </section>
        </div>
      ) : null}

      {loaded && trimmed && totalCount === 0 ? (
        <div className="py-16 text-center">
          <p className="text-base font-semibold text-[var(--foreground)]">검색 결과가 없습니다</p>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            다른 키워드로 다시 검색하거나 브랜드명으로 시도해보세요.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <TrackedLink
              href="/recommend"
              trackingLabel="검색 결과 없음에서 맞춤 추천 받기"
              trackingSection="search_empty_state"
              trackingPageType="search"
              className="inline-flex min-w-[124px] items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(36,84,61,0.16)] transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              맞춤 추천 받기
            </TrackedLink>
            <TrackedLink
              href="/products"
              trackingLabel="검색 결과 없음에서 전체 제품 보기"
              trackingSection="search_empty_state"
              trackingPageType="search"
              className="rounded-full border border-[#d8d5d0] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--accent-light)]"
            >
              전체 제품 보기
            </TrackedLink>
          </div>
        </div>
      ) : null}

      {loaded && trimmed && totalCount > 0 ? (
        <div className="space-y-5 md:space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3e8e4] bg-[#fcfaf6] px-3 py-2.5 md:rounded-2xl md:px-4 md:py-3">
            <p className="text-sm text-[var(--foreground-muted)]">
              <span className="font-semibold text-[var(--foreground)]">“{query.trim()}”</span> 검색 결과
              <span className="ml-1 font-bold text-[var(--accent)]">{totalCount}개{result.more ? "+" : ""}</span>
            </p>
            <div className="flex gap-1.5">
                <TrackedLink
                  href="/compare"
                  trackingLabel="제품 비교"
                  trackingSection="search_result_summary"
                  trackingPageType="search"
                  className="inline-flex h-8 items-center justify-center rounded-full bg-[var(--accent)] px-3.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(36,84,61,0.12)] transition-all hover:-translate-y-0.5 hover:opacity-95"
                >
                  제품 비교
                </TrackedLink>
                <TrackedLink
                  href="/recommend"
                  trackingLabel="추천 받기"
                  trackingSection="search_result_summary"
                  trackingPageType="search"
                  className="inline-flex h-8 items-center rounded-full border border-[#d8d5d0] bg-white px-3 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--accent-light)]"
                >
                  추천 받기
                </TrackedLink>
            </div>
          </div>

          {Object.entries(grouped).map(([category, items]) => (
            <section key={category}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--foreground)]">
                  {CATEGORY_LABEL[category] ?? category}
                  <span className="ml-1.5 text-sm font-normal text-[var(--foreground-muted)]">
                    {items.length}개
                  </span>
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-4">
                {items.map((product, index) => (
                  <ProductCard
                    key={product.slug}
                    {...product}
                    calories={product.calories ?? undefined}
                    sugar={product.sugar ?? undefined}
                    productType={product.productType ?? PRODUCT_CARD_TYPE[category]}
                    analyticsSource="search_results"
                    analyticsPosition={index + 1}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}
