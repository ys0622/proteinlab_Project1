import { barProductsWithGrades, chickenProducts, mockProducts, powderProducts, shakeProducts, snackProducts, soymilkProducts, yogurtProducts } from "../data/products";
import type { ProductDetailProps } from "../data/products";
import { selectHomeDiscovery } from "./homeDiscovery";
import type { CurationDefinition, CurationGuideLink, CurationInfoSection } from "./curationSystem";
import type { CurationCategory } from "./curationSystem";
import { getCurationDefinition, getPopularCurations, getRecommendedProductsForCuration } from "./curationSystem";
import { isPlaceholderImage } from "./productImage";
import { BAR_MIN_PROTEIN_G, isProteinSnackBar } from "./categories";
import { hasDirectCoupangProductLink, hasNoPurchasableCoupangLink } from "./purchaseLinks";

type CategoryKey = "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack" | "both";

interface LandingProfile {
  heroTitle?: string;
  heroDescription?: string;
  introText?: string;
  infoSections?: CurationInfoSection[];
  relatedGuideLinks?: CurationGuideLink[];
}

function getCategoryKey(curation: CurationDefinition): CategoryKey {
  const hasDrink = Boolean(curation.categories.drink);
  const hasBar = Boolean(curation.categories.bar);
  const hasYogurt = Boolean(curation.categories.yogurt);
  const hasShake = Boolean(curation.categories.shake);
  const hasSoymilk = Boolean(curation.categories.soymilk);
  if (hasDrink && hasBar) return "both";
  if (curation.categories.powder) return "powder";
  if (curation.categories.chicken) return "chicken";
  if (curation.categories.snack) return "snack";
  if (hasSoymilk) return "soymilk";
  if (hasShake) return "shake";
  if (hasYogurt) return "yogurt";
  return hasDrink ? "drink" : "bar";
}

function getCategoryLabel(categoryKey: CategoryKey) {
  if (categoryKey === "both") return "단백질 음료와 단백질 바";
  if (categoryKey === "drink") return "단백질 음료";
  if (categoryKey === "bar") return "단백질 바";
  if (categoryKey === "shake") return "단백질 쉐이크";
  if (categoryKey === "soymilk") return "두유";
  if (categoryKey === "powder") return "단백질 파우더";
  if (categoryKey === "chicken") return "닭가슴살";
  if (categoryKey === "snack") return "단백질 과자";
  return "단백질 요거트";
}

