import type { CategoryGuideConfig } from "./categoryGuideShared";
import { getShakeProducts } from "@/app/data/shakeProductsData";
import { OLIVE_YOUNG_CHECKED_AT, oliveYoungShakeBrands, type OliveYoungShakeBrand } from "@/app/data/oliveYoungShakeBrands";
import { formatProductLabel } from "@/app/lib/productLabel";
import { hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";
import { SEO_YEAR } from "@/app/lib/seoYear";

// 2026-12-31: 네이버 30일 노출 477·클릭 1. 올더배러·프롬잇 9종만 다루고 올리브영 자체 브랜드 딜라이트 프로젝트 8종이 빠져 있었다.
// 판매 근거가 확인된 브랜드(oliveYoungShakeBrands)의 등록 제품을 성분표 수치로 비교한다. 가격·재고·순위는 확인하지 못해 쓰지 않는다.
const allShakes = getShakeProducts();
type Shake = (typeof allShakes)[number];

const kcal = (p: Shake) => p.calories ?? 0;
const sugar = (p: Shake) => p.sugar ?? 0;
const density = (p: Shake) => (p.proteinPerServing / kcal(p)) * 100;
const round1 = (v: number) => Math.round(v * 10) / 10;
const range = (vals: number[], unit: string) => {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return lo === hi ? `${lo}${unit}` : `${lo}~${hi}${unit}`;
};
const flavorOf = (p: Shake) => p.flavor ?? p.name.match(/\(([^)]*)\)/)?.[1] ?? p.name;
const shortLabel = (p: Shake) => `${p.brand} ${flavorOf(p)}`;
const buyable = (p: Shake) => !hasNoPurchasableCoupangLink(p.coupangUrl, p.slug);

const groups = oliveYoungShakeBrands
  .map((info) => ({ info, items: allShakes.filter((p) => p.brand === info.brand && kcal(p) > 0 && (info.brand !== "테이크핏" || p.name.startsWith("브레드밀"))) }))
  .filter((g) => g.items.length > 0);
const infoOf = new Map<string, OliveYoungShakeBrand>(oliveYoungShakeBrands.map((b) => [b.brand, b]));
const pool = groups.flatMap((g) => g.items);
/** 올리브영 바·간식 글에서 쉐이크 수치를 인용할 때 쓴다. */
export const oliveYoungShakePool = pool;
const ownItems = groups.filter((g) => g.info.own).flatMap((g) => g.items);

const byKcal = [...pool].sort((a, b) => kcal(a) - kcal(b) || b.proteinPerServing - a.proteinPerServing);
const byProtein = [...pool].sort((a, b) => b.proteinPerServing - a.proteinPerServing || kcal(a) - kcal(b));
const bySugar = [...pool].sort((a, b) => sugar(a) - sugar(b) || kcal(a) - kcal(b));
const byDensity = [...pool].sort((a, b) => density(b) - density(a));
const sugarUnder1 = pool.filter((p) => sugar(p) <= 1);
const list = (items: Shake[], text: (p: Shake) => string) => items.map((p) => `${shortLabel(p)} ${text(p)}`).join(", ");

// 브랜드마다 100kcal당 단백질이 가장 많은 제품 1개.
const brandPicks = groups
  .map((g) => [...g.items].sort((a, b) => density(b) - density(a))[0])
  .sort((a, b) => density(b) - density(a));
const metrics = (p: Shake) => [
  { label: "단백질", value: `${p.proteinPerServing}g` },
  { label: "칼로리", value: `${kcal(p)}kcal` },
  { label: "당류", value: `${sugar(p)}g` },
];
const buyPicks = [byKcal, byProtein, bySugar]
  .reduce<Shake[]>((acc, sorted) => {
    const next = sorted.find((p) => buyable(p) && !acc.some((x) => x.brand === p.brand));
    return next ? [...acc, next] : acc;
  }, []);

