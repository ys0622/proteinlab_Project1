import { buildGuideJsonLd } from "@/app/lib/guideJsonLd";
﻿import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import GuideNextReads from "@/app/components/GuideNextReads";
import GuideBuySection from "@/app/components/GuideBuySection";
import CategoryDataSection from "@/app/components/CategoryDataSection";

export const metadata = {
  alternates: { canonical: "https://proteinlab.kr/guides/running/basics" },
  title: "러너를 위한 단백질 가이드 | 필요량·타이밍·종류",
  description:
    "러닝·마라톤 훈련 중 단백질 필요량, 섭취 타이밍, 단백질 종류별 활용법을 과학적 근거로 정리했습니다.",
};

const intakeRows = [
  ["일반 훈련", "1.6 g/kg", "96g", "112g", "128g"],
  ["고강도 훈련", "1.8~2.0 g/kg", "108~120g", "126~140g", "144~160g"],
  ["일반 성인(한국 권장섭취량)", "0.91 g/kg", "55g", "64g", "73g"],
];

const timingRows = [
  ["운동 전후", "20~30g", "회복을 돕는 보충 (시간은 엄격하지 않고 하루 총량이 더 중요)"],
  ["취침 전", "20~30g", "야간 회복용 선택지 (개인차가 있음)"],
  ["하루 3~4회 분산", "1회 20~40g", "ISSN은 3~4시간 간격의 분산 섭취를 제시"],
];

const proteinTypeRows = [
  ["유청(Whey) / 분리유청(WPI)", "빠름", "운동 직후", "류신 함량 높아 근합성 효과 뛰어남"],
  ["카제인", "느림", "취침 전·식사 간 간식", "포만감 지속, 야간 회복 적합"],
  ["식물성 (대두·완두)", "중간", "평시·식사 대용", "비건·유제품 민감자 적합"],
];

function ImageSlot({ alt }: { alt: string }) {
  return (
    <div
      className="mt-4 rounded-2xl border border-dashed border-[#d9d4cd] bg-white px-5 py-8 text-center"
      role="img"
      aria-label={alt}
    >
      <p className="text-xs font-semibold tracking-[0.08em] text-[#8f8a84]">IMAGE SLOT</p>
      <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{alt}</p>
    </div>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="mt-4 rounded-xl border border-[#eef1f3] bg-white px-4 py-4 text-sm leading-6 text-[var(--foreground-muted)]">
      {children}
    </blockquote>
  );
}

