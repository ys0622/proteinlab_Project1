import type { CategoryGuideConfig } from "./categoryGuideShared";
import { getBarProducts } from "@/app/data/barProductsData";
import { getDrinkProducts } from "@/app/data/drinkProductsData";
import { getSnackProducts } from "@/app/data/snackProductsData";
import { OLIVE_YOUNG_PRODUCTS_CHECKED_AT, oliveYoungItemLines } from "@/app/data/oliveYoungProductLines";
import { oliveYoungShakePool } from "./oliveYoungShakeContent";
import { hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 2027-01-01: 3월 글은 제품 수치가 없고 '채널 적합도 가장 높음' 같은 근거 없는 설명뿐이었다.
// 쉐이크는 oliveyoung-protein-shake가 맡고, 이 글은 단백질바·쿠키·칩·음료를 판매 근거와 성분표 수치로 비교한다.
const catalog = { bar: getBarProducts(), snack: getSnackProducts(), drink: getDrinkProducts() };
type Item = (typeof catalog)["bar"][number];

const kcal = (p: Item) => p.calories ?? 0;
const sugar = (p: Item) => p.sugar ?? 0;
const density = (p: Item) => (p.proteinPerServing / kcal(p)) * 100;
const round1 = (v: number) => Math.round(v * 10) / 10;
const range = (vals: number[], unit: string) => {
  const lo = round1(Math.min(...vals));
  const hi = round1(Math.max(...vals));
  return lo === hi ? `${lo}${unit}` : `${lo}~${hi}${unit}`;
};
const cleanName = (p: Item) => p.name.replace(/\s*\d+g$/, "");
const label = (p: Item) => `${p.brand} ${cleanName(p).replace(/\s*\(([^)]*)\)/, " $1")}`.replace(/^(\S+) \1 /, "$1 ");
const buyable = (p: Item) => !hasNoPurchasableCoupangLink(p.coupangUrl, p.slug);
const flavor = (p: Item, line: string) => p.name.match(/\(([^)]*)\)/)?.[1] ?? cleanName(p).replace(line, "").trim();
const byLight = (a: Item, b: Item) => kcal(a) - kcal(b) || b.proteinPerServing - a.proteinPerServing;
const byDense = (a: Item, b: Item) => density(b) - density(a);
const byProtein = (a: Item, b: Item) => b.proteinPerServing - a.proteinPerServing || kcal(a) - kcal(b);
const byLowSugar = (a: Item, b: Item) => sugar(a) - sugar(b) || b.proteinPerServing - a.proteinPerServing || kcal(a) - kcal(b);

const lines = oliveYoungItemLines
  .map((info) => ({ info, items: catalog[info.kind].filter((p) => p.brand === info.brand && p.name.startsWith(info.namePrefix) && kcal(p) > 0) }))
  .filter((l) => l.items.length > 0);
const of = (kind: "bar" | "snack" | "drink") => lines.filter((l) => l.info.kind === kind);
const barLines = of("bar");
const snackLines = of("snack");
const bars = barLines.flatMap((l) => l.items);
const snacks = snackLines.flatMap((l) => l.items);
const drinks = of("drink").flatMap((l) => l.items);
const all = [...bars, ...snacks, ...drinks];
const brandCount = new Set(lines.map((l) => l.info.brand)).size;
const barBrands = [...new Set(barLines.map((l) => l.info.brand))];

const picks = (items: Item[], sort: (a: Item, b: Item) => number, n: number) => {
  const seen = new Set<string>();
  return [...items].sort(sort).filter((p) => !seen.has(p.brand) && seen.add(p.brand)).slice(0, n);
};
const stat = (items: Item[]) => `단백질 ${range(items.map((p) => p.proteinPerServing), "g")}, ${range(items.map(kcal), "kcal")}, 당류 ${range(items.map(sugar), "g")}`;
const list = (items: Item[], text: (p: Item) => string) => items.map((p) => `${label(p)} ${text(p)}`).join(", ");
const metrics = (p: Item) => [
  { label: "단백질", value: `${p.proteinPerServing}g` },
  { label: "칼로리", value: `${kcal(p)}kcal` },
  { label: "당류", value: `${sugar(p)}g` },
];

const lineRow = (l: (typeof lines)[number]) => {
  const p = [...l.items].sort((a, b) => Number(buyable(b)) - Number(buyable(a)) || byDense(a, b))[0];
  return { slug: p.slug, label: p.brand, values: [cleanName(p), `${p.proteinPerServing}g`, `${kcal(p)}kcal`, `${sugar(p)}g`, `${round1(density(p))}g`, l.info.short] };
};
const denseOrder = (a: (typeof lines)[number], b: (typeof lines)[number]) => Math.max(...b.items.map(density)) - Math.max(...a.items.map(density));

const lightBars = picks(bars, byLight, 3);
const strongBars = picks(bars, byProtein, 3);
const denseBars = picks(bars, byDense, 3);
const denseSnacks = picks(snacks, byDense, 3);
const zeroSugar = all.filter((p) => sugar(p) < 0.5);
const zeroSugarBrands = [...new Set(zeroSugar.map((p) => p.brand))];
const buyPicks = [picks(bars.filter(buyable), byDense, 1), picks(bars.filter(buyable), byProtein, 1), picks(snacks.filter(buyable), byDense, 1)].flat();

