// 정적 사이트 만들기: node sites/danbaekpick/build.mjs  (미리보기에서 구매 버튼까지 보려면 PREVIEW_BUY=1)
import fs from "node:fs";
import path from "node:path";
import { SITE } from "./config.mjs";
import { get, products } from "./data.mjs";
import { buyOn, esc, photo, usedImages } from "./html.mjs";
import { pages } from "./pages.mjs";

const here = import.meta.dirname;
const out = path.join(here, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "img"), { recursive: true });
const css = fs.readFileSync(path.join(here, "style.css"), "utf8");
const count = Object.values(products).reduce((n, list) => n + list.length, 0);
const CATS = [["drink", "단백질 음료"], ["bar", "단백질바"], ["powder", "파우더"], ["soymilk", "두유"], ["yogurt", "요거트"]];
const dateKo = SITE.updated.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일");

// 네이버·빙·ChatGPT는 proteinlab.kr을 계속 보게 하고, 여기는 구글만 색인하게 한다.
const robotsMeta = SITE.launched
  ? `<meta name="robots" content="index,follow,max-image-preview:large"><meta name="bingbot" content="noindex"><meta name="yeti" content="noindex">`
  : `<meta name="robots" content="noindex">`;

function layout({ url, title, desc, main, jsonld }) {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE.origin}${url}">${robotsMeta}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE.origin}${url}"><meta property="og:locale" content="ko_KR">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><style>${css}</style>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}</head>
<body><header><div class="wrap"><a class="logo" href="/">단백픽</a><nav>${CATS.map(([id, name]) => `<a href="/#${id}">${name}</a>`).join("")}</nav></div></header>
<main class="wrap">${main}</main>
<footer><div class="wrap"><p>표의 수치는 제품 성분표에 적힌 값입니다. 제조사가 성분을 바꾸면 달라질 수 있으니 살 때 포장을 확인하세요.</p>
${buyOn() ? "<p>이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>" : ""}
<p><a href="/how">비교 방법과 운영자</a></p></div></footer></body></html>`;
}

const write = (url, html) => {
  const file = path.join(out, url === "/" ? "index.html" : `${url.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

for (const p of pages) {
  const url = `/${p.slug}`;
  const related = pages.filter((x) => x !== p).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
  write(url, layout({
    url, title: `${p.title} | ${SITE.name}`, desc: p.desc,
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.desc, dateModified: SITE.updated, inLanguage: "ko", mainEntityOfPage: SITE.origin + url, author: { "@type": "Organization", name: SITE.name, url: `${SITE.origin}/how` } },
    main: `<article><p class="crumb"><a href="/#${p.cat}">${p.crumb}</a></p><h1>${p.h1}</h1><p class="answer">${p.answer}</p><p class="meta">${dateKo} 기준 · 성분표 수치로 직접 계산</p>
${buyOn() ? `<p class="ad">쿠팡 링크로 구매하면 수수료를 받습니다. 순서는 수수료와 관계없이 수치로 정합니다.</p>` : ""}
${p.body}</article><aside><h2>이어서 볼 비교</h2><ul class="links">${related.map((x) => `<li><a href="/${x.slug}">${x.h1}</a></li>`).join("")}</ul></aside>`,
  }));
}

write("/", layout({
  url: "/", title: "단백픽 | 단백질 제품을 성분표 숫자로 비교합니다",
  desc: `단백질 음료, 바, 파우더, 두유, 요거트 등 ${count}개 제품의 성분표를 모아 무엇이 다른지 비교합니다.`,
  jsonld: { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.origin, inLanguage: "ko" },
  main: `<section class="home"><h1>광고 문구 말고<br>성분표로 고릅니다</h1><p>단백질 제품 ${count}개의 성분표를 모아, 고를 때 갈리는 숫자만 비교했습니다.</p></section>
${CATS.map(([id, name]) => `<section class="cat" id="${id}"><h2>${name}</h2><ul class="links big">${pages.filter((p) => p.cat === id).map((p) => `<li>${photo(get(p.cover), 72)}<div><a href="/${p.slug}">${p.h1}</a><p>${p.desc}</p></div></li>`).join("")}</ul></section>`).join("")}`,
}));

write("/how", layout({
  url: "/how", title: `비교 방법과 운영자 | ${SITE.name}`, desc: "단백픽이 제품 수치를 어떻게 모으고 순서를 정하는지 설명합니다.",
  main: `<article><h1>비교 방법과 운영자</h1><p class="answer">제품 포장과 판매 페이지의 성분표를 읽어 숫자를 옮기고, 같은 기준으로 다시 계산해 순서를 정합니다.</p>
<h2>수치</h2><p>단백질, 열량, 당류, 지방, 나트륨은 성분표의 1회 제공량 또는 한 개 기준입니다. 비교 기준이 다르면 100g당이나 비율로 바꾸고, 바꿨다고 적습니다. 성분표에 없는 값은 추정하지 않고 '표시 없음'으로 둡니다.</p>
<h2>순서</h2><p>각 글에 적은 기준 하나로 줄을 세웁니다. 표가 한 브랜드로 채워지지 않도록 맛 종류를 제한할 때는 표 위에 적습니다. 직접 먹어 보고 매긴 점수가 아닙니다.</p>
<h2>수익</h2><p>쿠팡 파트너스 링크를 쓰는 글은 구매가 일어나면 수수료를 받습니다. 링크가 있고 없고는 순서에 영향을 주지 않습니다.</p>
<h2>운영자</h2><p>단백질 제품 데이터베이스 <a href="https://proteinlab.kr" rel="nofollow">프로틴랩</a>을 만드는 곳에서 운영합니다. 제품 데이터를 함께 씁니다.</p>
<h2>건강 정보</h2><p>이 사이트는 제품을 비교할 뿐 진단이나 치료를 대신하지 않습니다. 신장 질환 등으로 단백질을 조절하고 있다면 담당 의사와 상의하세요.</p></article>`,
}));

write("/404", layout({
  url: "/404", title: `찾는 페이지가 없습니다 | ${SITE.name}`, desc: "주소를 다시 확인해 주세요.",
  main: `<h1>찾는 페이지가 없습니다</h1><p><a href="/">비교 글 목록으로 가기</a></p>`,
}).replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="noindex">`));

for (const p of usedImages())fs.copyFileSync(p.image, path.join(out, "img", `${p.slug}.webp`));
fs.writeFileSync(path.join(out, "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="8" fill="#1d2b53"/><path d="M15 36V12h11a8 8 0 0 1 0 16h-5" fill="none" stroke="#fff" stroke-width="5"/></svg>`);
const block = ["Yeti", "Daumoa", "OAI-SearchBot", "GPTBot"].map((b) => `User-agent: ${b}\nDisallow: /\n`).join("\n");
fs.writeFileSync(path.join(out, "robots.txt"), `${block}\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
fs.writeFileSync(path.join(out, "_headers"), SITE.launched ? "/*\n  X-Robots-Tag: bingbot: noindex\n" : "/*\n  X-Robots-Tag: noindex\n");
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/how", ...pages.map((p) => `/${p.slug}`)].map((u) => `<url><loc>${SITE.origin}${u}</loc><lastmod>${SITE.updated}</lastmod></url>`).join("\n")}\n</urlset>\n`);
console.log(`페이지 ${pages.length + 2}, 사진 ${usedImages().length}, 색인 ${SITE.launched ? "구글만 허용" : "모두 막음"}, 구매 버튼 ${buyOn() ? "켜짐" : "꺼짐"}`);
