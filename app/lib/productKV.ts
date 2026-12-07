/**
 * 제품 KV 저장소 접근
 * - product-override:{slug}: 기존 제품 수정
 * - product-new:{slug}: 신규 제품
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cache } from "react";

export const KV_KEY_OVERRIDE_PREFIX = "product-override:";
export const KV_KEY_NEW_PREFIX = "product-new:";

interface KVStore {
  get(key: string, type: "json"): Promise<Record<string, unknown> | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list?(options: { prefix?: string; limit?: number; cursor?: string }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
    cursor?: string;
  }>;
}

function isStaticBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export async function getProductKV(): Promise<KVStore | undefined> {
  if (isStaticBuildPhase()) {
    return undefined;
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const kv = (env as Record<string, unknown>).GUIDES_STATIC_DRAFTS_KV as Partial<KVStore> | undefined;
    if (kv && typeof kv.get === "function") return kv as KVStore;
  } catch {
    return undefined;
  }
  return undefined;
}

export function kvKeyOverride(slug: string): string {
  return `${KV_KEY_OVERRIDE_PREFIX}${slug}`;
}

export function kvKeyNew(slug: string): string {
  return `${KV_KEY_NEW_PREFIX}${slug}`;
}

// override·신규 제품이 있는 slug 목록을 키 하나에 둔다(2026-12-01). Worker 인스턴스가 하루 1,000번 넘게 새로 떠서
// 인스턴스마다 kv.list(하루 1,000회 한도)와 제품별 override 읽기(약 580회)를 하다 무료 한도가 이틀 연속 찼다.
// admin 저장·삭제가 이 목록을 함께 고친다.
export const KV_OVERRIDE_INDEX_KEY = "product-index:override";
export const KV_NEW_INDEX_KEY = "product-index:new";
// override 전체를 { slug: override } 하나로 묶은 키(2026-12-04). 목록은 이 키 하나만 읽는다.
// admin 저장·삭제가 함께 고치고, 처음 만들기·전체 재생성은 scripts/kv/build-override-bundle.mjs.
export const KV_OVERRIDE_BUNDLE_KEY = "product-index:override-bundle";

export async function updateOverrideBundle(
  kv: KVStore,
  slug: string,
  value: Record<string, unknown> | null,
): Promise<void> {
  const raw = await kv.get(KV_OVERRIDE_BUNDLE_KEY, "json");
  // 묶음 키가 아직 없으면 만들지 않는다(일부만 담긴 묶음이 생기면 나머지 override가 목록에서 빠진다).
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
  const map = raw as Record<string, unknown>;
  if (value) map[slug] = value;
  else delete map[slug];
  await kv.put(KV_OVERRIDE_BUNDLE_KEY, JSON.stringify(map));
}

function toSlugList(raw: unknown): string[] | null {
  return Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string" && s.length > 0) : null;
}

export async function readSlugIndex(kv: KVStore, key: string): Promise<string[] | null> {
  return toSlugList(await kv.get(key, "json"));
}

export async function updateSlugIndex(kv: KVStore, key: string, slug: string, add: boolean): Promise<void> {
  const set = new Set((await readSlugIndex(kv, key)) ?? []);
  if (add) set.add(slug);
  else set.delete(slug);
  await kv.put(key, JSON.stringify([...set].sort()));
}

/** KV product-new:* 키 목록 조회 (slug 추출) */
// KV list는 무료 요금제에서 하루 1,000회 한도다. 목록 페이지마다 부르다 2026-11-30 한도가 차서
// kv.list가 예외를 던졌고 홈·/drinks 등이 500이 됐다. 목록 키(product-index:new)가 있으면 그것만 읽고(10분 메모리),
// 아직 없으면 kv.list로 찾되 결과(실패 포함)를 6시간 메모리에 둔다. 실패하면 빈 목록으로 간다.
const NEW_SLUGS_TTL_MS = 10 * 60 * 1000;
const NEW_SLUGS_LIST_TTL_MS = 6 * 60 * 60 * 1000;
let newSlugsCache: { at: number; ttl: number; value: string[] } | undefined;

export async function listNewProductSlugs(): Promise<string[]> {
  if (newSlugsCache && Date.now() - newSlugsCache.at < newSlugsCache.ttl) return newSlugsCache.value;
  let value: string[] = newSlugsCache?.value ?? [];
  let ttl = NEW_SLUGS_LIST_TTL_MS;
  try {
    const kv = await getProductKV();
    const index = kv ? await readSlugIndex(kv, KV_NEW_INDEX_KEY) : null;
    if (index) {
      value = index;
      ttl = NEW_SLUGS_TTL_MS;
    } else {
      value = await listNewProductSlugsFromKV();
    }
  } catch (error) {
    console.error("[productKV] list failed", error);
  }
  newSlugsCache = { at: Date.now(), ttl, value };
  return value;
}

async function listNewProductSlugsFromKV(): Promise<string[]> {
  const kv = await getProductKV();
  if (!kv || typeof kv.list !== "function") return [];

  const slugs: string[] = [];
  let cursor: string | undefined;
  do {
    const result = await kv.list({
      prefix: KV_KEY_NEW_PREFIX,
      limit: 1000,
      cursor,
    });
    for (const k of result.keys) {
      const slug = k.name.slice(KV_KEY_NEW_PREFIX.length);
      if (slug) slugs.push(slug);
    }
    cursor = result.list_complete ? undefined : result.cursor;
  } while (cursor);

  return slugs;
}

/** KV에서 신규 제품 1건 조회 */
export async function getNewProductFromKV(slug: string): Promise<Record<string, unknown> | null> {
  const kv = await getProductKV();
  if (!kv) return null;
  return kv.get(kvKeyNew(slug), "json");
}

/** KV에서 신규 제품 전체 조회 */
// 목록 캐시(60초)가 끝날 때마다 신규 제품을 하나씩 다시 읽지 않도록 결과를 10분 메모리에 둔다.
// 2026-12-07: 진행 중인 Promise가 아니라 끝난 결과만 둔다. Promise를 만든 요청이 CPU 한도로 끊기면 다른 요청이 끝나지 않는
// Promise를 기다리다 500이 됐다(productData.ts categoryCache와 같은 문제).
let newProductsCache: { at: number; value: Record<string, unknown>[] } | undefined;

export async function getAllNewProductsFromKV(): Promise<Record<string, unknown>[]> {
  if (newProductsCache && Date.now() - newProductsCache.at < NEW_SLUGS_TTL_MS) return newProductsCache.value;
  let value: Record<string, unknown>[];
  try {
    value = await loadAllNewProductsForRequest();
  } catch (error) {
    console.error("[productKV] new products failed", error);
    value = newProductsCache?.value ?? [];
  }
  newProductsCache = { at: Date.now(), value };
  return value;
}

// 한 요청 안에서 카테고리 8개를 동시에 만들 때(랭킹·소개 등) KV를 8번 읽지 않도록, React cache로 같은 요청 안에서만 묶는다.
const loadAllNewProductsForRequest = cache(() => loadAllNewProductsFromKV());

async function loadAllNewProductsFromKV(): Promise<Record<string, unknown>[]> {
  const slugs = await listNewProductSlugs();
  if (slugs.length === 0) return [];

  const kv = await getProductKV();
  if (!kv) return [];

  const results: Record<string, unknown>[] = [];
  for (const slug of slugs) {
    const data = await kv.get(kvKeyNew(slug), "json");
    if (data && typeof data === "object" && data.slug) {
      results.push(data as Record<string, unknown>);
    }
  }
  return results;
}
