import Image from "next/image";
import Link from "next/link";
import { buildGuideJsonLd } from "@/app/lib/guideJsonLd";
import { yogurtProducts } from "@/app/data/products";
import { formatProductLabel } from "@/app/lib/productLabel";
import { getProductImageUrl } from "@/app/lib/productImage";
import { buildGuideRankingList } from "@/app/components/GuideRankingList";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideNextReads from "@/app/components/GuideNextReads";
import GuideBuySection from "@/app/components/GuideBuySection";
import CategoryDataSection from "@/app/components/CategoryDataSection";

// 당류가 100g당 3g 이하인 플레인 그릭요거트를 100g당 단백질 순으로 센다(2026-12-29). 같은 제품의 다른 용량은 하나로 친다.
const per100 = (value: number, capacity?: string) => (value / parseFloat(capacity ?? "")) * 100;
const fmt = (value: number) => (Math.round(value * 10) / 10).toString();
const plainGreek = yogurtProducts
  .filter((p) => p.flavor === "플레인" && p.name.includes("그릭") && !/드링크|Drink/.test(p.name) && /^\d+g/.test(p.capacity ?? "") && p.sugar != null)
  .map((p) => ({ product: p, protein: per100(p.proteinPerServing, p.capacity), sugar: per100(p.sugar ?? 0, p.capacity), kcal: per100(p.calories ?? 0, p.capacity) }))
  .filter((row) => row.sugar <= 3.05)
  .sort((a, b) => b.protein - a.protein || a.sugar - b.sugar || parseFloat(a.product.capacity ?? "") - parseFloat(b.product.capacity ?? ""));
const lineOf = (name: string) => name.replace(/\s*\d+g.*$/, "").trim();
const greekRanking = plainGreek.filter(
  (row, index) => plainGreek.findIndex((other) => other.product.brand === row.product.brand && lineOf(other.product.name) === lineOf(row.product.name)) === index,
);
const nameOf = (product: { brand: string; name: string }) => lineOf(formatProductLabel(product.brand, product.name));
const top = greekRanking[0];
const highCount = greekRanking.filter((row) => row.protein >= 10).length;
const TITLE_SLUGS = ["greekday-nofat-pro22-100", "greekday-signature-100", "maeil-bio-greek-unsweetened-150"];
const rankingColumns = ["단백질", "당류", "열량", "용량"];
const rankingRows = greekRanking.map((row, index) => ({
  label: `${index + 1}. ${nameOf(row.product)}`,
  slug: row.product.slug,
  values: [`${fmt(row.protein)}g`, `${fmt(row.sugar)}g`, `${Math.round(row.kcal)}kcal`, row.product.capacity ?? "-"],
}));
const answer = `당류가 100g당 3g 이하인 플레인 그릭요거트 ${greekRanking.length}종 가운데 단백질이 가장 많은 제품은 ${nameOf(top.product)}(100g당 ${fmt(top.protein)}g·당류 ${fmt(top.sugar)}g)입니다. 단백질이 100g당 10g 이상인 제품은 ${highCount}종이고, 가장 적은 제품은 ${fmt(greekRanking[greekRanking.length - 1].protein)}g입니다.`;
export const metadata = {
  alternates: { canonical: "https://proteinlab.kr/guides/product-selection-comparison/unsweetened-greek-yogurt-guide" },
  title: "무가당 그릭요거트 추천 기준 | 당류·단백질 밀도 비교",
  description: `당류가 100g당 3g 이하인 플레인 그릭요거트 ${greekRanking.length}종을 100g당 단백질 순으로 비교했습니다. 1위 ${fmt(top.protein)}g부터 당류·열량까지 성분표로 확인하세요.`,
};

const rules = [
  {
    title: "무가당 여부 먼저 확인",
    body: "플레인처럼 보여도 실제로는 저당 제품인 경우가 있어 당류 표기와 제품명을 함께 확인해야 합니다.",
  },
  {
    title: "그릭은 밀도가 핵심",
    body: "무가당 그릭요거트는 단백질 g보다 100g당 단백질 밀도를 먼저 봐야 진짜 고단백 제품을 가리기 쉽습니다.",
  },
  {
    title: "총용량과 1회 기준 병행",
    body: "450g, 800g 제품은 총단백질만 커 보일 수 있어 1회 섭취 기준과 100g 기준을 함께 읽어야 착시가 줄어듭니다.",
  },
];

const compareRows = [
  ["당류", "0~5g 구간 우선", "무가당 여부를 판단하는 출발점"],
  ["단백질 밀도", "100g당 수치 비교", "그릭 제품군 안에서 가장 유용한 기준"],
  ["칼로리", "밀도와 함께 보기", "밀도는 높아도 총열량이 과한 제품은 따로 분리"],
  ["용량", "100g 기준 병행", "대용량 착시를 줄이기 위한 포인트"],
];

