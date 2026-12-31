import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideBuySection from "@/app/components/GuideBuySection";
import { buildGuideJsonLd } from "@/app/lib/guideJsonLd";
import { hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";
import { POWDER_SCOOPS_PER_SERVING } from "@/app/data/powderScoopCounts";
import powderProducts from "@/app/data/powderProductsData.json";

// 2026-11-12 질문 허브: 네이버 자동완성 "단백질보충제 하루 양·단백질 보충제 하루 섭취량·프로틴 하루 섭취량"(전용 페이지 없음).
// 2026-12-31: 1회 제공량을 1스쿱으로 부르던 것을 1회분으로 고치고, 1스쿱 수치는 라벨에 스쿱 수가 있는 제품만 계산한다(powderScoopCounts).
// 1회분 단백질은 등록 파우더 성분표(게이너 제외)에서, 권장섭취량·실제 섭취량은 protein-shake-per-day·daily-requirement와 같은 출처
// (2020 한국인 영양소 섭취기준, 김은정 외 J Nutr Health 2022 Table 1·3)에서, 운동 시 범위는 ISSN 2017 입장문에서 가져온다. 효능 주장은 하지 않는다.
const canonical = "https://proteinlab.kr/guides/intake-strategy-health/protein-powder-per-day";

type PowderRow = { slug: string; brand: string; name: string; powderType: string; servingSizeG: number; proteinPerServing: number; calories: number; coupangUrl?: string };
const powders = (powderProducts as PowderRow[]).filter((d) => d.powderType !== "gainer" && d.proteinPerServing > 0 && d.calories > 0);
const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const servingProtein = Math.round(median(powders.map((d) => d.proteinPerServing)));
const servingKcal = Math.round(median(powders.map((d) => d.calories)));
const proteinMin = Math.min(...powders.map((d) => d.proteinPerServing));
const proteinMax = Math.max(...powders.map((d) => d.proteinPerServing));
const pct = (part: number, whole: number) => Math.round((part / whole) * 100);
const round1 = (v: number) => Math.round(v * 10) / 10;
// 성분표에 적힌 1회분 스쿱 수. 없는 제품은 추정하지 않는다.
const scoopsOf = (d: PowderRow): number | undefined => POWDER_SCOOPS_PER_SERVING[d.slug];
const scoopKnown = powders.filter((d) => scoopsOf(d) != null);
const singleScoop = scoopKnown.filter((d) => scoopsOf(d) === 1);
const singleScoopProtein = round1(median(singleScoop.map((d) => d.proteinPerServing)));
const multiScoop = scoopKnown
  .filter((d) => (scoopsOf(d) ?? 1) > 1)
  .map((d) => {
    const scoops = scoopsOf(d) as number;
    return { slug: d.slug, label: d.name.startsWith(d.brand) ? d.name : `${d.brand} ${d.name}`, scoops, servingSizeG: d.servingSizeG, protein: d.proteinPerServing, perScoop: round1(d.proteinPerServing / scoops) };
  })
  .sort((a, b) => b.scoops - a.scoops || a.perScoop - b.perScoop);
const multiPerScoopMin = Math.min(...multiScoop.map((d) => d.perScoop));
const multiPerScoopMax = Math.max(...multiScoop.map((d) => d.perScoop));
// 구매 버튼: 1회분 단백질이 중앙값 이상이고 구매 가능한 링크가 있는 제품 중 열량이 낮은 3개.
const buySlugs = powders
  .filter((d) => d.proteinPerServing >= servingProtein && !hasNoPurchasableCoupangLink(d.coupangUrl, d.slug))
  .sort((a, b) => a.calories - b.calories || b.proteinPerServing - a.proteinPerServing)
  .slice(0, 3)
  .map((d) => d.slug);

// 2020 한국인 영양소 섭취기준 권장섭취량(g/일) — daily-requirement 페이지와 같은 값.
const kdri: Array<[string, number, number]> = [
  ["19~29세", 65, 55],
  ["30~49세", 65, 50],
  ["50~64세", 60, 50],
  ["65세 이상", 60, 50],
];
// 국민건강영양조사 2013~2017 하루 평균 섭취량과 권장섭취량 대비 비율(김은정 외 2022 Table 1).
const actualIntake: Array<[string, string, string]> = [
  ["남자 19~29세", "88.3g", "136%"],
  ["남자 30~49세", "88.8g", "137%"],
  ["남자 75세 이상", "58.0g", "97%"],
  ["여자 19~29세", "64.3g", "117%"],
  ["여자 30~49세", "63.0g", "126%"],
  ["여자 75세 이상", "37.7g", "75%"],
];
const exerciseWeights = [50, 60, 70, 80];

const pageTitle = `단백질 보충제 하루 섭취량: 1스쿱·2스쿱은 권장량의 몇 %?`;
const pageDescription = `단백질 보충제(프로틴)는 하루에 얼마나 먹어야 할까요? 등록 단백질 파우더 ${powders.length}종의 1회분 단백질 중앙값 ${servingProtein}g을 하루 권장섭취량(남 60~65g, 여 50~55g)과 비교했습니다. 1스쿱이 1회분인 제품과 2~4스쿱을 넣어야 1회분인 제품 ${multiScoop.length}종을 나눠 계산하고, 운동할 때 체중별 기준도 함께 정리했습니다.`;

export const metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical },
  openGraph: {
    images: [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }],
    title: pageTitle,
    description: pageDescription,
    url: canonical,
    type: "article" as const,
    locale: "ko_KR",
    siteName: "ProteinLab",
  },
  twitter: {
    images: ["https://proteinlab.kr/og-image.jpg"],
    card: "summary" as const,
    title: pageTitle,
    description: pageDescription,
  },
};

