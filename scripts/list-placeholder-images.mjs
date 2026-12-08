import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const categories = [
  ["음료", "drinkProductsData.json", "slugToImage.json", "rtd-drink-image"],
  ["바", "barProductsData.json", "slugToBarImage.json", "bar-image"],
  ["요거트", "yogurtProductsData.json", "slugToYogurtImage.json", "protein-yogurt-image"],
  ["쉐이크", "shakeProductsData.json", "slugToShakeImage.json", "shake-image"],
  ["두유", "soymilkProductsData.json", "slugToSoymilkImage.json", "soymilk-image"],
  ["파우더", "powderProductsData.json", "slugToPowderImage.json", "powder-image"],
  ["닭가슴살", "chickenProductsData.json", "slugToChickenImage.json", "chicken-image"],
  ["과자·시리얼", "snackProductsData.json", "slugToSnackImage.json", "snack-image"],
];

const readJson = (filename) => JSON.parse(fs.readFileSync(path.join(root, "app", "data", filename), "utf8"));
const escapeCell = (value) => String(value ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
const rows = [];

for (const [label, dataFile, mapFile, imageDir] of categories) {
  const products = readJson(dataFile);
  const imageMap = readJson(mapFile);
  for (const product of products) {
    if (imageMap[product.slug] !== "no-image.webp") continue;
    rows.push([
      label,
      `${product.brand} ${product.name} ${product.capacity}`,
      product.slug,
      product.coupangUrl ?? "",
      `public/${imageDir}/${product.slug}.webp`,
    ]);
  }
}

// 사진은 있지만 바꿔야 하는 제품(리뉴얼로 포장이 바뀜 등). docs/photo-refresh.json = { slug: 이유 }.
// no-image가 아니라서 위 목록에 안 잡히므로 따로 적는다. apply-photos.mjs가 새 사진을 넣으면 그 slug를 지운다.
const refreshPath = path.join(root, "docs", "photo-refresh.json");
const refresh = fs.existsSync(refreshPath) ? JSON.parse(fs.readFileSync(refreshPath, "utf8")) : {};
const refreshRows = [];
for (const [label, dataFile] of categories) {
  const products = readJson(dataFile);
  for (const product of products) {
    if (!(product.slug in refresh)) continue;
    refreshRows.push([
      label,
      `${product.brand} ${product.name} ${product.capacity}`,
      product.slug,
      product.coupangUrl ?? "",
      refresh[product.slug],
    ]);
  }
}

const lines = [
  "# 제품 이미지 필요 목록",
  "",
  "이미지 맵 값이 `no-image.webp`인 제품입니다.",
  "",
  "| 카테고리 | 제품(브랜드 이름 용량) | slug | 쿠팡 링크 | 넣을 파일 경로 |",
  "|---|---|---|---|---|",
  ...rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`),
  "",
  "## 사진 교체 필요(리뉴얼 등)",
  "",
  "사진은 있지만 포장이 바뀐 제품입니다. 목록은 `docs/photo-refresh.json`에 적습니다(운영실 사진 표에도 넣는다).",
  "",
  "| 카테고리 | 제품(브랜드 이름 용량) | slug | 쿠팡 링크 | 이유 |",
  "|---|---|---|---|---|",
  ...refreshRows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`),
  "",
];

const output = path.join(root, "docs", "image-needed.md");
fs.writeFileSync(output, lines.join("\n"), "utf8");
console.log(`placeholder_image=${rows.length}`);
console.log(`photo_refresh=${refreshRows.length}`);
console.log(`wrote=${path.relative(root, output)}`);
