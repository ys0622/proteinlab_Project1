import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CommercialAdSection from "../../components/CommercialAdSection";
import ProductCard from "../../components/ProductCard";
import TrackedLink from "../../components/TrackedLink";
import GuideBuySection from "../../components/GuideBuySection";
import { hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";
import BrandLineupGlance, { getBrandLines } from "../../components/BrandLineupGlance";
import BrandAlternatives from "../../components/BrandAlternatives";
import { getAllProducts } from "../../data/products";
import { getCategoryLabel, type FullCatalogProductCategory } from "../../lib/categories";
import { brandToSlug, getBrandSummary, slugToBrand } from "../../lib/brandHubs";
import { formatProductLabel } from "../../lib/productLabel";
import { isComparableServing } from "../../lib/servingScope";
import { getBrandProfile } from "@/app/lib/brandProfile";
import { getPowderRivalNotes } from "@/app/lib/powderRivals";
import { brandHeadingName, brandWithSearchAlias } from "@/app/lib/brandSearchAliases";
import { getAllCompareLandings } from "@/app/data/compareLandings";
import { compareLandingHref, compareNoindexSlugs } from "@/app/data/compareCanonicalOverrides";
import type { ProductDetailProps } from "../../data/products";

function getBrandQuickLinks(brand: string) {
  const map: Record<string, { href: string; title: string; description: string }[]> = {
    셀렉스: [
      {
        href: "/guides/product-selection-comparison/selexs-lineup",
        title: "셀렉스 라인업 차이 보기",
        description: "코어프로틴, 마시는 단백질, 프로핏 라인 차이를 먼저 정리해봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/selex-vs-himune",
        title: "셀렉스 vs 하이뮨 비교",
        description: "대표 RTD끼리 직접 비교해 어떤 방향이 맞는지 바로 확인합니다.",
      },
    ],
    하이뮨: [
      {
        href: "/guides/product-selection-comparison/himune-lineup",
        title: "하이뮨 라인업 차이 보기",
        description: "프로틴 밸런스와 액티브 라인 차이를 먼저 읽어볼 수 있습니다.",
      },
      {
        href: "/guides/product-selection-comparison/takefit-vs-himune",
        title: "테이크핏 vs 하이뮨 비교",
        description: "저당형 RTD와 산양유 RTD 차이를 빠르게 비교합니다.",
      },
    ],
    테이크핏: [
      {
        href: "/guides/product-selection-comparison/protein-shake-new-products-2026",
        title: "브레드밀 신제품 비교 보기",
        description: "브레드밀 4종을 다른 신규 쉐이크와 단백질·당류 기준으로 비교합니다.",
      },
      {
        href: "/guides/product-selection-comparison/takefit-lineup",
        title: "테이크핏 라인업 차이 보기",
        description: "맥스, 몬스터, 프로 라인을 목적별로 빠르게 구분해봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/high-protein-40g-comparison",
        title: "40g 이상 RTD 비교",
        description: "고함량 RTD 제품끼리 바로 비교해 차이를 확인합니다.",
      },
    ],
    뉴케어: [
      {
        href: "/guides/product-selection-comparison/newcare-allprotein",
        title: "뉴케어 올프로틴 라인 보기",
        description: "41g, 25g, 식물성 라인 차이를 한 번에 정리해봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/protein-drink-for-50s",
        title: "50대용 제품 기준 보기",
        description: "중장년 건강관리 관점에서 어떤 기준으로 봐야 할지 먼저 확인합니다.",
      },
    ],
    더단백: [
      {
        href: "/guides/product-selection-comparison/danbaek-lineup",
        title: "더단백 라인업 차이 보기",
        description: "20g부터 40g 라인까지 전체 구성을 빠르게 훑어봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/danbaek-vs-himune",
        title: "더단백 vs 하이뮨 비교",
        description: "저나트륨 RTD와 산양유 RTD 차이를 직접 비교합니다.",
      },
    ],
    닥터유: [
      {
        href: "/guides/product-selection-comparison/dryou-lineup",
        title: "닥터유 라인업 차이 보기",
        description: "40g 음료와 바 라인을 브랜드 기준으로 정리합니다.",
      },
      {
        href: "/guides/product-selection-comparison/doctoru-40g-vs-takefit-monster-43g",
        title: "닥터유 vs 테이크핏 비교",
        description: "맛 중심인지 함량 중심인지 직접 비교합니다.",
      },
    ],
    랩노쉬: [
      {
        href: "/guides/product-selection-comparison/labnosh-lineup",
        title: "랩노쉬 라인업 차이 보기",
        description: "슬림쉐이크와 프로틴드링크 차이를 브랜드 기준으로 봅니다.",
      },
      {
        href: "/guides/product-selection-comparison/protein-shake-top7",
        title: "쉐이크 상위 제품 보기",
        description: "전체 쉐이크 안에서 랩노쉬 위치를 함께 확인합니다.",
      },
    ],
    플라이밀: [
      {
        href: "/guides/product-selection-comparison/flymill-protein-shake",
        title: "플라이밀 쉐이크 맛·성분 비교",
        description: "플라이밀 쉐이크 라인업을 단백질·당류·칼로리 기준으로 먼저 정리합니다.",
      },
      {
        href: "/guides/product-selection-comparison/flymill-vs-danbaekhani",
        title: "플라이밀 vs 단백하니 비교",
        description: "맛 구성과 저당·칼로리 차이를 브랜드 단위로 비교합니다.",
      },
      {
        href: "/compare/flymill-vs-itthefit-shake",
        title: "플라이밀 vs 잇더핏 초코",
        description: "초코 계열 대표 제품의 단백질·당류·칼로리를 직접 비교합니다.",
      },
    ],
    잇더핏: [
      {
        href: "/compare/proteone-vs-itthefit-shake",
        title: "프로티원 vs 잇더핏 쉐이크",
        description: "대표 제품의 단백질·당류·칼로리를 직접 비교합니다.",
      },
      {
        href: "/guides/product-selection-comparison/protein-shake-flavor-guide",
        title: "쉐이크 맛 선택 가이드",
        description: "초코·곡물·커피·디저트 계열 중 취향에 맞는 맛을 좁혀봅니다.",
      },
      {
        href: "/compare/labnosh-vs-itthefit-shake",
        title: "랩노쉬 vs 잇더핏 더블초코",
        description: "같은 더블초코 맛의 열량과 당류 차이를 직접 비교합니다.",
      },
    ],
    밀잇: [
      {
        href: "/guides/product-selection-comparison/protein-shake-flavor-guide",
        title: "쉐이크 맛 선택 가이드",
        description: "밀잇을 포함한 초코·곡물·디저트형 쉐이크를 맛 계열별로 비교합니다.",
      },
      {
        href: "/guides/product-selection-comparison/diet-protein-shake",
        title: "다이어트 쉐이크 기준 보기",
        description: "단백질뿐 아니라 당류와 칼로리까지 함께 보는 선택 기준입니다.",
      },
      {
        href: "/compare/milit-vs-kkobak-shake",
        title: "밀잇 vs 꼬박꼬밥 커피맛",
        description: "커피맛 쉐이크의 단백질과 당류 차이를 직접 비교합니다.",
      },
    ],
    올더배러: [
      {
        href: "/compare/flymill-vs-allthebetter-shake",
        title: "플라이밀 vs 올더배러 쉐이크",
        description: "두 브랜드의 대표 맛과 영양성분을 직접 비교합니다.",
      },
    ],
    프로티원: [
      {
        href: "/compare/proteone-vs-itthefit-shake",
        title: "프로티원 쉐이크 라인업",
        description: "프로티원 맛별 단백질 밀도와 저당 여부를 한 번에 확인합니다.",
      },
      {
        href: "/compare/proteone-vs-itthefit-shake",
        title: "프로티원 vs 잇더핏 쉐이크",
        description: "대표 파우치 쉐이크를 성분 기준으로 직접 비교합니다.",
      },
    ],
    "딜라이트 프로젝트": [
      {
        href: "/guides/product-selection-comparison/delight-project-shake-flavors",
        title: "딜라이트 프로젝트 8종 맛 비교",
        description: "8가지 맛의 단백질·당류·칼로리를 나란히 확인합니다.",
      },
      {
        href: "/guides/product-selection-comparison/protein-shake-new-products-2026",
        title: "2026 쉐이크 신제품 비교",
        description: "다른 신규 브랜드와 성분 포지션을 비교합니다.",
      },
      {
        href: "/compare/delight-project-vs-shakebaby-shake",
        title: "딜라이트 프로젝트 vs 쉐이크베이비",
        description: "초코 계열 대표 제품의 단백질·당류·칼로리를 직접 비교합니다.",
      },
    ],
    한손한끼: [
      {
        href: "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake",
        title: "한손한끼 vs 매일한끼 비교",
        description: "같은 40g 파우치 5종씩의 단백질·당류 차이를 확인합니다.",
      },
    ],
    매일한끼: [
      {
        href: "/guides/product-selection-comparison/hansonhankki-vs-maeilhankki-shake",
        title: "매일한끼 vs 한손한끼 비교",
        description: "고단백·저당 수치와 맛 구성을 직접 비교합니다.",
      },
    ],
    스포식스: [
      {
        href: "/guides/product-selection-comparison/protein-shake-new-products-2026",
        title: "2026 쉐이크 신제품 비교",
        description: "당류 1g 스포식스 2종을 다른 신규 쉐이크와 비교합니다.",
      },
    ],
  };

  return map[brand] ?? [];
}

function getShakeHighlights(items: ProductDetailProps[]) {
  const used = new Map<string, { label: string; description: string; display: string; product: ProductDetailProps }>();
  const pick = (
    label: string,
    description: string,
    value: (product: ProductDetailProps) => number,
    direction: "asc" | "desc",
    display: (product: ProductDetailProps) => string,
  ) => {
    const candidates = items.filter((item) => Number.isFinite(value(item)));
    if (candidates.length === 0) return null;
    const best = direction === "asc"
      ? Math.min(...candidates.map(value))
      : Math.max(...candidates.map(value));
    // 브랜드 안 최고값과 같은 제품만 쓴다(2등을 '저칼로리'로 보이지 않게). 그 제품이 이미 다른 칸이면 그 카드에 기준을 합친다.
    const tied = candidates.filter((item) => value(item) === best);
    const product = tied.find((item) => !used.has(item.slug));
    if (!product) {
      const existing = used.get(tied[0].slug);
      if (existing) {
        existing.label = `${existing.label} · ${label}`;
        existing.display = `${existing.display} · ${display(tied[0])}`;
      }
      return null;
    }
    const entry = { label, description, display: display(product), product };
    used.set(product.slug, entry);
    return entry;
  };

  // 동률이 흔한 당류를 마지막에 골라야 열량 최저 제품이 저당 칸에 먼저 쓰이지 않는다.
  const highProtein = pick("고단백", "운동 후 단백질 총량을 우선할 때", (item) => item.proteinPerServing, "desc", (item) => `${item.proteinPerServing}g`);
  const lowCalorie = pick("저칼로리", "가벼운 간식형 쉐이크를 찾을 때", (item) => item.calories ?? Number.POSITIVE_INFINITY, "asc", (item) => `${item.calories ?? 0}kcal`);
  const lowSugar = pick("저당", "당류 부담이 적은 맛부터 고를 때", (item) => item.sugar ?? Number.POSITIVE_INFINITY, "asc", (item) => `당류 ${item.sugar ?? 0}g`);
  return [highProtein, lowSugar, lowCalorie].filter((item): item is NonNullable<typeof item> => item !== null);
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

const BRAND_TITLE_CATEGORY_LABEL: Record<FullCatalogProductCategory, string> = {
  drink: "단백질 음료",
  shake: "단백질 쉐이크",
  bar: "단백질바",
  yogurt: "단백질 요거트",
  soymilk: "두유",
  powder: "단백질 파우더",
  chicken: "닭가슴살",
  snack: "단백질 과자·시리얼",
};

// 요거트 400~907g 통·1회분 미확인 제품은 용기 전체 수치라 "1회 기준" 범위에서 뺀다(커클랜드 907g 90.7g이 1회 최고로 나오던 문제, 2026-11-04).
// 시리얼·그래놀라처럼 100g당으로만 적힌 제품도 뺀다(켈로그가 "1회 기준 8~20.5g·165~412kcal"로 나가던 문제, 2026-12-23).
function isPer100g(item: ProductDetailProps) {
  return item.nutritionBasis === "per_100g";
}
function isOneServing(item: ProductDetailProps) {
  return isComparableServing(item) && !item.needsServingCheck && !isPer100g(item);
}

function flavorLabel(item: ProductDetailProps) {
  return item.name.match(/\(([^)]+)\)\s*$/)?.[1] || item.flavor || item.name;
}
// 한 라인이면 맛 이름만, 라인이 여럿이거나 맛 이름이 겹치면 브랜드를 뺀 제품명으로 부른다.
function shortLabels(items: ProductDetailProps[]) {
  const flavors = items.map(flavorLabel);
  const oneLine = items.length > 0 && getBrandLines(items[0].brand, items).length === 1;
  return oneLine && new Set(flavors).size === flavors.length ? flavors : items.map((i) => i.name.replace(i.brand, "").trim() || i.name);
}
function allSame<T>(values: T[]) {
  return values.length > 0 && values[0] != null && new Set(values).size === 1;
}
// 단백질·당류가 전 제품 같으면 제목에서 "차이" 대신 같은 수치를 적는다(퓨어틴·오트몬드, 2026-12-23).
function hasSameProteinAndSugar(items: ProductDetailProps[]) {
  return items.length >= 2 && items.every((i) => isOneServing(i) && i.productType !== "powder") && allSame(items.map((i) => i.proteinPerServing)) && allSame(items.map((i) => i.sugar)) && allSame(items.map((i) => i.productType ?? "drink"));
}

// 제목은 라인 이름을 앞에서부터 24자까지만 쓴다. 검색이 적은 라인은 뒤로 보내 '골드스탠다드 웨이' 같은 대표 라인이 남게 한다.
// 구매 버튼 유무로만 정렬하면 버튼을 다는 순간 제목이 바뀐다(2026-12-23 옵티멈).
const BRAND_TITLE_LAST_LINES: Record<string, string[]> = {
  옵티멈뉴트리션: ["골드스탠다드 100% 아이솔레이트"],
  비에스엔: ["신타6 아이솔레이트"],
};

// 제목·H1에 쓸 라인 이름을 직접 정하는 브랜드(2026-12-25). 제품명에서 자동으로 뽑으면 "몬스터 단백질 보충제·골드 WPI 함유 단백질 보충제 차이"
// (뉴욕웨이, 실제 검색어는 "알파 골드 차이"·"올에이지 라이트 차이")나 "딸기 그릭요거트 100g·블루베리 그릭요거트 100g 차이"처럼
// 맛·용량이 라인 이름으로 나왔다. 빈 배열은 라인이 하나이고 맛만 다른 브랜드라 "맛별 … 비교" 제목을 쓴다.
const BRAND_TITLE_LINES: Record<string, string[]> = {
  뉴욕웨이: ["골드", "알파", "올에이지", "라이트", "WPI"],
  "매일 바이오": ["무가당 플레인", "Delight", "to go", "드링크"],
  후디스: ["고단백 무가당", "유기농", "다이어트 무지방"],
  불가리스: ["프로틴 락토프리", "알룰로스 락토프리", "설탕무첨가"],
  요플레: ["프로틴 MAX", "프로틴 드링크", "떠먹는 요구르트"],
  셀렉스: ["프로핏", "프로핏 스포츠", "웨이프로핏"],
  상하목장: [],
  풀무원다논: [],
  디어파인: [],
  유얼거트: [],
  그릭오: [],
  빼바: [],
  소이조이: [],
  커클랜드: [],
  오늘단백: [],
};

// 주력 제품군 안의 라인 이름(맥스·몬스터·프로 등)을 단백질 많은 순으로. 2개 미만이면 빈 배열(2026-11-11 브랜드명 검색 시안).
function getMainLineNames(brand: string, items: ProductDetailProps[], category: string) {
  const lines = getBrandLines(brand, items).filter((line) => line.category === category);
  if (lines.length < 2) return [];
  if (BRAND_TITLE_LINES[brand]) return BRAND_TITLE_LINES[brand];
  // 구매 링크가 아직 없는 라인은 제목에서 뒤로 보낸다(옵티멈 '골드스탠다드 웨이'가 제목에서 빠지던 문제, 2026-12-23).
  const buyable = (line: { items: ProductDetailProps[] }) => Number(line.items.some((i) => !hasNoPurchasableCoupangLink(i.coupangUrl, i.slug)));
  const last = (line: { shortName: string }) => Number(BRAND_TITLE_LAST_LINES[brand]?.includes(line.shortName) ?? false);
  return lines
    .sort((a, b) => last(a) - last(b) || buyable(b) - buyable(a) || Math.max(...b.items.map((i) => i.proteinPerServing ?? 0)) - Math.max(...a.items.map((i) => i.proteinPerServing ?? 0)))
    // 용량은 라인 이름이 아니라 뺀다(요거트 "소프트 플레인 500g"). 음료·두유의 g은 단백질 양("올프로틴 41g")이라 그대로 둔다.
    .map((line) => (category !== "yogurt" ? line.shortName : line.shortName.replace(/\s+\d+(?:\.\d+)?\s?(?:g|kg|mL|L)$/i, "")))
    .filter((name, i, all) => all.indexOf(name) === i)
    .slice(0, 4)
    // 라인 이름이 긴 브랜드(하이뮨·셀렉스·랩노쉬)는 제목이 검색 결과에서 잘려 이름 합 24자 안에서 끊는다(최소 2개).
    .filter((_, i, all) => i < 2 || all.slice(0, i + 1).join("·").length <= 24);
}

// 검색 설명에 제품별 수치를 적는 브랜드(generateMetadata의 perItemFacts). 효과를 브랜드별로 재려고 하나씩 넣는다.
// 2026-12-18 매일한끼 추가(네이버 7일 노출 417·순위 1.0인데 CTR 1.4%, 설명이 "단백질 20g·당류 1~4.8g" 범위뿐, 실험 proteinlab-1218-4) → 2026-12-23 되돌림(7일 노출 216에 클릭 0, Scott 승인).
// 2026-12-23 퓨어틴(네이버 30일 노출 608·CTR 0.5%)·오트몬드(277·1.4%)·오뚜기("오뚜기 데이프로틴" 120·2.5%) 추가.
const PER_ITEM_DESCRIPTION_BRANDS = new Set(["바디랩", "퓨어틴", "오트몬드", "오뚜기"]);
// 설명 실험을 재는 중인 브랜드는 첫 문단도 그대로 둔다(매일한끼는 12/23에 실험이 끝나 12/29에 뺐다).
const ANSWER_FROZEN_BRANDS = new Set(["바디랩"]);
// 검색어가 라인 이름으로 들어오는 브랜드(네이버 "오뚜기 데이프로틴").
const BRAND_TITLE_LINE_NAME: Record<string, string> = {
  오뚜기: "데이프로틴",
  // 네이버는 "후디스 그릭요거트 성분·종류"처럼 "그릭요거트"로 검색한다. 제목이 "단백질 요거트"뿐이라 "후디스 그릭요거트 성분"에 안 나왔다(2026-12-29).
  풀무원다논: "그릭요거트",
  디어파인: "그릭요거트",
  어니스트그릭: "그릭요거트",
  유얼거트: "그릭요거트",
  그릭오: "그릭요거트",
};

// 파우더 라인이 2개 이상이어도 "신타6 성분표"처럼 시리즈 이름으로 검색하는 브랜드. 제목·H1에서 시리즈와 '성분표'를 붙여 쓴다.
// 2026-12-23: 신타6 아이솔레이트를 등록해 라인이 2개가 되자 제목이 "비에스엔(BSN) 성분표 — …"로 바뀌어, 11/28에 맞춘
// '신타6 성분표'(빙 순위 밖 → 3위)가 풀렸다. spelling은 검색에서 쓰는 다른 표기.
const BRAND_TITLE_SERIES: Record<string, { name: string; spelling: string }> = {
  비에스엔: { name: "신타6", spelling: "신타-6, SYNTHA-6" },
  머슬팜: { name: "컴뱃", spelling: "Combat" },
  // 라인 차이 문장은 파우더에만 붙으므로 제목·H1에만 쓰인다.
  YOZM: { name: "그릭요거트", spelling: "요즘" },
  후디스: { name: "그릭요거트", spelling: "일동후디스" },
};

const BRAND_MAIN_CATEGORY_OVERRIDE: Record<string, FullCatalogProductCategory> = {
  비에스엔: "powder",
  마이프로틴: "powder",
};

function getBrandMainCategory(brand: string, items: { productType?: string }[]) {
  const counts = new Map<FullCatalogProductCategory, number>();
  for (const item of items) {
    const category = (item.productType ?? "drink") as FullCatalogProductCategory;
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  // 파우더가 주력인데 바 개수가 같거나 많아 제목이 '단백질바 성분표'로 잡히던 브랜드(2026-11-28: 빙 '신타6 성분표'·
  // '마이프로틴 임팩트웨이 성분' 첫 화면 밖, 쿠팡 클릭은 빙 → 파우더 브랜드 페이지에서 가장 많이 남).
  const forced = BRAND_MAIN_CATEGORY_OVERRIDE[brand];
  const [category, count] =
    forced && counts.has(forced)
      ? [forced, counts.get(forced) ?? 0]
      : [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["drink", 0];
  // "매일두유 두유 성분표"처럼 브랜드명에 이미 제품군이 들어 있으면 빼고 쓴다.
  const label = BRAND_TITLE_CATEGORY_LABEL[category];
  return { category, count, label: brand.includes(label) ? "" : label };
}

export async function generateStaticParams() {
  const products = getAllProducts();
  return getBrandSummary(products).map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const products = getAllProducts();
  const brands = getBrandSummary(products);
  const { slug } = await params;
  const brand = slugToBrand(slug, brands.map((item) => item.brand));

  if (!brand) {
    return { title: "브랜드 페이지를 찾을 수 없음 | ProteinLab" };
  }

  const canonical = `https://proteinlab.kr/brands/${slug}`;
  const items = products.filter((item) => item.brand === brand);
  const range = (values: Array<number | undefined>, unit: string) => {
    const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    if (nums.length === 0) return null;
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    return min === max ? `${min}${unit}` : `${min}~${max}${unit}`;
  };
  // 게이너(1회 300g·1,100kcal대)가 섞이면 범위가 "단백질 20~122g·114~1149kcal"처럼 오류로 보여(2026-12-11 뉴욕웨이·BUP)
  // 일반 파우더가 있는 브랜드는 범위에서 게이너를 빼고 "게이너 N종 별도"로 적는다.
  const oneServingItems = items.filter(isOneServing);
  const gainerCount = oneServingItems.filter((item) => item.powderType === "gainer").length;
  const servingItems = gainerCount > 0 && gainerCount < oneServingItems.length
    ? oneServingItems.filter((item) => item.powderType !== "gainer")
    : oneServingItems;
  const gainerNote = servingItems.length < oneServingItems.length ? `, 게이너 ${gainerCount}종 별도` : "";
  const proteinRange = range(servingItems.map((item) => item.proteinPerServing), "g");
  const sugarRange = range(servingItems.map((item) => item.sugar), "g");
  const calorieRange = range(servingItems.map((item) => item.calories), "kcal");
  const facts = [
    proteinRange && `단백질 ${proteinRange}`,
    sugarRange && `당류 ${sugarRange}`,
    calorieRange && `${calorieRange}`,
  ].filter(Boolean);
  const per100Facts = items.every(isPer100g)
    ? [
        `단백질 ${range(items.map((i) => i.proteinPerServing), "g")}`,
        range(items.map((i) => i.sugar), "g") && `당류 ${range(items.map((i) => i.sugar), "g")}`,
        range(items.map((i) => i.calories), "kcal"),
      ].filter(Boolean)
    : [];
  // 검색어가 "○○ 성분"·"○○ 성분표" 형태라 제목 맨 앞에 "브랜드 + 성분표"를 둔다. 제품군 이름은 브랜드에서 가장 많은
  // 카테고리를 쓴다(테이크핏·랩노쉬처럼 음료가 많은 브랜드가 쉐이크 몇 개 때문에 "쉐이크 성분 비교"로 잡히던 문제, 2026-10-15).
  const { label: mainLabel, count: mainCount } = getBrandMainCategory(brand, items);
  const isSingleCategory = mainCount === items.length;
  // 제품이 1개인 브랜드는 "맛별 … 1종 비교"가 어색해 제품명과 수치를 제목에 쓴다(2026-11-05, 36개 브랜드).
  const single = items.length === 1 ? items[0] : null;
  const lineNames = single ? [] : getMainLineNames(brand, items, getBrandMainCategory(brand, items).category);
  // 주력 제품군을 지정한 브랜드인데 그 제품군 라인이 하나뿐이면(BSN 신타6) 라인 이름을 제목에 넣는다.
  const forcedLines = BRAND_MAIN_CATEGORY_OVERRIDE[brand] && !single && lineNames.length < 2
    ? getBrandLines(brand, items).filter((line) => line.category === BRAND_MAIN_CATEGORY_OVERRIDE[brand])
    : [];
  const forcedLineName = forcedLines.length === 1 ? forcedLines[0].shortName : "";
  const sameNumbers = !single && !ANSWER_FROZEN_BRANDS.has(brand) && hasSameProteinAndSugar(items);
  const titleLine = BRAND_TITLE_LINE_NAME[brand];
  // 두 제품군 수가 같으면(노브랜드 바 1·음료 1, 곰곰 바 2·두유 2) 한쪽만 제목에 쓰지 않는다.
  const categoryCounts = new Map<string, number>();
  for (const item of items) categoryCounts.set(item.productType ?? "drink", (categoryCounts.get(item.productType ?? "drink") ?? 0) + 1);
  const evenSplitLabel =
    !BRAND_MAIN_CATEGORY_OVERRIDE[brand] && categoryCounts.size === 2 && new Set(categoryCounts.values()).size === 1
      ? [...categoryCounts.keys()]
          .sort((a, b) => Number(b === "bar") - Number(a === "bar"))
          .map((key) => BRAND_TITLE_CATEGORY_LABEL[key as FullCatalogProductCategory])
          .join("·")
      : "";
  const series = lineNames.length >= 2 ? BRAND_TITLE_SERIES[brand] : undefined;
  const title = series
    ? `${brandWithSearchAlias(brand)} ${series.name} 성분표 — ${lineNames.join("·")} 차이, ${mainLabel ? `${mainLabel} ` : ""}${mainCount}종 비교`
    : titleLine
    ? `${brandWithSearchAlias(brand)} ${titleLine} 성분표 — ${items.length <= 4 ? `${shortLabels(items).join(items.some((i) => i.name.includes("·") || flavorLabel(i).includes("·")) ? ", " : "·")} ` : ""}${items.length}종 단백질·당류·칼로리 비교`
    : sameNumbers
    ? `${brandWithSearchAlias(brand)}${mainLabel ? ` ${mainLabel}` : ""} 성분표 — ${items.length <= 3 ? `${shortLabels(items).join(items.some((i) => i.name.includes("·") || flavorLabel(i).includes("·")) ? ", " : "·")} ` : ""}${items.length}종 모두 단백질 ${items[0].proteinPerServing}g·당류 ${items[0].sugar}g`
    : evenSplitLabel && lineNames.length < 2
    ? `${brandWithSearchAlias(brand)} ${evenSplitLabel} 성분표 — ${items.length}종 단백질·당류·칼로리 비교`
    : single
    ? `${brandWithSearchAlias(brand)}${mainLabel ? ` ${mainLabel}` : ""} 성분표 — ${single.name}${facts.length ? ` ${facts.join("·")}` : ""}`
    : lineNames.length >= 2
    ? `${brandWithSearchAlias(brand)} 성분표 — ${lineNames.join("·")} 차이, ${mainLabel ? `${mainLabel} ` : ""}${isSingleCategory ? `${items.length}종` : `${mainCount}종 포함 전체 ${items.length}종`} 비교`
    : isSingleCategory
    ? `${brandWithSearchAlias(brand)}${mainLabel ? ` ${mainLabel}` : ""} 성분표 — 맛별 단백질·당류·칼로리 ${items.length}종 비교`
    : // 여러 제품군 브랜드도 "브랜드 + 주력 제품군 + 성분표"로 시작한다. 네이버 브랜드 검색("하이뮨", "커클랜드 프로틴바")의
      // 클릭률이 0.3~0.9%로 낮아(2026-10-20), 검색어와 같은 말이 제목 맨 앞에 오게 했다.
      `${brandWithSearchAlias(brand)}${forcedLineName ? ` ${(mainLabel ? forcedLineName.replace(mainLabel, "") : forcedLineName).trim()}` : ""}${mainLabel ? ` ${mainLabel}` : ""} 성분표 — ${mainCount}종 포함 전체 ${items.length}종 단백질·당류·칼로리 비교`;
  // 파우더 라인이 2개 이상인 브랜드는 검색 설명에 라인별 1회 수치를 적는다(2026-12-11: 네이버 30일 옵티멈 노출 3,405·CTR 0.5%,
  // 다이마타이즈 3,014·0.8% — "골드스탠다드 성분", "엘리트 iso100 차이" 검색에 범위만 보여 차이가 안 보임).
  // 뉴욕웨이는 12/11 게이너 수정 효과를 재는 중(실험 proteinlab-1211-1)이라 그대로 둔다.
  const powderLineFacts =
    !single && lineNames.length >= 2 && getBrandMainCategory(brand, items).category === "powder" && brand !== "뉴욕웨이"
      ? getBrandLines(brand, items)
          .filter((line) => line.category === "powder" && lineNames.includes(line.shortName))
          .map((line) => {
            const serv = line.items.filter((i) => isOneServing(i) && i.powderType !== "gainer");
            const p = range(serv.map((i) => i.proteinPerServing), "g");
            const k = range(serv.map((i) => i.calories), "kcal");
            return p ? { name: line.shortName, protein: Math.max(...serv.map((i) => i.proteinPerServing ?? 0)), sugars: serv.map((i) => i.sugar), text: `${line.shortName} ${p}${k ? `·${k}` : ""}` } : null;
          })
          .filter((x): x is { name: string; protein: number; sugars: Array<number | undefined>; text: string } => Boolean(x))
          .sort((a, b) => b.protein - a.protein)
      : [];
  const powderSugarRange = range(powderLineFacts.flatMap((x) => x.sugars), "g");
  // 제품 수가 적은 단일 제품군 브랜드는 제품별 수치를 검색 설명에 적는다(2026-12-12: 바디랩 네이버 30일 노출 2,172·CTR 0.6% —
  // "검은콩 vs 검은약콩 차이" 검색에 범위만 보였다). 효과를 따로 재려고 한 브랜드씩 넣는다(실험 proteinlab-1212-3).
  const perItemFacts =
    PER_ITEM_DESCRIPTION_BRANDS.has(brand) && isSingleCategory && items.length >= 2 && items.length <= 6
      ? [...items]
          .sort((a, b) => (a.sugar ?? 99) - (b.sugar ?? 99) || (b.proteinPerServing ?? 0) - (a.proteinPerServing ?? 0))
          .map((i) => {
            const parts = [
              typeof i.proteinPerServing === "number" ? `단백질 ${i.proteinPerServing}g` : null,
              typeof i.sugar === "number" ? `당류 ${i.sugar}g` : null,
              typeof i.calories === "number" ? `${i.calories}kcal` : null,
            ].filter(Boolean);
            return parts.length ? `${i.name} ${parts.join("·")}` : null;
          })
          .filter((x): x is string => Boolean(x))
      : [];
  // 모든 제품의 단백질·용량이 같으면(매일한끼 40g·20g 5맛) 단백질은 한 번만 쓰고 맛별 당류·열량만 나열한다.
  const sameProtein = perItemFacts.length >= 2 && new Set(items.map((i) => i.proteinPerServing)).size === 1 && new Set(items.map((i) => i.capacity)).size === 1;
  const flavorFacts = sameProtein
    ? [...items]
        .sort((a, b) => (a.sugar ?? 99) - (b.sugar ?? 99) || (a.calories ?? 9999) - (b.calories ?? 9999))
        .map((i) => `${i.flavor || i.name.match(/\(([^)]+)\)/)?.[1] || i.name} ${typeof i.sugar === "number" ? `${i.sugar}g` : "-"}·${i.calories}kcal`)
    : [];
  const description = sameNumbers && sameProtein
    ? `${brand} ${mainLabel || "제품"} ${items.length}종은 모두 1회(${items[0].capacity}) 단백질 ${items[0].proteinPerServing}g·당류 ${items[0].sugar}g입니다. ${
        allSame(items.map((i) => i.calories))
          ? `열량도 ${items[0].calories}kcal로 같아 맛(${shortLabels(items).join(", ")})만 다릅니다.`
          : `열량: ${[...items].sort((a, b) => (a.calories ?? 9999) - (b.calories ?? 9999)).map((i) => `${lineNames.length >= 2 ? i.name : flavorLabel(i)} ${i.calories}kcal`).join(", ")}.`
      } 성분표를 표로 비교합니다.`
    : sameProtein
    ? `${brand} ${mainLabel || "제품"} ${items.length}종 모두 1회(${items[0].capacity}) 단백질 ${items[0].proteinPerServing}g. 맛별 당류·열량(당류 낮은 순): ${flavorFacts.join(", ")}. 성분표를 표로 비교합니다.`
    : perItemFacts.length >= 2
    ? `${brand} ${mainLabel || "제품"} ${items.length}종 1개 기준(당류 낮은 순): ${perItemFacts.join(", ")}. 성분표를 표로 비교합니다.`
    : powderLineFacts.length >= 2
    ? `${brand} 단백질 파우더 1회 기준 ${powderLineFacts.map((x) => x.text).join(", ")}${powderSugarRange ? `, 당류 ${powderSugarRange}` : ""}${gainerNote}. ${mainCount}종 성분표를 표로 비교합니다.`
    : single
    ? `${brand} ${single.name} 성분표를 정리했습니다.` +
      (facts.length ? ` 1회 기준 ${facts.join(" · ")}.` : "") +
      ` 같은 제품군의 다른 브랜드와 단백질·당류를 비교해 보세요.`
    : `${brandHeadingName(brand)} ${isSingleCategory ? `${mainLabel || "제품"} ${items.length}종` : `제품 ${items.length}종(${mainLabel} ${mainCount}종 포함)`}의 성분표를 표로 비교합니다.` +
    (facts.length
      ? ` 1회 기준 ${facts.join(" · ")}${
          oneServingItems.length < items.length
            ? `(1회 제공량 비교가 되는 ${servingItems.length}종${gainerNote})`
            : gainerNote
            ? `(${gainerNote.slice(2)})`
            : ""
        }.`
      : per100Facts.length
        ? ` 100g당 ${per100Facts.join(" · ")}.`
        : getTubPer100Text(items)
        ? ` ${getTubPer100Text(items)}`
        : "") +
    ` 어떤 제품부터 봐야 할지 바로 확인하세요.`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
      title,
      description,
      url: canonical,
      type: "article",
      locale: "ko_KR",
      siteName: "ProteinLab",
    },
    twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
      card: "summary",
      title,
      description,
    },
  };
}

