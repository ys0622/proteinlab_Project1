import { NextResponse } from "next/server";
import { fetchGoldboxSnapshot, matchRegisteredProductsToGoldbox } from "@/app/lib/coupangGoldbox";
import { getVerifiedGoldboxOffers } from "@/app/lib/goldboxVerifiedOffers";
import { getAllProductsAsync } from "@/app/lib/productData";
import { refreshCoupangCategoryBestIfStale } from "@/app/lib/coupangCategoryBest";

export const dynamic = "force-dynamic";

export async function GET() {
  const [snapshot, products, verified] = await Promise.all([
    // 쿠팡 API를 부르는 곳은 이 경로(GitHub 작업 하루 4번)와 관리자 화면뿐이다(2026-12-07).
    fetchGoldboxSnapshot({ allowApi: true }), getAllProductsAsync(), getVerifiedGoldboxOffers(),
  ]);
  await refreshCoupangCategoryBestIfStale();
  const matched = matchRegisteredProductsToGoldbox(products, snapshot.products);
  const apiSlugs = new Set(matched.map(item => item.product.slug));
  const missingVerified = verified.filter(item => !apiSlugs.has(item.slug));

  return NextResponse.json({
    status: snapshot.status,
    checkedAt: snapshot.checkedAt,
    sourceCount: snapshot.sourceCount ?? snapshot.products.length,
    validCount: snapshot.products.length,
    invalidCount: snapshot.invalidCount ?? 0,
    dailyBaselineCount: snapshot.dailyBaselineCount ?? null,
    suspiciousDrop: snapshot.suspiciousDrop ?? false,
    matchedCount: matched.length,
    matchedByIdCount: matched.filter(item => item.matchedBy === "product_id").length,
    verifiedCount: verified.length,
    verifiedMissingFromApiCount: missingVerified.length,
    // API success does not prove that its listing mirrors the Coupang app.
    coverage: missingVerified.length > 0 ? "confirmed_gap" : "unverified",
    error: snapshot.error ?? null,
    errorDetail: snapshot.errorDetail ?? null,
  }, { headers: { "Cache-Control": "no-store" } });
}
