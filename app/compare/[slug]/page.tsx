import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CommercialAdSection from "../../components/CommercialAdSection";
import AffiliateDisclosure from "../../components/AffiliateDisclosure";
import ProductCard from "../../components/ProductCard";
import TrackedCoupangLink from "../../components/TrackedCoupangLink";
import TrackedLink from "../../components/TrackedLink";
import { getCompareLandingBySlug, getAllCompareLandingStaticSlugs } from "../../data/compareLandings";
import { resolveLandingCopy } from "../../lib/compareLandingCopy";
import { buildCompareFaqs } from "../../lib/compareLandingFaq";
import { compareBuyRowTestOffSlugs, compareCanonicalOverrides, compareNoindexSlugs } from "../../data/compareCanonicalOverrides";
import { formatProductLabel } from "../../lib/productLabel";
import { getGuideAnswer, introHasNumber } from "../../lib/guideAnswer";
import { getCoupangRedirectHref } from "../../lib/purchaseLinks";
import { getProductImageUrl } from "../../lib/productImage";
import Image from "next/image";
import HomePopularList from "../../components/HomePopularList";
import { getComparePicks, getSameTypeTop } from "../../lib/comparePicks";
import type { CoupangLinkCategory } from "../../lib/purchaseLinks";
import HeroRankList, { type HeroRankListConfig } from "../../components/HeroRankList";
import { getAllProducts } from "../../data/products";
import type { ProductDetailProps } from "../../data/products";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// 검색어 답을 첫 화면에(2026-11-07): '프로티원' 검색 방문자가 5가지 맛을 바로 보도록 두 제품 카드 대신 사진 순위 목록.
const heroRankLists: Record<string, HeroRankListConfig> = {
  "proteone-vs-itthefit-shake": {
    label: "프로티원 쉐이크 5가지 맛 · 단백질 많은 순",
    slugs: [
      "proteone-proteinshake-choco-40",
      "proteone-proteinshake-coffee-40",
      "proteone-proteinshake-strawberry-40",
      "proteone-proteinshake-black-sesame-40",
      "proteone-proteinshake-grain-40",
    ],
    moreHref: "#compare-summary",
    moreLabel: "잇더핏과 성분 비교 보기 ↓",
  },
};