// 네이버 30일 검색어(12/22)가 "뉴욕웨이 올에이지 라이트 차이"·"다이마타이즈 엘리트 iso 차이"처럼 같은 브랜드 안의 라인 차이를 묻는데
// 페이지에 원료와 차이 문장이 없었다(2026-12-23). 라인이 2개면 자동으로, 많은 브랜드는 실제 검색된 짝만 넣는다.
const POWDER_LINE_PAIRS: Record<string, Array<[string, string]>> = {
  뉴욕웨이: [["올에이지 단백질 보충제", "라이트 단백질 보충제"], ["골드 WPI 함유 단백질 보충제", "알파 WPI 함유 단백질 보충제"], ["몬스터 단백질 보충제", "라이트 단백질 보충제"]],
  옵티멈뉴트리션: [["골드스탠다드 웨이", "플래티넘 하이드로웨이"], ["골드스탠다드 100% 아이솔레이트", "골드스탠다드 웨이"]],
};
const SOURCE_CODE: Record<string, string> = { 농축유청단백: "WPC", 분리유청단백: "WPI" };
// 같은 원료의 표기 차이(분리우유단백·분리유단백 = MPI)를 하나로 본다.
const sourceKeys = (source?: string) =>
  (source ?? "").split("·").map((part) => part.trim()).filter(Boolean).map((part) => ({ part, key: part.match(/\(([A-Z]+)\)/)?.[1] ?? SOURCE_CODE[part] ?? part }));

