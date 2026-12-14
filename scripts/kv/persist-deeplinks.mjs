// 저장된 쿠팡 구매 딥링크(KV coupang-deeplink:*:sub-proteinlab)를 만료 없이 다시 저장한다(2026-12-14).
// 12/7 전에는 구매 클릭 때 딥링크 API를 불러 25일 TTL로 저장했다. 12/7부터 방문자 요청은 API를 부르지 않아(dd5a0927)
// 새로 저장되는 일이 없고, 남은 505개가 12/14~12/31에 모두 만료된다. 만료되면 단축 링크 제품은 subId 없는 원래 단축 링크로
// 가서 주문이 proteinlab 채널에 잡히지 않는다. 쿠팡 API는 부르지 않는다 — KV 목록 1회·읽기·쓰기만 한다.
// 사용: node scripts/kv/persist-deeplinks.mjs          (확인만)
//       node scripts/kv/persist-deeplinks.mjs --write  (만료 없이 다시 저장)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const NS = "cb0554d5dbaf413d8fe971f91d1d968c";
const PREFIX = "coupang-deeplink:";
const write = process.argv.includes("--write");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pl-deeplink-"));

function wrangler(args) {
  return execFileSync("npx", ["wrangler", ...args, `--namespace-id=${NS}`, "--remote"], {
    encoding: "utf8",
    shell: true,
    stdio: ["ignore", "pipe", "ignore"],
    maxBuffer: 64 * 1024 * 1024,
  });
}
const parse = (text) => JSON.parse(text.slice(text.indexOf(text.trimStart()[0])));

const keys = parse(wrangler(["kv", "key", "list", `--prefix=${PREFIX}`]));
const expiring = keys.filter((k) => k.expiration && k.name.endsWith(":sub-proteinlab"));
console.log(`저장된 딥링크 ${keys.length}개, 만료가 걸린 것 ${expiring.length}개`);
const byDay = {};
for (const k of expiring) {
  const d = new Date(k.expiration * 1000).toISOString().slice(0, 10);
  byDay[d] = (byDay[d] || 0) + 1;
}
console.log("만료일별:", Object.entries(byDay).sort().map(([d, n]) => `${d.slice(5)} ${n}`).join(" · "));

const values = {};
for (let i = 0; i < expiring.length; i += 100) {
  const file = path.join(tmp, `get-${i}.json`);
  fs.writeFileSync(file, JSON.stringify(expiring.slice(i, i + 100).map((k) => k.name)));
  Object.assign(values, parse(wrangler(["kv", "bulk", "get", file])));
}

// 쿠팡 파트너스 링크(link.coupang.com)만 다시 저장한다. 빈 값·다른 주소는 건너뛴다(만료되게 둔다).
const rows = [];
const skipped = [];
for (const k of expiring) {
  const raw = values[k.name];
  const value = typeof raw === "string" ? raw : raw?.value;
  if (typeof value === "string" && /^https:\/\/link\.coupang\.com\//.test(value)) rows.push({ key: k.name, value });
  else skipped.push(k.name);
}
console.log(`다시 저장할 것 ${rows.length}개, 건너뜀 ${skipped.length}개`);
for (const s of skipped.slice(0, 10)) console.log("  건너뜀", s);

if (!write) {
  console.log("확인만 했습니다. 저장하려면 --write");
  process.exit(0);
}
for (let i = 0; i < rows.length; i += 500) {
  const file = path.join(tmp, `put-${i}.json`);
  fs.writeFileSync(file, JSON.stringify(rows.slice(i, i + 500)));
  wrangler(["kv", "bulk", "put", file]);
}
console.log(`저장 완료: ${rows.length}개를 만료 없이 다시 저장했습니다.`);