const quickAnswer = [
  `단백질 보충제 1회분의 단백질은 보통 ${servingProtein}g입니다(등록 파우더 ${powders.length}종 중앙값, 게이너 제외). 2025 한국인 영양소 섭취기준 권장섭취량으로 보면 남자 19~49세(65g)의 ${pct(servingProtein, 65)}%, 여자 30세 이상(50g)의 ${pct(servingProtein, 50)}%입니다.`,
  `1스쿱이 곧 1회분은 아닙니다. 성분표에 스쿱 수가 적힌 ${scoopKnown.length}종 중 ${singleScoop.length}종은 1스쿱이 1회분(단백질 중앙값 ${singleScoopProtein}g)이지만, ${multiScoop.length}종은 2~4스쿱을 넣어야 1회분이라 1스쿱 단백질이 약 ${multiPerScoopMin}~${multiPerScoopMax}g입니다.`,
  "보충제만의 하루 권장량은 따로 없습니다. 권장섭취량은 음식 전체에서 먹는 단백질 기준이고, 국민건강영양조사(2013~2017)에서 19~49세 성인은 식사로 이미 권장섭취량보다 많이 먹고 있었습니다(남자 136~137%, 여자 117~126%).",
  `근력 운동을 한다면 국제스포츠영양학회(ISSN)의 체중 1kg당 1.4~2.0g이 기준이 됩니다. 70kg이면 하루 ${Math.round(70 * 1.4)}~${Math.round(70 * 2)}g이고, 1회분(${servingProtein}g)은 그중 ${pct(servingProtein, 140)}~${pct(servingProtein, 98)}%입니다. 2회분을 먹으면 열량도 약 ${servingKcal * 2}kcal(물에 탄 기준) 더해집니다.`,
];

