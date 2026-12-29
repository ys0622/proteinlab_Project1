import { NextResponse } from "next/server";
import type { ProductDetailProps } from "../../data/products";
import { getDensityValue, getDietScore, getPerformanceScore } from "../../lib/gradeCalculation";
import { getProductImageUrl } from "../../lib/productImage";
import { getProductsByCategoryAsync } from "../../lib/productData";
import { getPowderProteinPercentage } from "../../lib/productFilters";
import { hasNoPurchasableCoupangLink } from "../../lib/purchaseLinks";
import { isComparableServing } from "../../lib/servingScope";
import { isProteinSnackBar } from "../../lib/categories";

interface RecommendRequest {
  category: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder";
  purpose: string;
  priority: "protein" | "low_sugar" | "low_calorie" | "density" | "";
  conditions: string[];
}

interface ScoredProduct {
  product: ProductDetailProps;
  score: number;
  reason: string;
}

function getSubtypeKey(product: ProductDetailProps) {
  if (product.productType === "powder") {
    return `powder-${product.powderType ?? "default"}`;
  }

  if (product.productType === "yogurt") {
    if (isGreekYogurt(product)) return "yogurt-greek";
    if (isDrinkingYogurt(product)) return "yogurt-drinking";
    if (isBulkYogurt(product)) return "yogurt-bulk";
    return "yogurt-default";
  }

  if (product.productType === "bar") {
    const tagText = (product.tags ?? []).join(" ").toLowerCase();
    if (tagText.includes("meal") || product.calories && product.calories >= 200) return "bar-meal";
    if ((product.sugar ?? 0) <= 5) return "bar-low-sugar";
    return "bar-default";
  }

  if (product.productType === "soymilk") {
    if ((product.sugar ?? 0) < 3) return "soymilk-low-sugar";
    if (/검은콩|서리태/.test(`${product.name} ${product.flavor ?? ""}`)) return "soymilk-blackbean";
    return "soymilk-default";
  }

  if (product.productType === "shake") {
    const fiber = product.nutritionPerBottle?.fiberG ?? 0;
    if (product.proteinPerServing >= 20 && getDensityValue(product) >= 14) return "shake-performance";
    if ((product.calories ?? 0) >= 150 && product.proteinPerServing >= 15 && fiber >= 4) return "shake-meal";
    if ((product.sugar ?? 0) <= 3) return "shake-low-sugar";
    return "shake-default";
  }

  const drinkType = (product.drinkType ?? "").toLowerCase();
  if (drinkType.includes("water") || drinkType.includes("워터")) return "drink-water";
  if ((product.sugar ?? 0) <= 2) return "drink-low-sugar";
  return "drink-default";
}

function selectTopProductsWithDiversity(
  scored: ScoredProduct[],
  limit: number,
  category: RecommendRequest["category"],
) {
  const remaining = [...scored];
  const selected: ScoredProduct[] = [];
  const brandCounts = new Map<string, number>();
  const subtypeCounts = new Map<string, number>();

  while (remaining.length > 0 && selected.length < limit) {
    let bestIndex = 0;
    let bestAdjustedScore = Number.NEGATIVE_INFINITY;

    remaining.forEach((item, index) => {
      const brandKey = item.product.brand;
      const subtypeKey = getSubtypeKey(item.product);
      const brandPenalty = (brandCounts.get(brandKey) ?? 0) * 12;
      const subtypePenalty = (subtypeCounts.get(subtypeKey) ?? 0) * (category === "yogurt" ? 10 : 8);
      const adjustedScore = item.score - brandPenalty - subtypePenalty;

      if (adjustedScore > bestAdjustedScore) {
        bestAdjustedScore = adjustedScore;
        bestIndex = index;
      }
    });

    const [picked] = remaining.splice(bestIndex, 1);
    if (!picked) break;

    selected.push(picked);
    brandCounts.set(picked.product.brand, (brandCounts.get(picked.product.brand) ?? 0) + 1);
    const subtypeKey = getSubtypeKey(picked.product);
    subtypeCounts.set(subtypeKey, (subtypeCounts.get(subtypeKey) ?? 0) + 1);
  }

  return selected;
}

function filterIfEnough(
  products: ProductDetailProps[],
  predicate: (product: ProductDetailProps) => boolean,
  minimum = 3,
) {
  const filtered = products.filter(predicate);
  return filtered.length >= minimum ? filtered : products;
}

