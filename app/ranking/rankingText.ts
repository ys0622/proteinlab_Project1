import type { ProductDetailProps } from "../data/products";
import type { FullCatalogProductCategory } from "../lib/categories";
import { formatProductLabel } from "../lib/productLabel";
import { SEO_YEAR } from "../lib/seoYear";
import { formatSugar } from "../lib/sugarLabel";

// 2027-01-01: 카테고리·기준이 다른 순위 페이지가 모두 같은 제목·설명·H1("단백질 랭킹")을 써서 네이버 '단백질쉐이크 순위' 같은 검색에서
// 무슨 순위인지 보이지 않았다. 제목·H1·첫 답을 카테고리와 기준별로, 수치는 순위 계산 결과에서 만든다.
type GradeMetric = "density" | "diet" | "performance";
type RankedItem = { product: ProductDetailProps; rank: number; rawScore: number };

const CATEGORY_NAME: Record<FullCatalogProductCategory, string> = {
  drink: "단백질 음료",
  bar: "단백질바",
  yogurt: "단백질 요거트",
  shake: "단백질 쉐이크",
  soymilk: "두유 단백질",
  powder: "단백질 파우더",
  chicken: "닭가슴살",
  snack: "단백질 과자",
};

const DENSITY_BASIS: Record<FullCatalogProductCategory, string> = {
  drink: "100mL당 단백질",
  bar: "100kcal당 단백질",
  yogurt: "100g당 단백질",
  shake: "100kcal당 단백질",
  soymilk: "100mL당 단백질",
  powder: "100kcal당 단백질",
  chicken: "100g당 단백질",
  snack: "100g당 단백질",
};

function itemFact(item: RankedItem, metric: GradeMetric): string {
  const { product } = item;
  const kcal = product.calories != null ? `${product.calories}kcal` : null;
  const sugar = formatSugar(product);
  const parts = metric === "density"
    ? [`${product.density.replace(/\/.*$/, "")}`, `1회 단백질 ${product.proteinPerServing}g`, kcal]
    : [`단백질 ${product.proteinPerServing}g`, kcal, sugar ? `당류 ${sugar}` : null];
  return `${formatProductLabel(product.brand, product.name)}(${parts.filter(Boolean).join("·")})`;
}

/** 순위 페이지의 제목·H1·설명·첫 답. items는 1위부터 시작하는 전체 순위다. */
export function buildRankingText(category: FullCatalogProductCategory, metric: GradeMetric, page: number, items: RankedItem[]) {
  const name = CATEGORY_NAME[category];
  const basis = DENSITY_BASIS[category];
  const count = items.length;
  const pageSuffix = page > 1 ? ` (${page}쪽)` : "";
  const heading =
    metric === "density" ? `${name} 순위 — ${basis} 높은 순`
      : metric === "diet" ? `${name} 다이어트 순위 — 칼로리·당류 낮은 순`
        : `${name} 퍼포먼스 순위 — 열량·당류 대비 단백질`;
  const title = `${heading.replace(" 순위 —", ` 순위 ${SEO_YEAR} —`)} ${count}종${pageSuffix}`;
  const top = items.slice(0, 3);
  // 같은 점수면 앞뒤를 가를 근거가 없으므로 공동 1위라고 적는다.
  const tied = items.filter((item) => item.rawScore === items[0]?.rawScore).length;
  const basisText =
    metric === "density" ? `${basis} 기준`
      : metric === "diet" ? "1회 칼로리와 당류가 낮은 기준"
        : "1회 단백질을 칼로리·당류와 함께 계산한 기준";
  const answer = top.length
    ? `${basisText} ${name} 순위는 ${top.map((item, index) => `${index + 1}위 ${itemFact(item, metric)}`).join(", ")}입니다.${tied > 1 ? ` 1위와 점수가 같은 제품은 ${tied}종입니다.` : ""}`
    : "";
  const description = `${answer} 등록 제품 ${count}종을 성분표 수치로 계산했으며 판매량 순위가 아닙니다.`.trim();
  return { title, heading: `${heading}${pageSuffix}`, answer: page === 1 ? answer : "", description };
}
