// 봇별 응답 점검: node sites/label/check.mjs [주소, 기본 https://proteinlab.kr]
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./config.mjs";
import { ROOT } from "./data.mjs";

const origin = process.argv[2] ?? SITE.origin;
const UA = {
  google: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  user: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
};
const slugs = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, "app/data/labelPages.json"), "utf8")));
const problems = [];
const bad = (ok, what) => { if (!ok) problems.push(what); };
const get = (url, ua = UA.user) => fetch(origin + url, { headers: { "user-agent": ua }, redirect: "manual" });

const targets = new Set();
await Promise.all(slugs.map(async (slug) => {
  const url = `${SITE.base}/${slug}`;
  const res = await get(url, UA.google);
  const html = await res.text();
  const tag = res.headers.get("x-robots-tag") ?? "";
  bad(res.status === 200, `${url}: ${res.status}`);
  bad(!/googlebot/.test(tag) && /bingbot: noindex/.test(tag), `${url}: X-Robots-Tag '${tag}'`);
  bad(/name="robots" content="index,follow/.test(html), `${url}: robots 메타`);
  bad(html.includes(`rel="canonical" href="${SITE.origin}${url}"`), `${url}: canonical`);
  bad(/쿠팡 파트너스 활동의 일환/.test(html), `${url}: 수수료 안내`);
  bad(/class="buy"/.test(html), `${url}: 구매 버튼 없음`);
  bad([...html.matchAll(/<a class="buy"[^>]*>/g)].every(([a]) => /rel="sponsored/.test(a)), `${url}: sponsored 없음`);
  bad(!html.includes("<!--analytics-->"), `${url}: 분석 코드 자리 그대로`);
  for (const [, json] of html.matchAll(/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
  // 구매 링크(/api/)는 누른 것으로 잡히므로 열지 않는다.
  for (const [, t] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) if (!t.startsWith("/api/")) targets.add(t);
}));
const list = [...targets];
while (list.length) await Promise.all(list.splice(0, 8).map(async (t) => {
  const res = await get(t);
  await res.body?.cancel();
  bad(res.status === 200, `깨진 링크 ${t}: ${res.status}`);
}));
const [robots, google, naver] = await Promise.all(["/robots.txt", "/sitemap-google.xml", "/sitemap.xml"].map((u) => get(u).then((r) => r.text())));
bad(/User-Agent: Yeti[\s\S]*?Disallow: \/label\//i.test(robots), "robots.txt: 네이버 차단 없음");
bad(slugs.every((s) => google.includes(`${SITE.base}/${s}<`)), "sitemap-google.xml에 빠진 쪽이 있음");
bad(!naver.includes(`${SITE.base}/`), "sitemap.xml에 들어가 있음");
console.log(problems.length ? problems.join("\n") : `이상 없음 (${slugs.length}쪽, 링크·사진 ${targets.size}개)`);
process.exitCode = problems.length ? 1 : 0;
