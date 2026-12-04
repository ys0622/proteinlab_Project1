"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { ProductDetailProps } from "../data/products";
import newProductsRaw from "../data/newProducts.json";
import { type FullCatalogProductCategory } from "../lib/categories";
import { applyCurationToCategoryProducts, getCurationDefinition } from "../lib/curationSystem";
import {
  defaultBarFilters,
  defaultChickenFilters,
  defaultDrinkFilters,
  defaultPowderFilters,
  defaultShakeFilters,
  defaultSnackFilters,
  defaultSoymilkFilters,
  defaultYogurtFilters,
  filterBarProducts,
  filterChickenProducts,
  filterDrinkProducts,
  filterPowderProducts,
  filterShakeProducts,
  filterSnackProducts,
  filterSoymilkProducts,
  filterYogurtProducts,
  getCapacityMl,
  getPowderProteinPercentage,
  getYogurtFlavorCategory,
  getYogurtTypeCategory,
  type BarFilters,
  type ChickenFilters,
  type DrinkFilters,
  type PowderFilters,
  type ShakeFilters,
  type SnackFilters,
  type SoymilkFilters,
  type YogurtFilters,
} from "../lib/productFilters";
import { getPopularityScore } from "../lib/productPopularity";
import { trackEvent } from "@/lib/gtag";
import CategoryTabs from "./CategoryTabs";
import FilterSection from "./FilterSection";
import ProductCard from "./ProductCard";
import QuickCuration from "./QuickCuration";
import SearchBar from "./SearchBar";
import ServingBasisNotice from "./ServingBasisNotice";
import SortBar, { sortOptions, type SortOptionValue } from "./SortBar";

const PAGE_SIZE = 20;

type ProductListWithFiltersProps = {
  productType: FullCatalogProductCategory;
  products: ProductDetailProps[];
  curationSlug?: string;
  categoryCounts?: Partial<Record<FullCatalogProductCategory, number>>;
  stickyTabs?: boolean;
  tabsPlacement?: "top" | "before_grid";
};

type PersistedFilterState = {
  drinkFilters: DrinkFilters;
  barFilters: BarFilters;
  yogurtFilters: YogurtFilters;
  shakeFilters: ShakeFilters;
  soymilkFilters: SoymilkFilters;
  powderFilters: PowderFilters;
  chickenFilters: ChickenFilters;
  snackFilters: SnackFilters;
  sort: SortOptionValue;
  page: number;
  searchQuery: string;
};

function normalizeSortValue(value: SortOptionValue | null | undefined): SortOptionValue {
  if (value && sortOptions.some((option) => option.value === value)) {
    return value;
  }
  return "recommended";
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function normalizeDrinkFilters(value: unknown): DrinkFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof DrinkFilters, unknown>>;
  return {
    brand: toStringArray(candidate.brand),
    protein: toStringArray(candidate.protein),
    source: toStringArray(candidate.source),
    taste: toStringArray(candidate.taste),
    volume: toStringArray(candidate.volume),
  };
}

function normalizeBarFilters(value: unknown): BarFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof BarFilters, unknown>>;
  return {
    brand: toStringArray(candidate.brand),
    protein: toStringArray(candidate.protein),
    sugar: toStringArray(candidate.sugar),
    weight: toStringArray(candidate.weight),
  };
}

function normalizeYogurtFilters(value: unknown): YogurtFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof YogurtFilters, unknown>>;
  return {
    brand: toStringArray(candidate.brand),
    protein: toStringArray(candidate.protein),
    sugar: toStringArray(candidate.sugar),
    yogurtType: toStringArray(candidate.yogurtType),
    flavor: toStringArray(candidate.flavor),
  };
}

function normalizeShakeFilters(value: unknown): ShakeFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof ShakeFilters, unknown>>;
  return {
    brand: toStringArray(candidate.brand),
    protein: toStringArray(candidate.protein),
    sugar: toStringArray(candidate.sugar),
    useCase: toStringArray(candidate.useCase),
    fiber: toStringArray(candidate.fiber),
    taste: toStringArray(candidate.taste),
  };
}

