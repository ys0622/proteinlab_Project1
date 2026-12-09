// Read-only diagnostic for comparing the Partners feed with Coupang app reports.
// Never print API keys or the signed Authorization header.
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";

function readLocalVars(path) {
  try {
    const entries = {};
    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      entries[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
    }
    return entries;
  } catch { return {}; }
}

// 공용 쿠팡 API 차단 파일을 먼저 본다(계정 공용 한도, 초과 2/3회 — CLAUDE.md). 차단 중이면 부르지 않는다.
function blockedUntilMs() {
  let until = 0;
  try {
    const raw = readFileSync("D:/쓰레드 쿠파스 자동화/data/coupang_block_until.txt", "utf8").trim();
    // 시간대 표기가 없으면 더 늦은 쪽(UTC)으로 본다.
    const ms = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(raw) ? raw : `${raw}Z`);
    if (Number.isFinite(ms)) until = Math.max(until, ms);
  } catch { /* 파일 없음 */ }
  try {
    const json = JSON.parse(readFileSync("D:/네이버 블로그 자동화/kdp-tools/data/coupang_block.json", "utf8"));
    if (Number(json.blocked_until) > 0) until = Math.max(until, Number(json.blocked_until) * 1000);
  } catch { /* 파일 없음 */ }
  return Math.max(until, Date.parse("2026-12-08T04:05:00Z"));
}
if (Date.now() < blockedUntilMs()) {
  console.error(`Coupang API blocked until ${new Date(blockedUntilMs()).toISOString()} — not calling.`);
  process.exit(2);
}

const vars = { ...readLocalVars(".env.local"), ...readLocalVars(".dev.vars"), ...process.env };
const accessKey = vars.COUPANG_ACCESS_KEY;
const secretKey = vars.COUPANG_SECRET_KEY;
if (!accessKey || !secretKey) {
  console.error("Coupang API keys are not available in the local environment.");
  process.exit(1);
}

const path = "/v2/providers/affiliate_open_api/apis/openapi/v1/products/goldbox";
const query = new URLSearchParams({
  subId: vars.COUPANG_GOLDBOX_SUB_ID || vars.NEXT_PUBLIC_COUPANG_PARTNERS_SUB_ID || vars.COUPANG_PARTNERS_SUB_ID || "proteinlab",
  imageSize: "300x300",
}).toString();
// PC-wide Coupang API queue (D:/ops-shared/coupang-api/guard.mjs, 2026-12-09): wait for a slot, stop if any shared block file is active.
const shared = await import("file:///D:/ops-shared/coupang-api/guard.mjs").catch(() => null);
try { await shared?.takeCoupangSlot("proteinlab"); } catch (e) { console.error(e.message); process.exit(2); }
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/^20/, "").replace(/\.\d{3}Z$/, "Z");
const signature = createHmac("sha256", secretKey).update(`${stamp}GET${path}${query}`).digest("hex");
const response = await fetch(`https://api-gateway.coupang.com${path}?${query}`, {
  headers: { Authorization: `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${stamp}, signature=${signature}` },
  signal: AbortSignal.timeout(8000),
});
const payload = await response.json().catch(() => null);
if (!response.ok || payload?.rCode !== "0" || !Array.isArray(payload.data)) {
  if (response.status === 403 || response.status === 429 || !payload) shared?.recordCoupangBlock("proteinlab", `inspect-goldbox-feed HTTP ${response.status}`);
  console.error(`Goldbox API unavailable: HTTP ${response.status}, rCode ${payload?.rCode ?? "unknown"}`);
  process.exit(1);
}
console.log(`Goldbox feed: ${payload.data.length} offers`);
for (const item of payload.data) {
  if (!item || typeof item !== "object") continue;
  console.log(`${item.productId ?? "?"}\t${String(item.productName ?? "").slice(0, 100)}`);
}
