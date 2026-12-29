import type { ProductDetailProps } from "../data/products";

export function getCapacityMl(product: { capacity: string }): number {
  const match = product.capacity.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export function getProteinSourceCategory(product: ProductDetailProps): "식물성" | "유청" | "혼합" {
  if (product.proteinSource === "식물성") return "식물성";

  const haystack = [product.proteinSource, product.name, ...(product.tags ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/식물성|비건|soy|pea|oat/.test(haystack)) return "식물성";
  if (product.proteinSource === "유청" || product.drinkType === "파우더") return "유청";
  return "혼합";
}

export function getTasteCategory(
  product: ProductDetailProps,
): "고소/견과" | "과일맛" | "바나나/바닐라" | "초콜릿/케이크" | "커피" | "기타" {
  const haystack = [product.name, product.flavor].filter(Boolean).join(" ").toLowerCase();

  if (/초코|초콜릿|케이크|쿠키/.test(haystack)) return "초콜릿/케이크";
  if (/커피|모카|라떼|에스프레소/.test(haystack)) return "커피";
  if (/바나나|바닐라/.test(haystack)) return "바나나/바닐라";
  if (/딸기|베리|복숭아|사과|감귤|망고|포도|블루베리/.test(haystack)) return "과일맛";
  if (/고소|견과|곡물|귀리|참깨|검은깨|흑임자|검은콩|미숫가루|인절미|유자|치즈넛/.test(haystack)) return "고소/견과";
  return "기타";
}

export type VolumeRange = "200mL 이하" | "200~300mL" | "300~400mL" | "400mL 이상";

export function getVolumeRange(product: { capacity: string }): VolumeRange {
  const ml = getCapacityMl(product);
  if (ml <= 200) return "200mL 이하";
  if (ml <= 300) return "200~300mL";
  if (ml <= 400) return "300~400mL";
  return "400mL 이상";
}

export type ProteinRange =
  | "초고단백(40g 이상)"
  | "고단백(20g 이상)"
  | "일반단백(20g 미만)";

export function getProteinRange(product: { proteinPerServing: number }): ProteinRange {
  if (product.proteinPerServing >= 40) return "초고단백(40g 이상)";
  if (product.proteinPerServing >= 20) return "고단백(20g 이상)";
  return "일반단백(20g 미만)";
}

export type ProteinRangeBar =
  | "고단백(20g 이상)"
  | "중간단백(15~20g)"
  | "일반단백(15g 미만)";

export function getProteinRangeBar(product: { proteinPerServing: number }): ProteinRangeBar {
  if (product.proteinPerServing >= 20) return "고단백(20g 이상)";
  if (product.proteinPerServing >= 15) return "중간단백(15~20g)";
  return "일반단백(15g 미만)";
}

export type SugarRangeBar = "당류 0g" | "저당(5g 미만)" | "보통당(5~10g)" | "고당(10g 이상)";

export function getSugarRangeBar(product: { sugar?: number }): SugarRangeBar {
  const sugar = product.sugar ?? 0;
  if (sugar <= 0) return "당류 0g";
  if (sugar < 5) return "저당(5g 미만)";
  if (sugar <= 10) return "보통당(5~10g)";
  return "고당(10g 이상)";
}

export type WeightRangeBar = "50g 이하" | "50~60g" | "60g 이상";

export function getBarWeightRange(product: { capacity: string }): WeightRangeBar {
  const weight = getCapacityMl(product);
  if (weight <= 50) return "50g 이하";
  if (weight < 60) return "50~60g";
  return "60g 이상";
}

export type YogurtProteinRange =
  | "고단백(15g 이상)"
  | "중간단백(10~15g)"
  | "일반단백(10g 미만)";

export type YogurtSugarRange = "당류 0g" | "저당(5g 미만)" | "보통당(5~10g)" | "고당(10g 이상)";

export function getYogurtProteinRange(product: { proteinPerServing: number }): YogurtProteinRange {
  if (product.proteinPerServing >= 15) return "고단백(15g 이상)";
  if (product.proteinPerServing >= 10) return "중간단백(10~15g)";
  return "일반단백(10g 미만)";
}

export function getYogurtSugarRange(product: { sugar?: number }): YogurtSugarRange {
  const sugar = product.sugar ?? 0;
  if (sugar <= 0) return "당류 0g";
  if (sugar < 5) return "저당(5g 미만)";
  if (sugar <= 10) return "보통당(5~10g)";
  return "고당(10g 이상)";
}

export function getYogurtFlavorCategory(product: ProductDetailProps): string {
  return product.flavor?.trim() || "기타";
}

export function getYogurtTypeCategory(product: ProductDetailProps): string {
  return product.yogurtType?.trim() || "Protein yogurt";
}

export type ShakeFlavorCategory =
  | "초콜릿/디저트"
  | "커피"
  | "곡물/미숫가루"
  | "말차/차"
  | "과일"
  | "고소/견과"
  | "기타";

export function getShakeFlavorCategory(product: ProductDetailProps): ShakeFlavorCategory {
  const haystack = [product.name, product.flavor].filter(Boolean).join(" ").toLowerCase();

  if (/초코|초콜릿|쿠키|케이크|브라우니|헤이즐넛/.test(haystack)) return "초콜릿/디저트";
  if (/커피|모카|라떼|에스프레소|돌체/.test(haystack)) return "커피";
  if (/미숫|곡물|시리얼|인절미|옥수수|콘|soboro|17곡/.test(haystack)) return "곡물/미숫가루";
  if (/말차|녹차|얼그레이|밀크티|tea/.test(haystack)) return "말차/차";
  if (/딸기|베리|바나나|멜론|복숭아|망고/.test(haystack)) return "과일";
  if (/참깨|흑임자|검은콩|서리태|피스타치오|땅콩|견과/.test(haystack)) return "고소/견과";
  return "기타";
}

export type ShakeFiberRange = "식이섬유 높음(5g 이상)" | "식이섬유 보통(3~5g)" | "식이섬유 낮음(3g 미만)";

export function getShakeFiberRange(product: ProductDetailProps): ShakeFiberRange {
  const fiber = product.nutritionPerBottle?.fiberG ?? 0;
  if (fiber >= 5) return "식이섬유 높음(5g 이상)";
  if (fiber >= 3) return "식이섬유 보통(3~5g)";
  return "식이섬유 낮음(3g 미만)";
}

export type ShakeUseCase = "운동보충형" | "식사대용형" | "저당형";

export function getShakeUseCase(product: ProductDetailProps): ShakeUseCase[] {
  const useCases: ShakeUseCase[] = [];
  const calories = product.calories ?? 0;
  const sugar = product.sugar ?? 0;
  const fiber = product.nutritionPerBottle?.fiberG ?? 0;

  if (product.proteinPerServing >= 20) {
    useCases.push("운동보충형");
  }
  if (calories >= 150 && product.proteinPerServing >= 15 && fiber >= 4) {
    useCases.push("식사대용형");
  }
  if (sugar <= 3) {
    useCases.push("저당형");
  }

  return useCases;
}

export type SoymilkProteinRange = "고단백(11g 이상)" | "단백질 강화(8~10g)" | "일반(5~7g)";
export type SoymilkTier = "고단백" | "단백질 강화" | "일반";

// 11g = 1일 영양성분 기준치(55g)의 20%. 등록 기준은 1팩 5g 이상.
export function getSoymilkTier(product: { proteinPerServing: number }): SoymilkTier {
  if (product.proteinPerServing >= 11) return "고단백";
  if (product.proteinPerServing >= 8) return "단백질 강화";
  return "일반";
}
export type SoymilkSugarRange = "저당(3g 미만)" | "보통당(3~6g)" | "고당(6g 이상)";

export function getSoymilkProteinRange(product: { proteinPerServing: number }): SoymilkProteinRange {
  const tier = getSoymilkTier(product);
  if (tier === "고단백") return "고단백(11g 이상)";
  if (tier === "단백질 강화") return "단백질 강화(8~10g)";
  return "일반(5~7g)";
}

export function getSoymilkSugarRange(product: { sugar?: number }): SoymilkSugarRange {
  const sugar = product.sugar ?? 0;
  if (sugar < 3) return "저당(3g 미만)";
  if (sugar <= 6) return "보통당(3~6g)";
  return "고당(6g 이상)";
}

export function getSoymilkFlavorCategory(product: ProductDetailProps): string {
  const haystack = [product.name, product.flavor].filter(Boolean).join(" ");
  if (/초코|초콜릿/.test(haystack)) return "초코";
  // 약콩(쥐눈이콩)도 검은콩이다. 흑임자·미숫가루·○○곡은 플레인이 아니라 기타로 둔다(2026-11-05).
  if (/검은콩|서리태|약콩/.test(haystack)) return "검은콩";
  if (/아몬드|잣|견과|땅콩/.test(haystack)) return "견과";
  if (/렌틸|곡물|흑임자|미숫가루|\d+곡/.test(haystack)) return "기타";
  return "플레인";
}

export interface SoymilkFilters {
  brand: string[];
  protein: string[];
  sugar: string[];
  flavor: string[];
}

export const defaultSoymilkFilters: SoymilkFilters = {
  brand: [],
  protein: [],
  sugar: [],
  flavor: [],
};

export function filterSoymilkProducts(
  products: ProductDetailProps[],
  filters: SoymilkFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "soymilk") return false;
    if (filters.brand.length > 0 && !filters.brand.includes(product.brand)) return false;
    if (filters.protein.length > 0 && !filters.protein.includes(getSoymilkProteinRange(product))) return false;
    if (filters.sugar.length > 0 && !filters.sugar.includes(getSoymilkSugarRange(product))) return false;
    if (filters.flavor.length > 0 && !filters.flavor.includes(getSoymilkFlavorCategory(product))) return false;
    return true;
  });
}

