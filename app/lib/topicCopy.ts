import { getAllProducts } from "../data/products";
import type { ProductDetailProps } from "../data/products";
import type { SearchTopic } from "../data/searchTopics";
import { formatProductLabel } from "./productLabel";

// 주제 페이지(/topics) 첫 문단과 요점. 예전에는 "검색 유입 대응" 같은 운영 메모가 그대로 보였다(2026-12-29 정리).
// 숫자는 등록 데이터에서 계산해 제품이 늘어도 틀려지지 않게 한다.
type TopicRule = { base: string; condition: string; pick: (p: ProductDetailProps) => boolean };

const protein = (p: ProductDetailProps) => p.proteinPerServing ?? 0;
const kcal = (p: ProductDetailProps) => p.calories ?? 9999;
const sugar = (p: ProductDetailProps) => p.sugar ?? 9999;
const isDrink = (p: ProductDetailProps) => p.productType === "drink";
const isBar = (p: ProductDetailProps) => p.productType === "bar";
const isShake = (p: ProductDetailProps) => p.productType === "shake";
const size = (p: ProductDetailProps) => parseFloat(p.capacity ?? "0");
// 400g 넘는 통은 용기 전체 수치라 한 개짜리와 섞지 않는다.
const isSingleYogurt = (p: ProductDetailProps) => p.productType === "yogurt" && size(p) > 0 && size(p) <= 250;

const RULES: Record<string, TopicRule> = {
  "protein-drink-recommend": { base: "단백질 음료", condition: "단백질 20g 이상·당류 5g 이하", pick: (p) => isDrink(p) && protein(p) >= 20 && sugar(p) <= 5 },
  "low-sugar-protein-drink": { base: "단백질 음료", condition: "당류 1g 이하", pick: (p) => isDrink(p) && sugar(p) <= 1 },
  "diet-protein-drink": { base: "단백질 음료", condition: "단백질 20g 이상·당류 3g 이하·130kcal 이하", pick: (p) => isDrink(p) && protein(p) >= 20 && sugar(p) <= 3 && kcal(p) <= 130 },
  "summer-diet-protein-drink": { base: "단백질 음료", condition: "당류 1g 이하·110kcal 이하", pick: (p) => isDrink(p) && sugar(p) <= 1 && kcal(p) <= 110 },
  "high-protein-drink-20g": { base: "단백질 음료", condition: "한 병 단백질 20g 이상", pick: (p) => isDrink(p) && protein(p) >= 20 },
  "mid-protein-alternatives": { base: "단백질 음료", condition: "한 병 단백질 20~29g", pick: (p) => isDrink(p) && protein(p) >= 20 && protein(p) < 30 },
  "protein-water": { base: "단백질 음료", condition: "워터형 제품", pick: (p) => isDrink(p) && p.drinkType === "워터형" },
  "vegan-protein-drink": { base: "단백질 음료", condition: "제품명에 식물성·비건이 적힌 제품", pick: (p) => isDrink(p) && /식물성|비건/.test(p.name) },
  "takefit-recommend": { base: "단백질 음료", condition: "테이크핏 제품", pick: (p) => isDrink(p) && p.brand === "테이크핏" },
  "meal-replacement-protein-shake": { base: "단백질 쉐이크", condition: "단백질 20g 이상·150kcal 이상", pick: (p) => isShake(p) && protein(p) >= 20 && kcal(p) >= 150 && kcal(p) < 9999 },
  "low-sugar-protein-shake": { base: "단백질 쉐이크", condition: "당류 2g 이하", pick: (p) => isShake(p) && sugar(p) <= 2 },
  "post-workout-protein-shake": { base: "단백질 쉐이크", condition: "1회 단백질 22g 이상", pick: (p) => isShake(p) && protein(p) >= 22 },
  "protein-shake-women": { base: "단백질 쉐이크", condition: "단백질 20g 이상·당류 3g 이하·150kcal 이하", pick: (p) => isShake(p) && protein(p) >= 20 && sugar(p) <= 3 && kcal(p) <= 150 },
  "protein-yogurt-recommend": { base: "250g·250mL 이하 요거트", condition: "1개 단백질 10g 이상", pick: (p) => isSingleYogurt(p) && protein(p) >= 10 },
  "high-protein-greek-yogurt": { base: "250g·250mL 이하 요거트", condition: "그릭 요거트이면서 1개 단백질 10g 이상", pick: (p) => isSingleYogurt(p) && p.yogurtType === "그릭 요거트" && protein(p) >= 10 },
  "low-sugar-yogurt": { base: "250g·250mL 이하 요거트", condition: "당류 3g 이하", pick: (p) => isSingleYogurt(p) && sugar(p) <= 3 },
  "drinking-yogurt-protein": { base: "250g·250mL 이하 요거트", condition: "마시는 드링킹 요거트", pick: (p) => isSingleYogurt(p) && p.yogurtType === "드링킹 요거트" },
  "high-protein-bar": { base: "단백질 바", condition: "1개 단백질 20g 이상", pick: (p) => isBar(p) && protein(p) >= 20 },
  "low-sugar-protein-bar": { base: "단백질 바", condition: "당류 2g 이하", pick: (p) => isBar(p) && sugar(p) <= 2 },
  "low-calorie-protein-bar": { base: "단백질 바", condition: "200kcal 미만", pick: (p) => isBar(p) && kcal(p) < 200 },
};

const BASES: Record<string, (p: ProductDetailProps) => boolean> = {
  "단백질 음료": isDrink,
  "단백질 쉐이크": isShake,
  "단백질 바": isBar,
  "250g·250mL 이하 요거트": isSingleYogurt,
};

const fmt = (value: number) => String(Math.round(value * 10) / 10);

function span(list: ProductDetailProps[], value: (p: ProductDetailProps) => number, unit: string) {
  const values = list.map(value).filter((v) => v < 9999);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${fmt(min)}${unit}` : `${fmt(min)}~${fmt(max)}${unit}`;
}

function leader(label: string, list: ProductDetailProps[], value: (p: ProductDetailProps) => number, unit: string, highest: boolean) {
  const target = highest ? Math.max(...list.map(value)) : Math.min(...list.map(value));
  const tied = list.filter((p) => value(p) === target);
  // 같은 값이 여럿이면 앞의 한 개와 나머지 개수를 적는다.
  const rest = tied.length > 1 ? ` 등 ${tied.length}개` : "";
  return `${label}: ${formatProductLabel(tied[0].brand, tied[0].name)}${rest} (${fmt(target)}${unit})`;
}

export function resolveTopicCopy(topic: SearchTopic): { intro: string; bullets: string[] } {
  const rule = RULES[topic.slug];
  if (!rule) return { intro: topic.intro, bullets: topic.bullets };
  const all = getAllProducts();
  const list = all.filter(rule.pick);
  if (list.length === 0) return { intro: topic.intro, bullets: topic.bullets };
  const total = all.filter(BASES[rule.base]).length;
  return {
    intro: `등록된 ${rule.base} ${total}개 중 ${rule.condition} 조건에 맞는 제품은 ${list.length}개입니다. 단백질은 ${span(list, protein, "g")}, 당류는 ${span(list, sugar, "g")}, 열량은 ${span(list, kcal, "kcal")}입니다. 수치는 성분표의 1개 기준입니다.`,
    bullets: [
      leader("단백질이 가장 많은 제품", list, protein, "g", true),
      leader("당류가 가장 낮은 제품", list, sugar, "g", false),
      leader("열량이 가장 낮은 제품", list, kcal, "kcal", false),
    ],
  };
}