function getPowderLineNotes(brand: string, items: ProductDetailProps[]) {
  const range = (values: Array<number | undefined>, unit: string) => {
    const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    if (nums.length === 0) return null;
    const [min, max] = [Math.min(...nums), Math.max(...nums)];
    return min === max ? `${min}${unit}` : `${min}~${max}${unit}`;
  };
  const lines = getBrandLines(brand, items)
    .filter((line) => line.category === "powder" && line.items.every((i) => typeof i.servingSizeG === "number" && i.servingSizeG > 0))
    .map((line) => {
      const variants = new Set(line.items.map((i) => sourceKeys(i.proteinSource).map((s) => s.key).sort().join()));
      return {
        name: line.shortName,
        gainer: line.items.every((i) => i.powderType === "gainer"),
        top: Math.max(...line.items.map((i) => i.proteinPerServing ?? 0)),
        serving: range(line.items.map((i) => i.servingSizeG), "g"),
        protein: range(line.items.map((i) => i.proteinPerServing), "g"),
        share: range(line.items.map((i) => Math.round(((i.proteinPerServing ?? 0) / (i.servingSizeG as number)) * 100)), "%"),
        sugar: line.items.every((i) => typeof i.sugar === "number") ? range(line.items.map((i) => i.sugar), "g") : null,
        kcal: range(line.items.map((i) => i.calories), "kcal"),
        source: variants.size === 1 ? line.items[0].proteinSource : undefined,
        sourceVaries: variants.size > 1,
      };
    })
    .sort((a, b) => Number(a.gainer) - Number(b.gainer) || b.top - a.top);
  if (lines.length < 2) return null;
  // 당류·열량은 바로 위 라인업 카드에 있다. 라인이 5개 이상이면 원료를 약어로 적어 구매 칸이 밀리지 않게 한다.
  const sourceText = (source: string) => (lines.length > 4 ? sourceKeys(source).map((s) => s.key).join("·") : source);
  const rows = lines.map((line) => ({
    name: line.name,
    text: `1회 ${line.serving} 중 단백질 ${line.protein}(${line.share})${line.source ? `. 원료: ${sourceText(line.source)}` : line.sourceVaries ? ". 원료는 맛에 따라 표기가 다름" : ""}`,
  }));
  const wanted = POWDER_LINE_PAIRS[brand] ?? (lines.length === 2 && !lines.some((l) => l.gainer) ? [[lines[0].name, lines[1].name]] : []);
  const pairs = wanted.flatMap(([x, y]) => {
    const a = lines.find((l) => l.name === x);
    const b = lines.find((l) => l.name === y);
    if (!a || !b) return [];
    const both = (label: string, p: string | null, q: string | null, particle: string) =>
      !p || !q ? null : p === q ? `${label} 둘 다 ${p}` : `${label} ${p}${particle} ${q}`;
    const facts = [
      both("1회 제공량은", a.serving, b.serving, "과"),
      both("단백질은", a.protein, b.protein, "과"),
      both("제공량 중 단백질 비율은", a.share, b.share, "와"),
      both("당류는", a.sugar, b.sugar, "과"),
      both("열량은", a.kcal, b.kcal, "과"),
    ].filter(Boolean);
    const only = (p: typeof a, q: typeof a) => {
      if (!p.source || !q.source) return null;
      const other = new Set(sourceKeys(q.source).map((s) => s.key));
      const extra = sourceKeys(p.source).filter((s) => !other.has(s.key)).map((s) => s.part);
      return extra.length > 0 ? `${extra.join("·")} 원료는 ${p.name}에만 있습니다.` : null;
    };
    const same = a.source && b.source && !only(a, b) && !only(b, a) ? "단백질 원료 종류는 같습니다." : null;
    return [`${a.name} vs ${b.name} 차이: ${facts.join(", ")}입니다. ${[only(a, b), only(b, a), same].filter(Boolean).join(" ")}`.trim()];
  });
  // 맨 위 첫 문단용 짧은 답(원료·제공량은 아래 '라인 차이' 칸에 있다). 두 라인의 값이 다른 항목만 쓴다.
  const [first] = wanted;
  const a = first && lines.find((l) => l.name === first[0]);
  const b = first && lines.find((l) => l.name === first[1]);
  const brief = (l: NonNullable<typeof a>, other: NonNullable<typeof a>) =>
    ([["단백질", "protein"], ["제공량 중 단백질", "share"], ["당류", "sugar"], ["", "kcal"]] as const)
      .filter(([, key]) => l[key] && other[key] && l[key] !== other[key])
      .map(([label, key]) => `${label} ${l[key]}`.trim())
      .join("·");
  const short = a && b ? `${a.name}(${brief(a, b)})와 ${b.name}(${brief(b, a)})의 차이는 아래에 라인별로 정리했습니다.` : null;
  return { rows, pairs, short };
}

