#!/usr/bin/env node
/**
 * push 뒤 배포 확인을 명령 하나로(2026-12-09, Scott 승인 — 반복 절차를 스킬·스크립트로).
 * 1) GitHub Actions 'Deploy to Cloudflare'가 이 커밋으로 끝날 때까지 기다린다(최대 25분).
 * 2) 주어진 라이브 경로마다 상태 코드·<title>·description·H1·canonical(자기 주소인지)·robots·
 *    쿠팡 구매 링크 수(/api/out/coupang)·rel="sponsored" 수·x-pl-cache를 출력한다.
 * 3) 200이 아니거나, canonical이 다른 주소이거나, noindex면 종료 코드 1.
 *
 * 사용: node scripts/ops/verify-deploy.mjs [--sha <커밋>] [--no-ci] <경로...>
 * 예:   node scripts/ops/verify-deploy.mjs /compare/dryou-proteinbar-lineup-comparison /guides/basics/high-protein-foods
 * 한글 경로도 그대로 넘기면 된다(encodeURI로 부른다). 브라우저 User-Agent를 붙인다(기본 UA는 Cloudflare가 403).
 */
import { execFileSync } from "node:child_process";

const SITE = "https://proteinlab.kr";
const REPO = "ys0622/proteinlab_Project1";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const noCi = args.includes("--no-ci");
if (noCi) args.splice(args.indexOf("--no-ci"), 1);
const sha = flag("--sha") || execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).trim();
const paths = args.filter((a) => a.startsWith("/"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitCi() {
  const started = Date.now();
  let lastLine = "";
  while (Date.now() - started < 25 * 60_000) {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/actions/runs?head_sha=${sha}`, {
        headers: { "User-Agent": "pl-verify-deploy", Accept: "application/vnd.github+json" },
      });
      const d = await res.json();
      const run = (d.workflow_runs || []).find((r) => /Deploy/i.test(r.name));
      const line = run ? `${run.status}${run.conclusion ? `/${run.conclusion}` : ""}` : "아직 없음";
      if (line !== lastLine) console.log(`CI ${sha.slice(0, 8)}: ${line}`);
      lastLine = line;
      if (run?.status === "completed") return run.conclusion === "success" ? true : (console.log(`CI 실패: ${run.html_url}`), false);
    } catch (e) {
      console.log(`CI 확인 오류: ${e.message}`);
    }
    await sleep(30_000);
  }
  console.log("CI 25분 안에 안 끝남");
  return false;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

async function checkPath(p) {
  const url = SITE + encodeURI(p);
  let res;
  let html = "";
  for (let attempt = 0; attempt < 2; attempt += 1) {
    res = await fetch(url + (url.includes("?") ? "&" : "?") + `_v=${Date.now()}`, { headers: { "User-Agent": UA }, redirect: "manual" });
    html = await res.text();
    if (res.status === 200) break;
    await sleep(15_000); // 배포 직후 전파 지연·캐시 미스 503은 한 번 더 부른다
  }
  const pick = (re) => {
    const m = html.match(re);
    return m ? decode(m[1].replace(/<[^>]+>/g, "")).trim() : null;
  };
  const canonical = pick(/<link rel="canonical" href="([^"]+)"/);
  const robots = pick(/<meta name="robots" content="([^"]+)"/);
  const problems = [];
  if (res.status !== 200) problems.push(`상태 ${res.status}${res.headers.get("location") ? ` → ${res.headers.get("location")}` : ""}`);
  if (canonical && decodeURI(canonical) !== SITE + p) problems.push(`canonical 다른 주소: ${decodeURI(canonical)}`);
  if (robots && /noindex/.test(robots)) problems.push(`robots ${robots}`);
  console.log(`\n${res.status} ${p}  (cache ${res.headers.get("x-pl-cache") || "-"})`);
  console.log(`  T: ${pick(/<title>([\s\S]*?)<\/title>/)}`);
  console.log(`  D: ${pick(/<meta name="description" content="([^"]*)"/)}`);
  console.log(`  H1: ${pick(/<h1[^>]*>([\s\S]*?)<\/h1>/)}`);
  console.log(`  canonical ${canonical ? (decodeURI(canonical) === SITE + p ? "자기 주소" : decodeURI(canonical)) : "없음"} · robots ${robots || "없음"} · 구매 링크 ${(html.match(/\/api\/out\/coupang/g) || []).length} · sponsored ${(html.match(/sponsored/g) || []).length}`);
  if (problems.length) console.log(`  문제: ${problems.join(" / ")}`);
  return problems.length === 0;
}

let ok = true;
if (!noCi) ok = (await waitCi()) && ok;
for (const p of paths) ok = (await checkPath(p)) && ok;
console.log(ok ? "\n판단: 배포·라이브 정상" : "\n판단: 확인 필요");
process.exit(ok ? 0 : 1);