export default function RunningBasicsPage() {
  const jsonLd = buildGuideJsonLd({
    title: "러너를 위한 단백질 가이드 | 필요량·타이밍·종류",
    description: "러닝·마라톤 훈련 중 단백질 필요량, 섭취 타이밍, 단백질 종류별 활용법을 과학적 근거로 정리했습니다.",
    url: "https://proteinlab.kr/guides/running/basics",
    datePublished: "2026-03-01",
    dateModified: "2026-05-29",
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
            <Link href="/guides" className="hover:text-[var(--accent)]">
              가이드
            </Link>
            <span>/</span>
            <Link href="/guides/fitness-lifestyle" className="hover:text-[var(--accent)]">
              💪 운동 &amp; 라이프스타일
            </Link>
            <span>/</span>
            <span>러닝 &amp; 마라톤</span>
          </div>

          <div className="mt-3">
            <span className="rounded-md bg-[#eef4ea] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#4c7a57]">
              TRACK D
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">
            러너를 위한 단백질 가이드
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--foreground-muted)]">
            러닝은 근육을 소모하는 운동입니다. 단백질을 얼마나, 언제, 어떤 종류로 먹느냐에 따라
            회복 속도와 훈련 효과가 달라집니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e8e6e3] bg-[#fffdf8] px-5 py-5">
            <h2 className="text-xl font-bold text-[var(--foreground)]">러너의 하루 단백질 권장량</h2>
            <p className="mt-4 text-sm leading-6 text-[var(--foreground-muted)]">
              운동하는 성인의 하루 단백질 섭취 범위로는 체중 1kg당 1.4~2.0g(ISSN 2017)이 자주 인용되며,
              한국 성인 권장섭취량(0.91g/kg)의 약 1.5~2.2배 수준입니다. 종목과 훈련량, 개인에 따라 달라지므로
              범위 안에서 식사 전체와 함께 조절하세요.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">훈련 강도</th>
                    <th className="px-3 py-3 font-semibold">권장량 (g/kg/day)</th>
                    <th className="px-3 py-3 font-semibold">60kg 기준</th>
                    <th className="px-3 py-3 font-semibold">70kg 기준</th>
                    <th className="px-3 py-3 font-semibold">80kg 기준</th>
                  </tr>
                </thead>
                <tbody>
                  {intakeRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-3 text-[var(--foreground-muted)]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[var(--foreground-muted)]">
              출처: Witard et al., Sports Med (2025) / ISSN Position Stand (2007)
            </p>

            <Callout>
              한 끼 목표: 체중(kg) × 0.4~0.5g
              <br />
              예) 체중 70kg → 한 끼 28~35g
            </Callout>

            <p className="mt-4 text-xs text-[var(--foreground-muted)]">
              출처: Moore et al., Sports Science Exchange (2021)
            </p>
          </section>
          <GuideBuySection topic="workout" variant="top" />

          <section className="rounded-2xl border border-[#e8e6e3] bg-[#fffdf8] px-5 py-5">
            <h2 className="text-xl font-bold text-[var(--foreground)]">언제 먹어야 효과적일까?</h2>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">섭취 타이밍</th>
                    <th className="px-3 py-3 font-semibold">권장량</th>
                    <th className="px-3 py-3 font-semibold">추천 이유</th>
                  </tr>
                </thead>
                <tbody>
                  {timingRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-3 text-[var(--foreground-muted)]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[var(--foreground-muted)]">
              출처: ACSM &quot;Nutrition and Athletic Performance&quot; (2009)
            </p>

            <ImageSlot alt="러너의 하루 단백질 섭취 타이밍 | 아침/운동 후/저녁/취침 전" />
          </section>

          <section className="rounded-2xl border border-[#e8e6e3] bg-[#fffdf8] px-5 py-5">
            <h2 className="text-xl font-bold text-[var(--foreground)]">어떤 단백질을 골라야 할까?</h2>

            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8e6e3] text-[var(--foreground)]">
                    <th className="px-3 py-3 font-semibold">종류</th>
                    <th className="px-3 py-3 font-semibold">흡수 속도</th>
                    <th className="px-3 py-3 font-semibold">추천 타이밍</th>
                    <th className="px-3 py-3 font-semibold">특징</th>
                  </tr>
                </thead>
                <tbody>
                  {proteinTypeRows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#f0eeeb] last:border-b-0">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-3 text-[var(--foreground-muted)]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[var(--foreground-muted)]">
              출처: ISSN Position Stand (2007)
            </p>
          </section>

          <section className="rounded-2xl border border-[#e8e6e3] bg-white px-5 py-5">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/guides/running/race-week"
                className="inline-flex items-center justify-center rounded-lg border border-[#e8e6e3] px-5 py-3 text-sm font-semibold text-[#374151] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
              >
                레이스 주간 영양 전략 보기
              </Link>
              <Link
                href="/curation/high-protein-20"
                className="inline-flex items-center justify-center rounded-lg border border-[#e8e6e3] px-5 py-3 text-sm font-semibold text-[#374151] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
              >
                러너 추천 제품 보기
              </Link>
            </div>
          </section>
        </div>
      </main>
      <CategoryDataSection category="drink" mode="density" />

      <GuideBuySection topic="workout" />

      <GuideNextReads path="/guides/running/basics" />
      <Footer />
    </div>
  );
}
