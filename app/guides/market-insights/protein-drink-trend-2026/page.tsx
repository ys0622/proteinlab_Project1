import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideBuySection from "@/app/components/GuideBuySection";
import { getDrinkProducts } from "@/app/data/drinkProductsData";

// 초고단백 최고 함량은 데이터에서 계산한다(12/15: 4월 글이 "47g·52g", "랩노쉬 52g 출시 준비"에 머물러 있었음).
const ultraDrinks = (() => {
  const seen = new Set<string>();
  return [...getDrinkProducts()]
    .sort((a, b) => (b.proteinPerServing ?? 0) - (a.proteinPerServing ?? 0))
    .filter((p) => (seen.has(p.brand) ? false : (seen.add(p.brand), true)))
    .slice(0, 2);
})();
const maxDrinkProtein = ultraDrinks[0]?.proteinPerServing ?? 0;
const ultraText = ultraDrinks.map((p) => `${p.brand} ${p.proteinPerServing}g`).join("·");
const TREND_TITLE = `2026 단백질 음료 시장 트렌드 | 47g·${maxDrinkProtein}g 초고단백 경쟁`;
const TREND_DESCRIPTION = `테이크핏 몬스터 47g, 랩노쉬 맥스 52g에 이어 ${ultraText}까지 올라간 2026년 단백질 음료 초고단백 경쟁과 저당 RTD 흐름을 정리합니다.`;

export const metadata = {
  title: TREND_TITLE,
  description: TREND_DESCRIPTION,
  alternates: {
    canonical: "https://proteinlab.kr/guides/market-insights/protein-drink-trend-2026",
  },
  openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
    title: TREND_TITLE,
    description: TREND_DESCRIPTION,
    url: "https://proteinlab.kr/guides/market-insights/protein-drink-trend-2026",
    type: "article",
    locale: "ko_KR",
    siteName: "ProteinLab",
  },
  twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
    card: "summary_large_image",
    title: TREND_TITLE,
    description: TREND_DESCRIPTION,
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "2026 단백질 음료 시장 트렌드",
  description: "2026년 단백질 음료 시장 트렌드를 초고단백 RTD, 저당 설계, 시니어 건강관리형, 편의점 단품 구매 흐름까지 자료 기반으로 정리합니다.",
  inLanguage: "ko-KR",
  mainEntityOfPage: "https://proteinlab.kr/guides/market-insights/protein-drink-trend-2026",
  dateModified: "2026-12-15",
  author: { "@type": "Organization", name: "ProteinLab" },
  publisher: {
    "@type": "Organization",
    name: "ProteinLab",
    logo: { "@type": "ImageObject", url: "https://proteinlab.kr/proteinlab-logo.png" },
  },
};

const trendCards = [
  {
    title: "47g 이상 초고단백 경쟁",
    body: `2026년에는 테이크핏 몬스터가 딸기맛 47g으로 확장되고 랩노쉬 프로틴 드링크 맥스가 52g으로 나온 데 이어, 지금 등록 제품 중 가장 높은 것은 ${ultraText}입니다. 40g대 경쟁이 ${maxDrinkProtein}g대까지 올라왔습니다.`,
    tag: "고단백",
  },
  {
    title: "제로슈가·저당 설계 확대",
    body: "단백질 총량만이 아니라 당류 0g, 저당 설계가 구매 기준으로 자리 잡았습니다. RTD 경쟁도 이제는 함량과 당류를 함께 봐야 합니다.",
    tag: "저당",
  },
  {
    title: "시니어·건강관리형 확대",
    body: "하이뮨, 뉴케어처럼 건강관리형 브랜드가 계속 존재감을 유지하고, 일반 RTD도 중장년 건강관리 언어를 적극적으로 끌어오고 있습니다.",
    tag: "시니어",
  },
];

const changeRows = [
  ["남양유업 테이크핏", "2026-07-30", "테이크핏 몬스터 딸기맛 47g 추가", "350mL 기준 단백질 47g, BCAA 9,000mg, EAA 19,000mg으로 초고단백 RTD 경쟁의 기준선을 다시 끌어올렸습니다."],
  ["랩노쉬", "2026년 출시", "52g 초고함량 프로틴 드링크 맥스", "400mL에 단백질 52g·당류 0g으로 출시돼 50g대 초고함량 구간을 열었습니다."],
  ["오리온 닥터유", "2025년", "프로 단백질 드링크 40g 라인업 확장", "초코 중심에서 딸기 SKU까지 늘리며 맛 진입 장벽을 낮췄습니다."],
  ["대상웰라이프 뉴케어", "2025년", "올프로틴 41g 출시", "균형영양식 브랜드가 초고단백 RTD로 확장한 상징적인 사례입니다."],
  ["매일유업 셀렉스", "2021~2025 누적", "웨이프로핏·WPI RTD 강화", "WPI와 워터형 경험을 먼저 밀어온 브랜드라 저당·가벼운 음용감 트렌드와 연결됩니다."],
  ["일동후디스 하이뮨", "2024-05-27", "하이뮨 액티브 다크초코 31g 출시", "중간 함량대와 중장년 건강관리 포지션을 동시에 강화했습니다."],
];

