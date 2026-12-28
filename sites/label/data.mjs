// 프로틴랩 제품 데이터를 그대로 읽는다(수치를 두 곳에서 고치지 않기 위해서).
import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, "app/data", name), "utf8"));

const CATS = {
  drink: ["slugToImage.json", "rtd-drink-image"],
  bar: ["slugToBarImage.json", "bar-image"],
  shake: ["slugToShakeImage.json", "shake-image"],
  yogurt: ["slugToYogurtImage.json", "protein-yogurt-image"],
  soymilk: ["slugToSoymilkImage.json", "soymilk-image"],
  powder: ["slugToPowderImage.json", "powder-image"],
  chicken: ["slugToChickenImage.json", "chicken-image"],
  snack: ["slugToSnackImage.json", "snack-image"],
};
const overrides = read("productOverrideLocal.json");
const shortTargets = read("coupangShortLinkTargets.json");
const HOME_FALLBACK = "gaIdNRGs2u";

/** 누르면 그 상품이 바로 열리는 링크만 쓴다(검색 결과·쿠팡 홈으로 가는 링크는 버린다). */
function buyUrl(p, cat) {
  const url = overrides[p.slug]?.coupangUrl ?? p.coupangUrl;
  if (!url) return null;
  const base = "/api/out/coupang";
  const code = url.match(/link\.coupang\.com\/a\/([A-Za-z0-9]+)/)?.[1];
  if (code) {
    if (code === HOME_FALLBACK || !shortTargets[code]) return null;
    return `${base}?short=${code}&category=${cat}&slug=${p.slug}`;
  }
  const u = new URL(url);
  const page = u.pathname.match(/\/vp\/products\/(\d+)/)?.[1];
  const item = u.searchParams.get("itemId");
  const vendor = u.searchParams.get("vendorItemId");
  if (!page || !item || !vendor) return null;
  return `${base}?pageKey=${page}&itemId=${item}&vendorItemId=${vendor}&category=${cat}&slug=${p.slug}`;
}

export const products = {};
export const bySlug = new Map();
for (const [cat, [mapFile, dir]] of Object.entries(CATS)) {
  const images = read(mapFile);
  products[cat] = read(`${cat}ProductsData.json`).map((p) => {
    const file = images[p.slug];
    const src = file && file !== "no-image.webp" ? path.join(ROOT, "public", dir, file) : null;
    const item = {
      slug: p.slug, cat, brand: p.brand, name: p.name, capacity: p.capacity,
      protein: p.proteinPerServing, kcal: p.calories, sugar: p.sugar, fat: p.fat, sodium: p.sodium,
      serving: p.servingSizeG, source: p.proteinSource ?? "", per100: p.proteinPer100g, yogurtType: p.yogurtType ?? "",
      src: src && fs.existsSync(src) ? `/${dir}/${encodeURIComponent(file)}` : null, buy: buyUrl(p, cat),
    };
    bySlug.set(p.slug, item);
    return item;
  });
}
export const get = (slug) => {
  const p = bySlug.get(slug);
  if (!p) throw new Error(`없는 제품: ${slug}`);
  return p;
};
