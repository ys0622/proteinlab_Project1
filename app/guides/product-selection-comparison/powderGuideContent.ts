import type { ComparePageConfig, RelatedGuideLink } from "./productCompareShared";
import type { GuideProductCardItem } from "@/app/components/GuideProductPhotoCards";
import { formatProductLabel } from "../../lib/productLabel";
import { powderProducts, type ProductDetailProps } from "@/app/data/products";
import { getPowderProteinPercentage, POWDER_TYPE_LABELS } from "@/app/lib/productFilters";
import { SEO_YEAR } from "@/app/lib/seoYear";
import { POWDER_SCOOPS_PER_SERVING } from "@/app/data/powderScoopCounts";

// 단백질 파우더 가이드 3편(2026-11-03). 수치는 전부 powderProductsData.json(성분표 대조값)에서 계산한다.
// 가격·판매량·외부 순위·효능 표현은 쓰지 않는다. 당류가 표에 없는 제품(null)은 0g으로 보지 않는다.
const BASE = "/guides/product-selection-comparison";

type PowderType = NonNullable<ProductDetailProps["powderType"]>;

const powder = powderProducts;
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();
const label = (p: ProductDetailProps) => formatProductLabel(p.brand, p.name);
const pct = (p: ProductDetailProps) => getPowderProteinPercentage(p);
const pctText = (p: ProductDetailProps) => `${fmt(pct(p))}%`;
const hasSugar = (p: ProductDetailProps) => typeof p.sugar === "number";
const sugarText = (p: ProductDetailProps) => (hasSugar(p) ? `${fmt(p.sugar as number)}g` : "표에 없음");
const kcal = (p: ProductDetailProps) => p.calories ?? 0;
const kcalText = (p: ProductDetailProps) => `${fmt(kcal(p))}kcal`;
const serving = (p: ProductDetailProps) => p.servingSizeG ?? 0;
const carbsOf = (p: ProductDetailProps) => p.nutritionPerBottle?.carbsG;
const carbsMean = (list: ProductDetailProps[]) => {
  const known = list.map(carbsOf).filter((v): v is number => typeof v === "number");
  return known.length ? `${fmt(mean(known))}g` : "-";
};
const typeLabel = (p: ProductDetailProps) => (p.powderType ? POWDER_TYPE_LABELS[p.powderType] : "-");
const ofType = (...types: PowderType[]) => powder.filter((p) => p.powderType != null && types.includes(p.powderType));
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);
const range = (values: number[], unit: string) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${fmt(min)}${unit}` : `${fmt(min)}~${fmt(max)}${unit}`;
};
const sugarMean = (list: ProductDetailProps[]) => {
  const known = list.filter(hasSugar);
  return known.length ? `${fmt(mean(known.map((p) => p.sugar as number)))}g (${known.length}종)` : "표시 제품 없음";
};
const originBadges = (p: ProductDetailProps) => (p.origin === "overseas" ? ["해외 직구"] : []);
const byPctThenSugar = (a: ProductDetailProps, b: ProductDetailProps) =>
  pct(b) - pct(a) || (a.sugar ?? 999) - (b.sugar ?? 999) || kcal(a) - kcal(b);

const powderListLink: RelatedGuideLink = {
  title: "단백질 파우더 전체 비교",
  href: "/powder",
  description: `등록된 파우더 ${powder.length}종을 유형·국내/해외 직구로 나눠 단백질 함량 순으로 봅니다.`,
};
const top10Link: RelatedGuideLink = {
  title: "단백질 파우더 추천 TOP 10",
  href: `${BASE}/protein-powder-top10`,
  description: "단백질 함량(%)이 높고 당류가 낮은 순으로 고른 10종입니다.",
};
const sourceLink: RelatedGuideLink = {
  title: "WPI·WPC·분리대두 파우더 차이",
  href: `${BASE}/wpi-wpc-isp-powder-guide`,
  description: "원료 유형별 평균 단백질 함량과 당류를 데이터로 비교합니다.",
};
const purposeLink: RelatedGuideLink = {
  title: "목적별 단백질 파우더",
  href: `${BASE}/protein-powder-by-purpose`,
  description: "시니어·식사대용·게이너·운동용 파우더의 1회 제공량과 열량을 비교합니다.",
};
const scoopLink: RelatedGuideLink = {
  title: "단백질 보충제 1스쿱 단백질 비교",
  href: `${BASE}/protein-powder-scoop-guide`,
  description: "1회 제공량(1스쿱 기준)·1회 단백질·한 통 회분을 등록 파우더 전체로 비교합니다.",
};
const brandCompareLink: RelatedGuideLink = {
  title: "하이드로웨이 vs ISO 100 비교",
  href: "/compare/optimum-hydrowhey-vs-dymatize-iso100",
  description: "아이솔레이트 보충제 두 제품의 1회 단백질·함량·당류를 나란히 봅니다.",
};
// 2026-12-26 브랜드 종류별 비교(다이마타이즈·칼로바이·마이프로틴).
const lineupLinks: RelatedGuideLink[] = [
  { title: "다이마타이즈 종류별 비교", href: "/compare/dymatize-protein-powder-lineup-comparison", description: "엘리트 웨이와 ISO 100의 원료·지방·열량 차이입니다." },
  { title: "칼로바이 파워쉐이크 종류별 비교", href: "/compare/calobye-powershake-lineup-comparison", description: "아이솔레이트·포대유청·블렌드·믹스의 원료와 1회 수치 차이입니다." },
  { title: "마이프로틴 종류별 비교", href: "/compare/myprotein-impact-whey-lineup-comparison", description: "임팩트 웨이와 아이솔레이트의 단백질·당류 차이입니다." },
];
const seniorCompareLink: RelatedGuideLink = {
  title: "셀렉스 vs 하이뮨 단백질 분말 비교",
  href: "/compare/selex-vs-hymune-protein-powder",
  description: "304g 고소한맛 분말 두 제품의 1회 단백질·열량을 나란히 봅니다.",
};
// 2026-11-12 질문 허브 2개(프로틴 칼로리·단백질 보충제 하루 섭취량).
const caloriesLink: RelatedGuideLink = {
  title: "프로틴 칼로리 비교",
  href: `${BASE}/protein-powder-calories`, // 11/19 수정: `/protein-powder-calories`는 404였다(11/12~)
  description: "단백질 보충제 1회분·1스쿱 열량 낮은 순 전체 순위와 유형별 열량입니다.",
};
const perDayLink: RelatedGuideLink = {
  title: "단백질 보충제 하루 섭취량",
  href: "/guides/intake-strategy-health/protein-powder-per-day",
  description: "1회분·2회분이 하루 권장량의 몇 %인지, 운동할 때 체중별 기준과 함께 계산했습니다.",
};
// 2026-11-14 원료 질문 허브 2개(분리유청단백질·분리대두단백).
const wpiLink: RelatedGuideLink = {
  title: "분리유청단백질(WPI)이란",
  href: "/guides/product-selection-comparison/wpi-protein-guide",
  description: "WPI 뜻·WPC 차이와 WPI만 쓴 프로틴 함량 순위, 혼합 제품의 원료 순서입니다.",
};
const ispLink: RelatedGuideLink = {
  title: "분리대두단백(ISP)이란",
  href: "/guides/product-selection-comparison/isolated-soy-protein-guide",
  description: "분리대두단백 뜻·원산지 확인법과 분리대두단백이 첫 원료인 프로틴 비교입니다.",
};
const milkProteinLink: RelatedGuideLink = {
  title: "MPC·MPI 단백질이란",
  href: "/guides/product-selection-comparison/milk-protein-mpc-mpi-guide",
  description: "농축우유단백(MPC)·분리우유단백(MPI) 뜻과 WPI 차이, 들어간 프로틴의 원료 순서입니다.",
};
const sourceTypesLink: RelatedGuideLink = {
  title: "단백질 원료 종류 정리",
  href: "/guides/basics/protein-source-types",
  description: "WPC·WPI·MPI·분리대두 등 원료 이름이 뜻하는 것을 정리한 기초 가이드입니다.",
};

const fullCardMetrics = (p: ProductDetailProps) => [
  { label: "1회 단백질", value: `${fmt(p.proteinPerServing)}g` },
  { label: "단백질 함량", value: pctText(p) },
  { label: "당류", value: sugarText(p) },
  { label: "열량", value: kcalText(p) },
  { label: "1회 제공량", value: `${fmt(serving(p))}g` },
];
const card = (p: ProductDetailProps, rank?: number, extraBadges: string[] = []): GuideProductCardItem => ({
  slug: p.slug,
  rank,
  badges: [...extraBadges, ...originBadges(p)],
  metrics: fullCardMetrics(p),
});

// ---------- 1) 단백질 파우더 추천 TOP 10 ----------
const generalTypes: PowderType[] = ["whey", "isolate", "plant", "egg", "blend", "senior"];
const generalPool = ofType(...generalTypes);
const top10Eligible = generalPool.filter(hasSugar).sort(byPctThenSugar);
const top10 = top10Eligible.slice(0, 10);
const noSugarGeneral = generalPool.filter((p) => !hasSugar(p)).sort(byPctThenSugar);
const top10OverseasCount = top10.filter((p) => p.origin === "overseas").length;
const top10ZeroSugar = top10.filter((p) => p.sugar === 0).length;
const excludedGainerMeal = ofType("gainer", "meal");
// 2026-11-29 빙 '단백질 보충제 추천' 첫 화면 밖(상위는 목적별 TOP 5 목록 글) → 목적별 추천을 데이터로 계산해 첫 답·본문에 둔다.
const wpiOnly = (p: ProductDetailProps) => /^(분리유청단백(\(WPI\))?|WPI)$/.test((p.proteinSource ?? "").trim());
const pickWpi = top10.find(wpiOnly) ?? top10[0];
const pickLowKcal = [...top10Eligible].filter((p) => p.proteinPerServing >= 20 && p.calories != null).sort((a, b) => kcal(a) - kcal(b) || pct(b) - pct(a))[0];
const pickMaxProtein = [...top10Eligible].sort((a, b) => b.proteinPerServing - a.proteinPerServing || pct(b) - pct(a))[0];
const pickPlant = [...ofType("plant")].sort(byPctThenSugar)[0];
const pickWhey = [...ofType("whey")].filter(hasSugar).sort(byPctThenSugar)[0];
const pickSenior = [...ofType("senior")].sort((a, b) => pct(b) - pct(a))[0];
const pickSeniorTies = pickSenior ? ofType("senior").filter((p) => fmt(pct(p)) === fmt(pct(pickSenior))).length : 0;
const pickLine = (p: ProductDetailProps) => `${label(p)}(1회 ${fmt(p.proteinPerServing)}g · 함량 ${pctText(p)} · ${kcalText(p)} · 당류 ${sugarText(p)})`;

const lactoseFreePowders = powder.filter((p) => p.name.includes("락토프리"));

export const proteinPowderTop10Config: ComparePageConfig = {
  slug: "protein-powder-top10",
  // 2026-11-18 빙 '단백질 보충제 추천' 1~8위에 없음('파우더 추천'은 2위) → 제목 앞에 '보충제'와 데이터 수치.
  title: "단백질 보충제·파우더 추천 TOP 10 | 함량·당류 비교",
  seoTitle: `단백질 보충제 추천 TOP 10 (${SEO_YEAR}) | 파우더 ${powder.length}종 중 함량 ${range(top10.map(pct), "%")}·당류 0g ${top10ZeroSugar}종`,
  // 2026-12-16: 네이버 30일 노출 1,840·CTR 1.7% → 설명 앞에 1위 제품과 계산 수치(설명 수치 실험 1209-2·3에서 CTR이 오름).
  description: `단백질 보충제 추천 1위는 ${label(top10[0])}(함량 ${pctText(top10[0])}·1회 단백질 ${fmt(top10[0].proteinPerServing ?? 0)}g·당류 ${fmt(top10[0].sugar ?? 0)}g). 등록 파우더 ${powder.length}종 중 게이너·식사대용을 빼고 단백질 함량이 높고 당류가 낮은 10종을 골랐습니다. TOP 10은 1회 단백질 ${range(top10.map((p) => p.proteinPerServing ?? 0), "g")}·당류 0g ${top10ZeroSugar}종이며 성분표 수치로 비교합니다.`,
  keywords: ["단백질 파우더 추천", "단백질 보충제 추천", "프로틴 파우더 추천", "단백질 함량 높은 보충제", "저당 단백질 파우더", "WPI 보충제 추천"],
  badge: "파우더 TOP 10",
  readingTime: "5분 읽기",
  updatedAt: "2026-12-29",
  methodologyNote: `ProteinLab 파우더 ${powder.length}종 성분표 기준 · 게이너·식사대용 제외 · 당류 표시 제품만 순위`,
  intro: `단백질 보충제(파우더)는 1회 제공량이 ${range(powder.map(serving), "g")}로 제품마다 달라서 1회 단백질 g만 보면 비교가 어렵습니다. 그래서 이 순위는 1회 제공량 중 단백질이 차지하는 비율(단백질 함량 %)을 먼저 보고, 같으면 당류가 낮은 순으로 정했습니다. 게이너·식사대용 ${excludedGainerMeal.length}종은 목적이 달라 따로 다룹니다.`,
  summary: [
    `1위는 ${label(top10[0])}(단백질 함량 ${pctText(top10[0])}, 1회 ${fmt(top10[0].proteinPerServing)}g, 당류 ${sugarText(top10[0])})입니다.`,
    `TOP 10의 단백질 함량은 ${range(top10.map(pct), "%")}이고, 10종 중 ${top10ZeroSugar}종은 당류 0g입니다. 해외 직구 제품은 ${top10OverseasCount}종입니다.`,
    `목적별로는 유당이 신경 쓰이면 ${label(pickWpi)}, 열량을 줄이려면 ${label(pickLowKcal)}(${kcalText(pickLowKcal)}), 한 번에 많이 먹으려면 ${label(pickMaxProtein)}(1회 ${fmt(pickMaxProtein.proteinPerServing)}g), 우유 단백질을 피하려면 ${label(pickPlant)}입니다(아래 '목적별 추천').`,
    `당류가 성분표에 없는 제품 ${noSugarGeneral.length}종은 순위에서 빼고 아래에 따로 적었습니다(당류를 0g으로 보지 않음).`,
  ],
  comparisonTitle: "단백질 파우더 TOP 10 (함량 높은 순 · 같으면 당류 낮은 순)",
  comparisonColumns: ["1회 단백질", "단백질 함량", "당류", "열량", "원료"],
  comparisonRows: top10.map((p, i) => ({
    label: `${i + 1}. ${label(p)}${p.origin === "overseas" ? " (해외 직구)" : ""}`,
    values: [`${fmt(p.proteinPerServing)}g / ${fmt(serving(p))}g`, pctText(p), sugarText(p), kcalText(p), p.proteinSource ?? "-"],
  })),
  productCards: [
    {
      title: "TOP 10 사진으로 보기",
      caption: "사진·이름을 누르면 성분표가 있는 상세 페이지로, 버튼을 누르면 쿠팡으로 갑니다. 사진은 준비 중인 제품이 있습니다.",
      items: top10.map((p, i) => card(p, i + 1, [typeLabel(p)])),
      moreLink: { href: "/powder", label: `파우더 ${powder.length}종 전체 비교 보기 →` },
    },
  ],
  sections: [
    {
      title: "목적별 단백질 보충제 추천",
      items: [
        { title: "유당이 신경 쓰이면: WPI 단독 제품", body: `${pickLine(pickWpi)}. 분리유청단백(WPI)은 유청을 한 번 더 걸러 유당·지방이 적고 단백질 비율이 높은 원료입니다. 유당이 아예 없다는 뜻은 아니니 유당불내증이 심하면 식물성 제품이나 성분표의 '유당' 표시를 먼저 확인하세요.`, slugs: [pickWpi.slug] },
        { title: "열량을 줄이려면(다이어트): 당류 표시·1회 단백질 20g 이상 중 열량 최저", body: `${pickLine(pickLowKcal)}. 당류가 표시된 제품 중 1회 단백질이 20g 이상이면서 열량이 가장 낮습니다.`, slugs: [pickLowKcal.slug] },
        { title: "한 번에 많이 먹으려면(운동 후): 1회 단백질 최대", body: `${pickLine(pickMaxProtein)}. 1회 제공량이 ${fmt(serving(pickMaxProtein))}g으로 커서 열량도 함께 높습니다. 한 끼 단백질 목표는 체중 1kg당 약 0.25g(ISSN 2017)이라 60kg이면 15g, 80kg이면 20g입니다.`, slugs: [pickMaxProtein.slug] },
        { title: "우유 단백질을 피하려면: 식물성(완두·대두)", body: `${pickLine(pickPlant)}. 등록 식물성 파우더 ${ofType("plant").length}종 중 단백질 함량이 가장 높습니다.`, slugs: [pickPlant.slug] },
        { title: "무난한 일반 웨이(WPC 혼합)", body: pickWhey ? `${pickLine(pickWhey)}. 농축유청(WPC)이 들어간 일반 웨이 ${ofType("whey").length}종 중 함량 1위입니다. WPI 단독보다 유당·지방이 조금 더 남아 있습니다.` : "등록된 일반 웨이 제품이 없습니다.", slugs: pickWhey ? [pickWhey.slug] : [] },
        { title: "50대 이상: 시니어용 단백질", body: pickSenior ? `${label(pickSenior)}(1회 ${fmt(pickSenior.proteinPerServing)}g · 함량 ${pctText(pickSenior)})이 시니어용 ${ofType("senior").length}종 중 단백질 함량이 가장 높습니다${pickSeniorTies > 1 ? `(같은 함량 ${pickSeniorTies}종)` : ""}. 시니어용은 단백질 외 성분 비중이 커서 TOP 10(함량 ${range(top10.map(pct), "%")})과 따로 봅니다. 65세 이상 권장섭취량은 남자 60g·여자 50g입니다(2025 한국인 영양소 섭취기준). 시니어 제품 비교 가이드에서 정리했습니다.` : "시니어용 제품은 목적별 가이드에서 비교합니다.", slugs: pickSenior ? [pickSenior.slug] : [] },
      ],
    },
    {
      title: "순위를 정한 기준",
      items: [
        { title: "1. 단백질 함량(%)", body: `1회 단백질 ÷ 1회 제공량 × 100으로 계산합니다. 1회 제공량이 ${fmt(Math.min(...top10.map(serving)))}g인 제품과 ${fmt(Math.max(...top10.map(serving)))}g인 제품을 같은 기준으로 놓기 위해서입니다.` },
        { title: "2. 같으면 당류, 그다음 열량", body: `함량이 같은 제품은 당류가 낮은 쪽, 그래도 같으면 1회 열량이 낮은 쪽을 앞에 두었습니다.` },
        { title: "3. 제외한 제품", body: `게이너 ${ofType("gainer").length}종(1회 탄수화물 평균 ${carbsMean(ofType("gainer"))})과 식사대용 ${ofType("meal").length}종(평균 ${carbsMean(ofType("meal"))})은 단백질 외 성분 비중이 큰 제품이라 이 순위에서 뺐습니다. 목적별 가이드에서 따로 비교합니다.` },
      ],
    },
    {
      title: "당류가 성분표에 없는 제품",
      items: noSugarGeneral.map((p) => ({
        title: `${label(p)} (${typeLabel(p)})`,
        body: `단백질 함량 ${pctText(p)}, 1회 단백질 ${fmt(p.proteinPerServing)}g, 열량 ${kcalText(p)}. 표에 당류 줄이 없어 순위에서 뺐습니다. 당류는 제품 표시를 직접 확인하세요.`,
      })),
    },
    {
      title: "TOP 10을 읽을 때 주의할 점",
      items: [
        { title: "1회 제공량이 다릅니다", body: "함량 %가 같아도 1회 제공량이 크면 1회 단백질 g과 열량이 함께 커집니다. 표의 '1회 단백질 / 1회 제공량'을 같이 보세요." },
        { title: "원료 표기는 제품마다", body: "같은 '아이솔레이트'라도 분리유청단백(WPI)만 쓴 제품과 다른 원료를 섞은 제품이 있습니다. 원료 차이는 원료별 가이드에서 정리했습니다." },
        { title: "해외 직구 제품", body: `TOP 10 중 ${top10OverseasCount}종은 해외 직구 제품입니다. 배송·표시 사항이 국내 유통 제품과 다를 수 있으니 상세 페이지의 성분표를 확인하세요.` },
      ],
    },
  ],
  faq: [
    { question: "단백질 함량이 가장 높은 파우더는 무엇인가요?", answer: `당류가 표시된 제품 중에서는 ${label(top10[0])}(${pctText(top10[0])})입니다. 당류 표시가 없는 제품까지 포함하면 ${label(noSugarGeneral[0])}도 ${pctText(noSugarGeneral[0])}입니다.` },
    { question: "다이어트용 단백질 보충제는 무엇이 좋나요?", answer: `당류가 표시되고 1회 단백질이 20g 이상인 제품 중 열량이 가장 낮은 것은 ${pickLine(pickLowKcal)}입니다. 열량은 1회 제공량에 따라 달라지니 타는 물·우유 열량도 함께 계산하세요.` },
    { question: "유당불내증이면 어떤 단백질 보충제를 고르나요?", answer: `유당이 적은 WPI 단독 제품(예: ${label(pickWpi)})이나 우유 단백질이 없는 식물성 제품(예: ${label(pickPlant)})을 먼저 봅니다. 이름에 락토프리가 붙은 파우더는 등록 ${powder.length}종 중 ${lactoseFreePowders.length}종(${lactoseFreePowders.map(label).join(", ")})입니다. WPI도 유당이 완전히 없지는 않으니 증상이 심하면 락토프리나 식물성을 고르세요.` },
    { question: "단백질 보충제와 단백질 파우더는 같은 건가요?", answer: `물이나 우유에 타 먹는 가루 형태의 단백질 보충제를 이 사이트에서는 '단백질 파우더'로 분류합니다(등록 ${powder.length}종). 병·팩에 담긴 완제품은 단백질 음료, 1회분 파우치·스틱은 단백질 쉐이크로 따로 비교합니다. 이 TOP 10은 파우더 중 게이너·식사대용을 뺀 제품의 순위입니다.` },
    { question: "단백질 함량(%)은 어떻게 계산했나요?", answer: "성분표의 1회 제공량(g)에 들어 있는 단백질(g)을 1회 제공량으로 나누고 100을 곱했습니다. 예를 들어 30g 중 27g이 단백질이면 90%입니다." },
    { question: "게이너와 식사대용 파우더는 왜 빠졌나요?", answer: `1회 제공량이 크고 탄수화물·열량 비중이 큰 제품이라 단백질 함량으로 줄을 세우면 목적과 맞지 않습니다. 게이너 ${ofType("gainer").length}종·식사대용 ${ofType("meal").length}종은 목적별 가이드에서 비교합니다.` },
    { question: "당류 0g인 단백질 파우더는 몇 종인가요?", answer: `등록 ${powder.length}종 중 성분표 당류가 0g인 제품은 ${powder.filter((p) => p.sugar === 0).length}종입니다. 단백질 함량이 높은 순으로 ${powder.filter((p) => p.sugar === 0).sort((a, b) => pct(b) - pct(a)).slice(0, 5).map((p) => `${label(p)}(${pctText(p)})`).join(", ")}입니다. 당류 줄이 아예 없는 제품 ${powder.filter((p) => !hasSugar(p)).length}종은 0g으로 세지 않았습니다.` },
    { question: "해외 직구 제품도 순위에 들어가나요?", answer: `네. 국내 유통 제품과 같은 기준으로 계산했고, TOP 10 중 ${top10OverseasCount}종이 해외 직구 제품입니다. 표와 카드에 '해외 직구'로 표시했습니다.` },
  ],
  relatedGuides: [powderListLink, scoopLink, caloriesLink, wpiLink, sourceLink, purposeLink, brandCompareLink, ...lineupLinks, sourceTypesLink],
  purchaseLinks: top10.slice(0, 3).map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};

// ---------- 2) WPI·WPC·분리대두 원료별 ----------
type SourceGroup = { key: PowderType; name: string; list: ProductDetailProps[] };
const sourceGroups: SourceGroup[] = [
  { key: "isolate", name: "아이솔레이트(WPI)", list: ofType("isolate") },
  { key: "whey", name: "웨이(WPC 포함)", list: ofType("whey") },
  { key: "plant", name: "식물성", list: ofType("plant") },
  { key: "blend", name: "혼합(유청+대두)", list: ofType("blend") },
];
const sourceMatch = (re: RegExp) => powder.filter((p) => re.test(p.proteinSource ?? ""));
const withWpi = sourceMatch(/WPI|분리유청/);
const withWpc = sourceMatch(/WPC|농축유청/);
const withIsp = sourceMatch(/ISP|분리대두/);
const isoGroup = sourceGroups[0];
const blendGroup = sourceGroups[3];
const isoMeanPct = mean(isoGroup.list.map(pct));
const blendMeanPct = mean(blendGroup.list.map(pct));
const isoLowest = [...isoGroup.list].sort((a, b) => pct(a) - pct(b))[0];
const sourceCardsPerGroup = (g: SourceGroup) => [...g.list].sort(byPctThenSugar).slice(0, 4);

export const wpiWpcIspPowderConfig: ComparePageConfig = {
  slug: "wpi-wpc-isp-powder-guide",
  title: "WPI·WPC·분리대두 파우더 차이 | 원료별 함량·당류",
  seoTitle: "WPI·WPC·분리대두 단백질 파우더 차이 — 원료별 함량·당류 비교",
  // 2026-12-09: 네이버 30일 노출 1,084·CTR 1.1%(평균 1.5위). 설명 첫 줄에 계산한 평균 함량을 먼저 쓴다.
  description: `WPI(분리유청)·WPC(농축유청)·분리대두 파우더 차이를 성분표 ${sourceGroups.reduce((n, g) => n + g.list.length, 0)}종으로 계산했습니다. 평균 단백질 함량은 ${sourceGroups.map((g) => `${g.name} ${fmt(mean(g.list.map(pct)))}%(${g.list.length}종)`).join("·")}, 평균 당류는 ${sourceGroups.map((g) => `${g.name} ${sugarMean(g.list).replace(/ \(\d+종\)$/, "")}`).join("·")}. 원료 이름 읽는 법과 유형별 함량 높은 제품까지 정리했습니다.`,
  keywords: ["WPI WPC 차이", "분리유청단백 농축유청단백 차이", "분리대두단백 파우더", "아이솔레이트 단백질 파우더", "WPI 단백질 함량", "식물성 단백질 파우더"],
  badge: "원료별 비교",
  readingTime: "5분 읽기",
  updatedAt: "2026-12-29",
  methodologyNote: `ProteinLab 파우더 ${powder.length}종 중 4개 유형 ${sourceGroups.reduce((n, g) => n + g.list.length, 0)}종 · 평균은 산술평균 · 당류는 표시 제품만`,
  intro: `단백질 파우더 이름에 붙는 WPI·WPC·ISP는 단백질 원료 이름입니다. 등록 제품을 원료 유형으로 묶어 보면 아이솔레이트 ${isoGroup.list.length}종의 평균 단백질 함량은 ${fmt(isoMeanPct)}%, 혼합 ${blendGroup.list.length}종은 ${fmt(blendMeanPct)}%입니다. 다만 같은 유형 안에서도 제품별 차이가 있어 개별 성분표를 함께 봐야 합니다.`,
  summary: [
    `평균 단백질 함량은 ${sourceGroups.map((g) => `${g.name} ${fmt(mean(g.list.map(pct)))}%`).join(", ")}입니다.`,
    `평균 당류(표시 제품만)는 ${sourceGroups.map((g) => `${g.name} ${sugarMean(g.list)}`).join(", ")}입니다.`,
    `원료 표기로 세면 등록 ${powder.length}종 중 분리유청(WPI) 포함 ${withWpi.length}종, 농축유청(WPC) 포함 ${withWpc.length}종, 분리대두(ISP) 포함 ${withIsp.length}종입니다(여러 원료를 섞은 제품은 중복).`,
  ],
  comparisonTitle: "원료 유형별 평균 (성분표 1회 제공량 기준)",
  comparisonColumns: sourceGroups.map((g) => g.name),
  comparisonRows: [
    { label: "등록 제품 수", values: sourceGroups.map((g) => `${g.list.length}종`) },
    { label: "평균 단백질 함량", values: sourceGroups.map((g) => `${fmt(mean(g.list.map(pct)))}%`) },
    { label: "함량 범위", values: sourceGroups.map((g) => range(g.list.map(pct), "%")) },
    { label: "평균 1회 단백질", values: sourceGroups.map((g) => `${fmt(mean(g.list.map((p) => p.proteinPerServing)))}g`) },
    { label: "평균 당류", values: sourceGroups.map((g) => sugarMean(g.list)) },
    { label: "평균 열량", values: sourceGroups.map((g) => `${fmt(mean(g.list.map(kcal)))}kcal`) },
    { label: "해외 직구", values: sourceGroups.map((g) => `${g.list.filter((p) => p.origin === "overseas").length}종`) },
  ],
  productCards: sourceGroups.map((g) => ({
    title: `${g.name} · 함량 높은 순`,
    caption: `${g.name} ${g.list.length}종 중 단백질 함량 상위 ${Math.min(4, g.list.length)}종입니다. 원료: ${[...new Set(sourceCardsPerGroup(g).map((p) => p.proteinSource))].slice(0, 2).join(" / ")}${sourceCardsPerGroup(g).length > 2 ? " 등" : ""}`,
    items: sourceCardsPerGroup(g).map((p) => card(p)),
  })),
  sections: [
    {
      title: "원료 이름 읽는 법",
      items: [
        { title: "WPC · 농축유청단백", body: "우유에서 치즈를 만들고 남는 유청(whey)의 단백질을 농축한 원료입니다. 성분표 원재료명에 '농축유청단백' 또는 WPC로 적힙니다." },
        { title: "WPI · 분리유청단백", body: "유청에서 지방과 유당을 더 걸러 내 단백질 비율을 높인 원료입니다. '가수분해(H)'가 붙은 HWPI는 단백질을 잘게 분해한 원료입니다." },
        { title: "ISP · 분리대두단백", body: "대두(콩)에서 단백질을 분리한 식물성 원료입니다. 등록 제품에서는 유청과 섞어 쓰는 혼합형·시니어·식사대용 제품에 많이 들어 있습니다." },
      ],
    },
    {
      title: "데이터로 본 원료 유형 차이",
      items: [
        { title: "아이솔레이트가 평균 함량이 높습니다", body: `아이솔레이트 ${isoGroup.list.length}종의 평균 함량은 ${fmt(isoMeanPct)}%입니다. 다만 ${label(isoLowest)}처럼 1회 ${fmt(serving(isoLowest))}g에 단백질 ${fmt(isoLowest.proteinPerServing)}g(${pctText(isoLowest)})인 제품도 있어 이름만으로 판단하지 않는 편이 맞습니다.` },
        { title: "혼합형은 1회 제공량과 열량이 큽니다", body: `혼합 ${blendGroup.list.length}종은 평균 함량 ${fmt(blendMeanPct)}%로 낮지만, 1회 제공량이 ${range(blendGroup.list.map(serving), "g")}로 큰 편이라 평균 1회 단백질은 ${fmt(mean(blendGroup.list.map((p) => p.proteinPerServing)))}g으로 아이솔레이트(${fmt(mean(isoGroup.list.map((p) => p.proteinPerServing)))}g)와 큰 차이가 없습니다. 열량도 평균 ${fmt(mean(blendGroup.list.map(kcal)))}kcal로 함께 높습니다.` },
        { title: "당류는 유형보다 제품", body: `당류 0g 제품은 아이솔레이트에 ${isoGroup.list.filter((p) => p.sugar === 0).length}종, 혼합에 ${blendGroup.list.filter((p) => p.sugar === 0).length}종 있습니다. 당류가 표에 없는 제품(${sourceGroups.flatMap((g) => g.list).filter((p) => !hasSugar(p)).map(label).join(", ")})은 평균에서 뺐습니다.` },
      ],
    },
    {
      title: "이 가이드의 한계",
      items: [
        { title: "유형은 ProteinLab 분류", body: "유형은 제품명과 원재료 표기로 ProteinLab이 나눈 것입니다. 아이솔레이트로 분류한 제품 중에도 분리우유단백(MPI)·분리대두단백을 함께 쓴 제품이 있습니다." },
        { title: "제품 수가 적은 유형", body: `식물성 ${sourceGroups[2].list.length}종은 등록 수가 적어 평균이 제품 한두 개에 흔들릴 수 있습니다.` },
        { title: "효과 비교가 아닙니다", body: "이 페이지는 성분표 수치만 비교합니다. 원료별 흡수나 효과 차이는 다루지 않습니다." },
      ],
    },
  ],
  faq: [
    { question: "WPI와 WPC는 무엇이 다른가요?", answer: "둘 다 유청 단백질 원료입니다. WPI(분리유청단백)는 유청에서 지방·유당을 더 걸러 낸 원료이고, WPC(농축유청단백)는 유청 단백질을 농축한 원료입니다. 원료 설명은 '단백질 원료 종류 정리' 가이드에 더 자세히 있습니다." },
    { question: "유당불내증이면 WPI와 WPC 중 무엇이 낫나요?", answer: `유당을 더 걸러 낸 WPI가 낫습니다. 다만 WPI에도 유당이 조금 남을 수 있어, 증상이 심하면 이름에 락토프리가 붙은 제품(${lactoseFreePowders.map(label).join(", ")})이나 유청을 쓰지 않은 식물성 제품을 고르세요. 우유 단백질 알레르기라면 WPI·WPC·락토프리 모두 피해야 합니다.` },
    { question: "아이솔레이트 파우더는 단백질 함량이 얼마나 되나요?", answer: `등록 아이솔레이트 ${isoGroup.list.length}종의 단백질 함량은 ${range(isoGroup.list.map(pct), "%")}, 평균 ${fmt(isoMeanPct)}%입니다.` },
    { question: "분리대두단백(ISP)만 쓴 파우더도 있나요?", answer: `등록 제품 중 분리대두단백이 들어간 제품은 ${withIsp.length}종이고 대부분 유청과 섞은 제품입니다. 분리대두단백만 쓴 제품은 ${withIsp.filter((p) => /^분리대두단백(\(ISP\))?$/.test(p.proteinSource ?? "")).length}종(${withIsp.filter((p) => /^분리대두단백(\(ISP\))?$/.test(p.proteinSource ?? "")).map(label).join(", ")})입니다.` },
    { question: "원료 유형별 당류 차이가 있나요?", answer: `표시 제품 평균은 ${sourceGroups.map((g) => `${g.name} ${sugarMean(g.list)}`).join(", ")}입니다. 유형보다 제품별 차이가 커서 성분표의 당류 줄을 직접 확인하는 편이 정확합니다.` },
  ],
  relatedGuides: [wpiLink, ispLink, milkProteinLink, sourceTypesLink, powderListLink, top10Link, scoopLink, purposeLink, brandCompareLink, ...lineupLinks],
  purchaseLinks: sourceGroups
    .map((g) => [...g.list].sort(byPctThenSugar)[0])
    .filter((p): p is ProductDetailProps => Boolean(p))
    .slice(0, 3)
    .map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};

// ---------- 3) 목적별 ----------
type PurposeGroup = { name: string; list: ProductDetailProps[] };
const workout = ofType("whey", "isolate", "blend", "plant", "egg");
const senior = ofType("senior");
const meal = ofType("meal");
const gainer = ofType("gainer");
const purposeGroups: PurposeGroup[] = [
  { name: "운동용(일반 보충제)", list: workout },
  { name: "시니어", list: senior },
  { name: "식사대용", list: meal },
  { name: "게이너", list: gainer },
];
const gainerOver1000 = gainer.filter((p) => kcal(p) >= 1000);
const gainerSorted = [...gainer].sort((a, b) => serving(b) - serving(a));
const seniorNoSugar = senior.filter((p) => !hasSugar(p));
const mealNoSugar = meal.filter((p) => !hasSugar(p));
// 2027-01-01: 네이버 30일 노출 410·클릭 6. 평균·범위만 있고 목적별로 고른 제품이 없었고, 계산 문장이 게이너를 빼고 "단백질이 가장 많은 제품은 34g"이라고 답했다.
// 목적별 제품을 성분표 수치로 골라 첫 답·카드에 둔다. 게이너는 1회 양이 달라 100g 기준을 같이 쓴다.
const per100 = (p: ProductDetailProps, value: number) => (serving(p) > 0 ? (value / serving(p)) * 100 : 0);
const sugar100 = (p: ProductDetailProps) => per100(p, p.sugar ?? 0);
const mean100 = (list: ProductDetailProps[], value: (p: ProductDetailProps) => number | undefined | null) => {
  const known = list.filter((p) => typeof value(p) === "number");
  return fmt(mean(known.map((p) => per100(p, value(p) as number))));
};
const purposeWorkout = [...workout].filter(hasSugar).sort(byPctThenSugar)[0];
const purposeGainer = [...gainer].filter(hasSugar).sort((a, b) => sugar100(a) - sugar100(b))[0];
const purposeGainerProtein = [...gainer].sort((a, b) => pct(b) - pct(a))[0];
const purposeGainerSmall = [...gainer].sort((a, b) => serving(a) - serving(b))[0];
const purposeSenior = [...senior].sort((a, b) => b.proteinPerServing - a.proteinPerServing || kcal(a) - kcal(b))[0];
const purposeMeal = [...meal].sort((a, b) => b.proteinPerServing - a.proteinPerServing || kcal(a) - kcal(b))[0];
const unflavored = workout.filter((p) => p.flavor === "무맛" || p.name.includes("무맛")).sort(byPctThenSugar);
const purposeUnflavored = unflavored.filter((p) => p.powderType === "plant" && hasSugar(p))[0];
const purposeCards: { item: ProductDetailProps; badge: string }[] = [
  { item: purposeWorkout, badge: "운동용 · 함량 1위" },
  { item: purposeGainer, badge: "게이너 · 100g당 당류 최저" },
  { item: purposeGainerSmall, badge: `게이너 · 1회 ${fmt(serving(purposeGainerSmall))}g` },
  { item: purposeSenior, badge: "시니어 · 단백질 최다 중 최저 열량" },
  { item: purposeMeal, badge: "식사대용 · 1회 단백질 1위" },
  { item: purposeUnflavored, badge: "무맛 · 유청 없음" },
];

export const proteinPowderByPurposeConfig: ComparePageConfig = {
  slug: "protein-powder-by-purpose",
  title: "목적별 단백질 파우더 비교 | 시니어·식사대용·게이너·운동용",
  seoTitle: "목적별 단백질 파우더 — 시니어·식사대용·게이너·운동용 비교",
  // 2026-12-18: 네이버 7일 노출 262·CTR 0.4%(평균 1.7위). 다이마타이즈·옵티멈 브랜드 설명(라인별 1회 수치, 12/11)과
  // 스쿱 가이드(중앙값·대표 수치) 실험에서 CTR이 오른 방식대로, 목적별 1회 단백질 평균·열량을 설명 앞에 둔다.
  description: `단백질 파우더 ${powder.length}종 목적별 1회 기준: 운동용 단백질 평균 ${fmt(mean(workout.map((p) => p.proteinPerServing ?? 0)))}g·${range(workout.map(kcal), "kcal")}, 시니어 ${fmt(mean(senior.map((p) => p.proteinPerServing ?? 0)))}g·${range(senior.map(kcal), "kcal")}, 식사대용 ${fmt(mean(meal.map((p) => p.proteinPerServing ?? 0)))}g, 게이너는 1회 ${range(gainer.map(serving), "g")}에 최대 ${fmt(Math.max(...gainer.map(kcal)))}kcal. 성분표 수치로 비교합니다.`,
  keywords: ["목적별 단백질 파우더", "시니어 단백질 분말", "게이너 칼로리", "식사대용 쉐이크 파우더", "운동용 단백질 보충제", "단백질 파우더 종류"],
  badge: "목적별 비교",
  readingTime: "5분 읽기",
  updatedAt: "2027-01-01",
  methodologyNote: `ProteinLab 파우더 ${powder.length}종 성분표 1회 제공량 기준 · 운동용 = 웨이·아이솔레이트·혼합·식물성·난백`,
  intro: `목적별로 하나씩 고르면 운동용은 ${label(purposeWorkout)}(1회 ${fmt(serving(purposeWorkout))}g에 단백질 ${fmt(purposeWorkout.proteinPerServing)}g·${kcalText(purposeWorkout)}), 체중을 늘리려는 게이너는 ${label(purposeGainer)}(1회 ${fmt(serving(purposeGainer))}g에 ${kcalText(purposeGainer)}), 시니어는 ${label(purposeSenior)}(단백질 ${fmt(purposeSenior.proteinPerServing)}g·${kcalText(purposeSenior)}), 식사대용은 ${label(purposeMeal)}(단백질 ${fmt(purposeMeal.proteinPerServing)}g·${kcalText(purposeMeal)})입니다. 등록 파우더 ${powder.length}종의 성분표로 골랐고, 고른 기준은 아래에 적었습니다.`,
  summary: [
    `게이너 ${gainer.length}종은 1회 열량이 ${range(gainer.map(kcal), "kcal")}지만 100g으로 맞추면 평균 ${mean100(gainer, kcal)}kcal로, 운동용 평균 ${mean100(workout, kcal)}kcal와 비슷합니다. 차이는 1회에 먹는 양(${range(gainer.map(serving), "g")})과 탄수화물입니다.`,
    `게이너는 당류 차이가 큽니다. 100g당 ${[...gainer].sort((a, b) => sugar100(a) - sugar100(b)).map((p) => `${label(p)} ${fmt(sugar100(p))}g`).join(", ")}입니다.`,
    `시니어 분말 ${senior.length}종 중 ${seniorNoSugar.length}종은 성분표에 당류 줄이 없습니다. 이 경우 당류를 0g으로 보지 않습니다.`,
    `식사대용 ${meal.length}종은 1회 ${range(meal.map(kcal), "kcal")}입니다. 물에만 타면 열량은 운동용(평균 ${fmt(mean(workout.map(kcal)))}kcal)과 큰 차이가 없습니다.`,
    `평균 단백질 함량은 ${purposeGroups.map((g) => `${g.name} ${fmt(mean(g.list.map(pct)))}%`).join(", ")}입니다.`,
  ],
  firstProductCardsBeforeTable: true,
  comparisonTitle: "목적별 파우더 수치 범위 (1회 제공량 기준)",
  comparisonColumns: purposeGroups.map((g) => g.name),
  comparisonRows: [
    { label: "등록 제품 수", values: purposeGroups.map((g) => `${g.list.length}종`) },
    { label: "1회 제공량", values: purposeGroups.map((g) => range(g.list.map(serving), "g")) },
    { label: "1회 열량", values: purposeGroups.map((g) => range(g.list.map(kcal), "kcal")) },
    { label: "평균 1회 단백질", values: purposeGroups.map((g) => `${fmt(mean(g.list.map((p) => p.proteinPerServing)))}g`) },
    { label: "평균 단백질 함량", values: purposeGroups.map((g) => `${fmt(mean(g.list.map(pct)))}%`) },
    { label: "평균 1회 탄수화물", values: purposeGroups.map((g) => carbsMean(g.list)) },
    { label: "100g당 열량(평균)", values: purposeGroups.map((g) => `${mean100(g.list, kcal)}kcal`) },
    { label: "100g당 탄수화물(평균)", values: purposeGroups.map((g) => `${mean100(g.list, carbsOf)}g`) },
    { label: "당류 표시 제품", values: purposeGroups.map((g) => `${g.list.filter(hasSugar).length}/${g.list.length}종`) },
    { label: "평균 당류", values: purposeGroups.map((g) => sugarMean(g.list)) },
  ],
  productCards: [
    {
      title: "목적별로 고른 파우더",
      caption: "성분표 수치로 목적마다 하나씩 골랐습니다. 고른 기준은 사진 위 표시와 아래 '목적별 추천과 고른 기준'에 있습니다.",
      items: purposeCards.map(({ item, badge }) => card(item, undefined, [badge])),
    },
    {
      title: "게이너: 1회 제공량·열량부터 다릅니다",
      caption: `게이너 ${gainer.length}종 전부입니다. 1회 제공량이 큰 순으로 놓았습니다.`,
      items: gainerSorted.map((p) => card(p)),
    },
    {
      title: "시니어 단백질 분말",
      caption: `시니어 ${senior.length}종 전부입니다. '표에 없음'은 성분표에 당류 줄이 없다는 뜻이며 0g이 아닙니다.`,
      items: [...senior].sort(byPctThenSugar).map((p) => card(p)),
    },
    {
      title: "식사대용 파우더",
      caption: `식사대용 ${meal.length}종 전부입니다. 단백질 함량 높은 순입니다.`,
      items: [...meal].sort(byPctThenSugar).map((p) => card(p)),
    },
    {
      title: "운동용(일반 보충제) · 함량 상위 4종",
      caption: `운동용 ${workout.length}종 중 단백질 함량 상위 4종입니다. 10종 순위는 TOP 10 가이드에 있습니다.`,
      items: [...workout].sort(byPctThenSugar).slice(0, 4).map((p) => card(p, undefined, [typeLabel(p)])),
      moreLink: { href: "/powder", label: `파우더 ${powder.length}종 전체 비교 보기 →` },
    },
  ],
  sections: [
    {
      title: "목적별 추천과 고른 기준",
      items: [
        { title: "운동 후 단백질만 채우려면: 함량이 가장 높은 제품", body: `${pickLine(purposeWorkout)}. 당류가 표시된 운동용 제품 중 단백질 함량이 가장 높습니다.`, slugs: [purposeWorkout.slug] },
        { title: "체중을 늘리려면: 당류가 낮은 게이너", body: `${pickLine(purposeGainer)}. 100g당 당류가 ${fmt(sugar100(purposeGainer))}g으로 게이너 ${gainer.length}종 중 가장 낮습니다. 단백질 비율은 ${label(purposeGainerProtein)}(${pctText(purposeGainerProtein)}) 쪽이 가장 높지만 1회 당류가 ${sugarText(purposeGainerProtein)}입니다.`, slugs: [...new Set([purposeGainer.slug, purposeGainerProtein.slug])] },
        { title: "게이너가 처음이면: 1회 양이 작은 제품", body: `${pickLine(purposeGainerSmall)}. 1회 ${fmt(serving(purposeGainerSmall))}g으로 가장 작습니다. 다만 100g당 당류는 ${fmt(sugar100(purposeGainerSmall))}g입니다. ${fmt(serving(purposeGainer))}g 제품을 절반만 먹으면 ${label(purposeGainer)} 기준 ${fmt(kcal(purposeGainer) / 2)}kcal·단백질 ${fmt(purposeGainer.proteinPerServing / 2)}g·당류 ${fmt((purposeGainer.sugar ?? 0) / 2)}g입니다.`, slugs: [purposeGainerSmall.slug] },
        { title: "시니어: 단백질이 많고 열량이 낮은 제품", body: `${label(purposeSenior)}(1회 ${fmt(serving(purposeSenior))}g · 단백질 ${fmt(purposeSenior.proteinPerServing)}g · ${kcalText(purposeSenior)}). 1회 단백질이 가장 많은 시니어 제품 ${senior.filter((p) => p.proteinPerServing === purposeSenior.proteinPerServing).length}종 중 열량이 가장 낮습니다. ${hasSugar(purposeSenior) ? "" : "성분표에 당류 줄은 없습니다. "}신장 질환 등으로 단백질을 조절하고 있다면 먼저 의료진과 상의하세요.`, slugs: [purposeSenior.slug] },
        { title: "식사를 가볍게 대신하려면: 1회 단백질이 많은 제품", body: `${pickLine(purposeMeal)}. 1회 열량이 ${kcalText(purposeMeal)}라 물에만 타면 한 끼로는 적습니다. 우유에 타거나 다른 음식을 곁들여 열량을 맞추세요.`, slugs: [purposeMeal.slug] },
        { title: "죽·국·요리에 섞으려면: 무맛 제품", body: `${pickLine(purposeUnflavored)}. 등록 파우더 중 무맛은 ${unflavored.length}종(${unflavored.map(label).join(", ")})입니다.`, slugs: [purposeUnflavored.slug] },
      ],
    },
    {
      title: "게이너를 숫자로 보면",
      items: gainerSorted.map((p) => ({
        title: label(p),
        body: `1회 ${fmt(serving(p))}g · ${kcalText(p)} · 단백질 ${fmt(p.proteinPerServing)}g(${pctText(p)}) · 당류 ${sugarText(p)}. 한 통 ${p.capacity}에 ${p.servingsPerContainer ?? "-"}회 분량입니다.`,
      })),
    },
    {
      title: "목적별로 먼저 볼 수치",
      items: [
        { title: "운동용: 단백질 함량(%)", body: `1회 제공량이 ${range(workout.map(serving), "g")}로 제품마다 달라 1회 단백질 g보다 함량 %로 비교하는 편이 공정합니다. 평균 ${fmt(mean(workout.map(pct)))}%입니다.` },
        { title: "시니어: 1회 단백질과 표시 방식", body: `시니어 분말은 1회 ${range(senior.map((p) => p.proteinPerServing), "g")} 단백질에 열량 ${range(senior.map(kcal), "kcal")}입니다. ${seniorNoSugar.length}종은 당류가 표에 없으니 원재료명과 표시 사항을 직접 확인하세요.` },
        { title: "식사대용·게이너: 열량과 탄수화물", body: `식사대용은 1회 ${range(meal.map(kcal), "kcal")}(평균 탄수화물 ${carbsMean(meal)}), 게이너는 ${range(gainer.map(kcal), "kcal")}(평균 탄수화물 ${carbsMean(gainer)})입니다. 단백질보다 열량·탄수화물이 크게 달라지는 제품군입니다.` },
      ],
    },
  ],
  faq: [
    { question: "게이너와 일반 단백질 보충제는 무엇이 다른가요?", answer: `1회에 먹는 양과 탄수화물이 다릅니다. 100g당 열량은 게이너 평균 ${mean100(gainer, kcal)}kcal, 운동용 평균 ${mean100(workout, kcal)}kcal로 비슷하지만, 100g당 탄수화물은 게이너 ${mean100(gainer, carbsOf)}g, 운동용 ${mean100(workout, carbsOf)}g입니다. 1회 제공량도 게이너는 ${range(gainer.map(serving), "g")}, 운동용은 ${range(workout.map(serving), "g")}입니다.` },
    { question: "당류가 가장 적은 게이너는 무엇인가요?", answer: `100g 기준으로 ${label(purposeGainer)}(${fmt(sugar100(purposeGainer))}g)입니다. 1회 ${fmt(serving(purposeGainer))}g을 다 먹으면 당류 ${sugarText(purposeGainer)}, 열량 ${kcalText(purposeGainer)}입니다.` },
    { question: "게이너는 1회에 몇 kcal인가요?", answer: `등록 게이너 ${gainer.length}종의 1회 열량은 ${range(gainer.map(kcal), "kcal")}입니다. 1,000kcal를 넘는 제품은 ${gainerOver1000.map((p) => `${label(p)}(${kcalText(p)}, 1회 ${fmt(serving(p))}g)`).join(", ")}입니다.` },
    { question: "시니어 단백질 분말은 왜 당류가 안 나와 있나요?", answer: `건강기능식품 등은 영양·기능정보 표에 당류 줄이 없는 경우가 있습니다. 등록 시니어 ${senior.length}종 중 ${seniorNoSugar.length}종이 그렇고, ProteinLab은 이 값을 0g으로 보지 않고 '표에 없음'으로 표시합니다.` },
    { question: "식사대용 파우더와 일반 단백질 보충제는 무엇이 다른가요?", answer: `등록 데이터 기준 식사대용 ${meal.length}종의 평균 단백질 함량은 ${fmt(mean(meal.map(pct)))}%로, 운동용 ${workout.length}종 평균 ${fmt(mean(workout.map(pct)))}%보다 낮습니다. 1회 제공량에서 단백질 외 성분 비중이 크다는 뜻이며, 평균 1회 탄수화물은 식사대용 ${carbsMean(meal)}, 운동용 ${carbsMean(workout)}입니다.${mealNoSugar.length ? ` ${mealNoSugar.map(label).join(", ")}은 당류가 표에 없습니다.` : ""}` },
    { question: "어떤 유형을 골라야 하나요?", answer: "식사는 충분한데 단백질만 모자라면 운동용, 식사만으로 열량이 모자라 체중이 늘지 않으면 게이너, 칼슘·비타민 등이 함께 든 제품을 찾으면 시니어용부터 봅니다. 필요한 열량·단백질은 식단과 건강 상태에 따라 다르니 질환이 있으면 전문가와 상담하세요." },
  ],
  relatedGuides: [powderListLink, top10Link, scoopLink, sourceLink, seniorCompareLink, sourceTypesLink],
  purchaseLinks: [
    purposeWorkout,
    purposeGainer,
    purposeSenior,
  ]
    .filter((p): p is ProductDetailProps => Boolean(p))
    .map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};

// ---------- 4) 1스쿱(1회 제공량) 단백질 (2026-11-04) ----------
// 검색어 "단백질 보충제 1스쿱 단백질". 성분표에는 '1스쿱'이 아니라 1회 제공량(g)이 적혀 있어 그 값을 쓴다.
const scoopPool = powder.filter((p) => p.powderType !== "gainer" && serving(p) > 0);
const scoopSorted = [...scoopPool].sort((a, b) => b.proteinPerServing - a.proteinPerServing || pct(b) - pct(a));
const scoopOver20 = scoopPool.filter((p) => p.proteinPerServing >= 20);
const scoopOver25 = scoopPool.filter((p) => p.proteinPerServing >= 25);
const scoopLowKcal = [...scoopPool].filter((p) => p.calories != null).sort((a, b) => kcal(a) - kcal(b) || b.proteinPerServing - a.proteinPerServing);
const withServings = scoopPool.filter((p) => typeof p.servingsPerContainer === "number");
const scoopMaxPct = [...scoopPool].sort((a, b) => pct(b) - pct(a))[0];
const scoopMaxPctAll = scoopPool.filter((p) => fmt(pct(p)) === fmt(pct(scoopMaxPct)));
const scoopMinPct = [...scoopPool].sort((a, b) => pct(a) - pct(b))[0];
const scoopMinPctAll = scoopPool.filter((p) => fmt(pct(p)) === fmt(pct(scoopMinPct)));
const scoopTopAll = scoopSorted.filter((p) => p.proteinPerServing === scoopSorted[0].proteinPerServing);
// 단백질 20g이 들어 있는 분말 양 = 20 ÷ 함량. 계산 예시일 뿐 섭취 권장량이 아니다.
const gramsFor20 = (p: ProductDetailProps) => (pct(p) > 0 ? (20 / pct(p)) * 100 : 0);
const servingsText = (p: ProductDetailProps) => (typeof p.servingsPerContainer === "number" ? `${p.servingsPerContainer}회분` : "-");
// 검색 설명용(2026-12-11): 범위만으로는 "1스쿱 몇 g?"에 답이 안 돼 흔한 구간·중앙값·대표 라인 수치를 앞에 둔다.
const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
// 2026-12-31: 1회분이 스쿱 몇 개인지(라벨 표기). NS 웨이 2스푼·셀렉스 4스푼인데 모두 "1스쿱"으로 답하던 오류를 고쳤다. 라벨에 없으면 추정하지 않는다.
const scoops = (p: ProductDetailProps): number | undefined => POWDER_SCOOPS_PER_SERVING[p.slug];
const scoopKnown = scoopPool.filter((p) => scoops(p) != null);
const scoopSingle = scoopKnown.filter((p) => scoops(p) === 1);
const scoopMulti = scoopKnown.filter((p) => (scoops(p) ?? 0) > 1);
const perScoop = (p: ProductDetailProps, value: number) => value / (scoops(p) ?? 1);
const scoopCell = (p: ProductDetailProps) => {
  const n = scoops(p);
  if (n == null) return "표기 없음";
  return n === 1 ? "1스쿱" : `${n}스쿱(1스쿱 단백질 약 ${fmt(perScoop(p, p.proteinPerServing))}g)`;
};
const lineName = (p: ProductDetailProps) => p.name.replace(/\s*\([^)]*\)/g, "").trim();
const groupByLine = (list: ProductDetailProps[]) => {
  const lines = new Map<string, ProductDetailProps[]>();
  for (const p of list) {
    const key = `${p.brand}|${lineName(p)}`;
    lines.set(key, [...(lines.get(key) ?? []), p]);
  }
  return [...lines.values()];
};
// 라인 하나의 스쿱 표기. 일부 맛의 라벨에만 적혀 있으면 어느 맛 라벨인지 밝힌다.
const scoopLineNote = (list: ProductDetailProps[]) => {
  const known = list.filter((p) => scoops(p) != null);
  if (!known.length) return "";
  const n = scoops(known[0]) as number;
  if (known.some((p) => scoops(p) !== n)) return "";
  const from = known.length < list.length ? `, ${known.map((p) => p.flavor ?? p.name).join("·")} 라벨` : "";
  if (n === 1) return ` = 1스쿱${from ? `(${from.slice(2)})` : ""}`;
  return ` = ${n}스쿱(1스쿱 약 ${range(known.map((p) => perScoop(p, serving(p))), "g")}·단백질 약 ${range(known.map((p) => perScoop(p, p.proteinPerServing)), "g")}${from})`;
};
const scoopMultiShort = (brand: string, line: string) => {
  const list = scoopMulti.filter((p) => p.brand === brand && lineName(p) === line);
  return list.length ? `${brand} ${line}은 ${range(list.map(serving), "g")}이 ${scoops(list[0])}스쿱` : null;
};
const scoopTypical = scoopPool.filter((p) => serving(p) >= 25 && serving(p) <= 35);
const scoopExamples = [
  { brand: "옵티멈뉴트리션", line: "골드스탠다드 웨이" },
  { brand: "마이프로틴", line: "임팩트 웨이 프로틴" },
  { brand: "다이마타이즈", line: "ISO 100" },
]
  .map(({ brand, line }) => {
    const items = scoopPool.filter((p) => p.brand === brand && p.name.startsWith(line));
    return items.length ? `${line} ${range(items.map(serving), "g")}에 ${range(items.map((p) => p.proteinPerServing), "g")}` : null;
  })
  .filter((x): x is string => Boolean(x));
// 브랜드별 1스쿱(2026-12-23): 네이버 검색 "마이프로틴 스쿱 용량"·"ns 프로틴 스쿱 그람수"처럼 브랜드로 묻는데 표는 단백질 순이라 답을 찾기 어려웠다.
const scoopBrands = [...new Set(scoopPool.map((p) => p.brand))]
  .map((brand) => {
    const items = scoopPool.filter((p) => p.brand === brand);
    const lines = new Map<string, ProductDetailProps[]>();
    for (const p of items) {
      const line = p.name.replace(/\s*\([^)]*\)/g, "").trim();
      lines.set(line, [...(lines.get(line) ?? []), p]);
    }
    return {
      brand,
      count: items.length,
      text: [...lines].map(([line, list]) => `${line} 1회 ${range(list.map(serving), "g")}${scoopLineNote(list)}, 1회 단백질 ${range(list.map((p) => p.proteinPerServing), "g")}`).join(" / "),
      short: `${brand} ${range(items.map(serving), "g")}`,
    };
  })
  .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand, "ko"));
const scoopBrandText = (brand: string) => scoopBrands.find((b) => b.brand === brand)?.text ?? "";
const scoopBrandShort = ["마이프로틴", "NS", "뉴욕웨이", "옵티멈뉴트리션", "다이마타이즈", "셀렉스", "하이뮨"]
  .map((brand) => scoopBrands.find((b) => b.brand === brand)?.short)
  .filter((x): x is string => Boolean(x));
const dailyLink: RelatedGuideLink = {
  title: "하루 단백질 권장량",
  href: "/guides/basics/daily-requirement",
  description: "체중과 상황에 따른 하루 단백질 기준을 정리한 기초 가이드입니다.",
};

export const proteinPowderScoopConfig: ComparePageConfig = {
  slug: "protein-powder-scoop-guide",
  title: "단백질 보충제 1스쿱 단백질 비교 | 1회 제공량·칼로리",
  seoTitle: `단백질 보충제 1스쿱 단백질 몇 g? 파우더 ${scoopPool.length}종 1회 제공량·칼로리 비교`,
  description: `단백질 보충제 1회 제공량은 등록 파우더 ${scoopPool.length}종(게이너 제외) 중 ${scoopTypical.length}종이 25~35g이고, 1회 단백질 중앙값은 ${fmt(median(scoopPool.map((p) => p.proteinPerServing)))}g입니다.${scoopExamples.length ? ` ${scoopExamples.join(", ")}.` : ""} 1회분이 2~4스쿱인 ${scoopMulti.length}종은 1스쿱 단백질을 따로 계산했습니다.`,
  keywords: ["단백질 보충제 1스쿱 단백질", "프로틴 1스쿱 몇 g", "단백질 파우더 1회 제공량", "보충제 1스쿱 칼로리", "단백질 보충제 한 통 몇 회분", "단백질 20g 보충제"],
  badge: "1스쿱 비교",
  readingTime: "4분 읽기",
  updatedAt: "2026-12-31",
  methodologyNote: `ProteinLab 파우더 ${powder.length}종 중 게이너 ${ofType("gainer").length}종 제외 ${scoopPool.length}종 · 제조사 표기 1회 제공량 기준 · 스쿱 수는 성분표에 적힌 ${scoopKnown.length}종만`,
  intro: `단백질 보충제 1회 제공량은 30~40g인 제품이 가장 많고(${scoopPool.length}종 중 ${scoopPool.filter((p) => serving(p) >= 30 && serving(p) <= 40).length}종), 그 안에 든 단백질은 중앙값 ${fmt(median(scoopPool.map((p) => p.proteinPerServing)))}g입니다. 1스쿱이 곧 1회분인지는 제품마다 다릅니다. 성분표에 스쿱(스푼) 수가 적힌 ${scoopKnown.length}종 중 ${scoopSingle.length}종은 1스쿱이 1회분이고, ${scoopMulti.length}종은 2~4스쿱을 넣어야 1회분입니다. ${[scoopMultiShort("NS", "웨이 프로틴"), scoopMultiShort("셀렉스", "프로틴")].filter(Boolean).join(", ")}입니다. 등록 파우더 ${scoopPool.length}종(게이너 제외)의 1회 제공량은 ${range(scoopPool.map(serving), "g")}, 1회 단백질은 ${range(scoopPool.map((p) => p.proteinPerServing), "g")}으로 제품마다 꽤 다릅니다.`,
  summary: [
    `1스쿱이 1회분인 ${scoopSingle.length}종은 1스쿱 ${range(scoopSingle.map(serving), "g")}에 단백질 ${range(scoopSingle.map((p) => p.proteinPerServing), "g")}(중앙값 ${fmt(median(scoopSingle.map((p) => p.proteinPerServing)))}g)입니다.`,
    `2~4스쿱이 1회분인 ${scoopMulti.length}종은 1스쿱 단백질이 ${range(scoopMulti.map((p) => perScoop(p, p.proteinPerServing)), "g")}입니다. 1스쿱만 넣으면 표에 적힌 1회 단백질의 절반 이하입니다.`,
    `브랜드별 1회 제공량: ${scoopBrandShort.join(", ")}입니다.`,
    `1회 단백질이 가장 많은 제품은 ${scoopTopAll.map((p) => `${label(p)}(1회 ${fmt(serving(p))}g에 ${fmt(p.proteinPerServing)}g)`).join(", ")}입니다.`,
    `${scoopPool.length}종 중 1회 단백질 20g 이상은 ${scoopOver20.length}종, 25g 이상은 ${scoopOver25.length}종입니다.`,
    `단백질 함량(1회 제공량 대비 %)은 ${scoopMinPctAll.map(label).join("·")} ${pctText(scoopMinPct)}부터 ${scoopMaxPctAll.map(label).join("·")} ${pctText(scoopMaxPct)}까지입니다. 같은 1스쿱이라도 단백질 비율이 다릅니다.`,
    `한 통 회분은 제조사 표기 기준 ${range(withServings.map((p) => p.servingsPerContainer as number), "회")}입니다.`,
  ],
  comparisonTitle: `파우더 ${scoopPool.length}종 1회 제공량·스쿱 수, 단백질 많은 순`,
  comparisonColumns: ["1회 제공량", "스쿱 수(라벨)", "1회 단백질", "단백질 함량", "열량", "한 통"],
  comparisonRows: scoopSorted.map((p) => ({
    label: `${label(p)}${p.origin === "overseas" ? " (해외 직구)" : ""}`,
    values: [`${fmt(serving(p))}g`, scoopCell(p), `${fmt(p.proteinPerServing)}g`, pctText(p), kcalText(p), `${p.capacity ?? "-"} · ${servingsText(p)}`],
  })),
  // 2026-12-03 시안(#28): 11/21~27 11세션·쿠팡 클릭 0. 6종 사진 카드가 70여 줄 표 뒤에 있어 표 앞으로 올린다.
  firstProductCardsBeforeTable: true,
  productCards: [
    {
      title: "1회 단백질 많은 순 6종",
      caption: "사진·이름을 누르면 성분표가 있는 상세 페이지로, 버튼을 누르면 쿠팡으로 갑니다.",
      items: scoopSorted.slice(0, 6).map((p, i) => card(p, i + 1, [typeLabel(p)])),
    },
    {
      title: "1회 열량 낮은 순 4종",
      caption: "1회 열량이 낮은 제품입니다. 1회 제공량이 작으면 1회 단백질도 함께 작아지니 함량을 같이 보세요.",
      items: scoopLowKcal.slice(0, 4).map((p) => card(p, undefined, [typeLabel(p)])),
      moreLink: { href: "/powder", label: `파우더 ${powder.length}종 전체 비교 보기 →` },
    },
  ],
  sections: [
    {
      title: `1스쿱이 1회분이 아닌 제품 ${scoopMulti.length}종`,
      items: groupByLine([...scoopMulti].sort((a, b) => (scoops(b) ?? 0) - (scoops(a) ?? 0) || a.brand.localeCompare(b.brand, "ko"))).map((list) => ({
        title: `${list[0].brand} ${lineName(list[0])}: ${scoops(list[0])}스쿱이 1회분`,
        body: `1회 ${range(list.map(serving), "g")}에 단백질 ${range(list.map((p) => p.proteinPerServing), "g")}입니다. 1스쿱으로 나누면 약 ${range(list.map((p) => perScoop(p, serving(p))), "g")}, 단백질 약 ${range(list.map((p) => perScoop(p, p.proteinPerServing)), "g")}입니다.`,
      })),
    },
    {
      title: "브랜드별 1스쿱 용량(1회 제공량)과 단백질",
      items: scoopBrands.filter((b) => b.count >= 2).map((b) => ({ title: b.brand, body: b.text })),
    },
    {
      title: "1스쿱과 1회 제공량",
      items: [
        { title: "성분표의 기준은 1회 제공량(g)", body: "영양정보 표는 '1회 제공량 ○○g당'으로 적힙니다. 스쿱 수가 함께 적힌 제품은 '1스푼(30g)', '2스푼(30g)', '1 Scoop (31g)'처럼 표시됩니다. 국내 라벨은 대개 스쿱을 '스푼'이라고 씁니다. 표에서 '표기 없음'인 제품은 성분표에 개수가 없으니 통의 섭취 방법 문구를 확인하세요." },
        { title: "1회 제공량이 큰 제품 = 단백질이 많은 제품은 아닙니다", body: `1회 단백질은 1회 제공량에 비례해 커집니다. 1회 제공량 대비 단백질 비율(함량 %)이 가장 높은 제품은 ${scoopMaxPctAll.map(label).join("·")}(${pctText(scoopMaxPct)})입니다.` },
        { title: "게이너는 따로 봅니다", body: `게이너 ${ofType("gainer").length}종은 1회 제공량이 ${range(ofType("gainer").map(serving), "g")}으로 커서 이 표에서 뺐습니다. 100g으로 나누면 ${ofType("gainer").map((p) => `${label(p)} 단백질 ${fmt(pct(p))}g`).join(", ")}입니다. 성분표에 스쿱 수가 없으니 1스쿱 단백질은 동봉 스쿱에 담기는 무게(g)에 이 비율을 곱해 계산하세요.` },
      ],
    },
    {
      title: "단백질 20g이 들어 있는 분말 양 (계산 예)",
      items: [scoopMaxPct, scoopSorted[0], scoopMinPct]
        .filter((p, i, list) => list.findIndex((q) => q.slug === p.slug) === i)
        .map((p) => ({
          title: label(p),
          body: `함량 ${pctText(p)}로 계산하면 단백질 20g이 들어 있는 분말은 약 ${fmt(gramsFor20(p))}g입니다(1회 제공량 ${fmt(serving(p))}g). 섭취량 권장이 아니라 성분표 비율로 계산한 값입니다.`,
        })),
    },
    {
      title: "표를 읽을 때 주의할 점",
      items: [
        { title: "수치는 제조사 표기", body: "1회 제공량·단백질·열량은 각 제품 성분표의 제조사 표기를 옮긴 값입니다. 맛이나 판매처에 따라 표기가 다를 수 있어 상세 페이지의 성분표 사진을 함께 확인하세요." },
        { title: "한 통 회분은 표기된 제품만", body: `한 통 회분은 성분표·포장에 적힌 값입니다. 가격은 수시로 바뀌므로 회당 가격은 쿠팡에서 직접 확인하세요.` },
        { title: "하루 섭취량은 사람마다 다릅니다", body: "필요한 단백질 양은 체중·활동량·건강 상태에 따라 다릅니다. 기준이 궁금하면 하루 단백질 권장량 가이드를 참고하고, 질환이 있다면 전문가와 상담하세요." },
      ],
    },
  ],
  faq: [
    { question: "단백질 보충제 1스쿱에는 단백질이 몇 g 들어 있나요?", answer: `1스쿱이 1회분인 ${scoopSingle.length}종은 1스쿱에 ${range(scoopSingle.map((p) => p.proteinPerServing), "g")}(중앙값 ${fmt(median(scoopSingle.map((p) => p.proteinPerServing)))}g)이고, 2~4스쿱이 1회분인 ${scoopMulti.length}종은 1스쿱에 ${range(scoopMulti.map((p) => perScoop(p, p.proteinPerServing)), "g")}입니다. 등록 파우더 ${scoopPool.length}종(게이너 제외)의 1회 제공량 기준 단백질은 ${range(scoopPool.map((p) => p.proteinPerServing), "g")}, 평균 ${fmt(mean(scoopPool.map((p) => p.proteinPerServing)))}g입니다. 1회 제공량은 ${range(scoopPool.map(serving), "g")}입니다.` },
    { question: "마이프로틴·NS 프로틴 1스쿱은 몇 g인가요?", answer: `마이프로틴: ${scoopBrandText("마이프로틴")}. NS: ${scoopBrandText("NS")}. 등호 뒤 스쿱 수는 성분표에 적힌 값이고, 없는 제품은 1회 제공량만 적었습니다.` },
    { question: "스쿱에 적힌 mL와 g은 같은가요?", answer: "다릅니다. mL는 스쿱의 부피이고 성분표의 1회 제공량은 무게(g)입니다. 분말은 입자와 눌러 담은 정도에 따라 같은 부피라도 무게가 달라지니, 정확히 맞추려면 주방 저울로 1회 제공량(g)을 재는 편이 확실합니다." },
    { question: "1스쿱 칼로리는 얼마인가요?", answer: `1스쿱이 1회분인 ${scoopSingle.length}종은 1스쿱에 ${range(scoopSingle.map(kcal), "kcal")}입니다. 전체 ${scoopPool.length}종의 1회 열량은 ${range(scoopPool.map(kcal), "kcal")}, 평균 ${fmt(mean(scoopPool.map(kcal)))}kcal입니다. 게이너는 1회 ${range(ofType("gainer").map(kcal), "kcal")}로 따로 봐야 합니다.` },
    { question: "1회 단백질 20g 이상인 보충제는 몇 종인가요?", answer: `${scoopPool.length}종 중 ${scoopOver20.length}종입니다. 1회 제공량이 큰 혼합·식사대용 제품도 포함되니 단백질 함량(%)과 열량을 함께 보세요.` },
    { question: "단백질 보충제 한 통은 몇 회분인가요?", answer: `제조사 표기 기준 ${range(withServings.map((p) => p.servingsPerContainer as number), "회")}입니다. 같은 2kg 통이라도 1회 제공량이 다르면 회분이 달라집니다.` },
    { question: "1스쿱이 1회 제공량과 다른 제품도 있나요?", answer: `있습니다. 성분표에 스쿱 수가 적힌 ${scoopKnown.length}종 중 ${scoopMulti.length}종이 그렇습니다. ${groupByLine([...scoopMulti].sort((a, b) => (scoops(b) ?? 0) - (scoops(a) ?? 0))).map((list) => `${list[0].brand} ${lineName(list[0])} ${scoops(list[0])}스쿱(${range(list.map(serving), "g")})`).join(", ")}입니다.` },
  ],
  relatedGuides: [perDayLink, caloriesLink, powderListLink, top10Link, sourceLink, purposeLink, dailyLink],
  purchaseLinks: scoopSorted.slice(0, 3).map((p) => ({ label: `${label(p)} 보기`, slug: p.slug })),
};

export const powderGuideConfigs: ComparePageConfig[] = [proteinPowderTop10Config, wpiWpcIspPowderConfig, proteinPowderByPurposeConfig, proteinPowderScoopConfig];
