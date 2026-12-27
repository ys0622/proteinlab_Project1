import type { ProductDetailProps } from "../data/products";
import { hasNoPurchasableCoupangLink } from "./purchaseLinks";
import { isPlaceholderImage } from "./productImage";

/**
 * 비교 페이지 첫 화면의 '고르는 답'과 비교표 아래 '같은 종류 상위 3개'(2026-12-27 시안).
 * 모든 문구는 등록된 성분표 수치에서 만든다. 용량이 많이 섞인 묶음은 1개 기준 비교가 뜻이 없어 답을 만들지 않는다.
 */
type Criterion = {
  most: string;
  more: string;
  higher: boolean;
  unit: string;
  value: (p: ProductDetailProps) => number | null;
};

const CRITERIA: Criterion[] = [
  { most: "단백질 가장 많음", more: "단백질 더 많음", higher: true, unit: "g", value: (p) => p.proteinPerServing ?? null },
  { most: "당류 가장 적음", more: "당류 더 적음", higher: false, unit: "g", value: (p) => p.sugar ?? null },
  { most: "열량 가장 낮음", more: "열량 더 낮음", higher: false, unit: "kcal", value: (p) => p.calories ?? null },
];

const round1 = (n: number) => Math.round(n * 10) / 10;

/** 요거트는 컵과 대용량 통이 섞여 있어 1개 기준 비교가 뜻이 없다. 한 번에 먹는 크기(200g 이하)만 견준다. */
const SINGLE_YOGURT_MAX = 200;
const sizeOf = (p: ProductDetailProps) => Number.parseFloat(String(p.capacity ?? "")) || 0;
const isLargeYogurt = (p: ProductDetailProps) => p.productType === "yogurt" && !(sizeOf(p) > 0 && sizeOf(p) <= SINGLE_YOGURT_MAX);

export interface ComparePick {
  product: ProductDetailProps;
  /** 예: "단백질 가장 많음 29g", 같은 값이 여럿이면 "단백질 가장 많음 29g(공동 2종)" */
  reasons: string[];
}

export function getComparePicks(products: ProductDetailProps[]): ComparePick[] {
  if (products.length < 2 || products.some(isLargeYogurt)) return [];
  const proteins = products.map((p) => p.proteinPerServing ?? 0);
  if (Math.min(...proteins) <= 0 || Math.max(...proteins) > Math.min(...proteins) * 3) return [];
  const picks = new Map<string, ComparePick>();
  for (const c of CRITERIA) {
    const values = products.map(c.value);
    if (values.some((v) => v == null)) continue;
    const best = c.higher ? Math.max(...(values as number[])) : Math.min(...(values as number[]));
    const winners = products.filter((_, i) => values[i] === best);
    if (winners.length === products.length) continue;
    // 공동 1위면 이미 고른 제품 → 쿠팡에서 살 수 있는 제품 순으로 하나만 보인다.
    const winner =
      winners.find((p) => picks.has(p.slug)) ??
      winners.find((p) => !hasNoPurchasableCoupangLink(p.coupangUrl, p.slug)) ??
      winners[0];
    const reason = `${products.length === 2 ? c.more : c.most} ${round1(best)}${c.unit}${winners.length > 1 ? `(공동 ${winners.length}종)` : ""}`;
    const pick = picks.get(winner.slug) ?? { product: winner, reasons: [] };
    pick.reasons.push(reason);
    picks.set(winner.slug, pick);
  }
  return [...picks.values()];
}

/** 같은 카테고리(음료는 밀크형·워터형까지)에서 100kcal당 단백질이 많은 제품 3개. 비교 중인 제품은 빼고 브랜드마다 하나만. */
export function getSameTypeTop(products: ProductDetailProps[], all: ProductDetailProps[], limit = 3) {
  const [base] = products;
  if (!base || products.some((p) => p.productType !== base.productType)) return null;
  const sameDrinkType = products.every((p) => p.drinkType === base.drinkType);
  const pool = all.filter(
    (p) =>
      p.productType === base.productType &&
      !isLargeYogurt(p) &&
      (!sameDrinkType || p.drinkType === base.drinkType) &&
      (p.proteinPerServing ?? 0) > 0 &&
      (p.calories ?? 0) > 0,
  );
  const compared = new Set(products.map((p) => p.slug));
  const brands = new Set<string>();
  const items = pool
    .filter((p) => !compared.has(p.slug) && !hasNoPurchasableCoupangLink(p.coupangUrl, p.slug) && !isPlaceholderImage(p.slug))
    .sort((a, b) => (b.proteinPerServing as number) / (b.calories as number) - (a.proteinPerServing as number) / (a.calories as number))
    .filter((p) => !brands.has(p.brand) && brands.add(p.brand))
    .slice(0, limit);
  return items.length === limit ? { items, total: pool.length, drinkType: sameDrinkType ? base.drinkType : undefined } : null;
}