const title = `올리브영 단백질바·간식 추천 (${SEO_YEAR}) | ${barBrands.slice(0, 3).join("·")} 등 ${brandCount}개 브랜드 비교`;
const description = `올리브영 단백질바 ${bars.length}종과 단백질 쿠키·칩 ${snacks.length}종을 성분표로 비교했습니다. 단백질은 ${label(strongBars[0])} ${strongBars[0].proteinPerServing}g이 가장 많고, 칼로리는 ${label(lightBars[0])} ${kcal(lightBars[0])}kcal가 가장 낮습니다. 브랜드별 판매 근거와 맛도 정리했습니다.`;

export const oliveYoungProductsConfig: CategoryGuideConfig = {
  slug: "oliveyoung-protein-products-guide",
  title,
  description,
  keywords: ["올리브영 단백질바", "올리브영 단백질바 추천", "올리브영 프로틴바", "올리브영 단백질 간식", "올리브영 단백질 과자", "올리브영 단백질 음료", "올리브베러 단백질바"],
  badge: "올리브영 바·간식",
  readingTime: "5분 읽기",
  updatedAt: OLIVE_YOUNG_PRODUCTS_CHECKED_AT,
  methodologyNote: "수치는 성분표 1개(1봉) 기준 · 판매 여부는 브랜드·제품군 단위로 확인",
  intro: `올리브영 단백질바는 1개에 ${stat(bars)}입니다(판매 근거를 찾은 ${barBrands.length}개 브랜드 ${bars.length}종). 단백질이 가장 많은 것은 ${label(strongBars[0])}(${strongBars[0].proteinPerServing}g·${kcal(strongBars[0])}kcal), 가장 가벼운 것은 ${label(lightBars[0])}(${kcal(lightBars[0])}kcal·단백질 ${lightBars[0].proteinPerServing}g)입니다. 쿠키·칩은 1봉에 단백질 ${range(snacks.map((p) => p.proteinPerServing), "g")}입니다. 맛별 판매와 매장 재고는 올리브영 앱에서 확인하세요.`,
  summary: [
    `단백질바 칼로리 낮은 순: ${list(lightBars, (p) => `${kcal(p)}kcal(단백질 ${p.proteinPerServing}g)`)}.`,
    `단백질바 단백질 많은 순: ${list(strongBars, (p) => `${p.proteinPerServing}g(${kcal(p)}kcal)`)}.`,
    `쿠키·칩 100kcal당 단백질: ${list(denseSnacks, (p) => `${round1(density(p))}g`)}.`,
    `쉐이크는 따로 비교했습니다. 판매가 확인된 ${oliveYoungShakePool.length}종은 1회분에 단백질 ${range(oliveYoungShakePool.map((p) => p.proteinPerServing), "g")}으로 바보다 많습니다.`,
  ],
  comparisonTitle: `올리브영 단백질바 ${barBrands.length}개 브랜드 대표 제품`,
  comparisonColumns: ["제품명", "단백질", "칼로리", "당류", "100kcal당 단백질", "판매 근거"],
  comparisonRows: [...barLines].sort(denseOrder).map(lineRow),
  productCards: [
    {
      title: `단백질 쿠키·칩과 음료 ${snackLines.length + of("drink").length}가지`,
      caption: "제품군마다 100kcal당 단백질이 가장 많은 맛을 하나씩 놓았습니다.",
      items: [...snackLines, ...of("drink")].sort(denseOrder).map((l) => ({ slug: lineRow(l).slug, metrics: metrics([...l.items].find((p) => p.slug === lineRow(l).slug)!) })),
      moreLink: { href: "/snack", label: "단백질 과자·시리얼 전체 보기" },
    },
  ],
  sections: [
    {
      title: "목적별로 고르기",
      items: [
        {
          title: "식사 사이 가벼운 간식",
          body: `브랜드별로 가장 가벼운 바는 ${list(lightBars, (p) => `${kcal(p)}kcal`)} 순입니다.`,
          slugs: lightBars.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "단백질을 20g 가까이 채우고 싶을 때",
          body: `${list(strongBars, (p) => `${p.proteinPerServing}g`)} 순입니다. 바 하나로 20g을 넘기기는 어려워서 그 이상이 필요하면 쉐이크가 맞습니다.`,
          slugs: strongBars.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "같은 열량에서 단백질이 많은 바",
          body: `100kcal당 단백질은 ${list(denseBars, (p) => `${round1(density(p))}g`)} 순입니다.`,
          slugs: denseBars.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "당류 0.5g 미만",
          body: `${zeroSugar.length}종이 있고 브랜드는 ${zeroSugarBrands.join("·")}입니다. 당류가 낮아도 대체당이나 초콜릿 코팅의 지방이 들어갈 수 있으니 포화지방과 당알코올 표시를 같이 보세요.`,
          slugs: picks(zeroSugar, byLowSugar, 2).map((p) => p.slug),
        },
      ],
    },
    {
      title: "브랜드별 맛과 판매 근거",
      items: [...barLines, ...snackLines, ...of("drink")].map(({ info, items }) => ({
        title: `${info.brand} ${info.title} ${items.length}종`,
        body: `1${info.unit}에 ${stat(items)}. 등록된 맛은 ${items.map((p) => flavor(p, info.namePrefix)).join("·")}입니다. ${info.basis}`,
        slugs: [([...items].filter(buyable).sort(byDense)[0] ?? items[0]).slug],
      })),
    },
    {
      title: "올리브영에서 살 때 확인할 것",
      items: [
        { title: "맛별 판매와 매장 재고", body: "이 글은 브랜드와 제품군이 올리브영에서 팔린다는 근거까지만 확인했습니다. 올리브베러(광화문·강남역·성수 등)에만 있는 제품도 있을 수 있으니 가기 전에 올리브영 앱의 매장 재고를 보세요." },
        { title: "1개 가격으로 비교", body: "낱개와 1+1, 2+1 행사가 섞여 있습니다. 총액을 개수로 나눈 1개 가격을 온라인 묶음 가격과 비교하세요." },
        { title: "과자는 1봉 열량부터", body: `쿠키·칩은 1봉에 ${range(snacks.map(kcal), "kcal")}이고 100kcal당 단백질은 ${range(snacks.map(density), "g")}으로 차이가 큽니다. '단백질' 표시만 보지 말고 열량과 같이 보세요.` },
      ],
    },
  ],
  relatedGuides: [
    { title: "올리브영 단백질쉐이크 추천", href: "/guides/product-selection-comparison/oliveyoung-protein-shake", description: `자체 브랜드를 포함한 쉐이크 ${oliveYoungShakePool.length}종을 따로 비교합니다.` },
    { title: "단백질 바 추천 TOP 10", href: "/guides/product-selection-comparison/protein-bar-top10", description: "올리브영 밖의 제품까지 전체 바에서 고릅니다." },
    { title: "베노프 단백질바 종류", href: "/compare/benof-proteinbar-flavor-comparison", description: "베노프 바의 맛별 단백질·칼로리·당류를 비교합니다." },
    { title: "편의점 단백질 음료·간식", href: "/guides/product-selection-comparison/convenience-store-protein-guide", description: "음료는 편의점에서 확인한 제품이 더 많습니다." },
  ],
  purchaseLinks: buyPicks.map((p) => ({ label: label(p), slug: p.slug })),
  externalLinks: [
    {
      label: "올리브영 단백질바 검색",
      href: "https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=%EB%8B%A8%EB%B0%B1%EC%A7%88%EB%B0%94",
      description: "현재 판매 중인 맛과 가격, 매장 재고를 확인할 수 있습니다.",
    },
    {
      label: "CJ 뉴스룸: 올리브영과 함께 만든 단백하니",
      href: "https://cjnews.cj.net/?p=71084",
      description: "단백하니 프로틴바와 쉐이크를 올리브영과 함께 기획했다는 내용의 출처입니다.",
    },
  ],
  faq: [
    {
      question: "올리브영에는 어떤 단백질바가 있나요?",
      answer: `판매 근거를 찾은 브랜드는 ${barBrands.join(", ")}입니다. 등록된 ${bars.length}종은 1개에 ${stat(bars)}입니다. 이 밖의 브랜드도 팔릴 수 있습니다.`,
    },
    {
      question: "올리브영 단백질바 중 단백질이 가장 많은 것은?",
      answer: `비교한 ${bars.length}종 중에서는 ${label(strongBars[0])} 등 ${strongBars[0].brand} ${bars.filter((p) => p.proteinPerServing === strongBars[0].proteinPerServing).length}종이 1개에 ${strongBars[0].proteinPerServing}g으로 가장 많습니다.`,
    },
    {
      question: "다이어트 중 간식으로는 무엇이 가볍나요?",
      answer: `바는 ${list(lightBars.slice(0, 2), (p) => `${kcal(p)}kcal(단백질 ${p.proteinPerServing}g)`)}, 과자는 ${list(picks(snacks, byLight, 2), (p) => `${kcal(p)}kcal(단백질 ${p.proteinPerServing}g)`)}입니다.`,
    },
    {
      question: "올리브영에서 단백질 음료도 살 수 있나요?",
      answer: `매일유업 퓨어틴이 2026년 9월 올리브영 매장 판매를 시작했다고 보도됐습니다. ${drinks.length}종 모두 330mL에 단백질 ${range(drinks.map((p) => p.proteinPerServing), "g")}, ${range(drinks.map(kcal), "kcal")}입니다. 다른 음료는 판매를 확인하지 못했습니다.`,
    },
    {
      question: "바와 쉐이크 중 무엇을 사야 하나요?",
      answer: `단백질 양이 먼저라면 쉐이크(1회분 ${range(oliveYoungShakePool.map((p) => p.proteinPerServing), "g")}), 물 없이 바로 먹을 간식이라면 바(1개 ${range(bars.map((p) => p.proteinPerServing), "g")})가 맞습니다.`,
    },
  ],
};