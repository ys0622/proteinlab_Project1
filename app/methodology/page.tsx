import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getProductsByCategoryAsync } from "../lib/productData";
import drinkSpec from "../data/slugToDrinkSpec.json";
import barSpec from "../data/slugToBarSpec.json";
import shakeSpec from "../data/slugToShakeSpec.json";
import yogurtSpec from "../data/slugToYogurtSpec.json";
import soymilkSpec from "../data/slugToSoymilkSpec.json";
import powderSpec from "../data/slugToPowderSpec.json";
import chickenSpec from "../data/slugToChickenSpec.json";
import snackSpec from "../data/slugToSnackSpec.json";
import { BAR_MIN_PROTEIN_G } from "../lib/categories";

// 2026-10-26: 데이터를 어떻게 모으고 계산·표시하는지 한 곳에 적은 방법론 페이지(신뢰 신호, docs/google-index-recovery-2026-10-26.md).
// 숫자는 빌드 시점 데이터에서 계산한다. 규칙은 실제 코드·운영 기준(CLAUDE.md)과 같아야 한다.
export const metadata = {
  title: "ProteinLab 데이터 방법론 | 성분표 수집·계산·표시 기준",
  description:
    "ProteinLab이 단백질 음료·바·쉐이크·요거트·두유·파우더·닭가슴살·단백질 과자와 시리얼을 어떤 기준으로 등록하고 비교하는지 정리했습니다.",
  alternates: { canonical: "https://proteinlab.kr/methodology" },
};

export const revalidate = 3600;

const specMaps: Record<string, Record<string, string>> = {
  drink: drinkSpec,
  bar: barSpec,
  shake: shakeSpec,
  yogurt: yogurtSpec,
  soymilk: soymilkSpec,
  powder: powderSpec,
  chicken: chickenSpec,
  snack: snackSpec,
};

const categoryLabels: Record<string, string> = {
  drink: "단백질 음료",
  bar: "단백질 바",
  shake: "단백질 쉐이크",
  yogurt: "단백질 요거트",
  soymilk: "두유",
  powder: "단백질 파우더",
  chicken: "닭가슴살",
  snack: "단백질 과자·시리얼",
};

// '단백질 밀도'는 카드·정렬·등급에 쓰는 값 그대로 카테고리마다 기준이 다르다(2026-11-04 Scott: 카테고리별로 적기).
const formulaRows = [
  { name: "단백질 밀도 · 음료·두유", formula: "단백질(g) ÷ 용량(mL) × 100", note: "100mL를 마실 때 단백질이 몇 g인지. 190mL와 350mL처럼 용량이 다른 병을 같은 양으로 맞춰 본다." },
  { name: "단백질 밀도 · 요거트", formula: "단백질(g) ÷ 중량(g) × 100", note: "100g을 먹을 때 단백질이 몇 g인지. 드링킹 요거트는 100mL 기준으로 계산한다." },
  { name: "단백질 밀도 · 바·쉐이크·파우더", formula: "단백질(g) ÷ 열량(kcal) × 100", note: "100kcal를 먹을 때 단백질이 몇 g인지. 크기와 1회 제공량이 제각각인 제품을 같은 열량으로 맞춰 본다." },
  { name: "닭가슴살 · 100g당 단백질", formula: "1팩 단백질(g) ÷ 팩 중량(g) × 100", note: "팩 크기가 다른 닭가슴살을 같은 100g 기준으로 맞춰 본다. 단백질 1g당 나트륨도 함께 표시한다." },
  { name: "단백질 과자·시리얼 · 100g당 단백질", formula: "1봉 단백질(g) ÷ 봉 중량(g) × 100", note: "칩·퍼프·쿠키는 1봉 값과 100g당 값을 함께 본다. 시리얼·그래놀라는 라벨이 100g당만 표기되어 포장 전체로 환산하지 않는다." },
  { name: "열량 밀도", formula: "열량(kcal) ÷ 용량(mL) × 100", note: "음료·두유를 같은 양 마실 때 열량 차이를 본다." },
];

const displayRules = [
  "수치는 1회 섭취 단위(1병·1개·1팩·1컵) 기준이 원칙입니다. 라벨에 100g·100mL당만 적힌 대용량 제품은 용량에 맞춰 곱한 값으로 바꾸고 상세 표에 기준을 적습니다.",
  "단, 시리얼·그래놀라는 라벨의 100g당 값을 그대로 비교하고 포장 전체 단백질로 환산하지 않습니다. 포장 용량은 별도로 표시합니다.",
  "라벨에 '1g 미만'처럼 숫자 하나로 적히지 않은 값은 그 표기를 그대로 보여 줍니다. 정렬·필터에는 상한값(1g)을 씁니다. '0g'으로 바꿔 적지 않습니다.",
  "확인하지 못한 칸(원재료, 제조사, 나트륨 등)은 추정해서 채우지 않고 비워 둡니다.",
  "같은 성분표 이미지가 서로 다른 제품에 붙어 있거나 맛·용량이 맞지 않으면 성분표 연결을 내리고 새 자료를 받을 때까지 비워 둡니다.",
];

