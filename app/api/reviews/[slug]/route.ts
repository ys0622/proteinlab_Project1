import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getReviews, saveReview, type ProductReview as Review } from "@/app/lib/reviewData";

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

  const { rating, tags, comment } = body;

  if (!rating || !["up", "mid", "down"].includes(rating as string)) {
    return NextResponse.json({ error: "rating is required (up/mid/down)" }, { status: 400 });
  }

  const review: Review = {
    id: crypto.randomUUID(),
    rating: rating as "up" | "mid" | "down",
    tags: Array.isArray(tags) ? (tags as string[]).slice(0, 10) : [],
    comment: typeof comment === "string" ? comment.trim().slice(0, 500) : "",
    createdAt: new Date().toISOString(),
  };

  const result = await saveReview(slug, review);
  await edgeCache()?.delete(cacheKey(req, slug)).catch(() => undefined);
  return NextResponse.json(result);
}
