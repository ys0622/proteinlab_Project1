#!/usr/bin/env node
/**
 * PC 예약 작업 실제 결과 점검(2026-12-09, Scott 승인 — 영상 '허위 완료 보고·멈춤 감지' 대응).
 *
 * Windows 작업 스케줄러는 프로그램이 끝나기만 하면 결과 0x0(성공)을 남긴다. 그래서 '실행됨'과 '실제로 일을 함'을
 * 따로 본다: (1) 작업이 제때 돌았나(마지막 실행 시각·결과 코드) (2) 결과 파일이 새로 써졌나 (3) 처리 건수가 0이 아닌가.
 * 12/9 발견: 네이버 수집 요청 이틀째 0건 접수·블로그 발행 12/7~9 사흘째 '건너뜀'인데 작업은 모두 0x0.
 *
 * 다른 프로젝트(블로그·정보픽·케어맵·kdp-tools)는 읽기만 한다. 고치지 않는다.
 * 결과는 화면 표와 D:/ops-shared/routine-status.json(다른 프로젝트 세션도 읽음)에 남긴다.
 *
 * 사용: node scripts/ops/routine-check.mjs [--json]
 * 종료 코드: 0 모두 정상, 1 확인 필요가 하나라도 있음
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const SHARED_DIR = "D:/ops-shared";
const now = new Date();
const kstDate = (d) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
const today = kstDate(now);
const hoursSince = (d) => (now.getTime() - d.getTime()) / 3600_000;

function read(p) {
  return existsSync(p) ? readFileSync(p, "utf-8") : "";
}
function mtime(p) {
  return existsSync(p) ? statSync(p).mtime : null;
}
const num = (txt, re) => {
  const m = txt.match(re);
  return m ? Number(m[1]) : null;
};

// judge(): { work: 처리 건수(없으면 null), ok: 실제 일을 했나, note: 한 줄 }
const ROUTINES = [
  {
    project: "프로틴랩",
    task: "ProteinLab Goldbox Daily",
    what: "골드박스 특가 → KV",
    maxAgeH: 26,
    file: "D:/proteinlab/.goldbox-auto/latest.txt",
    judge(txt) {
      const food = num(txt, /수집: 푸드 (\d+)/) ?? 0;
      const fresh = num(txt, /신선식품 (\d+)/) ?? 0;
      const matched = (txt.match(/^일치: (.*)$/m) || [])[1] || "";
      const kv = (txt.match(/^KV: (.*)$/m) || [])[1] || "";
      const n = matched && matched !== "없음" ? matched.split(", ").length : 0;
      return {
        work: food + fresh,
        ok: food + fresh > 0 && !/실패|오류|429/.test(kv),
        note: `수집 ${food + fresh} · 일치 ${n}${kv ? ` · KV ${kv}` : ""}`,
      };
    },
  },
  {
    project: "프로틴랩",
    task: "ProteinLab Naver Crawl Daily",
    what: "네이버 수집 요청",
    maxAgeH: 26,
    file: "D:/proteinlab/.naver-crawl/latest.txt",
    judge(txt) {
      const accepted = num(txt, /접수: (\d+)건/) ?? 0;
      const stop = (txt.match(/^중단: (.*)$/m) || [])[1] || "";
      const left = num(txt, /남은 주소: (\d+)건/);
      // '하루 한도'로 끝났어도 접수가 0이면 실제로는 한 건도 못 낸 것이다(12/8·12/9).
      return { work: accepted, ok: accepted > 0, note: `접수 ${accepted}${stop && stop !== "없음" ? ` · 중단: ${stop}` : ""}${left != null ? ` · 남은 ${left}` : ""}` };
    },
  },
  {
    project: "프로틴랩",
    task: "ProteinLab CVS Deals Daily",
    what: "편의점 1+1·2+1 → KV",
    maxAgeH: 26,
    file: "D:/proteinlab/.cvs-auto/latest.txt",
    judge(txt) {
      const items = num(txt, /우리 제품 (\d+)개/) ?? 0;
      const status = (txt.match(/^상태: (.*)$/m) || [])[1] || (txt.includes("수집 실패") ? "수집 실패" : "");
      return { work: items, ok: items > 0 && /KV 기록 완료|같아|안 바꿈/.test(status), note: `우리 제품 ${items} · ${status || "상태 없음"}` };
    },
  },
  {
    project: "블로그",
    task: "BlogPilot_Daily",
    what: "블로그 예약 발행",
    maxAgeH: 26,
    file: "D:/네이버 블로그 자동화/logs/daily/run.log",
    judge(txt) {
      const parts = txt.split(/^# blogpilot 일일 실행 /m);
      const last = parts[parts.length - 1] || "";
      const date = last.slice(0, 10);
      const done = (last.match(/^- (scheduled|published)/gm) || []).length;
      const skipped = (last.match(/^- 건너뜀/gm) || []).length;
      const failed = (last.match(/^- (failed|error|실패)/gim) || []).length;
      return { date, work: done, ok: done > 0 && failed === 0, note: `${date} 예약·발행 ${done} · 건너뜀 ${skipped}${failed ? ` · 실패 ${failed}` : ""}` };
    },
  },
  { project: "블로그", task: "BlogPilot_DashboardData", what: "블로그 통계 수집", maxAgeH: 26 },
  { project: "블로그", task: "BlogPilot_WeeklyStats", what: "블로그 주간 통계", maxAgeH: 8 * 24 + 2 },
  {
    project: "정보픽",
    task: "TodayInfoPick_DailyTopics",
    what: "오늘 주제 후보",
    maxAgeH: 26,
    // 오늘 날짜 파일이 있어야 한다(없으면 어제 것으로 본다).
    file: () => {
      const f = `C:/Users/ys062/Desktop/네이버 블로그/오늘의 정보픽/주제선정/${today}_주제후보.md`;
      return existsSync(f) ? f : null;
    },
    judge(txt) {
      const rows = (txt.match(/^\|/gm) || []).length;
      return { work: rows, ok: txt.length > 200, note: `오늘 파일 ${Math.round(txt.length / 1024)}KB` };
    },
  },
  {
    project: "케어맵",
    task: "Caremap Deploy Health Check",
    what: "배포·사이트 점검(4시간)",
    maxAgeH: 5,
    file: "D:/Caremap/caremap-app/scripts/deploy-health-check.log",
    judge(txt) {
      const blocks = txt.split("=== 점검 시작 ===");
      const last = blocks[blocks.length - 1] || "";
      const result = (last.match(/결과: (.*)/) || [])[1] || "결과 줄 없음";
      const issues = [...last.matchAll(/^\[[^\]]+\]\s+- (.*)$/gm)].map((m) => m[1].slice(0, 80));
      return { work: null, ok: !/문제 발견|실패|오류/.test(result) && result !== "결과 줄 없음", note: `${result}${issues.length ? ` — ${issues.join(" / ")}` : ""}` };
    },
  },
  {
    project: "kdp-tools",
    task: "kdp-chrome-watchdog",
    what: "작업용 크롬 감시(5분)",
    maxAgeH: 0.5, // 로그는 크롬을 다시 열 때만 쓰여 파일 시각은 보지 않는다.
  },
];

function taskInfo(names) {
  const list = names.map((n) => `'${n.replace(/'/g, "''")}'`).join(",");
  const ps = `$ErrorActionPreference='SilentlyContinue'; @(${list}) | ForEach-Object { $t = Get-ScheduledTask -TaskName $_; if ($t) { $i = $t | Get-ScheduledTaskInfo; [pscustomobject]@{ name=$_; state=[string]$t.State; last=$i.LastRunTime.ToString('o'); result=$i.LastTaskResult; next=$(if ($i.NextRunTime) { $i.NextRunTime.ToString('o') } else { '' }) } } else { [pscustomobject]@{ name=$_; missing=$true } } } | ConvertTo-Json -Compress`;
  const raw = execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], { encoding: "utf-8", timeout: 60_000 });
  const arr = JSON.parse(raw || "[]");
  return new Map((Array.isArray(arr) ? arr : [arr]).map((t) => [t.name, t]));
}

const info = taskInfo(ROUTINES.map((r) => r.task));
const rows = ROUTINES.map((r) => {
  const t = info.get(r.task) || { missing: true };
  const problems = [];
  let note = "";
  let work = null;
  if (t.missing) problems.push("작업 없음");
  else {
    if (t.state === "Disabled") problems.push("작업 꺼짐");
    const last = new Date(t.last);
    if (!t.last || last.getFullYear() < 2000) problems.push("실행 기록 없음");
    else if (hoursSince(last) > r.maxAgeH) problems.push(`마지막 실행 ${Math.round(hoursSince(last))}시간 전`);
    if (t.result !== 0 && t.result !== 267009 /* 실행 중 */) problems.push(`결과 코드 0x${(t.result >>> 0).toString(16)}`);
  }
  const file = typeof r.file === "function" ? r.file() : r.file;
  if (r.file) {
    const m = file ? mtime(file) : null;
    if (!m) problems.push(typeof r.file === "function" ? "오늘 결과 파일 없음" : "결과 파일 없음");
    else {
      if (hoursSince(m) > r.maxAgeH) problems.push(`결과 파일 ${Math.round(hoursSince(m))}시간 전`);
      if (r.judge) {
        const j = r.judge(read(file));
        note = j.note;
        work = j.work;
        if (!j.ok) problems.push("실제 처리 0 또는 실패");
      }
    }
  }
  return {
    project: r.project,
    task: r.task,
    what: r.what,
    ok: problems.length === 0,
    problems,
    work,
    note,
    lastRun: t.last || null,
    lastResult: t.result ?? null,
    nextRun: t.next || null,
  };
});