const insightPoints = [
  "2026년에는 '단백질 몇 g인가'만으로는 차별화가 어렵고, 당류와 음용감까지 함께 설계한 제품이 유리합니다.",
  `초고단백 제품은 40g대에서 47g·52g을 지나 ${maxDrinkProtein}g까지 올라왔고, 20g 전후 제품은 입문형·일상형으로 더 뚜렷하게 갈립니다.`,
  "국내 RTD 단백질 음료 시장은 글로벌 스포츠 뉴트리션 안에서도 성장성이 높은 축으로 거론되고 있어, 신제품 경쟁은 당분간 함량·저당·편의성 중심으로 이어질 가능성이 큽니다.",
  "워터형과 락토프리 키워드는 취향 문제가 아니라 소화 부담과 생활 맥락을 해결하는 포지션으로 읽히고 있습니다.",
  "중장년 타깃은 여전히 중요합니다. 단순 고단백보다 균형 영양, 저당, 소화 부담 완화 메시지가 함께 붙는 흐름이 이어집니다.",
];

const retailRows = [
  ["GS25", "2026-01-05", "단백질 음료 매출 10.9% 증가", "건강관리 식품과 함께 편의점 건강 카테고리 안에서 성장 흐름이 이어지고 있음을 보여줍니다."],
  ["편의점·온라인 공통", "2025~2026", "박스 구매와 단품 테스트의 병행", "입문자는 단품, 정착한 사용자는 박스 구매로 이동하는 패턴이 더 분명해졌습니다."],
  ["브랜드 공통", "2025~2026", "맛 SKU 다변화", "초코 일변도에서 복숭아, 커피, 바나나, 고소한맛으로 선택지가 넓어지고 있습니다."],
];

