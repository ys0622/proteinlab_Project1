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

/** 지금 쿠팡 API를 불러도 되면 true를 돌려주고 한 번으로 센다. 차단 기간이거나 이 인스턴스의 1분 상한을 넘으면 false. */
export function takeCoupangApiCall(now = Date.now()): boolean {
  if (isCoupangApiBlocked(now)) return false;
  if (now - windowStartedAt >= 60_000) {
    windowStartedAt = now;
    callsInWindow = 0;
  }
  if (callsInWindow >= PER_ISOLATE_LIMIT_PER_MINUTE) return false;
  callsInWindow += 1;
  return true;
}
