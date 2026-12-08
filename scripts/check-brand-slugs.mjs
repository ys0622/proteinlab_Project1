// 한글(비ASCII) 브랜드명은 app/lib/brandHubs.ts의 BRAND_SLUG_MAP에 영문 slug가 있어야 한다.
// 없으면 /brands/<한글> 정적 생성에서 "Cannot convert argument to a ByteString"으로 빌드가 멈춘다
// (2026-12-08 누락 제품 37개 등록 뒤 CI 배포 실패). predeploy에서 빌드 전에 이름을 알려 주고 멈춘다.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const src = fs.readFileSync(path.join(root, "app/lib/brandHubs.ts"), "utf8");
const start = src.indexOf("BRAND_SLUG_MAP");
const block = src.slice(start, src.indexOf("};", start));
const keys = new Set(
  [...block.matchAll(/^\s*("?)([^:\n/]+?)\1\s*:\s*"/gm)].map((m) => m[2].trim()),
);

const dataDir = path.join(root, "app/data");
const missing = new Map();
for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith("ProductsData.json"))) {
  const data = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  const items = Array.isArray(data) ? data : Object.values(data);
  for (const item of items) {
    const brand = item?.brand;
    if (!brand || keys.has(brand)) continue;
    const slug = brand.trim().toLowerCase().replace(/\s+/g, "-");
    if (/[^\x00-\x7f]/.test(slug)) missing.set(brand, item.slug);
  }
}

if (missing.size > 0) {
  console.error("[check-brand-slugs] BRAND_SLUG_MAP(app/lib/brandHubs.ts)에 영문 slug가 없는 브랜드:");
  for (const [brand, slug] of missing) console.error(`  ${brand}  (예: ${slug})`);
  process.exit(1);
}
console.log(`[check-brand-slugs] ok (${keys.size} mapped)`);
