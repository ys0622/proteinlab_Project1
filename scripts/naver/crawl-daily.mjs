#!/usr/bin/env node
/**
 * 네이버 서치어드바이저 "웹 페이지 수집 요청" 매일 자동 제출(2026-10-22 사장님 승인 "1~4 진행").
 *
 * 순서: docs/naver-crawl-queue.md 대기열 → 사이트맵의 아직 안 넣은 주소(비교 → 가이드 → 브랜드 → 제품 → 나머지).
 * 이미 넣은 주소는 .naver-crawl/submitted.txt 에 쌓는다. 하루 한도는 50건으로 관찰됐다(2026-10-22, 51번째부터 접수 안 됨, 안내 문구 없음).
 * aside repl 한 번에 많이 넣으면 중간에 멈추므로 8건씩 나눠 넣고, 건마다 요청 내역 맨 위 행으로 접수를 확인한다.
 * 결과: .naver-crawl/latest.txt, 로그: .naver-crawl/run.log
 *
 * 사용: node scripts/naver/crawl-daily.mjs [--max 50] [--dry]
 * 매일 Windows 작업 스케줄러 "ProteinLab Naver Crawl Daily"가 scripts/naver/run-crawl.cmd 로 실행한다.
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const max = Number(opt("--max", 50));
const dry = args.includes("--dry");
const SITE = "https://proteinlab.kr";
const CHUNK = 4; // 2026-12-12: 8건 묶음(약 2분)이 Aside에서 중간에 other side closed로 끊겨 4건으로(K-RamenLab 585b22c와 같음)

const outDir = join(root, ".naver-crawl");
mkdirSync(outDir, { recursive: true });
const submittedFile = join(outDir, "submitted.txt");
const queueFile = join(root, "docs/naver-crawl-queue.md");
const kstDate = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

const submitted = new Set(existsSync(submittedFile) ? readFileSync(submittedFile, "utf-8").split(/\r?\n/).filter(Boolean) : []);

async function sitemapPaths() {
  const res = await fetch(`${SITE}/sitemap.xml`, { headers: { "User-Agent": "Mozilla/5.0" } });
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
}

const ORDER = [/^\/compare\//, /^\/guides\//, /^\/brands\//, /^\/product\//];
const rank = (p) => { const i = ORDER.findIndex((r) => r.test(p)); return i < 0 ? ORDER.length : i; };

const queued = existsSync(queueFile)
  ? [...readFileSync(queueFile, "utf-8").matchAll(/^- https:\/\/proteinlab\.kr(\/\S*)/gm)].map((m) => m[1])
  : [];
const fromSitemap = (await sitemapPaths()).sort((a, b) => rank(a) - rank(b));
// 대기열은 이미 낸 주소라도 다시 낸다(크게 고친 페이지 재수집용, 접수되면 대기열에서 지워짐).
const todo = [...new Set([...queued, ...fromSitemap.filter((p) => !submitted.has(p))])].slice(0, max);

const aside = join(process.env.LOCALAPPDATA, "Aside/CLI/current/aside.exe");
const BODY = `
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const base="https://searchadvisor.naver.com/console/site/request/crawl?site=https%3A%2F%2Fproteinlab.kr";
let page=await openTab(base); await sleep(5000);
// 2026-12-07: page.goto 뒤 evaluate가 "Frame isolated world is not ready"로 계속 실패해 12/6부터 매일 0건이 됐다.
// 이동은 탭을 닫고 새로 여는 방식으로 하고, 읽기는 몇 번 다시 시도한다.
const ev=async(f)=>{for(let k=0;k<6;k++){try{return await page.evaluate(f);}catch(e){await sleep(1500);}}return await page.evaluate(f);};
const fresh=async()=>{try{await page.close();}catch(e){} page=await openTab(base); await sleep(4500);};
const site=await ev(()=>document.body.innerText.includes("수집 요청 내역"));
if(!site){console.log("LOGIN_NEEDED");}
else for(const path of paths){
  await fresh();
  const box=await ev(()=>{const i=document.querySelector("input[type=text]");i.scrollIntoView({block:"center"});const r=i.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
  await page.mouse.click(box.x,box.y); await page.keyboard.press("Control+A"); await page.keyboard.press("Backspace");
  await page.keyboard.type("https://proteinlab.kr"+path); await sleep(300); await page.keyboard.press("Enter"); await sleep(2500);
  await fresh();
  const top=await ev(()=>{const t=document.body.innerText;const i=t.indexOf("수집 요청 내역");return t.slice(i,i+200);});
  const ok=top.split("\\n").slice(0,8).some(l=>l.trim()===path);
  console.log((ok?"OK ":"NO ")+path);
  if(!ok)break;
}
try{await page.close();}catch(e){}`;

// 2026-10-25 Scott 결정: 네이버 서치어드바이저는 Aside 담당(브라우저 배치 docs/browser-accounts.md).
// 크롬 경로(naver-ys0622)는 BROWSER=chrome 일 때만 쓴다.
let backend = process.env.BROWSER === "chrome" ? "chrome" : "aside";
function run(code) {
  if (backend === "chrome") {
    return spawnSync(process.execPath, [join(root, "scripts/browser/chrome-repl.mjs"), "--profile", "naver-ys0622", "--code", code, "--timeout", "240000"], { encoding: "utf-8", maxBuffer: 16 * 1024 * 1024, timeout: 300_000 });
  }
  return spawnSync(aside, ["repl", code], { encoding: "utf-8", maxBuffer: 16 * 1024 * 1024, timeout: 240_000 });
}

const accepted = [];
let stop = "";
// 2026-12-12: 묶음 도중 Aside 연결이 끊기면(other side closed) 실제로 접수된 주소가 submitted.txt에 안 남고,
// 재시도가 같은 주소를 다시 넣어 '새 줄 없음 → 한도'로 잘못 멈춘다(12/12 '접수 0건'). K-RamenLab 585b22c와 같은 보정:
// 넣기 전에 요청 내역 첫 쪽을 읽어 오늘 이미 들어간 주소는 기록하고 건너뛰며, 하루 한도에서도 뺀다.
let syncedToday = [];
if (!dry) {
  const today = kstDate.slice(2).replace(/-/g, ".");
  const syncCode = `const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const page=await openTab("https://searchadvisor.naver.com/console/site/request/crawl?site=https%3A%2F%2Fproteinlab.kr"); await sleep(6000);
let t="";for(let k=0;k<6;k++){try{t=await page.evaluate(()=>document.body.innerText);break;}catch(e){await sleep(1500);}}
if(!t.includes("수집 요청 내역"))console.log("LOGIN_NEEDED");
const lines=t.slice(t.indexOf("수집 요청 내역")).split("\\n").map(s=>s.trim());
for(let k=0;k<lines.length-1;k++){if(/^\\//.test(lines[k])&&/^\\d\\d\\.\\d\\d\\.\\d\\d /.test(lines[k+1]))console.log("SEEN "+lines[k]+" "+lines[k+1].slice(0,8));}
try{await page.close();}catch(e){}`;
  const out = run(syncCode).stdout || "";
  syncedToday = [...out.matchAll(/^SEEN (\S+) (\S+)/gm)].filter((m) => m[2] === today).map((m) => m[1]);
  for (const p of syncedToday) if (!submitted.has(p)) { submitted.add(p); appendFileSync(submittedFile, p + "\n"); }
  const left = Math.max(0, max - syncedToday.length);
  todo.splice(0, todo.length, ...todo.filter((p) => !syncedToday.includes(p)).slice(0, left));
  if (syncedToday.length) console.log(`오늘 이미 들어간 ${syncedToday.length}건(기록 보정): ${syncedToday.join(" ")}`);
}
if (dry) {
  console.log(`(dry) 대상 ${todo.length}건`);
  for (const p of todo) console.log("  " + p);
  stop = "dry";
}
for (let i = 0; i < todo.length && !stop; ) {
  const chunk = todo.slice(i, i + CHUNK);
  const code = `const paths=${JSON.stringify(chunk)};${BODY}`;
  let res = run(code);
  // 크롬 프로필이 로그인 안 됐거나 실패하면 Aside(백업)로 바꿔 같은 묶음을 다시 넣는다.
  if (backend === "chrome" && (/LOGIN_NEEDED/.test(res.stdout || "") || !/^(OK|NO) /m.test(res.stdout || ""))) {
    console.log(`크롬 실패 → Aside로 전환: ${/LOGIN_NEEDED/.test(res.stdout || "") ? "naver-ys0622 로그인 필요" : (res.stderr || res.error?.message || "").slice(0, 200)}`);
    backend = "aside";
    res = run(code);
  }
  const out = res.stdout || "";
  if (/LOGIN_NEEDED/.test(out)) { stop = "네이버 로그인 필요(크롬 naver-ys0622·Aside 모두)"; break; }
  const ok = [...out.matchAll(/^OK (\S+)/gm)].map((m) => m[1]);
  for (const p of ok) { accepted.push(p); appendFileSync(submittedFile, p + "\n"); }
  if (/^NO /m.test(out)) stop = "접수 안 됨 — 하루 한도(약 50건)로 추정";
  else if (!ok.length) stop = `진행 없음: ${(res.stderr || res.error?.message || (out.match(/Error[^\n]*/) || [""])[0]).slice(0, 200)}`;
  i += ok.length || CHUNK;
}

if ((accepted.length || syncedToday.length) && existsSync(queueFile)) {
  const done = new Set([...accepted, ...syncedToday]);
  const lines = readFileSync(queueFile, "utf-8").split(/\r?\n/).filter((l) => { const m = l.match(/^- https:\/\/proteinlab\.kr(\/\S*)/); return !m || !done.has(m[1]); });
  writeFileSync(queueFile, lines.join("\n"));
}

const remaining = [...new Set([...queued, ...fromSitemap])].filter((p) => !submitted.has(p) && !accepted.includes(p)).length;
const summary = [
  `네이버 수집 요청 ${kstDate}`,
  `접수: ${accepted.length}건 / 대상 ${todo.length}건${syncedToday.length ? ` (그 전에 오늘 이미 들어간 ${syncedToday.length}건 따로)` : ""}`,
  stop ? `중단: ${stop}` : "중단: 없음",
  `브라우저: ${backend === "chrome" ? "크롬(naver-ys0622)" : "Aside(백업)"}`,
  `남은 주소: ${remaining}건`,
  ...accepted.map((p) => `  ${p}`),
].join("\n");
if (!dry) {
  writeFileSync(join(outDir, "latest.txt"), summary + "\n");
  console.log(summary);
}