// "○○ 종류" 검색 9개 중 8개에 브랜드 페이지가 없었고(12/23 네이버), '브랜드 요약' 칸은 수치 없는 안내 문장뿐이었다.
// 라인(맛만 다른 제품 묶음)을 제품군별로 나눠 이름과 1회 수치로 답한다. 파우더 주력 브랜드는 getPowderLineNotes가 대신한다.
function getBrandKindNotes(brand: string, items: ProductDetailProps[], mainCategory: string) {
  const span = (values: Array<number | undefined>, unit: string) => {
    const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    if (nums.length === 0) return null;
    const [min, max] = [Math.min(...nums), Math.max(...nums)];
    return min === max ? `${min}${unit}` : `${min}~${max}${unit}`;
  };
  const lines = getBrandLines(brand, items).map((line) => {
    // 대용량처럼 1회분이 아닌 제품은 수치에서 빼고, 100g당 표기만 있는 라인은 그렇다고 적는다.
    const per100 = line.items.every(isPer100g);
    const counted = per100 ? line.items : line.items.filter(isOneServing);
    const facts = [
      span(counted.map((i) => i.proteinPerServing), "g"),
      counted.every((i) => typeof i.sugar === "number") ? span(counted.map((i) => i.sugar), "g") : null,
      span(counted.map((i) => i.calories), "kcal"),
    ];
    const capacities = [...new Set(line.items.map((i) => i.capacity).filter(Boolean))];
    // 여러 용량 중 일부만 1회분이면 어느 용량의 수치인지 적는다(그릭요거트 150g·400g·800g).
    const basis = counted.length > 0 && counted.length < line.items.length ? `${[...new Set(counted.map((i) => i.capacity))].join("·")} 기준 ` : per100 ? "100g당 " : "";
    const fullName = line.key.startsWith(brand) ? line.key.slice(brand.length).trim() || line.key : line.key;
    // 이름 끝의 용량은 뒤에 따로 적으므로 뗀다("플레인 100g: 100g").
    const name = capacities.length === 1 && fullName.endsWith(` ${capacities[0]}`) ? fullName.slice(0, -capacities[0].length).trim() : fullName;
    // 괄호 없이 이름으로만 나뉜 묶음은 무엇이 들어 있는지 적는다(셀렉스 프로틴: 너츠바·리얼너츠바·슬림베리바).
    const members = line.items.length > 1
      ? line.items.map((i) => (i.name.startsWith(`${line.key} `) && !i.name.endsWith(")") ? i.name.slice(line.key.length).trim() : "")).filter((m, index) => m && m !== line.items[index].capacity)
      : [];
    return {
      name,
      members,
      category: line.category as FullCatalogProductCategory,
      count: line.items.length,
      top: Math.max(0, ...counted.map((i) => i.proteinPerServing ?? 0)),
      text: [
        capacities.join("·"),
        facts[0] && `${basis}단백질 ${facts[0]}`,
        facts[1] && `당류 ${facts[1]}`,
        facts[2],
      ].filter(Boolean).join(", "),
    };
  });
  if (lines.length < 2) return null;
  const groups = [...new Set(lines.map((line) => line.category))]
    .map((category) => {
      const own = lines.filter((line) => line.category === category).sort((a, b) => b.top - a.top);
      return { category, label: getCategoryLabel(category), lines: own, count: own.reduce((sum, line) => sum + line.count, 0) };
    })
    .sort((a, b) => Number(b.category === mainCategory) - Number(a.category === mainCategory) || b.count - a.count);
  const main = groups[0];
  const names = main.lines.map((line) => line.name);
  // 첫 문단용: 주력 제품군은 라인 이름까지(최대 5개), 나머지 제품군은 종 수만.
  const short = `${brand} 종류는 ${main.label} ${main.count}종${names.length > 1 ? `(${names.slice(0, 5).join(", ")}${names.length > 5 ? ` 등 ${names.length}개 라인` : ""})` : ""}${
    groups.length > 1 ? `, ${groups.slice(1).map((group) => `${group.label} ${group.count}종`).join(", ")}` : ""
  }입니다.`;
  return { groups, short, lineCount: lines.length };
}