export const POWDER_TYPE_LABELS = {
  whey: "웨이",
  isolate: "아이솔레이트(WPI)",
  plant: "식물성",
  egg: "난백(계란)",
  blend: "혼합",
  senior: "시니어",
  gainer: "게이너",
  meal: "식사대용",
} as const;

export function getPowderProteinPercentage(product: ProductDetailProps): number {
  if (!product.servingSizeG || product.servingSizeG <= 0) return 0;
  return (product.proteinPerServing / product.servingSizeG) * 100;
}

export interface PowderFilters {
  powderType: string[];
  origin: string[];
}

export const defaultPowderFilters: PowderFilters = {
  powderType: [],
  origin: [],
};

export function filterPowderProducts(
  products: ProductDetailProps[],
  filters: PowderFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "powder") return false;
    const typeLabel = product.powderType ? POWDER_TYPE_LABELS[product.powderType] : "";
    const originLabel = product.origin === "overseas" ? "해외 직구" : "국내";
    if (filters.powderType.length > 0 && !filters.powderType.includes(typeLabel)) return false;
    if (filters.origin.length > 0 && !filters.origin.includes(originLabel)) return false;
    return true;
  });
}

export const CHICKEN_TYPE_LABELS = {
  whole: "통살",
  steak: "스테이크",
  sausage: "소시지",
  cube: "큐브",
  ball: "볼",
  crispy: "크리스피",
  smoked: "훈제",
  steamed: "스팀",
  slice: "슬라이스",
} as const;

