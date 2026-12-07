import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextRequest, NextResponse } from "next/server";
import {
  extractCoupangProductParams,
  getCoupangDestinationUrl,
  getCoupangShortLinkTarget,
  getCoupangSubId,
  getKnownSourceCoupangUrlBySlug,
  type CoupangLinkCategory,
  isValidExternalUrl,
} from "@/app/lib/purchaseLinks";


const DEEPLINK_CACHE_PREFIX = "coupang-deeplink:";

interface DeeplinkKV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

async function getDeeplinkKV(): Promise<DeeplinkKV | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as DeeplinkKV | undefined;
    return kv && typeof kv.get === "function" ? kv : null;
  } catch {
    return null;
  }
}

function toCategory(value: string | null): CoupangLinkCategory | null {
  if (
    value === "drink" ||
    value === "bar" ||
    value === "yogurt" ||
    value === "shake" ||
    value === "soymilk" ||
    value === "powder" ||
    value === "chicken" ||
    value === "snack" ||
    value === "guide" ||
    value === "ranking"
  ) {
    return value;
  }
  return null;
}

// 딥링크 API에 넘길 상품 URL. 단축 링크에서 풀어낸 주소에는 vendorItemId가 없어서(2026-10-24 확인) 비어 있어도 된다.
function getCoupangProductParams(url: string) {
  try {
    const parsed = new URL(url);
    const pageKey = parsed.pathname.match(/\/vp\/products\/(\d+)/)?.[1];
    const itemId = parsed.searchParams.get("itemId");
    const vendorItemId = parsed.searchParams.get("vendorItemId") ?? "";
    if (!pageKey || !itemId) {
      return null;
    }
    return { pageKey, itemId, vendorItemId };
  } catch {
    return null;
  }
}

async function getRuntimeEnvValue(...keys: string[]): Promise<string> {
  for (const key of keys) {
    const processValue = process.env[key];
    if (typeof processValue === "string" && processValue.trim()) {
      return processValue.trim();
    }
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const runtimeEnv = env as Record<string, unknown>;
    for (const key of keys) {
      const value = runtimeEnv[key];
      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }
    }
  } catch {
    // ignore — falls through to empty string
  }

  return "";
}

