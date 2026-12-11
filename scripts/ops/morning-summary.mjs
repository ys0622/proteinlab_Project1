#!/usr/bin/env node
/**
 * 아침 자동 작업 결과 요약(2026-10-28, 크레딧 절약: 문제 있을 때만 Claude가 판단).
 * 골드박스·네이버 수집 결과 파일, blogpilot 오늘 상태, 블로그 RSS(어제 글 게시)를 읽어
 * 한 덩어리 요약과 NEEDS_CLAUDE 여부를 출력한다. 읽기만 하고 아무것도 고치지 않는다.
 *
 * 사용: node scripts/ops/morning-summary.mjs            (사람이 읽는 요약 + 마지막 줄 JSON)
 * 출력 마지막 줄: SUMMARY {"ok":bool,"reasons":[...],...}
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const kst = new Date(Date.now() + 9 * 3600_000);
const today = kst.toISOString().slice(0, 10);
const yesterday = new Date(kst.getTime() - 86400_000).toISOString().slice(0, 10);
const reasons = [];
const out = { date: today };

function read(p) {
  return existsSync(p) ? readFileSync(p, "utf-8") : "";
}

// 1. 골드박스
const gb = read(join(root, ".goldbox-auto/latest.txt"));
const gbDate = (gb.match(/골드박스 점검 (\d{4}-\d{2}-\d{2})/) || [])[1];
const gbMatched = (gb.match(/^일치: (.*)$/m) || [])[1] || "";
const gbReview = gb.split(/\r?\n/).filter((l) => /^\s+- /.test(l)).map((l) => l.trim().slice(2));
out.goldbox = { date: gbDate, matched: gbMatched === "없음" ? [] : gbMatched.split(", ").map((s) => s.split(" ")[0]).filter(Boolean), review: gbReview.length };
if (gbDate !== today) reasons.push(`골드박스 오늘 실행 안 됨(마지막 ${gbDate || "없음"})`);
if (gbReview.length) reasons.push(`골드박스 확인 필요 ${gbReview.length}건`);

// 2. 네이버 수집 요청
const nv = read(join(root, ".naver-crawl/latest.txt"));
const nvDate = (nv.match(/네이버 수집 요청 (\d{4}-\d{2}-\d{2})/) || [])[1];
const nvAccepted = +((nv.match(/접수: (\d+)건/) || [])[1] || 0);
const nvStop = (nv.match(/^중단: (.*)$/m) || [])[1] || "";
const nvLeft = +((nv.match(/남은 주소: (\d+)건/) || [])[1] || 0);
out.crawl = { date: nvDate, accepted: nvAccepted, left: nvLeft, stop: nvStop };
if (nvDate !== today) reasons.push(`네이버 수집 오늘 실행 안 됨(마지막 ${nvDate || "없음"})`);
// '하루 한도'로 끝나도 접수 0이면 실제로는 한 건도 못 낸 것(12/8·12/9 이틀 0건이 '이상 없음'으로 넘어감).
else if (nvAccepted === 0) reasons.push(`네이버 수집 0건 접수${nvStop && nvStop !== "없음" ? `(${nvStop})` : ""}`);
else if (nvStop && nvStop !== "없음" && !/하루 한도/.test(nvStop)) reasons.push(`네이버 수집 중단: ${nvStop}`);

// 2-1. 편의점 단백질 행사(scripts/cvs, 매일 09:20)
const cv = read(join(root, ".cvs-auto/latest.txt"));
const cvDate = (cv.match(/편의점 단백질 행사 (\d{4}-\d{2}-\d{2})/) || [])[1];
const cvItems = +((cv.match(/우리 제품 (\d+)개/) || [])[1] || 0);
const cvStatus = (cv.match(/^상태: (.*)$/m) || [])[1] || (cv.includes("수집 실패") ? "수집 실패" : "");
const cvReview = +((cv.match(/확인 필요\(대조표에 없는 단백질 관련 이름 (\d+)개/) || [])[1] || 0);
out.cvs = { date: cvDate, items: cvItems, status: cvStatus, review: cvReview };
if (cvDate !== today) reasons.push(`편의점 행사 오늘 실행 안 됨(마지막 ${cvDate || "없음"})`);
else if (!/KV 기록 완료|아직 이달 행사로 안 바꿈/.test(cvStatus)) reasons.push(`편의점 행사: ${cvStatus || "결과 없음"}`);
if (cvReview) reasons.push(`편의점 행사 확인 필요 ${cvReview}건(scripts/cvs/aliases.json)`);

// 3. 블로그(blogpilot 오늘 상태) — 엔진은 다른 세션 소관, 읽기만
let blogRows = [];
try {
  const txt = execFileSync("python", ["-X", "utf8", "-m", "blogpilot", "status", "protein_lab", "--date", today], {
    cwd: "D:/네이버 블로그 자동화", encoding: "utf-8", timeout: 120_000,
  });
  blogRows = [...txt.matchAll(/^\s*\d+\.\s+(\w+)\s+(\S+ \S+)\s+(.+)$/gm)].map((m) => ({ state: m[1], at: m[2], title: m[3].split("  ←")[0].trim() }));
} catch (e) {
  reasons.push(`blogpilot 상태 확인 실패: ${String(e.message).slice(0, 80)}`);
}
const failed = blogRows.filter((r) => !/published|scheduled/.test(r.state));
out.blog = { today: blogRows.length, failed: failed.map((r) => `${r.state} ${r.at} ${r.title}`) };
if (!blogRows.length) reasons.push("오늘 블로그 발행 목록 없음");
if (failed.length) reasons.push(`블로그 미발행 ${failed.length}편(${failed.map((r) => r.state).join(",")})`);

// 4. 어제 글 게시(RSS)
let rssYesterday = null;
try {
  const xml = execFileSync("curl", ["-s", "-A", "Mozilla/5.0 Chrome/130", "https://rss.blog.naver.com/proteinlab2026.xml"], { encoding: "utf-8", timeout: 60_000 });
  const [y, m, d] = yesterday.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const tag = `${String(d).padStart(2, "0")} ${months[m - 1]} ${y}`;
  rssYesterday = (xml.match(new RegExp(`<pubDate>[^<]*${tag}`, "g")) || []).length;
} catch {
  reasons.push("블로그 RSS 확인 실패");
}
out.rssYesterday = rssYesterday;

// 5. PC 예약 작업 전체(다른 프로젝트 포함): 실행됨 ≠ 실제로 함(scripts/ops/routine-check.mjs, 2026-12-09)
// 프로틴랩 작업은 위에서 따로 보므로 여기서는 다른 프로젝트 것만 이유에 더한다.
let routine = null;
try {
  const r = execFileSync("node", [join(root, "scripts/ops/routine-check.mjs"), "--json"], { encoding: "utf-8", timeout: 120_000, stdio: ["ignore", "pipe", "ignore"] });
  routine = JSON.parse(r.trim().split(/\r?\n/).pop());
} catch (e) {
  // 확인 필요가 있으면 종료 코드 1이라 여기로 온다.
  try { routine = JSON.parse(String(e.stdout || "").trim().split(/\r?\n/).pop()); } catch { reasons.push("PC 예약 작업 점검 실패"); }
}
if (routine) {
  out.routines = routine.rows.map((r) => ({ project: r.project, task: r.task, ok: r.ok, problems: r.problems, note: r.note }));
  for (const r of routine.rows.filter((x) => !x.ok && x.project !== "프로틴랩")) reasons.push(`[${r.project}] ${r.what}: ${r.problems.join(", ")}${r.note ? ` (${r.note.slice(0, 60)})` : ""}`);
}

// 6. 실험 대장(D:/ops-shared/experiments.csv, 2026-12-11): 재측정일이 지난 실험. 판정은 토요일 주간 점검이 한다(이유에 넣지 않음).
let dueExperiments = [];
try {
  const r = execFileSync("node", ["D:/ops-shared/tools/experiments.mjs", "due", "--site", "proteinlab", "--json"], { encoding: "utf-8", timeout: 30_000 });
  dueExperiments = JSON.parse(r.trim().split(/\r?\n/).pop());
} catch {
  // 실험 대장이 없거나 읽기 실패: 아침 판단과 무관하므로 넘어간다.
}
out.experimentsDue = dueExperiments.map((e) => e.id);

out.ok = reasons.length === 0;
out.reasons = reasons;
console.log(`아침 요약 ${today}`);
console.log(`- 골드박스: ${out.goldbox.matched.length ? out.goldbox.matched.join(", ") : "일치 0"} · 확인 필요 ${out.goldbox.review}`);
console.log(`- 네이버 수집: ${nvAccepted}건 접수 · 남은 ${nvLeft}${nvStop && nvStop !== "없음" ? ` · 중단: ${nvStop}` : ""}`);
console.log(`- 블로그: 오늘 ${blogRows.length}편 (${blogRows.map((r) => r.state).join("/") || "-"}) · 어제 게시 ${rssYesterday ?? "?"}편`);
if (routine) console.log(`- PC 예약 작업: ${routine.rows.length}개 중 확인 필요 ${routine.rows.filter((r) => !r.ok).length}(D:/ops-shared/routine-status.json)`);
if (dueExperiments.length) console.log(`- 다시 잴 실험: ${dueExperiments.length}개(${dueExperiments.map((e) => e.page).join(", ")}) — 토요일 주간 점검에서 판정`);
console.log(out.ok ? "- 판단: 이상 없음" : `- Claude 확인 필요: ${reasons.join(" / ")}`);
console.log("SUMMARY " + JSON.stringify(out));
