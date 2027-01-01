import Link from "next/link";
import AffiliateDisclosure from "../components/AffiliateDisclosure";
import ScoredProductCard from "../components/ScoredProductCard";
import TrackedLink from "../components/TrackedLink";
import type { ProductDetailProps } from "../data/products";
import { getCategoryLabel, type FullCatalogProductCategory as ProductCategory } from "../lib/categories";

type GradeMetric = "density" | "diet" | "performance";
interface RankingItem { product: ProductDetailProps; score: number; grade: string; rank: number }
interface RankingClientProps {
  category: ProductCategory;
  metric: GradeMetric;
  heading: string;
  answer: string;
  items: RankingItem[];
  categoryCounts: Record<ProductCategory, number>;
  totalCount: number;
  currentPage: number;
  totalPages: number;
}
const METRICS: { id: GradeMetric; label: string }[] = [
  { id: "density", label: "단백질 밀도" },
  { id: "diet", label: "다이어트" },
  { id: "performance", label: "퍼포먼스" },
];
function rankingHref(category: ProductCategory, metric: GradeMetric, page = 1) {
  if (category === "drink" && metric === "density" && page === 1) return "/ranking";
  return `/ranking/${category}/${metric}/${page}`;
}
function getMetricGuide(category: ProductCategory, metric: GradeMetric) {
  if (category === "soymilk") return "점수가 높을수록 용량 대비 단백질 함량이 높은 두유입니다.";
  if (category === "powder") {
    if (metric === "density") return "1회 제공량의 칼로리 대비 단백질(g/100kcal)이 높을수록 점수가 높습니다.";
    if (metric === "diet") return "1회 제공량의 칼로리와 당류가 낮을수록 점수가 높습니다. 게이너·식사대용은 열량이 커서 뒤로 갑니다.";
    return "1회 단백질 양과 칼로리·당류 균형으로 운동 후 보충 효율을 계산한 점수입니다.";
  }
  if (category === "chicken") {
    if (metric === "density") return "100g당 단백질(g)이 높을수록 점수가 높습니다.";
    if (metric === "diet") return "1팩의 칼로리와 당류가 낮을수록 점수가 높습니다. 나트륨은 점수에 넣지 않고 상품 카드에 따로 표시합니다.";
    return "1팩 단백질 양과 칼로리·당류 균형으로 계산한 운동 후 보충 효율입니다.";
  }
  if (category === "snack") {
    if (metric === "density") return "100g당 단백질(g)이 높을수록 점수가 높습니다.";
    if (metric === "diet") return "1봉의 칼로리와 당류가 낮을수록 점수가 높습니다. 봉지가 작으면 유리하니 용량도 함께 보세요.";
    return "1봉 단백질 양과 칼로리·당류 균형으로 계산한 점수입니다.";
  }
  if (category === "shake") {
    if (metric === "density") return "칼로리 대비 단백질 함량이 높은 쉐이크를 먼저 보고 싶을 때 확인하면 좋습니다.";
    if (metric === "diet") return "1포의 칼로리와 당류가 낮을수록 점수가 높습니다. 단백질 양은 점수에 넣지 않으니 카드에서 함께 보세요.";
    return "1포 단백질 양을 칼로리·당류와 함께 계산한 점수입니다.";
  }
  return metric === "diet"
    ? "점수가 높을수록 다이어트 기준에서 더 유리한 제품입니다."
    : "점수가 높을수록 해당 기준에서 더 유리한 제품입니다.";
}
function getCategoryRankingDescription(category: ProductCategory, metric: GradeMetric) {
  if (category === "soymilk") return "두유는 1팩 용량 대비 단백질(g/100mL)이 높은 순서로 정리했습니다. 단백질 구간(고단백·강화·일반)은 상품 카드와 목록 필터에서 확인할 수 있습니다.";
  if (category === "powder") return "파우더는 1회 제공량 기준 성분표로 계산했습니다. 웨이·아이솔레이트·식물성·게이너가 함께 있으니 종류는 상품 카드에서 확인하세요.";
  if (category === "chicken") return "닭가슴살은 1팩(100~120g) 성분표로 닭가슴살끼리 비교했습니다. 통살·스테이크·소시지·큐브가 함께 있으니 종류는 상품 카드에서 확인하세요.";
  if (category === "snack") return "단백질 과자는 1봉(1개) 성분표가 있는 칩·퍼프·쿠키·웨하스끼리 비교했습니다. 100g당 수치만 있는 시리얼·그래놀라는 1봉 기준이 없어 순위에서 뺐습니다.";
  if (category === "shake") {
    if (metric === "density") return "쉐이크는 칼로리 대비 단백질 함량 차이가 커서, 같은 파우치형이어도 실제 체감이 크게 갈립니다.";
    if (metric === "diet") return "쉐이크 다이어트 점수는 1포의 칼로리와 당류로 계산합니다. 1포 용량이 작은 제품이 유리하니 용량도 함께 보세요.";
    return "쉐이크 퍼포먼스 점수는 1포 단백질 양이 많고 칼로리·당류가 낮을수록 높습니다.";
  }
  return "단백질 밀도, 다이어트, 퍼포먼스 세 기준을 100점 환산으로 비교해 바로 고를 수 있게 정리했습니다.";
}
export default function RankingClient({ category, metric, heading, answer, items, categoryCounts, totalCount, currentPage, totalPages }: RankingClientProps) {
  // 두유는 단백질 밀도 기준만 제공한다(다이어트·퍼포먼스 점수와 A~D 등급은 음료·바 기준이라 두유에는 쓰지 않는다).
  const metrics = category === "soymilk" ? METRICS.filter((item) => item.id === "density") : METRICS;
  const metricLabel = METRICS.find((item) => item.id === metric)?.label ?? "점수";
  return (
    <>
      <section className="w-full border-b border-t" style={{ background: "#FAF8F3", borderColor: "#E7DFC9" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5">
          <h1 className="text-2xl font-bold md:text-3xl" style={{ color: "#16412D" }}>{heading}</h1>
          {answer ? <p className="mt-2 max-w-3xl break-keep text-sm font-semibold leading-6 text-[#2F3B33]">{answer}</p> : null}
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">{getCategoryRankingDescription(category, metric)}</p>
          <p className="mt-2 text-xs leading-5 text-[var(--foreground-muted)]">판매량이나 구매 건수 순위가 아닌 등록된 영양성분 기준의 객관적 비교입니다. 행동 기반 관심도는 실시간 인기에서 별도로 확인할 수 있습니다.</p>
          <AffiliateDisclosure className="mb-0 mt-2" />
        </div>
      </section>
      <main className="mx-auto max-w-[1200px] px-4 py-6 md:px-6">
        <nav aria-label="제품 종류" className="mb-4 flex flex-wrap gap-2">
          {(["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"] as ProductCategory[]).map((categoryKey) => (
            <Link key={categoryKey} href={rankingHref(categoryKey, "density")} prefetch={false}
              aria-current={category === categoryKey ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${category === categoryKey ? "border-[#16412D] bg-[#16412D] text-white" : "border-[#DCE6DE] bg-white text-[#16412D] hover:bg-[#F5F8F5]"}`}>
              {getCategoryLabel(categoryKey)} {categoryCounts[categoryKey]}
            </Link>
          ))}
        </nav>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8e6e3] bg-[#fafaf8] px-4 py-3 text-xs leading-5 text-[var(--foreground-muted)]">
          <p>기준: 등록 제품의 단백질·당류·칼로리·단백질 밀도 · 행동 데이터 미사용</p>
          <TrackedLink href="/trending" trackingLabel="실시간 인기 순위 보기" trackingSection="ranking_methodology" trackingPageType="ranking" className="shrink-0 font-semibold text-[#16412D] hover:underline">실시간 인기 보기</TrackedLink>
        </div>
        <nav aria-label="평가 기준" className="flex gap-2 rounded-[10px] border border-[#DCE6DE] bg-[#F5F8F5] p-1.5">
          {metrics.map((item) => (
            <Link key={item.id} href={rankingHref(category, item.id)} prefetch={false} aria-current={metric === item.id ? "page" : undefined}
              className={`rounded-[8px] px-3 py-2 text-sm font-semibold transition-colors ${metric === item.id ? "bg-[#E8F0EA] text-[#16412D]" : "text-[#6b7280]"}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="mt-4 text-xs text-[#999]">{getMetricGuide(category, metric)} · 총 {totalCount}개 제품</p>
        {items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--background-card)] px-5 py-10 text-center">
            <p className="text-base font-semibold text-[var(--foreground)]">{getCategoryLabel(category)} 순위 데이터가 아직 없습니다.</p>
            <p className="mt-2 text-sm text-[var(--foreground-muted)]">제품 데이터가 추가되면 같은 기준으로 자동 계산됩니다.</p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <ScoredProductCard key={item.product.slug} product={item.product} rank={item.rank} score={item.score}
                metricLabel={metricLabel} grade={category === "soymilk" ? undefined : item.grade} scoreCaption="100점 환산" compact />
            ))}
          </div>
        )}
        {totalPages > 1 ? (
          <nav aria-label="랭킹 페이지" className="mt-6 flex items-center justify-center gap-3 text-sm">
            {currentPage > 1 ? <Link href={rankingHref(category, metric, currentPage - 1)} prefetch={false} rel="prev" className="rounded-lg border px-4 py-2 hover:bg-[#F5F8F5]">← 이전</Link> : null}
            <span>{currentPage} / {totalPages}</span>
            {currentPage < totalPages ? <Link href={rankingHref(category, metric, currentPage + 1)} prefetch={false} rel="next" className="rounded-lg border px-4 py-2 hover:bg-[#F5F8F5]">다음 →</Link> : null}
          </nav>
        ) : null}
      </main>
    </>
  );
}