const report = { checkedAt: now.toISOString(), date: today, ok: rows.every((r) => r.ok), rows };
try {
  mkdirSync(SHARED_DIR, { recursive: true });
  writeFileSync(`${SHARED_DIR}/routine-status.json`, JSON.stringify(report, null, 2), "utf-8");
} catch (e) {
  console.error(`routine-status.json 기록 실패: ${e.message}`);
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report));
} else {
  console.log(`PC 예약 작업 점검 ${today} ${new Date(now.getTime() + 9 * 3600_000).toISOString().slice(11, 16)} KST`);
  for (const r of rows) {
    const last = r.lastRun ? kstDate(new Date(r.lastRun)).slice(5) + " " + new Date(new Date(r.lastRun).getTime() + 9 * 3600_000).toISOString().slice(11, 16) : "-";
    console.log(`${r.ok ? "정상" : "확인"} | ${r.project} | ${r.what} (${r.task}) | 마지막 ${last}${r.note ? ` | ${r.note}` : ""}${r.problems.length ? ` | ${r.problems.join(", ")}` : ""}`);
  }
  console.log(report.ok ? "판단: 모두 정상" : `판단: 확인 필요 ${rows.filter((r) => !r.ok).length}개`);
}
process.exit(report.ok ? 0 : 1);
