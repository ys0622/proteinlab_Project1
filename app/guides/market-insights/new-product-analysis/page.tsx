import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideBuySection from "@/app/components/GuideBuySection";
import { buildGuideJsonLd } from "@/app/lib/guideJsonLd";
import { isComparableServing } from "@/app/lib/servingScope";
import type { ProductDetailProps } from "@/app/data/products";
import newProductsRaw from "@/app/data/newProducts.json";
import drinkData from "@/app/data/drinkProductsData.json";
import barData from "@/app/data/barProductsData.json";
import shakeData from "@/app/data/shakeProductsData.json";
import yogurtData from "@/app/data/yogurtProductsData.json";
import soymilkData from "@/app/data/soymilkProductsData.json";
import powderData from "@/app/data/powderProductsData.json";
import chickenData from "@/app/data/chickenProductsData.json";
import snackData from "@/app/data/snackProductsData.json";

// 2026-12-08: 최근 등록 제품 표는 newProducts.json(등록일)과 제품 데이터에서 계산한다(손으로 쓴 8월 표가 낡아서).
type RecentItem = { slug: string; brand?: string; name: string; proteinPerServing?: number | null; sugar?: number | null };
const RECENT_WINDOW_DAYS = 30;
// 카테고리 제품의 절반 넘게 기간 안에 등록됐으면 새 카테고리 개설이라 "신제품" 줄에서 뺀다(12/3~4 닭가슴살·과자).
const NEW_CATEGORY_SHARE = 0.5;
const recentCategories: { label: string; href: string; items: RecentItem[] }[] = [
  { label: "단백질 음료", href: "/drinks", items: drinkData as RecentItem[] },
  { label: "단백질 쉐이크", href: "/shake", items: shakeData as RecentItem[] },
  { label: "그릭·프로틴 요거트", href: "/yogurt", items: yogurtData as RecentItem[] },
  { label: "단백질 바", href: "/bars", items: barData as RecentItem[] },
  { label: "고단백 두유", href: "/soymilk", items: soymilkData as RecentItem[] },
  { label: "단백질 파우더", href: "/powder", items: powderData as RecentItem[] },
  { label: "닭가슴살", href: "/chicken", items: chickenData as RecentItem[] },
  { label: "단백질 과자·시리얼", href: "/snack", items: snackData as RecentItem[] },
];
const addedAtBySlug = new Map((newProductsRaw as { slug: string; addedAt: string }[]).map((r) => [r.slug, r.addedAt]));
const latestAddedAt = [...addedAtBySlug.values()].sort().at(-1) ?? "2026-12-08";
const windowStart = new Date(Date.parse(latestAddedAt) - RECENT_WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
const md = (iso: string) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;
const num = (v: number) => String(Math.round(v * 10) / 10);
const recentGroups = recentCategories
  .map((cat) => {
    const items = cat.items
      .filter((p) => {
        const at = addedAtBySlug.get(p.slug);
        return (
          at != null &&
          at >= windowStart &&
          typeof p.proteinPerServing === "number" &&
          isComparableServing(p as unknown as ProductDetailProps)
        );
      })
      .map((p) => ({ ...p, addedAt: addedAtBySlug.get(p.slug) as string, protein: p.proteinPerServing as number }));
    const inWindow = cat.items.filter((p) => (addedAtBySlug.get(p.slug) ?? "") >= windowStart).length;
    return { ...cat, items, newCategory: inWindow > cat.items.length * NEW_CATEGORY_SHARE };
  })
  .filter((cat) => !cat.newCategory && cat.items.length >= 2);
const recentTotal = recentGroups.reduce((sum, cat) => sum + cat.items.length, 0);
const autoRecentRows = recentGroups.map((cat) => {
  const proteins = cat.items.map((p) => p.protein);
  const sugars = cat.items.map((p) => p.sugar).filter((v): v is number => typeof v === "number");
  const dates = cat.items.map((p) => p.addedAt).sort();
  const top = [...cat.items].sort((a, b) => b.protein - a.protein)[0];
  const lowSugar = cat.items.filter((p) => typeof p.sugar === "number").sort((a, b) => (a.sugar as number) - (b.sugar as number) || b.protein - a.protein)[0];
  const label = (p: RecentItem) => [p.brand, p.name].filter(Boolean).join(" ");
  return [
    `${cat.label} 새로 등록 ${cat.items.length}종`,
    `${md(dates[0])}~${md(dates[dates.length - 1])} 등록`,
    `1회 단백질 ${num(Math.min(...proteins))}~${num(Math.max(...proteins))}g` + (sugars.length ? ` · 당류 ${num(Math.min(...sugars))}~${num(Math.max(...sugars))}g` : ""),
    `단백질이 가장 많은 제품은 ${label(top)}(${num(top.protein)}g)` + (lowSugar ? `, 당류가 가장 낮은 제품은 ${label(lowSugar)}(${num(lowSugar.sugar as number)}g)입니다.` : "입니다."),
    cat.href,
  ];
});

const _pageTitle = `단백질 신제품 분석 — 최근 ${RECENT_WINDOW_DAYS}일 새로 등록한 ${recentTotal}종 성분표 (${md(latestAddedAt)} 기준)`;
const _pageDesc = `ProteinLab이 ${md(windowStart)}~${md(latestAddedAt)}에 새로 등록한 단백질 제품 ${recentTotal}종(${recentGroups.map((c) => `${c.label} ${c.items.length}`).join("·")})을 카테고리별 단백질·당류 범위와 대표 제품으로 정리하고, 신제품 성분표를 읽는 기준을 함께 설명합니다.`;
export const metadata = {
  title: _pageTitle,
  description: _pageDesc,
  alternates: { canonical: "https://proteinlab.kr/guides/market-insights/new-product-analysis" },
  openGraph: {
    images: [{ url: "https://proteinlab.kr/opengraph-image", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
    title: _pageTitle,
    description: _pageDesc,
    url: "https://proteinlab.kr/guides/market-insights/new-product-analysis",
    type: "website" as const,
    locale: "ko_KR",
    siteName: "ProteinLab",
  },
  twitter: {
    images: ["https://proteinlab.kr/opengraph-image"],
    card: "summary" as const,
    title: _pageTitle,
    description: _pageDesc,
  },
};

const readingFrameCards = [
  {
    title: "포지셔닝 먼저 파악하기",
    body: "신제품이 운동 보완형인지, 다이어트형인지, 식사대용형인지 먼저 정리해야 전체 해석이 쉬워집니다.",
  },
  {
    title: "성분표 직접 확인하기",
    body: "마케팅 문구보다 단백질 g, 당류, 칼로리 같은 핵심 수치를 직접 읽어야 실제 경쟁력이 보입니다.",
  },
  {
    title: "기존 제품과 비교하기",
    body: "무엇이 새롭고 무엇이 비슷한지, 기존 SKU 대비 차별 포인트가 있는지 확인해야 합니다.",
  },
  {
    title: "유통 채널 확인하기",
    body: "편의점 전용인지 온라인 전용인지에 따라 가격과 용량 전략이 달라질 수 있습니다.",
  },
];

const recentProductRows = [
  [
    "뉴케어 올프로틴 25g",
    "일상형 RTD",
    "245mL · 단백질 25g · 당류 0g",
    "초코·바나나·고소한맛처럼 반복 구매가 쉬운 맛 라인. 국제 미각상 이력은 맛 참고 요소로만 봐야 합니다.",
    "/guides/product-selection-comparison/newcare-allprotein",
  ],
  [
    "뉴케어 올프로틴 41g",
    "초고단백 RTD",
    "350mL · 단백질 41g · 락토프리",
    "한 병 단백질 총량을 크게 확보하려는 사용자에게 맞습니다. 25g 라인과 목적이 다르므로 별도 비교가 필요합니다.",
    "/guides/product-selection-comparison/newcare-41g-vs-25g",
  ],
  [
    "뉴케어 올프로틴 워터",
    "워터형 보충",
    "350mL · 단백질 20g · 저칼로리",
    "묵직한 밀크형 RTD가 부담스러운 사용자를 위한 가벼운 보충형입니다. 식사대용보다 수분감 있는 보완에 가깝습니다.",
    "/guides/product-selection-comparison/newcare-protein-water-guide",
  ],
  [
    "테이크핏 프로 워터형",
    "운동 후 가벼운 음료",
    "500mL · 과일맛 워터형",
    "레몬·납작복숭아·샤인머스캣처럼 음용감 중심으로 확장되는 라인입니다. 고단백보다는 저당·가벼움 키워드와 맞습니다.",
    "/guides/product-selection-comparison/takefit-lineup",
  ],
  [
    "닥터유 62g·테이크핏 익스트림 60g",
    "초고함량 RTD",
    "450mL 전후 · 단백질 60g 이상",
    "단백질 총량만 보면 가장 강한 구간입니다. 다만 매일용이라기보다 고강도 운동 후 부족분을 크게 채우는 목적형 후보로 봐야 합니다.",
    "/guides/product-selection-comparison/high-protein-50g-comparison",
  ],
  [
    "하이뮨 액티브·제로 라인",
    "건강관리형 RTD",
    "250mL 전후 · 저당/제로 포지션",
    "중장년 건강관리형 브랜드가 맛과 시간대 맥락을 넓히는 흐름입니다. 운동 전용보다 일상 루틴형으로 보는 편이 정확합니다.",
    "/guides/product-selection-comparison/himune-lineup",
  ],
  [
    "랩노쉬 슬림쉐이크 신규 맛",
    "파우치 쉐이크",
    "식사대용 · 맛 로테이션",
    "얼그레이 밀크티, 초당옥수수, 딸기쿠키크럼블처럼 맛 선택지가 넓어지고 있습니다. RTD 음료와 다른 기준으로 봐야 합니다.",
    "/guides/product-selection-comparison/labnosh-lineup",
  ],
];

const professionalSignals = [
  {
    title: "신제품은 총량보다 포지션을 먼저 봅니다",
    body: "25g, 41g, 52g, 60g 이상 제품은 같은 단백질 음료라도 해결하는 문제가 다릅니다. 일상 보충형, 초고단백형, 워터형, 식사대용형을 먼저 나눠야 비교가 정확합니다.",
  },
  {
    title: "맛 수상 이력은 영양 근거가 아닙니다",
    body: "국제 미각상 같은 외부 평가는 맛 실패 가능성을 줄이는 참고 정보입니다. 단백질 효율, 당류, 칼로리, 소화 부담은 별도의 성분 기준으로 판단해야 합니다.",
  },
  {
    title: "워터형은 식사대용보다 음용감의 문제입니다",
    body: "단백질 워터는 대체로 가볍게 마시기 좋지만 단백질 총량과 포만감은 밀크형 RTD보다 낮을 수 있습니다. 운동 후 수분감과 저당을 중시하는 흐름에 가깝습니다.",
  },
  {
    title: "파우치 쉐이크는 RTD와 KPI가 다릅니다",
    body: "쉐이크는 단백질 g만 볼 게 아니라 식이섬유, 포만감, 맛 지속성, 한 끼 대체 가능성을 함께 봐야 합니다. 그래서 음료 랭킹과 섞으면 선택 기준이 흐려집니다.",
  },
];

const checklistRows = [
  ["단백질 함량", "1회 제공량 기준 확인", "20g 이상인지, 밀도가 높은지"],
  ["당류", "g 수치 직접 확인", "저당 포지션이면 더 엄격하게 보기"],
  ["칼로리", "kcal 수치", "보완형인지 식사보완형인지 구분"],
  ["단백질 밀도", "칼로리 대비 단백질 효율", "비슷한 칼로리라면 밀도가 높은 쪽이 유리"],
  ["원료 유형", "유청, 카제인, 식물성 등", "흡수감과 포만감 특성이 다릅니다."],
  ["브랜드 메시지", "광고 문구 해석", "실제 성분과 타깃이 일치하는지 확인"],
];

const commonMistakes = [
  "신제품이라서 무조건 더 좋을 것이라고 보는 것",
  "브랜드 이미지에만 기대고 SKU별 차이를 놓치는 것",
  "편의점 가격과 온라인 가격 차이를 비교하지 않는 것",
  "마케팅 키워드를 실제 성분 수치와 분리해서 보지 않는 것",
];

const sourceLinks = [
  {
    label: "뉴케어 올프로틴 국제 미각상 관련 보도",
    href: "https://www.newsis.com/view/NISX20260112_0003472987",
  },
  {
    label: "테이크핏 프로 샤인머스캣 출시 보도",
    href: "https://www.kgnews.co.kr/news/article.html?no=873443",
  },
  {
    label: "뉴케어 올프로틴 41g 제품 등록 정보",
    href: "https://prod.danawa.com/info/?pcode=103753505",
  },
];

const relatedLinks = [
  {
    href: "/guides/market-insights/protein-drink-trend-2026",
    title: "2026 단백질 음료 트렌드",
    body: "개별 신제품보다 시장 전체 흐름이 먼저 궁금하다면 연간 트렌드 페이지로 이어서 보는 편이 좋습니다.",
  },
  {
    href: "/guides/product-selection-comparison/high-protein-40g-comparison",
    title: "40g 고단백 비교",
    body: "신제품이 정말 차별적인지 보려면 기존 강자들과 수치 비교를 바로 해보는 것이 가장 빠릅니다.",
  },
  {
    href: "/guides/product-selection-comparison/protein-density-ranking",
    title: "단백질 밀도 순위",
    body: "마케팅보다 실제 효율이 궁금하다면 100mL당 단백질 순위 페이지와 같이 보는 흐름이 맞습니다.",
  },
];

const faqItems = [
  {
    question: "신제품이 나오면 무조건 기존 제품보다 좋은가요?",
    answer: "아닙니다. 신제품이라는 이유만으로 우수하다고 보면 안 되고, 단백질·당류·칼로리 같은 실제 수치와 기존 SKU 대비 차별 포인트가 있는지 확인해야 합니다.",
  },
  {
    question: "국제 미각상 같은 수상 이력은 얼마나 신뢰할 수 있나요?",
    answer: "맛 실패 가능성을 줄이는 참고 정보 정도로 보는 게 정확합니다. 영양 효율이나 건강 효과를 보증하는 것은 아니라서, 단백질 효율·당류·칼로리는 별도로 확인해야 합니다.",
  },
  {
    question: "워터형과 파우치 쉐이크는 같은 기준으로 비교해도 되나요?",
    answer: "아닙니다. 워터형은 음용감과 저당이 핵심이고, 파우치 쉐이크는 식이섬유·포만감·한 끼 대체 가능성이 핵심이라 서로 다른 기준으로 봐야 합니다.",
  },
];

export default function NewProductAnalysisPage() {
  const jsonLd = buildGuideJsonLd({
    title: (metadata as {title:string;description:string}).title,
    description: (metadata as {title:string;description:string}).description,
    url: 'https://proteinlab.kr/guides/market-insights/new-product-analysis',
    faq: faqItems,
  });
  return (
    <div className="min-h-screen bg-white">
            {jsonLd.map((item, i) => (<script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />))}
      <Header />
      <section className="w-full border-t border-b bg-[var(--hero-bg)]" style={{ borderColor: "var(--hero-border)" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides" className="hover:text-[var(--accent)]">
              Guides
            </Link>
            <span>/</span>
            <Link href="/guides/market-insights" className="hover:text-[var(--accent)]">
              시장 인사이트
            </Link>
            <span>/</span>
            <span>신제품 분석</span>
          </div>
          <div className="mt-3">
            <span className="rounded-md bg-[#eef4ea] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4c7a57]">TRACK E</span>
            <span className="ml-2 text-[11px] font-medium text-[var(--foreground-muted)]">업데이트 {latestAddedAt}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">
            2026년 단백질 신제품, 어떤 기준으로 읽어야 할까?
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            뉴케어 올프로틴, 테이크핏 프로 워터형, 하이뮨 액티브, 랩노쉬 슬림쉐이크처럼 최근 제품은 목적이 뚜렷하게 갈립니다.
            <br />
            신제품이라는 이유만으로 좋은 것이 아니라, 어떤 문제를 해결하는 제품인지 성분과 사용 맥락으로 읽어야 합니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">최근 제품 흐름 한눈에 보기</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              {md(windowStart)}~{md(latestAddedAt)}에 새로 등록한 {recentTotal}종을 카테고리별로 먼저 묶고(위쪽 줄, 등록 데이터로 자동 계산), 그 아래에 라인별 포지션을 정리했습니다. 같은 단백질 제품이라도 일상형 RTD, 초고단백 RTD, 워터형, 건강관리형, 파우치 쉐이크는 비교 기준이 서로 다릅니다.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#ece9e2] bg-white">
              <table className="min-w-[860px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">제품·라인</th>
                    <th className="px-3 py-3 font-semibold">포지션</th>
                    <th className="px-3 py-3 font-semibold">핵심 수치</th>
                    <th className="px-3 py-3 font-semibold">전문 해석</th>
                    <th className="px-3 py-3 font-semibold">연결</th>
                  </tr>
                </thead>
                <tbody>
                  {[...autoRecentRows, ...recentProductRows].map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      <td className="px-3 py-3 font-semibold text-[var(--foreground)]">{row[0]}</td>
                      <td className="px-3 py-3 text-[var(--foreground-muted)]">{row[1]}</td>
                      <td className="px-3 py-3 text-[var(--foreground-muted)]">{row[2]}</td>
                      <td className="px-3 py-3 text-[var(--foreground-muted)]">{row[3]}</td>
                      <td className="px-3 py-3">
                        <Link href={row[4]} className="text-sm font-semibold text-[var(--accent)] hover:underline">
                          자세히 보기
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <GuideBuySection topic="general" variant="top" />

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">신제품을 읽는 4가지 프레임</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              새 제품일수록 메시지가 강합니다. 아래 4가지 관점으로 보면 해석이 빨라집니다.
            </p>
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-5 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
              {readingFrameCards.map((card) => (
                <article key={card.title} className="min-w-[78vw] shrink-0 rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 md:min-w-0">
                  <p className="text-sm font-semibold text-[#24543d]">{card.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{card.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">전문적으로 보면 갈리는 지점</h2>
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-5 md:grid md:grid-cols-2 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
              {professionalSignals.map((item) => (
                <article key={item.title} className="min-w-[78vw] shrink-0 rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 md:min-w-0">
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">신제품 체크리스트</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              새 제품은 아래 항목을 순서대로 보면 판단이 빨라집니다.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#ece9e2] bg-white">
              <table className="min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">항목</th>
                    <th className="px-3 py-3 font-semibold">확인 방법</th>
                    <th className="px-3 py-3 font-semibold">판단 기준</th>
                  </tr>
                </thead>
                <tbody>
                  {checklistRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      {row.map((cell, i) => (
                        <td key={cell} className={`px-3 py-3 ${i === 0 ? "font-semibold text-[var(--foreground)]" : "text-[var(--foreground-muted)]"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">신제품을 볼 때 자주 하는 실수</h2>
            <ul className="mt-4 space-y-3">
              {commonMistakes.map((item) => (
                <li key={item} className="flex gap-3 rounded-xl border border-[#dce8df] bg-[#f6fbf7] px-4 py-3 text-sm leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2d6a4f]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <blockquote className="mt-5 rounded-xl border border-[#dce8df] bg-[#f7fbf8] px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)]">
              신제품 분석은 새로움 자체를 평가하는 일이 아니라, 기존 제품 대비 실제 차별 포인트가 있는지 확인하는 과정입니다.
            </blockquote>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">자료 출처</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              제품 수치와 라인업은 ProteinLab DB를 우선 기준으로 사용하고, 출시·수상 이력은 공개 보도와 제품 등록 정보를 참고했습니다.
            </p>
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
              {sourceLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="min-w-[76vw] shrink-0 rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4 text-sm font-semibold text-[#24543d] transition-colors hover:bg-white md:min-w-0"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">💬 자주 묻는 질문</h2>
            <div className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <div key={item.question} className="rounded-xl border border-[#dce8df] bg-[#f6fbf7] px-4 py-4">
                  <p className="text-sm font-semibold text-[var(--foreground)]">Q. {item.question}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">A. {item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">실제 비교로 이어지는 페이지</h2>
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-5 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0 md:pb-0">
              {relatedLinks.map((item) => (
                <Link key={item.href} href={item.href} className="min-w-[76vw] shrink-0 rounded-2xl border border-[#dce8df] bg-white p-4 transition-colors hover:bg-[#fbfdfb] md:min-w-0">
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      <GuideBuySection topic="general" />
      <Footer />
    </div>
  );
}
