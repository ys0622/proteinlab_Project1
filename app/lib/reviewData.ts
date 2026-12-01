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

export async function getReviews(slug: string, fresh = false): Promise<ProductReview[]> {
  const hit = reviewCache.get(slug);
  if (!fresh && hit && Date.now() - hit.at < REVIEW_TTL_MS) return hit.value;
  const kv = await getKV();
  if (!kv) return [];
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

  return { ok: true, review };
}
