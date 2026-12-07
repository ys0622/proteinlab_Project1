/**
 * Pre-build patch (runs in `npm run deploy`, locally and in CI): turn off Next.js's cross-request
 * render dedupe (Batcher in the response cache).
 *
 * Why (2026-12-07, wrangler tail): Next keeps one in-flight Promise per page in module memory so
 * that concurrent requests for the same page share one render. On Cloudflare Workers, when the free
 * plan's CPU limit kills the request that started the render (503 exceededCpu), its `finally` never
 * runs, the dead Promise stays registered, and every later request for that page on the same isolate
 * fails with "This promise was created by a request that has since ended, so it can never settle"
 * (500) until the isolate is recycled, about a minute. Seen after every deploy on /yogurt,
 * /methodology, /guides, /trending, /brands, /about.
 *
 * The patch removes only the "return the pending Promise" shortcut, so each request renders for
 * itself. The edge cache (patch-worker-cache.mjs) still absorbs repeat traffic.
 * Idempotent. Fails the deploy if the pattern is gone (Next upgrade) so the regression is noticed.
 * Undo: remove this script from the "deploy" script in package.json and reinstall next.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const nextDist = resolve(__dirname, "../node_modules/next/dist");
const MARK = "/*proteinlab:no-cross-request-batch*/";

// --built: after `opennextjs-cloudflare build`, patch the bundled copies too (webpack cache or the OpenNext
// bundler can carry an unpatched copy into .open-next).
const BUILT = process.argv.includes("--built");
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? (d.name === "assets" ? [] : walk(join(dir, d.name))) : /\.(m?js)$/.test(d.name) ? [join(dir, d.name)] : []);
}
const compiledDir = join(nextDist, "compiled/next-server");
const files = BUILT ? walk(resolve(__dirname, "../.open-next")) : [
  ...readdirSync(compiledDir).filter((f) => f.endsWith(".runtime.prod.js")).map((f) => join(compiledDir, f)),
  join(nextDist, "lib/batcher.js"),
  join(nextDist, "esm/lib/batcher.js"),
].filter((f) => existsSync(f));

// Minified: let n=this.pending.get(r);if(n)return n;   Source: const pending = this.pending.get(cacheKey);\n if (pending) return pending;
const PATTERN = /(?:let|const|var) (\w+) ?= ?this\.pending\.get\((\w+)\);\s*if ?\(\1\) ?return \1;/g;

let patched = 0;
let already = 0;
let appPageOk = BUILT;
for (const file of files) {
  const source = readFileSync(file, "utf-8");
  if (BUILT && !source.includes("this.pending.get(")) continue;
  let count = 0;
  const next = source.replace(PATTERN, () => { count++; return MARK; });
  if (count === 0 && source.includes(MARK)) {
    already++;
    if (file.endsWith("app-page.runtime.prod.js")) appPageOk = true;
    continue;
  }
  if (count > 0) {
    writeFileSync(file, next);
    patched++;
    if (file.endsWith("app-page.runtime.prod.js")) appPageOk = true;
  }
}

if (!appPageOk) {
  console.error("patch-next-batcher: Batcher pattern not found in app-page.runtime.prod.js (Next changed?). Aborting deploy.");
  process.exit(1);
}
if (BUILT) {
  const left = files.filter((file) => /this\.pending\.get\(\w+\);\s*if ?\(\w+\) ?return/.test(readFileSync(file, "utf-8")));
  if (left.length) {
    console.error(`patch-next-batcher --built: unpatched Batcher left in ${left.join(", ")}. Aborting deploy.`);
    process.exit(1);
  }
}
console.log(`patch-next-batcher${BUILT ? " --built" : ""}: patched ${patched} file(s), ${already} already patched`);