function applyConditionPrefilters(products: ProductDetailProps[], req: RecommendRequest) {
  let filtered = [...products];

  if (req.category === "drink") {
    if (req.conditions.includes("highpro")) {
      filtered = filterIfEnough(filtered, (product) => product.proteinPerServing >= 20);
    }
    if (req.conditions.includes("lowsugar")) {
      filtered = filterIfEnough(filtered, (product) => (product.sugar ?? 0) <= 2, 5);
    }
    if (req.conditions.includes("lowcal")) {
      filtered = filterIfEnough(filtered, (product) => (product.calories ?? 999) <= 150, 5);
    }
  }

  if (req.category === "bar") {
    if (req.conditions.includes("meal")) {
      filtered = filterIfEnough(
        filtered,
        (product) => (product.calories ?? 0) >= 170 && product.proteinPerServing >= 10,
      );
    }
    if (req.conditions.includes("highpro")) {
      filtered = filterIfEnough(filtered, (product) => product.proteinPerServing >= 12);
    }
    if (req.conditions.includes("lowsugar")) {
      filtered = filterIfEnough(
        filtered,
        (product) => (product.sugar ?? 0) <= 5 && product.proteinPerServing >= 8,
        5,
      );
    }
  }

  if (req.category === "yogurt") {
    if (req.conditions.includes("greek")) {
      filtered = filterIfEnough(filtered, (product) => isGreekYogurt(product));
    }
    if (req.conditions.includes("drinking")) {
      filtered = filterIfEnough(filtered, (product) => isDrinkingYogurt(product));
    }
    if (req.conditions.includes("bulk")) {
      filtered = filterIfEnough(filtered, (product) => isBulkYogurt(product));
    }
    if (req.conditions.includes("highpro")) {
      filtered = filterIfEnough(filtered, (product) => product.proteinPerServing >= 10);
    }
    if (req.conditions.includes("lowsugar")) {
      filtered = filterIfEnough(filtered, (product) => (product.sugar ?? 0) <= 5, 5);
    }
  }

  if (req.category === "shake") {
    if (req.conditions.includes("highpro")) {
      filtered = filterIfEnough(filtered, (product) => product.proteinPerServing >= 20);
    }
    if (req.conditions.includes("lowsugar")) {
      filtered = filterIfEnough(filtered, (product) => (product.sugar ?? 0) <= 3, 5);
    }
    if (req.conditions.includes("meal")) {
      filtered = filterIfEnough(
        filtered,
        (product) =>
          (product.calories ?? 0) >= 150 &&
          product.proteinPerServing >= 15 &&
          (product.nutritionPerBottle?.fiberG ?? 0) >= 4,
      );
    }
    if (req.conditions.includes("fiber")) {
      filtered = filterIfEnough(filtered, (product) => (product.nutritionPerBottle?.fiberG ?? 0) >= 5, 5);
    }
  }

  if (req.category === "soymilk") {
    if (req.conditions.includes("highpro")) {
      filtered = filterIfEnough(filtered, (product) => product.proteinPerServing >= 11);
    }
    if (req.conditions.includes("lowsugar")) {
      filtered = filterIfEnough(filtered, (product) => (product.sugar ?? 999) < 3, 3);
    }
    if (req.conditions.includes("lowcal")) {
      filtered = filterIfEnough(filtered, (product) => (product.calories ?? 999) <= 100, 3);
    }
    if (req.conditions.includes("blackbean")) {
      filtered = filterIfEnough(filtered, (product) => /검은콩|서리태/.test(`${product.name} ${product.flavor ?? ""}`), 2);
    }
  }

  if (req.category === "powder") {
    if (req.purpose === "meal_senior") {
      filtered = filtered.filter(
        (product) => product.powderType === "meal" || product.powderType === "senior",
      );
    }
    if (req.purpose === "gainer") {
      filtered = filtered.filter((product) => product.powderType === "gainer");
    }
    if (req.conditions.includes("low_lactose")) {
      // 라벨에 '락토프리'로 표시된 제품(셀렉스 락토프리 등)도 유당 부담이 적은 쪽에 넣는다.
      filtered = filtered.filter(
        (product) =>
          product.powderType === "isolate" ||
          product.powderType === "plant" ||
          product.powderType === "egg" ||
          /락토프리|lactose/i.test(`${product.name} ${product.flavor ?? ""}`),
      );
    }
    if (req.conditions.includes("plant_only")) {
      filtered = filtered.filter((product) => product.powderType === "plant");
    }
    if (req.conditions.includes("sugar_0_1")) {
      filtered = filtered.filter(
        (product) => typeof product.sugar === "number" && product.sugar <= 1,
      );
    }
  }

  return filtered;
}

function isGreekYogurt(product: ProductDetailProps) {
  const text = [product.name, product.yogurtType, product.flavor].filter(Boolean).join(" ").toLowerCase();
  return text.includes("그릭") || text.includes("greek") || text.includes("skyr") || text.includes("아이슬란딕");
}

