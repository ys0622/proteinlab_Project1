import { formatProductLabel } from "./productLabel";

// 목록 페이지 첫 화면 한 줄 답(2026-11-14, ChatGPT·검색 유입 랜딩 보강). /bars의 답 줄(11/13)과 같은 형식으로 성분표 데이터에서 계산한다.
type AnswerProduct = { brand: string; name: string; proteinPerServing: number; sugar?: number | null; needsServingCheck?: boolean };

export function getCategoryAnswer(products: AnswerProduct[], unitLabel: string, highProteinG: number) {
  const withProtein = products.filter((p) => Number.isFinite(p.proteinPerServing) && p.proteinPerServing > 0);
  if (withProtein.length === 0) return "";
  const top = [...withProtein]
    .filter((p) => !p.needsServingCheck)
    .sort((a, b) => b.proteinPerServing - a.proteinPerServing || (a.sugar ?? 99) - (b.sugar ?? 99))[0];
  const sorted = withProtein.map((p) => p.proteinPerServing).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const high = withProtein.filter((p) => p.proteinPerServing >= highProteinG).length;
  const zeroSugar = products.filter((p) => p.sugar === 0).length;
  // 제품명 괄호는 풀어 쓴다(괄호 겹침 방지).
  const topLabel = top ? formatProductLabel(top.brand, top.name).replace(/\s*\(([^)]*)\)$/, " $1") : "";
  return `${unitLabel} 단백질 중간값 ${median}g, ${highProteinG}g 이상 ${high}종${topLabel ? `, 가장 많은 제품은 ${topLabel} ${top.proteinPerServing}g` : ""}${zeroSugar > 0 ? `, 당류 0g ${zeroSugar}종` : ""}입니다.`;
}

// 닭가슴살·과자·요거트 목록 첫 답(2026-12-14 Scott 승인, 다른 카테고리와 같은 형식).
type ServingAnswerProduct = AnswerProduct & { nutritionBasis?: string; capacity?: string; productType?: string };

export function getSnackAnswer(products: ServingAnswerProduct[]) {
  // 시리얼·그래놀라는 100g당 수치만 있어 1봉 비교에서 따로 적는다.
  const perPack = products.filter((p) => p.nutritionBasis !== "per_100g");
  const cereal = products.filter((p) => p.nutritionBasis === "per_100g" && p.proteinPerServing > 0).map((p) => p.proteinPerServing);
  const packAnswer = getCategoryAnswer(perPack, "칩·퍼프·쿠키 1봉", 10);
  if (cereal.length === 0) return packAnswer;
  return `${packAnswer} 시리얼·그래놀라 ${cereal.length}종은 100g당 ${Math.min(...cereal)}~${Math.max(...cereal)}g입니다.`;
}

export const YOGURT_ANSWER_MAX_SIZE = 250;

export function getYogurtAnswer(products: ServingAnswerProduct[]) {
  // 400g 이상 통 제품은 용기 전체 수치라 1개 비교에서 뺀다(servingScope와 같은 기준).
  const single = products.filter((p) => {
    const size = Number(p.capacity?.match(/(\d+(?:\.\d+)?)/)?.[1]);
    return !p.needsServingCheck && Number.isFinite(size) && size <= YOGURT_ANSWER_MAX_SIZE;
  });
  return getCategoryAnswer(single, `${YOGURT_ANSWER_MAX_SIZE}g 이하 1개`, 15);
}
