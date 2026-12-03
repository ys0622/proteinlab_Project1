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

export async function saveReview(slug: string, review: ProductReview) {
  const kv = await getKV();
  if (!kv) {
    return { ok: true, review };
  }

  const existing = await getReviews(slug, true);
  const updated = [review, ...existing].slice(0, MAX_REVIEWS_PER_PRODUCT);
  await kv.put(`${REVIEW_KEY_PREFIX}${slug}`, JSON.stringify(updated));
  reviewCache.set(slug, { at: Date.now(), value: updated });
  // 리뷰가 있는 slug 목록에 추가한다(다른 인스턴스에는 최대 10분 뒤 보인다).
  try {
    const raw = await kv.get(REVIEW_INDEX_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const slugs = new Set(Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : []);
    if (!slugs.has(slug)) {
      slugs.add(slug);
      await kv.put(REVIEW_INDEX_KEY, JSON.stringify([...slugs].sort()));
    }
    reviewIndexCache = { at: Date.now(), value: slugs };
  } catch {
    // 목록 갱신 실패 시에도 리뷰 자체는 저장됐다. 다음 저장 때 다시 시도된다.
  }

  return { ok: true, review };
}
