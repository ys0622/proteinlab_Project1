import { getCloudflareContext } from "@opennextjs/cloudflare";

const REVIEW_KEY_PREFIX = "review:";
const MAX_REVIEWS_PER_PRODUCT = 200;

export interface ProductReview {
  id: string;
  rating: "up" | "mid" | "down";
  tags: string[];
  comment: string;
  createdAt: string;
}

function isStaticBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

async function getKV() {
  if (isStaticBuildPhase()) {
    return null;
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as
      | { get: (k: string) => Promise<string | null>; put: (k: string, v: string) => Promise<void> }
      | undefined;
    if (kv && typeof kv.get === "function") return kv;
  } catch {
    // local dev without KV
  }
  return null;
}

// 목록의 제품 카드가 화면에 보일 때마다 /api/reviews/<slug>를 부른다(목록 한 번 스크롤에 수십~수백 회).
// KV 무료 읽기 한도를 아끼려고 인스턴스마다 5분 메모리에 둔다(2026-12-01). 읽기 실패는 저장하지 않는다.
const REVIEW_TTL_MS = 5 * 60 * 1000;
const reviewCache = new Map<string, { at: number; value: ProductReview[] }>();

// 리뷰가 있는 제품은 28개뿐인데(2026-12-03) 카드마다 제품별 키를 읽어 KV 무료 읽기 한도(하루 10만)가 아침 전에 바닥났다
// (12/3 07:40 골드박스 기록 429). 리뷰가 있는 slug 목록 키 하나를 인스턴스마다 10분에 한 번 읽고, 목록에 없는 제품은
// KV를 읽지 않는다. 목록 키가 없으면 예전처럼 제품별 키를 읽는다. 값만 캐시한다(Promise 공유 금지, CLAUDE.md).
const REVIEW_INDEX_KEY = "review-index:v1";
const REVIEW_INDEX_TTL_MS = 10 * 60 * 1000;
let reviewIndexCache: { at: number; value: Set<string> | null } | undefined;

async function getReviewIndex(kv: { get: (k: string) => Promise<string | null> }): Promise<Set<string> | null> {
  if (reviewIndexCache && Date.now() - reviewIndexCache.at < REVIEW_INDEX_TTL_MS) return reviewIndexCache.value;
  try {
    const raw = await kv.get(REVIEW_INDEX_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    const value = Array.isArray(parsed) ? new Set(parsed.filter((s): s is string => typeof s === "string")) : null;
    reviewIndexCache = { at: Date.now(), value };
    return value;
  } catch {
    return reviewIndexCache?.value ?? null;
  }
}

export async function getReviews(slug: string, fresh = false): Promise<ProductReview[]> {
  const hit = reviewCache.get(slug);
  if (!fresh && hit && Date.now() - hit.at < REVIEW_TTL_MS) return hit.value;
  const kv = await getKV();
  if (!kv) return [];
  if (!fresh) {
    const index = await getReviewIndex(kv);
    if (index && !index.has(slug)) {
      reviewCache.set(slug, { at: Date.now(), value: [] });
      return [];
    }
  }
  try {
    const raw = await kv.get(`${REVIEW_KEY_PREFIX}${slug}`);
    const value = raw ? (JSON.parse(raw) as ProductReview[]) : [];
    reviewCache.set(slug, { at: Date.now(), value });
    return value;
  } catch {
    return hit?.value ?? [];
  }
}

// ---- 검수 뒤 공개 (2027-01-01) ----
// 새 후기는 review-pending:<slug>:<id>에 따로 두고, 관리자 화면에서 공개를 눌러야 review:<slug>로 옮긴다.
// 공개 경로(getReviews)는 review:<slug>만 읽으므로 대기 중인 후기가 화면이나 API로 새지 않는다. 그 전에 공개된 후기는 그대로다.
const PENDING_KEY_PREFIX = "review-pending:";
const LIMIT_KEY_PREFIX = "review-limit:";
const MAX_PENDING = 300;
const LIMIT_PER_WINDOW = 5;
const LIMIT_WINDOW_SECONDS = 60 * 60;

export type PendingReview = ProductReview & { slug: string };

type ModerationKV = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix: string; limit?: number }): Promise<{ keys: { name: string }[] }>;
};

async function getModerationKV(): Promise<ModerationKV | null> {
  return (await getKV()) as unknown as ModerationKV | null;
}

