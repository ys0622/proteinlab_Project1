import type { FullCatalogProductCategory } from "../lib/categories";
import chickenProducts from "../data/chickenProductsData.json";
import snackProducts from "../data/snackProductsData.json";

type FaqItem = { question: string; answer: string };

const chickenProteinValues = chickenProducts.map((product) => product.proteinPerServing).filter((value) => Number.isFinite(value));
const chickenProteinRange = chickenProteinValues.length
  ? `${Math.min(...chickenProteinValues)}~${Math.max(...chickenProteinValues)}g`
  : "등록 제품 성분표 범위";
const snackPackProteinValues = snackProducts
  .filter((product) => product.nutritionBasis === "per_pack")
  .map((product) => product.proteinPerServing)
  .filter((value) => Number.isFinite(value));
const snackProtein100gValues = snackProducts.map((product) => product.proteinPer100g).filter((value) => Number.isFinite(value));
const numberRange = (values: number[]) => values.length ? `${Math.min(...values)}~${Math.max(...values)}g` : "등록 제품 성분표 범위";

const FAQ_MAP: Record<FullCatalogProductCategory, FaqItem[]> = {
  drink: [
    {
      question: "단백질 음료 고를 때 가장 중요한 기준은?",
      answer:
        "단백질 함량(g)과 단백질 밀도(g/100ml)를 먼저 보세요. 다이어트 목적이면 당류와 칼로리를, 운동 보충이 목적이면 단백질 총량을 우선 기준으로 삼으면 됩니다. 셀렉스, 하이뮨, 뉴케어, 테이크핏처럼 브랜드별로 포지션이 달라 한 번에 비교해보는 편이 빠릅니다.",
    },
    {
      question: "저당 단백질 음료 추천은?",
      answer:
        "당류 0g 또는 1g 이하 제품을 찾는다면 셀렉스 코어프로틴, 테이크핏 맥스, 뉴케어 올프로틴 등이 대표적입니다. 필터에서 '저당' 조건을 선택하면 당류 기준으로 좁혀 볼 수 있습니다.",
    },
    {
      question: "단백질 음료 40g 이상 제품이 있나요?",
      answer:
        "뉴케어 올프로틴 41g, 테이크핏 몬스터 딸기맛 47g, 닥터유 단백질 드링크 40g 등 고함량 RTD 제품이 있습니다. 단백질 밀도 기준 필터로 10g/100ml 이상 제품만 골라볼 수 있습니다.",
    },
    {
      question: "단백질 음료와 단백질 쉐이크 차이는?",
      answer:
        "RTD 단백질 음료는 바로 마실 수 있는 액상 제품이고, 단백질 쉐이크는 분말을 물이나 우유에 타서 마시는 형태입니다. 편의성은 RTD가 높고, 단가는 쉐이크가 낮은 편입니다.",
    },
  ],
  bar: [
    {
      question: "단백질 바 고를 때 가장 중요한 기준은?",
      answer:
        "단백질 함량과 당류를 함께 봐야 합니다. 일부 제품은 단백질이 높아도 당류가 10g 이상인 경우가 있습니다. 다이어트 목적이면 당류 5g 이하, 칼로리 200kcal 이하를 기준으로 삼으면 됩니다.",
    },
    {
      question: "단백질 바와 단백질 음료 중 뭐가 더 나은가요?",
      answer:
        "목적에 따라 다릅니다. 식사 대용이나 포만감이 필요하면 바, 운동 후 빠른 흡수가 목적이면 RTD 음료가 더 적합합니다. 단백질 밀도는 RTD가 높은 편입니다.",
    },
    {
      question: "편의점에서 살 수 있는 단백질 바는?",
      answer:
        "닥터유 단백질바, 오리온 단백질바, 하이뮨 단백질바 등이 편의점에서 구매 가능합니다. 브랜드마다 입점 편의점이 달라 실제 재고는 매장에서 확인하는 편이 정확합니다.",
    },
  ],
  yogurt: [
    {
      question: "단백질 요거트와 일반 그릭요거트 차이는?",
      answer:
        "단백질 요거트는 추가 단백질(유청, 카세인 등)을 보강해 일반 그릭요거트보다 단백질 함량이 높습니다. 일반 그릭요거트가 100g당 단백질 7~10g 수준이라면, 단백질 요거트는 12~20g 이상인 제품도 있습니다.",
    },
    {
      question: "저당 단백질 요거트 추천은?",
      answer:
        "풀무원 단백질 그릭요거트, 남양 불가리스 프로틴, 빙그레 요플레 프로틴 제로 등이 당류가 낮은 편입니다. 필터에서 당류 기준으로 좁혀보세요.",
    },
    {
      question: "드링킹 요거트와 컵 요거트 중 어떤 것을 선택해야 하나요?",
      answer:
        "단백질 밀도는 컵 타입(그릭) 요거트가 높고, 편의성은 드링킹 타입이 좋습니다. 운동 후 단백질 보충이 목적이면 컵 타입, 간식이나 음료로 즐기려면 드링킹 타입을 추천합니다.",
    },
  ],
  shake: [
    {
      question: "단백질 쉐이크 고를 때 가장 중요한 기준은?",
      answer:
        "단백질 1회 섭취량과 가격(1회 단가)을 함께 보는 편이 좋습니다. 다이어트 목적이면 칼로리와 당류를, 벌크업 목적이면 단백질 총량과 식이섬유 함량을 같이 확인하세요.",
    },
    {
      question: "식사 대용 단백질 쉐이크와 운동 보충용 쉐이크 차이는?",
      answer:
        "식사 대용 쉐이크는 단백질 외 탄수화물, 식이섬유, 비타민·미네랄이 포함된 균형 영양 설계입니다. 운동 보충용은 단백질 비율이 높고 칼로리가 낮은 편입니다.",
    },
    {
      question: "단백질 쉐이크 여성에게도 괜찮나요?",
      answer:
        "네, 성별과 무관하게 섭취할 수 있습니다. 여성의 경우 저당·저칼로리 쉐이크가 다이어트와 단백질 보충을 동시에 할 수 있어 인기가 높습니다. 하루 단백질 섭취 기준(성인 권장섭취량은 체중 1kg당 약 0.91g)에 맞춰 조절하면 됩니다.",
    },
  ],
  soymilk: [
    {
      question: "두유를 고를 때 가장 중요한 기준은?",
      answer:
        "1팩 단백질(g)과 당류(g)를 먼저 보세요. ProteinLab은 소포장(250mL 이하) 두유 중 1팩 단백질 5g 이상 제품을 등록하고, 단백질을 기준으로 고단백(11g 이상), 단백질 강화(8~10g), 일반(5~7g)으로 나눕니다. 당류는 1g 미만부터 10g까지, 팩 용량도 140mL부터 250mL까지 제품마다 다르니 성분표를 확인하세요.",
    },
    {
      question: "고단백 두유는 단백질이 얼마나 들어 있어야 하나요?",
      answer:
        "ProteinLab에서는 1팩 단백질 11g 이상을 고단백으로 구분합니다. 11g은 1일 영양성분 기준치(55g)의 20%에 해당하는 값입니다. 8~10g은 '단백질 강화', 5~7g은 '일반'으로 표시해 한눈에 비교할 수 있습니다.",
    },
    {
      question: "당류가 낮은 두유는 어떤 제품이 있나요?",
      answer:
        "성분표 기준 1팩 당류 3g 미만인 제품은 상세 필터의 '저당(3g 미만)'이나 '저당' 큐레이션에서 모아 볼 수 있습니다. 같은 저당이라도 당류와 별도로 알룰로오스가 표기된 제품이 있어 성분표를 함께 확인하는 편이 좋습니다.",
    },
    {
      question: "두유와 단백질 음료는 무엇이 다른가요?",
      answer:
        "두유는 대두를 원료로 한 식물성 음료이고, 단백질 음료(RTD)는 우유단백·유청 등을 쓴 제품이 많습니다. 소비자가 느끼는 제품군도 달라서 ProteinLab은 두유를 별도 카테고리로 나누어 비교합니다.",
    },
  ],
  powder: [
    {
      question: "단백질 파우더는 어떤 기준으로 비교하나요?",
      answer: "1회 제공량의 단백질 g과 단백질 함량 %, 당류, 칼로리를 함께 비교합니다. 같은 단백질량이라도 스쿱 크기가 다르므로 단백질 함량 비율을 같이 보는 편이 좋습니다.",
    },
    {
      question: "웨이와 아이솔레이트(WPI)는 어떻게 다른가요?",
      answer: "웨이는 일반적인 유청 단백질 제품군이고, 아이솔레이트는 분리유청단백(WPI)을 중심으로 한 제품입니다. 실제 선택 전에는 제품별 원재료명과 영양정보를 확인하세요.",
    },
    {
      question: "국내 제품과 해외 직구 제품을 나눠 볼 수 있나요?",
      answer: "네. 필터에서 국내 또는 해외 직구를 선택해 유통 구분별로 제품을 좁힐 수 있습니다.",
    },
  ],
  chicken: [
    {
      question: "닭가슴살 1팩 단백질은 보통 몇 g인가요?",
      answer: `현재 등록된 닭가슴살 ${chickenProducts.length}종의 성분표 기준 1팩 단백질 범위는 ${chickenProteinRange}입니다. 제품마다 팩 용량이 달라 100g당 단백질도 함께 비교하세요.`,
    },
    {
      question: "닭가슴살은 나트륨을 왜 봐야 하나요?",
      answer: "양념과 가공 방식에 따라 나트륨 차이가 커질 수 있습니다. 1팩 나트륨뿐 아니라 단백질 1g을 섭취할 때 함께 먹게 되는 나트륨(mg)을 보면 용량과 단백질량이 다른 제품도 같은 기준으로 비교할 수 있습니다.",
    },
    {
      question: "냉동·냉장·실온 닭가슴살은 무엇이 다른가요?",
      answer: "보관 조건과 휴대 편의가 다릅니다. 냉동은 장기 보관에, 냉장은 바로 먹는 편의에, 실온 제품은 휴대에 유리할 수 있습니다. 실제 보관법과 소비기한은 각 제품 포장 표시를 따르세요.",
    },
  ],
  snack: [
    {
      question: "단백질 과자 1봉 단백질은 보통 몇 g인가요?",
      answer: `현재 등록된 1봉·1개 기준 단백질 과자의 성분표상 단백질 범위는 ${numberRange(snackPackProteinValues)}입니다. 시리얼·그래놀라는 1봉 전체가 아니라 100g당 값으로 비교합니다.`,
    },
    {
      question: "일반 과자와 무엇이 다른가요?",
      answer: `단백질을 제품명이나 앞면에 내세우고 등록 기준을 충족한 제품만 모았습니다. 현재 등록 제품의 100g당 단백질 범위는 ${numberRange(snackProtein100gValues)}이며, 제품별 당류와 열량도 함께 확인할 수 있습니다.`,
    },
    {
      question: "그래놀라는 왜 100g당으로 비교하나요?",
      answer: "등록된 시리얼·그래놀라 라벨은 영양정보를 100g당으로만 표시합니다. 우유를 붓기 전 제품 자체의 100g당 수치로 맞춰 비교하며, 포장 전체 용량은 별도로 표시합니다.",
    },
  ],
};

export function getCategoryFaqs(category: FullCatalogProductCategory): FaqItem[] {
  return FAQ_MAP[category] ?? [];
}

export default function CategoryFaqSection({ category }: { category: FullCatalogProductCategory }) {
  const faqs = getCategoryFaqs(category);
  if (faqs.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1200px] px-4 pb-10 pt-2 md:px-6">
      <h2 className="mb-4 text-base font-bold text-[var(--foreground)]">자주 묻는 질문</h2>
      <div className="space-y-3">
        {faqs.map((item) => (
          <div
            key={item.question}
            className="rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] px-5 py-4"
          >
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Q. {item.question}</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