const summaryLine = `단백질 ${range(pool.map((p) => p.proteinPerServing), "g")}, 열량 ${range(pool.map(kcal), "kcal")}, 당류 ${range(pool.map(sugar), "g")}`;

export const oliveYoungProteinShakeConfig: CategoryGuideConfig = {
  slug: "oliveyoung-protein-shake",
  title: `올리브영 단백질쉐이크 추천 (${SEO_YEAR}) | 딜라이트 프로젝트·올더배러 등 ${groups.length}개 브랜드 비교`,
  description: `올리브영 단백질쉐이크 ${groups.length}개 브랜드 ${pool.length}종을 성분표로 비교했습니다. 칼로리는 ${shortLabel(byKcal[0])} ${kcal(byKcal[0])}kcal가 가장 낮고, 단백질은 ${shortLabel(byProtein[0])} ${byProtein[0].proteinPerServing}g이 가장 많습니다. 당류 1g 이하는 ${sugarUnder1.length}종. 자체 브랜드 ${ownItems.length}종도 맛별로 정리했습니다.`,
  keywords: ["올리브영 단백질 쉐이크", "올리브영 단백질쉐이크 추천", "올리브영 프로틴쉐이크", "딜라이트 프로젝트 단백질쉐이크", "올더베러 단백질쉐이크", "올리브베러 단백질쉐이크"],
  badge: "올리브영 쉐이크",
  readingTime: "5분 읽기",
  updatedAt: OLIVE_YOUNG_CHECKED_AT,
  methodologyNote: "수치는 성분표 1회분 기준 · 판매 여부는 브랜드 단위로 확인",
  intro: `올리브영 단백질쉐이크는 1회분에 ${summaryLine}입니다(판매가 확인된 ${groups.length}개 브랜드의 등록 제품 ${pool.length}종). 칼로리가 가장 낮은 것은 ${shortLabel(byKcal[0])}(${kcal(byKcal[0])}kcal·단백질 ${byKcal[0].proteinPerServing}g), 단백질이 가장 많은 것은 ${shortLabel(byProtein[0])}(${byProtein[0].proteinPerServing}g)입니다. 브랜드 단위로 확인한 것이라 맛별 판매와 매장 재고는 올리브영 앱에서 확인하세요.`,
  summary: [
    `칼로리 낮은 순: ${list(byKcal.slice(0, 3), (p) => `${kcal(p)}kcal(단백질 ${p.proteinPerServing}g)`)}.`,
    `단백질 많은 순: ${list(byProtein.slice(0, 3), (p) => `${p.proteinPerServing}g(${kcal(p)}kcal)`)}.`,
    `당류 낮은 순: ${list(bySugar.slice(0, 3), (p) => `${sugar(p)}g`)}. 1g 이하는 모두 ${sugarUnder1.length}종입니다.`,
    `올리브영 자체 브랜드는 딜라이트 프로젝트와 올더배러입니다. 등록된 ${ownItems.length}종은 단백질 ${range(ownItems.map((p) => p.proteinPerServing), "g")}, ${range(ownItems.map(kcal), "kcal")}, 당류 ${range(ownItems.map(sugar), "g")}입니다.`,
  ],
  comparisonTitle: `올리브영 단백질쉐이크 ${groups.length}개 브랜드 대표 제품`,
  comparisonColumns: ["제품명", "단백질", "칼로리", "당류", "100kcal당 단백질", "판매 근거"],
  comparisonRows: brandPicks.map((p) => ({
    slug: p.slug,
    label: p.brand,
    values: [p.name, `${p.proteinPerServing}g`, `${kcal(p)}kcal`, `${sugar(p)}g`, `${round1(density(p))}g`, infoOf.get(p.brand)?.short ?? "-"],
  })),
  productCards: [
    {
      title: `올리브영 자체 브랜드 쉐이크 ${ownItems.length}종`,
      caption: "딜라이트 프로젝트와 올더배러의 등록 제품을 칼로리 낮은 순으로 놓았습니다.",
      items: [...ownItems].sort((a, b) => kcal(a) - kcal(b) || b.proteinPerServing - a.proteinPerServing).map((p) => ({ slug: p.slug, metrics: metrics(p) })),
      moreLink: { href: "/shake", label: "단백질 쉐이크 전체 보기" },
    },
  ],
  sections: [
    {
      title: "목적별로 고르기",
      items: [
        {
          title: "칼로리를 줄이고 싶다면",
          body: `${list(byKcal.slice(0, 4), (p) => `${kcal(p)}kcal`)} 순으로 낮습니다. 물에 탔을 때 기준이고 우유에 타면 우유 열량이 더해집니다.`,
          slugs: byKcal.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "단백질을 많이 먹고 싶다면",
          body: `${list(byProtein.slice(0, 4), (p) => `${p.proteinPerServing}g`)} 순으로 많습니다.`,
          slugs: byProtein.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "같은 열량에서 단백질이 많은 것",
          body: `100kcal당 단백질은 ${list(byDensity.slice(0, 4), (p) => `${round1(density(p))}g`)} 순입니다. 식사에 더해 먹는다면 이 값을 보세요.`,
          slugs: byDensity.slice(0, 2).map((p) => p.slug),
        },
        {
          title: "당류를 피하고 싶다면",
          body: `${list(bySugar.slice(0, 5), (p) => `${sugar(p)}g`)}입니다. 전체 ${pool.length}종 중 ${sugarUnder1.length}종이 1g 이하입니다.`,
          slugs: bySugar.slice(0, 2).map((p) => p.slug),
        },
      ],
    },
    {
      title: "브랜드별 맛과 수치",
      items: groups.map(({ info, items }) => {
        const light = [...items].sort((a, b) => kcal(a) - kcal(b) || b.proteinPerServing - a.proteinPerServing)[0];
        return {
          title: `${info.brand}${info.brand === "테이크핏" ? " 브레드밀" : ""} ${items.length}종`,
          body: `단백질 ${range(items.map((p) => p.proteinPerServing), "g")}, ${range(items.map(kcal), "kcal")}, 당류 ${range(items.map(sugar), "g")}. 맛은 ${items.map(flavorOf).join("·")}이고 가장 가벼운 맛은 ${flavorOf(light)}(${kcal(light)}kcal)입니다. ${info.basis}`,
          slugs: [light.slug],
        };
      }),
    },
    {
      title: "올리브영에서 살 때 확인할 것",
      items: [
        { title: "맛별 판매와 재고", body: "이 글은 브랜드가 올리브영에서 파는지까지만 확인했습니다. 원하는 맛이 가까운 매장에 있는지는 올리브영 앱의 매장 재고에서 확인하세요." },
        { title: "가격은 1포당으로", body: "1포 단품과 여러 포 묶음, 1+1 행사가 섞여 있어 표시 가격만으로는 비교가 안 됩니다. 총액을 포 수로 나눈 1포당 가격을 온라인 가격과 비교하세요." },
        { title: "단백질 숫자 말고 볼 것", body: `한 포 용량이 ${range(pool.map((p) => parseFloat(String(p.capacity))).filter((v) => v > 0), "g")}으로 다르고, 토핑이 들어간 제품은 같은 단백질에서 열량이 더 나갑니다. 올리브영도 원료 배합과 포만감, 맛을 함께 보라고 설명합니다.` },
      ],
    },
  ],
  relatedGuides: [
    { title: "올리브영 단백질바·간식 추천", href: "/guides/product-selection-comparison/oliveyoung-protein-products-guide", description: "올리브영에서 파는 단백질바·쿠키·칩을 성분표로 비교합니다." },
    { title: "플라이밀 단백질 쉐이크 추천", href: "/guides/product-selection-comparison/flymill-protein-shake", description: "플라이밀 파우치의 맛별 단백질·칼로리·당류를 비교합니다." },
    { title: "단백하니 단백질 쉐이크 추천", href: "/guides/product-selection-comparison/danbaekhani-protein-shake", description: "시그니처·초코·말차 3종의 차이를 정리했습니다." },
    { title: "쉐이크베이비 단백질 쉐이크", href: "/guides/product-selection-comparison/shakebaby-protein-shake", description: "쉐이크베이비 5가지 맛을 성분표로 비교합니다." },
    { title: "다이어트 단백질 쉐이크", href: "/guides/product-selection-comparison/diet-protein-shake", description: "올리브영 밖의 제품까지 칼로리와 당류 기준으로 고릅니다." },
    { title: "단백질 쉐이크 추천 TOP 7", href: "/guides/product-selection-comparison/protein-shake-top7", description: "전체 쉐이크 기준 상위 제품을 봅니다." },
  ],
  purchaseLinks: buyPicks.map((p) => ({ label: formatProductLabel(p.brand, p.name), slug: p.slug })),
  externalLinks: [
    {
      label: "올리브영 단백질 쉐이크 검색",
      href: "https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=%EB%8B%A8%EB%B0%B1%EC%A7%88%20%EC%89%90%EC%9D%B4%ED%81%AC",
      description: "현재 판매 중인 맛과 가격, 매장 재고를 확인할 수 있습니다.",
    },
    {
      label: "올리브영 뉴스룸: 단백질 쉐이크, 함량이 같으면 효과도 같을까?",
      href: "https://corp.oliveyoung.com/ko/newsroom/editorial/143",
      description: "자체 브랜드 두 곳과 2026년 1~7월 파우치형 쉐이크 매출이 두 배 이상 늘었다는 내용의 출처입니다.",
    },
  ],
  faq: [
    {
      question: "올리브영에는 어떤 단백질 쉐이크가 있나요?",
      answer: `판매가 확인된 브랜드는 ${groups.map((g) => g.info.brand).join(", ")}입니다. 이 밖에도 많습니다. 2026년 4월 보도에 따르면 올리브영과 올리브베러에 입점한 단백질 쉐이크 브랜드는 약 90개입니다.`,
    },
    {
      question: "올리브영 단백질 쉐이크 중 칼로리가 가장 낮은 것은?",
      answer: `비교한 ${pool.length}종 중에서는 ${shortLabel(byKcal[0])}이 1회분 ${kcal(byKcal[0])}kcal(단백질 ${byKcal[0].proteinPerServing}g)로 가장 낮습니다. 다음은 ${list(byKcal.slice(1, 3), (p) => `${kcal(p)}kcal`)}입니다.`,
    },
    {
      question: "올리브영 자체 브랜드 단백질 쉐이크는 무엇인가요?",
      answer: `딜라이트 프로젝트와 올더배러(올리브영 표기 올더베러)입니다. ${groups.filter((g) => g.info.own).map(({ info, items }) => `${info.brand} ${items.length}종은 단백질 ${range(items.map((p) => p.proteinPerServing), "g")}, ${range(items.map(kcal), "kcal")}, 당류 ${range(items.map(sugar), "g")}`).join(", ")}입니다.`,
    },
    {
      question: "이 글에 있는 맛은 올리브영 매장에 다 있나요?",
      answer: "아닙니다. 브랜드 단위로 판매를 확인했고, 맛별 입점과 재고는 매장과 시기에 따라 다릅니다. 가기 전에 올리브영 앱에서 매장 재고를 확인하세요.",
    },
    {
      question: "올리브영과 쿠팡 중 어디가 더 싼가요?",
      answer: "행사와 묶음 수량에 따라 달라집니다. 맛을 처음 고를 때는 1포씩 살 수 있는 곳이 편하고, 계속 먹을 맛이 정해졌다면 1포당 가격으로 비교하세요.",
    },
  ],
};
