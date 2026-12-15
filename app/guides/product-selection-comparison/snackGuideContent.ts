import type { ComparePageConfig, RelatedGuideLink } from "./productCompareShared";
import type { GuideProductCardItem } from "@/app/components/GuideProductPhotoCards";
import { formatProductLabel } from "../../lib/productLabel";
import { snackProducts, type ProductDetailProps } from "@/app/data/products";
import { SNACK_TYPE_LABELS } from "@/app/lib/productFilters";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 단백질 과자·시리얼 TOP 10 가이드(2026-12-04, docs/snack-category-plan-2026-12-04.md 4장).
// 수치는 전부 snackProductsData.json(성분표 대조값)에서 계산한다. 가격·판매량·맛 평가·효능 표현은 쓰지 않는다.
// 칩·퍼프·쿠키는 1봉 값, 그래놀라는 라벨이 100g당뿐이라 100g당 값이다. 그래서 순위는 모두 100g당으로 맞춘다.
// 같은 제품의 맛 버전이 TOP 10을 채우지 않도록 제품 줄(브랜드+이름에서 맛 괄호를 뺀 것)마다 대표 맛 1개만 올린다.
// 순위: 100g당 단백질 높은 순 → 같으면 100g당 당류 낮은 순 → 같으면 100g당 열량 낮은 순.
const UPDATED = "2026-12-04";