// 카테고리별 등록 기준(2026-11-06 Scott 승인). 실제 데이터 최소값과 맞춰 둔다.
const registrationRules = [
  { label: "단백질 음료", body: "바로 마시는 RTD 제품 중 1병(1팩) 단백질이 8g 이상인 제품. 두유는 아래 두유 기준으로 따로 봅니다." },
  { label: "단백질 바", body: `1개 단백질 ${BAR_MIN_PROTEIN_G}g 이상이 기준입니다. 기준을 정하기 전부터 올라와 있던 ${BAR_MIN_PROTEIN_G}g 미만 제품(미니 바·곡물바 등)은 비교용으로 남기고 '단백질 보조 간식'으로 표시합니다.` },
  { label: "단백질 쉐이크", body: "물이나 우유에 타 먹는 1회분 파우치·스틱 제품 중 1회 단백질 10g 이상. 여러 번 덜어 먹는 통·대용량 제품은 파우더로 분류합니다." },
  { label: "단백질 요거트", body: "단백질을 강화했거나 그릭 요거트로, 1개(1컵·1병) 단백질 5g 이상. 대용량은 100g당 수치를 함께 봅니다." },
  { label: "두유", body: "250mL 이하 소포장, 대두 기반, 1팩 단백질 g 표기 5g 이상(아래 구간 참고)." },
  { label: "단백질 파우더", body: "통·봉지에 담아 스쿱으로 덜어 먹는 단백질 보충제 중 1회 제공량 단백질 10g 이상. 수치는 라벨의 1회 제공량 기준입니다." },
  { label: "닭가슴살", body: "닭가슴살이 원재료 첫 번째인 가공 제품(통살·스테이크·소시지·큐브·볼·크리스피·훈제·스팀), 1팩 단백질 15g 이상. 도시락·볶음밥 같은 식사류, 생 원육, 1kg 이상 대용량은 제외. 여러 맛 혼합 세트는 맛별로 등록." },
  { label: "단백질 과자·시리얼", body: "단백질을 내세운 칩·퍼프·쿠키·웨하스는 1봉(1개) 단백질 5g 이상, 시리얼·그래놀라는 100g당 단백질 15g 이상(우유를 붓기 전). 단백질을 내세우지 않은 일반 과자와 냉동 쿠키는 제외. 여러 맛 혼합 세트는 맛별로 등록." },
];

const soymilkRules = [
  "두유는 250mL 이하 소포장, 대두 기반, 1팩 단백질이 g으로 5g 이상 표기된 제품만 등록합니다. % 표기만 있는 제품, 대용량, 유단백을 섞은 프로틴밀류는 넣지 않습니다.",
  "1팩 단백질 11g 이상(1일 기준치 55g의 20%)은 고단백, 8~10g은 단백질 강화, 5~7g은 일반으로 나눕니다.",
];

const linkRules = [
  "구매 버튼은 쿠팡 파트너스 링크입니다. 구매가 일어나면 ProteinLab이 쿠팡에서 일정액의 수수료를 받으며, 소비자가 내는 가격은 같습니다.",
  "링크를 지어내지 않습니다. 쿠팡에서 판매가 확인되지 않거나 단종된 제품은 구매 버튼 대신 '현재 쿠팡에서 판매가 확인되지 않습니다'를 보여 줍니다.",
  "특정 브랜드에서 돈을 받고 순서를 올리지 않습니다. 목록 순서와 추천은 위 수치와 기준으로만 정합니다.",
  "골드박스 특가는 쿠팡 골드박스에 실제로 올라온 상품만 붙입니다. 쿠팡 상품 번호와 용량·맛 이름이 우리 제품과 모두 맞을 때만 표시하고, 애매하면 붙이지 않습니다. 특가가 끝나는 시각(보통 다음 날 오전 7시)이 지나면 자동으로 내려갑니다.",
];

