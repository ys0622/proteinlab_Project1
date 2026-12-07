"use client";

import Link from "next/link";
import { useState } from "react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import CategoryTabs from "../components/CategoryTabs";
import CommercialAdSection from "../components/CommercialAdSection";
import type { FullCatalogProductCategory } from "../lib/categories";
import productCategoryCounts from "../data/productCategoryCounts.json";

const GRADE_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  A: { color: "#1B7F5B", bg: "#E7F3EC", border: "#1B7F5B" },
  B: { color: "#4C7BD9", bg: "#EAF2FF", border: "#4C7BD9" },
  C: { color: "#F08A24", bg: "#FFF1E6", border: "#F08A24" },
  D: { color: "#999", bg: "#f3f3f3", border: "#bbb" },
};

interface UnifiedRow {
  grade: string;
  density: string;
  diet: string;
  performance: string;
}

const DRINK_ROWS: UnifiedRow[] = [
  { grade: "A", density: "8g/100mL 이상 (상위 20%)", diet: "칼로리·당류 부담 최소 (상위 20%)", performance: "단백질 보충 효율 최상위 (상위 20%)" },
  { grade: "B", density: "6~8g/100mL (상위 50%)", diet: "평균 이상 효율 (상위 50%)", performance: "평균 이상 효율 (상위 50%)" },
  { grade: "C", density: "4~6g/100mL (상위 80%)", diet: "평균 수준 (상위 80%)", performance: "평균 수준 (상위 80%)" },
  { grade: "D", density: "4g/100mL 미만", diet: "칼로리·당류 부담 높음", performance: "하위 20%" },
];

const BAR_ROWS: UnifiedRow[] = [
  { grade: "A", density: "칼로리 대비 단백질 효율 최상위 (상위 20%)", diet: "칼로리·당류 부담 최소 (상위 20%)", performance: "단백질 보충 효율 최상위 (상위 20%)" },
  { grade: "B", density: "칼로리 대비 단백질 효율 우수 (상위 50%)", diet: "평균 이상 효율 (상위 50%)", performance: "평균 이상 효율 (상위 50%)" },
  { grade: "C", density: "칼로리 대비 단백질 효율 보통 (상위 80%)", diet: "평균 수준 (상위 80%)", performance: "평균 수준 (상위 80%)" },
  { grade: "D", density: "칼로리 대비 단백질 효율 낮음 (하위 20%)", diet: "칼로리·당류 부담 높음", performance: "하위 20%" },
];

const YOGURT_ROWS: UnifiedRow[] = [
  { grade: "A", density: "10g/100g 이상 (상위 20%)", diet: "칼로리·당류 부담 최소 (상위 20%)", performance: "단백질 보충 효율 최상위 (상위 20%)" },
  { grade: "B", density: "7~10g/100g (상위 50%)", diet: "평균 이상 효율 (상위 50%)", performance: "평균 이상 효율 (상위 50%)" },
  { grade: "C", density: "6~7g/100g (상위 80%)", diet: "평균 수준 (상위 80%)", performance: "평균 수준 (상위 80%)" },
  { grade: "D", density: "6g/100g 미만", diet: "칼로리·당류 부담 높음", performance: "하위 20%" },
];

const SHAKE_ROWS: UnifiedRow[] = [
  { grade: "A", density: "100kcal당 단백질 효율 최상위 (상위 20%)", diet: "칼로리·당류 부담 최소 (상위 20%)", performance: "단백질 보충 효율 최상위 (상위 20%)" },
  { grade: "B", density: "100kcal당 단백질 효율 우수 (상위 50%)", diet: "평균 이상 효율 (상위 50%)", performance: "평균 이상 효율 (상위 50%)" },
  { grade: "C", density: "100kcal당 단백질 효율 보통 (상위 80%)", diet: "평균 수준 (상위 80%)", performance: "평균 수준 (상위 80%)" },
  { grade: "D", density: "100kcal당 단백질 효율 낮음 (하위 20%)", diet: "칼로리·당류 부담 높음", performance: "하위 20%" },
];

