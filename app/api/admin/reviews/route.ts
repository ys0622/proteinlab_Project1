import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/app/lib/session";
import { getProductBySlugAsync } from "@/app/lib/productData";
import { approvePendingReview, listPendingReviews, rejectPendingReview } from "@/app/lib/reviewData";

export const dynamic = "force-dynamic";

async function verifyAdmin(): Promise<boolean> {
  const token = (await cookies()).get("proteinlab_session")?.value;
  return token ? verifySessionToken(token) : false;
}

export async function GET() {
  if (!(await verifyAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const pending = await listPendingReviews();
    const reviews = [];
    for (const item of pending) {
      const product = await getProductBySlugAsync(item.slug);
      reviews.push({ ...item, productName: product ? `${product.brand} ${product.name}` : item.slug });
    }
    return NextResponse.json({ reviews }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[admin/reviews]", error);
    return NextResponse.json({ error: "후기를 불러오지 못했습니다." }, { status: 503 });
  }
}

export async function POST(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { slug?: unknown; id?: unknown; action?: unknown } | null;
  const { slug, id, action } = body ?? {};
  if (typeof slug !== "string" || typeof id !== "string" || (action !== "approve" && action !== "reject")) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  try {
    const done = action === "approve" ? await approvePendingReview(slug, id) : await rejectPendingReview(slug, id);
    if (!done) return NextResponse.json({ error: "이미 처리된 후기입니다." }, { status: 404 });
    if (action === "approve") {
      // 공개 조회 캐시(5분, /api/reviews/[slug])를 비운다. 다른 지역은 최대 5분 뒤 보인다.
      const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
      await cache?.delete(new Request(`${new URL(req.url).origin}/api/reviews/${encodeURIComponent(slug)}`)).catch(() => undefined);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/reviews]", error);
    return NextResponse.json({ error: "처리하지 못했습니다. 후기는 대기 상태로 남아 있습니다." }, { status: 503 });
  }
}