const faqItems = [
  {
    question: "2026년 단백질 음료 시장의 가장 큰 변화는 무엇인가요?",
    answer: `40g대였던 초고단백 경쟁이 47g·52g을 지나 ${ultraText}까지 올라간 것이 가장 큰 변화입니다. 여기에 당류 0g 저당 설계와 중장년 건강관리형 메시지가 함께 강화되고 있습니다.`,
  },
  {
    question: "초고단백 제품만 좋은 건가요?",
    answer: "아닙니다. 20g 전후 입문형·일상형 제품도 여전히 시장 주류이고, 오히려 함량대가 더 뚜렷하게 갈리는 추세입니다. 목적에 맞는 함량대를 고르는 것이 중요합니다.",
  },
  {
    question: "저당 설계가 왜 중요한 구매 기준이 되었나요?",
    answer: "단백질 총량만으로는 제품 차별화가 어려워지면서, 당류 0g 같은 저당 설계가 소비자의 실질적인 구매 결정 기준으로 자리 잡았기 때문입니다.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const sourceLinks = [
  {
    label: "남양유업 테이크핏 몬스터 리뉴얼 기사",
    href: "https://www.asiae.co.kr/en/article/2026032408411262181",
  },
  {
    label: "국내 RTD 단백질 음료 시장 성장 기사",
    href: "https://en.sedaily.com/finance/2026/03/31/korea-ranks-fifth-globally-in-rtd-protein-beverage-market",
  },
  {
    label: "일동후디스 하이뮨 액티브 다크초코 31g 출시 기사",
    href: "https://www.newsis.com/view/NISX20240527_0002749042",
  },
  {
    label: "GS25 건강 식품 매출 증가 기사",
    href: "https://www.g-enews.com/article/Distribution/2026/01/202601051543363997056c162803_1",
  },
  {
    label: "셀렉스 웨이프로틴 드링크 복숭아 출시 기사",
    href: "https://www.thefirstmedia.net/news/articleView.html?idxno=71929",
  },
];

export default function ProteinDrinkTrend2026Page() {
  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Header />
      <section className="w-full border-t border-b bg-[var(--hero-bg)]" style={{ borderColor: "var(--hero-border)" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides" className="hover:text-[var(--accent)]">가이드</Link>
            <span>/</span>
            <Link href="/guides/market-insights" className="hover:text-[var(--accent)]">시장 인사이트</Link>
            <span>/</span>
            <span>2026 단백질 음료 시장 트렌드</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-[#f1ebf7] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#6b4d7c]">TRACK E</span>
            <span className="rounded-md bg-[#f8f4fb] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#6b4d7c]">연간 트렌드</span>
            <span className="text-[11px] font-medium text-[var(--foreground-muted)]">6분 읽기</span>
            <span className="text-[11px] font-medium text-[var(--foreground-muted)]">업데이트 2026-04-16</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">
            2026 단백질 음료 시장 트렌드
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            2026년 국내 단백질 음료 시장은 47g·52g을 지나 {maxDrinkProtein}g까지 올라간 초고단백 경쟁, 저당 설계 확대, 중장년 건강관리형 강화라는 세 축으로 읽는 것이 가장 정확합니다.
            <br />
            최근 출시 흐름과 유통 현장 데이터를 함께 보면 브랜드별 다음 움직임도 훨씬 선명해집니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-[#eadff1] bg-[#faf7fc] px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">2026 핵심 트렌드 요약</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {trendCards.map((card) => (
                <article key={card.title} className="rounded-2xl border border-[#e5d8ee] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#6b4d7c]">{card.title}</p>
                    <span className="rounded-full bg-[#f3edf8] px-2 py-0.5 text-[10px] font-semibold text-[#6b4d7c]">{card.tag}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{card.body}</p>
                </article>
              ))}
            </div>
          </section>
          <GuideBuySection topic="general" variant="top" />

          <section className="rounded-[28px] border border-[#eadff1] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">브랜드별 2025~2026 주요 변화</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              최근 신제품 흐름을 보면 브랜드마다 어디에 힘을 주고 있는지가 분명합니다. 2025년 이후 흐름은 2026년 경쟁 구도를 읽는 데 거의 그대로 이어집니다.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#eee6f4] bg-[#faf7fc]">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8deef] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">브랜드</th>
                    <th className="px-3 py-3 font-semibold">시점</th>
                    <th className="px-3 py-3 font-semibold">주요 변화</th>
                    <th className="px-3 py-3 font-semibold">해석</th>
                  </tr>
                </thead>
                <tbody>
                  {changeRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f1ebf5] last:border-b-0">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-3 text-[var(--foreground-muted)]">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#eadff1] bg-[#faf7fc] px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">유통 현장에서 읽히는 신호</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
              단백질 음료 자체만의 공식 시장 규모 수치는 공개 범위가 제한적이지만, 유통 채널 매출과 SKU 움직임은 소비 흐름을 읽기에 충분한 단서가 됩니다.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[#eee6f4] bg-white">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8deef] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">채널·축</th>
                    <th className="px-3 py-3 font-semibold">시점</th>
                    <th className="px-3 py-3 font-semibold">관측값</th>
                    <th className="px-3 py-3 font-semibold">의미</th>
                  </tr>
                </thead>
                <tbody>
                  {retailRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f1ebf5] last:border-b-0">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-3 text-[var(--foreground-muted)]">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#eadff1] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">지금 주목할 키워드</h2>
            <ul className="mt-4 space-y-3">
              {insightPoints.map((item) => (
                <li key={item} className="flex gap-3 rounded-xl border border-[#e5d8ee] bg-[#faf7fc] px-4 py-3 text-sm leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#6b4d7c]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[28px] border border-[#eadff1] bg-[#faf7fc] px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">이어 읽기</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <Link href="/guides/product-selection-comparison/high-protein-40g-comparison" className="rounded-2xl border border-[#e5d8ee] bg-white p-4 transition-colors hover:bg-[#f6f1fa]">
                <p className="text-sm font-semibold text-[#6b4d7c]">40g 이상 RTD 비교</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">47g·{maxDrinkProtein}g 초고단백 경쟁이 실제 제품 비교에서 어떻게 보이는지 바로 확인합니다.</p>
              </Link>
              <Link href="/compare/newcare-41g-vs-labnosh-max-drink" className="rounded-2xl border border-[#e5d8ee] bg-white p-4 transition-colors hover:bg-[#f6f1fa]">
                <p className="text-sm font-semibold text-[#6b4d7c]">41g vs 52g 직접 비교</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">뉴케어 올프로틴 41g과 랩노쉬 프로틴 맥스 52g을 성분 기준으로 비교합니다.</p>
              </Link>
              <Link href="/guides/product-selection-comparison/protein-density-ranking" className="rounded-2xl border border-[#e5d8ee] bg-white p-4 transition-colors hover:bg-[#f6f1fa]">
                <p className="text-sm font-semibold text-[#6b4d7c]">100mL당 단백질 순위</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">브랜드 트렌드가 실제 단백질 밀도 순위에서 어떻게 드러나는지 봅니다.</p>
              </Link>
              <Link href="/guides/market-insights/new-product-analysis" className="rounded-2xl border border-[#e5d8ee] bg-white p-4 transition-colors hover:bg-[#f6f1fa]">
                <p className="text-sm font-semibold text-[#6b4d7c]">신제품 분석 기준</p>
                <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">뉴케어, 테이크핏, 랩노쉬처럼 최근 제품을 어떤 기준으로 읽어야 하는지 이어서 확인합니다.</p>
              </Link>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#eadff1] bg-[#faf7fc] px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">💬 자주 묻는 질문</h2>
            <div className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <div key={item.question} className="rounded-xl border border-[#e5d8ee] bg-white px-4 py-4">
                  <p className="text-sm font-semibold text-[var(--foreground)]">Q. {item.question}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">A. {item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-[#eadff1] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(44,23,58,0.05)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">자료 출처</h2>
            <div className="mt-4 space-y-3">
              {sourceLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="block rounded-xl border border-[#e5d8ee] bg-[#faf7fc] px-4 py-3 text-sm leading-6 text-[var(--foreground-muted)] transition-colors hover:bg-[#f6f1fa]"
                >
                  {item.label}
                </a>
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
