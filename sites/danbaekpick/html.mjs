// 화면 조각. 페이지마다 필요한 것만 골라 쓴다.
import { SITE } from "./config.mjs";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const label = (p) => `${p.brand} ${p.name.startsWith(p.brand) ? p.name.slice(p.brand.length).trim() : p.name}`;
export const ratio = (p) => (p.serving ? (p.protein / p.serving) * 100 : null);
export const buyOn = () => SITE.buyLinks || process.env.PREVIEW_BUY === "1";

const size = (p) => (p.name.includes(p.capacity) ? "" : `<small>${esc(p.capacity)}</small>`);
// 단위는 표 머리에 한 번만 적는다(휴대폰에서 표가 옆으로 밀리지 않게).
const num = (v) => (v === null || v === undefined ? "미표시" : `${Number(v.toFixed(1))}`);
export const COL = {
  protein: ["단백질", "g", (p) => `<b>${num(p.protein)}</b>`],
  kcal: ["열량", "kcal", (p) => num(p.kcal)],
  sugar: ["당류", "g", (p) => num(p.sugar)],
  fat: ["지방", "g", (p) => num(p.fat)],
  sodium: ["나트륨", "mg", (p) => num(p.sodium)],
  per100: ["100g당", "g", (p) => `<b>${num(p.per100)}</b>`],
  ratio: ["비율", "%", (p) => `<b>${num(ratio(p))}</b>`],
  serving: ["1회량", "g", (p) => num(p.serving)],
};

const used = new Set();
export const usedImages = () => [...used];
export function photo(p, size = 56) {
  if (!p.image) return `<span class="ph none" style="width:${size}px;height:${size}px">사진<br>준비 중</span>`;
  used.add(p);
  return `<img class="ph" src="/img/${p.slug}.webp" alt="${esc(label(p))}" width="${size}" height="${size}" loading="lazy">`;
}

export function buy(p) {
  return buyOn() && p.buy ? `<a class="buy" href="${esc(p.buy)}" rel="sponsored nofollow noopener" target="_blank">쿠팡 가격 보기</a>` : "";
}

/** 고른 제품: 이유를 한 줄씩 붙인다. picks = [[제품, 역할, 이유]] */
export const picks = (list) => `<ul class="picks">${list
  .map(([p, role, why]) => `<li>${photo(p, 88)}<div><p class="role">${role}</p><h3>${esc(label(p))} ${size(p)}</h3><p>${why}</p>${buy(p)}</div></li>`)
  .join("")}</ul>`;

export function table(list, cols, caption) {
  const head = cols.map((c) => `<th scope="col">${COL[c][0]}<small>${COL[c][1]}</small></th>`).join("");
  const rows = list.map((p) => `<tr><th scope="row"><span class="cell">${photo(p, 44)}<span>${esc(label(p))}${size(p)}</span></span></th>${cols
    .map((c) => `<td>${COL[c][2](p)}</td>`).join("")}</tr>`).join("");
  return `<div class="scroll"><table><caption>${caption}</caption><thead><tr><th scope="col">제품</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** 두 가지를 나란히 놓는 표. rows = [[항목, 왼쪽, 오른쪽]] */
export const versus = (left, right, rows) => `<div class="scroll"><table class="vs"><thead><tr><th></th><th scope="col">${left}</th><th scope="col">${right}</th></tr></thead><tbody>${rows
  .map(([k, a, b]) => `<tr><th scope="row">${k}</th><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div>`;

export const faq = (list) => `<h2>자주 묻는 것</h2><dl class="faq">${list.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join("")}</dl>`;