function normalizeSoymilkFilters(value: unknown): SoymilkFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof SoymilkFilters, unknown>>;
  return {
    brand: toStringArray(candidate.brand),
    protein: toStringArray(candidate.protein),
    sugar: toStringArray(candidate.sugar),
    flavor: toStringArray(candidate.flavor),
  };
}

function normalizePowderFilters(value: unknown): PowderFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof PowderFilters, unknown>>;
  return {
    powderType: toStringArray(candidate.powderType),
    origin: toStringArray(candidate.origin),
  };
}

function normalizeChickenFilters(value: unknown): ChickenFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof ChickenFilters, unknown>>;
  return { chickenType: toStringArray(candidate.chickenType), storage: toStringArray(candidate.storage) };
}

function normalizeSnackFilters(value: unknown): SnackFilters {
  const candidate = (value ?? {}) as Partial<Record<keyof SnackFilters, unknown>>;
  return { snackType: toStringArray(candidate.snackType) };
}

function getPersistedFilterState(storageKey: string): Partial<PersistedFilterState> | null {
  if (typeof window === "undefined") return null;

  const rawState = window.sessionStorage.getItem(storageKey);
  if (!rawState) return null;

  try {
    const parsed = JSON.parse(rawState) as Partial<PersistedFilterState>;

    return {
      ...parsed,
      drinkFilters: normalizeDrinkFilters(parsed.drinkFilters),
      barFilters: normalizeBarFilters(parsed.barFilters),
      yogurtFilters: normalizeYogurtFilters(parsed.yogurtFilters),
      shakeFilters: normalizeShakeFilters(parsed.shakeFilters),
      soymilkFilters: normalizeSoymilkFilters(parsed.soymilkFilters),
      powderFilters: normalizePowderFilters(parsed.powderFilters),
      chickenFilters: normalizeChickenFilters(parsed.chickenFilters),
      snackFilters: normalizeSnackFilters(parsed.snackFilters),
      sort: normalizeSortValue(parsed.sort),
      page: typeof parsed.page === "number" && Number.isFinite(parsed.page) && parsed.page > 0 ? parsed.page : 1,
      searchQuery: typeof parsed.searchQuery === "string" ? parsed.searchQuery : "",
    };
  } catch {
    window.sessionStorage.removeItem(storageKey);
    return null;
  }
}

function getDensityValue(product: ProductDetailProps): number {
  // 파우더 capacity는 통 전체 중량('2kg')이라 용량 기준 밀도가 성립하지 않는다. 100kcal당 단백질로 본다.
  if (product.productType === "powder") {
    return product.calories ? (product.proteinPerServing / product.calories) * 100 : 0;
  }
  const capacity = getCapacityMl(product);
  if (capacity <= 0) return 0;
  return ((product.proteinPerServing ?? 0) / capacity) * 100;
}

function getDisplayedDensity(product: ProductDetailProps): number {
  const shown = Number.parseFloat(product.density?.match(/[\d.]+/)?.[0] ?? "");
  return Number.isFinite(shown) ? shown : getDensityValue(product);
}

function getPer100UnitValue(value: number | undefined, product: ProductDetailProps): number {
  if (value == null) return 0;

  const capacity = getCapacityMl(product);
  if (capacity <= 0) return value;

  return (value / capacity) * 100;
}

function getFallbackPopularity(index: number): number {
  return Math.max(100, 850 - index * 17);
}

