import type { CoupangLinkCategory } from "../lib/purchaseLinks";

export interface ProductCardProps {
  brand: string;
  name: string;
  capacity: string;
  variant?: string;
  tags: string[];
  proteinPerServing: number;
  calories?: number;
  sugar?: number;
  /** 라벨 표기가 숫자 하나가 아닐 때의 당류 표시(예: "1g 미만"). sugar는 정렬·필터용 상한값. */
  sugarLabel?: string;
  density: string;
  productUrl?: string;
  coupangUrl?: string;
  naverUrl?: string | null;
  officialUrl?: string | null;
  /** 제조사 공식몰에서 파는 것을 확인했고 쿠팡 링크는 없는 제품. 구매 칸에 공식몰 버튼을 보여준다. */
  officialOnly?: boolean;
  gradeTags?: string[];
  slug?: string;
  priority?: boolean;
  productType?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  yogurtType?: string;
  servingSizeG?: number;
  powderType?: "whey" | "isolate" | "plant" | "egg" | "blend" | "senior" | "gainer" | "meal";
  origin?: "domestic" | "overseas";
  sodium?: number;
  proteinPer100g?: number;
  chickenType?: "whole" | "steak" | "sausage" | "cube" | "ball" | "crispy" | "smoked" | "steamed" | "slice";
  storage?: "frozen" | "chilled" | "ambient";
  chickenContentPct?: number;
  setOnly?: boolean;
  snackType?: "chip" | "puff" | "cookie" | "cereal";
  nutritionBasis?: "per_unit" | "per_pack" | "per_serving" | "per_100g" | "unknown";
  purchaseLinkCategory?: CoupangLinkCategory | null;
  maxVisibleBadges?: number;
  fixedTitleLines?: 1 | 2;
  hideSupplementalBadges?: boolean;
  coupangOnly?: boolean;
  price?: number;
  cardVariant?: "category" | "related" | "ranking" | "recommend" | "compact";
  analyticsSource?: string;
  analyticsPosition?: number;
  awards?: ProductAward[];
}

export interface ProductAward {
  name: string;
  organization: string;
  rating?: string;
  year?: number;
  note?: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface NutritionDetailRow {
  label: string;
  value: string;
}

export interface NutritionPerBottle {
  caloriesKcal?: number;
  proteinG?: number;
  carbsG?: number;
  sugarsG?: number;
  fatG?: number;
  satFatG?: number;
  transFatG?: number;
  cholesterolMg?: number;
  sodiumMg?: number;
  fiberG?: number;
  calciumMg?: number;
  bcaaMg?: number;
  eaaMg?: number;
  arginineMg?: number;
}

export interface ProductDetailFields {
  slug: string;
  /** First registration in ProteinLab; not necessarily the market launch date. */
  createdAt?: string;
  productType?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  nutritionBasis?: "per_unit" | "per_pack" | "per_serving" | "per_100g" | "unknown";
  needsServingCheck?: boolean;
  servingCheckNote?: string;
  manufacturer?: string;
  flavor?: string;
  bcaa?: string;
  proteinSource?: string;
  fat?: number;
  sodium?: number;
  calorieDensity?: string;
  drinkType?: string;
  yogurtType?: string;
  soymilkType?: string;
  servingSizeG?: number;
  servingsPerContainer?: number;
  powderType?: "whey" | "isolate" | "plant" | "egg" | "blend" | "senior" | "gainer" | "meal";
  origin?: "domestic" | "overseas";
  _temp?: boolean;
  storageType?: string;
  lactoseFree?: boolean;
  gradeDescriptions?: [string, string, string];
  nutritionDetail?: NutritionDetailRow[];
  nutritionPerBottle?: NutritionPerBottle;
}

export type ProductDetailProps = ProductCardProps & ProductDetailFields;
