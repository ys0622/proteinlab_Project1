import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import googleIndexKeep from "./app/data/googleIndexKeep.json";

// 구글은 이 목록의 주소만 색인하게 한다(2026-10-26 Scott 승인, docs/google-index-recovery-2026-10-26.md).
// 836개 중 1개만 색인돼 있어 얇은 페이지를 빼고 좋은 페이지로 사이트를 다시 평가받게 한다. 네이버 등은 영향 없음.
const GOOGLE_INDEX_KEEP = new Set<string>(googleIndexKeep.paths);

const STRIP_QUERY_PARAMS = new Set([
  "_ga",
  "_gl",
  "dclid",
  "fbclid",
  "gclid",
  "gclsrc",
  "gbraid",
  "igshid",
  "info_filled",
  "mc_cid",
  "mc_eid",
  "mibextid",
  "srsltid",
  "wbraid",
]);

// utm_ 은 지우지 않는다(2026-10-22). 서버에서 지우고 308 하면 GA4가 캠페인을 못 읽어 블로그 유입을 잴 수 없다.
// 중복 주소는 각 페이지의 canonical(자기 참조)이 막는다.
const STRIP_QUERY_PREFIXES: string[] = [];

function isStaticAsset(pathname: string) {
  return /\.[a-z0-9]+$/i.test(pathname);
}

// 이 도메인은 2019~2022년에 다른 쇼핑몰(고도몰)이 썼다. 스마트폰 구글봇 요청의 약 1/3이 아직 그 주소를 찾으므로
// 404 대신 410(영구 삭제)으로 답한다(2026-12-26, docs/google-index-recovery-2026-10-26.md). 우리 사이트에는 .php 주소가 없다.
function isOldShopPath(pathname: string) {
  return /\.php$/i.test(pathname) || /^\/data\/(goods|editor|display|common|board)\//i.test(pathname);
}

function shouldStripParam(param: string) {
  return STRIP_QUERY_PARAMS.has(param) || STRIP_QUERY_PREFIXES.some((prefix) => param.startsWith(prefix));
}

function shouldNoindex(pathname: string, searchParams: URLSearchParams) {
  if (
    (pathname === "/" ||
      pathname === "/products" ||
      pathname === "/drinks" ||
      pathname === "/bars" ||
      pathname === "/shake" ||
      pathname === "/yogurt") &&
    Array.from(searchParams.keys()).length > 0
  ) {
    return true;
  }

  if (pathname === "/compare" && searchParams.has("slugs")) {
    return true;
  }

  if (pathname === "/recommend" && searchParams.has("category")) {
    return true;
  }

  return false;
}

export function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const { pathname } = nextUrl;

  if (isOldShopPath(pathname)) {
    return new NextResponse("Gone", { status: 410, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    isStaticAsset(pathname)
  ) {
    return NextResponse.next();
  }

  const normalizedUrl = nextUrl.clone();
  let changed = false;

  // 순회 중에 지우면 다음 키를 건너뛰므로 키 목록을 먼저 복사한다.
  for (const key of [...new Set(normalizedUrl.searchParams.keys())]) {
    if (!shouldStripParam(key)) continue;
    normalizedUrl.searchParams.delete(key);
    changed = true;
  }

  if (changed) {
    return NextResponse.redirect(normalizedUrl, 308);
  }

  const response = NextResponse.next();

  if (shouldNoindex(pathname, nextUrl.searchParams)) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  } else if (!GOOGLE_INDEX_KEEP.has(pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname)) {
    response.headers.set("X-Robots-Tag", "googlebot: noindex, follow");
  }

  return response;
}

export const config = {
  matcher: "/:path*",
};
