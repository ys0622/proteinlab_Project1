// proteinlab.kr/label/* 8쪽 만들기: node sites/label/build.mjs
// app/data/labelPages.json(주소 → HTML)을 쓰고, app/label/[slug]/route.ts가 그대로 내보낸다.
// --soft: 원고와 데이터가 어긋나면 멈추지 않고 지난번에 만든 것을 그대로 둔다(배포 전 자동 실행용).
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./config.mjs";
import { ROOT } from "./data.mjs";
import { esc } from "./html.mjs";

const outFile = path.join(ROOT, "app/data/labelPages.json");
const css = fs.readFileSync(path.join(import.meta.dirname, "style.css"), "utf8").replace(/\r?\n/g, "");
const CATS = { drink: ["/drinks", "단백질 음료"], bar: ["/bars", "단백질바"], powder: ["/powder", "파우더"], soymilk: ["/soymilk", "두유"], yogurt: ["/yogurt", "요거트"] };
const dateKo = SITE.updated.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일");

function render(p, pages) {
  const url = `${SITE.origin}${SITE.base}/${p.slug}`;
  const title = `${p.title} | ${SITE.name}`;
  const related = pages.filter((x) => x !== p).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
  const jsonld = {
    "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.desc, datePublished: "2026-12-29", dateModified: SITE.updated, inLanguage: "ko", mainEntityOfPage: url,
    author: { "@type": "Organization", name: SITE.name, url: `${SITE.origin}/about` },
  };
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="bingbot" content="noindex"><meta name="yeti" content="noindex">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="article"><meta property="og:locale" content="ko_KR"><meta property="og:image" content="${SITE.origin}/og-image.jpg">
<link rel="icon" href="/icon-48.png" sizes="48x48" type="image/png"><style>${css}</style>
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script><!--analytics--></head>
<body><header><div class="wrap"><a class="logo" href="/">프로틴랩</a><nav>${Object.values(CATS).map(([href, name]) => `<a href="${href}">${name}</a>`).join("")}</nav></div></header>
<main class="wrap"><article><p class="crumb"><a href="${CATS[p.cat][0]}">${p.crumb}</a></p><h1>${p.h1}</h1><p class="answer">${p.answer}</p><p class="meta">${dateKo} 기준 · 성분표 수치로 직접 계산</p>
<p class="ad">쿠팡 링크로 구매하면 수수료를 받습니다. 순서는 수수료와 관계없이 수치로 정합니다.</p>
${p.body}</article><aside><h2>이어서 볼 비교</h2><ul class="links">${related.map((x) => `<li><a href="${SITE.base}/${x.slug}">${x.h1}</a></li>`).join("")}</ul></aside></main>
<footer><div class="wrap"><p>표의 수치는 제품 성분표에 적힌 값입니다. 제조사가 성분을 바꾸면 달라질 수 있으니 살 때 포장을 확인하세요. 건강 문제로 단백질을 조절하고 있다면 담당 의사와 상의하세요.</p>
<p>이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
<p><a href="/methodology">비교 방법</a> · <a href="/about">운영자</a> · <a href="/privacy">개인정보처리방침</a> · <a href="/contact">문의</a></p></div></footer></body></html>`;
}

try {
  const { pages } = await import("./pages.mjs");
  const out = Object.fromEntries(pages.map((p) => [p.slug, render(p, pages)]));
  for (const [slug, html] of Object.entries(out)) if (/undefined|NaN|\[object/.test(html)) throw new Error(`${slug}: 빈 값 노출`);
  fs.writeFileSync(outFile, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`label pages: ${pages.length}쪽, ${Math.round(fs.statSync(outFile).size / 1024)}KB`);
} catch (error) {
  if (!process.argv.includes("--soft") || !fs.existsSync(outFile)) throw error;
  console.warn(`label pages: 다시 만들지 못해 지난번 것을 그대로 씁니다 — ${error.message}`);
}
