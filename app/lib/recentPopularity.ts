import { getCloudflareContext } from "@opennextjs/cloudflare";

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  list(options?: { prefix?: string; cursor?: string }): Promise<{
    keys: Array<{ name: string }>;
    list_complete: boolean;
    cursor?: string;
  }>;
}

const VALID_TYPES = ["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"] as const;
type ProductType = (typeof VALID_TYPES)[number];
type ViewCounts = Record<ProductType, Record<string, number>>;
type PopularSnapshot = { views: ViewCounts; generatedAt: string; periodDays: 7 };

const SNAPSHOT_KEY = "popular:views:7d:v1";
// 스냅샷 재계산은 view7d 키를 전부(1,000개 이상) 읽는다. 30분마다 하면 KV 무료 읽기 한도(하루 10만)의 대부분을 쓰고
// 2026-11-30 한도가 찼다. 그래서 주기를 늘리고, 새로 만드는 사이에는 예전 스냅샷을 보여 준다(7일 인기 순위라 충분하다).
// 2026-12-03 한도가 또 찼다: 스냅샷이 오래되면 그것을 본 Worker 인스턴스(수십 개)가 저마다 재계산해 한 주기에
// 수만 회를 읽었다. 그래서 재계산 전에 KV 잠금 키(LOCK_KEY, 2시간)를 확인·기록해 여러 인스턴스 중 하나만 재계산하게 하고,
// 주기를 12시간으로 늘렸다. 잠금을 못 쓰면(쓰기 한도 등) 재계산하지 않는다 — 결과를 저장 못 하면 읽기만 버린다.
const FRESH_MS = 12 * 60 * 60 * 1000;
const MAX_STALE_MS = 72 * 60 * 60 * 1000;
const LOCK_KEY = "popular:views:7d:lock";
// 재계산이 도중에 끊겨(무료 플랜 CPU 한도 등) 스냅샷을 못 쓰더라도 2시간에 한 번만 다시 시도한다(하루 최대 12회).
const LOCK_TTL_SECONDS = 2 * 60 * 60;
// 스냅샷 읽기도 Worker 인스턴스마다 10분 메모리에 둔다. 재계산이 실패하면 30분 동안 다시 시도하지 않는다.
const MEMORY_TTL_MS = 10 * 60 * 1000;
const FAILURE_BACKOFF_MS = 30 * 60 * 1000;
let memorySnapshot: { at: number; raw: string | null } | undefined;
let lastRefreshFailureAt = 0;
let backgroundRefresh: Promise<unknown> | undefined;

function last7DayKeys(): Set<string> {
  const days = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - i);
    days.add(date.toISOString().slice(0, 10));
  }
  return days;
}

async function recentViewsForType(kv: KVNamespace, type: ProductType, days: Set<string>) {
  const prefix = `view7d:${type}:`;
  const keys: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix, ...(cursor ? { cursor } : {}) });
    keys.push(...page.keys.map(({ name }) => name).filter((name) => days.has(name.slice(-10))));
    if (!page.list_complete && !page.cursor) throw new Error("Incomplete KV key listing");
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  const counts: Record<string, number> = Object.create(null);
  for (let offset = 0; offset < keys.length; offset += 50) {
    const batch = keys.slice(offset, offset + 50);
    const values = await Promise.all(batch.map((key) => kv.get(key)));
    batch.forEach((key, index) => {
      const slug = key.slice(prefix.length, -11);
      const views = Number.parseInt(values[index] ?? "0", 10) || 0;
      if (slug && views > 0) counts[slug] = (counts[slug] ?? 0) + views;
    });
  }
  return counts;
}

async function buildSnapshot(kv: KVNamespace): Promise<PopularSnapshot> {
  const days = last7DayKeys();
  const entries = await Promise.all(
    VALID_TYPES.map(async (type) => [type, await recentViewsForType(kv, type, days)] as const),
  );
  const snapshot: PopularSnapshot = {
    views: Object.fromEntries(entries) as ViewCounts,
    generatedAt: new Date().toISOString(),
    periodDays: 7,
  };
  await kv.put(SNAPSHOT_KEY, JSON.stringify(snapshot));
  return snapshot;
}