function isDrinkingYogurt(product: ProductDetailProps) {
  const text = [product.name, product.capacity].filter(Boolean).join(" ").toLowerCase();
  return text.includes("드링크") || text.includes("drink") || text.includes("ml");
}

function isBulkYogurt(product: ProductDetailProps) {
  const capacityText = product.capacity.toLowerCase();
  const match = capacityText.match(/([\d.]+)/);
  const amount = match ? Number(match[1]) : 0;
  return amount >= 400 && !capacityText.includes("ml");
}

function buildReason(reasons: string[], fallback: string) {
  const uniqueReasons = [...new Set(reasons)].slice(0, 2);
  const content = uniqueReasons.length > 0 ? uniqueReasons.join(". ") : fallback;
  return `${content}.`;
}

function applyPriorityScore(item: ScoredProduct, priority: RecommendRequest["priority"]): ScoredProduct {
  const protein = item.product.proteinPerServing ?? 0;
  const calories = item.product.calories ?? 300;
  const sugar = item.product.sugar ?? 30;
  const density = getDensityValue(item.product);

  if (priority === "protein") {
    return { ...item, score: item.score + protein * 2, reason: `${item.reason} 단백질 함량을 우선으로 반영했습니다.` };
  }
  if (priority === "low_sugar") {
    return { ...item, score: item.score + Math.max(0, 30 - sugar) * 2, reason: `${item.reason} 당류 부담이 낮은 제품을 우선으로 반영했습니다.` };
  }
  if (priority === "low_calorie") {
    return { ...item, score: item.score + Math.max(0, 300 - calories), reason: `${item.reason} 칼로리 부담이 낮은 제품을 우선으로 반영했습니다.` };
  }
  if (priority === "density") {
    const densityScore = item.product.productType === "powder"
      ? getPowderProteinPercentage(item.product)
      : density;
    const densityLabel = item.product.productType === "powder" ? "단백질 함량 비율" : "단백질 밀도";
    return { ...item, score: item.score + densityScore * 8, reason: `${item.reason} ${densityLabel}을 우선으로 반영했습니다.` };
  }

  return item;
}

function scoreDrinkProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];
  const density = getDensityValue(product);
  const diet = getDietScore(product);
  const performance = getPerformanceScore(product);
  const protein = product.proteinPerServing;
  const calories = product.calories ?? 150;
  const sugar = product.sugar ?? 0;

  if (req.purpose === "muscle") {
    score += protein * 3 + performance * 2;
    if (protein >= 25) reasons.push("고단백으로 근성장 목적에 잘 맞습니다");
  } else if (req.purpose === "diet") {
    score += (300 - diet) * 2 + (200 - calories) * 1.5;
    if (sugar <= 2) reasons.push("당류가 낮아 다이어트용으로 보기 좋습니다");
    if (calories <= 120) reasons.push("저칼로리로 부담이 적습니다");
  } else if (req.purpose === "daily") {
    score += protein * 2 + density * 10 + (200 - calories);
    if (protein >= 20 && calories <= 150) reasons.push("일상 보충용으로 균형이 좋습니다");
  } else if (req.purpose === "recovery") {
    score += performance * 3 + protein * 2;
    if (protein >= 20) reasons.push("운동 후 회복용 단백질 보충에 적합합니다");
  }

  for (const condition of req.conditions) {
    if (condition === "lowcal" && calories <= 150) {
      score += 25;
      reasons.push("150kcal 이하 저칼로리입니다");
    }
    if (condition === "highpro" && protein >= 20) {
      score += 25;
      reasons.push("20g 이상 고단백 음료입니다");
    }
    if (
      condition === "vegan" &&
      (product.proteinSource?.includes("식물성") ||
        product.proteinSource?.includes("대두") ||
        product.proteinSource?.includes("완두"))
    ) {
      score += 30;
      reasons.push("식물성 단백질 급원입니다");
    }
    if (condition === "lowsugar" && sugar <= 2) {
      score += 25;
      reasons.push("당류 2g 이하 저당 제품입니다");
    }
    if (condition === "taste") {
      score += 5;
    }
    if (condition === "density") {
      score += density * 5;
      if (density >= 8) reasons.push("단백질 밀도가 높아 효율적인 섭취가 가능합니다");
    }
  }

  return {
    product,
    score,
    reason: buildReason(reasons, density >= 8 ? "단백질 밀도가 높아 효율적인 섭취가 가능합니다" : "칼로리와 영양 구성이 균형적입니다"),
  };
}

function scoreBarProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];
  const density = getDensityValue(product);
  const diet = getDietScore(product);
  const performance = getPerformanceScore(product);
  const protein = product.proteinPerServing;
  const calories = product.calories ?? 220;
  const sugar = product.sugar ?? 0;

  if (req.purpose === "muscle") {
    score += protein * 3 + performance * 1.8;
    if (protein >= 15) reasons.push("단백질 함량이 높아 운동 보충용으로 적합합니다");
  } else if (req.purpose === "diet") {
    score += (320 - diet) * 2 + (240 - calories);
    if (sugar <= 5) reasons.push("당류 부담이 낮아 간식형으로 보기 좋습니다");
  } else if (req.purpose === "daily") {
    score += protein * 2 + density * 10 + (260 - calories);
    reasons.push("간편하게 챙기기 쉬운 바 타입입니다");
  } else if (req.purpose === "recovery") {
    score += performance * 2.4 + protein * 2;
    if (protein >= 12) reasons.push("운동 후 보충용 단백질 바로 무난합니다");
  }

  for (const condition of req.conditions) {
    if (condition === "highpro" && protein >= 11) {
      score += 24;
      reasons.push("12g 이상 단백질을 담고 있습니다");
    }
    if (condition === "meal" && calories >= 180) {
      score += 18;
      reasons.push("포만감 있는 식사 보완형에 가깝습니다");
    }
    if (
      condition === "vegan" &&
      (product.proteinSource?.includes("식물성") ||
        product.proteinSource?.includes("대두") ||
        product.proteinSource?.includes("완두"))
    ) {
      score += 30;
      reasons.push("식물성 단백질 급원입니다");
    }
    if (condition === "lowsugar" && sugar <= 5) {
      score += 24;
      reasons.push("당류 5g 이하로 비교적 낮습니다");
    }
    if (condition === "taste") {
      score += 5;
    }
    if (condition === "density") {
      score += density * 5;
      if (density >= 6) reasons.push("칼로리 대비 단백질 효율이 좋습니다");
    }
  }

  return {
    product,
    score,
    reason: buildReason(reasons, protein >= 12 ? "단백질 보충용으로 보기 좋은 기본 구성을 갖췄습니다" : "간편한 스낵형 보충 제품으로 무난합니다"),
  };
}

function scoreYogurtProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];
  const density = getDensityValue(product);
  const diet = getDietScore(product);
  const performance = getPerformanceScore(product);
  const protein = product.proteinPerServing;
  const calories = product.calories ?? 120;
  const sugar = product.sugar ?? 0;
  const greek = isGreekYogurt(product);
  const drinking = isDrinkingYogurt(product);
  const bulk = isBulkYogurt(product);

  if (req.purpose === "muscle") {
    score += protein * 2.5 + performance * 1.8;
    if (protein >= 10) reasons.push("요거트 중에서도 단백질 함량이 높은 편입니다");
  } else if (req.purpose === "diet") {
    score += (260 - diet) * 2 + density * 8;
    if (sugar <= 5) reasons.push("당류 부담이 낮아 식단 관리에 유리합니다");
  } else if (req.purpose === "daily") {
    score += protein * 1.8 + density * 10 + (180 - calories);
    reasons.push("일상적으로 먹기 쉬운 요거트 타입입니다");
  } else if (req.purpose === "recovery") {
    score += performance * 2.2 + protein * 2;
    if (greek) reasons.push("꾸덕한 그릭 타입으로 포만감과 단백질 효율이 좋습니다");
  }

  for (const condition of req.conditions) {
    if (condition === "highpro" && protein >= 10) {
      score += 24;
      reasons.push("10g 이상 단백질을 담고 있습니다");
    }
    if (condition === "greek" && greek) {
      score += 24;
      reasons.push("그릭 타입 중심으로 보기 좋은 제품입니다");
    }
    if (condition === "drinking" && drinking) {
      score += 24;
      reasons.push("마시기 쉬운 드링킹 타입입니다");
    }
    if (condition === "bulk" && bulk) {
      score += 20;
      reasons.push("여러 번 나눠 먹기 좋은 대용량 제품입니다");
    }
    if (condition === "lowsugar" && sugar <= 5) {
      score += 20;
      reasons.push("당류 5g 이하로 비교적 낮습니다");
    }
    if (condition === "density") {
      score += density * 5;
      if (density >= 8) reasons.push("단백질 밀도가 높아 효율적인 요거트입니다");
    }
  }

  return {
    product,
    score,
    reason: buildReason(
      reasons,
      greek
        ? "그릭 계열로 단백질 밀도가 좋은 편입니다"
        : drinking
          ? "간편하게 마시기 좋은 요거트 제품입니다"
          : "일상적으로 먹기 좋은 균형형 요거트입니다",
    ),
  };
}

function scoreShakeProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];
  const density = getDensityValue(product);
  const diet = getDietScore(product);
  const performance = getPerformanceScore(product);
  const protein = product.proteinPerServing;
  const calories = product.calories ?? 160;
  const sugar = product.sugar ?? 0;
  const fiber = product.nutritionPerBottle?.fiberG ?? 0;

  if (req.purpose === "muscle") {
    score += protein * 3 + performance * 2.2 + density * 6;
    if (protein >= 20) reasons.push(`단백질 밀도 ${density.toFixed(1)}g/100kcal로 운동 후 보충 효율이 좋습니다`);
  } else if (req.purpose === "diet") {
    score += (320 - diet) * 1.8 + density * 10;
    if (sugar <= 3) reasons.push(`당류 ${sugar}g로 비교적 가볍게 고르기 좋습니다`);
  } else if (req.purpose === "daily") {
    score += protein * 2 + density * 8 + fiber * 6;
    if (fiber >= 4) reasons.push(`식이섬유 ${fiber}g가 들어 있어 일상 루틴에 넣기 편합니다`);
  } else if (req.purpose === "recovery") {
    score += performance * 2.5 + protein * 2;
    if (protein >= 20) reasons.push(`단백질 ${protein}g와 밀도 구성이 회복용 보충 기준에 무난합니다`);
  }

  for (const condition of req.conditions) {
    if (condition === "highpro" && protein >= 20) {
      score += 26;
      reasons.push(`20g 이상 고단백 기준을 충족합니다`);
    }
    if (condition === "lowsugar" && sugar <= 3) {
      score += 24;
      reasons.push(`저당 기준인 당류 3g 이하 구간에 들어옵니다`);
    }
    if (condition === "meal" && calories >= 150 && fiber >= 4 && protein >= 15) {
      score += 24;
      reasons.push(`칼로리 ${calories}kcal, 식이섬유 ${fiber}g로 식사대용 쪽에 가깝습니다`);
    }
    if (condition === "fiber" && fiber >= 5) {
      score += 24;
      reasons.push(`식이섬유 ${fiber}g로 포만감 기준에서 유리합니다`);
    }
    if (condition === "density") {
      score += density * 5;
      if (density >= 14) reasons.push(`칼로리 대비 단백질 효율이 높은 편입니다`);
    }
  }

  return {
    product,
    score,
    reason: buildReason(
      reasons,
      protein >= 20
        ? `단백질 ${protein}g 기준으로 무난하게 고르기 좋은 쉐이크입니다`
        : fiber >= 5
          ? `식이섬유 ${fiber}g와 단백질 구성이 비교적 균형적입니다`
          : "간편하게 섭취하기 좋은 파우치형 쉐이크입니다",
    ),
  };
}

function scoreSoymilkProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  const protein = product.proteinPerServing ?? 0;
  const sugar = product.sugar ?? 0;
  const calories = product.calories ?? 0;
  const density = getDensityValue(product);
  let score = protein * 2 + density * 6 - sugar * 3 - calories * 0.05;
  const reasons: string[] = [];

  for (const condition of req.conditions) {
    if (condition === "highpro" && protein >= 12) {
      score += 20;
      reasons.push(`1팩 단백질 ${protein}g으로 고단백 기준을 충족합니다`);
    }
    if (condition === "lowsugar" && sugar < 3) {
      score += 24;
      reasons.push(`당류 ${sugar}g으로 저당 구간에 들어옵니다`);
    }
    if (condition === "lowcal" && calories <= 100) {
      score += 22;
      reasons.push(`${calories}kcal로 열량 부담이 낮은 편입니다`);
    }
    if (condition === "blackbean" && /검은콩|서리태/.test(`${product.name} ${product.flavor ?? ""}`)) {
      score += 18;
      reasons.push("검은콩 맛 제품입니다");
    }
    if (condition === "density") {
      score += density * 4;
      if (density >= 6) reasons.push("용량 대비 단백질 효율이 높은 편입니다");
    }
  }

  return {
    product,
    score,
    reason: buildReason(
      reasons,
      `1팩 단백질 ${protein}g, 당류 ${sugar}g, ${calories}kcal 구성의 두유입니다`,
    ),
  };
}

function scorePowderProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  const proteinPercentage = getPowderProteinPercentage(product);
  const protein = product.proteinPerServing ?? 0;
  const calories = product.calories ?? 999;
  const sugar = product.sugar;
  let score = proteinPercentage * 3 + protein;
  const reasons: string[] = [];

  if (req.purpose === "muscle") {
    score += proteinPercentage * 5;
    reasons.push(`1회 제공량 대비 단백질 함량이 ${proteinPercentage.toFixed(1)}%입니다`);
  } else if (req.purpose === "diet") {
    score += Math.max(0, 250 - calories) * 1.5;
    if (typeof sugar === "number") score += Math.max(0, 10 - sugar) * 8;
    reasons.push(`1회 ${Math.round(calories)}kcal${typeof sugar === "number" ? `, 당류 ${sugar}g` : ""}입니다`);
  } else if (req.purpose === "meal_senior") {
    score += product.powderType === "meal" || product.powderType === "senior" ? 100 : 0;
    reasons.push(product.powderType === "meal" ? "식사대용 유형입니다" : "시니어 유형입니다");
  } else if (req.purpose === "gainer") {
    score += product.powderType === "gainer" ? 100 : 0;
    reasons.push(`게이너 유형으로 1회 ${Math.round(calories)}kcal입니다`);
  }

  if (req.conditions.includes("low_lactose")) {
    reasons.push(product.powderType === "plant" ? "식물성 유형입니다" : product.powderType === "egg" ? "계란 난백 단백질입니다" : product.powderType === "isolate" ? "아이솔레이트(WPI) 유형입니다" : "이름에 락토프리가 표시된 제품입니다");
  }
  if (req.conditions.includes("plant_only")) reasons.push("식물성 유형입니다");
  if (req.conditions.includes("sugar_0_1") && typeof sugar === "number") {
    reasons.push(`성분표 당류가 ${sugar}g입니다`);
  }

  return {
    product,
    score,
    reason: buildReason(
      reasons,
      `1회 단백질 ${protein}g, 단백질 함량 ${proteinPercentage.toFixed(1)}%입니다`,
    ),
  };
}

function scoreProduct(product: ProductDetailProps, req: RecommendRequest): ScoredProduct {
  if (req.category === "powder") return scorePowderProduct(product, req);
  if (req.category === "soymilk") return scoreSoymilkProduct(product, req);
  if (req.category === "bar") return scoreBarProduct(product, req);
  if (req.category === "yogurt") return scoreYogurtProduct(product, req);
  if (req.category === "shake") return scoreShakeProduct(product, req);
  return scoreDrinkProduct(product, req);
}

function getPurposeLabel(category: RecommendRequest["category"], value: string) {
  if (category === "powder") {
    const powderMap: Record<string, string> = {
      muscle: "운동 후 근육",
      diet: "체중 관리",
      meal_senior: "식사대용·시니어",
      gainer: "체중 증가·게이너",
    };
    return powderMap[value] ?? value;
  }

  const map: Record<string, string> = {
    muscle: "근성장·벌크업",
    diet: "다이어트·체중 감량",
    daily: "일상 간편식 보충",
    recovery: "운동 회복·컨디션",
    meal_senior: "식사대용·시니어",
    gainer: "체중 증가·게이너",
  };
  return map[value] ?? value;
}

function getPriorityLabel(category: RecommendRequest["category"], value: RecommendRequest["priority"]) {
  if (category === "powder" && value === "density") return "단백질 함량 우선";
  const map: Record<string, string> = {
    protein: "단백질 함량 우선",
    low_sugar: "당류 부담 우선",
    low_calorie: "칼로리 부담 우선",
    density: "단백질 밀도 우선",
  };
  return map[value] ?? value;
}

function getConditionLabel(category: RecommendRequest["category"], value: string) {
  const map: Record<RecommendRequest["category"], Record<string, string>> = {
    drink: {
      lowcal: "저칼로리",
      highpro: "고단백",
      vegan: "식물성·비건",
      taste: "맛 중시",
      density: "단백질 밀도",
      lowsugar: "저당",
    },
    bar: {
      highpro: "고단백",
      meal: "식사 보완형",
      vegan: "식물성·비건",
      taste: "맛 중시",
      density: "단백질 밀도",
      lowsugar: "저당",
    },
    yogurt: {
      highpro: "고단백",
      greek: "그릭",
      drinking: "드링킹",
      bulk: "대용량",
      density: "단백질 밀도",
      lowsugar: "저당",
    },
    shake: {
      highpro: "운동보충",
      lowsugar: "저당",
      meal: "식사대용",
      fiber: "식이섬유",
      density: "밀도 우선",
    },
    soymilk: {
      highpro: "고단백",
      lowsugar: "저당",
      lowcal: "저칼로리",
      blackbean: "검은콩",
      density: "단백질 밀도",
    },
    powder: {
      low_lactose: "WPI·식물성",
      plant_only: "식물성만",
      sugar_0_1: "당류 0~1g",
    },
  };

  return map[category][value] ?? value;
}

