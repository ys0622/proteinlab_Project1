// 공개 전 점검: node sites/danbaekpick/check.mjs  (공개 상태로 dist를 만들어 봇 규칙·링크·구조화 데이터를 본다. 올리지는 않는다)
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./config.mjs";

SITE.launched = true;
await import("./build.mjs");
const dist = path.join(import.meta.dirname, "dist");
const read = (f) => fs.readFileSync(path.join(dist, f), "utf8");
const html = fs.readdirSync(dist).filter((f) => f.endsWith(".html"));
const problems = [];
for (const f of html) {
  const h = read(f);
  if (f !== "404.html" && !/name="robots" content="index,follow/.test(h)) problems.push(`${f}: 구글 색인 허용 없음`);
  if (!/name="bingbot" content="noindex"/.test(h)) problems.push(`${f}: 빙 차단 없음`);
  if (!SITE.buyLinks && !process.env.PREVIEW_BUY && /api\/out\/coupang/.test(h)) problems.push(`${f}: 구매 링크가 켜져 있음`);
  if (/api\/out\/coupang/.test(h) && !/쿠팡 파트너스 활동의 일환/.test(h)) problems.push(`${f}: 수수료 안내 없음`);
  if (/undefined|NaN|\[object/.test(h)) problems.push(`${f}: 빈 값 노출`);
  for (const [, json] of h.matchAll(/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
  for (const [, target] of h.matchAll(/(?:href|src)="\/([^"#]+)/g)) {
    if (!fs.existsSync(path.join(dist, target)) && !fs.existsSync(path.join(dist, `${target}.html`))) problems.push(`${f}: 깨진 링크 /${target}`);
  }
}
if (!/User-agent: Yeti\nDisallow: \//.test(read("robots.txt"))) problems.push("robots.txt: 네이버 차단 없음");
if (!/bingbot: noindex/.test(read("_headers"))) problems.push("_headers: 빙 차단 없음");
console.log(problems.length ? problems.join("\n") : `이상 없음 (${html.length}쪽)`);
process.exitCode = problems.length ? 1 : 0;