async function getRuntimeCoupangTag(): Promise<string> {
  return getRuntimeEnvValue(
    "NEXT_PUBLIC_COUPANG_LPTAG",
    "COUPANG_LPTAG",
    "NEXT_PUBLIC_COUPANG_PARTNERS_TAG",
    "COUPANG_PARTNERS_TAG",
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const pageKey = searchParams.get("pageKey");
  const itemId = searchParams.get("itemId");
  const vendorItemId = searchParams.get("vendorItemId");
  const slug = searchParams.get("slug");
  const category = toCategory(searchParams.get("category"));
  const debug = searchParams.get("debug") === "1";
  // 쿠팡파트너스에서 만든 단축 링크(link.coupang.com/a/<short>)는 구분값(subId)이 비어 있다. 미리 풀어 둔 상품 번호
  // (app/data/coupangShortLinkTargets.json)로 subId를 붙인 딥링크를 만들고, 실패하면 원래 단축 링크로 보낸다(2026-10-24).
  const shortCode = searchParams.get("short");
  const shortTarget = getCoupangShortLinkTarget(shortCode);

  const normalizedSourceUrl = shortTarget
    ? `https://www.coupang.com/vp/products/${shortTarget.pageKey}?itemId=${shortTarget.itemId}${shortTarget.vendorItemId ? `&vendorItemId=${shortTarget.vendorItemId}` : ""}`
    : pageKey && itemId && vendorItemId
      ? `https://www.coupang.com/vp/products/${pageKey}?itemId=${itemId}&vendorItemId=${vendorItemId}`
      : url;
  // 단축 링크의 예비 주소: 상품 번호(옵션까지)를 알면 subid=proteinlab이 붙은 /re/AFFSDP 링크로, 모르면 원래 단축 링크로(2026-12-07).
  const shortAffiliateFallback = shortTarget?.vendorItemId
    ? getCoupangDestinationUrl(normalizedSourceUrl, category, slug)
    : null;
  const fallbackDestination = shortTarget
    ? (shortAffiliateFallback ?? `https://link.coupang.com/a/${shortCode}`)
    : getCoupangDestinationUrl(normalizedSourceUrl, category, slug);
  // 딥링크 API에는 실제 쿠팡 상품 URL(raw)이 필요 — fallbackDestination은 이미
  // link.coupang.com 형태로 가공된 값이라 그대로 쓰면 파싱이 실패한다.
  const rawProductUrl = getCoupangProductParams(normalizedSourceUrl ?? "")
    ? normalizedSourceUrl
    : getKnownSourceCoupangUrlBySlug(slug);
  const subId = getCoupangSubId();

  const [accessKey, secretKey] = await Promise.all([
    getRuntimeEnvValue("COUPANG_ACCESS_KEY"),
    getRuntimeEnvValue("COUPANG_SECRET_KEY"),
  ]);

  let partnersDestination: string | null = null;
  let deeplinkDebug = "not_attempted";
  let cacheHit = false;
  const kv = await getDeeplinkKV();

  if (rawProductUrl && accessKey && secretKey) {
    const params = getCoupangProductParams(rawProductUrl);
    if (params) {
      // 키에 subId를 넣어, 예전(카테고리 이름 subId) 캐시를 쓰지 않고 새로 만든다.
      const cacheKey = `${DEEPLINK_CACHE_PREFIX}${params.pageKey}:${params.itemId}:${params.vendorItemId || "-"}:sub-${subId}`;

      // KV를 못 읽으면(바인딩 없음·오류·일일 한도 429) 저장 여부를 모르는 것이므로 API를 부르지 않는다.
      // (KV 한도가 찬 날 클릭마다 API를 부르면 공용 한도 1분 100회를 넘길 수 있다. 2026-12-07 2회째 초과 뒤.)
      let kvReadOk = false;
      let cached: string | null = null;
      if (kv) {
        try {
          cached = await kv.get(cacheKey);
          kvReadOk = true;
        } catch {
          kvReadOk = false;
        }
      }
      if (cached) {
        partnersDestination = cached;
        deeplinkDebug = "cache_hit";
        cacheHit = true;
      } else {
        // 2026-12-07: 클릭 경로에서는 쿠팡 딥링크 API를 부르지 않는다(공용 한도 1분 100회, 초과 2/3회).
        // 저장된 딥링크가 없으면 subid=proteinlab이 붙은 예비 링크(/re/AFFSDP)로 보낸다. 이 링크로도 주문이 잡힌다(docs/buy-link-check-2026-12-05.md).
        deeplinkDebug = kvReadOk ? "no_cached_deeplink_fallback" : "kv_unavailable_fallback";
      }
    } else {
      deeplinkDebug = "no_params_extracted";
    }
  } else {
    deeplinkDebug = "missing_keys_or_fallback";
  }

  const destination = partnersDestination ?? fallbackDestination;
  if (!destination || !isValidExternalUrl(destination)) {
    return NextResponse.json({ error: "invalid_coupang_url" }, { status: 400 });
  }

  if (debug) {
    const runtimeTag = await getRuntimeCoupangTag();
    return NextResponse.json({
      hasAccessKey: Boolean(accessKey),
      hasSecretKey: Boolean(secretKey),
      hasRuntimeTag: Boolean(runtimeTag),
      usedPartnersRedirect: Boolean(partnersDestination),
      deeplinkDebug,
      cacheHit,
      destination,
      fallbackDestination,
      sourceParams: extractCoupangProductParams(normalizedSourceUrl),
      shortCode: shortTarget ? shortCode : null,
      subId,
      slug,
      category,
    });
  }

  return NextResponse.redirect(destination, 307);
}