const auditRules = [
  "새 제품은 포장 사진과 영양정보(성분표) 사진을 받아 사람이 수치를 읽고 입력합니다. 제품 페이지에는 그 성분표 이미지를 함께 보여 줍니다.",
  "카테고리별로 성분표 전수 대조를 합니다(2026-10-22 단백질 바 97개, 10-23 요거트·두유). 대표 수치와 상세 성분표가 다르면 라벨 기준으로 고칩니다.",
  "당류가 탄수화물보다 크거나, 대표 수치와 상세 수치가 서로 맞지 않는 제품은 자동 점검으로 찾아 다시 확인합니다.",
];

const correctionLog = [
  { date: "2027-01-01", body: "단백하니 프로틴바 두 가지의 수치를 바로잡았습니다. 피넛버터는 말차초코 성분표가 잘못 연결돼 있어 38g·170kcal를 34g·140kcal·당류 1.5g으로, 베리는 30g·120kcal를 33g·125kcal로 고쳤습니다." },
  { date: "2026-10-26", body: "연세두유 저당 검은콩&고칼슘·아몬드&잣을 성분표 기준으로 추가했습니다. 완전두유 검은콩 17곡 고칼슘은 1팩 단백질이 4g이라 두유 등록 기준에 맞지 않아 넣지 않았습니다." },
  { date: "2026-10-24", body: "라벨이 '당류 1g 미만'인 단백질바 4종(퀘스트 더블 초콜릿 청크, 단백하니 피넛버터·말차초코, 밸런스밀 말차초코)을 '1g 미만'으로 표시하고, 단백하니 피넛버터 상세 표의 당류 4g을 라벨에 맞게 지웠습니다." },
  { date: "2026-10-24", body: "쿠팡에서 품절로 확인된 4개 제품의 구매 버튼을 내렸습니다." },
  { date: "2026-10-23", body: "요거트·두유 성분표를 전수 대조해 다른 제품 라벨이 붙어 있던 3개 제품의 성분표 연결을 내렸습니다." },
  { date: "2026-10-22", body: "단백질 바 97개 성분표를 대조해 15개 제품의 상세 수치를 라벨에 맞게 고쳤습니다." },
];

// 구글 색인 시험용 글(app/label, 2026-12-29). Next 화면이 아니라 HTML을 그대로 내보내므로 <a>로 건다.
const labelArticles = [
  { slug: "zero-sugar-protein-drink", title: "당류 0g인데 단백질은 20g 이상인 음료" },
  { slug: "selex-vs-hymune", title: "셀렉스와 하이뮨, 어느 쪽이 나을까" },
  { slug: "high-protein-bar", title: "단백질바, 정말 단백질이 많은 것만 추리면" },
  { slug: "protein-powder-ratio", title: "단백질 보충제, 한 스쿱에서 진짜 단백질은 얼마나 될까" },
  { slug: "newyork-whey-types", title: "뉴욕웨이, 이름 말고 단백질 비율로 고르기" },
  { slug: "iso100-vs-elite-whey", title: "ISO 100과 엘리트 웨이, 무엇이 다를까" },
  { slug: "high-protein-soymilk", title: "두유로 단백질을 채우려면 몇 g짜리를 사야 할까" },
  { slug: "greek-yogurt-protein", title: "그릭요거트의 단백질, 꾸덕함으로 짐작하면 틀립니다" },
];