const FAQ = [
  {
    q: "단백질 음료 등급은 어떻게 계산하나요?",
    a: "단백질 밀도, 다이어트, 퍼포먼스 3개 지표를 각각 계산하고 전체 제품 대비 상대 순위 기준으로 A~D 등급을 부여합니다.",
  },
  {
    q: "가격이 등급에 영향을 주나요?",
    a: "아니요. 등급은 영양성분 기반 지표로만 계산하며 가격은 별도 참고 정보입니다.",
  },
  {
    q: "식물성 제품도 같은 기준으로 계산하나요?",
    a: "네. 같은 제품군 안에서는 동일한 지표와 동일한 등급 구간으로 계산합니다.",
  },
  {
    q: "단백질 요거트도 같은 방식으로 계산하나요?",
    a: "네. 단백질 요거트도 같은 카테고리 내부에서 단백질 밀도, 다이어트, 퍼포먼스 지표를 각각 계산한 뒤 상대 순위 기준으로 A~D 등급을 부여합니다.",
  },
  {
    q: "쉐이크도 같은 방식으로 계산하나요?",
    a: "네. 파우치형 단백질 쉐이크도 같은 카테고리 내부에서 단백질 밀도, 다이어트, 퍼포먼스 지표를 각각 계산한 뒤 상대 순위 기준으로 A~D 등급을 부여합니다.",
  },
  {
    q: "두유·파우더·닭가슴살·과자는 등급이 없나요?",
    a: "두유는 A~D 등급 대신 1팩 단백질로 고단백(11g 이상)·단백질 강화(8~10g)·일반(5~7g) 구간을 나눕니다. 파우더·닭가슴살·단백질 과자는 제품 페이지에 등급을 붙이지 않고, 같은 종류끼리 단백질 밀도·다이어트·퍼포먼스 순위로 비교합니다. 기준은 파우더 1회 제공량, 닭가슴살 1팩, 과자 1봉이며 100g당 수치만 있는 시리얼·그래놀라는 순위에서 뺍니다.",
  },
  {
    q: "어떤 제품을 등록하나요?",
    a: "카테고리마다 등록 기준이 있습니다. 음료는 1병 단백질 8g 이상, 바는 1개 5g 이상, 쉐이크·파우더는 1회 10g 이상, 요거트·두유는 1개 5g 이상, 닭가슴살은 1팩 15g 이상입니다. 단백질 과자·시리얼은 칩·퍼프·쿠키·웨하스가 1봉(1개) 5g 이상, 시리얼·그래놀라가 100g당 15g 이상입니다. 일반 과자와 냉동 쿠키는 제외하고 혼합 세트는 맛별로 등록합니다. 자세한 기준은 데이터 방법론 페이지에 있습니다.",
  },
];

