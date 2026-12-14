import {
  barProductsWithGrades,
  mockProducts,
  powderProducts,
  shakeProducts,
  yogurtProductsWithGrades,
} from "../data/products";
import type { ProductDetailProps } from "../data/products";
import { getDensityValue } from "../lib/gradeCalculation";
import GradeCriteriaClient, { type GradeCutoffs } from "./GradeCriteriaClient";

// 등급은 고정 수치가 아니라 카테고리 안 상대 순위(상위 20·50·80%)다. 페이지에 적는 g 경계값은
// 실제로 붙은 밀도 등급에서 바로 계산해 데이터와 어긋나지 않게 한다(2026-12-14, 음료 A가 8g으로 적혀 있었지만 실제 9.6g).
function getCutoffs(products: ProductDetailProps[]): GradeCutoffs {
  const minOf = (grade: string) => {
    const values = products
      .filter((p) => p.gradeTags?.includes(`밀도 ${grade}`))
      .map(getDensityValue)
      .filter((v) => Number.isFinite(v) && v > 0);
    return values.length > 0 ? Math.round(Math.min(...values) * 10) / 10 : 0;
  };
  return { A: minOf("A"), B: minOf("B"), C: minOf("C"), count: products.length };
}

export default function GradeCriteriaPage() {
  const cutoffs = {
    drink: getCutoffs(mockProducts),
    bar: getCutoffs(barProductsWithGrades),
    yogurt: getCutoffs(yogurtProductsWithGrades),
    shake: getCutoffs(shakeProducts),
    powder: getCutoffs(powderProducts),
  };
  return <GradeCriteriaClient cutoffs={cutoffs} />;
}