function getCategoryTips(req: RecommendRequest) {
  if (req.category === "powder") {
    return [
      {
        icon: "🥄",
        title: "1회 제공량을 함께 확인",
        desc: "스쿱 크기가 제품마다 달라 1회 단백질 g과 단백질 함량 비율을 함께 비교하는 편이 좋습니다.",
      },
      {
        icon: "📦",
        title: "한 통 회분 확인",
        desc: "용기 중량만 보지 말고 표시된 1회 제공량과 한 통 회분을 함께 확인하세요.",
      },
    ];
  }

  if (req.category === "bar") {
    return [
      {
        icon: "🍫",
        title: "간식과 식사 보완을 구분",
        desc: "단백질 함량뿐 아니라 칼로리와 당류를 함께 보면 실제 용도 파악이 쉬워집니다.",
      },
      {
        icon: "🏃",
        title: "이동 중 보충에 강점",
        desc: "휴대성이 좋아 외출이나 운동 전후 간편 보충용으로 잘 맞습니다.",
      },
    ];
  }

  if (req.category === "yogurt") {
    return [
      {
        icon: "🥄",
        title: "그릭과 드링킹은 용도가 다름",
        desc: "그릭은 포만감과 밀도, 드링킹은 간편함이 강점이라 상황에 따라 나눠 보는 편이 좋습니다.",
      },
      {
        icon: "🧊",
        title: "냉장 보관 기준 확인",
        desc: "요거트는 보관 조건과 개봉 후 섭취 타이밍까지 함께 보는 것이 안전합니다.",
      },
    ];
  }

  if (req.category === "shake") {
    return [
      {
        icon: "🥣",
        title: "식사대용 여부를 먼저 구분",
        desc: "쉐이크는 단백질만 높아도 식사대용으로는 부족할 수 있어 칼로리와 식이섬유를 같이 보는 편이 좋습니다.",
      },
      {
        icon: "📊",
        title: "당류와 밀도를 함께 비교",
        desc: "같은 파우치형 쉐이크라도 당류와 단백질 밀도 차이가 커서 목적별 체감이 달라집니다.",
      },
    ];
  }

  if (req.category === "soymilk") {
    return [
      {
        icon: "🫘",
        title: "당류는 제품마다 차이가 큼",
        desc: "같은 두유라도 당류가 1g대부터 7g대까지 다양해서 성분표 확인이 필요합니다.",
      },
      {
        icon: "📦",
        title: "대용량 묶음으로 구매",
        desc: "190mL 팩은 24~96개 묶음으로 파는 경우가 많아 1팩 기준 단가로 비교하는 편이 좋습니다.",
      },
    ];
  }

  return [
    {
      icon: "💧",
      title: "바로 마시는 RTD 특성",
      desc: "음료는 섭취 속도가 빨라 운동 직후나 바쁜 일정에 활용하기 좋습니다.",
    },
    {
      icon: "📦",
      title: "용량과 단백질을 같이 보기",
      desc: "같은 20g이라도 용량이 다르면 체감 포만감과 음용감이 달라질 수 있습니다.",
    },
  ];
}