const snacks = snackProducts;
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();
const label = (p: ProductDetailProps) => formatProductLabel(p.brand, p.name);
const isPer100 = (p: ProductDetailProps) => p.nutritionBasis === "per_100g";
const grams = (p: ProductDetailProps) => Number.parseFloat(p.capacity ?? "0") || 0;
const to100 = (p: ProductDetailProps, v: number) => (isPer100(p) || grams(p) <= 0 ? v : (v * 100) / grams(p));
const protein100 = (p: ProductDetailProps) => p.proteinPer100g ?? to100(p, p.proteinPerServing);
const sugar100 = (p: ProductDetailProps) => to100(p, p.sugar ?? 0);
const kcal100 = (p: ProductDetailProps) => to100(p, p.calories ?? 0);
const typeLabel = (p: ProductDetailProps) => (p.snackType ? SNACK_TYPE_LABELS[p.snackType as keyof typeof SNACK_TYPE_LABELS] : "-");
const lineKey = (p: ProductDetailProps) => `${p.brand} ${p.name.replace(/\s*\([^)]*\)\s*$/, "")}`;
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);
const range = (values: number[], unit: string) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${fmt(min)}${unit}` : `${fmt(min)}~${fmt(max)}${unit}`;
};
const byRank = (a: ProductDetailProps, b: ProductDetailProps) =>
  protein100(b) - protein100(a) || sugar100(a) - sugar100(b) || kcal100(a) - kcal100(b);

const ranked = [...snacks].sort(byRank);
const lineCounts = new Map<string, number>();
for (const p of snacks) lineCounts.set(lineKey(p), (lineCounts.get(lineKey(p)) ?? 0) + 1);
const lineBest: ProductDetailProps[] = [];
for (const p of ranked) if (!lineBest.some((q) => lineKey(q) === lineKey(p))) lineBest.push(p);
const top10 = lineBest.slice(0, 10);
const outside = lineBest.slice(10);
const otherFlavors = (p: ProductDetailProps) => (lineCounts.get(lineKey(p)) ?? 1) - 1;

const packs = snacks.filter((p) => !isPer100(p));
const cereals = snacks.filter(isPer100);
const lowSugarLines = [...lineBest].sort((a, b) => sugar100(a) - sugar100(b) || protein100(b) - protein100(a));
const highSugar = [...snacks].sort((a, b) => sugar100(b) - sugar100(a))[0];
const bestPackProtein = [...packs].sort((a, b) => b.proteinPerServing - a.proteinPerServing || sugar100(a) - sugar100(b))[0];
const chips = snacks.filter((p) => p.snackType === "chip");
const bestChip = [...chips].sort((a, b) => b.proteinPerServing - a.proteinPerServing || sugar100(a) - sugar100(b))[0];
const typeGroups = Object.entries(SNACK_TYPE_LABELS)
  .map(([key, name]) => ({ name, list: snacks.filter((p) => p.snackType === key) }))
  .filter((g) => g.list.length > 0);
const setOnly = snacks.filter((p) => p.setOnly);

const amountText = (p: ProductDetailProps) =>
  isPer100(p) ? `100g당 표기 · ${p.capacity}` : `${fmt(p.proteinPerServing)}g / 1봉 ${p.capacity}`;
const kcalText = (p: ProductDetailProps) => (isPer100(p) ? `${fmt(p.calories ?? 0)}kcal / 100g` : `${fmt(p.calories ?? 0)}kcal / 1봉`);
const pickLine = (p: ProductDetailProps) =>
  `${label(p)}(100g당 단백질 ${fmt(protein100(p))}g · 당류 ${fmt(sugar100(p))}g${isPer100(p) ? "" : ` · 1봉 ${p.capacity} 단백질 ${fmt(p.proteinPerServing)}g`})`;

const snackListLink: RelatedGuideLink = {
  title: "단백질 과자·시리얼 전체 비교",
  href: "/snack",
  description: `등록된 단백질 과자·시리얼 ${snacks.length}종을 종류별로 나눠 100g당 단백질·당류 순으로 봅니다.`,
};
const methodologyLink: RelatedGuideLink = {
  title: "단백질 과자·시리얼 등록·비교 기준",
  href: "/methodology",
  description: "어떤 제품을 등록하는지와 수치를 어떻게 옮기는지 정리했습니다.",
};
const dietBarLink: RelatedGuideLink = {
  title: "다이어트 단백질바 추천",
  href: "/guides/product-selection-comparison/diet-protein-bar",
  description: "간식으로 많이 비교하는 단백질 바를 열량·당류·단백질 조건으로 고른 가이드입니다.",
};
const highProteinFoodsLink: RelatedGuideLink = {
  title: "고단백 음식 정리",
  href: "/guides/basics/high-protein-foods",
  description: "달걀·두부·닭가슴살 등 음식과 단백질 제품의 단백질 양을 함께 봅니다.",
};
const chickenTop10Link: RelatedGuideLink = {
  title: "닭가슴살 추천 TOP 10",
  href: "/guides/product-selection-comparison/chicken-breast-top10",
  description: "100g당 단백질이 높고 단백질 1g당 나트륨이 낮은 순으로 고른 10종입니다.",
};

const cardMetrics = (p: ProductDetailProps) => [
  { label: "100g당 단백질", value: `${fmt(protein100(p))}g` },
  { label: isPer100(p) ? "용량" : "1봉 단백질", value: isPer100(p) ? `${p.capacity} (100g당 표기)` : `${fmt(p.proteinPerServing)}g / ${p.capacity}` },
  { label: "100g당 당류", value: `${fmt(sugar100(p))}g` },
  { label: "열량", value: kcalText(p) },
];
const card = (p: ProductDetailProps, rank?: number): GuideProductCardItem => ({
  slug: p.slug,
  rank,
  badges: [typeLabel(p), otherFlavors(p) > 0 ? `다른 맛 ${otherFlavors(p)}개` : "", p.setOnly ? "혼합 세트 판매" : ""].filter((b) => b && b !== "-"),
  metrics: cardMetrics(p),
});

export const proteinSnackTop10Config: ComparePageConfig = {
  slug: "protein-snack-top10",
  title: "단백질 과자 추천 TOP 10 | 칩·쿠키·그래놀라 100g당 단백질 비교",
  seoTitle: `단백질 과자 추천 TOP 10 (${SEO_YEAR}) | 칩·쿠키·그래놀라 ${snacks.length}종 100g당 단백질 ${range(top10.map(protein100), "g")} 비교`,
  description: `단백질 과자 추천: ProteinLab 등록 단백질 칩·퍼프·쿠키·그래놀라 ${snacks.length}종을 100g당 단백질이 높은 순으로, 같으면 당류가 낮은 순으로 10개 제품을 골랐습니다. 같은 제품의 맛 버전은 대표 맛 하나만 올리고 1봉 단백질·당류·열량을 성분표 수치로 비교합니다.`,
  keywords: ["단백질 과자 추천", "단백질 과자", "프로틴 칩", "단백질 쿠키", "프로틴 그래놀라", "단백질 시리얼", "고단백 과자"],
  badge: "단백질 과자 TOP 10",
  readingTime: "4분 읽기",
  updatedAt: UPDATED,
  methodologyNote: `ProteinLab 단백질 과자·시리얼 ${snacks.length}종 성분표 기준 · 100g당 단백질 → 100g당 당류 → 열량 순 · 같은 제품은 대표 맛 1개`,
  intro: `단백질 과자는 1봉 무게가 ${range(packs.map(grams), "g")}로 다르고, 그래놀라는 라벨에 100g당 값만 있습니다. 그래서 이 순위는 모든 제품을 100g당 단백질로 맞춰 비교하고, 같으면 100g당 당류가 적은 순으로 정했습니다. 맛만 다른 제품이 TOP 10을 채우지 않도록 같은 제품은 순위가 가장 높은 맛 하나만 올리고 다른 맛 수를 함께 적었습니다.`,
  summary: [
    `1위는 ${label(top10[0])}(100g당 단백질 ${fmt(protein100(top10[0]))}g, 1봉 ${top10[0].capacity}에 ${fmt(top10[0].proteinPerServing)}g)입니다.`,
    `TOP 10의 100g당 단백질은 ${range(top10.map(protein100), "g")}, 100g당 당류는 ${range(top10.map(sugar100), "g")}입니다. 종류로는 ${typeGroups.map((g) => `${g.name} ${top10.filter((p) => typeLabel(p) === g.name).length}`).join(", ")}개입니다.`,
    `칩·크래커 ${chips.length}종 중 1봉 단백질이 가장 많은 제품은 ${label(bestChip)}(${fmt(bestChip.proteinPerServing)}g / ${bestChip.capacity})이고, 100g당으로는 ${fmt(protein100(bestChip))}g입니다.`,
    `100g당 당류가 가장 많은 제품은 ${label(highSugar)}(${fmt(sugar100(highSugar))}g)입니다. 쿠키·초코 맛은 단백질이 비슷해도 당류 차이가 큽니다.`,
  ],
  comparisonTitle: "단백질 과자·시리얼 TOP 10 (100g당 단백질 높은 순 · 같으면 100g당 당류 낮은 순)",
  comparisonColumns: ["100g당 단백질", "1봉 단백질", "100g당 당류", "열량", "종류"],
  comparisonRows: top10.map((p, i) => ({
    label: `${i + 1}. ${label(p)}`,
    values: [
      `${fmt(protein100(p))}g`,
      amountText(p),
      `${fmt(sugar100(p))}g`,
      kcalText(p),
      `${typeLabel(p)}${otherFlavors(p) > 0 ? ` · 다른 맛 ${otherFlavors(p)}` : ""}`,
    ],
  })),
  firstProductCardsBeforeTable: true,
  productCards: [
    {
      title: "TOP 10 사진으로 보기",
      caption: "사진·이름을 누르면 성분표가 있는 상세 페이지로, 버튼을 누르면 쿠팡으로 갑니다. 사진은 준비 중인 제품이 있습니다.",
      items: top10.map((p, i) => card(p, i + 1)),
      moreLink: { href: "/snack", label: `단백질 과자·시리얼 ${snacks.length}종 전체 비교 보기 →` },
    },
    {
      title: "100g당 당류 낮은 순 4개 제품",
      caption: "단백질 과자 중 당류가 가장 적은 제품입니다(같은 제품은 대표 맛 1개).",
      items: lowSugarLines.slice(0, 4).map((p) => card(p)),
    },
  ],
  sections: [
    {
      title: "목적별로 고르면",
      items: [
        { title: "100g당 단백질이 가장 높은 제품", body: `${pickLine(top10[0])}. 등록 ${snacks.length}종 중 100g당 단백질이 가장 높습니다.` },
        { title: "한 봉으로 단백질을 많이 먹으려면", body: `${pickLine(bestPackProtein)}. 칩·퍼프·쿠키 ${packs.length}종 중 1봉 단백질이 가장 많습니다. 칩 중에서는 ${pickLine(bestChip)}가 1봉 단백질이 가장 많지만 1봉이 ${bestChip.capacity}라 열량도 ${kcalText(bestChip)}입니다.` },
        { title: "당류를 줄이려면", body: `${lowSugarLines.slice(0, 3).map(pickLine).join(", ")} 순으로 당류가 적습니다.` },
        { title: "TOP 10에 들지 않은 제품", body: outside.length ? `${outside.map((p) => `${label(p)}(100g당 단백질 ${fmt(protein100(p))}g)`).join(", ")}은 100g당 단백질이 TOP 10보다 낮아 순위 밖입니다. 1봉 단백질은 ${outside.filter((p) => !isPer100(p)).map((p) => `${label(p)} ${fmt(p.proteinPerServing)}g`).join(", ")}입니다.` : "모든 제품이 TOP 10에 들었습니다." },
      ],
    },
    {
      title: "종류별 평균",
      items: typeGroups.map((g) => ({
        title: `${g.name} ${g.list.length}종`,
        body: `100g당 단백질 평균 ${fmt(mean(g.list.map(protein100)))}g, 100g당 당류 평균 ${fmt(mean(g.list.map(sugar100)))}g, 100g당 열량 평균 ${fmt(mean(g.list.map(kcal100)))}kcal입니다.`,
      })),
    },
    {
      title: "순위를 정한 기준",
      items: [
        { title: "1. 100g당 단백질", body: `칩·퍼프·쿠키는 성분표의 1봉(1개) 단백질을 100g 기준으로 환산했고, 그래놀라 ${cereals.length}종은 라벨의 100g당 값을 그대로 썼습니다(우유를 붓기 전).` },
        { title: "2. 같으면 100g당 당류", body: "100g당 단백질이 같으면 100g당 당류가 적은 쪽을 앞에 두었습니다. 1봉 무게가 다른 제품도 같은 기준으로 놓기 위해 100g당으로 맞췄습니다." },
        { title: "3. 같은 제품은 대표 맛 하나", body: `맛만 다른 제품은 순위가 가장 높은 맛 하나만 올렸습니다. 예를 들어 ${[...lineCounts.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => `${k} ${n}가지 맛`).join(", ")}은 한 줄로 셉니다. 다른 맛은 상세 페이지와 /snack 목록에서 볼 수 있습니다.` },
      ],
    },
    {
      title: "TOP 10을 읽을 때 주의할 점",
      items: [
        { title: "그래놀라는 100g당 값입니다", body: `그래놀라·시리얼 ${cereals.length}종은 라벨이 100g당만 표기돼 있어 표의 '1봉 단백질' 칸을 '100g당 표기'로 두었습니다. 실제로 먹는 양은 그릇에 붓는 양에 따라 달라집니다.` },
        { title: "혼합 세트로만 파는 맛이 있습니다", body: setOnly.length ? `${setOnly.map(label).join(", ")}, 이 ${setOnly.length}개 제품은 쿠팡에서 여러 맛을 섞은 세트로만 팔아 구매 버튼이 세트 상품으로 연결됩니다.` : "혼합 세트로만 파는 제품은 없습니다." },
        { title: "효과 비교가 아닙니다", body: "이 페이지는 성분표 수치만 비교합니다. 맛·식감·가격은 다루지 않으며 가격은 쿠팡에서 직접 확인하세요." },
      ],
    },
  ],
  faq: [
    { question: "단백질이 가장 많은 과자는 무엇인가요?", answer: `100g당 기준으로는 ${ranked.filter((p) => protein100(p) === protein100(ranked[0])).map(label).join(", ")}이 ${fmt(protein100(ranked[0]))}g으로 가장 높습니다. 1봉 기준으로는 ${label(bestPackProtein)}이 ${fmt(bestPackProtein.proteinPerServing)}g으로 가장 많습니다.` },
    { question: "단백질 과자 1봉에는 단백질이 몇 g 들어 있나요?", answer: `등록 칩·퍼프·쿠키 ${packs.length}종의 1봉 단백질은 ${range(packs.map((p) => p.proteinPerServing), "g")}, 평균 ${fmt(mean(packs.map((p) => p.proteinPerServing)))}g입니다. 1봉 무게는 ${range(packs.map(grams), "g")}입니다.` },
    { question: "단백질 과자는 당류가 적나요?", answer: `100g당 당류는 ${range(snacks.map(sugar100), "g")}로 제품마다 차이가 큽니다. 칩·퍼프는 대체로 적고, 쿠키·웨하스 평균은 ${fmt(mean(snacks.filter((p) => p.snackType === "cookie").map(sugar100)))}g입니다.` },
    { question: "프로틴 그래놀라는 단백질이 얼마나 들어 있나요?", answer: `등록 그래놀라 ${cereals.length}종의 100g당 단백질은 ${range(cereals.map(protein100), "g")}, 100g당 당류는 ${range(cereals.map(sugar100), "g")}입니다. 우유를 붓기 전 값입니다.` },
    { question: "어떤 제품을 등록하나요?", answer: "단백질·프로틴을 내세운 칩·퍼프·쿠키·웨하스는 1봉(1개) 단백질 5g 이상, 시리얼·그래놀라는 100g당 단백질 15g 이상(우유를 붓기 전)인 제품입니다. 단백질을 내세우지 않은 일반 과자와 냉동 쿠키는 등록하지 않습니다." },
  ],
  relatedGuides: [snackListLink, dietBarLink, highProteinFoodsLink, chickenTop10Link, methodologyLink],
  purchaseLinks: top10.slice(0, 3).map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};
