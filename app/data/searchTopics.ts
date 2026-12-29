import type { TrafficLinkItem } from "../lib/trafficLinks";

export interface SearchTopic {
  slug: string;
  title: string;
  description: string;
  intro: string;
  bullets: string[];
  primaryCta: TrafficLinkItem;
  relatedLinks: TrafficLinkItem[];
}

const searchTopics: SearchTopic[] = [
  {
    slug: "newcare-all-protein",
    title: "뉴케어 올프로틴 추천 및 비교",
    description: "뉴케어 올프로틴 41g와 245mL 라인을 단백질 함량, 당류, 칼로리 기준으로 비교합니다.",
    intro: "뉴케어 올프로틴은 41g의 고단백 함량과 0.8g의 낮은 당류로 운동 후 보충부터 일상 단백질 섭취까지 폭넓게 활용되는 RTD 음료입니다.",
    bullets: ["41g 제품은 350mL에 당류 0.8g", "25g 제품은 245mL에 당류 0g", "워터형은 80kcal로 가장 가벼움"],
    primaryCta: { href: "/product/newcare-all-protein-41g", title: "뉴케어 올프로틴 41g 상세 보기", description: "성분, 단백질 밀도, 구매 링크를 한 페이지에서 확인합니다." },
    relatedLinks: [
      { href: "/compare/newcare-41g-vs-labnosh-max-drink", title: "뉴케어 vs 랩노쉬 맥스 비교", description: "41g vs 52g 고단백 RTD를 성분 기준으로 직접 비교합니다." },
      { href: "/topics/high-protein-drink-20g", title: "고단백 20g 이상 음료", description: "단백질 20g 이상 RTD 전체 후보군을 함께 봅니다." },
      { href: "/ranking", title: "단백질 음료 순위", description: "뉴케어 올프로틴이 전체 순위에서 어느 위치인지 확인합니다." },
    ],
  },
  {
    slug: "protein-drink-recommend",
    title: "단백질 음료 추천",
    description: "단백질 g, 당류, 칼로리, 단백질 밀도를 기준으로 단백질 음료를 비교합니다.",
    intro: "단백질 음료 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/", title: "단백질 음료 전체 보기", description: "홈 제품 리스트에서 필터와 정렬을 바로 적용합니다." },
    relatedLinks: [
      { href: "/guides/product-selection-comparison/protein-drink-guide", title: "단백질 음료 선택 가이드", description: "비교 기준과 읽는 순서를 먼저 확인합니다." },
      { href: "/ranking", title: "단백질 제품 순위", description: "점수 기준으로 상위 제품을 바로 봅니다." },
      { href: "/recommend", title: "맞춤 추천 받기", description: "운동 목적에 맞는 제품군만 다시 추립니다." },
    ],
  },
  {
    slug: "low-sugar-protein-drink",
    title: "저당 단백질 음료 추천",
    description: "당류 부담을 줄이고 싶은 사람을 위한 저당 단백질 음료 비교 페이지입니다.",
    intro: "저당 단백질 음료 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/low-sugar-protein-drink-guide", title: "저당 음료 가이드 보기", description: "당류 기준과 함께 실제 후보군을 확인합니다." },
    relatedLinks: [
      { href: "/topics/diet-protein-drink", title: "다이어트용 단백질 음료", description: "칼로리까지 함께 봅니다." },
      { href: "/ranking", title: "점수 기준 순위", description: "상위권 제품의 점수도 함께 비교합니다." },
      { href: "/?curation=popular", title: "인기 음료 비교", description: "검색이 많은 제품군부터 빠르게 봅니다." },
    ],
  },
  {
    slug: "diet-protein-drink",
    title: "다이어트 단백질 음료 추천",
    description: "저칼로리, 저당, 단백질 밀도를 함께 보며 다이어트용 단백질 음료를 비교합니다.",
    intro: "다이어트 단백질 음료 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/diet-protein-drink-guide", title: "다이어트 음료 가이드 보기", description: "칼로리와 당류 기준을 먼저 확인합니다." },
    relatedLinks: [
      { href: "/topics/low-sugar-protein-drink", title: "저당 단백질 음료", description: "당류 중심으로 다시 좁혀 봅니다." },
      { href: "/recommend", title: "맞춤 추천 받기", description: "빈도와 운동 강도를 반영한 추천으로 이어집니다." },
      { href: "/ranking", title: "순위 페이지", description: "다른 제품과 위치를 빠르게 확인합니다." },
    ],
  },
  {
    slug: "high-protein-drink-20g",
    title: "고단백 20g 이상 단백질 음료",
    description: "한 병 기준 단백질 20g 이상 제품을 중심으로 고단백 음료를 모았습니다.",
    intro: "고단백 20g 이상 단백질 음료에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/high-protein-20", title: "20g 이상 음료 보기", description: "실제 제품 카드 중심으로 바로 이동합니다." },
    relatedLinks: [
      { href: "/topics/post-workout-protein-shake", title: "운동 후 단백질 쉐이크", description: "운동 직후 보충 목적이면 쉐이크도 함께 비교합니다." },
      { href: "/ranking", title: "퍼포먼스 순위", description: "고단백 제품의 상대 위치를 확인합니다." },
      { href: "/guides/intake-strategy-health/post-workout-protein", title: "운동 후 섭취 가이드", description: "언제, 얼마나 보충할지 기준을 봅니다." },
    ],
  },
  {
    slug: "protein-water",
    title: "프로틴 워터 추천",
    description: "가볍게 마실 수 있는 워터형 단백질 음료를 비교합니다.",
    intro: "프로틴 워터 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/protein-water", title: "워터형 음료 보기", description: "워터형 제품만 모아서 비교합니다." },
    relatedLinks: [
      { href: "/topics/low-sugar-protein-drink", title: "저당 음료", description: "당류 기준으로도 함께 비교합니다." },
      { href: "/guides/product-selection-comparison/protein-drink-guide", title: "단백질 음료 가이드", description: "워터형이 어떤 목적에 맞는지 봅니다." },
      { href: "/recommend", title: "맞춤 추천", description: "운동 강도와 빈도로 후보를 좁힙니다." },
    ],
  },
  {
    slug: "lactose-free-protein-drink",
    title: "락토프리 단백질 음료 추천",
    description: "우유 기반 제품이 부담스러운 사람을 위한 락토프리 단백질 음료 비교 페이지입니다.",
    intro: "유당에 민감하면 제품명보다 성분표를 먼저 봅니다. 포장에 락토프리나 유당 제거 표시가 있는지, 원재료가 유청·우유 단백인지 식물성인지에 따라 부담이 달라집니다.",
    bullets: ["포장의 락토프리·유당 0g 표시 확인", "우유 단백이 부담스러우면 식물성 음료나 두유와 비교", "처음에는 한 병으로 먼저 확인하고 묶음을 고르기"],
    primaryCta: { href: "/curation/lactose-free", title: "락토프리 음료 보기", description: "락토프리 제품만 빠르게 확인합니다." },
    relatedLinks: [
      { href: "/topics/protein-drink-recommend", title: "단백질 음료 전체 허브", description: "전체 제품군도 함께 살펴볼 수 있습니다." },
      { href: "/recommend", title: "맞춤 추천", description: "조건을 선택해 더 좁은 후보를 받습니다." },
      { href: "/guides/product-selection-comparison/protein-drink-guide", title: "비교 기준 가이드", description: "락토프리 외에 함께 볼 기준을 정리했습니다." },
    ],
  },
  {
    slug: "vegan-protein-drink",
    title: "비건 단백질 음료 추천",
    description: "식물성 단백질 원료 기반의 비건 단백질 음료를 비교합니다.",
    intro: "비건 단백질 음료 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/vegan", title: "비건 음료 보기", description: "식물성 원료 기반 제품을 모아 봅니다." },
    relatedLinks: [
      { href: "/topics/protein-drink-recommend", title: "음료 전체 허브", description: "비건 외 제품과 차이도 같이 볼 수 있습니다." },
      { href: "/guides/product-selection-comparison/protein-drink-guide", title: "음료 선택 가이드", description: "원료 외에도 함께 볼 수치를 정리했습니다." },
      { href: "/ranking", title: "순위 페이지", description: "전체 제품 속 상대 위치를 확인합니다." },
    ],
  },
  {
    slug: "meal-replacement-protein-shake",
    title: "식사대용 단백질 쉐이크 추천",
    description: "식이섬유와 칼로리까지 고려해 식사대용으로 보기 좋은 단백질 쉐이크를 비교합니다.",
    intro: "식사대용 단백질 쉐이크 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/meal-replacement-protein-shake-guide", title: "식사대용 쉐이크 가이드", description: "선택 기준과 함께 추천 흐름을 확인합니다." },
    relatedLinks: [
      { href: "/shake?curation=shake-meal-replacement", title: "식사대용 쉐이크 목록", description: "카테고리 필터 결과를 바로 봅니다." },
      { href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide", title: "저당 단백질 쉐이크", description: "당류 기준으로 다시 좁혀 볼 수 있습니다." },
      { href: "/recommend", title: "맞춤 추천", description: "실사용 조건에 맞춰 다시 후보를 추립니다." },
    ],
  },
  {
    slug: "low-sugar-protein-shake",
    title: "저당 단백질 쉐이크 추천",
    description: "당류 부담이 낮은 단백질 쉐이크를 비교합니다.",
    intro: "저당 단백질 쉐이크 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide", title: "저당 쉐이크 가이드", description: "당류와 단백질 밀도를 함께 확인합니다." },
    relatedLinks: [
      { href: "/shake?curation=shake-low-sugar", title: "저당 쉐이크 목록", description: "필터링된 제품 목록으로 바로 이동합니다." },
      { href: "/topics/meal-replacement-protein-shake", title: "식사대용 쉐이크", description: "포만감이 중요할 때 함께 봅니다." },
      { href: "/ranking", title: "순위 페이지", description: "상대 점수도 함께 체크합니다." },
    ],
  },
  {
    slug: "post-workout-protein-shake",
    title: "운동 후 단백질 쉐이크 추천",
    description: "운동 직후 보충 관점에서 보기 좋은 단백질 쉐이크를 모았습니다.",
    intro: "운동 후 단백질 쉐이크 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/post-workout-protein-shake-guide", title: "운동 후 쉐이크 가이드", description: "보충 목적에 맞는 기준을 먼저 봅니다." },
    relatedLinks: [
      { href: "/guides/intake-strategy-health/post-workout-protein", title: "운동 후 단백질 섭취 가이드", description: "타이밍과 섭취량 기준을 확인합니다." },
      { href: "/topics/high-protein-drink-20g", title: "고단백 음료", description: "음료형 후보도 함께 비교합니다." },
      { href: "/recommend", title: "맞춤 추천", description: "운동 빈도와 강도로 다시 후보를 좁힙니다." },
    ],
  },
  {
    slug: "high-protein-greek-yogurt",
    title: "고단백 그릭요거트 추천",
    description: "단백질 밀도와 당류를 함께 보며 고단백 그릭요거트를 비교합니다.",
    intro: "고단백 그릭요거트 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/greek-yogurt-guide", title: "그릭요거트 가이드", description: "그릭요거트를 볼 때 어떤 수치를 봐야 하는지 정리했습니다." },
    relatedLinks: [
      { href: "/yogurt?curation=yogurt-greek", title: "그릭요거트 목록", description: "그릭요거트 제품군을 바로 비교합니다." },
      { href: "/topics/low-sugar-yogurt", title: "저당 요거트", description: "당류 기준으로도 다시 좁힐 수 있습니다." },
      { href: "/ranking", title: "순위 페이지", description: "요거트 상위권 제품 위치를 확인합니다." },
    ],
  },
  {
    slug: "low-sugar-yogurt",
    title: "저당 단백질 요거트 추천",
    description: "당류 부담을 줄이면서 단백질을 챙기고 싶은 사람을 위한 요거트 비교 페이지입니다.",
    intro: "저당 단백질 요거트 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/low-sugar-yogurt-guide", title: "저당 요거트 가이드", description: "당류 기준과 제품군 차이를 먼저 봅니다." },
    relatedLinks: [
      { href: "/yogurt?curation=yogurt-low-sugar", title: "저당 요거트 목록", description: "당류 기준으로 필터링된 리스트를 봅니다." },
      { href: "/topics/high-protein-greek-yogurt", title: "고단백 그릭요거트", description: "단백질 밀도 중심으로 다시 좁힙니다." },
      { href: "/recommend", title: "맞춤 추천", description: "섭취 목적에 맞는 카테고리별 추천으로 이어집니다." },
    ],
  },
  {
    slug: "drinking-yogurt-protein",
    title: "드링킹 요거트 추천",
    description: "마시기 편한 드링킹 단백질 요거트를 비교합니다.",
    intro: "드링킹 요거트 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/guides/product-selection-comparison/drinking-yogurt-guide", title: "드링킹 요거트 가이드", description: "드링킹 타입을 볼 때 확인할 기준입니다." },
    relatedLinks: [
      { href: "/yogurt?curation=yogurt-drinking", title: "드링킹 요거트 목록", description: "드링킹 타입 제품만 바로 봅니다." },
      { href: "/topics/low-sugar-yogurt", title: "저당 요거트", description: "당류 기준으로 다시 좁혀 볼 수 있습니다." },
      { href: "/topics/high-protein-greek-yogurt", title: "고단백 그릭요거트", description: "식감과 밀도 차이를 함께 비교합니다." },
    ],
  },
  {
    slug: "bulk-yogurt-protein",
    title: "대용량 단백질 요거트 추천",
    description: "한 번에 오래 먹기 좋은 대용량 단백질 요거트를 모았습니다.",
    intro: "400g 이상 통은 여러 번 덜어 먹으므로 용기 전체 수치가 아니라 100g당 단백질과 당류로 비교해야 합니다.",
    bullets: ["400g·450g·800g 제품은 100g당 수치로 비교", "무가당이라도 원유의 당류가 표시될 수 있음", "한 번에 먹는 양을 정해 단백질을 다시 계산하기"],
    primaryCta: { href: "/curation/yogurt-bulk", title: "대용량 요거트 큐레이션", description: "대용량 제품을 우선으로 정리한 페이지입니다." },
    relatedLinks: [
      { href: "/yogurt", title: "요거트 전체 보기", description: "전체 요거트 제품군에서 다른 타입도 확인합니다." },
      { href: "/topics/high-protein-greek-yogurt", title: "고단백 그릭요거트", description: "단백질 밀도가 높은 타입과 연결됩니다." },
      { href: "/ranking", title: "순위 페이지", description: "대용량 제품이 전체에서 어디쯤인지 확인합니다." },
    ],
  },
  {
    slug: "high-protein-bar",
    title: "고단백 단백질 바 추천",
    description: "단백질 함량이 높은 단백질 바를 한눈에 비교합니다.",
    intro: "고단백 단백질 바 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/bar-high-protein-20", title: "20g 이상 단백질 바 보기", description: "고단백 바만 추린 페이지로 이동합니다." },
    relatedLinks: [
      { href: "/guides/product-selection-comparison/protein-bar-top10", title: "단백질바 추천 TOP 10", description: "총량과 밀도를 함께 보는 기준을 설명합니다." },
      { href: "/compare/barebells-vs-quest-proteinbar", title: "베어벨즈 vs 퀘스트", description: "두 브랜드의 쿠키 앤 크림 제품을 성분표로 비교합니다." },
      { href: "/topics/low-sugar-protein-bar", title: "저당 단백질 바", description: "당류 기준으로 다시 좁힙니다." },
      { href: "/bars", title: "단백질 바 전체 보기", description: "전체 바 목록에서 추가 탐색이 가능합니다." },
    ],
  },
  {
    slug: "low-sugar-protein-bar",
    title: "저당 단백질 바 추천",
    description: "당류가 낮은 단백질 바를 중심으로 다이어트 친화적인 제품을 비교합니다.",
    intro: "저당 단백질 바 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/bar-low-sugar", title: "저당 단백질 바 보기", description: "저당 기준 제품만 모아 둔 페이지입니다." },
    relatedLinks: [
      { href: "/topics/high-protein-bar", title: "고단백 단백질 바", description: "함량 중심 제품군도 함께 볼 수 있습니다." },
      { href: "/brands/barebells", title: "베어벨즈 전 제품", description: "일반·소프트 라인의 당류와 칼로리 범위를 확인합니다." },
      { href: "/guides/product-selection-comparison/meal-replacement-protein-bar-guide", title: "식사대용 바 가이드", description: "포만감과 칼로리 기준을 함께 봅니다." },
      { href: "/recommend", title: "맞춤 추천", description: "목적에 따라 다른 카테고리 후보도 추천합니다." },
    ],
  },
  {
    slug: "low-calorie-protein-bar",
    title: "저칼로리 단백질 바 추천",
    description: "200kcal 미만 제품 중심으로 저칼로리 단백질 바를 비교합니다.",
    intro: "저칼로리 단백질 바 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/curation/bar-low-calorie", title: "저칼로리 바 보기", description: "가벼운 바 위주로 정리된 페이지입니다." },
    relatedLinks: [
      { href: "/topics/low-sugar-protein-bar", title: "저당 단백질 바", description: "당류 기준과 함께 비교할 수 있습니다." },
      { href: "/bars", title: "단백질 바 전체 보기", description: "전체 후보군에서 추가 탐색이 가능합니다." },
      { href: "/ranking", title: "순위 페이지", description: "전체 카테고리 내 위치를 확인합니다." },
    ],
  },
  {
    slug: "convenience-store-protein",
    title: "편의점 단백질 제품 추천",
    description: "편의점에서 찾기 쉬운 단백질 음료와 단백질 바를 모았습니다.",
    intro: "편의점마다 들어오는 제품과 행사가 달라 매장이나 앱에서 재고를 확인해야 합니다. 여기서는 편의점에서 볼 수 있는 음료와 바를 단백질·당류·칼로리로 비교합니다.",
    bullets: ["음료는 한 병 단백질과 당류를 먼저 확인", "바는 1개 열량 차이가 커서 칼로리를 함께 확인", "1+1·2+1 행사는 편의점 단백질 가이드에서 확인"],
    primaryCta: { href: "/curation/convenience", title: "편의점 큐레이션 보기", description: "유통채널 기준으로 정리한 큐레이션입니다." },
    relatedLinks: [
      { href: "/?curation=convenience", title: "편의점 음료 보기", description: "음료 카테고리부터 확인합니다." },
      { href: "/bars?curation=convenience", title: "편의점 바 보기", description: "바 카테고리 제품도 함께 비교합니다." },
      { href: "/topics/running-protein-products", title: "러닝용 단백질 제품", description: "러닝에 맞춰 고르는 기준을 봅니다." },
    ],
  },
  {
    slug: "running-protein-products",
    title: "러닝용 단백질 제품 추천",
    description: "러닝과 마라톤 루틴에 맞는 단백질 음료와 바를 정리했습니다.",
    intro: "러닝 후에는 물처럼 가볍게 마시는 음료와 들고 다니기 쉬운 바 중에서 상황에 맞는 쪽을 고릅니다. 제품은 단백질·당류·칼로리로 비교합니다.",
    bullets: ["달린 직후에는 워터형이나 저지방 음료", "이동 중에는 녹거나 새지 않는 바", "장거리에는 단백질과 탄수화물을 함께 확인"],
    primaryCta: { href: "/curation/running", title: "러닝 큐레이션 보기", description: "러닝 관점으로 추린 제품 페이지입니다." },
    relatedLinks: [
      { href: "/guides/running/basics", title: "러닝 단백질 가이드", description: "러닝 루틴에서 단백질을 보는 기준을 정리했습니다." },
      { href: "/guides/running/race-week", title: "마라톤 단백질 가이드", description: "장거리 러너 관점의 내용을 봅니다." },
      { href: "/recommend", title: "맞춤 추천", description: "개인 운동 빈도와 강도를 반영합니다." },
    ],
  },
  {
    slug: "best-protein-ranking",
    title: "단백질 제품 순위 총정리",
    description: "단백질 음료, 바, 쉐이크, 요거트, 두유, 파우더, 닭가슴살, 과자를 한곳에서 순위 기준으로 비교하는 허브입니다.",
    intro: "음료, 바, 쉐이크, 요거트, 두유, 파우더, 닭가슴살, 과자를 카테고리별로 나눠 순위를 봅니다. 1회 제공량이 서로 달라 카테고리를 섞어 비교하지 않습니다.",
    bullets: ["음료·바·쉐이크는 1개 기준 단백질과 당류", "파우더는 스쿱 크기가 달라 함량(%)으로 비교", "닭가슴살과 큰 요거트는 100g당 단백질로 비교"],
    primaryCta: { href: "/ranking", title: "순위 페이지 보기", description: "카테고리별 점수와 순위를 바로 확인합니다." },
    relatedLinks: [
      { href: "/topics/protein-drink-recommend", title: "단백질 음료 추천", description: "음료 제품을 조건별로 봅니다." },
      { href: "/topics/high-protein-bar", title: "고단백 바 추천", description: "바 제품을 조건별로 봅니다." },
      { href: "/topics/high-protein-greek-yogurt", title: "고단백 그릭요거트", description: "요거트 제품을 조건별로 봅니다." },
    ],
  },
  {
    slug: "protein-yogurt-recommend",
    title: "단백질 요거트 추천",
    description: "단백질 함량이 높은 그릭요거트와 드링킹 요거트를 칼로리, 당류 기준으로 비교 추천합니다.",
    intro: "단백질 요거트 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/yogurt", title: "단백질 요거트 전체 보기", description: "요거트 카테고리 전체 제품을 성분 기준으로 필터링합니다." },
    relatedLinks: [
      { href: "/topics/high-protein-greek-yogurt", title: "고단백 그릭요거트", description: "단백질 함량 기준 상위 제품만 봅니다." },
      { href: "/topics/low-sugar-yogurt", title: "저당 요거트 추천", description: "당류를 기준으로 요거트를 고릅니다." },
      { href: "/ranking", title: "단백질 제품 순위", description: "전체 카테고리 순위에서 요거트 위치를 확인합니다." },
    ],
  },
  {
    slug: "protein-shake-women",
    title: "여성 단백질 쉐이크 추천",
    description: "다이어트·체형 관리를 목표로 하는 여성에게 맞는 저당 고단백 쉐이크를 비교합니다.",
    intro: "여성 단백질 쉐이크 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/shake", title: "단백질 쉐이크 전체 보기", description: "쉐이크 카테고리 전체 제품을 필터링합니다." },
    relatedLinks: [
      { href: "/guides/product-selection-comparison/low-sugar-protein-shake-guide", title: "저당 단백질 쉐이크", description: "당류 0~3g 저당 쉐이크를 모아봅니다." },
      { href: "/topics/diet-protein-drink", title: "다이어트 단백질 음료", description: "칼로리와 당류를 함께 봅니다." },
      { href: "/recommend", title: "맞춤 추천", description: "운동 빈도와 목적에 맞는 제품을 추립니다." },
    ],
  },
  {
    slug: "takefit-recommend",
    title: "테이크핏 제품 추천 및 비교",
    description: "테이크핏 맥스, 프로, 몬스터, 익스트림을 단백질·칼로리·용량 기준으로 비교합니다.",
    intro: "테이크핏 제품 추천 및 비교에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/brands/takefit", title: "테이크핏 전 제품 보기", description: "테이크핏 라인업을 성분 기준으로 한 번에 비교합니다." },
    relatedLinks: [
      { href: "/compare/takefit-max-vs-takefit-monster", title: "테이크핏 맥스 vs 몬스터 비교", description: "250mL vs 350mL 용량 차이를 성분 기준으로 봅니다." },
      { href: "/compare/takefit-vs-newcare", title: "테이크핏 vs 뉴케어 비교", description: "대표 RTD 단백질 음료 두 제품을 직접 비교합니다." },
      { href: "/topics/convenience-store-protein", title: "편의점 단백질 제품", description: "편의점 구매 전체 후보군을 봅니다." },
    ],
  },
  {
    slug: "summer-diet-protein-drink",
    title: "여름 다이어트 단백질 음료 추천",
    description: "여름철 체중 관리와 노출 시즌 대비에 맞는 저칼로리·저당 단백질 음료를 정리했습니다.",
    intro: "여름 다이어트 단백질 음료 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/topics/diet-protein-drink", title: "다이어트 단백질 음료 전체 보기", description: "칼로리·당류 기준 전체 후보군을 확인합니다." },
    relatedLinks: [
      { href: "/topics/protein-water", title: "프로틴 워터 추천", description: "청량감 있는 워터형 음료를 모아봅니다." },
      { href: "/guides/product-selection-comparison/diet-protein-drink-guide", title: "다이어트 단백질 음료 기준", description: "저당·저칼로리 기준으로 마시는 법을 정리했습니다." },
      { href: "/recommend", title: "맞춤 추천", description: "목표와 조건에 맞는 제품을 다시 추립니다." },
    ],
  },
  {
    slug: "convenience-store-protein-drink",
    title: "편의점 단백질 음료 추천",
    description: "GS25·CU·세븐일레븐·이마트24에서 살 수 있는 단백질 음료를 성분 기준으로 비교합니다.",
    intro: "편의점에서 볼 수 있는 단백질 음료를 단백질 함량, 당류, 칼로리 기준으로 비교합니다. 매장마다 취급 제품이 달라 재고는 직접 확인해야 합니다.",
    bullets: ["한 병 단백질 20g 이상인지 확인", "당류 0~1g 제품과 5g 이상 제품 구분", "40g 이상 제품은 용량과 열량도 함께 확인"],
    primaryCta: { href: "/topics/convenience-store-protein", title: "편의점 단백질 제품 전체 보기", description: "편의점 구매 가능 전체 후보를 확인합니다." },
    relatedLinks: [
      { href: "/topics/takefit-recommend", title: "테이크핏 추천", description: "편의점 대표 브랜드 테이크핏을 자세히 봅니다." },
      { href: "/topics/protein-drink-recommend", title: "단백질 음료 전체 허브", description: "편의점 외 온라인 구매까지 포함한 전체 제품을 봅니다." },
      { href: "/ranking", title: "단백질 제품 순위", description: "전체 순위에서 편의점 제품 위치를 확인합니다." },
    ],
  },
  {
    slug: "mid-protein-alternatives",
    title: "고단백이 부담스럽다면 — 중단백 대안 추천",
    description: "40~60g 초고단백 음료가 맛이나 양 때문에 부담스러울 때 선택할 수 있는 20~29g대 중단백 음료를 모았습니다.",
    intro: "고단백이 부담스럽다면 — 중단백 대안 추천에 필요한 단백질·당류·칼로리 기준을 정리했습니다.",
    bullets: ["단백질, 당류, 칼로리를 1개 기준으로 비교"],
    primaryCta: { href: "/picks/moderate-protein", title: "중단백 20~29g 음료 보기", description: "부담 없는 단백질 함량대 제품만 필터링해서 봅니다." },
    relatedLinks: [
      { href: "/guides/intake-strategy-health/high-protein-side-effects", title: "고단백 음료 부담·부작용 가이드", description: "60g대 제품까지 나온 지금, 실제 부담 요인을 정리했습니다." },
      { href: "/guides/intake-strategy-health/protein-50g-at-once", title: "단백질 50g 한 번에 먹어도 될까", description: "체중별·타이밍별 적정 섭취 기준을 확인합니다." },
      { href: "/topics/high-protein-drink-20g", title: "고단백 20g 이상 음료", description: "20g 이상 전체 후보군도 함께 봅니다." },
    ],
  },
];