function isFreshSnapshot(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const age = Date.now() - Date.parse((JSON.parse(raw) as PopularSnapshot).generatedAt);
    return Number.isFinite(age) && age >= 0 && age < FRESH_MS;
  } catch {
    return false;
  }
}

/**
 * Rebuild only if no other instance has just done it or is doing it. Returns the fresh snapshot,
 * or null when this instance should not rebuild (another one holds the lock, or the lock can't be written).
 */
async function buildSnapshotOnce(kv: KVNamespace): Promise<PopularSnapshot | null> {
  const latest = await kv.get(SNAPSHOT_KEY);
  if (isFreshSnapshot(latest)) {
    memorySnapshot = { at: Date.now(), raw: latest };
    return JSON.parse(latest as string) as PopularSnapshot;
  }
  if (await kv.get(LOCK_KEY)) return null;
  await kv.put(LOCK_KEY, new Date().toISOString(), { expirationTtl: LOCK_TTL_SECONDS });
  return buildSnapshot(kv);
}

function startRefresh(kv: KVNamespace, waitUntil: (promise: Promise<unknown>) => void) {
  if (backgroundRefresh || Date.now() - lastRefreshFailureAt < FAILURE_BACKOFF_MS) return;
  backgroundRefresh = buildSnapshotOnce(kv)
    .then((snapshot) => {
      if (snapshot) memorySnapshot = { at: Date.now(), raw: JSON.stringify(snapshot) };
      else lastRefreshFailureAt = Date.now(); // someone else is rebuilding; look again after the backoff
    })
    .catch((error) => { lastRefreshFailureAt = Date.now(); console.error("[popular] refresh", error); })
    .finally(() => { backgroundRefresh = undefined; });
  waitUntil(backgroundRefresh);
}

export type PopularityResult = {
  views: ViewCounts | Record<string, never>;
  available: boolean;
  periodDays: 7;
  generatedAt?: string;
};

/** Read the shared KV snapshot directly; avoid a slow Worker-to-itself HTTP request. */
export async function getRecentPopularity(waitForColdStart = false): Promise<PopularityResult> {
  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, KVNamespace>).GUIDES_STATIC_DRAFTS_KV;
    if (!kv) throw new Error("Popularity KV unavailable");

    let cached: string | null;
    if (memorySnapshot && Date.now() - memorySnapshot.at < MEMORY_TTL_MS) {
      cached = memorySnapshot.raw;
    } else {
      cached = await kv.get(SNAPSHOT_KEY).catch(() => null);
      memorySnapshot = { at: Date.now(), raw: cached };
    }
    if (cached) {
      const snapshot = JSON.parse(cached) as PopularSnapshot;
      const age = Date.now() - Date.parse(snapshot.generatedAt);
      if (snapshot.periodDays === 7 && snapshot.views && Number.isFinite(age) && age >= 0) {
        if (age < FRESH_MS) return { ...snapshot, available: true };
        if (age < MAX_STALE_MS) {
          startRefresh(kv, (promise) => ctx.waitUntil(promise));
          return { ...snapshot, available: true };
        }
      }
    }

    if (waitForColdStart && Date.now() - lastRefreshFailureAt >= FAILURE_BACKOFF_MS) {
      try {
        const snapshot = await buildSnapshotOnce(kv);
        if (snapshot) {
          memorySnapshot = { at: Date.now(), raw: JSON.stringify(snapshot) };
          return { ...snapshot, available: true };
        }
        lastRefreshFailureAt = Date.now();
      } catch (error) {
        lastRefreshFailureAt = Date.now();
        throw error;
      }
    }
    startRefresh(kv, (promise) => ctx.waitUntil(promise));
  } catch (error) {
    console.error("[popular]", error);
  }
  return { views: {}, available: false, periodDays: 7 };
}