// 전 제품이 대용량 통(400~480g)이라 1회 기준이 없는 브랜드(후디스)는 100g당으로 답한다(2026-12-29).
function getTubPer100Text(items: ProductDetailProps[]): string | null {
  const rows = items.map((item) => {
    const grams = Number(item.capacity?.match(/^(\d+(?:\.\d+)?)g$/)?.[1]);
    if (item.productType !== "yogurt" || !grams || grams < 200 || typeof item.sugar !== "number" || typeof item.calories !== "number") return null;
    const per = (value: number) => Math.round((value / grams) * 1000) / 10;
    return { name: item.name.replace(`${item.brand} `, "").replace(/\s+\d+(?:\.\d+)?g$/, ""), protein: per(item.proteinPerServing), sugar: per(item.sugar), kcal: Math.round((item.calories / grams) * 100) };
  });
  if (rows.length < 2 || rows.length > 8 || rows.some((row) => !row)) return null;
  return `100g당 ${(rows as NonNullable<(typeof rows)[number]>[])
    .sort((a, b) => b.protein - a.protein || a.sugar - b.sugar)
    .map((row) => `${row.name} 단백질 ${row.protein}g·당류 ${row.sugar}g·${row.kcal}kcal`)
    .join(", ")}입니다.`;
}

// 브랜드 검색(네이버·ChatGPT)에 첫 문단이 바로 답하도록 성분 범위와 대표 제품 수치를 먼저 쓴다(2026-10-31).
function getBrandAnswer(brandName: string, total: number, items: ProductDetailProps[]) {
  const nums = (values: Array<number | undefined>) => values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const span = (values: Array<number | undefined>, unit: string) => {
    const list = nums(values);
    if (list.length === 0) return null;
    const min = Math.min(...list);
    const max = Math.max(...list);
    return min === max ? `${min}${unit}` : `${min}~${max}${unit}`;
  };
  // 게이너는 1회 제공량이 300g대라 범위·1위에서 빼고 따로 한 문장으로 적는다(generateMetadata와 같은 기준, 2026-12-11).
  const oneServingItems = items.filter(isOneServing);
  const gainers = oneServingItems.filter((item) => item.powderType === "gainer");
  const servingItems = gainers.length > 0 && gainers.length < oneServingItems.length
    ? oneServingItems.filter((item) => item.powderType !== "gainer")
    : oneServingItems;
  const separateGainers = servingItems.length < oneServingItems.length ? gainers : [];
  const protein = span(servingItems.map((item) => item.proteinPerServing), "g");
  const sugar = span(servingItems.map((item) => item.sugar), "g");
  const facts = [protein && `단백질 ${protein}`, sugar && `당류 ${sugar}`, span(servingItems.map((item) => item.calories), "kcal")].filter(Boolean);
  // 파우더 1스쿱과 음료 1병처럼 제공 단위가 다른 제품을 한 줄에 세우지 않도록 주력 제품군 안에서만 1위를 고른다.
  const main = getBrandMainCategory(brandName, items);
  const isMultiCategory = main.count < items.length;
  const withProtein = servingItems.filter(
    (item) => typeof item.proteinPerServing === "number" && (item.productType ?? "drink") === main.category,
  );
  const top = withProtein.length > 1 ? [...withProtein].sort((a, b) => (b.proteinPerServing ?? 0) - (a.proteinPerServing ?? 0))[0] : null;
  // 1위가 여러 개면 한 제품만 "가장 많은 제품"으로 부르지 않는다(12/1: 다이마타이즈 3종이 모두 25g인데 한 제품만 1위로 적혀 있었음).
  const topTies = top ? withProtein.filter((item) => item.proteinPerServing === top.proteinPerServing).length : 0;
  const zeroSugar = items.filter((item) => item.sugar === 0).length;
  const scope = servingItems.length < total
    ? `제품 ${total}종 중 ${separateGainers.length > 0 && oneServingItems.length === total ? `게이너를 뺀 ${servingItems.length}종은` : `1회 제공량 비교가 되는 ${servingItems.length}종은`}`
    : `제품 ${total}종은`;
  const gainerSentence = separateGainers.length > 0
    ? `체중 증가용 게이너 ${separateGainers.map((item) => `${formatProductLabel(item.brand, item.name)}(1회 ${item.servingSizeG ?? "?"}g, 단백질 ${item.proteinPerServing}g·${item.calories}kcal)`).join(", ")}는 1회 제공량이 커서 따로 봅니다.`
    : null;
  // 100g당으로만 적힌 시리얼·그래놀라는 1회 범위와 섞지 않고 한 문장으로 따로 적는다.
  const per100 = items.filter(isPer100g);
  const per100Sentence = per100.length > 0
    ? `시리얼·그래놀라 ${per100.length}종은 100g당 단백질 ${span(per100.map((i) => i.proteinPerServing), "g")} · 당류 ${span(per100.map((i) => i.sugar), "g") ?? "미표시"} · ${span(per100.map((i) => i.calories), "kcal")}입니다.`
    : null;
  // 제품이 적은 브랜드는 첫 문단에서 제품별 수치까지 답한다("퓨어틴 커피쉐이크"·"곰곰 단백질바" 검색, 2026-12-23).
  const canList = !ANSWER_FROZEN_BRANDS.has(brandName) && main.category !== "powder" && items.length >= 2 && items.length <= 5 && servingItems.length >= 2;
  // 전 제품이 같은 값은 앞 문장에 있으니 달라지는 값만 짧게 나열한다.
  const varying = ([
    ["단백질", (i: ProductDetailProps) => i.proteinPerServing, "g"],
    ["당류", (i: ProductDetailProps) => i.sugar, "g"],
    ["열량", (i: ProductDetailProps) => i.calories, "kcal"],
  ] as const).filter(([, get]) => servingItems.every((i) => typeof get(i) === "number") && !allSame(servingItems.map((i) => get(i))));
  const labels = shortLabels(servingItems);
  const itemSentence = !canList
    ? null
    : varying.length === 0
      ? `${labels.join(", ")}의 1회 수치가 같아 맛으로 고르면 됩니다.`
      : `제품별 ${varying.map(([name]) => name).join("·")}: ${servingItems
          .map((item, index) => ({ item, label: labels[index] }))
          .sort((x, y) => (y.item.proteinPerServing ?? 0) - (x.item.proteinPerServing ?? 0) || (x.item.sugar ?? 99) - (y.item.sugar ?? 99))
          .map(({ item, label }) => `${label}(${varying.map(([, get, unit]) => `${get(item)}${unit}`).join("·")})`)
          .join(", ")}.`;
  // 제품이 6~12종인 단일 제품군 브랜드는 당류가 가장 낮은 제품을 이름으로 답한다(당류 0g 제품이 있으면 위 문장이 대신한다).
  const withSugar = servingItems.filter((item) => typeof item.sugar === "number");
  const minSugar = Math.min(...withSugar.map((item) => item.sugar as number));
  const lowest = withSugar.filter((item) => item.sugar === minSugar);
  const lowSugarSentence =
    !ANSWER_FROZEN_BRANDS.has(brandName) && !isMultiCategory && main.category !== "powder" && !itemSentence && zeroSugar === 0 && items.length <= 12 && withSugar.length >= 3 && lowest.length === 1
      ? `당류가 가장 낮은 제품은 ${formatProductLabel(lowest[0].brand, lowest[0].name)}(${minSugar}g)입니다.`
      : null;
  // 바 1개 무게를 확인하지 못한 노브랜드 미니바는 성분표 그대로 100g당으로 적는다(public/bar-spec/노브랜드 단백질바 미니.png).
  const labelNote = brandName === "노브랜드" ? "단백질바 미니(총 224g)는 성분표가 100g당 표기로 단백질 20g·당류 19g·470kcal이고, 1개 무게는 적혀 있지 않습니다." : null;
  // "그릭데이 그릭요거트 라이트 차이"(네이버 30일): 라인 표는 100~800g이 섞여 크기 차이처럼 보여 같은 100g끼리 답한다(2026-12-29).
  const [signature, light] = ["greekday-signature-100", "greekday-light-100"].map((slug) => items.find((item) => item.slug === slug));
  const greekdayNote = signature && light
    ? `100g 기준 시그니처는 단백질 ${signature.proteinPerServing}g·당류 ${signature.sugar}g·${signature.calories}kcal, 라이트는 단백질 ${light.proteinPerServing}g·당류 ${light.sugar}g·${light.calories}kcal입니다.`
    : null;
  // 파우더가 주력인 브랜드는 마지막 안내 문장 대신 라인 차이를 답한다. 뉴욕웨이는 CTR 5.2%·1위라 첫 문단을 그대로 둔다.
  const linePair = main.category === "powder" && brandName !== "뉴욕웨이" ? getPowderLineNotes(brandName, items)?.short : null;
  const kinds = main.category === "powder" || itemSentence || ANSWER_FROZEN_BRANDS.has(brandName) ? null : getBrandKindNotes(brandName, items, main.category)?.short;
  // 시리즈 이름으로 검색하는 브랜드는 바까지 섞인 전체 범위보다 라인 차이를 먼저 답한다.
  const series = linePair ? BRAND_TITLE_SERIES[brandName] : undefined;
  const sentences = [
    series ? `${series.name}(${series.spelling})의 1회 성분은 ${linePair?.replace("의 차이는 아래에 라인별로 정리했습니다.", "로 나뉩니다.")}` : null,
    facts.length > 0 ? `${brandHeadingName(brandName)} ${scope} 성분표 1회 기준 ${facts.join(" · ")}입니다.` : `${brandHeadingName(brandName)} 제품 ${total}종의 성분표입니다. ${getTubPer100Text(items) ?? ""}`.trim(),
    top && topTies > 1
      ? `${isMultiCategory ? `${BRAND_TITLE_CATEGORY_LABEL[main.category]} 중 ` : ""}${
          topTies === withProtein.length
            ? `${topTies}종 모두 1회 단백질 ${top.proteinPerServing}g으로 같습니다.`
            : topTies <= 3 && main.category !== "powder" && !itemSentence
              ? `${withProtein.filter((item) => item.proteinPerServing === top.proteinPerServing).map((item) => item.name).join(", ")} ${topTies}종이 1회 단백질 ${top.proteinPerServing}g으로 가장 많습니다.`
              : `${topTies}종이 1회 단백질 ${top.proteinPerServing}g으로 가장 많습니다.`
        }${zeroSugar > 0 ? ` 당류 0g 제품은 ${zeroSugar}종입니다.` : ""}`
      : top
        ? `${isMultiCategory ? `${BRAND_TITLE_CATEGORY_LABEL[main.category]} 중 ` : ""}단백질이 가장 많은 제품은 ${formatProductLabel(top.brand, top.name)}(${top.proteinPerServing}g)${zeroSugar > 0 ? `이고, 당류 0g 제품은 ${zeroSugar}종` : ""}입니다.`
        : null,
    gainerSentence,
    itemSentence,
    lowSugarSentence,
    per100Sentence,
    labelNote,
    greekdayNote,
    series ? null : linePair ?? kinds ?? "라인업 차이와 대표 비교 페이지를 먼저 보고 제품 상세로 이어서 확인하세요.",
  ];
  return sentences.filter(Boolean).join(" ");
}

