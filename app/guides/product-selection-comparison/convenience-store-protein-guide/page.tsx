import { buildGuideJsonLd } from "@/app/lib/guideJsonLd";
import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideCompareListCta from "@/app/components/GuideCompareListCta";
import ConvenienceStoreDeals from "@/app/components/ConvenienceStoreDeals";
import GuideProductPhotoCards, { type GuideProductCardItem } from "@/app/components/GuideProductPhotoCards";
import { buildGuideRankingList } from "@/app/components/GuideRankingList";
import { CONVENIENCE_SEEN_AS_OF, convenienceSeenProducts } from "@/app/data/convenienceSeenProducts";
import { getProductBySlug, mockProducts, mockBarProducts } from "@/app/data/products";
import { formatProductLabel } from "@/app/lib/productLabel";

// 편의점 큐레이션(app/lib/curationSystem.ts matchesConvenienceDrink/Bar)과 같은 브랜드 기준.
// 브랜드 기준이라 매장 재고를 뜻하지 않는다. 숫자는 등록 성분표에서 계산한다(2026-11-18, 빙 '편의점 단백질 음료' 6위).
const DRINK_BRANDS = ["더단백", "셀렉스", "하이뮨", "랩노쉬", "닥터유"];
const BAR_BRANDS = ["닥터유", "랩노쉬", "롯데웰푸드", "롯데"];
const convDrinks = mockProducts.filter(
  (p) => DRINK_BRANDS.some((b) => p.brand.includes(b)) || `${p.brand} ${p.name}`.includes("뉴케어 올프로틴"),
);
const convBars = mockBarProducts.filter((p) => BAR_BRANDS.some((b) => p.brand.includes(b)));
const label = (p: (typeof convDrinks)[number]) => `${p.brand} ${p.name}${p.capacity ? ` ${p.capacity}` : ""}`;
const drinkProteins = convDrinks.map((p) => p.proteinPerServing);
const dMax = Math.max(...drinkProteins);
const dMin = Math.min(...drinkProteins);
const d20 = convDrinks.filter((p) => p.proteinPerServing >= 20);
const d20LowSugar = d20.filter((p) => (p.sugar ?? 99) <= 3);
const dTop = convDrinks.filter((p) => p.proteinPerServing === dMax);
const dLowSugarPick = [...d20]
  .sort((a, b) => (a.sugar ?? 99) - (b.sugar ?? 99) || b.proteinPerServing - a.proteinPerServing || (a.calories ?? 999) - (b.calories ?? 999))
  .slice(0, 1);
const barProteins = convBars.map((p) => p.proteinPerServing);
const bMax = Math.max(...barProteins);
const bTop = convBars.filter((p) => p.proteinPerServing === bMax);
const b10 = convBars.filter((p) => p.proteinPerServing >= 10);
const listSlugs = [...dTop, ...dLowSugarPick, ...d20LowSugar]
  .map((p) => p.slug)
  .filter((s, i, arr) => arr.indexOf(s) === i)
  .slice(0, 3);

