// KV product-override:* 전체를 묶음 키(product-index:override-bundle) 하나로 만든다(2026-12-04).
// 목록 페이지가 override를 제품별로 읽다 KV 무료 읽기 한도(하루 10만)를 채워서, 목록은 이 묶음 키 하나만 읽게 바꿨다.
// admin 저장·삭제는 묶음을 함께 고친다. 이 스크립트는 처음 만들 때와, 묶음이 어긋났다고 의심될 때 다시 만든다.
// 읽기: list 1회 + bulk get(override 수만큼 읽기) — KV 한도가 초기화된 직후(09:00 KST 뒤)에 돌린다.
// 사용: node scripts/kv/build-override-bundle.mjs [--dry-run]
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NS = "cb0554d5dbaf413d8fe971f91d1d968c";
const PREFIX = "product-override:";
const BUNDLE_KEY = "product-index:override-bundle";
const dryRun = process.argv.includes("--dry-run");

function wrangler(args) {
  return execFileSync("npx", ["wrangler", ...args], { encoding: "utf8", shell: true, maxBuffer: 64 * 1024 * 1024 });
}
function parseJson(out) {
  // wrangler가 JSON 뒤에 "Success!" 같은 줄을 붙이므로(2026-12-08 bulk get) 마지막 닫는 괄호까지만 읽는다.
  const start = out.search(/[[{]/);
  const end = Math.max(out.lastIndexOf("}"), out.lastIndexOf("]"));
  return JSON.parse(out.slice(start, end + 1));
}

const keys = parseJson(wrangler(["kv", "key", "list", `--namespace-id=${NS}`, "--remote", `--prefix=${PREFIX}`]))
  .map((k) => k.name);
console.log(`override 키 ${keys.length}개`);
if (keys.length === 0) throw new Error("override 키가 없다 — 목록 읽기가 실패했는지 확인");

const dir = mkdtempSync(join(tmpdir(), "pl-bundle-"));
try {
  const map = {};
  for (let i = 0; i < keys.length; i += 100) {
    const file = join(dir, `keys-${i}.json`);
    writeFileSync(file, JSON.stringify(keys.slice(i, i + 100)));
    const got = parseJson(wrangler(["kv", "bulk", "get", file, `--namespace-id=${NS}`, "--remote"]));
    for (const [key, raw] of Object.entries(got)) {
      if (raw == null) continue;
      const value = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (value && typeof value === "object") map[key.slice(PREFIX.length)] = value;
    }
  }
  const count = Object.keys(map).length;
  console.log(`묶음 ${count}개 (${JSON.stringify(map).length.toLocaleString()} bytes)`);
  if (count < keys.length) throw new Error(`읽은 값 ${count} < 키 ${keys.length} — 읽기 한도(429)인지 확인하고 다시 돌린다`);
  if (dryRun) {
    console.log("--dry-run: 쓰지 않음");
  } else {
    const out = join(dir, "bundle.json");
    writeFileSync(out, JSON.stringify(map));
    wrangler(["kv", "key", "put", `--namespace-id=${NS}`, "--remote", BUNDLE_KEY, `--path=${out}`]);
    const back = JSON.parse(readFileSync(out, "utf8"));
    console.log(`기록 완료: ${BUNDLE_KEY} (${Object.keys(back).length}개)`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
