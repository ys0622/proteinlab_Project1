/**
 * 쿠팡 링크 용량·옵션 확인 (2026-12-23).
 * 12/8 등록과 12/6 링크 교체 때 용량이 안 적힌 상품명을 그대로 연결해 다른 용량·맛이 열린 링크가 9개 나왔다.
 *   - checkLinkTitle: 등록할 때 쿠팡 상품명에 제품 용량이 적혀 있는지 본다(register.mjs).
 *   - 직접 실행: 두 제품이 같은 쿠팡 옵션(itemId)을 가리키는지 전체 데이터를 검사한다. 있으면 종료 코드 1.
 *       node scripts/coupang/link-guard.mjs
 * 쿠팡 API·페이지는 부르지 않는다(저장된 데이터만 읽는다).
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CATEGORIES = ["drink", "bar", "shake", "yogurt", "soymilk", "powder", "chicken", "snack"];
const load = (file) => JSON.parse(readFileSync(join(root, "app/data", file), "utf-8"));

/** "2.27kg 190mL" → ["2270g", "190ml"] */
export function sizesIn(text) {
  return [...String(text ?? "").matchAll(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)(?![a-z])/gi)].map((m) => {
    const unit = m[2].toLowerCase();
    const big = unit === "kg" || unit === "l";
    return `${Math.round(Number(m[1]) * (big ? 1000 : 1) * 100) / 100}${unit === "kg" ? "g" : unit === "l" ? "ml" : unit}`;
  });
}

/** 쿠팡 상품명에 제품 용량이 있으면 null, 없거나 다르면 이유. 묶음 총중량(630g ↔ 45g)은 통과시키지 않는다. */
export function checkLinkTitle(title, capacity) {
  const want = sizesIn(capacity)[0];
  if (!want) return `제품 용량 '${capacity}'을 읽을 수 없음`;
  const found = sizesIn(title);
  if (found.includes(want)) return null;
  return found.length
    ? `쿠팡 상품명 용량(${found.join(", ")})이 제품 용량(${want})과 다름`
    : `쿠팡 상품명에 용량이 없음(제품 ${want})`;
}

/** 제품이 실제로 여는 쿠팡 옵션 "pid/itemId". 검색 링크·링크 없음은 null. */
export function optionOf(coupangUrl, shortTargets) {
  const direct = String(coupangUrl ?? "").match(/\/vp\/products\/(\d+).*?[?&]itemId=(\d+)/);
  if (direct) return `${direct[1]}/${direct[2]}`;
  const code = String(coupangUrl ?? "").match(/link\.coupang\.com\/a\/([A-Za-z0-9]+)/)?.[1];
  const target = code && shortTargets[code];
  return target?.pageKey && target?.itemId ? `${target.pageKey}/${target.itemId}` : null;
}

/** Map<"pid/itemId", 제품[]> — productOverrideLocal.json의 링크가 데이터보다 우선한다. */
export function optionIndex() {
  const overrides = load("productOverrideLocal.json");
  const shortTargets = load("coupangShortLinkTargets.json");
  const index = new Map();
  for (const category of CATEGORIES) {
    for (const product of load(`${category}ProductsData.json`)) {
      const option = optionOf(overrides[product.slug]?.coupangUrl || product.coupangUrl, shortTargets);
      if (option) index.set(option, [...(index.get(option) ?? []), product]);
    }
  }
  return index;
}

/**
 * productOverrideLocal.json과 제품 데이터의 쿠팡 링크가 다른 제품.
 * 제품 페이지만 override를 적용하고 큐레이션·브랜드·비교·가이드는 데이터를 바로 읽어서, 링크를 override에만 고치면
 * 옛 링크가 계속 나간다(2026-12-24: 51개 제품, 103개 페이지). 링크를 바꿀 때는 두 곳을 같이 고친다.
 */
export function overrideMismatches() {
  const overrides = load("productOverrideLocal.json");
  const shortTargets = load("coupangShortLinkTargets.json");
  const key = (url) => optionOf(url, shortTargets) ?? url;
  return CATEGORIES.flatMap((category) => load(`${category}ProductsData.json`)).filter((product) => {
    const override = overrides[product.slug]?.coupangUrl;
    return override && key(override) !== key(product.coupangUrl);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stale = overrideMismatches();
  for (const p of stale) console.error(`데이터와 productOverrideLocal.json의 쿠팡 링크가 다름: ${p.slug}`);
  // 여러 맛을 섞은 세트로만 파는 제품(setOnly)은 같은 옵션을 함께 쓰는 것이 맞다.
  const shared = [...optionIndex()].filter(([, list]) => list.length > 1 && !list.every((p) => p.setOnly));
  for (const [option, list] of shared) console.error(`같은 쿠팡 옵션 ${option}: ${list.map((p) => `${p.slug}(${p.capacity ?? "?"})`).join(" ↔ ")}`);
  console.log(shared.length ? `같은 옵션을 쓰는 제품 묶음 ${shared.length}개 — 한쪽은 다른 용량·맛이 열린다` : "쿠팡 옵션 중복 없음");
  console.log(stale.length ? `옛 링크가 남은 제품 ${stale.length}개 — 데이터의 coupangUrl도 같이 고친다` : "교체 링크와 데이터 일치");
  process.exitCode = shared.length || stale.length ? 1 : 0;
}
