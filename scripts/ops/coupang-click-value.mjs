// 쿠팡 리포트로 4주 합 KPI와 "어떤 링크의 클릭이 돈이 되나"를 계산한다(2027 전략 KPI, docs/strategy-2027.md).
// node scripts/ops/coupang-click-value.mjs [끝나는 일요일 YYYY-MM-DD] [주 수=4]
// 쿠팡 API가 아니라 공용 도구 서버(localhost:5178)의 리포트를 읽는다. 순차 호출.
// 주문 행의 ctag는 산 상품이 아니라 "눌린 링크의 상품 번호"다. 그래서 같은 장바구니의 다른 상품 수수료도 그 링크 몫으로 센다.
// 구매 건수 = 수수료가 0보다 큰 (날짜 + 눌린 링크) 묶음 수. 같은 날 같은 링크로 두 사람이 사면 1건으로 세는 근사값이다.
import fs from "node:fs";

const SKIP = new Set(["20261208"]); // 봇이 구매 링크를 누른 날(91회)
const ymd = (d) => d.toISOString().slice(0, 10);
let end = process.argv[2];
if (!end) {
  const now = new Date(Date.now() + 9 * 3600e3);
  now.setUTCDate(now.getUTCDate() - (now.getUTCDay() || 7));
  end = ymd(now);
}
const weeks = Number(process.argv[3] || 4);
const s = new Date(end + "T00:00:00Z");
s.setUTCDate(s.getUTCDate() - weeks * 7 + 1);

const ranges = [];
for (let a = new Date(s); ymd(a) <= end; ) {
  const b = new Date(a);
  b.setUTCDate(b.getUTCDate() + 13);
  ranges.push([ymd(a), ymd(b) > end ? end : ymd(b)]);
  a = new Date(b);
  a.setUTCDate(a.getUTCDate() + 1);
}
const rows = { orders: [], clicks: [] };
for (const [from, to] of ranges)
  for (const kind of ["orders", "clicks"]) {
    const r = await fetch(`http://localhost:5178/api/report?kind=${kind}&from=${from}&to=${to}`);
    const j = await r.json();
    if (!Array.isArray(j.rows)) throw new Error(`${kind} ${from}~${to}: ${j.error || r.status}`);
    rows[kind].push(...j.rows.filter((x) => x.subId === "proteinlab"));
    await new Promise((ok) => setTimeout(ok, 2000));
  }

const J = (f) => JSON.parse(fs.readFileSync("app/data/" + f, "utf8"));
const short = J("coupangShortLinkTargets.json");
const override = J("productOverrideLocal.json");
const pid = (u) => u?.match(/products\/(\d+)/)?.[1] ?? u?.match(/pageKey=(\d+)/)?.[1] ?? short[u?.match(/\/a\/([\w-]+)/)?.[1]]?.pageKey;
const cat = {};
const name = {};
for (const c of ["drink", "bar", "shake", "yogurt", "soymilk", "powder", "chicken", "snack"])
  for (const p of J(c + "ProductsData.json"))
    for (const id of [pid(p.coupangUrl), pid(override[p.slug]?.coupangUrl)]) if (id) { cat[id] ??= c; name[id] ??= `${p.brand} ${p.name}`; }
const group = (t) => cat[t] ?? (/^\d+$/.test(t || "") ? "지금 데이터에 없음" : "검색 링크");

const G = {};
const L = {};
const row = (o, k) => (o[k] ??= { clicks: 0, won: 0, buys: new Set() });
let clicks = 0;
for (const r of rows.clicks) {
  if (SKIP.has(r.date)) continue;
  clicks += r.click;
  row(G, group(r.ctag)).clicks += r.click;
  row(L, r.ctag).clicks += r.click;
}
const buys = new Set();
let won = 0;
let max = 0;
for (const r of rows.orders) {
  won += r.commission;
  max = Math.max(max, r.commission);
  for (const o of [row(G, group(r.ctag)), row(L, r.ctag)]) {
    o.won += r.commission;
    if (r.commission > 0) o.buys.add(r.date + r.ctag);
  }
  if (r.commission > 0) buys.add(r.date + r.ctag);
}
console.log(`${ymd(s)} ~ ${end} (${weeks}주, subId proteinlab)`);
console.log(`수수료 ${won.toLocaleString()}원 (가장 큰 주문 한 줄 ${max.toLocaleString()}원 빼면 ${(won - max).toLocaleString()}원) · 구매 ${buys.size}건 · 쿠팡 리포트 클릭 ${clicks}회 · 클릭당 ${Math.round(won / clicks)}원`);
console.log("\n눌린 링크의 종류 | 클릭 | 구매 | 100클릭당 구매 | 수수료 | 클릭당");
for (const [k, v] of Object.entries(G).sort((a, b) => b[1].clicks - a[1].clicks))
  console.log(`${k} | ${v.clicks} | ${v.buys.size} | ${v.clicks ? ((100 * v.buys.size) / v.clicks).toFixed(1) : "-"} | ${v.won} | ${v.clicks ? Math.round(v.won / v.clicks) : "-"}`);
console.log("\n6번 이상 눌렸는데 구매 0:");
for (const [k, v] of Object.entries(L).filter(([, v]) => v.clicks >= 6 && !v.won).sort((a, b) => b[1].clicks - a[1].clicks)) console.log(`${v.clicks}회 ${name[k] ?? k}`);