const faqItems = [
  {
    question: "단백질 보충제 하루에 몇 스쿱 먹어야 하나요?",
    answer: `정해진 스쿱 수는 없습니다. 먼저 성분표에서 몇 스쿱이 1회분인지 확인하세요. 1회분 단백질(보통 ${servingProtein}g, 제품별 ${proteinMin}~${proteinMax}g)을 하루 권장섭취량(성인 50~65g)과 식사로 먹는 양에 맞춰 보는 것이 기준입니다. 식사로 단백질이 충분하면 1회분 이하, 운동량이 많거나 식사량이 적으면 2회분을 생각해 볼 수 있습니다. 1회분은 골드스탠다드 웨이처럼 1스쿱인 제품이 많지만 NS 웨이는 2스쿱, 셀렉스 프로틴은 4스쿱입니다.`,
  },
  {
    question: "단백질 보충제 하루 권장량이 따로 있나요?",
    answer: "보충제만의 권장량은 없습니다. 2025 한국인 영양소 섭취기준은 음식 전체에서 먹는 단백질의 권장섭취량(남자 19~49세 65g, 여자 19~29세 55g·30세 이상 50g)을 정하고 있고, 보충제는 그중 일부를 채우는 식품입니다.",
  },
  {
    question: "운동하는 사람은 하루에 얼마나 먹나요?",
    answer: "국제스포츠영양학회(ISSN) 2017 입장문은 운동하는 사람에게 체중 1kg당 하루 1.4~2.0g을 권합니다. 70kg이면 98~140g입니다. 한 끼 20~40g씩 3~4시간 간격으로 나누는 방법을 제시하므로, 단백질이 20g 이상인 보충제 1회분은 그중 한 번 몫으로 볼 수 있습니다.",
  },
  {
    question: "1스쿱 양은 제품마다 같나요?",
    answer: `아닙니다. 1회 제공량도, 그 양을 채우는 스쿱 수도 제품마다 다릅니다. 1회 단백질은 ${proteinMin}~${proteinMax}g이고, NS 웨이는 2스쿱, 셀렉스 프로틴은 4스쿱을 넣어야 1회분입니다. 나머지 ${powders.length - scoopKnown.length}종은 성분표에서 스쿱 수를 확인하지 못했으니 통의 섭취 방법 문구를 보세요. 제품별 1회 제공량과 단백질은 '단백질 보충제 1스쿱 단백질' 가이드에서 볼 수 있습니다.`,
  },
  {
    question: "한 번에 2스쿱 먹어도 되나요?",
    answer: `제품마다 다릅니다. NS 웨이는 2스쿱이 1회분(단백질 20.6g)이지만, 1스쿱이 1회분인 제품은 2스쿱이면 2회분(중앙값으로 약 ${Math.round(singleScoopProtein * 2)}g)입니다. 한 번에 먹는 양과 흡수에 대한 연구는 '단백질 한 번에 50g' 가이드에 정리했습니다. 신장 질환이 있거나 단백질 제한 식이를 하고 있다면 양을 늘리기 전에 의료진과 먼저 상의하세요.`,
  },
];

const relatedLinks = [
  { href: "/guides/product-selection-comparison/protein-powder-scoop-guide", title: "단백질 보충제 1스쿱 단백질", body: "제품별 1회 제공량·단백질·한 통 회분." },
  { href: "/guides/product-selection-comparison/protein-powder-calories", title: "프로틴 칼로리", body: "1회분·1스쿱 열량 낮은 순 전체 비교." },
  { href: "/guides/basics/daily-requirement", title: "단백질 하루 섭취량", body: "성별·나이·체중별 권장량과 계산법." },
  { href: "/guides/intake-strategy-health/protein-timing", title: "단백질 먹는 시간", body: "운동 후·아침·자기 전, 언제 먹을까." },
  { href: "/guides/intake-strategy-health/protein-50g-at-once", title: "단백질 한 번에 50g", body: "한 번에 먹는 양과 흡수 연구." },
  { href: "/guides/intake-strategy-health/high-protein-side-effects", title: "단백질 과다섭취 부작용", body: "많이 먹을 때 확인할 것." },
];

const sources = [
  "보건복지부·한국영양학회, 「2025 한국인 영양소 섭취기준」(2025년 12월 31일 공개, 권장섭취량은 2020과 같은 값)",
  "김은정 외, 2020 한국인 영양소 섭취기준: 단백질. J Nutr Health 2022;55(1):10-29 (연령별 권장섭취량, 국민건강영양조사 2013~2017 섭취량)",
  "Jäger R. et al., ISSN Position Stand: Protein and Exercise. J Int Soc Sports Nutr 2017;14:20",
  `ProteinLab 등록 단백질 파우더 ${powders.length}종(게이너 제외) 성분표(제조사 표기 1회 제공량, 스쿱 수는 성분표에 적힌 ${scoopKnown.length}종만), 2026-12-31 집계`,
];

const cardClass = "rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]";
const thClass = "px-3 py-3 font-semibold";
const tdClass = "px-3 py-3 text-[var(--foreground-muted)]";

