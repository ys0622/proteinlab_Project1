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
 * 2026-12-07 stale-if-error: right after a deploy every isolate is cold, renders hit the free-plan CPU
 * limit, and a killed render leaves that route stuck on the isolate ("This promise was created by a
 * request that has since ended", "Cannot access X before initialization") -> 500 for minutes (measured:
 * 18 of 20 product pages). Each cached page is now also stored under a build-independent "last-good"
 * key for 7 days and served (x-pl-cache: STALE, no-store) when the render returns 5xx or throws.
 * A 503 exceededCpu is raised by the runtime itself and cannot be replaced here.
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
function __plTtl(request) {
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
    url.searchParams.set("__plb", __PL_BUILD);
    return new Request(url.toString(), { method: "GET" });
}
// Last good copy of each page, kept across deploys (no build id in the key). Served only when a render fails.
const __PL_STALE_TTL = 604800;
function __plStaleKey(key) {
    const url = new URL(key.url);
    url.searchParams.set("__plb", "last-good");
    return new Request(url.toString(), { method: "GET" });
}
async function __plServeStale(cache, key) {
    try {
        const hit = await cache.match(__plStaleKey(key));
        if (!hit) return null;
        const headers = new Headers(hit.headers);
        headers.set("cache-control", "no-store");
        headers.delete("x-pl-orig-cc");
        headers.set("x-pl-cache", "STALE");
        return new Response(hit.body, { status: 200, headers });
    } catch (e) {
        return null;
    }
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
    let response;
    try {
        response = await render();
    } catch (e) {
        const stale = key && cache ? await __plServeStale(cache, key) : null;
        if (stale) return stale;
        throw e;
    }
    // A render that failed (e.g. the isolate is stuck after a CPU-limit kill) gets the last good copy instead of a 500.
    if (key && cache && response instanceof Response && response.status >= 500) {
        const stale = await __plServeStale(cache, key);
        if (stale) return stale;
    }
    if (!key || !cache || !(response instanceof Response) || !__plCacheable(response)) return response;
    try {
        const stored = response.clone();
        const headers = new Headers(stored.headers);
        headers.set("x-pl-orig-cc", response.headers.get("cache-control") || "");
        headers.set("cache-control", "public, max-age=" + __plTtl(request));
        // Cloudflare does not store responses that Vary on anything but Accept-Encoding; RSC requests bypass this cache anyway.
        headers.delete("vary");
        const staleCopy = response.clone();
        ctx.waitUntil(cache.put(key, new Response(stored.body, { status: 200, headers })).catch(() => {}));
        const staleHeaders = new Headers(headers);
        staleHeaders.set("cache-control", "public, max-age=" + __PL_STALE_TTL);
        ctx.waitUntil(cache.put(__plStaleKey(key), new Response(staleCopy.body, { status: 200, headers: staleHeaders })).catch(() => {}));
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
