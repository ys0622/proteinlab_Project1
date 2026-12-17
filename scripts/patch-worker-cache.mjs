/**
 * Post-build patch: put an edge cache (Workers Cache API, free plan) in front of the OpenNext
 * handler in .open-next/worker.js. TTL 6 hours; the six category lists (they render today's goldbox
 * deals into the HTML) keep 30 minutes.
 *
 * 2026-12-02: 30 min -> 6 h. wrangler tail showed every 503 is "exceededCpu" on a cache MISS (6 of 60
 * sampled requests, ~20% of renders), and a killed render can break the next requests in the same
 * isolate. Fewer renders = fewer failures. Undo: set __PL_TTL back to 1800.
 *
 * Why (2026-12-01): without an incremental cache store every request re-renders the page, and the
 * free plan's per-request CPU limit started failing heavy pages with 503 / error 1102 (7 of 30 sampled
 * requests: /yogurt, /powder, /products, /goldbox, /sitemap.xml, product and curation pages).
 *
 * What is cached: GET HTML/XML responses with status 200, no Set-Cookie, and a Cache-Control that
 * the app already marks shareable (s-maxage or public). Pages that send no-store (e.g. /goldbox) are
 * never cached. Admin sessions, RSC/prefetch requests, /api, /admin and /_next are bypassed.
 * The cache key carries a per-build id, so every deploy starts with an empty cache.
 * Undo: remove this script from the "deploy" script in package.json.
 *
 * 2026-12-17 (Scott, Google index push): Googlebot requests get their own cache entry with no build id
 * and a 24 h TTL, so a deploy no longer sends Googlebot back to cold renders. Undo: drop __plIsGooglebot.
 */

import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const workerPath = resolve(__dirname, "../.open-next/worker.js");
const MARK = "proteinlab edge cache (patched by scripts/patch-worker-cache.mjs)";

let source = readFileSync(workerPath, "utf-8");
if (source.includes(MARK)) {
  console.log("patch-worker-cache: already applied, skipping");
  process.exit(0);
}

const OPEN = "return runWithCloudflareRequestContext(request, env, ctx, async () => {";
const CLOSE = "        });\n    },\n};";
const closeCrlf = CLOSE.replace(/\n/g, "\r\n");
const closeToken = source.includes(CLOSE) ? CLOSE : source.includes(closeCrlf) ? closeCrlf : null;
if (!source.includes(OPEN) || !closeToken || source.split(OPEN).length !== 2) {
  console.error("patch-worker-cache: injection points not found; worker.js layout changed. Aborting deploy.");
  process.exit(1);
}

const buildId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const helpers = `
// --- ${MARK} ---
const __PL_BUILD = "${buildId}";
const __PL_TTL = 21600;
// Category lists render today's goldbox deals into the HTML, so they keep the short TTL.
const __PL_SHORT_TTL = 1800;
const __PL_SHORT_PATHS = new Set(["/drinks", "/bars", "/shake", "/yogurt", "/soymilk", "/powder", "/chicken", "/snack"]);
// Googlebot copy: kept across deploys for 24 h (key has no build id). Every deploy empties the normal
// cache, so Googlebot met cache misses (renders that hit the free-plan CPU limit, 503) after each deploy.
// Its HTML may name last build's JS chunks for up to a day; the text it indexes is server-rendered.
const __PL_GB_TTL = 86400;
function __plIsGooglebot(request) {
    return /Googlebot|Google-InspectionTool/i.test(request.headers.get("user-agent") || "");
}
function __plTtl(request) {
    if (__plIsGooglebot(request)) return __PL_GB_TTL;
    return __PL_SHORT_PATHS.has(new URL(request.url).pathname) ? __PL_SHORT_TTL : __PL_TTL;
}
function __plCacheKey(request) {
    if (request.method !== "GET") return null;
    const url = new URL(request.url);
    const p = url.pathname;
    if (p.startsWith("/api/") || p.startsWith("/admin") || p.startsWith("/_next/") || p.startsWith("/cdn-cgi/") || p === "/robots.txt") return null;
    if ((request.headers.get("cookie") || "").includes("proteinlab_session")) return null;
    if (request.headers.get("rsc") || request.headers.get("next-router-prefetch") || request.headers.get("next-router-state-tree") || request.headers.get("next-action") || url.searchParams.has("_rsc")) return null;
    for (const k of [...url.searchParams.keys()]) {
        if (/^(utm_|gclid$|fbclid$|msclkid$)/.test(k)) url.searchParams.delete(k);
    }
    url.searchParams.sort();
    url.searchParams.set("__plb", __plIsGooglebot(request) ? "googlebot" : __PL_BUILD);
    return new Request(url.toString(), { method: "GET" });
}
function __plCacheable(response) {
    if (response.status !== 200 || response.headers.has("set-cookie")) return false;
    const type = response.headers.get("content-type") || "";
    if (!/text\\/html|xml/.test(type)) return false;
    const cc = (response.headers.get("cache-control") || "").toLowerCase();
    if (/no-store|private/.test(cc)) return false;
    return /s-maxage|public/.test(cc);
}
async function __plWithEdgeCache(request, ctx, render) {
    const key = __plCacheKey(request);
    const cache = typeof caches !== "undefined" ? caches.default : null;
    if (key && cache) {
        try {
            const hit = await cache.match(key);
            if (hit) {
                const headers = new Headers(hit.headers);
                headers.set("cache-control", headers.get("x-pl-orig-cc") || "public, max-age=0, must-revalidate");
                headers.delete("x-pl-orig-cc");
                headers.set("x-pl-cache", "HIT");
                return new Response(hit.body, { status: hit.status, headers });
            }
        } catch (e) {}
    }
    const response = await render();
    if (!key || !cache || !(response instanceof Response) || !__plCacheable(response)) return response;
    try {
        const stored = response.clone();
        const headers = new Headers(stored.headers);
        headers.set("x-pl-orig-cc", response.headers.get("cache-control") || "");
        headers.set("cache-control", "public, max-age=" + __plTtl(request));
        // Cloudflare does not store responses that Vary on anything but Accept-Encoding; RSC requests bypass this cache anyway.
        headers.delete("vary");
        ctx.waitUntil(cache.put(key, new Response(stored.body, { status: 200, headers })).catch(() => {}));
    } catch (e) {}
    const out = new Headers(response.headers);
    out.set("x-pl-cache", "MISS");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers: out });
}
// --- end edge cache helpers ---
`;

source = source.replace("export default {", `${helpers}\nexport default {`);
source = source.replace(OPEN, "return __plWithEdgeCache(request, ctx, () => runWithCloudflareRequestContext(request, env, ctx, async () => {");
const idx = source.lastIndexOf(closeToken);
const eol = closeToken.includes("\r\n") ? "\r\n" : "\n";
source = source.slice(0, idx) + `        }));${eol}    },${eol}};` + source.slice(idx + closeToken.length);

writeFileSync(workerPath, source);
console.log(`patch-worker-cache: edge cache injected (build ${buildId}, ttl 21600s, category lists 1800s)`);