const landingProfiles: Record<string, Partial<Record<CategoryKey, LandingProfile>>> = {
  "zero-sugar": {
    drink: {
      heroTitle: "당류 0g 단백질 음료 추천",
      heroDescription:
        "당류를 최대한 줄이고 싶은 사용자에게 적합한 단백질 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "당류 부담을 줄이고 싶은 경우 먼저 확인해보세요.",
      infoSections: [
        {
          title: "당류 0g 제품을 보는 이유",
          bullets: [
            "당류 섭취를 최대한 줄이고 싶을 때 먼저 보기 좋습니다.",
            "식사 사이 가볍게 단백질만 보충하고 싶은 경우에 잘 맞습니다.",
            "단맛보다 성분 구성을 우선 보고 싶은 경우 비교 기준이 분명합니다.",
          ],
        },
      ],
    },
  },
  "light-protein-under-20": {
    drink: {
      heroTitle: "가볍게 마시기 좋은 단백질 음료 추천",
      heroDescription:
        "단백질 함량이 과하지 않아 일상적으로 마시기 쉬운 단백질 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "부담 없이 마시기 좋은 단백질 음료를 먼저 확인해보세요.",
      infoSections: [
        {
          title: "라이트 제품이 잘 맞는 상황",
          bullets: [
            "한 번에 과한 단백질보다 밸런스를 보고 싶은 경우",
            "식사 사이 간식 대용으로 마시고 싶은 경우",
            "초보자나 가벼운 보충용 제품을 찾는 경우",
          ],
        },
      ],
    },
  },
  "high-protein-20": {
    drink: {
      heroTitle: "고단백 단백질 음료 추천",
      heroDescription:
        "운동 후 회복이나 하루 단백질 보충량을 채우는 데 도움이 되는 고단백 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "한 번에 단백질을 충분히 보충하고 싶은 경우 먼저 확인해보세요.",
      infoSections: [
        {
          title: "고단백 음료를 먼저 보는 이유",
          bullets: [
            "운동 후 회복용으로 단백질 보충량을 빠르게 채우기 좋습니다.",
            "아침 식사나 간식에서 단백질 비중을 높이고 싶은 경우 선택지가 분명합니다.",
            "20g 이상 제품 안에서도 당류와 단백질 밀도를 함께 비교할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "high-protein": {
    drink: {
      heroTitle: "초고단백 단백질 음료 추천",
      heroDescription:
        "한 번에 많은 단백질을 섭취하고 싶은 사용자에게 적합한 초고단백 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "단백질 함량을 최우선으로 볼 때 먼저 확인해보세요.",
      infoSections: [
        {
          title: "초고단백 제품이 필요한 상황",
          bullets: [
            "운동 강도가 높아 한 번에 큰 단백질량을 보충하고 싶은 경우",
            "식사 한 끼를 완전히 대체하진 않지만 단백질은 강하게 채우고 싶은 경우",
            "함량만 보지 않고 당류와 밀도까지 함께 확인해야 선택 실수가 줄어듭니다.",
          ],
        },
      ],
    },
  },
  "protein-water": {
    drink: {
      heroTitle: "워터형 단백질 음료 추천",
      heroDescription:
        "가볍고 깔끔하게 마시기 좋은 워터형 단백질 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "묵직한 타입보다 가볍게 마시고 싶다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "워터형이 잘 맞는 상황",
          bullets: [
            "운동 직후 부담 없이 마실 제품을 찾는 경우",
            "우유 베이스보다 깔끔한 타입을 선호하는 경우",
            "가벼운 음용감 안에서도 단백질 함량과 당류를 함께 확인할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "lactose-free": {
    drink: {
      heroTitle: "락토프리 단백질 음료 추천",
      heroDescription:
        "유당 부담을 줄이고 싶은 사용자에게 적합한 락토프리 단백질 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "유당이 부담된다면 락토프리 제품부터 먼저 확인해보세요.",
      infoSections: [
        {
          title: "락토프리 제품을 볼 때",
          bullets: [
            "유당이 부담되는 경우 우선적으로 보기 좋은 기준입니다.",
            "락토프리라고 해서 모두 같은 영양 구성이 아니므로 단백질, 당류, 칼로리를 함께 봐야 합니다.",
            "ProteinLab에서는 락토프리 안에서도 단백질 밀도 차이를 같이 비교할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "density-a": {
    drink: {
      heroTitle: "단백질 밀도 A 음료 추천",
      heroDescription:
        "같은 열량에서 단백질을 더 효율적으로 섭취할 수 있는 단백질 밀도 A 등급 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "효율적으로 단백질을 보충하고 싶다면 밀도 A 제품부터 확인해보세요.",
    },
    bar: {
      heroTitle: "단백질 밀도 높은 단백질 바 추천",
      heroDescription:
        "같은 열량에서 단백질을 효율적으로 섭취하기 좋은 단백질 밀도 상위 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "효율 좋은 단백질 바를 찾는다면 먼저 확인해보세요.",
    },
  },
  "diet-a": {
    drink: {
      heroTitle: "다이어트용 단백질 음료 추천",
      heroDescription:
        "칼로리와 당류 부담을 낮추면서 단백질을 보충하기 좋은 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "체중 관리 중에도 마시기 좋은 단백질 음료를 먼저 확인해보세요.",
      infoSections: [
        {
          title: "다이어트용 제품을 고를 때",
          bullets: [
            "칼로리와 당류를 낮추면서 단백질을 충분히 보충할 수 있는지가 중요합니다.",
            "단백질 함량만 높아도 열량이 높으면 일상 루틴에 부담이 될 수 있습니다.",
            "다이어트 큐레이션에서는 성분 밸런스가 좋은 제품을 우선 확인할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "fitness-a": {
    drink: {
      heroTitle: "퍼포먼스용 단백질 음료 추천",
      heroDescription:
        "운동 후 단백질 보충 관점에서 성분 구성이 좋은 퍼포먼스 A 등급 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "운동 후 회복과 단백질 보충 효율을 함께 보고 싶다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "퍼포먼스 제품을 보는 이유",
          bullets: [
            "운동 후 단백질 보충량과 영양 구성을 함께 확인하고 싶은 경우 적합합니다.",
            "퍼포먼스 기준에서는 단백질 함량뿐 아니라 밀도와 당류까지 함께 보는 편이 좋습니다.",
            "회복용으로 먼저 볼 제품을 빠르게 좁히고 전체 비교로 이어갈 수 있습니다.",
          ],
        },
      ],
    },
  },
  vegan: {
    drink: {
      heroTitle: "식물성 단백질 음료 추천",
      heroDescription:
        "식물성 단백질 원료를 사용하는 단백질 음료를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "식물성 원료 기반 제품을 찾고 있다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "식물성 제품을 볼 때",
          bullets: [
            "원료 타입을 우선 보는 사용자에게 적합한 비교 기준입니다.",
            "식물성 제품 안에서도 단백질 함량과 당류, 칼로리 차이가 큽니다.",
            "ProteinLab에서는 식물성 제품끼리도 밀도와 효율을 함께 확인할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "bar-high-protein-20": {
    bar: {
      heroTitle: "고단백 단백질 바 추천",
      heroDescription:
        "한 번에 20g 이상 단백질을 섭취할 수 있는 고단백 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "바 형태로도 단백질을 충분히 보충하고 싶다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "고단백 바를 먼저 보는 이유",
          bullets: [
            "간편하게 높은 단백질을 챙기고 싶은 경우 선택지가 명확합니다.",
            "고단백 바 안에서도 당류와 칼로리 차이가 커서 성분 비교가 중요합니다.",
            "운동 후, 이동 중, 간식 상황에 따라 더 맞는 제품을 고를 수 있습니다.",
          ],
        },
      ],
    },
  },
  "bar-high-protein-15": {
    bar: {
      heroTitle: "고단백 단백질 바 비교",
      heroDescription:
        "단백질 바 중에서도 단백질 함량이 높은 제품을 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "단백질 보충용 바를 찾는다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "15g 이상 제품을 보는 포인트",
          bullets: [
            "20g+보다 선택폭이 넓어 실제 구매 대안을 찾기 쉽습니다.",
            "단백질 함량이 높아도 당류와 칼로리 차이가 커서 함께 봐야 합니다.",
            "ProteinLab에서는 추천 제품과 전체 비교를 같은 기준으로 이어서 볼 수 있습니다.",
          ],
        },
      ],
    },
  },
  "bar-low-sugar": {
    bar: {
      heroTitle: "저당 단백질 바 추천",
      heroDescription:
        "당류 부담을 줄이고 싶은 사용자에게 적합한 저당 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "당류가 낮은 단백질 바를 먼저 비교해보세요.",
      infoSections: [
        {
          title: "저당 바를 볼 때",
          bullets: [
            "간식처럼 먹을 때 당류 부담을 줄이고 싶은 경우 먼저 보기 좋습니다.",
            "저당 제품 안에서도 단백질 함량과 칼로리 차이가 크기 때문에 같이 봐야 합니다.",
            "ProteinLab에서는 저당 기준 안에서도 단백질 밀도를 함께 비교할 수 있습니다.",
          ],
        },
      ],
    },
  },
  "bar-low-calorie": {
    bar: {
      heroTitle: "저칼로리 단백질 바 추천",
      heroDescription:
        "칼로리 부담을 낮추면서 단백질을 보충하기 좋은 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "가벼운 간식 대용 단백질 바를 찾는다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "저칼로리 바를 고를 때",
          bullets: [
            "칼로리만 낮고 단백질이 부족한 제품은 보충 효율이 떨어질 수 있습니다.",
            "저칼로리 안에서도 단백질 함량과 밀도를 같이 봐야 선택이 쉬워집니다.",
            "다이어트 간식이나 가벼운 보충용으로 보기 좋은 제품을 먼저 좁힐 수 있습니다.",
          ],
        },
      ],
    },
  },
  "bar-choco": {
    bar: {
      heroTitle: "초코 단백질 바 추천",
      heroDescription:
        "초코 계열 맛을 선호하는 사용자를 위해 초코 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "취향을 유지하면서도 성분 비교를 하고 싶다면 먼저 확인해보세요.",
    },
  },
  "bar-nut": {
    bar: {
      heroTitle: "견과 단백질 바 추천",
      heroDescription:
        "견과류 풍미가 있는 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "견과류 식감과 맛을 선호한다면 먼저 확인해보세요.",
    },
  },
  "bar-no-nut": {
    bar: {
      heroTitle: "무견과 단백질 바 추천",
      heroDescription:
        "견과류 없이 구성된 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "견과류 없는 단백질 바를 먼저 보고 싶다면 확인해보세요.",
    },
  },
  "bar-large": {
    bar: {
      heroTitle: "대용량 단백질 바 추천",
      heroDescription:
        "중량이 큰 단백질 바를 중심으로 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "한 개로도 든든한 단백질 바를 찾는다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "대용량 바가 잘 맞는 상황",
          bullets: [
            "한 개로 포만감을 기대하는 경우 먼저 보기 좋습니다.",
            "중량이 큰 만큼 칼로리와 당류 차이도 커서 성분 비교가 중요합니다.",
            "식사 대용에 가까운 느낌을 원하는 경우 추천 제품부터 보는 편이 좋습니다.",
          ],
        },
      ],
    },
  },
  "bar-small": {
    bar: {
      heroTitle: "소용량 단백질 바 추천",
      heroDescription:
        "가볍게 먹기 좋은 소용량 단백질 바를 비교합니다. ProteinLab에서는 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터를 기준으로 제품을 확인할 수 있습니다.",
      introText: "작은 용량으로 부담 없이 먹고 싶다면 먼저 확인해보세요.",
      infoSections: [
        {
          title: "소용량 바를 먼저 보는 이유",
          bullets: [
            "가볍게 먹기 좋은 간식형 제품을 찾을 때 선택지가 명확합니다.",
            "용량이 작아도 단백질 밀도와 당류 차이는 크게 벌어질 수 있습니다.",
            "러닝, 출근 전, 가벼운 간식 같은 상황에 맞춰 비교하기 좋습니다.",
          ],
        },
      ],
    },
  },
  running: {
    both: {
      relatedGuideLinks: [
        {
          href: "/guides/running/basics",
          title: "러너에게 좋은 단백질 선택 기준",
          description: "러닝 후 어떤 단백질 제품을 우선 봐야 하는지 데이터 기준으로 정리했습니다.",
        },
        {
          href: "/guides/running/race-week",
          title: "러닝 후 단백질 섭취 타이밍",
          description: "운동 직후와 일상 루틴에서 단백질을 언제 보충하면 좋은지 확인해보세요.",
        },
      ],
    },
  },
  convenience: {
    both: {
      relatedGuideLinks: [
        {
          href: "/?curation=convenience",
          title: "편의점 단백질 음료 비교",
          description: "편의점에서 찾기 쉬운 단백질 음료만 모아 바로 비교해보세요.",
        },
        {
          href: "/bars?curation=convenience",
          title: "편의점 단백질 바 비교",
          description: "편의점 기준 브랜드의 단백질 바를 한 번에 비교해볼 수 있습니다.",
        },
      ],
    },
  },
  "yogurt-high-protein": {
    yogurt: {
      heroTitle: "고단백 단백질 요거트 추천",
      heroDescription:
        "단백질 함량과 단백질 밀도를 우선으로 보고 싶은 사용자를 위한 단백질 요거트 큐레이션입니다. ProteinLab에서는 제품별 단백질 함량, 당류, 칼로리, 단백질 밀도를 같은 기준으로 비교할 수 있습니다.",
      introText: "운동 후 보강이나 한 번에 단백질을 더 챙기고 싶을 때 먼저 보는 큐레이션입니다.",
      infoSections: [
        {
          title: "고단백 요거트를 먼저 보는 경우",
          bullets: [
            "한 컵이나 한 병 기준 단백질 함량을 우선으로 보고 싶을 때 적합합니다.",
            "그릭, 드링킹, 대용량 제품을 한 기준으로 비교하기 좋습니다.",
            "단백질 함량이 높아도 당류와 칼로리는 함께 확인하는 편이 안전합니다.",
          ],
        },
      ],
    },
  },
  "yogurt-low-sugar": {
    yogurt: {
      heroTitle: "저당 단백질 요거트 추천",
      heroDescription:
        "당류 부담을 줄이면서 단백질을 챙기고 싶을 때 먼저 보는 단백질 요거트 큐레이션입니다. ProteinLab에서는 저당 기준에 맞는 제품을 추천 제품과 전체 비교로 나눠 확인할 수 있습니다.",
      introText: "무가당, 저당, 식단 관리 중심으로 제품을 좁혀보고 싶을 때 보기 좋습니다.",
      infoSections: [
        {
          title: "저당 요거트를 볼 때 체크할 점",
          bullets: [
            "플레인과 무가당 중심으로 먼저 보면 선택 폭이 빨리 정리됩니다.",
            "당류가 낮아도 단백질 밀도와 총 용량은 제품마다 차이가 큽니다.",
            "맛 제품은 당류가 올라갈 수 있어 플레인과 분리해서 보는 편이 좋습니다.",
          ],
        },
      ],
    },
  },
  "yogurt-greek": {
    yogurt: {
      heroTitle: "그릭 단백질 요거트 추천",
      heroDescription:
        "꾸덕한 식감과 높은 단백질 밀도를 중심으로 단백질 요거트를 고를 때 참고하기 좋은 큐레이션입니다. ProteinLab에서는 그릭 타입 제품을 같은 지표로 비교할 수 있습니다.",
      introText: "그릭 타입 중심으로 제품을 보고 싶을 때 가장 먼저 확인하면 됩니다.",
      infoSections: [
        {
          title: "그릭 타입을 따로 보는 이유",
          bullets: [
            "일반 발효유보다 단백질 밀도가 높은 제품이 많아 비교 가치가 큽니다.",
            "브랜드마다 1회 섭취량과 질감 차이가 커서 용량까지 같이 봐야 합니다.",
            "대용량 제품은 여러 번 나눠 먹는 기준으로 보는 편이 자연스럽습니다.",
          ],
        },
      ],
    },
  },
  "yogurt-drinking": {
    yogurt: {
      heroTitle: "드링킹 단백질 요거트 추천",
      heroDescription:
        "마시는 형태로 간편하게 섭취할 수 있는 단백질 요거트를 모아 비교하는 큐레이션입니다. 컵형보다 빠르게 마시기 쉬운 제품을 한 기준으로 볼 수 있습니다.",
      introText: "휴대성과 간편 섭취를 우선할 때 먼저 보는 큐레이션입니다.",
      infoSections: [
        {
          title: "드링킹 타입이 맞는 상황",
          bullets: [
            "출근 전이나 이동 중처럼 빠르게 마셔야 하는 상황에 적합합니다.",
            "컵형보다 휴대가 쉬운 대신 용량과 당류 차이를 함께 봐야 합니다.",
            "운동 전후 간편 보충용으로 먼저 추리기 좋습니다.",
          ],
        },
      ],
    },
  },
  "yogurt-bulk": {
    yogurt: {
      heroTitle: "대용량 단백질 요거트 추천",
      heroDescription:
        "400g 이상 대용량 단백질 요거트를 중심으로 비교하는 큐레이션입니다. 한 번용보다 여러 번 나눠 먹는 제품을 단백질 밀도와 당류 기준으로 살펴볼 수 있습니다.",
      introText: "가성비와 반복 섭취를 함께 고려할 때 먼저 보는 큐레이션입니다.",
      infoSections: [
        {
          title: "대용량 제품을 볼 때 체크할 점",
          bullets: [
            "한 통 기준 수치와 100g 기준 수치를 같이 봐야 비교가 쉬워집니다.",
            "같은 브랜드라도 400g, 450g, 800g처럼 용량별 체감이 크게 다를 수 있습니다.",
            "개봉 후 나눠 먹는 제품이 많아 보관성과 섭취 빈도도 같이 봐야 합니다.",
          ],
        },
      ],
    },
  },
};

function mergeInfoSections(
  baseSections: CurationInfoSection[],
  profileSections?: CurationInfoSection[],
) {
  if (!profileSections?.length) return baseSections;
  return [...profileSections, ...baseSections.slice(profileSections.length)];
}

function buildDefaultInfoSections(curation: CurationDefinition, categoryKey: CategoryKey): CurationInfoSection[] {
  const categoryLabel = getCategoryLabel(categoryKey);
  const situationTitle =
    curation.kind === "goal"
      ? `${curation.label} 상황에서 보는 포인트`
      : curation.kind === "context"
        ? `${curation.label} 환경에서 보는 포인트`
        : `${curation.label} 기준으로 보는 포인트`;
  const situationBullets =
    curation.kind === "goal"
      ? [
          `${curation.label} 목적에 맞는 제품을 먼저 추리고 추천 제품과 전체 비교를 나눠 볼 수 있습니다.`,
          `${categoryLabel}은 섞지 않고 각각 따로 비교합니다.`,
          "운동, 회복, 식사 사이 간식처럼 실제 사용 상황에 맞춰 제품을 고를 수 있습니다.",
        ]
      : curation.kind === "context"
        ? [
            `${curation.label} 환경에서 찾기 쉬운 제품을 먼저 추리고 비교할 수 있습니다.`,
            `${categoryLabel}은 섞지 않고 각각 따로 비교합니다.`,
            "브랜드나 접근성 기준으로 먼저 좁힌 뒤 성분 데이터를 함께 볼 수 있습니다.",
          ]
        : [
            `${curation.label} 기준에 맞는 제품을 먼저 추리고 추천 제품과 전체 비교를 나눠 볼 수 있습니다.`,
            `${categoryLabel}은 섞지 않고 각각 따로 비교합니다.`,
            "성분 기준 큐레이션 안에서도 단백질, 당류, 칼로리, 밀도를 함께 비교할 수 있습니다.",
          ];

  return [
    {
      title: "제품을 고를 때 보는 기준",
      bullets: [
        "단백질 함량",
        "당류",
        "칼로리",
        "단백질 밀도",
      ],
    },
    {
      title: situationTitle,
      bullets: situationBullets,
    },
  ];
}

function buildDefaultGuideLinks(curation: CurationDefinition): CurationGuideLink[] {
  const links: CurationGuideLink[] = [];

  if (curation.categories.drink) {
    links.push({
      href: `/?curation=${curation.slug}`,
      title: `${curation.label} 단백질 음료 비교`,
      description: `${curation.label} 기준에 맞는 단백질 음료를 바로 비교해보세요.`,
    });
  }

  if (curation.categories.bar) {
    links.push({
      href: `/bars?curation=${curation.slug}`,
      title: `${curation.label} 단백질 바 비교`,
      description: `${curation.label} 기준에 맞는 단백질 바를 바로 비교해보세요.`,
    });
  }

  if (curation.categories.yogurt) {
    links.push({
      href: `/yogurt?curation=${curation.slug}`,
      title: `${curation.label} 단백질 요거트 비교`,
      description: `${curation.label} 기준에 맞는 단백질 요거트를 바로 비교해보세요.`,
    });
  }

  if (curation.categories.shake) {
    links.push({
      href: `/shake?curation=${curation.slug}`,
      title: `${curation.label} 단백질 쉐이크 비교`,
      description: `${curation.label} 기준에 맞는 단백질 쉐이크를 바로 비교해보세요.`,
    });
  }

  if (curation.categories.soymilk) {
    links.push({
      href: `/soymilk?curation=${curation.slug}`,
      title: `${curation.label} 두유 비교`,
      description: `${curation.label} 기준에 맞는 두유를 바로 비교해보세요.`,
    });
  }

  if (curation.categories.powder) {
    links.push({
      href: "/ranking/powder/density/1",
      title: "단백질 파우더 순위",
      description: "1회 제공량 기준 단백질 밀도·다이어트·퍼포먼스 순위로 파우더끼리 비교합니다.",
    });
    return links;
  }

  links.push({
    href: curation.categories.soymilk
      ? "/guides/product-selection-comparison/high-protein-soymilk-guide"
      : curation.categories.bar
      ? "/guides/product-selection-comparison/protein-bar-top10"
      : curation.categories.yogurt
        ? "/guides/product-selection-comparison/nutrition-criteria"
        : "/guides/product-selection-comparison/nutrition-criteria",
    title: curation.categories.soymilk
      ? "두유 고르는 법"
      : curation.categories.bar
      ? "단백질 바 고르는 법"
      : curation.categories.yogurt
        ? "단백질 요거트 고르는 법"
        : "단백질 음료 고르는 법",
    description: "단백질 함량, 당류, 칼로리, 단백질 밀도를 어떻게 함께 봐야 하는지 정리했습니다.",
  });

  return links;
}

function resolveLandingProfile(curation: CurationDefinition, categoryKey: CategoryKey) {
  const profileGroup = landingProfiles[curation.slug] ?? {};
  return profileGroup[categoryKey] ?? profileGroup.both ?? null;
}

function normalizeLandingCuration(curation: CurationDefinition): CurationDefinition {
  const categoryKey = getCategoryKey(curation);
  const categoryLabel = getCategoryLabel(categoryKey);
  const profile = resolveLandingProfile(curation, categoryKey);
  const baseSections = buildDefaultInfoSections(curation, categoryKey);

  return {
    ...curation,
    heroTitle: curation.heroTitle ?? profile?.heroTitle ?? `${curation.label} ${categoryLabel} 추천`,
    heroDescription:
      curation.heroDescription ??
      profile?.heroDescription ??
      `ProteinLab에서는 ${curation.label} 기준에 맞는 ${categoryLabel}을 단백질 함량, 당류, 칼로리, 단백질 밀도 데이터 기준으로 비교할 수 있습니다.`,
    introText:
      curation.introText ?? profile?.introText ?? `${curation.label} 기준에 맞는 제품을 데이터 기준으로 확인하세요.`,
    infoSections:
      curation.infoSections !== undefined
        ? curation.infoSections
        : mergeInfoSections(baseSections, profile?.infoSections),
    relatedGuideLinks:
      curation.relatedGuideLinks?.length
        ? curation.relatedGuideLinks
        : profile?.relatedGuideLinks?.length
          ? profile.relatedGuideLinks
          : buildDefaultGuideLinks(curation),
    // 같은 조건명이 카테고리마다 있으므로(예: 고단백 20g+ 음료/바) 제목에 카테고리를 넣어 구분한다.
    seoTitle: curation.seoTitle ?? `${curation.label} ${categoryLabel} 추천·비교 | ProteinLab`,
    seoDescription:
      curation.seoDescription ??
      `ProteinLab에서 ${curation.label} 기준의 ${categoryLabel}을 바로 비교하고 추천 제품까지 확인해보세요.`,
  };
}

const fmtNum = (v: number) => String(Math.round(v * 10) / 10);
const fmtRange = (values: number[], unit: string) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${fmtNum(min)}${unit}` : `${fmtNum(min)}~${fmtNum(max)}${unit}`;
};

interface AnswerRanking {
  slug: RegExp;
  order: string;
  ascending?: boolean;
  /** 수치가 없는 제품은 null을 돌려 순서에서 뺀다. */
  value: (p: ProductDetailProps) => number | null;
  /** 단백질·당류·열량 말고 더 적을 수치 */
  figure?: (p: ProductDetailProps) => string;
}

const positive = (v: number | null | undefined) => (typeof v === "number" && v > 0 ? v : null);
const firstNumber = (text?: string | null) => {
  const match = text?.match(/\d+(?:\.\d+)?/);
  return match ? positive(parseFloat(match[0])) : null;
};
const PROTEIN_RANKING: AnswerRanking = {
  slug: /./,
  order: "단백질이 많은 순으로",
  value: (p) => positive(p.proteinPerServing),
};
// 이름에 다른 수치가 들어간 큐레이션만 적는다. 나머지는 단백질이 많은 순이다.
const ANSWER_RANKINGS: AnswerRanking[] = [
  { slug: /low-sugar|sugar-0-1/, order: "당류가 낮은 순(같으면 단백질이 많은 순)으로", ascending: true, value: (p) => (typeof p.sugar === "number" ? p.sugar : null) },
  { slug: /low-calorie|kcal/, order: "열량이 낮은 순(같으면 단백질이 많은 순)으로", ascending: true, value: (p) => positive(p.calories) },
  { slug: /sodium/, order: "나트륨이 적은 순(같으면 단백질이 많은 순)으로", ascending: true, value: (p) => (typeof p.sodium === "number" ? p.sodium : null), figure: (p) => `나트륨 ${fmtNum(p.sodium ?? 0)}mg` },
  { slug: /fiber/, order: "식이섬유가 많은 순(같으면 단백질이 많은 순)으로", value: (p) => positive(p.nutritionPerBottle?.fiberG), figure: (p) => `식이섬유 ${fmtNum(p.nutritionPerBottle?.fiberG ?? 0)}g` },
  { slug: /bcaa/, order: "BCAA가 많은 순(같으면 단백질이 많은 순)으로", value: (p) => firstNumber(p.bcaa), figure: (p) => `BCAA ${p.bcaa}` },
  { slug: /density/, order: "단백질 밀도가 높은 순(같으면 단백질이 많은 순)으로", value: (p) => firstNumber(p.density), figure: (p) => `밀도 ${p.density}` },
];

function buildCurationAnswer(label: string, groups: Array<[string, ProductDetailProps[]]>, slug: string) {
  const present = groups.filter(([, list]) => list.length > 0);
  const all = present.flatMap(([, list]) => list);
  if (all.length === 0) return null;
  const counts = present.map(([name, list]) => `${name} ${list.length}종`).join("·");
  const proteins = all.map((p) => p.proteinPerServing).filter((v) => typeof v === "number" && v > 0);
  const sugars = all.map((p) => p.sugar).filter((v): v is number => typeof v === "number");
  const kcals = all.map((p) => p.calories).filter((v): v is number => typeof v === "number" && v > 0);
  const ranges = [
    proteins.length ? `단백질 ${fmtRange(proteins, "g")}` : "",
    sugars.length ? `당류 ${fmtRange(sugars, "g")}` : "",
    kcals.length ? fmtRange(kcals, "kcal") : "",
  ].filter(Boolean).join("·");
  // 답에 제품 3개를 수치와 함께 적는다(2027-01, ChatGPT로 들어오는 방문이 이 페이지들에 가장 많다).
  // 페이지 이름이 가리키는 수치로 줄을 세우고(ANSWER_RANKINGS), 같으면 단백질이 많은 순이다. 전에는 저당 페이지도 단백질 1위 한 개만 답했다.
  // 구매 링크가 없는(판매 확인 안 됨) 제품과 등록 기준보다 단백질이 적은 미니바는 건너뛰고, 건너뛴 이유를 문장에 적는다.
  const ranking = ANSWER_RANKINGS.find((entry) => entry.slug.test(slug)) ?? PROTEIN_RANKING;
  const ranked = all
    .filter((p) => !p.needsServingCheck && ranking.value(p) !== null)
    .sort(
      (x, y) =>
        (ranking.value(x)! - ranking.value(y)!) * (ranking.ascending ? 1 : -1) ||
        y.proteinPerServing - x.proteinPerServing ||
        (x.sugar ?? 99) - (y.sugar ?? 99),
    );
  const picks: string[] = [];
  let skippedUnavailable = false;
  let skippedSnackBar = false;
  for (const p of ranked) {
    if (picks.length === 3) break;
    if (hasNoPurchasableCoupangLink(p.coupangUrl, p.slug)) {
      skippedUnavailable = true;
      continue;
    }
    if (isProteinSnackBar(p)) {
      skippedSnackBar = true;
      continue;
    }
    const figures = [
      ranking.figure?.(p),
      `단백질 ${fmtNum(p.proteinPerServing)}g`,
      typeof p.sugar === "number" ? `당류 ${p.sugarLabel ?? `${fmtNum(p.sugar)}g`}` : "",
      typeof p.calories === "number" ? `${fmtNum(p.calories)}kcal` : "",
    ].filter(Boolean);
    picks.push(`${(p.name.startsWith(p.brand) ? p.name : `${p.brand} ${p.name}`).replace(/\s*\(([^)]*)\)$/, " $1")}(${figures.join("·")})`);
  }
  const scope = skippedSnackBar
    ? `단백질 ${BAR_MIN_PROTEIN_G}g 이상이고 구매 링크가 있는 제품 중 `
    : skippedUnavailable
      ? "구매 링크가 있는 제품 중 "
      : "";
  const topLabel = picks.length ? `${scope}${ranking.order} ${picks.join(", ")}` : "";
  const lead = `${label} 조건에 맞는 ProteinLab 등록 제품은 ${counts}이며, 성분표 1회 기준 ${ranges}입니다.`;
  const full = topLabel ? `${lead} ${topLabel}입니다.` : lead;
  return { full, short: `${lead} 성분표 수치로 비교하고 쿠팡 가격까지 확인할 수 있습니다.` };
}

/**
 * 추천 칸은 쿠팡 상품이 바로 열리고 사진이 있는 제품으로 먼저 채운다(2026-12-28). 검색 결과 링크만 있거나
 * 사진이 없는 제품은 자리가 남을 때만 넣고, 나머지는 아래 비교 목록에 그대로 보인다.
 */
function pickRecommended(products: ProductDetailProps[], category: CurationCategory, slug: string, limit: number) {
  const ready = products.filter(
    (product) => hasDirectCoupangProductLink(product.coupangUrl, product.slug) && !isPlaceholderImage(product.slug ?? ""),
  );
  const picked = getRecommendedProductsForCuration(ready, category, slug, limit);
  if (picked.length >= limit) return picked;
  const shown = new Set(picked.map((product) => product.slug));
  const rest = getRecommendedProductsForCuration(products, category, slug, products.length).filter((product) => !shown.has(product.slug));
  return [...picked, ...rest].slice(0, limit);
}

export function getCurationLandingData(slug: string, views?: Record<string, Record<string, number>>) {
  const definition = getCurationDefinition(slug);
  if (!definition) return null;

  let curation = normalizeLandingCuration(definition);

  if (slug === "popular") {
    curation = {
      ...curation,
      relatedLinksTitle: "이번주 인기 큐레이션",
      relatedGuideLinks: getPopularCurations(3).map((entry) => ({
        href: entry.href,
        title: `${entry.icon} ${entry.label}`,
        description: `${entry.description} 최근 7일 기준 ${entry.weeklyClicks}회 클릭`,
      })),
    };
  }

  const drinkProducts = curation.categories.drink
    ? mockProducts.filter(curation.categories.drink.filter)
    : [];
  const barProducts = curation.categories.bar
    ? barProductsWithGrades.filter(curation.categories.bar.filter)
    : [];
  const yogurtProductsForCuration = curation.categories.yogurt
    ? yogurtProducts.filter(curation.categories.yogurt.filter)
    : [];
  const shakeProductsForCuration = curation.categories.shake
    ? shakeProducts.filter(curation.categories.shake.filter)
    : [];
  const soymilkProductsForCuration = curation.categories.soymilk
    ? soymilkProducts.filter(curation.categories.soymilk.filter)
    : [];

  const powderProductsForCuration = curation.categories.powder
    ? powderProducts.filter(curation.categories.powder.filter)
    : [];
  const chickenProductsForCuration = curation.categories.chicken
    ? chickenProducts.filter(curation.categories.chicken.filter)
    : [];
  const snackProductsForCuration = curation.categories.snack
    ? snackProducts.filter(curation.categories.snack.filter)
    : [];

  // 인기 랜딩은 정적 점수 대신 홈·트렌딩과 같은 블렌딩 순위를 쓴다(조회수 데이터가 넘어온 경우).
  const popularPick = (products: ProductDetailProps[], category: "drink" | "bar" | "yogurt" | "shake" | "soymilk") =>
    slug === "popular" && views
      ? selectHomeDiscovery(products, views[category] ?? {}, {}, Date.now(), 6).map(({ product }) => product)
      : null;

  const recommendedDrinks = curation.categories.drink
    ? (popularPick(mockProducts, "drink") ?? pickRecommended(mockProducts, "drink", curation.slug, 6))
    : [];
  const recommendedBars = curation.categories.bar
    ? (popularPick(barProductsWithGrades, "bar") ?? pickRecommended(barProductsWithGrades, "bar", curation.slug, 6))
    : [];
  const recommendedYogurts = curation.categories.yogurt
    ? (popularPick(yogurtProducts, "yogurt") ?? pickRecommended(yogurtProducts, "yogurt", curation.slug, 6))
    : [];
  const recommendedShakes = curation.categories.shake
    ? (popularPick(shakeProducts, "shake") ?? pickRecommended(shakeProducts, "shake", curation.slug, 6))
    : [];
  const recommendedSoymilks = curation.categories.soymilk
    ? (popularPick(soymilkProducts, "soymilk") ?? pickRecommended(soymilkProducts, "soymilk", curation.slug, 6))
    : [];

  // 첫 문장이 "조건에 맞는 제품이 몇 개이고 수치가 어떤지"에 바로 답하도록 데이터에서 계산한다(2026-11-14, ChatGPT 유입 랜딩 보강).
  // 원래 안내 문장은 일반 문구('데이터 기준으로 확인하세요')가 아니면 뒤에 남긴다. 인기 큐레이션은 조회수 기준이라 건드리지 않는다.
  // 요거트는 대용량 통 제품의 값이 1통 전체 기준(예: 800g 91g)이라 1회 범위로 쓰면 오해를 사서 요거트가 든 큐레이션은 뺀다.
  if (slug !== "popular" && yogurtProductsForCuration.length === 0) {
    const answer = buildCurationAnswer(curation.label, [
      ["음료", drinkProducts],
      ["바", barProducts],
      ["쉐이크", shakeProductsForCuration],
      ["두유", soymilkProductsForCuration],
      ["파우더", powderProductsForCuration],
      ["닭가슴살", chickenProductsForCuration],
      // 시리얼·그래놀라는 100g당 수치라 '성분표 1회 기준' 범위에 넣지 않는다(시리얼만 있는 큐레이션은 답 문장 없이 둔다).
      ["과자", snackProductsForCuration.filter((product) => product.nutritionBasis !== "per_100g")],
    ], slug);
    if (answer) {
      const intro = curation.introText ?? "";
      const keepIntro = intro && !intro.includes("데이터 기준으로 확인하세요") ? ` ${intro}` : "";
      const genericSeo = !curation.seoDescription || curation.seoDescription.includes("바로 비교하고 추천 제품까지 확인해보세요");
      curation = {
        ...curation,
        introText: `${answer.full}${keepIntro}`,
        seoDescription: genericSeo ? answer.short : curation.seoDescription,
      };
    }
  }

  return {
    curation,
    drinkProducts,
    recommendedDrinks,
    barProducts,
    recommendedBars,
    yogurtProducts: yogurtProductsForCuration,
    recommendedYogurts,
    shakeProducts: shakeProductsForCuration,
    recommendedShakes,
    soymilkProducts: soymilkProductsForCuration,
    recommendedSoymilks,
    powderProducts: powderProductsForCuration,
    recommendedPowders: curation.categories.powder
      ? pickRecommended(powderProducts, "powder", curation.slug, 6)
      : [],
    chickenProducts: chickenProductsForCuration,
    recommendedChickens: curation.categories.chicken
      ? pickRecommended(chickenProducts, "chicken", curation.slug, 6)
      : [],
    snackProducts: snackProductsForCuration,
    recommendedSnacks: curation.categories.snack
      ? pickRecommended(snackProducts, "snack", curation.slug, 6)
      : [],
  };
}
