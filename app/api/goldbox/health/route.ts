import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { fetchGoldboxSnapshot, matchRegisteredProductsToGoldbox } from "@/app/lib/coupangGoldbox";
import { getVerifiedGoldboxOffers } from "@/app/lib/goldboxVerifiedOffers";
import { getAllProductsAsync } from "@/app/lib/productData";
import { refreshCoupangCategoryBestIfStale } from "@/app/lib/coupangCategoryBest";

export const dynamic = "force-dynamic";

// 이 주소는 로그인 없이 열린다. 누가 연달아 열어도 쿠팡 API 차례는 50초에 한 번만 준다(2027-01 점검).
// 인스턴스 메모리와 KV 두 곳에 적는다: 메모리는 같은 인스턴스의 연속 요청을, KV는 다른 인스턴스·지역을 막는다.
// 차례를 못 받은 요청은 저장된 값만 읽는다. GitHub 작업은 60초 간격으로 다시 확인하므로 그대로 동작한다.
const TURN_KEY = "coupang-api:health-turn:v1";
const TURN_MS = 50_000;
let lastTurnAt = 0;

type TurnKV = { get(key: string): Promise<string | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> };

async function takeHealthTurn(): Promise<boolean> {
  const now = Date.now();
  if (now - lastTurnAt < TURN_MS) return false;
  lastTurnAt = now; // KV를 기다리는 동안 들어온 같은 인스턴스 요청도 막는다
  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as TurnKV | undefined;
    if (!kv) return false;
    const last = Number(await kv.get(TURN_KEY));
    if (Number.isFinite(last) && now - last < TURN_MS) return false;
    await kv.put(TURN_KEY, String(now), { expirationTtl: 60 });
    return true;
  } catch {
    return false; // KV를 못 읽거나 못 쓰면 부르지 않는다
  }
}

export async function GET() {
  const turn = await takeHealthTurn();
  const [snapshot, products, verified] = await Promise.all([
    // 쿠팡 API를 부르는 곳은 이 경로(GitHub 작업 하루 4번)와 관리자 화면뿐이다(2026-12-07).
    fetchGoldboxSnapshot(turn ? { allowApi: true } : { cacheOnly: true }), getAllProductsAsync(), getVerifiedGoldboxOffers(),
  ]);
  if (turn) await refreshCoupangCategoryBestIfStale();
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
