import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { ProductDetailProps } from "../data/products";
import { extractCoupangProductParams, getKnownSourceCoupangUrlBySlug } from "./purchaseLinks";
import { noteCoupangApiResponse, takeCoupangApiCallChecked } from "./coupangApiGuard";

const HOST = "https://api-gateway.coupang.com";
const PATH = "/v2/providers/affiliate_open_api/apis/openapi/v1/products/bestcategories";
const CATEGORY_IDS = [1012, 1024] as const; // Food; health supplements.
const CACHE_KEY = "coupang:category-best:proteinlab:v1";
const FRESH_MS = 12 * 60 * 60 * 1000;
const MAX_STALE_MS = 36 * 60 * 60 * 1000;

type BestOffer = { categoryId: number; rank: number; productId: number; productName: string; productUrl: string };
export type CategoryBestSnapshot = {
  status: "ready" | "unavailable";
  checkedAt: string | null;
  offers: BestOffer[];
  error?: "credentials" | "http" | "payload" | "network";
};
type KV = { get(key: string): Promise<string | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> };

async function envValue(env: Record<string, unknown>, name: string): Promise<string> {
  const value = env[name] ?? process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function signedDate(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${String(now.getUTCFullYear()).slice(2)}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
}

async function authorization(accessKey: string, secretKey: string, path: string, query: string): Promise<string> {
  const date = signedDate();
  const message = `${date}GET${path}${query}`;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secretKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
  const signature = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${date}, signature=${signature}`;
}

async function fetchCategory(categoryId: number, accessKey: string, secretKey: string): Promise<BestOffer[]> {
  const path = `${PATH}/${categoryId}`;
  const query = "limit=100";
  // 쿠팡 API 차단 기간·인스턴스 1분 상한(app/lib/coupangApiGuard.ts): 부르지 않고 network 실패로 처리해 저장된 값을 쓴다.
  if (!(await takeCoupangApiCallChecked())) throw new Error("network:guarded");
  const response = await fetch(`${HOST}${path}?${query}`, {
    headers: { Authorization: await authorization(accessKey, secretKey, path, query) },
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  const bodyText = await response.text();
  // 차단·한도 응답이면 24시간 모든 경로가 멈춘다(coupangApiGuard).
  if (await noteCoupangApiResponse(response.status, bodyText)) throw new Error("http:tripped");
  if (!response.ok) throw new Error(`http:${response.status}`);
  const payload = JSON.parse(bodyText) as { rCode?: string; data?: unknown };
  if (payload.rCode !== "0" || !Array.isArray(payload.data)) throw new Error("payload");
  return payload.data.flatMap((value, index) => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    if (typeof item.productId !== "number" || typeof item.productName !== "string" || typeof item.productUrl !== "string") return [];
    return [{ categoryId, rank: index + 1, productId: item.productId, productName: item.productName, productUrl: item.productUrl }];
  });
}

async function refresh(kv: KV, env: Record<string, unknown>): Promise<CategoryBestSnapshot> {
  const accessKey = await envValue(env, "COUPANG_ACCESS_KEY");
  const secretKey = await envValue(env, "COUPANG_SECRET_KEY");
  const failed = async (error: CategoryBestSnapshot["error"]): Promise<CategoryBestSnapshot> => {
    const snapshot: CategoryBestSnapshot = { status: "unavailable", checkedAt: new Date().toISOString(), offers: [], error };
    await kv.put(CACHE_KEY, JSON.stringify(snapshot), { expirationTtl: 60 * 60 }).catch(() => undefined);
    return snapshot;
  };
  if (!accessKey || !secretKey) return failed("credentials");
  // 동시에 부르지 않고 하나씩 부른다(공용 한도 규칙: 순차 호출).
  const responses: PromiseSettledResult<BestOffer[]>[] = [];
  for (const id of CATEGORY_IDS) {
    responses.push(await fetchCategory(id, accessKey, secretKey).then((value) => ({ status: "fulfilled" as const, value }), (reason) => ({ status: "rejected" as const, reason })));
  }
  const offers = responses.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  if (responses.every((result) => result.status === "rejected")) {
    const reason = responses[0].status === "rejected" ? String(responses[0].reason) : "";
    console.error("[coupang-category-best]", reason);
    return failed(reason.startsWith("Error: http:") ? "http" : reason.includes("payload") ? "payload" : "network");
  }
  const snapshot: CategoryBestSnapshot = { status: "ready", checkedAt: new Date().toISOString(), offers };
  await kv.put(CACHE_KEY, JSON.stringify(snapshot), { expirationTtl: 60 * 60 * 48 }).catch(() => undefined);
  return snapshot;
}

// 2026-12-07: 방문자 요청(홈·/api/popular/signals)은 쿠팡 API를 부르지 않고 KV 스냅샷만 읽는다. 예전에는 스냅샷이 오래되면
// 요청을 받은 인스턴스마다 카테고리 2개를 동시에 불러, 인스턴스가 많이 뜬 날 공용 한도(1분 100회)에 가까워질 수 있었다.
// 새로 받는 것은 GitHub 작업(goldbox-refresh.yml, 하루 4번)이 부르는 /api/goldbox/health의 refreshCoupangCategoryBestIfStale()뿐이다.
export async function getCoupangCategoryBest(): Promise<CategoryBestSnapshot> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as KV | undefined;
    if (!kv) return { status: "unavailable", checkedAt: null, offers: [], error: "network" };
    const raw = await kv.get(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as CategoryBestSnapshot;
      const age = Date.now() - Date.parse(cached.checkedAt ?? "");
      if (cached.status === "ready" && Array.isArray(cached.offers) && age >= 0 && age < MAX_STALE_MS) return cached;
    }
  } catch (error) {
    console.error("[coupang-category-best]", error);
  }
  return { status: "unavailable", checkedAt: null, offers: [], error: "network" };
}

/** health 경로 전용: 스냅샷이 FRESH_MS보다 오래됐을 때만 쿠팡 API(카테고리 2개, 순차)를 부른다. */
export async function refreshCoupangCategoryBestIfStale(): Promise<void> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const runtimeEnv = env as Record<string, unknown>;
    const kv = runtimeEnv.GUIDES_STATIC_DRAFTS_KV as KV | undefined;
    if (!kv) return;
    const raw = await kv.get(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as CategoryBestSnapshot;
      const age = Date.now() - Date.parse(cached.checkedAt ?? "");
      if (age >= 0 && age < (cached.status === "ready" ? FRESH_MS : 60 * 60 * 1000)) return;
    }
    await refresh(kv, runtimeEnv);
  } catch (error) {
    console.error("[coupang-category-best]", error);
  }
}
function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[^0-9a-z가-힣]/g, "");
}

/** Only the same Coupang page and, where available, item variant may receive a best badge. */
export function matchCoupangCategoryBest(products: ProductDetailProps[], snapshot: CategoryBestSnapshot): Record<string, number> {
  if (snapshot.status !== "ready") return {};
  const ranks: Record<string, number> = {};
  const used = new Set<string>();
  for (const product of products) {
    const knownUrl = getKnownSourceCoupangUrlBySlug(product.slug) ?? product.coupangUrl;
    const registered = extractCoupangProductParams(knownUrl);
    if (!registered) continue;
    const brand = normalize(product.brand);
    const capacity = normalize(product.capacity);
    const match = snapshot.offers.find((offer) => {
      const key = `${offer.categoryId}:${offer.productId}:${offer.productUrl}`;
      if (used.has(key) || String(offer.productId) !== registered.pageKey) return false;
      const name = normalize(offer.productName);
      if (!name.includes(brand) || (capacity && !name.includes(capacity))) return false;
      try {
        const url = new URL(offer.productUrl);
        const itemId = url.searchParams.get("itemId");
        return !itemId || itemId === registered.itemId;
      } catch {
        return false;
      }
    });
    if (!match) continue;
    ranks[product.slug] = match.rank;
    used.add(`${match.categoryId}:${match.productId}:${match.productUrl}`);
  }
  return ranks;
}