const searchTopicOverrides: Record<string, Partial<SearchTopic>> = {
  "newcare-all-protein": {
    title: "뉴케어 올프로틴 추천 및 라인업 비교",
    description: "뉴케어 올프로틴 41g, 25g, 워터, 식물성 라인을 단백질 함량, 당류, 칼로리, 섭취 목적 기준으로 비교합니다.",
    intro:
      "뉴케어 올프로틴은 41g 고단백형부터 매일 마시기 쉬운 25g, 워터형, 식물성 라인까지 선택지가 넓습니다. 같은 뉴케어라도 운동 후 보충, 저당 관리, 가벼운 수분형 섭취처럼 쓰임이 달라 먼저 라인업을 나눠 보는 편이 정확합니다.",
    bullets: [
      "41g 고단백형과 25g 표준형 역할 구분",
      "워터형·식물성 라인까지 뉴케어 내부 선택지 정리",
      "국제 미각상 수상 이력은 맛 평가 참고 정보로만 반영",
    ],
    primaryCta: {
      href: "/guides/product-selection-comparison/newcare-allprotein",
      title: "뉴케어 올프로틴 완전 분석 보기",
      description: "41g, 25g, 워터, 식물성 라인을 성분과 목적 기준으로 한 번에 비교합니다.",
    },
    relatedLinks: [
      {
        href: "/product/newcare-all-protein-41g",
        title: "뉴케어 올프로틴 41g 상세",
        description: "고단백형의 단백질 밀도와 구매 링크를 확인합니다.",
      },
      {
        href: "/guides/product-selection-comparison/newcare-41g-vs-25g",
        title: "뉴케어 41g vs 25g",
        description: "운동 후 보충형과 일상 표준형을 직접 비교합니다.",
      },
      {
        href: "/compare/newcare-41g-vs-labnosh-max-drink",
        title: "뉴케어 vs 랩노쉬 맥스",
        description: "41g과 52g 초고단백 RTD를 성분 기준으로 비교합니다.",
      },
      {
        href: "/guides/product-selection-comparison/newcare-allprotein",
        title: "뉴케어 올프로틴 완전 분석",
        description: "41g·25g·워터 라인과 저당·박스 구매 기준을 한 번에 봅니다.",
      },
    ],
  },
};

function applySearchTopicOverride(topic: SearchTopic): SearchTopic {
  const override = searchTopicOverrides[topic.slug];
  return override ? { ...topic, ...override } : topic;
}

export function getAllSearchTopics() {
  return searchTopics.map(applySearchTopicOverride);
}

export function getSearchTopicBySlug(slug: string) {
  const topic = searchTopics.find((item) => item.slug === slug);
  return topic ? applySearchTopicOverride(topic) : null;
}