// CU·세븐일레븐 공식 목록에 실제로 있던 제품(2026-12-31). 네이버 AI 브리핑이 '목적별 제품 + 수치 표'로 답하는데
// 이 글에는 제품 표가 없었다. 수치는 등록 성분표, 값은 편의점 정상가에서 계산한다.
const seen = convenienceSeenProducts.flatMap((row) => {
  const product = getProductBySlug(row.slug);
  return product ? [{ ...row, product, name: formatProductLabel(product.brand, product.name), perThousandWon: (product.proteinPerServing / row.price) * 1000 }] : [];
});
type SeenProduct = (typeof seen)[number];
const seenDrinks = seen.filter((row) => row.group === "drink");
const seenBars = seen.filter((row) => row.group === "bar-shake");
const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const range = (values: number[], unit: string) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${min}${unit}` : `${min}~${max}${unit}`;
};
/** 이름을 제품 라인과 맛으로 나눈다: "더단백 드링크 (멜론)", "오늘단백 밀크초코 카라멜 바". */
const splitName = (name: string) => {
  const paren = name.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (paren) return { base: paren[1], flavor: paren[2] };
  const bar = name.match(/^(오늘단백 밀크초코) (\S+) 바$/);
  return bar ? { base: `${bar[1]} 바`, flavor: bar[2] } : { base: name, flavor: "" };
};
/** 기준값이 가장 큰(또는 작은) 제품. 같으면 단백질이 많은 쪽, 그다음 열량이 낮은 쪽. */
const pickBy = (score: (row: SeenProduct) => number) =>
  [...seenDrinks].sort(
    (a, b) => score(b) - score(a) || b.product.proteinPerServing - a.product.proteinPerServing || (a.product.calories ?? 999) - (b.product.calories ?? 999),
  )[0];
const sodiumOf = (row: SeenProduct) => ("sodium" in row.product && typeof row.product.sodium === "number" ? row.product.sodium : null);
/** 1위 제품과, 같은 값인 같은 라인의 맛을 모두 적은 이름. */
const pickWithTies = (score: (row: SeenProduct) => number) => {
  const row = pickBy(score);
  const { base } = splitName(row.name);
  const flavors = seenDrinks
    .filter((item) => score(item) === score(row) && splitName(item.name).base === base)
    .map((item) => splitName(item.name).flavor);
  return { row, tied: `${base} ${flavors.join("·")}` };
};
const { row: pickProtein, tied: proteinName } = pickWithTies((row) => row.product.proteinPerServing);
const { row: pickValue, tied: valueName } = pickWithTies((row) => row.perThousandWon);
const { row: pickCalorie, tied: calorieName } = pickWithTies((row) => -(row.product.calories ?? 999));
const { row: pickSodium, tied: sodiumName } = pickWithTies((row) => -(sodiumOf(row) ?? 9999));
const seenZeroSugar = seenDrinks.filter((row) => row.product.sugar === 0);
const purposeCards: GuideProductCardItem[] = [
  { row: pickProtein, badge: "단백질 가장 많음" },
  { row: pickValue, badge: "값 대비 단백질" },
  { row: pickCalorie, badge: "열량 가장 낮음" },
  { row: pickSodium, badge: "나트륨 가장 낮음" },
].map(({ row, badge }) => ({
  slug: row.slug,
  badges: [badge],
  metrics: [
    { label: "단백질", value: `${row.product.proteinPerServing}g` },
    { label: "당류", value: `${row.product.sugar ?? "-"}g` },
    { label: "열량", value: `${row.product.calories ?? "-"}kcal` },
    { label: "나트륨", value: `${sodiumOf(row) ?? "-"}mg` },
    { label: "편의점 정상가", value: won(row.price) },
  ],
}));

/** 같은 브랜드의 맛을 한 줄로 묶는다. 맛마다 다르면 범위로 적는다. */
const TABLE_COLUMNS = ["단백질", "당류", "열량", "정상가", "확인한 맛"];
function buildBrandRows(rows: SeenProduct[], unitName: string) {
  const byBrand = new Map<string, SeenProduct[]>();
  for (const row of rows) byBrand.set(row.product.brand, [...(byBrand.get(row.product.brand) ?? []), row]);
  return [...byBrand.values()]
    .map((items) => {
      const flavors = items.map((item) => splitName(item.name).flavor.replace(/맛$/, "")).filter(Boolean);
      const stores = ["CU", "세븐일레븐"].filter((store) => items.some((item) => item.stores.some((s) => s === store)));
      const { base } = splitName(items[0].name);
      const capacity = "capacity" in items[0].product && unitName === "음료" ? items[0].product.capacity : undefined;
      return {
        top: Math.max(...items.map((item) => item.product.proteinPerServing)),
        value: Math.max(...items.map((item) => item.perThousandWon)),
        label: capacity ? `${base} ${capacity}` : base,
        slug: items[0].slug,
        values: [
          range(items.map((item) => item.product.proteinPerServing), "g"),
          range(items.map((item) => item.product.sugar ?? 0), "g"),
          range(items.map((item) => item.product.calories ?? 0), "kcal"),
          range(items.map((item) => item.price), "원").replace(/\d+/g, (n) => Number(n).toLocaleString("ko-KR")),
          `${flavors.length ? `${flavors.join("·")} · ` : ""}${stores.join("·")}`,
        ],
      };
    })
    .sort((a, b) => b.top - a.top || b.value - a.value);
}
const drinkRows = buildBrandRows(seenDrinks, "음료");
const barRows = buildBrandRows(seenBars, "바");

function StoreTable({ rows }: { rows: ReturnType<typeof buildBrandRows> }) {
  return (
    <>
      {buildGuideRankingList({ columns: TABLE_COLUMNS, rows })}
      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#dce8df] text-[var(--foreground-muted)]">
              <th className="px-3 py-2 font-semibold">제품</th>
              {TABLE_COLUMNS.map((column) => (
                <th key={column} className="whitespace-nowrap px-3 py-2 font-semibold">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-b border-[#eef3ef] align-top">
                <td className="px-3 py-3 font-semibold text-[var(--foreground)]">
                  <Link href={`/product/${row.slug}`} className="underline-offset-4 hover:underline">{row.label}</Link>
                </td>
                {row.values.map((value, index) => (
                  <td key={TABLE_COLUMNS[index]} className={`px-3 py-3 ${index < 4 ? "whitespace-nowrap font-semibold" : "text-[var(--foreground-muted)]"}`}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const PAGE_TITLE = `편의점 단백질 음료 추천 | 편의점 브랜드 ${convDrinks.length}종 비교 · 20g 이상 ${d20.length}종·당류 3g 이하 ${d20LowSugar.length}종`;
const PAGE_DESC = `더단백·셀렉스·하이뮨·뉴케어 올프로틴·랩노쉬·닥터유 등 편의점 유통 브랜드의 단백질 음료 ${convDrinks.length}종을 성분표로 비교했습니다. 한 병 단백질 ${dMin}~${dMax}g, 20g 이상 ${d20.length}종, 그중 당류 3g 이하 ${d20LowSugar.length}종. 가장 높은 제품은 ${dTop.map(label).join("·")}(${dMax}g)입니다. 단백질바 ${convBars.length}종도 함께 정리했습니다.`;
const PAGE_URL = "https://proteinlab.kr/guides/product-selection-comparison/convenience-store-protein-guide";

// 편의점 행사 칸(#cvs-deals)이 KV를 읽어 매달 바뀐다(배포 없이 갱신, 2026-11-28).
export const revalidate = 300;

// 2026-12-09~15 시험: 이달 1+1·2+1 행사 수를 검색 제목 앞에 넣었더니 7일 노출이 30일 속도의 36%(165 vs 453)·평균 순위 1→2.2로
// 떨어져(CTR은 0.4→1.2%, 클릭은 그대로) 12/15 판정대로 원래 제목으로 되돌렸다. 행사 칸(#cvs-deals)은 그대로.
export const metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: PAGE_URL },
};

const selectionSteps = [
  {
    step: "1단계",
    title: "음료 vs 바 먼저 결정",
    body: "이동 중 바로 마실 수 있는 음료형인지, 간단히 씹을 수 있는 바형인지 먼저 정하면 비교 범위가 절반으로 줄어듭니다.",
  },
  {
    step: "2단계",
    title: "단백질 함량 확인",
    body: "제품 라벨의 한 병 또는 한 개 기준 단백질을 확인합니다. 용량이 다르면 총량뿐 아니라 용량당 수치도 같이 봅니다.",
  },
  {
    step: "3단계",
    title: "당류·칼로리 체크",
    body: "당류와 열량은 같은 브랜드 안에서도 제품별로 다를 수 있습니다. 제품명보다 영양정보를 직접 확인합니다.",
  },
  {
    step: "4단계",
    title: "단백질 밀도로 최종 비교",
    body: "비슷한 단백질 함량이라면 칼로리 대비 단백질이 높은 제품이 실질적으로 더 효율적입니다. ProteinLab에서 밀도 기준 정렬로 바로 확인할 수 있습니다.",
  },
];

const commonMistakes = [
  {
    title: "단백질 g만 보고 고르는 경우",
    body: "단백질 총량만으로 제품의 전체 영양 구성을 판단할 수 없습니다. 당류와 열량, 용량을 함께 확인하세요.",
  },
  {
    title: "음료와 바를 같은 기준으로 비교하는 경우",
    body: "음료와 바는 용량·포만감·섭취 상황이 달라 단백질 g만으로 직접 비교하기 어렵습니다. 카테고리를 나눠서 보는 것이 맞습니다.",
  },
  {
    title: "편의점에서 판매 중인지 확인하지 않는 경우",
    body: "ProteinLab의 편의점 큐레이션은 편의점 유통이 확인된 브랜드 기준으로 구성되어 있습니다. 매장마다 입고 품목이 다를 수 있습니다.",
  },
];

const faqItems = [
  {
    question: "편의점 단백질 음료 중 단백질이 가장 많은 제품은?",
    answer: `CU·세븐일레븐 ${CONVENIENCE_SEEN_AS_OF} 공식 행사 목록에서 확인한 음료 ${seenDrinks.length}개 중에서는 ${proteinName}(${pickProtein.product.capacity}, ${pickProtein.product.proteinPerServing}g)입니다. 목록에 없던 제품까지 넓히면, 등록된 편의점 유통 브랜드 음료 ${convDrinks.length}종 중 한 병 단백질이 가장 높은 제품은 ${dTop.map(label).join("·")}(${dMax}g)입니다. 20g 이상은 ${d20.length}종이고, 그중 당류 3g 이하는 ${d20LowSugar.length}종입니다. 매장마다 입고 품목이 다르니 진열된 제품의 라벨로 다시 확인하세요.`,
  },
  {
    question: "편의점 단백질 음료 중 값 대비 단백질이 많은 것은?",
    answer: `편의점 정상가 기준 1위는 ${valueName}입니다. ${won(pickValue.price)}에 단백질 ${pickValue.product.proteinPerServing}g으로, 1,000원당 ${pickValue.perThousandWon.toFixed(1)}g입니다. 확인한 음료 ${seenDrinks.length}개의 정상가는 ${won(Math.min(...seenDrinks.map((row) => row.price)))}~${won(Math.max(...seenDrinks.map((row) => row.price)))}이고, 1+1·2+1 행사를 하면 순서가 달라집니다.`,
  },
  {
    question: "다이어트할 때 편의점에서 고를 만한 단백질 음료는?",
    answer: `열량이 가장 낮은 제품은 ${calorieName}(${pickCalorie.product.calories}kcal·단백질 ${pickCalorie.product.proteinPerServing}g·당류 ${pickCalorie.product.sugar}g)입니다. 확인한 ${seenDrinks.length}개는 모두 당류가 1g보다 적고, 그중 당류 0g은 ${seenZeroSugar.length}개입니다.`,
  },
  {
    question: "편의점 단백질 음료는 무엇부터 비교하나요?",
    answer: "한 병 기준 단백질, 당류, 열량, 용량을 먼저 확인하세요. 병 크기가 다르면 총량과 용량당 수치를 함께 보는 편이 정확합니다.",
  },
  {
    question: "같은 브랜드면 편의점 단백질 음료 성분도 비슷한가요?",
    answer: "제품 라인과 맛에 따라 영양정보가 달라질 수 있습니다. 브랜드 이름만 보지 말고 매장에 놓인 개별 제품의 라벨을 확인하세요.",
  },
  {
    question: "편의점마다 같은 제품을 판매하나요?",
    answer: "매장과 시점에 따라 취급 품목이 다를 수 있습니다. 이 페이지는 등록 제품의 성분 비교 기준을 제공하며 특정 매장의 재고를 보장하지 않습니다.",
  },
];

export default function ConvenienceStoreProteinGuidePage() {
  const jsonLd = buildGuideJsonLd({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: PAGE_URL,
    datePublished: "2026-03-01",
    dateModified: "2026-12-31",
    faq: faqItems,
  });

  return (
    <div className="min-h-screen bg-white">
      {jsonLd.map((item, i) => (<script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />))}

      <Header />

      <section
        className="w-full border-t border-b bg-[var(--hero-bg)]"
        style={{ borderColor: "var(--hero-border)" }}
      >
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides">가이드</Link>
            <span>/</span>
            <Link href="/guides/product-selection-comparison">제품 선택 & 비교</Link>
            <span>/</span>
            <span>편의점 단백질 제품 추천</span>
          </div>
          <div className="mt-3">
            <span className="rounded-md bg-[#eef4ea] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4c7a57]">
              편의점
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">
            편의점 단백질 음료 추천: 편의점 브랜드 음료 {convDrinks.length}종·바 {convBars.length}종 성분 비교
          </h1>
          <p className="mt-2 max-w-3xl break-keep text-sm font-semibold leading-6 text-[#2F3B33]">
            {CONVENIENCE_SEEN_AS_OF} CU·세븐일레븐 공식 행사 목록에서 확인한 단백질 음료 {seenDrinks.length}개를 비교하면, 단백질이 가장 많은 것은 {proteinName}({pickProtein.product.proteinPerServing}g),
            값 대비 단백질이 많은 것은 {valueName}({won(pickValue.price)}에 {pickValue.product.proteinPerServing}g), 열량이 가장 낮은 것은 {calorieName}({pickCalorie.product.calories}kcal),
            나트륨이 가장 낮은 것은 {sodiumName}({sodiumOf(pickSodium)}mg)입니다.
          </p>
          <p className="mt-2 max-w-3xl break-keep text-sm leading-6 text-[#2F3B33]">
            목록에 없던 제품까지 넓혀 편의점 유통 브랜드 음료 {convDrinks.length}종을 보면 한 병 단백질은 {dMin}~{dMax}g이고, 20g 이상은 {d20.length}종,
            그중 당류 3g 이하는 {d20LowSugar.length}종입니다. 단백질이 가장 높은 제품은 {dTop.map(label).join("·")}({dMax}g)
            {dLowSugarPick[0]
              ? `, 20g 이상 중 당류가 가장 낮은 제품은 ${label(dLowSugarPick[0])}(단백질 ${dLowSugarPick[0].proteinPerServing}g·당류 ${dLowSugarPick[0].sugar ?? "-"}g)`
              : ""}
            입니다. 바 {convBars.length}종 중 10g 이상은 {b10.length}종, 가장 높은 제품은 {bTop.map(label).join("·")}({bMax}g)입니다.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            CU, GS25, 세븐일레븐에서 볼 수 있는 더단백·셀렉스·하이뮨·뉴케어 올프로틴·랩노쉬·닥터유(음료), 닥터유·랩노쉬·롯데(바)
            브랜드의 등록 제품을 성분표 기준으로 셌습니다. 매장마다 입고 품목은 다릅니다. 기준일 2026-12-31.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <GuideProductPhotoCards
            contentId="guide:convenience-store-protein-guide"
            group={{
              title: "목적별로 고르면",
              caption: `CU·세븐일레븐 ${CONVENIENCE_SEEN_AS_OF} 공식 행사 목록에 있던 단백질 음료 ${seenDrinks.length}개 가운데 기준마다 1위입니다. 수치는 한 병 기준 성분표, 값은 편의점 정상가입니다.`,
              items: purposeCards,
            }}
          />

          <section id="store-drinks" className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              편의점에서 파는 단백질 음료 {drinkRows.length}개 브랜드 비교표
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              CU·세븐일레븐 공식 행사 목록에서 확인한 {seenDrinks.length}개를 브랜드로 묶어 단백질이 많은 순서로 놓았습니다. 맛마다 다르면 범위로 적었습니다. GS25는 웹에 목록이 없어 확인하지 못했습니다.
            </p>
            <StoreTable rows={drinkRows} />
          </section>

          <ConvenienceStoreDeals />
          <GuideCompareListCta category="drink" slugs={listSlugs} />

          {/* 빠른 이동 */}
          <section className="grid gap-3 md:grid-cols-3">
            <Link
              href="/?curation=convenience"
              className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)] transition-colors hover:bg-[#eef7f1]"
            >
              <p className="font-semibold text-[#24543d]">편의점 단백질 음료 비교</p>
              <p className="mt-1">편의점 유통 브랜드 음료만 필터링해서 단백질·당류·칼로리 기준으로 바로 비교합니다.</p>
            </Link>
            <Link
              href="/bars?curation=convenience"
              className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)] transition-colors hover:bg-[#eef7f1]"
            >
              <p className="font-semibold text-[#24543d]">편의점 단백질 바 비교</p>
              <p className="mt-1">닥터유·랩노쉬·롯데 등 편의점 단백질 바를 성분 기준으로 한 번에 비교합니다.</p>
            </Link>
            <Link
              href="/curation/convenience"
              className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)] transition-colors hover:bg-[#eef7f1]"
            >
              <p className="font-semibold text-[#24543d]">편의점 큐레이션 전체보기</p>
              <p className="mt-1">음료·바 큐레이션과 선택 기준을 한 페이지에서 확인할 수 있습니다.</p>
            </Link>
          </section>

          <section id="store-bars" className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">편의점에서 파는 단백질 바·쉐이크 비교표</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              같은 목록에서 확인한 바·쉐이크 {seenBars.length}개입니다. 바는 1개, 쉐이크는 1봉 기준입니다.
            </p>
            <StoreTable rows={barRows} />
            <Link href="/bars?curation=convenience" className="mt-4 inline-flex text-sm font-semibold text-[#24543d] underline underline-offset-4">
              편의점 단백질 바 성분 비교 바로가기 →
            </Link>
          </section>

          {/* 고르는 순서 */}
          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">편의점에서 단백질 제품 고르는 순서</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {selectionSteps.map((item) => (
                <article key={item.step} className="rounded-2xl border border-[#dce8df] bg-white p-4">
                  <p className="text-xs font-semibold tracking-[0.08em] text-[#2d6a4f]">{item.step}</p>
                  <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 자주 하는 실수 */}
          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">편의점 단백질 제품을 고를 때 자주 하는 실수</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {commonMistakes.map((item) => (
                <article key={item.title} className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4">
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">편의점 단백질 음료 라벨 빠른 확인</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <article className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4">
                <h3 className="text-sm font-semibold text-[#24543d]">한 병 기준</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">단백질·당류·열량이 한 병 전체 기준인지 영양정보에서 확인합니다.</p>
              </article>
              <article className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4">
                <h3 className="text-sm font-semibold text-[#24543d]">원재료</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">우유·대두 등 단백질 원료와 알레르기 표시를 제품별로 확인합니다.</p>
              </article>
              <article className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4">
                <h3 className="text-sm font-semibold text-[#24543d]">재고와 성분 구분</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">등록 성분 정보는 매장 재고를 뜻하지 않습니다. 실제 취급 여부는 방문 매장에서 확인합니다.</p>
              </article>
            </div>
          </section>

          {/* FAQ */}
          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">자주 묻는 질문</h2>
            <div className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <article key={item.question} className="rounded-2xl border border-[#dce8df] bg-white p-4">
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.answer}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 내부 링크 */}
          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">📖 관련 가이드</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--foreground-muted)]">
              <li>
                <Link href="/guides/product-selection-comparison/protein-drink-guide" className="font-semibold text-[#24543d] underline underline-offset-4">
                  단백질 음료 선택 가이드 — 단백질 함량·당류·칼로리 비교 순서
                </Link>
              </li>
              <li>
                <Link href="/guides/product-selection-comparison/diet-protein-drink-guide" className="font-semibold text-[#24543d] underline underline-offset-4">
                  다이어트 단백질 음료 기준 — 칼로리·당류 중심 선택법
                </Link>
              </li>
              <li>
                <Link href="/guides/product-selection-comparison/protein-bar-top10" className="font-semibold text-[#24543d] underline underline-offset-4">
                  단백질바 추천 TOP 10 — 전체 바 성분 비교
                </Link>
              </li>
              <li>
                <Link href="/guides/intake-strategy-health/senior-protein-strategy" className="font-semibold text-[#24543d] underline underline-offset-4">
                  노인 단백질 보충 — 음료·두유·요거트 성분 비교
                </Link>
              </li>
            </ul>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <Link
                href="/?curation=convenience"
                className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 transition-colors hover:bg-[#eef7f1]"
              >
                <p className="text-sm font-semibold text-[#24543d]">편의점 단백질 음료 비교</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                  편의점 브랜드 필터 적용 상태로 단백질·당류·칼로리를 바로 비교할 수 있습니다.
                </p>
              </Link>
              <Link
                href="/bars?curation=convenience"
                className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 transition-colors hover:bg-[#eef7f1]"
              >
                <p className="text-sm font-semibold text-[#24543d]">편의점 단백질 바 비교</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                  편의점 기준 단백질 바를 중량·단백질·당류 데이터 기준으로 한 번에 비교합니다.
                </p>
              </Link>
              <Link
                href="/curation/convenience"
                className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 transition-colors hover:bg-[#eef7f1]"
              >
                <p className="text-sm font-semibold text-[#24543d]">편의점 큐레이션 전체보기</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                  편의점 큐레이션 기준과 음료·바 비교를 한 페이지에서 확인할 수 있습니다.
                </p>
              </Link>
            </div>
          </section>

          {/* CTA */}
          <section className="rounded-[28px] border border-[#dce8df] bg-[#f4faf6] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">편의점 단백질 제품 성분 비교 바로가기</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              ProteinLab에서는 편의점 유통 브랜드 제품을 단백질 함량, 당류, 칼로리, 단백질 밀도 기준으로 직접 비교할 수 있습니다.
              필터와 정렬을 조합해 목적에 맞는 제품을 바로 찾아보세요.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/?curation=convenience"
                className="inline-flex items-center justify-center rounded-xl border border-[#cddfd3] bg-[#24543d] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e4735]"
              >
                편의점 단백질 음료 비교
              </Link>
              <Link
                href="/bars?curation=convenience"
                className="inline-flex items-center justify-center rounded-xl border border-[#cddfd3] bg-white px-5 py-3 text-sm font-semibold text-[#24543d] transition-colors hover:bg-[#eef7f1]"
              >
                편의점 단백질 바 비교
              </Link>
              <Link
                href="/curation/convenience"
                className="inline-flex items-center justify-center rounded-xl border border-[#cddfd3] bg-white px-5 py-3 text-sm font-semibold text-[#24543d] transition-colors hover:bg-[#eef7f1]"
              >
                편의점 큐레이션 전체보기
              </Link>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
