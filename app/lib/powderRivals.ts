import type { ProductDetailProps } from "@/app/data/productTypes";

// 2026-12-23 네이버 실측: "하이뮨 부작용" 같은 브랜드+질문 검색 16개에는 우리 페이지가 0개인데,
// 파우더 "브랜드 vs 브랜드" 검색은 13개 중 8개에 나왔다(AI 브리핑 출처 5). 답을 써 둔 적이 없던 짝을
// 새 페이지 없이 두 브랜드 페이지에 넣는다. 수치는 모두 등록된 성분표 값에서 계산한다.
// 2026-12-24 바·요거트·두유·쉐이크·음료·파우더 비교 검색 37개 중 31개는 이미 나온다. 안 나온 짝 중 두 브랜드가 다 등록된 것만 더한다.
type RivalLine = { brand: string; line: string; label: string; type?: "shake" };

const LINES = {
  goldstandard: { brand: "옵티멈뉴트리션", line: "골드스탠다드 웨이", label: "옵티멈 골드스탠다드 웨이" },
  syntha6: { brand: "비에스엔", line: "신타6 단백질 파우더", label: "BSN 신타6" },
  iso100: { brand: "다이마타이즈", line: "ISO 100", label: "다이마타이즈 ISO 100" },
  elite: { brand: "다이마타이즈", line: "엘리트 웨이 프로틴", label: "다이마타이즈 엘리트 웨이" },
  impact: { brand: "마이프로틴", line: "임팩트 웨이 프로틴", label: "마이프로틴 임팩트 웨이" },
  combat: { brand: "머슬팜", line: "컴뱃 프로틴 파우더", label: "머슬팜 컴뱃 프로틴" },
  newyork: { brand: "뉴욕웨이", line: "WPC 단백질 보충제", label: "뉴욕웨이 WPC" },
  calobye: { brand: "칼로바이", line: "퍼펙트 파워쉐이크", label: "칼로바이 퍼펙트 파워쉐이크" },
  flymill: { brand: "플라이밀", line: "단백질 쉐이크", label: "플라이밀 쉐이크", type: "shake" },
  milit: { brand: "밀잇", line: "단백질 쉐이크", label: "밀잇 쉐이크", type: "shake" },
} satisfies Record<string, RivalLine>;

const PAIRS: Array<[keyof typeof LINES, keyof typeof LINES]> = [
  ["syntha6", "goldstandard"],
  ["syntha6", "combat"],
  ["syntha6", "iso100"],
  ["syntha6", "calobye"],
  ["impact", "goldstandard"],
  ["impact", "newyork"],
  ["impact", "calobye"],
  ["impact", "iso100"],
  ["newyork", "goldstandard"],
  ["combat", "goldstandard"],
  ["goldstandard", "iso100"],
  ["goldstandard", "elite"],
  ["flymill", "milit"],
];

type Range = [number, number];

function rangeOf(items: ProductDetailProps[], pick: (item: ProductDetailProps) => number | undefined): Range | null {
  const values = items.map(pick);
  if (values.length === 0 || values.some((v) => typeof v !== "number" || !Number.isFinite(v))) return null;
  return [Math.min(...(values as number[])), Math.max(...(values as number[]))];
}

const show = ([min, max]: Range, unit: string) => (min === max ? `${min}${unit}` : `${min}~${max}${unit}`);

// 쉐이크는 1포 용량(45g)이 곧 1회 제공량이다.
const servingOf = (item: ProductDetailProps) =>
  item.productType === "shake" ? Number(/^(\d+(?:\.\d+)?)g$/.exec(item.capacity ?? "")?.[1] ?? NaN) : item.servingSizeG;

function summarize(target: RivalLine, products: ProductDetailProps[]) {
  const items = products.filter(
    (item) => item.productType === (target.type ?? "powder") && item.brand === target.brand && item.name.replace(/\s*\(.*$/, "") === target.line,
  );
  const serving = rangeOf(items, servingOf);
  const protein = rangeOf(items, (item) => item.proteinPerServing);
  const kcal = rangeOf(items, (item) => item.calories);
  const share = rangeOf(items, (item) => {
    const grams = servingOf(item);
    return grams && typeof item.proteinPerServing === "number" ? Math.round((item.proteinPerServing / grams) * 100) : undefined;
  });
  if (!serving || !protein || !kcal || !share) return null;
  const sugar = rangeOf(items, (item) => item.sugar);
  return {
    ...target,
    protein,
    kcal,
    share,
    text: `${target.label} 1회 ${show(serving, "g")}에 단백질 ${show(protein, "g")}(${show(share, "%")})${sugar ? `·당류 ${show(sugar, "g")}` : ""}·${show(kcal, "kcal")}`,
  };
}

/** 이 브랜드의 대표 파우더와 다른 브랜드 대표 파우더를 1회 성분으로 비교한 문장. 짝이 없으면 빈 배열. */
export function getPowderRivalNotes(brand: string, products: ProductDetailProps[]) {
  return PAIRS.flatMap(([x, y]) => {
    if ((LINES[x] as RivalLine).brand === LINES[y].brand) return [];
    const [own, other]: [RivalLine, RivalLine] | [null, null] = LINES[x].brand === brand ? [LINES[x], LINES[y]] : LINES[y].brand === brand ? [LINES[y], LINES[x]] : [null, null];
    if (!own || !other) return [];
    const a = summarize(own, products);
    const b = summarize(other, products);
    if (!a || !b) return [];
    // 맛에 따라 범위가 겹치면 어느 쪽이 높다고 말하지 않는다.
    const winner = (key: "protein" | "share" | "kcal", higher: boolean) =>
      a[key][0] > b[key][1] ? (higher ? a : b).label : b[key][0] > a[key][1] ? (higher ? b : a).label : null;
    // "골드스탠다드 웨이 쪽이 1회 단백질이 많고 단백질 비율이 높고 열량이 낮습니다." — 앞선 항목을 제품별로 묶는다.
    const traits = [
      { name: winner("protein", true), mid: "1회 단백질이 많고", end: "1회 단백질이 많습니다" },
      { name: winner("share", true), mid: "제공량 중 단백질 비율이 높고", end: "제공량 중 단백질 비율이 높습니다" },
      { name: winner("kcal", false), mid: "열량이 낮고", end: "열량이 낮습니다" },
    ];
    const verdict = [a.label, b.label]
      .map((label) => {
        const own = traits.filter((trait) => trait.name === label);
        return own.length > 0 ? `${label} 쪽이 ${own.map((trait, k) => (k === own.length - 1 ? trait.end : trait.mid)).join(" ")}.` : null;
      })
      .filter(Boolean)
      .join(" ");
    return [{ title: `${a.label} vs ${b.label}`, otherBrand: b.brand, kind: own.type === "shake" ? "쉐이크" : "파우더", text: `${a.text}, ${b.text}입니다.${verdict ? ` ${verdict}` : ""}` }];
  });
}