export default function GradeCriteriaPage() {
  const [productType, setProductType] = useState<FullCatalogProductCategory>("drink");
  const categoryCounts = productCategoryCounts;
  const rows =
    productType === "drink"
      ? DRINK_ROWS
      : productType === "bar"
        ? BAR_ROWS
        : productType === "yogurt"
          ? YOGURT_ROWS
          : SHAKE_ROWS;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <section className="w-full border-t border-b" style={{ background: "#FAF8F3", borderColor: "#E7DFC9" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-4 md:px-6 md:py-5">
          <h1 className="text-2xl font-bold leading-tight md:text-3xl" style={{ color: "#16412D" }}>
            등급 산정 기준
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            단백질 밀도, 다이어트, 퍼포먼스 등급은 아래 기준으로 산정합니다. 모두 영양성분 기반이며 제조사 공개 자료를 기준으로 정리했습니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-6 md:px-6">
        <CategoryTabs
          activeCategory={productType}
          counts={categoryCounts}
          onSelect={setProductType}
          stickyMobile
          className="mb-4"
        />

        {productType === "powder" ? (
          <div className="mt-3 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <p className="text-sm font-semibold" style={{ color: "#16412D" }}>파우더는 제품 페이지에 등급을 붙이지 않고, 파우더끼리 순위로 비교합니다</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>모든 수치는 성분표의 1회 제공량(1스쿱 등) 기준입니다.</li>
              <li>단백질 밀도: 1회 제공량의 100kcal당 단백질(g)이 높을수록 위입니다.</li>
              <li>다이어트: 1회 제공량의 칼로리와 당류가 낮을수록 위입니다. 게이너·식사대용은 열량이 커서 뒤로 갑니다.</li>
              <li>퍼포먼스: 1회 단백질 양과 칼로리·당류 균형으로 계산한 운동 후 보충 효율입니다.</li>
              <li>순위 화면의 A~D는 등록된 파우더 안에서 상위 20%·50%·80%·나머지로 나눈 구간입니다.</li>
            </ul>
            <Link href="/ranking/powder/density/1" className="mt-2 inline-block text-xs font-semibold text-[var(--accent)] hover:underline">
              파우더 순위 보기 →
            </Link>
          </div>
        ) : productType === "chicken" ? (
          <div className="mt-3 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <p className="text-sm font-semibold" style={{ color: "#16412D" }}>닭가슴살은 제품 페이지에 등급을 붙이지 않고, 닭가슴살끼리 순위로 비교합니다</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>모든 수치는 성분표의 1팩(100~120g) 기준입니다.</li>
              <li>단백질 밀도: 100g당 단백질(g)이 높을수록 위입니다.</li>
              <li>다이어트: 1팩의 칼로리와 당류가 낮을수록 위입니다.</li>
              <li>퍼포먼스: 1팩 단백질 양과 칼로리·당류 균형으로 계산한 운동 후 보충 효율입니다.</li>
              <li>나트륨은 제품마다 차이가 커서 점수에 섞지 않고 상품 카드·제품 페이지에 따로 표시합니다.</li>
              <li>순위 화면의 A~D는 등록된 닭가슴살 안에서 상위 20%·50%·80%·나머지로 나눈 구간입니다.</li>
            </ul>
            <Link href="/ranking/chicken/density/1" className="mt-2 inline-block text-xs font-semibold text-[var(--accent)] hover:underline">
              닭가슴살 순위 보기 →
            </Link>
          </div>
        ) : productType === "snack" ? (
          <div className="mt-3 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <p className="text-sm font-semibold" style={{ color: "#16412D" }}>단백질 과자는 제품 페이지에 등급을 붙이지 않고, 과자끼리 순위로 비교합니다</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>칩·퍼프·쿠키·웨하스는 성분표의 1봉(1개) 기준으로 비교합니다.</li>
              <li>단백질 밀도: 100g당 단백질(g)이 높을수록 위입니다.</li>
              <li>다이어트: 1봉의 칼로리와 당류가 낮을수록 위입니다. 봉지가 작을수록 유리하니 용량도 함께 보세요.</li>
              <li>퍼포먼스: 1봉 단백질 양과 칼로리·당류 균형으로 계산한 점수입니다.</li>
              <li>100g당 수치만 표기된 시리얼·그래놀라는 1회 기준이 없어 순위에서 빼고, 제품 페이지에서 100g당 수치로 봅니다.</li>
              <li>순위 화면의 A~D는 순위에 든 과자 안에서 상위 20%·50%·80%·나머지로 나눈 구간입니다.</li>
            </ul>
            <Link href="/ranking/snack/density/1" className="mt-2 inline-block text-xs font-semibold text-[var(--accent)] hover:underline">
              단백질 과자 순위 보기 →
            </Link>
          </div>
        ) : productType === "soymilk" ? (
          <div className="mt-3 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <p className="text-sm font-semibold" style={{ color: "#16412D" }}>두유는 A~D 등급 대신 1팩 단백질 구간으로 나눕니다</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>고단백: 1팩 단백질 11g 이상(1일 기준치 55g의 20%)</li>
              <li>단백질 강화: 8~10g · 일반: 5~7g</li>
              <li>등록 기준은 250mL 이하 소포장, 대두 기반, 1팩 단백질 g 표기 5g 이상입니다.</li>
            </ul>
          </div>
        ) : (
        <>
        <div className="md:hidden">
          <div className="flex items-center gap-2 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-3 py-2 text-xs text-[#6b7280]">
            <span aria-hidden="true">←</span>
            <span className="flex-1">좌우로 넘겨보세요. 다이어트 오른쪽에 퍼포먼스 기준이 있습니다.</span>
            <span aria-hidden="true">→</span>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-[#e8e6e3]">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <colgroup>
              <col style={{ width: "72px" }} />
              <col style={{ width: "228px" }} />
              <col style={{ width: "228px" }} />
              <col style={{ width: "228px" }} />
            </colgroup>
            <thead>
              <tr style={{ background: "#f9f8f5" }}>
                <th className="px-4 py-2.5 text-center font-semibold" style={{ color: "#6b6b6b" }}>
                  등급
                </th>
                <th className="border-l border-[#e8e6e3] px-4 py-2.5 text-left font-semibold whitespace-nowrap" style={{ color: "#6b6b6b" }}>
                  단백질 밀도
                </th>
                <th className="border-l border-[#e8e6e3] px-4 py-2.5 text-left font-semibold whitespace-nowrap" style={{ color: "#6b6b6b" }}>
                  다이어트
                </th>
                <th className="border-l border-[#e8e6e3] px-4 py-2.5 text-left font-semibold whitespace-nowrap" style={{ color: "#6b6b6b" }}>
                  퍼포먼스
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const color = GRADE_COLORS[row.grade];
                return (
                  <tr key={row.grade} className="border-t border-[#f0eeeb]">
                    <td className="px-4 py-3 text-center" style={{ background: color.bg }}>
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                        style={{
                          background: color.bg,
                          color: color.color,
                          border: `1.5px solid ${color.border}`,
                        }}
                      >
                        {row.grade}
                      </span>
                    </td>
                    <td className="border-l border-[#f0eeeb] px-4 py-3 leading-relaxed" style={{ color: "#3d3d3d" }}>
                      {row.density}
                    </td>
                    <td className="border-l border-[#f0eeeb] px-4 py-3 leading-relaxed" style={{ color: "#3d3d3d" }}>
                      {row.diet}
                    </td>
                    <td className="border-l border-[#f0eeeb] px-4 py-3 leading-relaxed" style={{ color: "#3d3d3d" }}>
                      {row.performance}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
        )}

        {productType === "shake" && (
          <div className="mt-4 rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <p className="text-xs font-semibold" style={{ color: "#6b6b6b" }}>쉐이크 등급 산정 기준 안내</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>쉐이크 등급은 1회분 파우치·스틱 제품의 영양성분을 기준으로 카테고리 내에서 상대 비교합니다. 통에 든 제품은 파우더로 따로 봅니다.</li>
              <li>단백질 밀도는 100kcal당 단백질(g) 기준으로 산출됩니다.</li>
              <li>음료(100mL 기준)와 직접 비교되지 않으며, 쉐이크 제품 간 상대 평가입니다.</li>
            </ul>
          </div>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <h3 className="text-xs font-semibold" style={{ color: "#1B7F5B" }}>
              단백질 밀도
            </h3>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>제품 유형별 기준 단위에 맞춰 비교합니다.</li>
              <li>음료는 mL, 요거트와 바는 g 기준으로 해석합니다.</li>
              <li>쉐이크·파우더는 100kcal당 단백질, 닭가슴살·과자는 100g당 단백질로 봅니다.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <h3 className="text-xs font-semibold" style={{ color: "#4C7BD9" }}>
              다이어트
            </h3>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>칼로리와 당류 부담을 함께 봅니다.</li>
              <li>같은 카테고리 안에서만 상대 비교합니다.</li>
              <li>카테고리가 달라도 등급 계산 경로는 동일한 구조를 씁니다.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-[#e8e6e3] bg-[#FFFDF8] px-4 py-3.5" style={{ borderRadius: "16px" }}>
            <h3 className="text-xs font-semibold" style={{ color: "#F08A24" }}>
              퍼포먼스
            </h3>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed" style={{ color: "#6b6b6b" }}>
              <li>단백질 보충 효율과 실제 섭취 체감을 같이 반영합니다.</li>
              <li>추천과 랭킹도 같은 데이터 구조를 사용합니다.</li>
              <li>두유는 1팩 단백질 구간, 파우더·닭가슴살·과자는 같은 종류끼리 순위로 비교합니다.</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-xl border border-[#e8e6e3] bg-white px-4 py-3">
              <p className="text-sm font-semibold text-[var(--foreground)]">{item.q}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--foreground-muted)]">{item.a}</p>
            </div>
          ))}
        </div>
        <CommercialAdSection pageType="feed" className="mt-6" />
      </main>

      <Footer />
    </div>
  );
}