export const CHICKEN_STORAGE_LABELS = {
  frozen: "냉동",
  chilled: "냉장",
  ambient: "실온",
} as const;

export interface ChickenFilters {
  chickenType: string[];
  storage: string[];
}

export const defaultChickenFilters: ChickenFilters = { chickenType: [], storage: [] };

export function filterChickenProducts(products: ProductDetailProps[], filters: ChickenFilters): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "chicken") return false;
    const typeLabel = product.chickenType ? CHICKEN_TYPE_LABELS[product.chickenType] : "";
    const storageLabel = product.storage ? CHICKEN_STORAGE_LABELS[product.storage] : "";
    if (filters.chickenType.length && !filters.chickenType.includes(typeLabel)) return false;
    if (filters.storage.length && !filters.storage.includes(storageLabel)) return false;
    return true;
  });
}

export const SNACK_TYPE_LABELS = {
  chip: "칩·크래커",
  puff: "퍼프·볼",
  cookie: "쿠키·웨하스",
  cereal: "시리얼·그래놀라",
} as const;

export interface SnackFilters {
  snackType: string[];
}

export const defaultSnackFilters: SnackFilters = { snackType: [] };

export function filterSnackProducts(products: ProductDetailProps[], filters: SnackFilters): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "snack") return false;
    const typeLabel = product.snackType ? SNACK_TYPE_LABELS[product.snackType] : "";
    return filters.snackType.length === 0 || filters.snackType.includes(typeLabel);
  });
}