const priorityConversionPlans: Record<string, { contentId: string; conclusion: string }> = {
  "proteone-vs-itthefit-shake": {
    contentId: "plv3:landing:compare:proteone-vs-itthefit-shake",
    conclusion: "프로티원 단백질 쉐이크는 40g 파우치 1회에 단백질 20~23g·당류 1~2g·108~134kcal입니다(초코·커피·딸기·흑임자·곡물 5개 맛, 성분표 기준). 단백질은 초코맛 23g이 가장 많고, 열량은 커피맛 108kcal가 가장 낮습니다. 잇더핏 더블초코(21.3g·당류 0.6g·122kcal)와 비교하면 단백질은 프로티원 초코·커피가 많고, 당류는 잇더핏이 낮습니다.",
  },
  "takefit-vs-hymune-drink": {
    contentId: "plv3:landing:compare:takefit-vs-hymune-drink",
    conclusion: "운동 후 보충과 일상 보완은 기준이 다릅니다. 단백질 함량과 당류, 칼로리를 표에서 나란히 확인한 뒤 선택하세요.",
  },
  "takefit-vs-himune-drink": {
    contentId: "plv3:landing:compare:takefit-vs-hymune-drink",
    conclusion: "운동 후 보충과 일상 보완은 기준이 다릅니다. 단백질 함량과 당류, 칼로리를 표에서 나란히 확인한 뒤 선택하세요.",
  },
  "newcare-vs-sellex-drink": {
    contentId: "plv3:landing:compare:newcare-vs-sellex-drink",
    conclusion: "식사 보완 목적이라면 총 영양과 섭취 상황을, 단백질 보충 목적이라면 단백질과 당류를 우선해 비교하는 것이 좋습니다.",
  },
  "takefit-max-vs-takefit-monster": {
    contentId: "plv3:landing:compare:takefit-max-vs-takefit-monster",
    conclusion: "같은 브랜드라도 단백질 구간과 열량이 다릅니다. 하루 섭취량과 운동 목적에 맞춰 비교표에서 차이를 확인하세요.",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  drink: "단백질 음료",
  bar: "단백질 바",
  shake: "단백질 쉐이크",
  yogurt: "요거트(200g 이하)",
  soymilk: "두유",
  powder: "단백질 파우더",
  chicken: "닭가슴살",
  snack: "단백질 과자·시리얼",
};

type CompareMetric = {
  id: string;
  label: string;
  direction: "higher" | "lower";
  getValue: (product: ProductDetailProps) => number | null;
  format: (value: number) => string;
  threshold: number;
  reason: string;
};

type DifferenceCard = {
  id: string;
  label: string;
  winnerName: string;
  winnerValue: string;
  comparisonText: string;
  deltaText: string;
  reason: string;
  direction: "higher" | "lower";
  score: number;
};

const compareMetrics: CompareMetric[] = [
  {
    id: "protein",
    label: "단백질",
    direction: "higher",
    getValue: (product) => product.proteinPerServing ?? null,
    format: (value) => `${fmt(value)}g`,
    threshold: 2,
    reason: "운동 후 보충이나 포만감 기준에서 먼저 보는 수치입니다.",
  },
  {
    id: "sugar",
    label: "당류",
    direction: "lower",
    getValue: (product) => product.sugar ?? null,
    format: (value) => `${fmt(value)}g`,
    threshold: 1,
    reason: "저당 설계나 야간 섭취 기준에서 차이를 크게 만듭니다.",
  },
  {
    id: "calories",
    label: "칼로리",
    direction: "lower",
    getValue: (product) => product.calories ?? null,
    format: (value) => `${fmt(value)}kcal`,
    threshold: 15,
    reason: "다이어트나 간식 대체 목적이면 총열량 차이를 함께 봐야 합니다.",
  },
  {
    id: "density",
    label: "단백질 밀도",
    direction: "higher",
    // 데이터의 density 문자열은 카테고리마다 단위(100kcal·100mL·100g)가 달라 표시 단위와 맞게 직접 계산한다.
    getValue: (product) =>
      product.proteinPerServing != null && product.calories != null && product.calories > 0
        ? Number(((product.proteinPerServing / product.calories) * 100).toFixed(1))
        : null,
    format: (value) => `${value.toFixed(1)}g/100kcal`,
    threshold: 0.8,
    reason: "같은 열량(100kcal)에 단백질이 얼마나 들어 있는지 보여줍니다.",
  },
  {
    id: "bcaa",
    label: "BCAA",
    direction: "higher",
    getValue: (product) => {
      const raw = product.nutritionPerBottle?.bcaaMg ?? product.bcaa;
      if (typeof raw === "number") return raw;
      if (typeof raw === "string") {
        const parsed = Number.parseFloat(raw.replace(/[^\d.]/g, ""));
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    },
    format: (value) => `${Math.round(value).toLocaleString("ko-KR")}mg`,
    threshold: 500,
    reason: "운동 보충 목적에서 참고할 수 있는 보조 지표입니다.",
  },
];

type SpecRow = {
  label: string;
  unit: string;
  better: "higher" | "lower" | null;
  value: (p: ProductDetailProps) => number | undefined;
};

// 데이터의 null(성분표에 그 줄이 없음, 예: 시니어 분말 당류)은 undefined로 바꿔 "-"로 보인다. 0g으로 보이면 안 된다.
const SPEC_ROWS: SpecRow[] = [
  { label: "단백질", unit: "g", better: "higher", value: (p) => p.proteinPerServing ?? undefined },
  { label: "칼로리", unit: "kcal", better: "lower", value: (p) => p.calories ?? undefined },
  { label: "당류", unit: "g", better: "lower", value: (p) => p.sugar ?? undefined },
  { label: "지방", unit: "g", better: "lower", value: (p) => p.fat ?? undefined },
  { label: "나트륨", unit: "mg", better: "lower", value: (p) => p.sodium ?? undefined },
];

/** 용량이 10% 넘게 다르거나 g과 mL이 섞였는지. 파우더는 용량이 통 크기라(수치는 1회분) 따지지 않는다. */
function getSizeMix(products: ProductDetailProps[]): { differs: boolean; per100Unit: string | null } {
  if (products.length < 2 || products.some((p) => p.productType === "powder")) return { differs: false, per100Unit: null };
  const sizes = products.map((p) => parseSize(p.capacity));
  if (sizes.some((s) => s === null)) return { differs: false, per100Unit: null };
  const amounts = sizes.map((s) => s!.amount);
  const units = new Set(sizes.map((s) => s!.unit));
  const differs = units.size > 1 || Math.max(...amounts) > Math.min(...amounts) * 1.1;
  const sameType = products.every((p) => p.productType === products[0].productType);
  return { differs, per100Unit: differs && sameType ? (units.size > 1 ? "g·mL" : [...units][0]) : null };
}

function parseSize(capacity: string | undefined): { amount: number; unit: "g" | "mL" } | null {
  const match = String(capacity ?? "").match(/([\d.]+)\s*(kg|g|ml|l)/i);
  if (!match) return null;
  const unit = match[2].toLowerCase();
  return { amount: Number(match[1]) * (unit === "kg" || unit === "l" ? 1000 : 1), unit: unit.endsWith("l") ? "mL" : "g" };
}

const per100 = (value: number | undefined, p: ProductDetailProps) => {
  const size = parseSize(p.capacity);
  return value === undefined || !size ? undefined : Math.round((value / size.amount) * 1000) / 10;
};

const fmt = (n: number) => `${Math.round(n * 10) / 10}`;

// 괄호 등 뒤에 붙은 기호는 건너뛰고 마지막 한글 글자의 받침으로 판정한다.
const hasBatchim = (text: string) => {
  const syllables = text.match(/[가-힣]/g);
  if (!syllables) return false;
  const code = syllables[syllables.length - 1].charCodeAt(0) - 0xac00;
  return code % 28 !== 0;
};

/** 두 제품의 실제 수치 차이를 한 문장씩 이어 붙인 결론 (수치가 없거나 같으면 생략) */
function buildVerdict(products: ProductDetailProps[]): string | null {
  if (products.length !== 2) return null;
  const [a, b] = products;
  const parts: string[] = [];
  for (const row of SPEC_ROWS.slice(0, 3)) {
    const av = row.value(a);
    const bv = row.value(b);
    if (av === undefined || bv === undefined || av === bv) continue;
    const diff = fmt(Math.abs(av - bv));
    const aWins = row.better === "higher" ? av > bv : av < bv;
    const winner = aWins ? a : b;
    const word = row.better === "higher" ? "더 많고" : "더 낮고";
    const name = formatProductLabel(winner.brand, winner.name);
    const topic = `${row.label}${hasBatchim(row.label) ? "은" : "는"}`;
    parts.push(`${topic} ${name}${hasBatchim(name) ? "이" : "가"} ${diff}${row.unit} ${word}`);
  }
  if (parts.length === 0) return null;
  const last = parts.length - 1;
  parts[last] = parts[last].replace(/더 많고$/, "더 많습니다").replace(/더 낮고$/, "더 낮습니다");
  return `${parts.join(", ")}.`;
}

function buildDifferenceCards(products: ProductDetailProps[]): DifferenceCard[] {
  if (products.length < 2) return [];
  const pair = products.slice(0, 2);

  return compareMetrics
    .flatMap((metric) => {
      const values = pair.map((product) => metric.getValue(product));
      if (values.some((value) => value == null)) return [];

      const [left, right] = values as [number, number];
      const delta = Math.abs(left - right);
      if (delta < metric.threshold || left === right) return [];

      const winnerIndex =
        metric.direction === "higher"
          ? left > right ? 0 : 1
          : left < right ? 0 : 1;
      const loserIndex = winnerIndex === 0 ? 1 : 0;
      const winner = pair[winnerIndex];
      const loser = pair[loserIndex];
      const winnerValue = values[winnerIndex] as number;
      const loserValue = values[loserIndex] as number;
      const deltaPrefix = metric.direction === "higher" ? "+" : "-";

      return [
        {
          id: metric.id,
          label: metric.label,
          winnerName: formatProductLabel(winner.brand, winner.name),
          winnerValue: metric.format(winnerValue),
          comparisonText: `${formatProductLabel(winner.brand, winner.name)} ${metric.format(winnerValue)} / ${formatProductLabel(loser.brand, loser.name)} ${metric.format(loserValue)}`,
          deltaText: `${deltaPrefix}${metric.format(delta)}`,
          reason: metric.reason,
          direction: metric.direction,
          score: compareMetrics.length - compareMetrics.findIndex((item) => item.id === metric.id) + delta / Math.max(metric.threshold, 1),
        },
      ];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

/** 첫 두 제품의 1회 기준 단백질·당류·칼로리(성분표 데이터)로 메타 제목 꼬리말과 설명 첫 문장을 만든다. 수치가 빠지면 null. */
function buildNumericMeta(productSlugs: string[]): { titleSuffix: string; descriptionLead: string } | null {
  const allProducts = getAllProducts();
  // 2026-12-07: 맛별·라인업 비교(3개 이상)는 첫 두 제품 수치만 붙으면 전체 범위처럼 읽혀(잇더핏 9종인데 "21.3g·21.9g, 122·135kcal")
  // 전체 제품의 범위를 붙인다.
  if (productSlugs.length >= 3) {
    const items = productSlugs
      .map((productSlug) => allProducts.find((item) => item.slug === productSlug))
      .filter((item): item is NonNullable<typeof item> => item != null && item.proteinPerServing != null && item.calories != null);
    if (items.length < 3) return null;
    // 용량이 섞인 라인(요즘 그릭요거트 컵·대용량 통 등)은 범위가 8~96g처럼 넓어져 오히려 헷갈리므로 붙이지 않는다.
    const proteins = items.map((p) => p.proteinPerServing as number);
    if (Math.max(...proteins) > Math.min(...proteins) * 3) return null;
    const range = (values: number[], unit: string) => {
      const lo = Math.min(...values);
      const hi = Math.max(...values);
      return lo === hi ? `${fmt(lo)}${unit}` : `${fmt(lo)}~${fmt(hi)}${unit}`;
    };
    const sugars = items.map((p) => p.sugar).filter((v): v is number => v != null);
    const protein = range(items.map((p) => p.proteinPerServing as number), "g");
    const kcal = range(items.map((p) => p.calories as number), "kcal");
    const sugar = sugars.length === items.length ? range(sugars, "g") : null;
    return {
      titleSuffix: `${items.length}종 단백질 ${protein}${sugar ? `·당류 ${sugar}` : ""}·${kcal}`,
      descriptionLead: `${items.length}종은 1회 기준 단백질 ${protein}${sugar ? `·당류 ${sugar}` : ""}·${kcal}입니다(성분표 기준).`,
    };
  }
  const pair = productSlugs
    .slice(0, 2)
    .map((productSlug) => allProducts.find((item) => item.slug === productSlug))
    .filter((item): item is NonNullable<typeof item> => item != null);
  if (pair.length !== 2) return null;
  if (pair.some((p) => p.proteinPerServing == null || p.calories == null)) return null;
  const [a, b] = pair;
  const facts = (p: ProductDetailProps) =>
    [`단백질 ${fmt(p.proteinPerServing as number)}g`, p.sugar != null ? `당류 ${fmt(p.sugar)}g` : null, `${fmt(p.calories as number)}kcal`]
      .filter(Boolean)
      .join("·");
  // 이름이 용량으로 끝나면 단위 읽는 소리로 조사를 고른다(150g=그램은, 250mL=밀리리터는).
  const label = (p: ProductDetailProps) => {
    const name = formatProductLabel(p.brand, p.name);
    const particle = /\d\s*(g|kg|kcal)$/i.test(name)
      ? "은"
      : /\d\s*(ml|l)$/i.test(name)
        ? "는"
        : hasBatchim(name)
          ? "은"
          : "는";
    return `${name}${particle}`;
  };
  return {
    titleSuffix: `단백질 ${fmt(a.proteinPerServing as number)}g·${fmt(b.proteinPerServing as number)}g, ${fmt(a.calories as number)}·${fmt(b.calories as number)}kcal`,
    descriptionLead: `${label(a)} ${facts(a)}, ${label(b)} ${facts(b)}입니다(성분표 기준).`,
  };
}

export async function generateStaticParams() {
  return getAllCompareLandingStaticSlugs().map((slug) => ({ slug }));
}

// 같은 브랜드 조합을 더 깊은 콘텐츠(FAQ·섹션)로 이미 다루는 /guides/product-selection-comparison
// 페이지가 있는 경우, 검색엔진에 중복 콘텐츠로 잡히지 않도록 그쪽을 canonical로 지정한다.
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const landing = getCompareLandingBySlug(slug);

  if (!landing) {
    return { title: "비교 페이지를 찾을 수 없음 | ProteinLab" };
  }

  const canonical = compareCanonicalOverrides[landing.slug] ?? `https://proteinlab.kr/compare/${landing.slug}`;
  // 각 랜딩 제목과 설명 자체에 비교 대상·핵심 수치·검색 의도가 이미 들어 있다.
  // 공통 문구를 덧붙이면 모바일 검색결과에서 핵심 제품명이 잘리고 설명도 반복된다.
  // 2026-11-13: 숫자가 하나도 없는 제목·설명(예: "닥터유 vs 베노프 프로틴바 비교", "…기준으로 비교합니다.")만
  // 첫 두 제품의 성분표 수치를 붙인다(네이버 30일: 이런 비교 페이지가 노출 1,000회대에 클릭 1% 미만).
  const numeric = buildNumericMeta(landing.productSlugs);
  const title = numeric && !/\d/.test(landing.title) ? `${landing.title} — ${numeric.titleSuffix}` : landing.title;
  const description =
    numeric && !/\d/.test(landing.description) ? `${numeric.descriptionLead} ${landing.description}` : landing.description;
  return {
    title,
    description,
    alternates: { canonical },
    ...(compareNoindexSlugs.has(landing.slug) ? { robots: { index: false, follow: true } } : {}),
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

export default async function CompareLandingPage({ params }: PageProps) {
  const { slug } = await params;
  const landing = getCompareLandingBySlug(slug);
  if (!landing) notFound();

  const allProducts = getAllProducts();
  const products = landing.productSlugs
    .map((productSlug) => allProducts.find((item) => item.slug === productSlug))
    .filter((item): item is NonNullable<typeof item> => item != null);

  const landingCopy = resolveLandingCopy(landing, products);
  const faqs = [...buildCompareFaqs(landing.title, landingCopy.intro, products, allProducts), ...(landing.faq ?? [])];
  const compareHref = `/compare?slugs=${landing.productSlugs.join(",")}`;
  const conversionPlan = priorityConversionPlans[landing.slug];
  const differenceCards = buildDifferenceCards(products);
  const builtVerdict = buildVerdict(products);
  const verdict = landing.verdict ?? (builtVerdict && getSizeMix(products).differs ? `1개 기준으로 ${builtVerdict}` : builtVerdict);
  // 용량이 다르면 1개 기준 수치로는 우열을 가리지 않고 100g·100mL당 줄에서만 강조한다.
  const sizeMix = getSizeMix(products);
  const specRows: SpecRow[] = [
    ...SPEC_ROWS.filter((row) => products.some((p) => row.value(p) !== undefined)).map((row) =>
      sizeMix.differs ? { ...row, better: null } : row,
    ),
    ...(sizeMix.per100Unit
      ? SPEC_ROWS.slice(0, 3).map((row) => ({
          ...row,
          label: `${row.label} (100${sizeMix.per100Unit}당)`,
          value: (p: ProductDetailProps) => per100(row.value(p), p),
        }))
      : []),
  ];
  // 첫 화면 카드: 두 제품 비교는 두 제품 그대로, 3개 이상은 항목별 1위 제품(없으면 앞의 두 제품).
  const picks = getComparePicks(products);
  const reasonsBySlug = new Map(picks.map((pick) => [pick.product.slug, pick.reasons]));
  const heroProducts =
    products.length > 2 && picks.length > 0
      ? [...picks.map((pick) => pick.product), ...products.filter((p) => !reasonsBySlug.has(p.slug))].slice(0, Math.max(2, picks.length))
      : products.slice(0, 2);
  const sameTypeTop = getSameTypeTop(products, allProducts);
  const categoryLabel = CATEGORY_LABELS[products[0]?.productType ?? "drink"] ?? "단백질 제품";
  const topTypeLabel = sameTypeTop?.drinkType ? `${categoryLabel}(${sameTypeTop.drinkType})` : categoryLabel;
  // 첫 화면 한 줄 답(2026-11-15, ChatGPT 랜딩 160 중 20이 비교 랜딩, 102개 중 19개가 첫 문장에 수치 없음).
  const introText = conversionPlan?.conclusion ?? landing.description;
  const compareAnswer = introHasNumber(introText) ? "" : getGuideAnswer(products.map((p) => p.slug));
  // 메타 canonical과 같은 값을 쓴다(가이드로 대표 주소를 넘긴 비교 페이지가 JSON-LD에서만 자기 주소를 말하던 불일치, 2026-10-23).
  const canonical = compareCanonicalOverrides[landing.slug] ?? `https://proteinlab.kr/compare/${landing.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ProteinLab", item: "https://proteinlab.kr/" },
        { "@type": "ListItem", position: 2, name: "제품 비교", item: "https://proteinlab.kr/compare" },
        { "@type": "ListItem", position: 3, name: landing.title, item: canonical },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: landing.title,
      description: landing.description,
      url: canonical,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: landing.title,
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `https://proteinlab.kr/product/${p.slug}`,
        name: formatProductLabel(p.brand, p.name),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {jsonLd.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />
      ))}
      <Header />

      <section
        className="w-full border-b border-t bg-[var(--hero-bg)]"
        style={{ borderColor: "var(--hero-border)" }}
      >
        <div className="mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-7">
          <nav className="mb-3 text-sm text-[var(--foreground-muted)]">
            <Link href="/compare" className="hover:text-[var(--accent)]">
              제품 비교
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[var(--foreground)]">{landing.title}</span>
          </nav>
          <h1 className="text-2xl font-bold leading-[1.25] text-[#16412D] md:text-3xl">
            {landing.title}
          </h1>
          {heroRankLists[landing.slug] ? (
            <HeroRankList config={heroRankLists[landing.slug]} contentId={`compare_hero_rank:${landing.slug}`} />
          ) : products.length >= 2 ? (
            <>
              {/* 수수료 고지는 첫 구매 버튼보다 먼저 보인다. */}
              <AffiliateDisclosure className="mb-0 mt-2" />
              {/* 비교 랜딩은 제품 사진이 먼저 보여야 한다: 제목 바로 아래 두 제품 사진과 쿠팡 가격 버튼(신규 방문자 대부분이 모바일로 이 페이지에 바로 들어온다). */}
              <div className={`mt-3 grid gap-2 ${heroProducts.length > 2 ? "max-w-[840px] grid-cols-3" : "max-w-[560px] grid-cols-2"}`}>
                {heroProducts.map((product) => {
                  const href = getCoupangRedirectHref(product.coupangUrl, product.productType ?? null, product.slug);
                  const image = getProductImageUrl(product.slug);
                  return (
                    <div key={product.slug} className="flex flex-col rounded-xl border border-[#e3ebe5] bg-white p-2">
                      <a href={`/product/${product.slug}`} className="flex h-28 items-center justify-center overflow-hidden rounded-lg bg-white md:h-36">
                        {image ? <Image src={image} alt={formatProductLabel(product.brand, product.name)} width={200} height={144} priority className="h-full w-full object-contain" /> : null}
                      </a>
                      <a href={`/product/${product.slug}`} className={`mt-1.5 text-xs font-semibold text-[#24543d] hover:underline ${heroProducts.length > 2 ? "line-clamp-4 break-keep leading-4" : "line-clamp-2 min-h-[2.5rem] leading-5"}`}>
                        {heroProducts.length > 2 && heroProducts.every((p) => p.brand === product.brand) ? product.name : formatProductLabel(product.brand, product.name)}
                      </a>
                      <p className="mt-1 text-[11px] leading-4 text-[#3d4d40]">
                        {[
                          product.proteinPerServing != null ? `단백질 ${fmt(product.proteinPerServing)}g` : null,
                          product.sugar != null ? `당 ${fmt(product.sugar)}g` : null,
                          product.calories != null ? `${fmt(product.calories)}kcal` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <ul className="mb-1 mt-1.5 flex flex-1 flex-col items-start gap-1">
                        {(reasonsBySlug.get(product.slug) ?? []).map((reason) => (
                          <li key={reason} className="break-keep rounded-md bg-[#e6f2ea] px-1.5 py-0.5 text-[11px] font-bold leading-4 text-[#16412D]">
                            {reason}
                          </li>
                        ))}
                      </ul>
                      {href ? (
                        <TrackedCoupangLink
                          href={href}
                          productId={product.slug}
                          productName={formatProductLabel(product.brand, product.name)}
                          productBrand={product.brand}
                          productCategory={product.productType}
                          linkPosition="hero"
                          contentId={reasonsBySlug.has(product.slug) ? `compare_pick:${landing.slug}` : undefined}
                          className="mt-1.5 flex min-h-10 items-center justify-center rounded-lg bg-[#1F5A3D] px-2 text-xs font-bold text-white transition-colors hover:bg-[#16412D]"
                        >
                          {heroProducts.length > 2 ? "쿠팡 가격 →" : "쿠팡 가격 보기 →"}
                        </TrackedCoupangLink>
                      ) : (
                        <span className="mt-1.5 flex min-h-10 items-center justify-center rounded-lg bg-[#f1f1ef] px-2 text-xs font-semibold text-[#8a8f8b]">판매처 확인 중</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
          {compareAnswer ? (
            <p className="mt-2 max-w-[760px] break-keep text-sm font-semibold leading-6 text-[#2F3B33] md:text-[15px]">{compareAnswer}</p>
          ) : null}
          <p className="mt-2 max-w-[760px] text-sm leading-6 text-[var(--foreground-muted)] md:text-[15px]">
            {conversionPlan?.conclusion ?? `${landing.description} 비교표로 바로 들어가고 제품 상세까지 이어서 확인할 수 있게 정리했습니다.`}
          </p>
          {conversionPlan ? <p className="mt-2 text-xs text-[var(--foreground-muted)]">업데이트 {landing.slug === "proteone-vs-itthefit-shake" ? "2026-10-31" : "2026-07-15"}</p> : null}
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 pb-12 pt-6 md:px-6">
        {products.length >= 2 ? (
          <section id="compare-summary" className="mb-6 scroll-mt-20 rounded-2xl border border-[#dce8df] bg-white p-4 md:p-5" style={{ wordBreak: "keep-all" }}>
            <h2 className="text-lg font-bold leading-snug text-[var(--foreground)]">성분 한눈에 비교</h2>
            {verdict ? (
              <p className="mt-2 text-sm font-semibold leading-6 text-[#16412D] md:text-[15px]">{verdict}</p>
            ) : null}
            <div className="mt-3 overflow-x-auto">
              <table className={`w-full border-collapse text-sm ${products.length > 2 ? "min-w-[420px]" : ""}`}>
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-left">
                    <th className="w-[56px] py-2 pr-1 text-xs font-semibold text-[var(--foreground-muted)] md:w-[72px] md:pr-2">항목</th>
                    {products.map((product) => (
                      <th key={product.slug} className="px-2 py-2 align-bottom">
                        <Link
                          href={`/product/${product.slug}`}
                          className="text-sm font-semibold leading-snug text-[#24543d] hover:underline"
                        >
                          {formatProductLabel(product.brand, product.name)}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {specRows.map((row) => {
                    const values = products.map((p) => row.value(p));
                    const defined = values.filter((v): v is number => v !== undefined);
                    const best =
                      row.better && defined.length >= 2 && new Set(defined).size > 1
                        ? row.better === "higher"
                          ? Math.max(...defined)
                          : Math.min(...defined)
                        : null;
                    return (
                      <tr key={row.label} className="border-b border-[#f0eeeb]">
                        <th className="py-2.5 pr-2 text-left text-xs font-semibold text-[var(--foreground-muted)]">{row.label}</th>
                        {values.map((v, i) => (
                          <td
                            key={products[i].slug}
                            className={`px-2 py-2.5 ${best !== null && v === best ? "font-bold text-[#1B7F5B]" : "text-[var(--foreground)]"}`}
                          >
                            {v === undefined ? "-" : `${fmt(v)}${row.unit}`}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  <tr>
                    <th className="py-2.5 pr-2 text-left text-xs font-semibold text-[var(--foreground-muted)]">용량</th>
                    {products.map((p) => (
                      <td key={p.slug} className="px-2 py-2.5 text-[var(--foreground)]">{p.capacity || "-"}</td>
                    ))}
                  </tr>
                  {/* 표를 읽고 고른 제품을 바로 확인하게 한다(비교 랜딩은 첫 화면 다음 구매 버튼이 3화면 아래 '비교 대상 제품'에 있었다, 2026-10-28). */}
                  {!compareBuyRowTestOffSlugs.has(landing.slug) && (<tr>
                    <th className="py-2.5 pr-2 text-left text-xs font-semibold text-[var(--foreground-muted)]">구매</th>
                    {products.map((p) => {
                      const href = getCoupangRedirectHref(p.coupangUrl, p.productType ?? null, p.slug);
                      return (
                        <td key={p.slug} className="px-2 py-2.5">
                          {href ? (
                            <TrackedCoupangLink
                              href={href}
                              productId={p.slug}
                              productName={formatProductLabel(p.brand, p.name)}
                              productBrand={p.brand}
                              productCategory={p.productType}
                              linkPosition="spec_table"
                              className="inline-flex min-h-9 items-center whitespace-nowrap rounded-full bg-[#1F5A3D] px-3 text-xs font-bold text-white hover:bg-[#16412D]"
                            >
                              쿠팡 가격 →
                            </TrackedCoupangLink>
                          ) : (
                            <span className="text-xs text-[var(--foreground-muted)]">판매처 확인 중</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>)}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--foreground-muted)]">
              {!sizeMix.differs
                ? "1회(1개) 제공량 기준, 제품 표기 수치입니다. 초록색은 해당 항목에서 더 유리한 쪽입니다."
                : sizeMix.per100Unit
                  ? `제품마다 용량이 달라 1개 기준 수치는 우열을 표시하지 않았습니다. 초록색은 같은 양(100${sizeMix.per100Unit})으로 환산했을 때 더 유리한 쪽입니다.`
                  : "1회(1개) 제공량 기준, 제품 표기 수치입니다. 제품마다 종류와 용량이 달라 우열은 표시하지 않았습니다."}
            </p>
          </section>
        ) : null}
        {sameTypeTop ? (
          <section className="mb-6 rounded-2xl border border-[#dce8df] bg-white p-4 md:p-5" style={{ wordBreak: "keep-all" }}>
            <h2 className="text-lg font-bold leading-snug text-[var(--foreground)]">
              다른 {topTypeLabel} 중 열량 대비 단백질 상위 3개
            </h2>
            <p className="mb-3 mt-1 text-xs leading-5 text-[var(--foreground-muted)]">
              등록된 {topTypeLabel} {sameTypeTop.total}개를 100kcal당 단백질이 많은 순으로 세웠습니다. 위에서 비교한 제품은 빼고 브랜드마다 하나씩 골랐습니다.
            </p>
            <div className="max-w-[560px]">
              <HomePopularList
                products={sameTypeTop.items}
                category={(products[0].productType ?? "guide") as CoupangLinkCategory}
                source={`compare_top3:${landing.slug}`}
                linkPosition="related_product"
              />
            </div>
          </section>
        ) : null}
        {conversionPlan ? (
          <section className="mb-6 border-y border-[#dce8df] py-5">
            <h2 className="text-base font-semibold text-[var(--foreground)]">제품 상세와 전체 비교표</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {products.slice(0, 2).map((product) => (
                <TrackedLink
                  key={product.slug}
                  href={`/product/${product.slug}`}
                  trackingLabel={`${formatProductLabel(product.brand, product.name)} 상세 보기`}
                  trackingSection="compare_hero_product"
                  trackingPageType="compare_landing"
                  contentId={conversionPlan.contentId}
                  productId={product.slug}
                  linkPosition="hero"
                  ctaType="product_detail"
                  className="rounded-full border border-[#dce8df] px-4 py-2 text-sm font-semibold text-[#24543d] hover:bg-[#f6fbf7]"
                >
                  {formatProductLabel(product.brand, product.name)} 상세
                </TrackedLink>
              ))}
              <TrackedLink
                href={compareHref}
                trackingLabel="비교표 확인"
                trackingSection="compare_hero_table"
                trackingPageType="compare_landing"
                contentId={conversionPlan.contentId}
                linkPosition="hero"
                ctaType="compare"
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                비교표 확인
              </TrackedLink>
            </div>
          </section>
        ) : null}
        {differenceCards.length > 0 ? (
          <section className="mb-6 rounded-2xl border border-[#dce8df] bg-white p-4 md:p-5">
            <div className="space-y-1" style={{ wordBreak: "keep-all" }}>
              <p className="text-xs font-semibold text-[#1B7F5B]">차이 먼저 보기</p>
              <h2 className="text-lg font-bold leading-snug text-[var(--foreground)]">
                두 제품은 이 지표에서 차이가 큽니다
              </h2>
              <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                동일한 숫자 나열보다 선택에 영향을 주는 차이만 먼저 추렸습니다.
                {sizeMix.differs ? ` 1개 기준 수치이고 용량은 ${products[0].capacity}, ${products[1].capacity}로 다릅니다.` : ""}
              </p>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {differenceCards.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#e7eee9] bg-[#f8fbf8] p-4"
                  style={{ wordBreak: "keep-all" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[var(--foreground-muted)]">{item.label}</p>
                      <p className="mt-1 text-xl font-bold leading-tight text-[#16412D]">{item.winnerValue}</p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
                      style={{
                        background: item.direction === "higher" ? "#16412D" : "#F3EFE6",
                        color: item.direction === "higher" ? "#fff" : "#16412D",
                      }}
                    >
                      {item.deltaText}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-5 text-[var(--foreground)]">
                    {item.winnerName}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--foreground-muted)]">
                    {item.comparisonText}
                  </p>
                  <p className="mt-3 border-t border-[#e0ebe4] pt-3 text-xs leading-5 text-[var(--foreground-muted)]">
                    {item.reason}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
        <section className="rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">비교 포인트</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{landingCopy.intro}</p>
          <ul className="mt-4 space-y-2">
            {landingCopy.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-sm leading-6 text-[var(--foreground-muted)]">
                <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <TrackedLink
            href={compareHref}
            trackingLabel="비교표 바로 보기"
            trackingSection="compare_point_table"
            trackingPageType="compare_landing"
            contentId={conversionPlan?.contentId}
            linkPosition="mid_content"
            ctaType="compare"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            비교표 바로 보기
          </TrackedLink>
        </section>

        <section className="mt-8">
          <div className="mb-4 space-y-1">
            <h2 className="text-lg font-bold text-[var(--foreground)]">비교 대상 제품</h2>
            <p className="text-sm leading-6 text-[var(--foreground-muted)]">
              제품 상세를 보거나 비교표에서 수치를 바로 나란히 확인할 수 있습니다.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.slug}
                {...product}
                purchaseLinkCategory="ranking"
                cardVariant="related"
              />
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-[var(--foreground)]">자주 묻는 질문</h2>
          <div className="space-y-3">
            {faqs.map((item) => (
              <div key={item.question} className="rounded-2xl border border-[#e8e6e3] bg-[#FFFDF8] px-5 py-4" style={{ wordBreak: "keep-all" }}>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Q. {item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {landing.relatedLinks.length > 0 ? (
          <section className="mt-8 rounded-2xl border border-[#e8e6e3] bg-white p-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[var(--foreground)]">비교 전후로 같이 보면 좋은 페이지</h2>
              <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                이 비교만 보고 끝내지 않고 브랜드 허브, 주제 허브, 랭킹까지 이어서 보면 후보를 더 빨리 좁힐 수 있습니다.
              </p>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {landing.relatedLinks.map((item) => (
                <TrackedLink
                  key={item.href}
                  href={item.href}
                  trackingLabel={item.title}
                  trackingSection="compare_related_links"
                  trackingPageType="compare_landing"
                  contentId={conversionPlan?.contentId}
                  linkPosition="bottom_cta"
                  ctaType="related_products"
                  className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 transition-colors hover:bg-white"
                >
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.description}</p>
                </TrackedLink>
              ))}
            </div>
          </section>
        ) : null}
        <CommercialAdSection pageType="compare" className="mt-6" />
      </main>

      <Footer />
    </div>
  );
}
