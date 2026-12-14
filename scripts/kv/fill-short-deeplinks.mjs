// 단축 링크 제품 중 저장된 subId=proteinlab 딥링크가 없는 것을 딥링크 API로 만들어 KV에 저장한다(2026-12-14, Scott 승인).
// 12/7부터 구매 클릭은 쿠팡 API를 부르지 않고 KV 저장 링크만 쓴다(dd5a0927). 저장 링크가 없는 단축 링크 제품은 subId 없는
// 원래 단축 링크로 가서 주문이 proteinlab 채널에 잡히지 않는다.
// 키 형식은 app/api/out/coupang/route.ts와 같다: coupang-deeplink:<pageKey>:<itemId>:<vendorItemId|->:sub-proteinlab (만료 없음)
// 규칙(CLAUDE.md 쿠팡 API 한도): 한 번에 50건 이하·순차·공용 순번표(takeCoupangSlot)·2.5초 간격, 차단 응답이면 즉시 멈추고 모든 차단 파일에 기록.
// 사용: node scripts/kv/fill-short-deeplinks.mjs          (대상만 출력, API 호출 없음)
//       node scripts/kv/fill-short-deeplinks.mjs --write  (API 호출·KV 저장)
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const NS = "cb0554d5dbaf413d8fe971f91d1d968c";
const SUB_ID = "proteinlab";
const API_PATH = "/v2/providers/affiliate_open_api/apis/openapi/v1/deeplink";
const MAX_PER_RUN = 50;
const GAP_MS = 2500;
const write = process.argv.includes("--write");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pl-fill-deeplink-"));

function wrangler(args) {
  return execFileSync(`npx wrangler ${args.join(" ")} --namespace-id=${NS} --remote`, {
    encoding: "utf8",
    shell: true,
    stdio: ["ignore", "pipe", "ignore"],
    maxBuffer: 64 * 1024 * 1024,
  });
}
const parse = (text) => JSON.parse(text.slice(text.indexOf(text.trimStart()[0])));

// 1) 제품 데이터에서 쓰이는 단축 링크(변환표에 있는 것)
const targets = JSON.parse(fs.readFileSync("app/data/coupangShortLinkTargets.json", "utf8"));
const override = JSON.parse(fs.readFileSync("app/data/productOverrideLocal.json", "utf8"));
const used = new Map();
for (const c of ["drink", "bar", "shake", "yogurt", "soymilk", "powder", "chicken", "snack"]) {
  for (const p of JSON.parse(fs.readFileSync(`app/data/${c}ProductsData.json`, "utf8"))) {
    const url = override[p.slug]?.coupangUrl || p.coupangUrl || "";
    const code = url.match(/link\.coupang\.com\/a\/([A-Za-z0-9]+)/)?.[1];
    if (code && targets[code]) used.set(code, [...(used.get(code) ?? []), `${c}:${p.slug}`]);
  }
}
const keyOf = (t) => `coupang-deeplink:${t.pageKey}:${t.itemId}:${t.vendorItemId || "-"}:sub-${SUB_ID}`;

// 2) 이미 저장된 키(목록 1회)
const stored = new Set(parse(wrangler(["kv", "key", "list", "--prefix=coupang-deeplink:"])).map((k) => k.name));
const todo = [...used.entries()].filter(([code]) => !stored.has(keyOf(targets[code])));
console.log(`단축 링크 제품 ${used.size}개 중 저장 링크 없음 ${todo.length}개 (이번 실행 상한 ${MAX_PER_RUN})`);
for (const [code, slugs] of todo) console.log(`  ${code} ${slugs.join(", ")}`);
if (!write || todo.length === 0) process.exit(0);

// 3) 키·공용 순번표
let ACCESS = process.env.COUPANG_ACCESS_KEY;
let SECRET = process.env.COUPANG_SECRET_KEY;
for (const line of fs.existsSync(".dev.vars") ? fs.readFileSync(".dev.vars", "utf8").split(/\r?\n/) : []) {
  const m = line.match(/^(COUPANG_ACCESS_KEY|COUPANG_SECRET_KEY)\s*=\s*"?([^"\s]+)"?/);
  if (m?.[1] === "COUPANG_ACCESS_KEY") ACCESS ||= m[2];
  if (m?.[1] === "COUPANG_SECRET_KEY") SECRET ||= m[2];
}
if (!ACCESS || !SECRET) throw new Error("쿠팡 API 키가 없습니다.");
const shared = await import("file:///D:/ops-shared/coupang-api/guard.mjs");

const isLimit = (status, text) => status === 403 || status === 429 || /사용 횟수|초과|<html/i.test(text);
const saved = [];
const failed = [];
for (const [i, [code, slugs]] of todo.slice(0, MAX_PER_RUN).entries()) {
  const t = targets[code];
  const productUrl = `https://www.coupang.com/vp/products/${t.pageKey}?itemId=${t.itemId}${t.vendorItemId ? `&vendorItemId=${t.vendorItemId}` : ""}`;
  await shared.takeCoupangSlot("proteinlab"); // 차단 파일이 걸려 있으면 여기서 예외로 멈춘다
  const d = new Date().toISOString().replace(/[-:]/g, "").slice(2, 15) + "Z";
  const sig = createHmac("sha256", SECRET).update(d + "POST" + API_PATH).digest("hex");
  const res = await fetch("https://api-gateway.coupang.com" + API_PATH, {
    method: "POST",
    headers: {
      Authorization: `CEA algorithm=HmacSHA256, access-key=${ACCESS}, signed-date=${d}, signature=${sig}`,
      "Content-Type": "application/json;charset=UTF-8",
    },
    body: JSON.stringify({ coupangUrls: [productUrl], subId: SUB_ID }),
  });
  const text = await res.text().catch(() => "");
  if (isLimit(res.status, text)) {
    shared.recordCoupangBlock("proteinlab", `fill-short-deeplinks ${res.status} ${text.slice(0, 120)}`);
    console.log(`한도·차단 응답(${res.status}) — 즉시 멈춤. ${i}건 처리 뒤`);
    break;
  }
  let j = {};
  try { j = JSON.parse(text); } catch { /* 아래에서 실패 처리 */ }
  const row = j.data?.[0];
  if (res.ok && String(j.rCode) === "0" && row?.shortenUrl && /subid=proteinlab(&|$)/i.test(row.landingUrl || "")) {
    saved.push({ key: keyOf(t), value: row.shortenUrl });
    console.log(`  ok ${code} → ${row.shortenUrl}`);
  } else {
    failed.push(`${code} (${slugs.join(", ")}): ${res.status} ${j.rCode ?? ""} ${j.rMessage ?? ""}`.trim());
    if (String(j.rCode) !== "0" && /한도|limit|exceed/i.test(String(j.rMessage))) break;
  }
  await new Promise((r) => setTimeout(r, GAP_MS));
}

if (saved.length) {
  const file = path.join(tmp, "put.json");
  fs.writeFileSync(file, JSON.stringify(saved));
  wrangler(["kv", "bulk", "put", JSON.stringify(file)]);
}
console.log(`저장 ${saved.length}개, 실패 ${failed.length}개`);
for (const f of failed) console.log("  실패", f);