function getRecommendedScore(
  product: ProductDetailProps,
  productType: FullCatalogProductCategory,
  index: number,
): number {
  const density = getDensityValue(product);
  const popularity = getPopularityScore(product, productType) ?? getFallbackPopularity(index);

  if (productType === "yogurt") {
    const protein = getPer100UnitValue(product.proteinPerServing, product);
    const sugar = getPer100UnitValue(product.sugar, product);
    const calories = getPer100UnitValue(product.calories, product);

    return density * 18 + protein * 2.5 + popularity * 0.01 - sugar * 4 - calories * 0.06;
  }

  // 파우더는 1회 제공량이 12.5~300g으로 제각각이라 1회 단백질(g) 대신 단백질 함량(%)과 당류 비율로 본다.
  // 1회 단백질로 점수를 매기면 1회 300g짜리 게이너가 맨 위에 온다.
  if (productType === "powder") {
    const servingG = product.servingSizeG ?? 0;
    const sugarPct = servingG > 0 && product.sugar != null ? (product.sugar / servingG) * 100 : 0;
    return getPowderProteinPercentage(product) * 1.2 + density * 2 + popularity * 0.01 - sugarPct * 1.5;
  }

  const protein = product.proteinPerServing ?? 0;
  const sugar = product.sugar ?? 0;
  const calories = product.calories ?? 0;

  return density * 18 + protein * 2.5 + popularity * 0.01 - sugar * 4 - calories * 0.06;
}

const addedDates = new Map(
  (newProductsRaw as { slug: string; addedAt: string }[]).map(({ slug, addedAt }) => [slug, Date.parse(addedAt)]),
);

// 등록일: 서버가 기록한 createdAt이 있으면 우선, 없으면 신제품 목록의 addedAt. 날짜 기록이 없는 제품은 0(가장 뒤).
function getAddedTime(product: ProductDetailProps): number {
  const created = product.createdAt ? Date.parse(product.createdAt) : NaN;
  if (Number.isFinite(created)) return created;
  const added = addedDates.get(product.slug);
  return added !== undefined && Number.isFinite(added) ? added : 0;
}

// 요거트는 통 크기가 제각각이라 100g/mL 기준으로 비교한다(추천순과 같은 기준). 나머지는 1회 제공량 기준이다.
function getComparableValue(value: number | undefined, product: ProductDetailProps, productType: FullCatalogProductCategory): number {
  return productType === "yogurt" ? getPer100UnitValue(value, product) : (value ?? 0);
}

function applySort(
  products: ProductDetailProps[],
  sort: SortOptionValue,
  productType: FullCatalogProductCategory,
  allProducts: ProductDetailProps[],
): ProductDetailProps[] {
  const arr = [...products];

  switch (sort) {
    case "protein_desc":
      return arr.sort((a, b) => (b.proteinPerServing ?? 0) - (a.proteinPerServing ?? 0));
    case "density":
      // 카드에 보이는 밀도 값(바·쉐이크는 g/100kcal, 음료·두유는 g/100mL, 요거트는 g/100g) 순서로 정렬한다.
      // 바·쉐이크를 중량(g) 기준으로 정렬하면 카드 값이 10.0 → 11.1 → 9.6처럼 뒤섞여 보였다(2026-11-04).
      return arr.sort((a, b) => getDisplayedDensity(b) - getDisplayedDensity(a));
    case "protein_percentage":
      return arr.sort((a, b) => getPowderProteinPercentage(b) - getPowderProteinPercentage(a));
    case "protein_per_100g":
      return arr.sort((a, b) => (b.proteinPer100g ?? 0) - (a.proteinPer100g ?? 0));
    case "sodium_asc":
      return arr.sort((a, b) => (a.sodium ?? Number.MAX_SAFE_INTEGER) - (b.sodium ?? Number.MAX_SAFE_INTEGER));
    case "sodium_per_protein_asc":
      return arr.sort((a, b) => ((a.sodium ?? Infinity) / (a.proteinPerServing || 1)) - ((b.sodium ?? Infinity) / (b.proteinPerServing || 1)));
    case "sugar_asc":
      // 당류 미표시(null, 파우더 9종 등)는 0g이 아니므로 맨 뒤로 보낸다.
      return arr.sort(
        (a, b) =>
          Number(a.sugar == null) - Number(b.sugar == null) ||
          getComparableValue(a.sugar, a, productType) - getComparableValue(b.sugar, b, productType),
      );
    case "calories_asc":
      return arr.sort(
        (a, b) => getComparableValue(a.calories, a, productType) - getComparableValue(b.calories, b, productType),
      );
    case "recent_desc":
      return arr.sort((a, b) => getAddedTime(b) - getAddedTime(a));
    case "recommended":
    default:
      return arr.sort((a, b) => {
        const aIndex = allProducts.indexOf(a);
        const bIndex = allProducts.indexOf(b);
        return (
          getRecommendedScore(b, productType, bIndex) -
          getRecommendedScore(a, productType, aIndex)
        );
      });
  }
}

