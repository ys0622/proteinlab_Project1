import { ComparisonGuidePage, buildGuideMetadata, type ComparePageConfig } from "../productCompareShared";
import { shakeProducts, type ProductDetailProps } from "@/app/data/products";
import { formatProductLabel } from "@/app/lib/productLabel";
import { hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";

// 2027-01-01: 기준 설명만 있고 수치가 없던 글에 등록 쉐이크의 실제 분포(1포 기준)를 넣었다. 수치는 모두 데이터에서 계산한다.
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();
const sorted = (pick: (p: ProductDetailProps) => number | null | undefined) =>
  shakeProducts.map(pick).filter((v): v is number => typeof v === "number").sort((a, b) => a - b);
const at = (values: number[], ratio: number) => values[Math.floor((values.length - 1) * ratio)];
const protein = sorted((p) => p.proteinPerServing);
const kcal = sorted((p) => p.calories);
const sugar = sorted((p) => p.sugar);
const sodium = sorted((p) => p.sodium);
const fiber = sorted((p) => p.nutritionPerBottle?.fiberG);
const total = shakeProducts.length;
const row = (label: string, values: number[], unit: string) => ({
  label,
  // 단백질처럼 20g에 몰려 낮은 쪽 경계가 중간값과 같으면 '미만'으로 적는다.
  values: [`${fmt(at(values, 0.25))}${unit} ${at(values, 0.25) === at(values, 0.5) ? "미만" : "이하"}`, `${fmt(at(values, 0.5))}${unit}`, `${fmt(at(values, 0.75))}${unit} 이상`],
});
// 세 기준(단백질 20g 이상·당류 3g 이하·150kcal 이하)을 모두 넘는 제품
const passAll = shakeProducts
  .filter((p) => p.proteinPerServing >= 20 && p.sugar != null && p.sugar <= 3 && p.calories != null && p.calories <= 150)
  .sort((a, b) => (a.calories ?? 0) - (b.calories ?? 0) || b.proteinPerServing - a.proteinPerServing);
// 카드는 구매할 수 있는 제품 중 브랜드마다 열량이 가장 낮은 1종
const passCards = passAll
  .filter((p) => !hasNoPurchasableCoupangLink(p.coupangUrl, p.slug))
  .filter((p, index, list) => list.findIndex((other) => other.brand === p.brand) === index)
  .slice(0, 6);
const lowest = passCards[0];
const count = (test: (p: ProductDetailProps) => boolean) => shakeProducts.filter(test).length;

const config: ComparePageConfig = {
  slug: "protein-shake-nutrition-label-guide",
  dataSection: [{category: "shake", mode: "lowSugar"}],
  title: "단백질 쉐이크 성분표 보는 법 | 단백질·당류·칼로리 기준",
  description: `단백질 쉐이크 ${total}종 성분표의 1포 중간값은 단백질 ${fmt(at(protein, 0.5))}g·당류 ${fmt(at(sugar, 0.5))}g·${fmt(at(kcal, 0.5))}kcal입니다. 단백질 20g 이상·당류 3g 이하·150kcal 이하를 모두 만족하는 제품은 ${passAll.length}종입니다. 내 쉐이크 수치가 높은 편인지 확인하는 순서를 정리했습니다.`,
  keywords: ["단백질 쉐이크 성분", "프로틴 쉐이크 성분", "단백질 쉐이크 영양성분", "단백질 쉐이크 고르는 법", "단백질 쉐이크 당류"],
  badge: "성분표 가이드",
  readingTime: "약 6분",
  updatedAt: "2027-01-01",
  methodologyNote: `등록 쉐이크 ${total}종 중 낮은 쪽 25%·가운데·높은 쪽 25% 경계값 (식이섬유는 표기한 ${fiber.length}종)`,
  intro: `단백질 쉐이크 성분표는 1포 기준 단백질 20g 이상, 당류 3g 이하, 150kcal 이하인지부터 보면 됩니다. 등록 쉐이크 ${total}종의 중간값은 단백질 ${fmt(at(protein, 0.5))}g·당류 ${fmt(at(sugar, 0.5))}g·${fmt(at(kcal, 0.5))}kcal이고, 세 기준을 모두 만족하는 제품은 ${passAll.length}종입니다. 한 팩의 제공량을 먼저 확인한 뒤 단백질, 칼로리, 당류, 식이섬유, 나트륨을 섭취 목적에 맞는 순서로 읽으세요.`,
  summary: [
    `등록 쉐이크 ${total}종 중 단백질 20g 이상은 ${count((p) => p.proteinPerServing >= 20)}종, 당류 3g 이하는 ${count((p) => p.sugar != null && p.sugar <= 3)}종, 150kcal 이하는 ${count((p) => p.calories != null && p.calories <= 150)}종입니다. 셋 중 열량 기준이 가장 까다롭습니다.`,
    "가장 먼저 1회 제공량과 단백질 총량을 확인하고, 다이어트 목적이면 당류와 칼로리를 함께 봅니다.",
    "식사대용 목적이라면 단백질뿐 아니라 식이섬유와 전체 열량도 확인해야 합니다.",
    "제품 간 비교는 반드시 같은 기준인 1팩 또는 1회 제공량으로 맞춰야 합니다.",
  ],
  comparisonTitle: "내 쉐이크 수치는 높은 편일까 (1포 기준)",
  comparisonColumns: ["낮은 편", "중간값", "높은 편"],
  comparisonRows: [
    row("단백질", protein, "g"),
    row("칼로리", kcal, "kcal"),
    row("당류", sugar, "g"),
    row("나트륨", sodium, "mg"),
    row("식이섬유", fiber, "g"),
  ],
  firstProductCardsBeforeTable: true,
  productCards: [
    {
      title: "세 기준을 모두 만족하는 쉐이크",
      caption: `단백질 20g 이상·당류 3g 이하·150kcal 이하인 ${passAll.length}종 중 열량이 낮은 순이며, 브랜드마다 1종씩 골랐습니다. 성분표 수치로만 골랐습니다.`,
      items: passCards.map((p) => ({
        slug: p.slug,
        metrics: [
          { label: "1포 단백질", value: `${fmt(p.proteinPerServing)}g` },
          { label: "당류", value: `${fmt(p.sugar as number)}g` },
          { label: "열량", value: `${fmt(p.calories as number)}kcal` },
          { label: "나트륨", value: p.sodium != null ? `${fmt(p.sodium)}mg` : "표에 없음" },
        ],
      })),
      moreLink: { href: "/ranking/shake/density/1", label: "쉐이크 전체 순위 보기" },
    },
  ],
  sections: [
    {
      title: "목적에 따라 보는 순서가 다릅니다",
      items: [
        { title: "운동 후 보충", body: "한 번에 섭취하는 단백질 총량을 먼저 보고, 이어서 칼로리와 당류를 확인합니다. 하루 전체 단백질 섭취량 안에서 부족한 만큼 보완하는 관점이 중요합니다." },
        { title: "다이어트 간식", body: "칼로리와 당류를 먼저 좁힌 뒤 단백질이 충분한지 확인합니다. 칼로리만 낮고 단백질이 부족하면 간식 대체 만족도가 낮을 수 있습니다." },
        { title: "아침·식사대용", body: "단백질과 칼로리 외에 식이섬유를 같이 확인해야 합니다. 쉐이크 하나만으로 모든 영양소가 충족된다고 단정하지 말고 전체 식단과 함께 판단하세요." },
      ],
    },
    {
      title: "성분 비교에서 자주 생기는 오류",
      items: [
        { title: "1팩과 100g 기준 혼동", body: "제품마다 용량이 달라 100g 기준과 1회 제공량 기준을 섞으면 실제 섭취량 비교가 왜곡됩니다. 먼저 기준 단위를 맞추세요." },
        { title: "단백질 숫자만 비교", body: "단백질이 높아도 열량과 당류, 나트륨이 목적에 맞지 않을 수 있습니다. 최소 세 가지 지표를 함께 보는 편이 좋습니다." },
        { title: "성분표와 원재료명 혼동", body: "영양성분표는 영양소의 양을, 원재료명은 사용된 재료와 알레르기 관련 정보를 확인하는 영역입니다. 두 항목의 역할이 다릅니다." },
      ],
    },
  ],
  faq: [
    { question: "단백질 쉐이크는 단백질이 몇 g이면 좋은가요?", answer: `등록 쉐이크 ${total}종의 1포 중간값은 ${fmt(at(protein, 0.5))}g이고, 20g 이상이 ${count((p) => p.proteinPerServing >= 20)}종입니다. 모든 사람에게 같은 기준이 적용되지는 않습니다. 제품 한 팩의 단백질 총량을 하루 식사에서 섭취하는 양과 함께 보고, 자신의 섭취 목적에 맞게 부족분을 보완해야 합니다.` },
    { question: "저당 단백질 쉐이크는 당류 몇 g부터 보면 되나요?", answer: `ProteinLab 비교에서는 제품을 빠르게 좁히기 위한 실용 기준으로 당류 3g 이하 구간을 먼저 보여줍니다. 등록 쉐이크의 중간값은 ${fmt(at(sugar, 0.5))}g이고 1g 이하는 ${count((p) => p.sugar != null && p.sugar <= 1)}종입니다. 제품의 공식 표시와 전체 식단도 함께 확인하세요.` },
    { question: "칼로리가 가장 낮은 제품이 다이어트에 가장 좋은가요?", answer: `반드시 그렇지는 않습니다. 세 기준을 만족하면서 구매 링크가 있는 제품 중 열량이 가장 낮은 것은 ${formatProductLabel(lowest.brand, lowest.name)}(1포 ${lowest.capacity}, ${fmt(lowest.calories as number)}kcal)입니다. 1포 용량이 작으면 열량도 낮게 나오니 용량을 함께 보세요. 단백질과 식이섬유가 부족하면 포만감이 낮을 수 있으므로 칼로리와 함께 확인해야 합니다.` },
    { question: "영양성분표만 보면 알레르기 정보도 알 수 있나요?", answer: "알레르기 유발 성분은 영양성분표가 아니라 제품의 원재료명과 알레르기 표시를 별도로 확인해야 합니다." },
  ],
  relatedGuides: [
    { title: "단백질 쉐이크 고르는 법", href: "/guides/product-selection-comparison/protein-shake-guide", description: "성분 기준을 실제 제품 선택 과정에 적용합니다." },
    { title: "저당 단백질 쉐이크", href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide", description: "당류 3g 이하 제품을 실제 수치로 비교합니다." },
    { title: "단백질 쉐이크 칼로리 순위", href: "/guides/product-selection-comparison/protein-shake-calorie-ranking", description: "등록 제품을 칼로리가 낮은 순서로 확인합니다." },
    { title: "2026 쉐이크 신제품 24종", href: "/guides/product-selection-comparison/protein-shake-new-products-2026", description: "새 제품의 단백질·당류·칼로리를 같은 기준으로 비교합니다." },
  ],
  purchaseLinks: passCards.slice(0, 3).map((p) => ({ label: `${formatProductLabel(p.brand, p.name)} ${p.capacity}`, slug: p.slug })),
};

export const metadata = buildGuideMetadata(config);

export default function Page() {
  return <ComparisonGuidePage config={config} />;
}
