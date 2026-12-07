import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// 쿠팡 파트너스 API 호출 가드(2026-12-07).
// 계정·키를 모든 프로젝트가 같이 쓰고 한도는 합산 1분 100회다. 넘으면 24시간 차단되고, 3회째면 파트너스 이용이 제한된다.
// 12/7 07:2x에 2회째 차단(쿠팡 안내: 2026-12-08T03:38:47Z 이후 재시도).
// 1) 차단 해제 시각 전에는 어떤 경로도 쿠팡 API를 부르지 않는다(저장된 링크·캐시·예비 링크만 쓴다).
// 2) 해제 뒤에도 인스턴스 하나가 1분에 부르는 횟수를 제한한다(봇이 /api/out/coupang을 훑어도 한도를 넘지 않게).
//    인스턴스마다 따로 세므로 전체 상한은 아니다. 요청 사이에 Promise를 공유하지 않는 단순 카운터라 끊긴 요청이 다음 요청을 막지 않는다.

const COUPANG_API_BLOCKED_UNTIL_MS = Date.parse("2026-12-08T04:05:00Z"); // 12/8 13:05 KST
const PER_ISOLATE_LIMIT_PER_MINUTE = 10;

let windowStartedAt = 0;
let callsInWindow = 0;

const BOT_UA_PATTERN = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|python|curl|wget|httpclient|axios|node-fetch|go-http|java\/|scrapy|yeti|daum|bingpreview/i;

/** 봇·크롤러·미리보기·스크립트 요청인지. UA가 비어 있어도 봇으로 본다. 이런 요청은 쿠팡 API 없이 예비 링크로 보낸다. */
export function isBotUserAgent(userAgent?: string | null): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_UA_PATTERN.test(userAgent);
}

export function isCoupangApiBlocked(now = Date.now()): boolean {
  return now < COUPANG_API_BLOCKED_UNTIL_MS;
}

// 3) 쿠팡이 차단·한도 응답(403·429, rCode≠0, JSON이 아닌 응답)을 주면 그 즉시 24시간 모든 인스턴스가 멈춘다(2026-12-08,
//    쓰레드 세션 점검 제안). 표시는 KV 한 키(TRIP_KEY)로 나누고, 이 인스턴스는 메모리에도 적어 KV 전파 전에도 멈춘다.
const TRIP_KEY = "coupang-api:tripped-until:v1";
const TRIP_MS = 24 * 60 * 60 * 1000;
let trippedUntilMs = 0;

type TripKV = { get(key: string): Promise<string | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> };

async function getTripKV(): Promise<TripKV | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as TripKV | undefined;
    return kv && typeof kv.get === "function" ? kv : null;
  } catch {
    return null;
  }
}

/**
 * 쿠팡 API를 부르기 직전에 쓴다: 고정 차단 기간·차단 응답 기록(KV)·인스턴스 1분 상한을 모두 본다.
 * KV를 못 읽으면 기록을 확인할 수 없으므로 부르지 않는다. 통과하면 한 번으로 센다.
 */
export async function takeCoupangApiCallChecked(now = Date.now()): Promise<boolean> {
  if (isCoupangApiBlocked(now) || now < trippedUntilMs) return false;
  const kv = await getTripKV();
  if (!kv) return false;
  let raw: string | null;
  try {
    raw = await kv.get(TRIP_KEY);
  } catch {
    return false;
  }
  const until = raw ? Date.parse(raw) : 0;
  if (Number.isFinite(until) && now < until) {
    trippedUntilMs = until;
    return false;
  }
  return takeCoupangApiCall(now);
}

/** 쿠팡 응답을 보고 차단·한도 신호면 24시간 멈춤을 기록한다. 멈췄으면 true. 5xx·네트워크 오류는 멈추지 않는다. */
export async function noteCoupangApiResponse(status: number, bodyText: string): Promise<boolean> {
  let blocked = status === 403 || status === 429;
  if (!blocked && status >= 200 && status < 300) {
    try {
      const payload = JSON.parse(bodyText) as { rCode?: unknown };
      blocked = String(payload.rCode ?? "") !== "0";
    } catch {
      blocked = true; // JSON이 아닌 응답(차단 안내 HTML 등)
    }
  }
  if (!blocked) return false;
  const until = Date.now() + TRIP_MS;
  trippedUntilMs = until;
  console.error("[coupang-api-guard] tripped until", new Date(until).toISOString(), "status", status, bodyText.slice(0, 160));
  const kv = await getTripKV();
  await kv?.put(TRIP_KEY, new Date(until).toISOString(), { expirationTtl: 60 * 60 * 26 }).catch(() => undefined);
  return true;
}

/** 지금 쿠팡 API를 불러도 되면 true를 돌려주고 한 번으로 센다. 차단 기간이거나 이 인스턴스의 1분 상한을 넘으면 false. */
export function takeCoupangApiCall(now = Date.now()): boolean {
  if (isCoupangApiBlocked(now) || now < trippedUntilMs) return false;
  if (now - windowStartedAt >= 60_000) {
    windowStartedAt = now;
    callsInWindow = 0;
  }
  if (callsInWindow >= PER_ISOLATE_LIMIT_PER_MINUTE) return false;
  callsInWindow += 1;
  return true;
}