export default function ProteinPowderPerDayPage() {
  const jsonLd = buildGuideJsonLd({
    title: pageTitle,
    description: pageDescription,
    url: canonical,
    datePublished: "2026-11-12",
    dateModified: "2026-12-31",
    faq: faqItems,
  });

  return (
    <div className="min-h-screen bg-white">
      {jsonLd.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />
      ))}
      <Header />

      <section className="w-full border-t border-b bg-[var(--hero-bg)]" style={{ borderColor: "var(--hero-border)" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides" className="hover:text-[var(--accent)]">가이드</Link>
            <span>/</span>
            <Link href="/guides/intake-strategy-health" className="hover:text-[var(--accent)]">섭취 전략·건강</Link>
            <span>/</span>
            <span>단백질 보충제 하루 섭취량</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#f5f0ea] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#7a5230]">질문 답</span>
            <span className="text-[11px] font-medium text-[var(--foreground-muted)]">업데이트 2026-12-31</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">단백질 보충제 하루 섭취량: 하루 몇 스쿱 먹을까</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            프로틴 1회분은 보통 단백질 {servingProtein}g이고, 제품에 따라 1스쿱이 1회분이거나 2~4스쿱이 1회분입니다. 하루 권장섭취량(성인 50~65g)과 실제로 식사에서 먹는 양, 운동할 때 기준을 함께 놓고
            몇 스쿱이 어느 정도인지 계산했습니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-[#dce8df] bg-[#f6fbf7] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">짧게 답하면</h2>
            <ul className="mt-4 space-y-3">
              {quickAnswer.map((item) => (
                <li key={item} className="flex gap-3 rounded-xl border border-[#dce8df] bg-white px-4 py-3 text-sm leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2d6a4f]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">1회분·2회분은 하루 권장량의 몇 %인가</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              1회분 = 등록 파우더 {powders.length}종의 단백질 중앙값 {servingProtein}g. 1스쿱이 1회분인 제품이면 1스쿱·2스쿱으로 읽으면 됩니다. 권장섭취량은 2025 한국인 영양소 섭취기준입니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e2ebe4] bg-[#f7fbf8]">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e2ebe4] text-[var(--foreground)]">
                    <th className={thClass}>나이</th>
                    <th className={thClass}>남자 권장량</th>
                    <th className={thClass}>1회분 / 2회분</th>
                    <th className={thClass}>여자 권장량</th>
                    <th className={thClass}>1회분 / 2회분</th>
                  </tr>
                </thead>
                <tbody>
                  {kdri.map(([age, m, f]) => (
                    <tr key={age} className="border-b border-[#eef3ef] last:border-b-0">
                      <td className={`${tdClass} font-semibold text-[var(--foreground)]`}>{age}</td>
                      <td className={tdClass}>{m}g</td>
                      <td className={tdClass}>{pct(servingProtein, m)}% / {pct(servingProtein * 2, m)}%</td>
                      <td className={tdClass}>{f}g</td>
                      <td className={tdClass}>{pct(servingProtein, f)}% / {pct(servingProtein * 2, f)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">2~4스쿱을 넣어야 1회분인 제품 {multiScoop.length}종</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              성분표에 스쿱(스푼) 수가 적힌 제품만 모았습니다. 1스쿱만 넣으면 표의 1회분 단백질보다 훨씬 적게 먹게 됩니다. 1스쿱 비중은 여자 30세 이상 50g,
              남자 19~49세 65g 기준입니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e2ebe4] bg-[#f7fbf8]">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e2ebe4] text-[var(--foreground)]">
                    <th className={thClass}>제품</th>
                    <th className={thClass}>1회분</th>
                    <th className={thClass}>1회분 단백질</th>
                    <th className={thClass}>1스쿱 단백질</th>
                    <th className={thClass}>1스쿱 비중(여 / 남)</th>
                  </tr>
                </thead>
                <tbody>
                  {multiScoop.map((d) => (
                    <tr key={d.slug} className="border-b border-[#eef3ef] last:border-b-0">
                      <td className={`${tdClass} font-semibold text-[var(--foreground)]`}>
                        <Link href={`/product/${d.slug}`} className="hover:text-[var(--accent)]">{d.label}</Link>
                      </td>
                      <td className={tdClass}>{d.scoops}스쿱({d.servingSizeG}g)</td>
                      <td className={tdClass}>{d.protein}g</td>
                      <td className={tdClass}>약 {d.perScoop}g</td>
                      <td className={tdClass}>{pct(d.perScoop, 50)}% / {pct(d.perScoop, 65)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">근력 운동을 한다면: 체중별 하루 단백질</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              국제스포츠영양학회(ISSN) 2017 입장문은 운동하는 사람에게 체중 1kg당 하루 1.4~2.0g을 권하고, 한 끼 20~40g씩 3~4시간
              간격으로 나누는 방법을 제시합니다. 아래는 1.4g·2.0g으로 계산한 하루 양과 보충제 1회분({servingProtein}g)이 차지하는 몫입니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e2ebe4] bg-[#f7fbf8]">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e2ebe4] text-[var(--foreground)]">
                    <th className={thClass}>체중</th>
                    <th className={thClass}>하루 단백질(1.4~2.0g/kg)</th>
                    <th className={thClass}>1회분 비중</th>
                  </tr>
                </thead>
                <tbody>
                  {exerciseWeights.map((w) => (
                    <tr key={w} className="border-b border-[#eef3ef] last:border-b-0">
                      <td className={`${tdClass} font-semibold text-[var(--foreground)]`}>{w}kg</td>
                      <td className={tdClass}>{Math.round(w * 1.4)}~{Math.round(w * 2)}g</td>
                      <td className={tdClass}>{pct(servingProtein, w * 2)}~{pct(servingProtein, w * 1.4)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">식사로 이미 얼마나 먹고 있나</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              국민건강영양조사 2013~2017 하루 평균 단백질 섭취량입니다. 19~49세는 평균적으로 권장섭취량을 넘지만, 75세 이상은 평균이
              권장섭취량에 못 미칩니다. 평균이라 개인마다 다르니, 끼니를 자주 거르거나 식사량이 적다면 보충제로 채울 몫이 커집니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e2ebe4] bg-[#f7fbf8]">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e2ebe4] text-[var(--foreground)]">
                    <th className={thClass}>구분</th>
                    <th className={thClass}>하루 평균 섭취량</th>
                    <th className={thClass}>권장섭취량 대비</th>
                  </tr>
                </thead>
                <tbody>
                  {actualIntake.map(([group, amount, ratio]) => (
                    <tr key={group} className="border-b border-[#eef3ef] last:border-b-0">
                      <td className={`${tdClass} font-semibold text-[var(--foreground)]`}>{group}</td>
                      <td className={tdClass}>{amount}</td>
                      <td className={tdClass}>{ratio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">2회분 이상 먹을 때 같이 볼 것</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--foreground-muted)]">
              <li>- 열량: 1회분 열량은 중앙값 {servingKcal}kcal입니다(성분표는 가루 기준). 우유에 타면 우유의 열량·단백질이 더해집니다. 제품별 열량은 프로틴 칼로리 페이지에 있습니다.</li>
              <li>- 스쿱 수: 1회분이 1스쿱인 제품도, 4스쿱인 제품도 있어서 스쿱 수보다 성분표의 1회 단백질(g)로 계산하는 편이 정확합니다.</li>
              <li>- 신장 질환이 있거나 단백질 제한 식이를 하고 있다면 보충제를 늘리기 전에 의료진과 먼저 상의하세요.</li>
            </ul>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">자주 묻는 질문</h2>
            <div className="mt-4 space-y-3">
              {faqItems.map((item) => (
                <details key={item.question} className="rounded-xl border border-[#e2ebe4] bg-[#f7fbf8] px-4 py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--foreground)]">{item.question}</summary>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-xl font-bold text-[var(--foreground)]">이어 읽기</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {relatedLinks.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-2xl border border-[#e2ebe4] bg-[#f7fbf8] p-4 transition-colors hover:bg-white">
                  <h3 className="text-sm font-semibold text-[#2d6a4f]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e8e6e3] bg-white px-5 py-4">
            <h2 className="text-sm font-bold text-[var(--foreground)]">출처</h2>
            <ul className="mt-2 space-y-1 text-xs leading-5 text-[var(--foreground-muted)]">
              {sources.map((s) => (
                <li key={s}>- {s}</li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <GuideBuySection slugs={buySlugs} />
      <Footer />
    </div>
  );
}