type ProductListWithFiltersInnerProps = ProductListWithFiltersProps & {
  storageKey: string;
  initialPersistedState: Partial<PersistedFilterState> | null;
  onUrlStateChange?: (sort: SortOptionValue, searchQuery: string) => void;
};

function ProductListWithFiltersInner(props: ProductListWithFiltersInnerProps) {
  const {
    productType,
    products,
    curationSlug,
    categoryCounts,
    storageKey,
    initialPersistedState,
    onUrlStateChange,
    stickyTabs = true,
    tabsPlacement = "top",
  } = props;
  const [drinkFilters, setDrinkFilters] = useState<DrinkFilters>(
    () => initialPersistedState?.drinkFilters ?? defaultDrinkFilters,
  );
  const [barFilters, setBarFilters] = useState<BarFilters>(
    () => initialPersistedState?.barFilters ?? defaultBarFilters,
  );
  const [yogurtFilters, setYogurtFilters] = useState<YogurtFilters>(
    () => initialPersistedState?.yogurtFilters ?? defaultYogurtFilters,
  );
  const [shakeFilters, setShakeFilters] = useState<ShakeFilters>(
    () => initialPersistedState?.shakeFilters ?? defaultShakeFilters,
  );
  const [soymilkFilters, setSoymilkFilters] = useState<SoymilkFilters>(
    () => initialPersistedState?.soymilkFilters ?? defaultSoymilkFilters,
  );
  const [powderFilters, setPowderFilters] = useState<PowderFilters>(
    () => initialPersistedState?.powderFilters ?? defaultPowderFilters,
  );
  const [chickenFilters, setChickenFilters] = useState<ChickenFilters>(
    () => initialPersistedState?.chickenFilters ?? defaultChickenFilters,
  );
  const [snackFilters, setSnackFilters] = useState<SnackFilters>(
    () => initialPersistedState?.snackFilters ?? defaultSnackFilters,
  );
  const [sort, setSort] = useState<SortOptionValue>(
    () => initialPersistedState?.sort ? normalizeSortValue(initialPersistedState.sort) : productType === "chicken" || productType === "snack" ? "protein_per_100g" : "recommended",
  );
  const [page, setPage] = useState(() =>
    typeof initialPersistedState?.page === "number" && initialPersistedState.page > 0
      ? initialPersistedState.page
      : 1,
  );
  const [isDesktop, setIsDesktop] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(
    () => initialPersistedState?.searchQuery ?? "",
  );

  const filters =
    productType === "drink"
      ? drinkFilters
      : productType === "bar"
        ? barFilters
        : productType === "yogurt"
          ? yogurtFilters
          : productType === "soymilk"
            ? soymilkFilters
            : productType === "powder"
              ? powderFilters
              : productType === "chicken"
                ? chickenFilters
                : productType === "snack"
                  ? snackFilters
                : shakeFilters;

  const curationFiltered = useMemo(
    () => productType === "chicken" || productType === "snack" ? products : applyCurationToCategoryProducts(products, productType, curationSlug),
    [curationSlug, productType, products],
  );

  const filtered = useMemo(() => {
    if (productType === "drink") {
      return filterDrinkProducts(curationFiltered, filters as DrinkFilters);
    }
    if (productType === "bar") {
      return filterBarProducts(curationFiltered, filters as BarFilters);
    }
    if (productType === "yogurt") {
      return filterYogurtProducts(curationFiltered, filters as YogurtFilters);
    }
    if (productType === "soymilk") {
      return filterSoymilkProducts(curationFiltered, filters as SoymilkFilters);
    }
    if (productType === "powder") {
      return filterPowderProducts(curationFiltered, filters as PowderFilters);
    }
    if (productType === "chicken") return filterChickenProducts(curationFiltered, filters as ChickenFilters);
    if (productType === "snack") return filterSnackProducts(curationFiltered, filters as SnackFilters);
    return filterShakeProducts(curationFiltered, filters as ShakeFilters);
  }, [curationFiltered, filters, productType]);

  const searched = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return filtered;

    return filtered.filter((product) => {
      const haystack = [
        product.name,
        product.brand,
        product.flavor,
        product.slug,
        product.variant,
        product.yogurtType,
        ...(product.tags ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [filtered, searchQuery]);

  const sorted = useMemo(
    () => applySort(searched, sort, productType, curationFiltered),
    [searched, sort, productType, curationFiltered],
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const updateIsDesktop = () => setIsDesktop(mediaQuery.matches);

    updateIsDesktop();
    mediaQuery.addEventListener("change", updateIsDesktop);

    return () => {
      mediaQuery.removeEventListener("change", updateIsDesktop);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const persistedState: PersistedFilterState = {
      drinkFilters,
      barFilters,
      yogurtFilters,
      shakeFilters,
      soymilkFilters,
      powderFilters,
      chickenFilters,
      snackFilters,
      sort,
      page,
      searchQuery,
    };

    window.sessionStorage.setItem(storageKey, JSON.stringify(persistedState));
  }, [barFilters, chickenFilters, drinkFilters, page, powderFilters, searchQuery, shakeFilters, snackFilters, soymilkFilters, sort, storageKey, yogurtFilters]);

  useEffect(() => {
    onUrlStateChange?.(sort, searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, searchQuery]);

  // 항상 전체 목록을 렌더링한다 — 모바일 "더보기" 이전 항목은 개수만 slice로 줄이지 않고
  // CSS로 숨긴다. 예전에는 sorted.slice(...)로 배열 자체를 잘라서, 서버 렌더링(첫 HTML
  // 응답) 시점에 모바일 뷰(SSR 기본값) 기준 20개만 DOM에 존재해 나머지 제품 링크를
  // 구글이 전혀 발견할 수 없었다. 이제는 항상 전체가 DOM에 있고 시각적으로만 숨긴다.
  const visible = sorted;
  const mobileVisibleCount = page * PAGE_SIZE;
  const hasMore = !isDesktop && mobileVisibleCount < sorted.length;

  const handleDrinkFilterToggle = (key: keyof DrinkFilters, value: string) => {
    setPage(1);
    setDrinkFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleBarFilterToggle = (key: keyof BarFilters, value: string) => {
    setPage(1);
    setBarFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleYogurtFilterToggle = (key: keyof YogurtFilters, value: string) => {
    setPage(1);
    setYogurtFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleShakeFilterToggle = (key: keyof ShakeFilters, value: string) => {
    setPage(1);
    setShakeFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleSoymilkFilterToggle = (key: keyof SoymilkFilters, value: string) => {
    setPage(1);
    setSoymilkFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handlePowderFilterToggle = (key: keyof PowderFilters, value: string) => {
    setPage(1);
    setPowderFilters((prev) => {
      const current = prev[key];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const handleChickenFilterToggle = (key: keyof ChickenFilters, value: string) => {
    setPage(1);
    setChickenFilters((prev) => ({ ...prev, [key]: prev[key].includes(value) ? prev[key].filter((item) => item !== value) : [...prev[key], value] }));
  };

  const handleSnackFilterToggle = (key: keyof SnackFilters, value: string) => {
    setPage(1);
    setSnackFilters((prev) => ({ ...prev, [key]: prev[key].includes(value) ? prev[key].filter((item) => item !== value) : [...prev[key], value] }));
  };

  const handleResetFilters = () => {
    setPage(1);
    setSearchQuery("");
    if (productType === "drink") {
      setDrinkFilters(defaultDrinkFilters);
      return;
    }
    if (productType === "bar") {
      setBarFilters(defaultBarFilters);
      return;
    }
    if (productType === "yogurt") {
      setYogurtFilters(defaultYogurtFilters);
      return;
    }
    if (productType === "soymilk") {
      setSoymilkFilters(defaultSoymilkFilters);
      return;
    }
    if (productType === "powder") {
      setPowderFilters(defaultPowderFilters);
      return;
    }
    if (productType === "chicken") {
      setChickenFilters(defaultChickenFilters);
      return;
    }
    if (productType === "snack") {
      setSnackFilters(defaultSnackFilters);
      return;
    }
    setShakeFilters(defaultShakeFilters);
  };

  const handleSortChange = (newSort: SortOptionValue) => {
    if (newSort !== sort) {
      trackEvent("sort_change", {
        from_sort: sort,
        to_sort: newSort,
        category: productType,
        total_results: searched.length,
        search_query: searchQuery.trim() || undefined,
      });
    }

    setPage(1);
    setSort(newSort);
  };

  const handleSearchChange = (value: string) => {
    setPage(1);
    setSearchQuery(value);
  };

  const brandOptions = useMemo(
    () =>
      [...new Set(products.map((product) => product.brand).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, "ko"),
      ),
    [products],
  );
  const yogurtTypeOptions = useMemo(
    () =>
      productType === "yogurt"
        ? [...new Set(products.map((product) => getYogurtTypeCategory(product)).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, "ko"))
        : [],
    [productType, products],
  );
  const yogurtFlavorOptions = useMemo(
    () =>
      productType === "yogurt"
        ? [...new Set(products.map((product) => getYogurtFlavorCategory(product)).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, "ko"))
        : [],
    [productType, products],
  );

  const mobileSearchButton = (
    <button
      type="button"
      onClick={() => setMobileSearchOpen(true)}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#374151] transition-colors hover:bg-white/70 md:hidden"
      aria-label="검색 열기"
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </button>
  );

  const categoryTabs = (
    // 모바일은 정렬을 탭 아래 줄로 내려 카테고리 탭 6개가 한 줄에 다 보이게 한다(2026-11-04 Scott B안 시안).
    <div className="mt-2.5 flex flex-col gap-1.5 md:mt-3 md:flex-row md:items-center md:gap-2">
      <div className="min-w-0 md:flex-1">
        <CategoryTabs
          activeCategory={productType}
          counts={categoryCounts}
          stickyMobile={stickyTabs}
        />
      </div>
      <SortBar sort={sort} onSortChange={handleSortChange} showProteinPercentage={productType === "powder"} showChickenOptions={productType === "chicken"} showProteinPer100g={productType === "snack"} className="relative z-[31] shrink-0 self-end md:self-auto" />
    </div>
  );

  const desktopSearchSlot = (
    <SearchBar value={searchQuery} onChange={handleSearchChange} onCommit={handleSearchChange} compact />
  );

  const filterBox = (
    <div
      className="bg-transparent md:rounded-xl md:border md:border-[var(--border)] md:bg-[var(--filter-box-bg)]"
      style={{
        borderRadius: isDesktop ? "12px" : "0",
        padding: isDesktop ? "12px 14px" : "0",
      }}
    >
      <div>
        {productType === "drink" ? (
          <FilterSection
            productType="drink"
            filters={filters as DrinkFilters}
            onFilterToggle={handleDrinkFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
            drinkBrandOptions={brandOptions}
          />
        ) : productType === "bar" ? (
          <FilterSection
            productType="bar"
            filters={filters as BarFilters}
            onFilterToggle={handleBarFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
            barBrandOptions={brandOptions}
          />
        ) : productType === "yogurt" ? (
          <FilterSection
            productType="yogurt"
            filters={filters as YogurtFilters}
            onFilterToggle={handleYogurtFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
            yogurtBrandOptions={brandOptions}
            yogurtTypeOptions={yogurtTypeOptions}
            yogurtFlavorOptions={yogurtFlavorOptions}
          />
        ) : productType === "soymilk" ? (
          <FilterSection
            productType="soymilk"
            filters={filters as SoymilkFilters}
            onFilterToggle={handleSoymilkFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
            soymilkBrandOptions={brandOptions}
          />
        ) : productType === "powder" ? (
          <FilterSection
            productType="powder"
            filters={filters as PowderFilters}
            onFilterToggle={handlePowderFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
          />
        ) : productType === "chicken" ? (
          <FilterSection
            productType="chicken"
            filters={filters as ChickenFilters}
            onFilterToggle={handleChickenFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
          />
        ) : productType === "snack" ? (
          <FilterSection
            productType="snack"
            filters={filters as SnackFilters}
            onFilterToggle={handleSnackFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
          />
        ) : (
          <FilterSection
            productType="shake"
            filters={filters as ShakeFilters}
            onFilterToggle={handleShakeFilterToggle}
            onResetFilters={handleResetFilters}
            mobileToolbarSlot={mobileSearchButton}
            desktopSearchSlot={desktopSearchSlot}
            shakeBrandOptions={brandOptions}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      {tabsPlacement === "top" ? categoryTabs : null}

      <div style={{ marginTop: isDesktop ? "12px" : "4px" }}>
        {filterBox}

        <div>
          {productType !== "chicken" && productType !== "snack" ? <QuickCuration productType={productType} variant="inline" className="mt-1.5 mb-1 md:mt-2 md:mb-2" /> : null}

          {mobileSearchOpen ? (
        <div
          className="fixed inset-0 z-[120] bg-black/35 px-4 py-6 md:hidden"
          onClick={() => setMobileSearchOpen(false)}
        >
          <div
            className="mx-auto mt-16 max-w-[560px] rounded-2xl bg-white p-3 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                onCommit={handleSearchChange}
                autoFocus
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#374151] transition-colors hover:bg-[#f3f4f6]"
                aria-label="검색 닫기"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <p className="mt-2 px-1 text-xs text-[var(--foreground-muted)]">
              제품명, 브랜드, 맛, 유형으로 검색할 수 있습니다.
            </p>
          </div>
        </div>
      ) : null}

      {tabsPlacement === "before_grid" ? categoryTabs : null}

      {sorted.length !== products.length ? (
        <p className="mt-3 px-1 text-xs text-[var(--foreground-muted)]" aria-live="polite">
          {curationSlug && productType !== "chicken" && productType !== "snack" && getCurationDefinition(curationSlug)?.categories[productType]
            ? `'${getCurationDefinition(curationSlug)?.label}' 조건 · `
            : ""}
          조건에 맞는 제품 {sorted.length}개 (전체 {products.length}개)
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--background-card)] px-5 py-8 text-center">
          <p className="text-sm font-semibold text-[var(--foreground)]">표시할 제품이 없습니다.</p>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            {productType === "shake"
              ? "쉐이크 데이터가 아직 등록되지 않았습니다."
              : "검색어 또는 필터 조건을 조정해 다시 확인해보세요."}
          </p>
        </div>
      ) : (
        <>
          {/* 모바일에서만 mobileVisibleCount 이후 카드를 CSS로 숨긴다. 배열을 자르지 않고
              항상 전체를 렌더링해서, 서버가 보내는 첫 HTML에도 모든 제품 링크가 존재하도록 한다. */}
          <style>{`
            @media (max-width: 767px) {
              .product-grid[data-mobile-count="${mobileVisibleCount}"] > .product-card:nth-child(n+${mobileVisibleCount + 1}) {
                display: none;
              }
            }
          `}</style>
          <section
            className="product-grid mt-3 items-start bg-white"
            data-mobile-count={mobileVisibleCount}
            style={{ marginTop: isDesktop ? "12px" : "8px" }}
            aria-label="제품 목록"
          >
            {visible.map((product, idx) => (
              <ProductCard
                key={product.slug ?? `${product.brand}-${product.name}`}
                {...product}
                priority={idx < 4}
                productType={productType}
                analyticsSource={`category_${productType}`}
                analyticsPosition={idx + 1}
              />
            ))}
          </section>
        </>
      )}

      {productType === "bar" ? <ServingBasisNotice className="mt-4" /> : null}

          {!isDesktop && hasMore ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  trackEvent("load_more_click", {
                    category: productType,
                    visible_count: mobileVisibleCount,
                    total_results: sorted.length,
                    next_page: page + 1,
                    search_query: searchQuery.trim() || undefined,
                  });
                  setPage((current) => current + 1);
                }}
                className="rounded-full border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
              >
                더보기 ({sorted.length - mobileVisibleCount}개 남음)
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

// 브라우저의 현재 주소 검색어. 서버 렌더와 하이드레이션 첫 렌더에서는 null이라 둘이 같고, 그다음 렌더부터 실제 값을 읽는다.
const subscribeNothing = () => () => {};
const readLocationSearch = () => window.location.search;
const readNoSearchOnServer = () => null;

function ProductListWithFiltersResolved(props: ProductListWithFiltersProps) {
  const pathname = usePathname();
  const router = useRouter();
  // URL 파라미터·sessionStorage는 브라우저에서만 읽는다(2026-10-21). useSearchParams는 정적(캐시) 렌더링에서
  // Suspense 경계를 요구해 목록이 늦게 끼어들거나(CLS) 빈 목록으로 나갔다. 서버와 첫 화면은 기본 상태로 같게 그리고,
  // 적용할 상태(?sort·?q·?curation·이전 필터)가 있을 때만 마운트 후 목록을 다시 만든다.
  const search = useSyncExternalStore(subscribeNothing, readLocationSearch, readNoSearchOnServer);
  const urlParams = useMemo(() => (search === null ? null : new URLSearchParams(search)), [search]);
  const searchParams = useMemo(() => urlParams ?? new URLSearchParams(), [urlParams]);
  const resolvedCurationSlug =
    props.curationSlug ?? (searchParams.get("curation") || undefined);
  const storageKey = useMemo(
    () => `product-list-state:${pathname}:${props.productType}:${resolvedCurationSlug ?? "all"}`,
    [pathname, props.productType, resolvedCurationSlug],
  );
  const initialPersistedState = urlParams ? getPersistedFilterState(storageKey) : null;

  // URL params take priority over sessionStorage for sort and searchQuery
  const urlSort = normalizeSortValue(searchParams.get("sort") as SortOptionValue | null);
  const urlQuery = searchParams.get("q") ?? "";
  const mergedInitialState: Partial<PersistedFilterState> = {
    ...(initialPersistedState ?? {}),
    ...(searchParams.has("sort") ? { sort: urlSort } : {}),
    ...(searchParams.has("q") ? { searchQuery: urlQuery } : {}),
  };
  const needsRestore = Object.keys(mergedInitialState).length > 0;

  function updateUrlParams(sort: SortOptionValue, searchQuery: string) {
    const params = new URLSearchParams(window.location.search);
    if (sort && sort !== "recommended") {
      params.set("sort", sort);
    } else {
      params.delete("sort");
    }
    if (searchQuery) {
      params.set("q", searchQuery);
    } else {
      params.delete("q");
    }
    const newSearch = params.toString();
    const newUrl = newSearch ? `${pathname}?${newSearch}` : pathname;
    router.replace(newUrl, { scroll: false });
  }

  return (
    <ProductListWithFiltersInner
      key={needsRestore ? `${storageKey}:restored` : storageKey}
      {...props}
      curationSlug={resolvedCurationSlug}
      storageKey={storageKey}
      initialPersistedState={mergedInitialState}
      onUrlStateChange={updateUrlParams}
    />
  );
}

// Suspense로 감싸면 React가 목록을 별도 조각으로 늦게 흘려보내, 첫 화면에는 목록 자리가 비어 있다가
// 스크립트가 3,000px 넘는 목록을 끼워 넣으며 아래 FAQ·광고가 크게 밀렸다(/drinks CLS 0.88, 2026-10-21).
// 이 컴포넌트를 쓰는 페이지는 모두 force-dynamic이라 useSearchParams에 Suspense 경계가 필요 없다.
export default function ProductListWithFilters(props: ProductListWithFiltersProps) {
  return <ProductListWithFiltersResolved {...props} />;
}