export interface DrinkFilters {
  brand: string[];
  protein: string[];
  source: string[];
  taste: string[];
  volume: string[];
}

export const defaultDrinkFilters: DrinkFilters = {
  brand: [],
  protein: [],
  source: [],
  taste: [],
  volume: [],
};

export function filterDrinkProducts(
  products: ProductDetailProps[],
  filters: DrinkFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "drink") return false;
    if (filters.brand.length > 0 && !filters.brand.includes(product.brand)) return false;
    if (filters.protein.length > 0 && !filters.protein.includes(getProteinRange(product))) return false;
    if (filters.source.length > 0 && !filters.source.includes(getProteinSourceCategory(product))) return false;
    if (filters.taste.length > 0 && !filters.taste.includes(getTasteCategory(product))) return false;
    if (filters.volume.length > 0 && !filters.volume.includes(getVolumeRange(product))) return false;
    return true;
  });
}

export interface BarFilters {
  brand: string[];
  protein: string[];
  sugar: string[];
  weight: string[];
}

export const defaultBarFilters: BarFilters = {
  brand: [],
  protein: [],
  sugar: [],
  weight: [],
};

export function filterBarProducts(
  products: ProductDetailProps[],
  filters: BarFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "bar") return false;
    if (filters.brand.length > 0 && !filters.brand.includes(product.brand)) return false;
    if (filters.protein.length > 0 && !filters.protein.includes(getProteinRangeBar(product))) return false;
    if (filters.sugar.length > 0 && !filters.sugar.includes(getSugarRangeBar(product))) return false;
    if (filters.weight.length > 0 && !filters.weight.includes(getBarWeightRange(product))) return false;
    return true;
  });
}

export interface YogurtFilters {
  brand: string[];
  protein: string[];
  sugar: string[];
  yogurtType: string[];
  flavor: string[];
}

export interface ShakeFilters {
  brand: string[];
  protein: string[];
  sugar: string[];
  useCase: string[];
  fiber: string[];
  taste: string[];
}

export const defaultYogurtFilters: YogurtFilters = {
  brand: [],
  protein: [],
  sugar: [],
  yogurtType: [],
  flavor: [],
};

export const defaultShakeFilters: ShakeFilters = {
  brand: [],
  protein: [],
  sugar: [],
  useCase: [],
  fiber: [],
  taste: [],
};

export function filterYogurtProducts(
  products: ProductDetailProps[],
  filters: YogurtFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "yogurt") return false;
    if (filters.brand.length > 0 && !filters.brand.includes(product.brand)) return false;
    if (filters.protein.length > 0 && !filters.protein.includes(getYogurtProteinRange(product))) return false;
    if (filters.sugar.length > 0 && !filters.sugar.includes(getYogurtSugarRange(product))) return false;
    if (filters.yogurtType.length > 0 && !filters.yogurtType.includes(getYogurtTypeCategory(product))) return false;
    if (filters.flavor.length > 0 && !filters.flavor.includes(getYogurtFlavorCategory(product))) return false;
    return true;
  });
}

export function filterShakeProducts(
  products: ProductDetailProps[],
  filters: ShakeFilters,
): ProductDetailProps[] {
  return products.filter((product) => {
    if (product.productType !== "shake") return false;
    if (filters.brand.length > 0 && !filters.brand.includes(product.brand)) return false;
    if (filters.protein.length > 0 && !filters.protein.includes(getProteinRangeBar(product))) return false;
    if (filters.sugar.length > 0 && !filters.sugar.includes(getSugarRangeBar(product))) return false;
    if (filters.useCase.length > 0 && !filters.useCase.some((selected) => getShakeUseCase(product).includes(selected as ShakeUseCase))) return false;
    if (filters.fiber.length > 0 && !filters.fiber.includes(getShakeFiberRange(product))) return false;
    if (filters.taste.length > 0 && !filters.taste.includes(getShakeFlavorCategory(product))) return false;
    return true;
  });
}
