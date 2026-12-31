export type GuideTrackSlug =
  | "protein-basics"
  | "product-selection-comparison"
  | "intake-strategy-health"
  | "fitness-lifestyle"
  | "market-insights"
  | "tools";

export interface GuideSlot {
  slug: string;
  href?: string;
  title: string;
  description: string;
  searchIntent: string;
  futureFocus: string[];
  internalLinkTargets: {
    label: string;
    href: string;
  }[];
}

export interface GuideTrack {
  slug: GuideTrackSlug;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  cardDescription?: string;
  cardNote?: string;
  ctaLabel?: string;
  hubSummary: string;
  seoFocus: string;
  accentColor: string;
  accentBg: string;
  slots: GuideSlot[];
}

export const guideTracks: GuideTrack[] = [
  {
    slug: "protein-basics",
    label: "TRACK A",
    shortLabel: "단백질 기초",
    title: "단백질 기초",
    description:
      "단백질의 역할과 기본 개념을 먼저 이해할 수 있도록 Track A를 단일 핵심 주제로 정리했습니다.",
    hubSummary:
      "단백질 기초 트랙은 지금 단백질이 몸에서 어떤 역할을 하는지 빠르게 이해하는 출발 카드로 구성했습니다.",
    seoFocus: "단백질 역할, 단백질 기초, 단백질 기본 개념",
    accentColor: "#2d6a4f",
    accentBg: "#e7f3ec",
    slots: [
      {
        slug: "protein-functions",
        title: "단백질 역할 개요",
        description: "근육, 면역, 호르몬 관점에서 단백질이 몸에서 어떤 일을 하는지 먼저 이해하는 기본 안내 카드입니다.",
        searchIntent: "단백질이 몸에서 어떤 역할을 하나",
        futureFocus: ["근육과 회복", "면역과 호르몬", "하루 섭취량 기준"],
        internalLinkTargets: [
          { label: "근육 합성과 단백질", href: "/guides/basics/muscle" },
          { label: "면역·호르몬과 단백질", href: "/guides/basics/immunity-hormone" },
        ],
      },
    ],
  },
  {
    slug: "product-selection-comparison",
    label: "TRACK B",
    shortLabel: "제품 선택 & 비교",
    title: "제품 선택 & 비교",
    description:
      "단백질 제품을 고르는 기준, 성분 비교, 추천 리스트, 랭킹형 콘텐츠를 연결하는 제품 탐색 허브입니다.",
    hubSummary:
      "제품 DB, 랭킹, 추천, 비교 페이지로 확장하기 위한 핵심 허브입니다. 제품 비교형 검색과 구매 직전 탐색 수요를 받는 구조로 설계했습니다.",
    seoFocus: "제품 선택, 비교 검색, 추천형 콘텐츠 연결",
    accentColor: "#4a6178",
    accentBg: "#eaf0f6",
    slots: [
      {
        slug: "protein-drink-guide",
        title: "단백질 음료 선택 가이드",
        description: "RTD 단백질 음료를 고르는 기준을 정리할 페이지 슬롯입니다.",
        searchIntent: "단백질 음료 추천 기준",
        futureFocus: ["음료 선택 기준", "성분 우선순위", "제품 DB 연결"],
        internalLinkTargets: [
          { label: "랭킹", href: "/ranking" },
          { label: "제품 비교", href: "/compare" },
        ],
      },
      {
        slug: "diet-protein-drink-guide",
        title: "다이어트 단백질 음료 기준",
        description: "저당, 저칼로리, 단백질 밀도를 함께 보면서 다이어트용 단백질 음료를 고르는 기준을 정리한 페이지입니다.",
        searchIntent: "다이어트 단백질 음료 기준",
        futureFocus: ["저당 단백질 음료", "저칼로리 기준", "단백질 밀도 비교"],
        internalLinkTargets: [
          { label: "다이어트용 Picks", href: "/curation/diet-a" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "low-sugar-protein-drink-guide",
        title: "저당 단백질 음료 추천 기준",
        description: "당류 컷을 먼저 잡고 저당 단백질 음료 후보를 비교하는 기준을 정리한 페이지입니다.",
        searchIntent: "저당 단백질 음료 추천",
        futureFocus: ["당류 컷", "저당 RTD", "워터형 음료 비교"],
        internalLinkTargets: [
          { label: "zero sugar picks", href: "/curation/zero-sugar" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "protein-shake-guide",
        title: "단백질 쉐이크 추천 가이드",
        description: "파우치형 중심의 간편 섭취 단백질 쉐이크를 비교할 때 단백질, 당류, 칼로리, 식이섬유를 어떻게 봐야 하는지 정리한 페이지입니다.",
        searchIntent: "단백질 쉐이크 추천",
        futureFocus: ["쉐이크 비교 기준", "식사대용 쉐이크", "저당 쉐이크"],
        internalLinkTargets: [
          { label: "쉐이크 카테고리", href: "/shake" },
          { label: "쉐이크 추천", href: "/recommend?category=shake" },
        ],
      },
      {
        slug: "meal-replacement-protein-shake-guide",
        title: "식사대용 단백질 쉐이크",
        description: "식사대용 쉐이크를 고를 때 단백질, 칼로리, 식이섬유를 어떤 순서로 봐야 하는지 정리한 페이지입니다.",
        searchIntent: "식사대용 단백질 쉐이크",
        futureFocus: ["한 끼 대체 기준", "포만감 비교", "식이섬유 기준"],
        internalLinkTargets: [
          { label: "쉐이크 카테고리", href: "/shake?curation=shake-meal-replacement" },
          { label: "단백질 쉐이크 추천", href: "/guides/product-selection-comparison/protein-shake-guide" },
        ],
      },
      {
        slug: "protein-drink-vs-protein-shake",
        title: "단백질 음료 vs 단백질 쉐이크",
        description: "RTD 단백질 음료와 파우치형 단백질 쉐이크의 차이를 용도와 성분 기준으로 정리한 비교 가이드입니다.",
        searchIntent: "단백질 음료 vs 단백질 쉐이크",
        futureFocus: ["RTD vs 쉐이크", "운동 후 보충", "식사대용 비교"],
        internalLinkTargets: [
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
          { label: "쉐이크 카테고리", href: "/shake" },
        ],
      },
      {
        slug: "low-sugar-protein-shake-guide",
        title: "저당 단백질 쉐이크",
        description: "당류가 낮은 단백질 쉐이크를 비교할 때 단백질과 칼로리, 식이섬유까지 함께 보는 기준을 정리한 페이지입니다.",
        searchIntent: "저당 단백질 쉐이크",
        futureFocus: ["저당 쉐이크", "당류 기준", "저당 식사대용"],
        internalLinkTargets: [
          { label: "쉐이크 저당 큐레이션", href: "/shake?curation=shake-low-sugar" },
          { label: "단백질 쉐이크 추천", href: "/guides/product-selection-comparison/protein-shake-guide" },
        ],
      },
      {
        slug: "post-workout-protein-shake-guide",
        title: "운동 후 단백질 쉐이크",
        description: "운동 후 단백질 쉐이크를 고를 때 단백질 함량, 당류, 단백질 밀도를 어떻게 봐야 하는지 정리한 페이지입니다.",
        searchIntent: "운동 후 단백질 쉐이크",
        futureFocus: ["운동 후 보충", "고단백 쉐이크", "단백질 밀도"],
        internalLinkTargets: [
          { label: "운동 후 단백질 섭취", href: "/guides/intake-strategy-health/post-workout-protein" },
          { label: "쉐이크 추천", href: "/recommend?category=shake" },
        ],
      },
      {
        slug: "meal-replacement-protein-bar-guide",
        title: "식사대용 단백질 바 기준",
        description: "포만감과 칼로리, 단백질을 같이 보며 식사대용 단백질 바를 고르는 기준을 정리합니다.",
        searchIntent: "식사대용 단백질 바",
        futureFocus: ["식사보완형 바", "포만감 기준", "총열량 비교"],
        internalLinkTargets: [
          { label: "단백질 바 목록", href: "/bars" },
          { label: "단백질바 추천 TOP 10", href: "/guides/product-selection-comparison/protein-bar-top10" },
        ],
      },
      {
        slug: "high-protein-soymilk-guide",
        title: "고단백 두유 고르는 법",
        description: "1팩 단백질 11g 이상 고단백 두유를 포함해 두유를 단백질 구간, 당류, 열량 기준으로 비교하는 방법을 정리합니다.",
        searchIntent: "고단백 두유 추천",
        futureFocus: ["고단백 두유 비교", "저당 두유", "검은콩 두유"],
        internalLinkTargets: [
          { label: "두유 비교", href: "/soymilk" },
          { label: "저당 두유", href: "/curation/soymilk-low-sugar" },
        ],
      },
      {
        slug: "chicken-breast-top10",
        title: "닭가슴살 추천 TOP 10",
        description: "등록 닭가슴살을 100g당 단백질이 높고 단백질 1g당 나트륨이 낮은 순으로 10종 비교합니다.",
        searchIntent: "닭가슴살 추천",
        futureFocus: ["100g당 단백질", "나트륨", "통살·소시지 차이"],
        internalLinkTargets: [
          { label: "닭가슴살 비교", href: "/chicken" },
          { label: "고단백 음식 정리", href: "/guides/basics/high-protein-foods" },
        ],
      },
      {
        slug: "protein-snack-top10",
        title: "단백질 과자 추천 TOP 10",
        description: "단백질 칩·퍼프·쿠키·그래놀라를 100g당 단백질이 높고 당류가 낮은 순으로 10개 제품 비교합니다.",
        searchIntent: "단백질 과자 추천",
        futureFocus: ["100g당 단백질", "당류", "칩·쿠키·그래놀라 차이"],
        internalLinkTargets: [
          { label: "단백질 과자·시리얼 비교", href: "/snack" },
          { label: "다이어트 단백질바 추천", href: "/guides/product-selection-comparison/diet-protein-bar" },
        ],
      },
      {
        slug: "protein-powder-top10",
        title: "단백질 파우더 추천 TOP 10",
        description: "게이너·식사대용을 뺀 파우더를 단백질 함량(%)이 높고 당류가 낮은 순으로 10종 비교합니다.",
        searchIntent: "단백질 파우더 추천",
        futureFocus: ["단백질 함량 %", "당류 0g 보충제", "해외 직구 표시"],
        internalLinkTargets: [
          { label: "단백질 파우더 비교", href: "/powder" },
          { label: "WPI·WPC·분리대두 차이", href: "/guides/product-selection-comparison/wpi-wpc-isp-powder-guide" },
        ],
      },
      {
        slug: "wpi-wpc-isp-powder-guide",
        title: "WPI·WPC·분리대두 파우더 차이",
        description: "아이솔레이트·웨이·식물성·혼합 파우더의 평균 단백질 함량과 당류를 성분표 수치로 비교합니다.",
        searchIntent: "WPI WPC 차이",
        futureFocus: ["원료별 평균 함량", "원료 표기 읽기", "식물성 파우더"],
        internalLinkTargets: [
          { label: "단백질 원료 종류", href: "/guides/basics/protein-source-types" },
          { label: "단백질 파우더 비교", href: "/powder" },
        ],
      },
      {
        slug: "protein-powder-by-purpose",
        title: "목적별 단백질 파우더",
        description: "운동용·시니어·식사대용·게이너 파우더의 1회 제공량·열량·당류 차이를 비교합니다.",
        searchIntent: "목적별 단백질 파우더",
        futureFocus: ["게이너 열량", "시니어 분말 당류 표시", "식사대용 파우더"],
        internalLinkTargets: [
          { label: "단백질 파우더 비교", href: "/powder" },
          { label: "단백질 파우더 추천 TOP 10", href: "/guides/product-selection-comparison/protein-powder-top10" },
        ],
      },
      {
        slug: "protein-powder-scoop-guide",
        title: "단백질 보충제 1스쿱 단백질 비교",
        description: "게이너를 뺀 파우더의 1회 제공량(1스쿱 기준)·1회 단백질·함량·열량·한 통 회분을 한 표로 비교합니다.",
        searchIntent: "단백질 보충제 1스쿱 단백질",
        futureFocus: ["1회 제공량", "1스쿱 칼로리", "한 통 회분"],
        internalLinkTargets: [
          { label: "단백질 파우더 비교", href: "/powder" },
          { label: "하루 단백질 권장량", href: "/guides/basics/daily-requirement" },
        ],
      },
      {
        slug: "greek-yogurt-guide",
        title: "그릭요거트 추천 기준",
        description: "그릭요거트를 고를 때 단백질 밀도와 당류를 어떻게 읽어야 하는지 정리합니다.",
        searchIntent: "그릭요거트 추천 기준",
        futureFocus: ["그릭요거트 추천", "단백질 밀도", "대용량 요거트"],
        internalLinkTargets: [
          { label: "그릭 요거트 큐레이션", href: "/curation/yogurt-greek" },
          { label: "단백질 요거트 비교", href: "/yogurt?curation=yogurt-greek" },
        ],
      },
      {
        slug: "unsweetened-greek-yogurt-guide",
        title: "무가당 그릭요거트 추천 기준",
        description: "무가당 그릭요거트를 고를 때 당류, 단백질 밀도, 용량 기준을 같이 보는 흐름을 정리합니다.",
        searchIntent: "무가당 그릭요거트 추천",
        futureFocus: ["무가당 그릭요거트", "당류 기준", "대용량 그릭요거트"],
        internalLinkTargets: [
          { label: "그릭 요거트 큐레이션", href: "/curation/yogurt-greek" },
          { label: "단백질 요거트 비교", href: "/yogurt?curation=yogurt-greek" },
        ],
      },
      {
        slug: "low-sugar-yogurt-guide",
        title: "저당 단백질 요거트 기준",
        description: "저당 단백질 요거트를 고를 때 당류와 단백질을 함께 보는 기준을 정리합니다.",
        searchIntent: "저당 단백질 요거트 추천",
        futureFocus: ["당류 기준", "저당 요거트 비교", "플레인/맛 제품 구분"],
        internalLinkTargets: [
          { label: "저당 요거트 큐레이션", href: "/curation/yogurt-low-sugar" },
          { label: "단백질 요거트 비교", href: "/yogurt?curation=yogurt-low-sugar" },
        ],
      },
      {
        slug: "drinking-yogurt-guide",
        title: "드링킹 요거트 비교 포인트",
        description: "드링킹 단백질 요거트를 비교할 때 용량, 단백질, 당류를 같이 보는 기준입니다.",
        searchIntent: "드링킹 요거트 추천",
        futureFocus: ["휴대성 비교", "드링킹 타입 구분", "제품 DB 연결"],
        internalLinkTargets: [
          { label: "드링킹 요거트 큐레이션", href: "/curation/yogurt-drinking" },
          { label: "단백질 요거트 비교", href: "/yogurt?curation=yogurt-drinking" },
        ],
      },
      {
        slug: "nutrition-criteria",
        title: "영양 성분 기준",
        description: "좋은 제품을 볼 때 어떤 영양 기준을 우선해야 하는지 다룰 페이지 슬롯입니다.",
        searchIntent: "단백질 제품 영양성분 보는 법",
        futureFocus: ["판단 기준", "숫자 해석", "구매 체크리스트"],
        internalLinkTargets: [
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
          { label: "추천 리스트", href: "/guides/product-selection-comparison/recommendation-lists" },
        ],
      },
      {
        slug: "recommendation-lists",
        title: "제품 추천 리스트",
        description: "상황별 추천 리스트와 큐레이션 페이지로 확장할 슬롯입니다.",
        searchIntent: "단백질 제품 추천 리스트",
        futureFocus: ["목적별 추천", "큐레이션 구조", "제품 허브 연결"],
        internalLinkTargets: [
          { label: "추천", href: "/recommend" },
          { label: "Picks", href: "/curation/zero-sugar" },
        ],
      },
      {
        slug: "ranking-content",
        title: "랭킹 콘텐츠",
        description: "랭킹형 콘텐츠와 데이터 기반 순위 해설을 담을 슬롯입니다.",
        searchIntent: "단백질 음료 랭킹",
        futureFocus: ["랭킹 해설", "순위 기준 공개", "제품 페이지 연결"],
        internalLinkTargets: [
          { label: "랭킹", href: "/ranking" },
          { label: "시장 인사이트", href: "/guides/market-insights" },
        ],
      },
    ],
  },
  {
    slug: "intake-strategy-health",
    label: "TRACK C",
    shortLabel: "섭취 전략 & 건강",
    title: "섭취 전략 & 건강",
    description:
      "운동 전후, 체중 관리, 시니어, 식사대용처럼 상황별 섭취 전략과 건강 관점을 함께 확장하는 허브입니다.",
    hubSummary:
      "기초 정보와 제품 선택 콘텐츠를 실제 섭취 전략으로 연결하는 트랙입니다. 건강 관리형 검색과 실전 질문을 함께 받도록 설계했습니다.",
    seoFocus: "섭취 타이밍, 건강 전략, 실전 활용",
    accentColor: "#7a5230",
    accentBg: "#f5f0ea",
    slots: [
      {
        slug: "protein-timing",
        title: "단백질 섭취 타이밍",
        description: "하루 중 언제 먹는 것이 좋은지 정리한 실전 섭취 전략 페이지입니다.",
        searchIntent: "단백질 언제 먹어야 하나",
        futureFocus: ["시간대별 전략", "생활 루틴별 적용", "제품 연결"],
        internalLinkTargets: [
          { label: "운동 전 섭취", href: "/guides/intake-strategy-health/pre-workout-protein" },
          { label: "운동 후 섭취", href: "/guides/intake-strategy-health/post-workout-protein" },
        ],
      },
      {
        slug: "pre-workout-protein",
        title: "운동 전 섭취",
        description: "운동 전에 단백질을 활용하는 방법과 주의점을 다루는 페이지입니다.",
        searchIntent: "운동 전 단백질 섭취",
        futureFocus: ["운동 전 전략", "부담 적은 제품", "운동 유형별 연결"],
        internalLinkTargets: [
          { label: "운동 영양", href: "/guides/fitness-lifestyle/sports-nutrition-guide" },
          { label: "운동 후 섭취", href: "/guides/intake-strategy-health/post-workout-protein" },
        ],
      },
      {
        slug: "post-workout-protein",
        title: "운동 후 섭취",
        description: "운동 후 회복과 단백질 섭취 전략을 다루는 페이지입니다.",
        searchIntent: "운동 후 단백질 섭취",
        futureFocus: ["회복 전략", "제품 선택", "타이밍 연결"],
        internalLinkTargets: [
          { label: "단백질 흡수", href: "/guides/protein-basics/protein-absorption" },
          { label: "근력 운동", href: "/guides/fitness-lifestyle/strength-training-protein" },
        ],
      },
      {
        slug: "weight-management-protein",
        title: "체중 관리와 단백질",
        description: "감량과 유지 상황에서 단백질을 활용하는 전략을 정리한 페이지입니다.",
        searchIntent: "다이어트 단백질 전략",
        futureFocus: ["포만감 활용", "열량 조절", "식사 구조"],
        internalLinkTargets: [
          { label: "식사대용 전략", href: "/guides/intake-strategy-health/meal-replacement-strategy" },
          { label: "추천 리스트", href: "/guides/product-selection-comparison/recommendation-lists" },
        ],
      },
      {
        slug: "muscle-maintenance-protein",
        title: "근육 유지",
        description: "근육 유지 관점에서 섭취량과 제품 활용법을 정리한 페이지입니다.",
        searchIntent: "근육 유지 단백질",
        futureFocus: ["유지 전략", "운동과 연결", "식사 보완"],
        internalLinkTargets: [
          { label: "단백질 섭취량", href: "/guides/protein-basics/protein-intake-amount" },
          { label: "운동 후 섭취", href: "/guides/intake-strategy-health/post-workout-protein" },
        ],
      },
      {
        slug: "senior-protein-strategy",
        title: "노인 단백질 섭취량",
        description: "시니어 단백질 섭취 전략과 제품 선택 기준을 다루는 페이지입니다.",
        searchIntent: "시니어 단백질 전략",
        futureFocus: ["고령층 전략", "부담 적은 선택", "건강 관리 연결"],
        internalLinkTargets: [
          { label: "단백질 건강 영향", href: "/guides/protein-basics/protein-health-impact" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "meal-replacement-strategy",
        title: "식사대용 전략",
        description: "식사대용과 보충용의 차이를 정리하고 활용법을 다루는 페이지입니다.",
        searchIntent: "단백질 음료 식사대용 가능할까",
        futureFocus: ["식사대용 판단", "보충용과 구분", "제품 연결"],
        internalLinkTargets: [
          { label: "체중 관리", href: "/guides/intake-strategy-health/weight-management-protein" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "morning-protein-drink",
        title: "아침 대용 단백질 음료",
        description: "공복, 출근길, 점심 전 허기 기준으로 아침 대용 단백질 음료를 고르는 법을 정리합니다.",
        searchIntent: "아침 대용 단백질 음료 추천",
        futureFocus: ["공복 부담", "출근길 루틴", "식사대용 연결"],
        internalLinkTargets: [
          { label: "식사대용 전략", href: "/guides/intake-strategy-health/meal-replacement-strategy" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "protein-drink-empty-stomach",
        title: "단백질 음료 공복에 마셔도 되나요",
        description: "아침 공복, 운동 전 공복, 다이어트 중 공복감 기준으로 단백질 음료 섭취 부담을 줄이는 방법을 정리합니다.",
        searchIntent: "단백질 음료 공복",
        futureFocus: ["아침 공복", "운동 전 부담", "소화감"],
        internalLinkTargets: [
          { label: "아침 대용 단백질 음료", href: "/guides/intake-strategy-health/morning-protein-drink" },
          { label: "단백질 음료 설사", href: "/guides/intake-strategy-health/protein-drink-diarrhea" },
        ],
      },
      {
        slug: "protein-50g-at-once",
        title: "단백질 50g 한 번에 먹어도 될까",
        description: "50g 이상 초고함량 단백질 음료를 한 번에 마셔도 되는지 체중별·타이밍별 기준으로 정리합니다.",
        searchIntent: "단백질 50g 한번에 먹어도 될까",
        futureFocus: ["체중별 기준", "타이밍별 판단", "제품 연결"],
        internalLinkTargets: [
          { label: "고단백 음료 부담·부작용", href: "/guides/intake-strategy-health/high-protein-side-effects" },
          { label: "50g 이상 음료 비교", href: "/guides/product-selection-comparison/high-protein-50g-comparison" },
        ],
      },
      {
        slug: "high-protein-side-effects",
        title: "고단백 음료 부담·부작용",
        description: "60g대 초고단백 제품까지 나온 지금, 소화 부담·과다 섭취 우려를 정면으로 다루는 가이드입니다.",
        searchIntent: "프로틴 많이 먹으면 부작용",
        futureFocus: ["부작용 정리", "적정 대상 구분", "중단백 대안 연결"],
        internalLinkTargets: [
          { label: "단백질 50g 한 번에", href: "/guides/intake-strategy-health/protein-50g-at-once" },
          { label: "중단백 대안 추천", href: "/topics/mid-protein-alternatives" },
        ],
      },
      {
        slug: "protein-drink-diarrhea",
        title: "단백질 음료 설사",
        description: "단백질 음료를 마신 뒤 설사·가스·복부 팽만이 생길 때 유당, 감미료, 섭취량 기준으로 원인을 나눠봅니다.",
        searchIntent: "단백질 음료 설사",
        futureFocus: ["유당 민감도", "락토프리 대안", "소화 부담"],
        internalLinkTargets: [
          { label: "락토프리 단백질 음료", href: "/guides/product-selection-comparison/lactose-free-protein-drink" },
          { label: "뉴케어 올프로틴", href: "/guides/product-selection-comparison/newcare-allprotein" },
        ],
      },
      {
        slug: "protein-drink-weight-gain",
        title: "단백질 쉐이크·음료 살찌나요",
        description: "단백질 쉐이크·음료 1개 열량을 하루·한 달 기준으로 계산하고 과식 연구로 살찌는 조건을 정리합니다.",
        searchIntent: "단백질 음료 살찌나요",
        futureFocus: ["칼로리 판단", "당류 확인", "간식 대체"],
        internalLinkTargets: [
          { label: "다이어트 단백질 음료", href: "/topics/diet-protein-drink" },
          { label: "저당 단백질 음료", href: "/guides/product-selection-comparison/low-sugar-protein-drink-guide" },
        ],
      },
      {
        slug: "glp1-protein",
        title: "마운자로·위고비 단백질",
        description: "GLP-1 비만 치료 중 근육 손실을 줄이기 위한 단백질 양(2025 학회 공동 권고)과 적게 마셔도 단백질이 많은 음료를 정리합니다.",
        searchIntent: "마운자로 단백질",
        futureFocus: ["빠진 체중 중 제지방 비율", "하루 80~120g·1.2~1.6g/kg", "250mL 이하 고단백 음료"],
        internalLinkTargets: [
          { label: "근육 합성과 단백질", href: "/guides/basics/muscle" },
          { label: "단백질 하루 섭취량", href: "/guides/basics/daily-requirement" },
        ],
      },
      {
        slug: "pregnancy-protein",
        title: "임산부 단백질",
        description: "임신 시기·나이별 단백질 권장량(2020 섭취기준 2분기 +15g·3분기 +30g·수유 +25g)과 보충 시 확인할 점을 정리합니다.",
        searchIntent: "임산부 단백질",
        futureFocus: ["임신 시기별 추가량", "고단백 보충 비권고", "카페인·당류 확인"],
        internalLinkTargets: [
          { label: "임산부 두유 성분 비교", href: "/guides/product-selection-comparison/pregnancy-soymilk-guide" },
          { label: "단백질 하루 섭취량", href: "/guides/basics/daily-requirement" },
        ],
      },
      {
        slug: "teen-protein",
        title: "청소년 단백질 섭취량",
        description: "중학생·고등학생 단백질 권장량과 실제 섭취량, 다이어트·운동할 때 볼 점을 정리합니다.",
        searchIntent: "청소년 단백질 섭취량",
        futureFocus: ["12~18세 권장량", "실제 섭취량 분포", "카페인·당류 확인"],
        internalLinkTargets: [
          { label: "단백질 하루 섭취량", href: "/guides/basics/daily-requirement" },
          { label: "단백질 부족 증상", href: "/guides/basics/deficiency-symptoms" },
        ],
      },
      {
        slug: "kidney-disease-protein",
        title: "신장 질환 단백질",
        description: "만성콩팥병 단계별·투석 중 단백질 섭취량(투석 전 0.55~0.6g/kg, KDIGO 0.8g/kg, 투석 중 1.0~1.2g/kg)과 나트륨·칼륨·인 확인할 점을 정리합니다.",
        searchIntent: "신장 질환 단백질 섭취량",
        futureFocus: ["콩팥병 단계별 기준", "투석 중 단백질", "나트륨·칼륨·인 확인"],
        internalLinkTargets: [
          { label: "단백질 과다섭취 부작용", href: "/guides/intake-strategy-health/high-protein-side-effects" },
          { label: "노인 단백질 섭취량", href: "/guides/intake-strategy-health/senior-protein-strategy" },
        ],
      },
      {
        slug: "high-protein-foods",
        title: "단백질 많은 음식",
        description: "식약처 식품영양성분 DB 100g당 값으로 단백질 많은 음식 65가지의 생선·고기·콩 종류별 순위와 한 번 먹는 양·열량 대비 순위, 편의점 음식을 정리합니다.",
        searchIntent: "단백질 많은 음식",
        futureFocus: ["100g당 단백질 순위", "열량 대비 단백질", "편의점 단백질 음식"],
        internalLinkTargets: [
          { label: "단백질 하루 섭취량", href: "/guides/basics/daily-requirement" },
          { label: "편의점 단백질 음료·바", href: "/guides/product-selection-comparison/convenience-store-protein-guide" },
        ],
      },
      {
        slug: "protein-shake-effects",
        title: "단백질 쉐이크 효과",
        description: "단백질 쉐이크·음료의 근육·근력·포만감·식사대용 효과를 연구 근거 수준별로 정리합니다.",
        searchIntent: "단백질 쉐이크 효과",
        futureFocus: ["근육·근력 효과", "운동 없이 마실 때", "쉐이크 vs 음료"],
        internalLinkTargets: [
          { label: "단백질 쉐이크 다이어트", href: "/guides/intake-strategy-health/protein-shake-diet" },
          { label: "단백질 하루 섭취량", href: "/guides/basics/daily-requirement" },
        ],
      },
      {
        slug: "protein-shake-diet",
        title: "단백질 쉐이크 다이어트",
        description: "단백질 쉐이크로 한 끼나 간식을 바꿀 때의 열량·단백질 기준과 식사대용 연구, 식약처 기준을 정리합니다.",
        searchIntent: "단백질 쉐이크 다이어트",
        futureFocus: ["한 끼 대용", "간식 대체", "감량 중 단백질 목표"],
        internalLinkTargets: [
          { label: "단백질 쉐이크·음료 살찌나요", href: "/guides/intake-strategy-health/protein-drink-weight-gain" },
          { label: "다이어트 단백질 쉐이크 비교", href: "/guides/product-selection-comparison/diet-protein-shake" },
        ],
      },
      {
        slug: "protein-drink-sugar",
        title: "단백질 음료 당류 얼마나 봐야 하나요",
        description: "단백질 음료 당류를 몇 g까지 봐야 하는지, 저당 기준과 칼로리·감미료를 함께 읽는 방법을 정리합니다.",
        searchIntent: "단백질 음료 당류",
        futureFocus: ["저당 기준", "라벨 읽기", "맛별 차이"],
        internalLinkTargets: [
          { label: "저당 단백질 음료", href: "/guides/product-selection-comparison/low-sugar-protein-drink-guide" },
          { label: "단백질 음료 살찌나요", href: "/guides/intake-strategy-health/protein-drink-weight-gain" },
        ],
      },
      {
        slug: "protein-drink-daily",
        title: "단백질 음료 매일 마셔도 되나요",
        description: "단백질 음료를 매일 마셔도 되는지 식사 보완, 운동 보충, 추가 칼로리 기준으로 정리합니다.",
        searchIntent: "단백질 음료 매일 마셔도 되나요",
        futureFocus: ["매일 섭취", "식사 보완", "제품 선택 기준"],
        internalLinkTargets: [
          { label: "입문용 단백질 음료", href: "/guides/product-selection-comparison/protein-drink-beginners-guide" },
          { label: "단백질 음료 살찌나요", href: "/guides/intake-strategy-health/protein-drink-weight-gain" },
        ],
      },
      {
        slug: "protein-drink-with-meals",
        title: "단백질 음료와 식사 같이 먹어도 될까",
        description: "단백질 음료를 식사와 함께 먹을 때 채소·탄수화물·지방·식이섬유를 어떻게 조합할지 정리합니다.",
        searchIntent: "단백질 음료 식사 같이",
        futureFocus: ["식사 조합", "간식 대체", "채소·탄수화물"],
        internalLinkTargets: [
          { label: "단백질 음료 식사대용", href: "/guides/intake-strategy-health/meal-replacement-strategy" },
          { label: "단백질 음료 매일 마셔도 될까", href: "/guides/intake-strategy-health/protein-drink-daily" },
        ],
      },
      {
        slug: "protein-drink-without-exercise",
        title: "운동 안 하고 단백질 음료 마시면",
        description: "운동을 하지 않는 경우에도 단백질 음료가 필요한지, 어떤 경우에 도움이 되는지 정리합니다.",
        searchIntent: "운동 안 해도 단백질 음료",
        futureFocus: ["비운동자 기준", "영양 보충 목적", "과다 섭취 주의"],
        internalLinkTargets: [
          { label: "고단백 음료 부담·부작용", href: "/guides/intake-strategy-health/high-protein-side-effects" },
          { label: "단백질 음료 추천", href: "/topics/protein-drink-recommend" },
        ],
      },
      {
        slug: "night-protein-drink",
        title: "자기 전 단백질",
        description: "야식·저녁 시간대 단백질 음료 섭취가 괜찮은지 소화 부담과 수면 영향 기준으로 정리합니다.",
        searchIntent: "밤에 단백질 음료 마셔도 될까",
        futureFocus: ["야식 기준", "소화 부담", "수면 영향"],
        internalLinkTargets: [
          { label: "단백질 섭취 타이밍", href: "/guides/intake-strategy-health/protein-timing" },
          { label: "체중 관리와 단백질", href: "/guides/intake-strategy-health/weight-management-protein" },
        ],
      },
      {
        slug: "lean-massup-protein-intake",
        title: "린매스업 탄수화물·단백질 섭취량",
        description: "린매스업 때 하루 탄수화물·단백질·지방을 몇 g 먹는지 체중별 표로 정리합니다.",
        searchIntent: "린매스업 단백질 섭취량",
        futureFocus: ["체중별 계산", "벌크업 연결", "제품 추천"],
        internalLinkTargets: [
          { label: "근육 유지", href: "/guides/intake-strategy-health/muscle-maintenance-protein" },
          { label: "단백질 50g 한 번에", href: "/guides/intake-strategy-health/protein-50g-at-once" },
        ],
      },
    ],
  },
  {
    slug: "fitness-lifestyle",
    label: "TRACK D",
    shortLabel: "운동 & 라이프스타일",
    title: "운동 & 라이프스타일",
    description:
      "러닝, 마라톤, 근력 운동, 운동 초보, 시즌 스포츠 등 활동 맥락에 맞는 단백질 콘텐츠를 확장하는 허브입니다.",
    hubSummary:
      "운동 종목과 라이프스타일별 니즈를 단백질 전략과 연결하는 트랙입니다. 시즌 이벤트와 스포츠 일정형 콘텐츠 확장도 염두에 둔 구조입니다.",
    seoFocus: "운동 맥락, 라이프스타일별 영양 전략",
    accentColor: "#8a4b2f",
    accentBg: "#f8ede7",
    slots: [
      {
        slug: "strength-training-protein",
        title: "근력 운동",
        description: "근력 운동 맥락에서 단백질 전략을 풀어낼 페이지 슬롯입니다.",
        searchIntent: "근력운동 단백질",
        futureFocus: ["근성장 맥락", "운동 전후 전략", "제품 선택"],
        internalLinkTargets: [
          { label: "운동 후 섭취", href: "/guides/intake-strategy-health/post-workout-protein" },
          { label: "근육 유지", href: "/guides/intake-strategy-health/muscle-maintenance-protein" },
        ],
      },
      {
        slug: "beginner-workout-guide",
        title: "운동 초보 가이드",
        description: "운동을 막 시작한 사용자를 위한 입문형 페이지 슬롯입니다.",
        searchIntent: "운동 초보 단백질",
        futureFocus: ["입문자 질문", "가장 쉬운 기준", "기초 콘텐츠 연결"],
        internalLinkTargets: [
          { label: "단백질 기본 개념", href: "/guides/protein-basics/protein-basics-overview" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "sports-nutrition-guide",
        title: "운동 영양",
        description: "운동 상황 전반의 영양 전략과 단백질 위치를 설명할 페이지 슬롯입니다.",
        searchIntent: "운동 영양 단백질",
        futureFocus: ["운동 영양 프레임", "보충 전략", "카테고리 확장"],
        internalLinkTargets: [
          { label: "운동 전 섭취", href: "/guides/intake-strategy-health/pre-workout-protein" },
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
        ],
      },
      {
        slug: "seasonal-sports-events",
        title: "시즌 스포츠 이벤트",
        description: "마라톤 시즌, 여름 운동, 대회 시즌 등 이벤트형 콘텐츠 슬롯입니다.",
        searchIntent: "시즌 스포츠 단백질 가이드",
        futureFocus: ["시즌성 허브", "이벤트 확장", "운동 트렌드 연결"],
        internalLinkTargets: [
          { label: "골드박스 특가", href: "/goldbox" },
          { label: "마라톤", href: "/guides/running/race-week" },
        ],
      },
      {
        slug: "spring-outdoor-protein-snack-guide",
        title: "봄 야외활동 단백질 간식 가이드",
        description: "피크닉, 가벼운 등산, 야외활동용 단백질 간식 기준을 정리합니다.",
        searchIntent: "봄 단백질 간식",
        futureFocus: ["야외활동 간식", "피크닉 단백질", "휴대성"],
        internalLinkTargets: [
          { label: "단백질바 추천 TOP 10", href: "/guides/product-selection-comparison/protein-bar-top10" },
          { label: "드링킹 요거트 비교 가이드", href: "/guides/product-selection-comparison/drinking-yogurt-guide" },
        ],
      },
    ],
  },
  {
    slug: "market-insights",
    label: "TRACK E",
    shortLabel: "시장 인사이트",
    title: "시장 인사이트",
    description:
      "단백질 시장의 흐름, RTD 카테고리, 브랜드 전략, 성분 트렌드, 신제품과 글로벌 흐름을 확장하는 분석 허브입니다.",
    hubSummary:
      "브랜드 관심도와 시장 트렌드형 콘텐츠를 담는 트랙입니다. SEO뿐 아니라 브랜드·시장 관점의 전문 콘텐츠 기반으로 확장할 수 있습니다.",
    seoFocus: "시장 분석, 브랜드 분석, 트렌드 콘텐츠",
    accentColor: "#6b4d7c",
    accentBg: "#f1ebf7",
    slots: [
      {
        slug: "protein-market-history",
        title: "단백질 시장 히스토리",
        description: "국내 단백질 시장 변화 흐름을 시간축으로 정리할 페이지 슬롯입니다.",
        searchIntent: "국내 단백질 시장 역사",
        futureFocus: ["시장 흐름", "카테고리 변화", "시대별 정리"],
        internalLinkTargets: [
          { label: "단백질 RTD 시장", href: "/guides/market-insights/protein-rtd-market" },
          { label: "글로벌 단백질 시장", href: "/guides/market-insights/global-protein-market" },
        ],
      },
      {
        slug: "protein-rtd-market",
        title: "단백질 RTD 시장",
        description: "RTD 단백질 음료 시장 구조와 변화 포인트를 담을 페이지 슬롯입니다.",
        searchIntent: "단백질 RTD 시장",
        futureFocus: ["카테고리 구조", "브랜드 경쟁", "제품 데이터 연결"],
        internalLinkTargets: [
          { label: "브랜드 분석", href: "/guides/market-insights/brand-analysis" },
          { label: "랭킹 콘텐츠", href: "/guides/product-selection-comparison/ranking-content" },
        ],
      },
      {
        slug: "brand-analysis",
        title: "브랜드 분석",
        description: "브랜드 포지셔닝과 제품 구성을 해설할 페이지 슬롯입니다.",
        searchIntent: "단백질 브랜드 분석",
        futureFocus: ["브랜드 포트폴리오", "가격대", "포지셔닝"],
        internalLinkTargets: [
          { label: "신제품 분석", href: "/guides/market-insights/new-product-analysis" },
          { label: "골드박스 특가", href: "/goldbox" },
        ],
      },
      {
        slug: "ingredient-trends",
        title: "성분 트렌드",
        description: "고단백, 저당, 식물성 등 성분 흐름을 정리할 페이지 슬롯입니다.",
        searchIntent: "단백질 제품 성분 트렌드",
        futureFocus: ["성분 흐름", "소비자 선호", "제품 DB 연결"],
        internalLinkTargets: [
          { label: "성분 비교", href: "/guides/product-selection-comparison/nutrition-criteria" },
          { label: "단백질 종류", href: "/guides/protein-basics/protein-types" },
        ],
      },
      {
        slug: "new-product-analysis",
        title: "신제품 분석",
        description: "신제품 출시와 포지셔닝을 빠르게 해설하는 슬롯입니다.",
        searchIntent: "단백질 신제품 분석",
        futureFocus: ["신제품 리뷰 구조", "시장 반응", "브랜드 연결"],
        internalLinkTargets: [
          { label: "브랜드 분석", href: "/guides/market-insights/brand-analysis" },
          { label: "추천 리스트", href: "/guides/product-selection-comparison/recommendation-lists" },
        ],
      },
      {
        slug: "seoulmilk-protein-energy",
        title: "서울우유 프로틴 에너지",
        description: "광고로 접한 서울우유 프로틴 음료를 성분과 용도 기준으로 읽는 가이드입니다.",
        searchIntent: "서울우유 프로틴 에너지",
        futureFocus: ["신제품 검색", "광고 유입", "일상형 단백질 음료"],
        internalLinkTargets: [
          { label: "단백질 음료 입문", href: "/guides/product-selection-comparison/protein-drink-beginners-guide" },
          { label: "저당 단백질 음료", href: "/guides/product-selection-comparison/low-sugar-protein-drink-guide" },
        ],
      },
      {
        slug: "protein-drink-ad-checklist",
        title: "단백질 음료 광고 체크리스트",
        description: "광고를 보고 단백질 음료를 고르기 전 확인할 성분·가격·목적 기준을 정리합니다.",
        searchIntent: "단백질 음료 광고 구매 기준",
        futureFocus: ["광고 유입", "구매 전 체크", "성분표 해석"],
        internalLinkTargets: [
          { label: "서울우유 프로틴 에너지", href: "/guides/market-insights/seoulmilk-protein-energy" },
          { label: "단백질 함량별 음료", href: "/guides/product-selection-comparison/protein-drink-by-content" },
        ],
      },
      {
        slug: "global-protein-market",
        title: "글로벌 단백질 시장",
        description: "해외 시장 트렌드와 국내 시장 비교로 확장할 페이지 슬롯입니다.",
        searchIntent: "글로벌 단백질 시장 트렌드",
        futureFocus: ["글로벌 비교", "국내 적용", "브랜드 흐름"],
        internalLinkTargets: [
          { label: "단백질 시장 히스토리", href: "/guides/market-insights/protein-market-history" },
          { label: "성분 트렌드", href: "/guides/market-insights/ingredient-trends" },
        ],
      },
    ],
  },
  {
    slug: "tools",
    label: "TRACK F",
    shortLabel: "계산 & 도구",
    title: "단백질 계산 & 도구",
    description:
      "체중과 활동량을 기반으로 하루 단백질 섭취량을 계산하고 목표에 맞는 단백질 전략을 확인할 수 있는 도구 트랙입니다.",
    cardDescription:
      "체중과 활동량을 기반으로 개인에게 필요한 단백질 섭취량을 계산하고 제품 선택과 실사용에 연결할 수 있는 단백질 계산 도구를 제공합니다.",
    cardNote: "하루 단백질 섭취량 계산기 등",
    ctaLabel: "도구 사용하기",
    hubSummary:
      "계산기와 실전 활용 도구를 모아두는 확장형 트랙입니다. 현재는 하루 단백질 섭취량 계산기를 우선 제공하고, 이후 제품 개수 계산기와 단백질 밀도 계산기 등으로 넓혀갈 수 있습니다.",
    seoFocus: "단백질 섭취량 계산기, 체중별 단백질 계산, 도구형 SEO 콘텐츠",
    accentColor: "#5d4b8a",
    accentBg: "#efe9fb",
    slots: [
      {
        slug: "daily-protein-calculator",
        title: "하루 단백질 섭취량 계산기",
        description:
          "체중과 활동량을 입력하면 하루 단백질 권장량을 바로 계산할 수 있습니다.",
        searchIntent: "하루 단백질 섭취량 계산기",
        futureFocus: ["체중 기준 계산", "활동량 계수", "제품 연결"],
        internalLinkTargets: [
          { label: "단백질 섭취량", href: "/guides/protein-basics/protein-intake-amount" },
          { label: "단백질 음료 비교", href: "/products" },
        ],
      },
      {
        slug: "protein-drink-count-calculator",
        title: "단백질 음료 개수 계산기",
        description:
          "목표 섭취량을 기준으로 단백질 음료가 하루 몇 개 필요한지 계산합니다.",
        searchIntent: "단백질 음료 몇 개 먹어야",
        futureFocus: ["제품별 단백질 함량 반영", "총량 역산", "비교 페이지 연결"],
        internalLinkTargets: [
          { label: "단백질 음료 선택 가이드", href: "/guides/product-selection-comparison/protein-drink-guide" },
          { label: "랭킹", href: "/ranking" },
        ],
      },
      {
        slug: "protein-density-calculator",
        title: "단백질 밀도 계산기",
        description:
          "칼로리 대비 단백질 효율을 계산해 더 효율적인 제품을 고를 수 있게 돕습니다.",
        searchIntent: "단백질 밀도 계산기",
        futureFocus: ["밀도 계산", "제품 비교", "선택 기준 연결"],
        internalLinkTargets: [
          { label: "영양 성분 기준", href: "/guides/product-selection-comparison/nutrition-criteria" },
          { label: "제품 비교", href: "/compare" },
        ],
      },
    ],
  },
];

export function getGuideTracks() {
  return guideTracks;
}

export function getGuideTrack(trackSlug: string) {
  return guideTracks.find((track) => track.slug === trackSlug);
}

export function getGuideSlot(trackSlug: string, slotSlug: string) {
  return getGuideTrack(trackSlug)?.slots.find((slot) => slot.slug === slotSlug);
}