/** IP는 그대로 저장하지 않는다. 서버 키를 섞은 해시만 1시간 둔다. */
async function hashClient(clientIp: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${process.env.SESSION_SECRET ?? ""}:review:${clientIp}`);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * 새 후기를 검수 대기로 저장한다. 한 사람(IP)이 1시간에 5개까지, 대기가 300개 쌓이면 더 받지 않는다.
 * KV는 다른 지역에 최대 60초 늦게 퍼지므로 횟수 제한은 정확한 상한이 아니라 도배를 막는 정도다.
 */
export async function submitPendingReview(
  slug: string,
  review: ProductReview,
  clientIp: string,
): Promise<"saved" | "limited" | "unavailable"> {
  const kv = await getModerationKV();
  if (!kv) return "unavailable";
  try {
    const limitKey = `${LIMIT_KEY_PREFIX}${await hashClient(clientIp)}`;
    const used = Number(await kv.get(limitKey)) || 0;
    if (used >= LIMIT_PER_WINDOW) return "limited";
    const pending = await kv.list({ prefix: PENDING_KEY_PREFIX, limit: MAX_PENDING });
    if (pending.keys.length >= MAX_PENDING) return "limited";
    await kv.put(limitKey, String(used + 1), { expirationTtl: LIMIT_WINDOW_SECONDS });
    await kv.put(`${PENDING_KEY_PREFIX}${slug}:${review.id}`, JSON.stringify(review));
    return "saved";
  } catch (error) {
    console.error("[reviews] pending save failed", error);
    return "unavailable";
  }
}

/** 관리자 화면용: 검수 대기 후기(오래된 것부터). KV를 못 읽으면 예외를 던져 '0개'로 보이지 않게 한다. */
export async function listPendingReviews(): Promise<PendingReview[]> {
  const kv = await getModerationKV();
  if (!kv) throw new Error("KV unavailable");
  const { keys } = await kv.list({ prefix: PENDING_KEY_PREFIX, limit: MAX_PENDING });
  const items: PendingReview[] = [];
  for (const { name } of keys) {
    const raw = await kv.get(name);
    if (!raw) continue;
    const rest = name.slice(PENDING_KEY_PREFIX.length);
    items.push({ ...(JSON.parse(raw) as ProductReview), slug: rest.slice(0, rest.lastIndexOf(":")) });
  }
  return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** 대기 후기를 공개한다. 기존 후기를 읽지 못하면 예외로 멈춘다(빈 목록으로 보고 덮어쓰면 공개된 후기가 사라진다). */
export async function approvePendingReview(slug: string, id: string): Promise<boolean> {
  const kv = await getModerationKV();
  if (!kv) throw new Error("KV unavailable");
  const pendingKey = `${PENDING_KEY_PREFIX}${slug}:${id}`;
  const rawPending = await kv.get(pendingKey);
  if (!rawPending) return false;
  const review = JSON.parse(rawPending) as ProductReview;

  const rawExisting = await kv.get(`${REVIEW_KEY_PREFIX}${slug}`);
  const existing = rawExisting ? (JSON.parse(rawExisting) as ProductReview[]) : [];
  if (!Array.isArray(existing)) throw new Error("review list is not an array");
  // 같은 제품을 연달아 공개할 때 KV가 직전 값을 늦게 돌려줘도 빠지지 않게, 이 인스턴스가 알고 있는 목록과 합친다.
  const byId = new Map<string, ProductReview>();
  for (const item of [review, ...existing, ...(reviewCache.get(slug)?.value ?? [])]) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  const updated = [...byId.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_REVIEWS_PER_PRODUCT);

  // 목록 키를 먼저 고친다. 후기만 쓰이고 목록이 빠지면 화면에 안 나온다(getReviews가 목록으로 거른다).
  const rawIndex = await kv.get(REVIEW_INDEX_KEY);
  if (rawIndex) {
    const slugs = new Set(JSON.parse(rawIndex) as string[]);
    if (!slugs.has(slug)) {
      slugs.add(slug);
      await kv.put(REVIEW_INDEX_KEY, JSON.stringify([...slugs].sort()));
    }
    reviewIndexCache = { at: Date.now(), value: slugs };
  }
  await kv.put(`${REVIEW_KEY_PREFIX}${slug}`, JSON.stringify(updated));
  reviewCache.set(slug, { at: Date.now(), value: updated });
  await kv.delete(pendingKey); // 공개 저장이 끝난 뒤에만 대기에서 뺀다
  return true;
}

/** 대기 후기를 지운다. 공개된 후기는 건드리지 않는다. */
export async function rejectPendingReview(slug: string, id: string): Promise<boolean> {
  const kv = await getModerationKV();
  if (!kv) throw new Error("KV unavailable");
  const pendingKey = `${PENDING_KEY_PREFIX}${slug}:${id}`;
  if (!(await kv.get(pendingKey))) return false;
  await kv.delete(pendingKey);
  return true;
}