export default async function MethodologyPage() {
  const categories = ["drink", "bar", "shake", "yogurt", "soymilk", "powder", "chicken", "snack"] as const;
  const lists = await Promise.all(categories.map((category) => getProductsByCategoryAsync(category)));
  const coverage = categories.map((category, index) => {
    const products = lists[index];
    const withSpec = products.filter((product) => product.slug && specMaps[category][product.slug]).length;
    return { category, total: products.length, withSpec };
  });
  const total = coverage.reduce((sum, row) => sum + row.total, 0);
  const totalWithSpec = coverage.reduce((sum, row) => sum + row.withSpec, 0);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <section className="w-full border-t border-b bg-[var(--hero-bg)]" style={{ borderColor: "var(--hero-border)" }}>
        <div className="mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--foreground-muted)]">Methodology</p>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-[#16412D] md:text-3xl">데이터 방법론</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--foreground-muted)]">
            ProteinLab의 모든 비교는 제품 포장의 영양정보(성분표)에서 출발합니다. 이 페이지는 수치를 어떻게 모으고,
            비교 지표를 어떻게 계산하고, 구매 링크와 특가를 어떤 기준으로 붙이는지 정리한 것입니다.
            운영 원칙은{" "}
            <Link href="/about" className="text-[var(--accent)] hover:underline">소개 페이지</Link>, 등급 기준은{" "}
            <Link href="/grade-criteria" className="text-[var(--accent)] hover:underline">등급 기준</Link>에 있습니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-4 pb-16 md:px-6">
        <article className="mt-8 space-y-10">
          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">성분표 확보 현황</h2>
            <p className="mt-3 text-[14px] leading-7 text-[var(--foreground-muted)]">
              등록 제품 {total}종 중 {totalWithSpec}종은 성분표 이미지를 제품 페이지에 함께 보여 줍니다. 나머지는 성분표 자료를 다시 받는 중이며,
              그동안 수치는 제조사 공식 자료 기준입니다.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e8e6e3]">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-[#f9f8f5] text-[#6b6b6b]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">카테고리</th>
                    <th className="px-4 py-2.5 font-medium">등록 제품</th>
                    <th className="px-4 py-2.5 font-medium">성분표 이미지</th>
                  </tr>
                </thead>
                <tbody>
                  {coverage.map((row) => (
                    <tr key={row.category} className="border-t border-[#f0eeeb]">
                      <td className="px-4 py-2.5 font-medium text-[var(--foreground)]">{categoryLabels[row.category]}</td>
                      <td className="px-4 py-2.5 text-[var(--foreground-muted)]">{row.total}종</td>
                      <td className="px-4 py-2.5 text-[var(--foreground-muted)]">{row.withSpec}종</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">수치를 넣는 방법</h2>
            <ul className="mt-3 space-y-2">
              {auditRules.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px] leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-0.5 shrink-0 text-[#1b7f5b]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">표시 규칙</h2>
            <ul className="mt-3 space-y-2">
              {displayRules.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px] leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-0.5 shrink-0 text-[#1b7f5b]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">비교 지표 계산식</h2>
            <p className="mt-3 text-[14px] leading-7 text-[var(--foreground-muted)]">
              아래 지표는 라벨에 적힌 값이 아니라 라벨 수치로 계산한 값입니다. 소수 첫째 자리에서 반올림합니다. 단백질 밀도는 카테고리마다 비교에 맞는 기준이 달라, 다른 카테고리끼리는 숫자를 바로 비교하지 않습니다.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {formulaRows.map((row) => (
                <div key={row.name} className="rounded-2xl border border-[#e8e6e3] bg-[#fffdf8] px-4 py-4">
                  <p className="text-sm font-semibold text-[#1f5138]">{row.name}</p>
                  <p className="mt-2 text-[13px] font-medium text-[var(--foreground)]">{row.formula}</p>
                  <p className="mt-2 text-[13px] leading-6 text-[var(--foreground-muted)]">{row.note}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">이 계산으로 쓴 비교</h2>
            <ul className="mt-3 space-y-2 text-[14px] leading-6">
              {labelArticles.map((item) => (
                <li key={item.slug}>
                  <a href={`/label/${item.slug}`} className="text-[var(--accent)] hover:underline">{item.title}</a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">카테고리별 등록 기준</h2>
            <p className="mt-3 text-[14px] leading-7 text-[var(--foreground-muted)]">
              이름에 “단백질”이 들어가도 아래 기준에 맞지 않으면 등록하지 않습니다. 수치는 모두 성분표 기준입니다.
            </p>
            <dl className="mt-4 divide-y divide-[#f0eeeb] rounded-2xl border border-[#e8e6e3]">
              {registrationRules.map((row) => (
                <div key={row.label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4">
                  <dt className="shrink-0 text-sm font-semibold text-[#1f5138] sm:w-28">{row.label}</dt>
                  <dd className="text-[14px] leading-6 text-[var(--foreground-muted)]">{row.body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">두유 구간 기준</h2>
            <ul className="mt-3 space-y-2">
              {soymilkRules.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px] leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-0.5 shrink-0 text-[#1b7f5b]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">구매 링크와 특가</h2>
            <ul className="mt-3 space-y-2">
              {linkRules.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[14px] leading-6 text-[var(--foreground-muted)]">
                  <span className="mt-0.5 shrink-0 text-[#1b7f5b]">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[var(--foreground)]">최근 데이터 수정 이력</h2>
            <ul className="mt-3 space-y-2">
              {correctionLog.map((item) => (
                <li key={item.body} className="text-[14px] leading-6 text-[var(--foreground-muted)]">
                  <span className="mr-2 font-semibold text-[#1f5138]">{item.date}</span>
                  {item.body}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] leading-7 text-[var(--foreground-muted)]">
              수치가 포장과 다르면{" "}
              <Link href="/contact" className="text-[var(--accent)] hover:underline">문의 페이지</Link>로 성분표 사진과 함께 알려 주세요. 라벨과 대조한 뒤 고치고 이 목록에 남깁니다.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
