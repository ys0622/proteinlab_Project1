import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getProductBySlugAsync } from "@/app/lib/productData";
import { getReviews, submitPendingReview, type ProductReview as Review } from "@/app/lib/reviewData";

// 카드마다 부르는 조회라 Cloudflare 캐시(같은 데이터센터의 모든 인스턴스가 공유, KV 한도와 무관)에 5분 둔다(2026-12-01).
const CACHE_SECONDS = 300;

function edgeCache(): Cache | undefined {
  return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
}

function cacheKey(req: Request, slug: string) {
  return new Request(`${new URL(req.url).origin}/api/reviews/${encodeURIComponent(slug)}`);
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cache = edgeCache();
  const key = cacheKey(req, slug);
  if (cache) {
    const hit = await cache.match(key).catch(() => undefined);
    if (hit) return hit;
  }
  const reviews = await getReviews(slug);
  const response = NextResponse.json(
    { reviews },
    { headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}` } },
  );
  if (cache) {
    try {
      const { ctx } = await getCloudflareContext({ async: true });
      ctx.waitUntil(cache.put(key, response.clone()).catch(() => undefined));
    } catch {
      // local dev
    }
  }
  return response;
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let body: { rating?: unknown; tags?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { rating, tags, comment } = body ?? {};

  if (!rating || !["up", "mid", "down"].includes(rating as string)) {
    return NextResponse.json({ error: "평가(추천/보통/비추)를 먼저 선택해주세요." }, { status: 400 });
  }

  if (!(await getProductBySlugAsync(slug))) {
    return NextResponse.json({ error: "없는 제품입니다." }, { status: 404 });
  }

  const review: Review = {
    id: crypto.randomUUID(),
    rating: rating as "up" | "mid" | "down",
    tags: Array.isArray(tags) ? tags.filter((t): t is string => typeof t === "string").slice(0, 10).map((t) => t.slice(0, 20)) : [],
    comment: typeof comment === "string" ? comment.trim().slice(0, 500) : "",
    createdAt: new Date().toISOString(),
  };

  // 바로 공개하지 않는다. 관리자 화면(/admin/reviews)에서 공개를 눌러야 GET에 나온다(2027-01-01).
  const result = await submitPendingReview(slug, review, req.headers.get("cf-connecting-ip") ?? "unknown");
  if (result === "limited") {
    return NextResponse.json({ error: "짧은 시간에 의견이 많이 등록됐어요. 잠시 뒤 다시 시도해 주세요." }, { status: 429 });
  }
  if (result === "unavailable") {
    return NextResponse.json({ error: "지금은 저장할 수 없어요. 잠시 뒤 다시 시도해 주세요." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, pending: true });
}