const faqItems = [
  {
    question: "무가당 그릭요거트 중 단백질이 가장 많은 제품은 무엇인가요?",
    answer: `${greekRanking.slice(0, 5).map((row) => `${nameOf(row.product)} ${fmt(row.protein)}g`).join(", ")} 순입니다(100g당 단백질, 당류 100g당 3g 이하 플레인 그릭요거트 ${greekRanking.length}종 기준).`,
  },
  {
    question: "플레인이라고 적혀 있으면 무조건 무가당인가요?",
    answer: "아닙니다. 플레인처럼 보여도 실제로는 당류가 포함된 제품인 경우가 있어서, 제품명만 보지 말고 영양성분표의 당류 수치를 직접 확인해야 합니다.",
  },
  {
    question: "그릭요거트는 단백질 총량과 밀도 중 무엇이 더 중요한가요?",
    answer: "그릭요거트는 100g당 단백질 밀도를 먼저 보는 것이 중요합니다. 총단백질 g만 보면 대용량 제품이 무조건 유리해 보이는 착시가 생길 수 있습니다.",
  },
  {
    question: "450g, 800g 같은 대용량 제품은 어떻게 비교해야 하나요?",
    answer: "총단백질만 보지 말고 100g 기준 밀도와 1회 섭취 기준을 함께 확인해야 합니다. 대용량 제품은 총량이 커 보여도 실제 밀도는 낮을 수 있습니다.",
  },
];

export default function UnsweetenedGreekYogurtGuidePage() {
  const jsonLd = buildGuideJsonLd({
    title: "무가당 그릭요거트 추천 기준 | 당류·단백질 밀도 비교",
    description: metadata.description,
    url: "https://proteinlab.kr/guides/product-selection-comparison/unsweetened-greek-yogurt-guide",
    datePublished: "2026-03-01",
    dateModified: "2026-12-29",
    faq: faqItems,
  });

  return (
    <div className="min-h-screen bg-white">
      {jsonLd.map((item, i) => (<script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />))}

      <Header />
      <section
        className="w-full border-t border-b bg-[var(--hero-bg)]"
        style={{ borderColor: "var(--hero-border)" }}
      >
        <div className="mx-auto max-w-[1200px] px-4 py-5 md:px-6 md:py-6">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--foreground-muted)]">
            <Link href="/guides">가이드</Link>
            <span>/</span>
            <Link href="/guides/product-selection-comparison">제품 선택 & 비교</Link>
            <span>/</span>
            <span>무가당 그릭요거트 추천 기준</span>
          </div>
          <div className="mt-3">
            <span className="rounded-md bg-[#eaf0f6] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4a6178]">
              TRACK B
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">
            무가당 그릭요거트는 당류와 단백질 밀도를 같이 봐야 합니다
          </h1>
          <p className="mt-2 max-w-3xl break-keep text-sm font-semibold leading-6 text-[#2F3B33]">{answer}</p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            무가당 그릭요거트는 플레인 대용량 제품과 섞여 있어 제품명만으로는 비교가 어렵습니다.
            당류, 100g당 단백질 밀도, 칼로리, 용량을 함께 읽는 흐름을 정리합니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">무가당 그릭요거트 기준 3가지</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {rules.map((item) => (
                <article key={item.title} className="rounded-2xl border border-[#dce8df] bg-[#f6fbf7] p-4">
                  <h3 className="text-sm font-semibold text-[#24543d]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>
          <GuideBuySection slugs={TITLE_SLUGS} variant="top" />

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">당류 낮은 플레인 그릭요거트 단백질 순위</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
              단백질·당류·열량은 모두 100g 기준으로 바꾼 값입니다. 무가당이라고 적지 않은 제품도 있으니, 설탕을 넣었는지는 원재료명에서 확인하세요.
            </p>
            {buildGuideRankingList({ columns: rankingColumns, rows: rankingRows })}
            <div className="mt-5 hidden md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">제품</th>
                    {rankingColumns.map((column) => (
                      <th key={column} className="whitespace-nowrap px-3 py-3 font-semibold">{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rankingRows.map((row) => {
                    const image = getProductImageUrl(row.slug);
                    return (
                      <tr key={row.slug} className="border-b border-[#f0eeeb] last:border-b-0">
                        <td className="px-3 py-2">
                          <Link href={`/product/${row.slug}`} className="flex items-center gap-3 font-medium text-[var(--foreground)] hover:underline">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#e8edf3] bg-white">
                              {image ? <Image src={image} alt="" width={48} height={48} className="h-full w-full object-contain p-0.5" /> : null}
                            </span>
                            {row.label}
                          </Link>
                        </td>
                        {row.values.map((value, index) => (
                          <td key={rankingColumns[index]} className="whitespace-nowrap px-3 py-2 text-[var(--foreground)]">{value}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-white px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">비교 체크표</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">항목</th>
                    <th className="px-3 py-3 font-semibold">기준</th>
                    <th className="px-3 py-3 font-semibold">메모</th>
                  </tr>
                </thead>
                <tbody>
                  {compareRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-[var(--foreground)]">{row[0]}</td>
                      <td className="px-3 py-3 text-[var(--foreground-muted)]">{row[1]}</td>
                      <td className="px-3 py-3 text-[var(--foreground-muted)]">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[28px] border border-[#e2ebe4] bg-[#f7fbf8] px-5 py-5 shadow-[0_18px_50px_rgba(20,32,24,0.04)]">
            <h2 className="text-xl font-bold text-[var(--foreground)]">💬 자주 묻는 질문</h2>
            <div className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <div key={item.question} className="rounded-xl border border-[#dce8df] bg-white px-4 py-4">
                  <p className="text-sm font-semibold text-[var(--foreground)]">Q. {item.question}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">A. {item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <CategoryDataSection category="yogurt" mode="lowSugar" />
      <GuideBuySection slugs={TITLE_SLUGS} />
      <GuideNextReads path="/guides/product-selection-comparison/unsweetened-greek-yogurt-guide" />
      <Footer />
    </div>
  );
}