function getTips(req: RecommendRequest) {
  const tips: { icon: string; title: string; desc: string }[] = [...getCategoryTips(req)];

  if (req.category === "powder") {
    if (req.purpose === "muscle") {
      tips.push({
        icon: "📊",
        title: "단백질 g과 함량을 구분",
        desc: "1회 단백질 g은 섭취량, 단백질 함량(%)은 파우더 중 단백질 비율을 보여주는 값입니다.",
      });
    } else if (req.purpose === "diet") {
      tips.push({
        icon: "🔎",
        title: "당류와 칼로리 확인",
        desc: "체중 관리 목적에서는 성분표의 1회 당류와 칼로리를 함께 비교하세요.",
      });
    } else if (req.purpose === "meal_senior") {
      tips.push({
        icon: "🥣",
        title: "제품 유형부터 확인",
        desc: "식사대용과 시니어 유형은 일반 웨이 파우더와 영양 구성이 달라 같은 유형 안에서 비교합니다.",
      });
    } else if (req.purpose === "gainer") {
      tips.push({
        icon: "📈",
        title: "게이너끼리 비교",
        desc: "게이너 유형 안에서 1회 제공량, 단백질, 당류, 칼로리를 함께 확인하세요.",
      });
    }

    return tips.slice(0, 4);
  }

  if (req.purpose === "muscle") {
    tips.push({
      icon: "💪",
      title: "운동 후 30분 이내 섭취",
      desc: "운동 전후에 단백질을 보충하되, 하루 총량과 분산 섭취가 더 중요합니다.",
    });
  } else if (req.purpose === "diet") {
    tips.push({
      icon: "🔥",
      title: "당류와 칼로리를 같이 보기",
      desc: "단백질 함량이 높아도 당류가 높으면 실제 용도는 달라질 수 있습니다.",
    });
  } else if (req.purpose === "daily") {
    tips.push({
      icon: "☀️",
      title: "지속 가능한 루틴이 중요",
      desc: "일상 보충은 극단적인 스펙보다 꾸준히 먹기 쉬운 제품이 더 실전적입니다.",
    });
  } else {
    tips.push({
      icon: "🔄",
      title: "운동 전후 섭취 권장",
      desc: "회복을 돕고 다음 운동 컨디션을 유지하는 데 도움이 됩니다.",
    });
  }

  if (req.conditions.includes("vegan")) {
    tips.push({
      icon: "🌿",
      title: "식물성 단백질 조합",
      desc: "콩·완두 기반 제품은 필수 아미노산 구성을 함께 보는 것이 좋습니다.",
    });
  }

  return tips.slice(0, 4);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RecommendRequest;
    const { category } = body;

    const categoryProducts = await getProductsByCategoryAsync(category);
    // 대용량 통과 1회분 불명 제품은 용기 전체 수치라 점수 비교에서 제외한다. 사용자가 '대용량'을 직접 고른 경우만 포함한다.
    const wantsBulk = body.conditions.includes("bulk");
    let products = categoryProducts.filter(
      (product) =>
        !hasNoPurchasableCoupangLink(product.coupangUrl, product.slug) &&
        // 1개 단백질 5g 미만 '단백질 보조 간식' 바는 추천하지 않는다(다이어트 목적에서 3g 미니 바가 1위로 나오던 문제, 2026-11-06).
        !isProteinSnackBar(product) &&
        (wantsBulk || (!product.needsServingCheck && isComparableServing(product))),
    );

    products = applyConditionPrefilters(products, body);

    if (body.conditions.includes("vegan")) {
      const veganOnly = products.filter(
        (product) =>
          product.proteinSource?.includes("식물성") ||
          product.proteinSource?.includes("대두") ||
          product.proteinSource?.includes("완두"),
      );
      if (veganOnly.length >= 3) products = veganOnly;
    }

    const scored = products.map((product) => applyPriorityScore(scoreProduct(product, body), body.priority));
    scored.sort((a, b) => b.score - a.score);
    const selectedProducts = selectTopProductsWithDiversity(scored, 6, body.category);

    const topProducts = selectedProducts.map((item, index) => {
      const product = item.product;
      const gradeTags = product.gradeTags ?? [];
      const gradeValue: Record<string, string> = {};

      for (const tag of gradeTags) {
        const parts = tag.split(" ");
        const letter = parts.pop() ?? "";
        const key = parts.join(" ");
        if (key === "밀도") gradeValue.price = letter;
        else if (key === "다이어트") gradeValue.diet = letter;
        else if (key === "퍼포먼스") gradeValue.performance = letter;
      }

      return {
        rank: index + 1,
        score: 0,
        id: product.slug,
        brand: product.brand,
        name: product.name,
        flavor: product.flavor ?? null,
        volume: product.capacity,
        protein: product.proteinPerServing,
        calories: product.calories ?? 0,
        sugar: product.sugar ?? (body.category === "powder" ? null : 0),
        density: product.density ?? getDensityValue(product).toFixed(1),
        servingSizeG: product.servingSizeG ?? null,
        powderType: product.powderType ?? null,
        gradeValue,
        reason: item.reason,
        detailPath: `/product/${product.slug}`,
        imageUrl: getProductImageUrl(product.slug),
        coupangUrl: product.coupangUrl ?? null,
        naverUrl: product.naverUrl ?? null,
        officialUrl: product.officialUrl ?? null,
      };
    });

    const topScores = selectedProducts.map((item) => item.score);
    const maxScore = Math.max(...topScores, 1);
    const minScore = Math.min(...topScores, maxScore);
    const scoreGap = Math.max(maxScore - minScore, 1);

    topProducts.forEach((item, index) => {
      const rawScore = topScores[index] ?? 0;
      const normalized = 85 + Math.round(((rawScore - minScore) / scoreGap) * 14);
      item.score = Math.min(99, Math.max(85, normalized));
    });

    const profileChips = [
      getPurposeLabel(body.category, body.purpose),
      getPriorityLabel(body.category, body.priority),
      ...body.conditions.map((condition) => getConditionLabel(body.category, condition)),
    ];

    return NextResponse.json({
      products: topProducts,
      profileChips,
      tips: getTips(body),
    });
  } catch {
    return NextResponse.json({ error: "추천 요청을 처리할 수 없습니다." }, { status: 400 });
  }
}
