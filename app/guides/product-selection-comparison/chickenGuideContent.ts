import type { ComparePageConfig, RelatedGuideLink } from "./productCompareShared";
import type { GuideProductCardItem } from "@/app/components/GuideProductPhotoCards";
import { formatProductLabel } from "../../lib/productLabel";
import { chickenProducts, type ProductDetailProps } from "@/app/data/products";
import { CHICKEN_STORAGE_LABELS, CHICKEN_TYPE_LABELS } from "@/app/lib/productFilters";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 닭가슴살 TOP 10 가이드(2026-12-04, docs/chicken-category-plan-2026-12-03.md 3장).
// 수치는 전부 chickenProductsData.json(성분표 대조값)에서 계산한다. 가격·판매량·맛 평가·효능 표현은 쓰지 않는다.
// 순위: 100g당 단백질 높은 순 → 같으면 단백질 1g당 나트륨 낮은 순 → 같으면 1팩 열량 낮은 순.
const UPDATED = "2026-12-04";
const SODIUM_DV_MG = 2000; // 1일 영양성분 기준치(식품 등의 표시기준)

const chicken = chickenProducts;
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();
const label = (p: ProductDetailProps) => formatProductLabel(p.brand, p.name);
const per100 = (p: ProductDetailProps) => p.proteinPer100g ?? 0;
const protein = (p: ProductDetailProps) => p.proteinPerServing;
const sodium = (p: ProductDetailProps) => p.sodium ?? 0;
const kcal = (p: ProductDetailProps) => p.calories ?? 0;
const naPerG = (p: ProductDetailProps) => (protein(p) > 0 ? sodium(p) / protein(p) : 0);
const naPerGText = (p: ProductDetailProps) => `${fmt(naPerG(p))}mg`;
const dvPct = (p: ProductDetailProps) => Math.round((sodium(p) / SODIUM_DV_MG) * 100);
const typeLabel = (p: ProductDetailProps) => (p.chickenType ? CHICKEN_TYPE_LABELS[p.chickenType as keyof typeof CHICKEN_TYPE_LABELS] : "-");
const storageLabel = (p: ProductDetailProps) => (p.storage ? CHICKEN_STORAGE_LABELS[p.storage as keyof typeof CHICKEN_STORAGE_LABELS] : "-");
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);
const range = (values: number[], unit: string) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${fmt(min)}${unit}` : `${fmt(min)}~${fmt(max)}${unit}`;
};
const byRank = (a: ProductDetailProps, b: ProductDetailProps) =>
  per100(b) - per100(a) || naPerG(a) - naPerG(b) || kcal(a) - kcal(b);

const ranked = [...chicken].sort(byRank);
const top10 = ranked.slice(0, 10);
const lowSodium = [...chicken].sort((a, b) => naPerG(a) - naPerG(b) || per100(b) - per100(a));
const lowKcal = [...chicken].filter((p) => protein(p) >= 20).sort((a, b) => kcal(a) - kcal(b) || per100(b) - per100(a));
const top10Brands = [...new Set(top10.map((p) => p.brand))]
  .map((b) => ({ b, n: top10.filter((p) => p.brand === b).length }))
  .sort((x, y) => y.n - x.n);
const top10BrandCounts = top10Brands.map(({ b, n }) => `${b} ${n}`).join(", ");
const sausages = chicken.filter((p) => p.chickenType === "sausage");
const nonSausage = chicken.filter((p) => p.chickenType !== "sausage");
const over20 = chicken.filter((p) => protein(p) >= 20);
const sodiumMax = [...chicken].sort((a, b) => sodium(b) - sodium(a))[0];
const sodiumMin = [...chicken].sort((a, b) => sodium(a) - sodium(b))[0];
const heavierPacks = chicken.filter((p) => protein(p) !== per100(p));
const typeGroups = Object.entries(CHICKEN_TYPE_LABELS)
  .map(([key, name]) => ({ name, list: chicken.filter((p) => p.chickenType === key) }))
  .filter((g) => g.list.length > 0)
  .sort((a, b) => b.list.length - a.list.length);
const pickLine = (p: ProductDetailProps) =>
  `${label(p)}(100g당 ${fmt(per100(p))}g · 1팩 ${p.capacity} 단백질 ${fmt(protein(p))}g · 나트륨 ${fmt(sodium(p))}mg · ${fmt(kcal(p))}kcal)`;

const chickenListLink: RelatedGuideLink = {
  title: "닭가슴살 전체 비교",
  href: "/chicken",
  description: `등록된 닭가슴살 ${chicken.length}종을 형태·보관 방법으로 나눠 단백질·나트륨 순으로 봅니다.`,
};
const methodologyLink: RelatedGuideLink = {
  title: "닭가슴살 등록·비교 기준",
  href: "/methodology",
  description: "어떤 제품을 등록하는지와 수치를 어떻게 옮기는지 정리했습니다.",
};
const highProteinFoodsLink: RelatedGuideLink = {
  title: "고단백 음식 정리",
  href: "/guides/basics/high-protein-foods",
  description: "닭가슴살·달걀·두부 등 음식과 단백질 제품의 단백질 양을 함께 봅니다.",
};
const dailyLink: RelatedGuideLink = {
  title: "하루 단백질 권장량",
  href: "/guides/basics/daily-requirement",
  description: "체중과 상황에 따른 하루 단백질 기준을 정리한 기초 가이드입니다.",
};
const powderTop10Link: RelatedGuideLink = {
  title: "단백질 보충제 추천 TOP 10",
  href: "/guides/product-selection-comparison/protein-powder-top10",
  description: "파우더를 단백질 함량(%)이 높고 당류가 낮은 순으로 고른 10종입니다.",
};

const cardMetrics = (p: ProductDetailProps) => [
  { label: "100g당 단백질", value: `${fmt(per100(p))}g` },
  { label: "1팩 단백질", value: `${fmt(protein(p))}g / ${p.capacity}` },
  { label: "나트륨", value: `${fmt(sodium(p))}mg` },
  { label: "단백질 1g당 나트륨", value: naPerGText(p) },
  { label: "열량", value: `${fmt(kcal(p))}kcal` },
];
const card = (p: ProductDetailProps, rank?: number): GuideProductCardItem => ({
  slug: p.slug,
  rank,
  badges: [typeLabel(p), storageLabel(p)].filter((b) => b !== "-"),
  metrics: cardMetrics(p),
});

export const chickenBreastTop10Config: ComparePageConfig = {
  slug: "chicken-breast-top10",
  title: "닭가슴살 추천 TOP 10 | 100g당 단백질·나트륨 비교",
  seoTitle: `닭가슴살 추천 TOP 10 (${SEO_YEAR}) | ${chicken.length}종 100g당 단백질 ${range(top10.map(per100), "g")}·나트륨 비교`,
  description: `닭가슴살 추천: ProteinLab 등록 닭가슴살 ${chicken.length}종을 100g당 단백질이 높은 순으로, 같으면 단백질 1g당 나트륨이 낮은 순으로 10종 골랐습니다. 1팩 단백질·나트륨·열량·형태(통살·스테이크·소시지 등)를 성분표 수치로 비교합니다.`,
  keywords: ["닭가슴살 추천", "닭가슴살 순위", "단백질 많은 닭가슴살", "나트륨 낮은 닭가슴살", "닭가슴살 단백질 함량", "닭가슴살 비교"],
  badge: "닭가슴살 TOP 10",
  readingTime: "4분 읽기",
  updatedAt: UPDATED,
  methodologyNote: `ProteinLab 닭가슴살 ${chicken.length}종 성분표 기준 · 100g당 단백질 → 단백질 1g당 나트륨 → 열량 순`,
  intro: `닭가슴살은 제품마다 1팩 무게가 ${range(chicken.map((p) => Number.parseFloat(p.capacity ?? "0")), "g")}로 달라서 1팩 단백질만 보면 무거운 제품이 앞서 보입니다. 그래서 이 순위는 100g당 단백질을 먼저 보고, 같으면 단백질 1g을 먹을 때 따라오는 나트륨이 적은 순으로 정했습니다. 맛보다 나트륨 차이가 큰 식품이라 나트륨은 모든 제품에 함께 적었습니다.`,
  summary: [
    `1위는 ${label(top10[0])}(100g당 단백질 ${fmt(per100(top10[0]))}g, 나트륨 ${fmt(sodium(top10[0]))}mg)입니다.`,
    `TOP 10의 100g당 단백질은 ${range(top10.map(per100), "g")}, 1팩 나트륨은 ${range(top10.map(sodium), "mg")}입니다. 브랜드로는 ${top10BrandCounts}종입니다.`,
    `단백질 1g당 나트륨이 가장 적은 제품은 ${label(lowSodium[0])}(${naPerGText(lowSodium[0])})이고, 가장 많은 제품은 ${label(lowSodium[lowSodium.length - 1])}(${naPerGText(lowSodium[lowSodium.length - 1])})입니다.`,
    `1팩 나트륨이 가장 많은 제품은 ${label(sodiumMax)}(${fmt(sodium(sodiumMax))}mg)으로, 하루 기준치(${SODIUM_DV_MG.toLocaleString()}mg)의 ${dvPct(sodiumMax)}%입니다.`,
  ],
  comparisonTitle: "닭가슴살 TOP 10 (100g당 단백질 높은 순 · 같으면 단백질 1g당 나트륨 낮은 순)",
  comparisonColumns: ["100g당 단백질", "1팩 단백질", "나트륨", "단백질 1g당 나트륨", "열량", "형태"],
  comparisonRows: top10.map((p, i) => ({
    label: `${i + 1}. ${label(p)}`,
    values: [
      `${fmt(per100(p))}g`,
      `${fmt(protein(p))}g / ${p.capacity}`,
      `${fmt(sodium(p))}mg (${dvPct(p)}%)`,
      naPerGText(p),
      `${fmt(kcal(p))}kcal`,
      `${typeLabel(p)} · ${storageLabel(p)}`,
    ],
  })),
  firstProductCardsBeforeTable: true,
  productCards: [
    {
      title: "TOP 10 사진으로 보기",
      caption: "사진·이름을 누르면 성분표가 있는 상세 페이지로, 버튼을 누르면 쿠팡으로 갑니다. 사진은 준비 중인 제품이 있습니다.",
      items: top10.map((p, i) => card(p, i + 1)),
      moreLink: { href: "/chicken", label: `닭가슴살 ${chicken.length}종 전체 비교 보기 →` },
    },
    {
      title: "단백질 1g당 나트륨 낮은 순 4종",
      caption: "같은 단백질을 먹을 때 나트륨이 가장 적게 따라오는 제품입니다.",
      items: lowSodium.slice(0, 4).map((p) => card(p)),
    },
  ],
  sections: [
    {
      title: "목적별로 고르면",
      items: [
        { title: "나트륨을 줄이려면", body: `${pickLine(lowSodium[0])}. 단백질 1g당 나트륨이 ${naPerGText(lowSodium[0])}로 등록 ${chicken.length}종 중 가장 적습니다. 다음은 ${label(lowSodium[1])}(${naPerGText(lowSodium[1])}), ${label(lowSodium[2])}(${naPerGText(lowSodium[2])})입니다.` },
        { title: "열량을 줄이려면", body: lowKcal[0] ? `${pickLine(lowKcal[0])}. 1팩 단백질 20g 이상인 ${over20.length}종 중 1팩 열량이 가장 낮습니다.` : "1팩 단백질 20g 이상 제품이 없습니다." },
        { title: "100g당 단백질이 가장 높은 제품", body: `${pickLine(top10[0])}. 100g당 ${fmt(per100(top10[0]))}g은 등록 제품 중 가장 높은 값이고, 같은 값의 제품은 ${ranked.filter((p) => per100(p) === per100(top10[0])).length}종입니다.` },
        { title: "소시지는 따로 봅니다", body: sausages.length ? `소시지 ${sausages.length}종(${sausages.map(label).join(", ")})은 100g당 단백질 ${range(sausages.map(per100), "g")}, 지방 ${range(sausages.map((p) => p.fat ?? 0), "g")}입니다. 통살·스테이크 등 ${nonSausage.length}종의 평균 지방 ${fmt(mean(nonSausage.map((p) => p.fat ?? 0)))}g보다 지방이 많고, 100g당 단백질이 낮아 TOP 10에는 들지 않았습니다.` : "등록된 소시지 제품이 없습니다." },
      ],
    },
    {
      title: "형태별 평균",
      items: typeGroups.map((g) => ({
        title: `${g.name} ${g.list.length}종`,
        body: `100g당 단백질 평균 ${fmt(mean(g.list.map(per100)))}g, 1팩 나트륨 평균 ${fmt(mean(g.list.map(sodium)))}mg, 1팩 열량 평균 ${fmt(mean(g.list.map(kcal)))}kcal입니다.`,
      })),
    },
    {
      title: "순위를 정한 기준",
      items: [
        { title: "1. 100g당 단백질", body: `성분표의 1팩(1개) 단백질을 100g 기준으로 환산한 값입니다. 1팩이 100g이 아닌 제품 ${heavierPacks.length}종(${heavierPacks.map((p) => `${label(p)} ${p.capacity}`).join(", ")})은 1팩 값과 100g당 값이 다릅니다.` },
        { title: "2. 같으면 단백질 1g당 나트륨", body: "1팩 나트륨(mg) ÷ 1팩 단백질(g)입니다. 같은 단백질을 먹을 때 나트륨이 얼마나 따라오는지 보는 값이라, 1팩 무게가 다른 제품도 같은 기준으로 놓을 수 있습니다." },
        { title: "3. 그래도 같으면 1팩 열량", body: "100g당 단백질과 단백질 1g당 나트륨이 모두 같은 제품은 1팩 열량이 낮은 쪽을 앞에 두었습니다." },
      ],
    },
    {
      title: "TOP 10을 읽을 때 주의할 점",
      items: [
        { title: "나트륨 %는 하루 기준치 대비", body: `표의 괄호 안 %는 1일 영양성분 기준치 나트륨 ${SODIUM_DV_MG.toLocaleString()}mg에 대한 비율입니다. 등록 제품의 1팩 나트륨은 ${fmt(sodium(sodiumMin))}mg(${label(sodiumMin)})부터 ${fmt(sodium(sodiumMax))}mg까지입니다.` },
        { title: "같은 제품도 맛마다 다릅니다", body: "같은 브랜드·같은 라인이라도 맛(양념)에 따라 나트륨과 당류가 달라집니다. 상세 페이지에서 맛별 성분표를 확인하세요." },
        { title: "효과 비교가 아닙니다", body: "이 페이지는 성분표 수치만 비교합니다. 맛·식감·가격은 다루지 않으며 가격은 쿠팡에서 직접 확인하세요." },
      ],
    },
  ],
  faq: [
    { question: "단백질이 가장 많은 닭가슴살은 무엇인가요?", answer: `100g당 기준으로는 ${ranked.filter((p) => per100(p) === per100(top10[0])).map(label).join(", ")}이 ${fmt(per100(top10[0]))}g으로 가장 높습니다. 1팩 기준으로는 1팩이 무거운 제품이 유리하니 표의 '1팩 단백질 / 무게'를 함께 보세요.` },
    { question: "나트륨이 적은 닭가슴살은 무엇인가요?", answer: `1팩 나트륨만 보면 ${label(sodiumMin)}(${fmt(sodium(sodiumMin))}mg)이 가장 적습니다. 단백질 1g당으로 보면 ${label(lowSodium[0])}(${naPerGText(lowSodium[0])})입니다.` },
    { question: "닭가슴살 1팩에는 단백질이 몇 g 들어 있나요?", answer: `등록 ${chicken.length}종의 1팩 단백질은 ${range(chicken.map(protein), "g")}, 평균 ${fmt(mean(chicken.map(protein)))}g입니다. ${chicken.length}종 중 ${over20.length}종이 1팩 20g 이상입니다.` },
    { question: "닭가슴살 나트륨은 하루 기준치의 몇 %인가요?", answer: `1팩 나트륨 ${range(chicken.map(sodium), "mg")}은 1일 기준치 ${SODIUM_DV_MG.toLocaleString()}mg의 ${dvPct(sodiumMin)}~${dvPct(sodiumMax)}%입니다. 하루 두 팩을 먹으면 두 배가 됩니다.` },
    { question: "냉장과 냉동 중 무엇이 단백질이 많나요?", answer: `등록 제품 평균 100g당 단백질은 냉장 ${fmt(mean(chicken.filter((p) => p.storage === "chilled").map(per100)))}g(${chicken.filter((p) => p.storage === "chilled").length}종), 냉동 ${fmt(mean(chicken.filter((p) => p.storage === "frozen").map(per100)))}g(${chicken.filter((p) => p.storage === "frozen").length}종)입니다. 보관 방식보다 형태(통살·소시지 등)와 양념 차이가 더 큽니다.` },
    { question: "어떤 제품을 등록하나요?", answer: "닭가슴살이 원재료 첫 번째인 가공 제품(통살·스테이크·소시지·큐브·크리스피·훈제 등) 중 1팩 단백질이 15g 이상인 제품입니다. 도시락·볶음밥 같은 식사류와 생 원육·대용량 벌크는 등록하지 않습니다." },
  ],
  relatedGuides: [chickenListLink, highProteinFoodsLink, dailyLink, powderTop10Link, methodologyLink],
  purchaseLinks: top10.slice(0, 3).map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};
