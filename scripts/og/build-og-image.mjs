// 기본 공유 이미지(1200x630) 만들기 — 2026-12-15 Scott 승인 디자인(홈 히어로 그림 + 8개 카테고리 칸).
// 제품 수는 app/data/productCategoryCounts.json에서 채운다. 제품을 많이 등록한 뒤 다시 돌리면 숫자가 갱신된다.
//   node scripts/og/build-og-image.mjs
// 결과: public/og-image.jpg(명시적으로 쓰는 주소), app/opengraph-image.jpg(페이지 기본값, Next 파일 규칙)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const counts = JSON.parse(fs.readFileSync(path.join(root, "app/data/productCategoryCounts.json"), "utf8"));
const CATS = [
  ["drink", "음료"], ["bar", "바"], ["yogurt", "요거트"], ["shake", "쉐이크"],
  ["soymilk", "두유"], ["powder", "파우더"], ["chicken", "닭가슴살"], ["snack", "과자"],
];
const total = CATS.reduce((s, [k]) => s + Number(counts[k] ?? 0), 0);
const tiles = CATS.map(([k, label]) => `<div class='t'><img src='assets/ic-${k}.png'><b>${label}</b><i>${counts[k] ?? 0}종</i></div>`).join("");
const html = fs.readFileSync(path.join(here, "template.html"), "utf8").replace("__TOTAL__", String(total)).replace("__TILES__", tiles);
const filled = path.join(here, ".filled.html");
fs.writeFileSync(filled, html);

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
if (!chrome) throw new Error("Chrome not found");
const shot = path.join(os.tmpdir(), `og-shot-${process.pid}.png`);
const out = path.join(root, "public/og-image.jpg");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "og-chrome-"));
try {
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${profile}`, "--hide-scrollbars",
    "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=3000",
    `--screenshot=${shot}`, "file:///" + filled.replace(/\\/g, "/"),
  ], { stdio: "ignore" });
} finally {
  fs.rmSync(filled, { force: true });
  fs.rmSync(profile, { recursive: true, force: true });
}
// PNG(약 450KB)를 JPG 품질 88로 줄인다(약 100KB대, 카카오·페북 미리보기 로딩).
execFileSync("python", ["-X", "utf8", "-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert(\"RGB\").save(sys.argv[2],\"JPEG\",quality=88,optimize=True,progressive=True)", shot, out]);
fs.rmSync(shot, { force: true });
fs.copyFileSync(out, path.join(root, "app/opengraph-image.jpg"));
console.log(`og-image: total ${total}, ${fs.statSync(out).size} bytes`);