export default async function BrandPage({ params }: PageProps) {
  const products = getAllProducts();
  const brands = getBrandSummary(products);
  const { slug } = await params;
  const brandName = slugToBrand(slug, brands.map((item) => item.brand));
  const brand = brands.find((item) => item.brand === brandName);
  const manualLinks = brand ? getBrandQuickLinks(brand.brand) : [];
  // 이 브랜드 제품이 들어간 비교 랜딩을 자동으로 붙인다(2026-10-21, 비교 랜딩 내부 링크 보강). 직접 넣은 링크가 먼저다.
  const brandSlugs = new Set(products.filter((item) => item.brand === brandName).map((item) => item.slug));
  const compareLinks = brand
    ? getAllCompareLandings()
        .filter((landing) => !compareNoindexSlugs.has(landing.slug) && landing.productSlugs.some((s) => brandSlugs.has(s)))
        // 브랜드 제품 비율이 높은 랜딩(맛별·종류별 비교)을 먼저 둔다.
        .map((landing) => ({ landing, share: landing.productSlugs.filter((s) => brandSlugs.has(s)).length / landing.productSlugs.length }))
        .sort((a, b) => b.share - a.share)
        .map(({ landing }) => ({
          href: compareLandingHref(landing.slug),
          title: landing.title.split(" | ")[0],
          description: `등록 제품 ${landing.productSlugs.length}종을 단백질·당류·칼로리로 비교합니다.`,
        }))
    : [];
  // 직접 넣은 링크는 4개까지, 나머지 자리는 비교 랜딩(하이뮨처럼 직접 링크가 많은 브랜드도 비교 랜딩이 보이게). 전체 8개.
  const quickLinks = [...manualLinks.slice(0, 4), ...compareLinks.filter((link) => !manualLinks.slice(0, 4).some((m) => m.href === link.href))].slice(0, 8);

  if (!brand) {
    // 예전 한글 슬러그(/brands/매일두유 등)로 수집된 URL은 ASCII 슬러그로 영구 이동한다.
    let decoded = slug;
    try {
      decoded = decodeURIComponent(slug);
    } catch {}
    const legacy = brands.find((item) => item.brand === decoded);
    if (legacy) permanentRedirect(`/brands/${brandToSlug(legacy.brand)}`);
    notFound();
  }

  const profileGroups = getBrandProfile(brand.brand, brand.items, products);
  const rankBySlug = new Map(profileGroups.flatMap((g) => g.rows.map((r) => [r.slug, `${r.proteinRank}위 / ${g.poolSize}종`] as const)));

  const brandMain = getBrandMainCategory(brand.brand, brand.items);
  // 파우더 브랜드는 1스쿱 무게가 제품마다 달라 단백질 g만으로는 비교가 안 된다. 1회 제공량과 스쿱 중 단백질 비율을 같이 보인다(12/1 전략 B).
  // 2026-12-02 Scott 승인(운영실 카드 powder-brand-cols-1202).
  const hasPowder = brand.items.some((item) => item.productType === "powder" && typeof item.servingSizeG === "number");
  const proteinShare = (item: ProductDetailProps) =>
    item.productType === "powder" && typeof item.servingSizeG === "number" && item.servingSizeG > 0 && typeof item.proteinPerServing === "number"
      ? `${Math.round((item.proteinPerServing / item.servingSizeG) * 100)}%`
      : "-";
  const mainLineNames = getMainLineNames(brand.brand, brand.items, brandMain.category);
  const powderNotes = brandMain.category === "powder" ? getPowderLineNotes(brand.brand, brand.items) : null;
  const kindNotes = powderNotes ? null : getBrandKindNotes(brand.brand, brand.items, brandMain.category);
  const rivalNotes = getPowderRivalNotes(brand.brand, products);

  const shakeItems = brand.items.filter((item) => item.productType === "shake");
  const shakeHighlights = getShakeHighlights(shakeItems);
  const shakeFlavors = [...new Set(shakeItems.map((item) => item.flavor).filter((flavor): flavor is string => Boolean(flavor)))];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
      { "@type": "ListItem", position: 2, name: "브랜드", item: "https://proteinlab.kr/brands" },
      { "@type": "ListItem", position: 3, name: brand.brand, item: `https://proteinlab.kr/brands/${slug}` },
    ],
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${brand.brand} 단백질 제품 목록`,
    numberOfItems: brand.items.length,
    itemListElement: brand.items.map((p: ProductDetailProps, i: number) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://proteinlab.kr/product/${p.slug}`,
      name: formatProductLabel(p.brand, p.name),
    })),
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <Header />

      <section
        className="w-full border-b border-t bg-[var(--hero-bg)]"
        style={{ borderColor: "var(--hero-border)" }}
      >
        <div className="mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-7">
          <nav className="mb-3 text-sm text-[var(--foreground-muted)]">
            <Link href="/brands" className="hover:text-[var(--accent)]">
              브랜드
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[var(--foreground)]">{brand.brand}</span>
          </nav>
          <h1 className="text-2xl font-bold leading-[1.25] text-[#16412D] md:text-3xl">
            {brand.total === 1 && brand.items[0]
              ? `${brandHeadingName(brand.brand)} 성분표 · ${brand.items[0].name}`
              : !ANSWER_FROZEN_BRANDS.has(brand.brand) && hasSameProteinAndSugar(brand.items)
              ? `${brandHeadingName(brand.brand)} 성분표 — ${brand.total}종 모두 단백질 ${brand.items[0].proteinPerServing}g·당류 ${brand.items[0].sugar}g`
              : mainLineNames.length >= 2 && BRAND_TITLE_SERIES[brand.brand]
              ? `${brandHeadingName(brand.brand)} ${BRAND_TITLE_SERIES[brand.brand].name} 성분표 — ${mainLineNames.join("·")} 차이`
              : mainLineNames.length >= 2
              ? `${brandHeadingName(brand.brand)} 라인업·성분표 — ${mainLineNames.join("·")} 차이`
              : `${brandHeadingName(brand.brand)}${BRAND_TITLE_LINE_NAME[brand.brand] ? ` ${BRAND_TITLE_LINE_NAME[brand.brand]}` : ""} 성분표 · 제품 ${brand.total}종 비교`}
          </h1>
          <p className="mt-2 max-w-[760px] text-sm leading-6 text-[var(--foreground-muted)] md:text-[15px]">
            {getBrandAnswer(brand.brand, brand.total, brand.items)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {manualLinks[0] ? (
              <TrackedLink
                href={manualLinks[0].href}
                trackingLabel={`${brand.brand} 라인업 보기`}
                trackingSection="brand_hero_cta"
                trackingPageType="brand"
                className="inline-flex min-h-11 min-w-[132px] items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(47,111,74,0.18)] transition-all hover:-translate-y-0.5 hover:opacity-95 md:text-sm"
              >
                라인업 보기
              </TrackedLink>
            ) : null}
            <TrackedLink
              href="/recommend"
              trackingLabel={`${brand.brand} 맞춤 추천 받기`}
              trackingSection="brand_hero_cta"
              trackingPageType="brand"
              className="inline-flex min-h-9 items-center rounded-full border border-[#d7e4d9] bg-white px-3.5 py-2 text-xs font-semibold text-[#24543d] transition-colors hover:border-[#24543d] hover:bg-[#f3faf5] md:text-sm"
            >
              맞춤 추천
            </TrackedLink>
            <TrackedLink
              href="/products"
              trackingLabel="전체 제품 보기"
              trackingSection="brand_hero_cta"
              trackingPageType="brand"
              className="inline-flex min-h-9 items-center rounded-full border border-[#d7e4d9] bg-white px-3.5 py-2 text-xs font-semibold text-[#24543d] transition-colors hover:border-[#24543d] hover:bg-[#f3faf5] md:text-sm"
            >
              전체 제품 보기
            </TrackedLink>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 pb-12 pt-6 md:px-6">
        {/* 브랜드명만 검색한 사람에게 라인 차이를 첫 화면에서 답한다(2026-11-11, '테이크핏' 단독 검색 클릭 30일 120→1). */}
        <div className="mb-6">
          <BrandLineupGlance brand={brand.brand} items={brand.items} mainCategory={brandMain.category} />
        </div>
        {/* 라인이 2개 이상인 브랜드는 요약 대신 구매 칸 아래에 '제품 종류' 칸을 둔다(구매 버튼이 밀리지 않게, 2026-12-23). */}
        {kindNotes ? null : (
          <section className="rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] p-5">
            <h2 className="text-base font-semibold text-[var(--foreground)]">{powderNotes ? `${brand.brand} 파우더 라인 차이` : "브랜드 요약"}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              카테고리:{" "}
              {brand.categories.map((category) => getCategoryLabel(category as FullCatalogProductCategory)).join(", ")} / 총
              제품 수: {brand.total}개
            </p>
            {powderNotes ? (
              <>
                {powderNotes.pairs.map((pair) => (
                  <p key={pair} className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{pair}</p>
                ))}
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--foreground-muted)]">
                  {powderNotes.rows.map((row) => (
                    <li key={row.name}>
                      <strong className="font-semibold text-[var(--foreground)]">{row.name}</strong>: {row.text}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                제품 수가 많은 브랜드일수록 라인별 포지션 차이가 큽니다. 제품 목록만 보기보다 라인업
                가이드와 대표 비교 페이지를 같이 보면 후보를 더 빨리 좁힐 수 있습니다.
              </p>
            )}
          </section>
        )}

        {/* 브랜드 페이지는 구매 버튼이 3.5~4.8화면 아래 제품 목록에만 있었다(2026-10-28). 단백질 많은 순 대표 3개를 요약 바로 아래에 둔다. */}
        <div className="mt-6">
          <GuideBuySection
            slugs={brand.items.slice().sort((a: ProductDetailProps, b: ProductDetailProps) => Number(a.powderType === "gainer") - Number(b.powderType === "gainer") || b.proteinPerServing - a.proteinPerServing).map((p: ProductDetailProps) => p.slug)}
            variant="top"
            title={`${brand.brand} 대표 제품 가격 보기`}
            caption={`이 브랜드 제품 중 1회 단백질이 많은 순서입니다(${brand.items.some((item: ProductDetailProps) => item.powderType === "gainer") ? "체중 증가용 게이너는 뒤에 둠, " : ""}쿠팡 판매 확인된 제품만).`}
          />
        </div>

        {kindNotes ? (
          <section className="mt-6 rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] p-5">
            <h2 className="text-base font-semibold text-[var(--foreground)]">{brand.brand} 제품 종류</h2>
            {kindNotes.groups.map((group) => (
              <div key={group.category} className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                <p>
                  {group.label} {group.count}종
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  {group.lines.map((line) => (
                    <li key={line.name}>
                      <strong className="font-semibold text-[var(--foreground)]">{line.name}</strong>
                      {line.members.length > 0 ? `(${line.members.join("·")})` : ""}{line.count > 1 ? ` ${line.count}종` : ""}: {line.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ) : null}

        {rivalNotes.length > 0 ? (
          <section className="mt-6 rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] p-5">
            <h2 className="text-base font-semibold text-[var(--foreground)]">{brand.brand} vs 다른 브랜드 {rivalNotes[0].kind} 비교</h2>
            {rivalNotes.map((note) => (
              <div key={note.title} className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
                <h3 className="font-semibold text-[var(--foreground)]">{note.title}</h3>
                <p>
                  {note.text}{" "}
                  <Link href={`/brands/${brandToSlug(note.otherBrand)}`} className="underline underline-offset-2 hover:text-[var(--accent)]">
                    {note.otherBrand} 제품 보기
                  </Link>
                </p>
              </div>
            ))}
          </section>
        ) : null}

        {/* 제품 1개뿐인 브랜드: 성분이 비슷한 다른 브랜드 5종을 같은 페이지에서 비교(2026-11-13, 백로그 #14). */}
        {brand.total === 1 && brand.items[0] ? (
          <div className="mt-6">
            <BrandAlternatives product={brand.items[0]} all={products} />
          </div>
        ) : null}

        {profileGroups.length > 0 ? (
          <section className="mt-6 rounded-2xl border border-[#e8e6e3] bg-white p-5">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#1F5A3D]">ProteinLab 분석</p>
            <h2 className="mt-0.5 text-lg font-bold text-[var(--foreground)]">수치로 보는 {brand.brand}</h2>
            <p className="mt-1 text-sm text-[var(--foreground-muted)]">1회 제공량(1병·1개) 기준이며, 순위는 ProteinLab에 등록된 같은 카테고리 제품 안에서의 순위입니다.</p>
            {profileGroups.map((group) => (
              <div key={group.kind} className="mt-5">
                <h3 className="text-base font-semibold text-[var(--foreground)]">{group.kindLabel} · {group.rows.length}종</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{group.summary}</p>
              </div>
            ))}
          </section>
        ) : null}

        {quickLinks.length > 0 ? (
          <section className="mt-6">
            <div className="mb-4 space-y-1">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                이 브랜드에서 먼저 보면 좋은 페이지
              </h2>
              <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                브랜드 검색으로 들어왔다면 제품 목록보다 라인업 차이와 대표 비교 페이지를 먼저 읽는
                편이 선택이 더 빠릅니다.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {quickLinks.map((link) => (
                <TrackedLink
                  key={link.href}
                  href={link.href}
                  trackingLabel={link.title}
                  trackingSection="brand_quick_links"
                  trackingPageType="brand"
                  className="rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] p-5 transition-colors hover:bg-[var(--accent-light)]"
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{link.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                    {link.description}
                  </p>
                </TrackedLink>
              ))}
            </div>
          </section>
        ) : null}

        {shakeItems.length >= 2 ? (
          <section className="mt-8 rounded-3xl border border-[#dce9df] bg-[#f5faf6] p-5 md:p-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                {brand.brand} 단백질 쉐이크 빠른 선택
              </h2>
              <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                등록된 {shakeItems.length}종 중 고단백·저당·저칼로리 기준의 대표 제품입니다. 수치는 1회 섭취량 기준이며, 제품 상세에서 성분표와 구매 링크를 함께 확인할 수 있습니다.
              </p>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {shakeHighlights.map(({ label, description, display, product }) => (
                <Link
                  key={`${label}-${product.slug}`}
                  href={`/product/${product.slug}`}
                  className="rounded-2xl border border-[#dce9df] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#8eb79a] hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#e5f3e8] px-2.5 py-1 text-xs font-bold text-[#24543d]">{label}</span>
                    <strong className="text-sm text-[var(--accent)]">{display}</strong>
                  </div>
                  <p className="mt-3 font-semibold leading-6 text-[var(--foreground)]">{product.name}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--foreground-muted)]">{description}</p>
                </Link>
              ))}
            </div>
            {shakeFlavors.length > 0 ? (
              <div className="mt-5 border-t border-[#dce9df] pt-4">
                <p className="text-xs font-semibold text-[#356149]">등록된 맛 {shakeFlavors.length}가지</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {shakeFlavors.map((flavor) => (
                    <span key={flavor} className="rounded-full border border-[#d7e4d9] bg-white px-3 py-1.5 text-xs text-[var(--foreground-muted)]">
                      {flavor}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="mt-8">
          <div className="mb-4 space-y-1">
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              {shakeItems.length >= 2 ? `${brand.brand} 쉐이크 성분 비교표` : "성분 비교표"}
            </h2>
            <p className="text-sm leading-6 text-[var(--foreground-muted)]">
              {hasPowder
                ? `${brand.brand} 제품 전체를 단백질·칼로리·당류와 1회 제공량(스쿱 무게) 중 단백질 비율로 비교합니다.`
                : `${brand.brand} 제품 전체를 단백질·칼로리·당류 기준으로 한눈에 비교합니다.`}
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#e8e6e3]">
            <table className="min-w-full border-collapse text-left text-sm [&_td:not(:first-child)]:whitespace-nowrap [&_th]:whitespace-nowrap">
              <thead className="bg-[#f7f4ee]">
                <tr>
                  <th className="min-w-[9rem] px-4 py-3 font-semibold text-[var(--foreground)]">제품명</th>
                  <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">단백질</th>
                  {hasPowder ? (
                    <>
                      <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">1회 제공량</th>
                      <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">스쿱 중 단백질</th>
                    </>
                  ) : null}
                  <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">칼로리</th>
                  <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">당류</th>
                  <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">용량</th>
                  <th className="px-3 py-3 text-right font-semibold text-[var(--foreground)]">단백질 순위</th>
                </tr>
              </thead>
              <tbody>
                {brand.items
                  .slice()
                  .sort((a: ProductDetailProps, b: ProductDetailProps) => Number(isPer100g(a)) - Number(isPer100g(b)) || b.proteinPerServing - a.proteinPerServing)
                  .map((p: ProductDetailProps) => (
                    <tr key={p.slug} className="border-t border-[#e8e6e3] hover:bg-[#fdfaf5]">
                      <td className="px-4 py-3">
                        <Link href={`/product/${p.slug}`} className="font-medium text-[var(--foreground)] hover:text-[var(--accent)] hover:underline">
                          {p.name}
                        </Link>
                        {isPer100g(p) ? <span className="ml-1 text-xs text-[var(--foreground-muted)]">(100g당)</span> : null}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-[var(--accent)]">{p.proteinPerServing}g</td>
                      {hasPowder ? (
                        <>
                          <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">
                            {p.productType === "powder" && typeof p.servingSizeG === "number" ? `${p.servingSizeG}g` : "-"}
                          </td>
                          <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">{proteinShare(p)}</td>
                        </>
                      ) : null}
                      <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">{p.calories != null ? `${p.calories}kcal` : "-"}</td>
                      <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">{p.sugar != null ? `${p.sugar}g` : "-"}</td>
                      <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">{p.capacity ?? "-"}</td>
                      <td className="px-3 py-3 text-right text-[var(--foreground-muted)]">{rankBySlug.get(p.slug) ?? "-"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 space-y-1">
            <h2 className="text-lg font-bold text-[var(--foreground)]">제품 목록</h2>
            <p className="text-sm leading-6 text-[var(--foreground-muted)]">
              브랜드 안에서 실제로 어떤 제품이 있는지 먼저 훑고, 마음에 드는 후보가 생기면 제품
              상세로 바로 넘어가면 됩니다.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3">
            {brand.items.map((product) => (
              <ProductCard key={product.slug} {...product} purchaseLinkCategory="ranking" />
            ))}
          </div>
        </section>
        <CommercialAdSection pageType="feed" className="mt-6" />
      </main>

      <Footer />
    </div>
  );
}
