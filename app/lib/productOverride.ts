import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { ProductDetailProps } from "@/app/data/products";
import localOverrideData from "@/app/data/productOverrideLocal.json";
import { normalizeCoupangUrl } from "./purchaseLinks";
import { KV_OVERRIDE_BUNDLE_KEY, KV_OVERRIDE_INDEX_KEY } from "./productKV";

interface KVStore {
  get(key: string, type: "json"): Promise<Record<string, unknown> | unknown[] | null>;
}

function isStaticBuildPhase() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

async function getKV(): Promise<KVStore | undefined> {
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

let localOverrideCache: Record<string, Record<string, unknown>> | null | undefined = undefined;

function getLocalOverride(slug: string): Record<string, unknown> | null {
  if (localOverrideCache === undefined) {
    localOverrideCache = localOverrideData as Record<string, Record<string, unknown>>;
  }
  return (localOverrideCache ?? {})[slug] ?? null;
}

/**
 * KV에 저장된 product override가 있으면 base와 병합해 반환.
 * KV 없을 때(로컬) productOverrideLocal.json 사용.
 * 없으면 base를 그대로 반환.
 */
// 목록 페이지는 제품마다(전체 약 580개) override를 KV에서 읽는다. KV 무료 읽기 한도(하루 10만)를 아끼려고
// Worker 인스턴스마다 slug별 결과(없음 포함)를 10분 메모리에 둔다(2026-11-30 한도 초과 뒤). 읽기 실패는 저장하지 않는다.
const KV_OVERRIDE_TTL_MS = 30 * 60 * 1000; // 12/4 10분 → 30분(묶음 키가 없을 때만 쓰는 예전 방식)
const kvOverrideCache = new Map<string, { at: number; value: Record<string, unknown> | null }>();

async function getKvOverride(kv: KVStore, slug: string): Promise<Record<string, unknown> | null> {
  const hit = kvOverrideCache.get(slug);
  if (hit && Date.now() - hit.at < KV_OVERRIDE_TTL_MS) return hit.value;
  try {
    const value = (await kv.get(`product-override:${slug}`, "json")) as Record<string, unknown> | null;
    kvOverrideCache.set(slug, { at: Date.now(), value });
    return value;
  } catch {
    return hit?.value ?? null;
  }
}

// override가 있는 slug 목록(product-index:override)을 인스턴스마다 10분에 한 번만 읽고, 목록에 있는 slug만
// 제품별 키를 읽는다(2026-12-01, 목록 페이지 한 번에 약 580회 읽던 것). 목록 키가 아직 없으면 제품 상세 페이지
// (direct)만 제품별 키를 읽고 목록 페이지는 productOverrideLocal.json만 쓴다.
// 읽은 값만 둔다. Promise를 요청 사이에 공유하면, 그 Promise를 만든 요청이 CPU 한도로 끊길 때 같은 인스턴스의
// 다음 요청들이 "promise was created by a request that has since ended"로 500이 난다(2026-12-02 wrangler tail, /bars).
let overrideIndexCache: { at: number; value: Set<string> | null } | undefined;

async function getOverrideIndex(kv: KVStore): Promise<Set<string> | null> {
  if (overrideIndexCache && Date.now() - overrideIndexCache.at < KV_OVERRIDE_TTL_MS) return overrideIndexCache.value;
  try {
    const raw = await kv.get(KV_OVERRIDE_INDEX_KEY, "json");
    const value = Array.isArray(raw) ? new Set(raw.filter((s): s is string => typeof s === "string")) : null;
    overrideIndexCache = { at: Date.now(), value };
    return value;
  } catch {
    return overrideIndexCache?.value ?? null;
  }
}

// 2026-12-04 KV 읽기 한도가 네 번째로 찼다. 원인: 목록을 만들 때 제품 약 600개가 동시에 withProductOverride를 불러
// 메모리 캐시가 비어 있는 새 인스턴스에서는 목록 키(product-index:override)를 600번, override 키를 219번 읽었다.
// 그래서 override 전체를 키 하나(KV_OVERRIDE_BUNDLE_KEY)에 묶어 두고, 목록은 카테고리마다 한 번만 읽는다
// (withProductOverrides). 묶음 키가 없으면 예전처럼 목록 키 + 제품별 키를 읽되 목록 키는 한 번만 읽는다.
type OverrideMap = Record<string, Record<string, unknown>>;
const BUNDLE_TTL_MS = 30 * 60 * 1000;
let bundleCache: { at: number; value: OverrideMap | null } | undefined;

/** null = 묶음 키가 아직 없음(예전 방식으로), undefined = 읽기 실패(KV override 없이 진행). */
async function getOverrideBundle(kv: KVStore): Promise<OverrideMap | null | undefined> {
  if (bundleCache && Date.now() - bundleCache.at < BUNDLE_TTL_MS) return bundleCache.value;
  try {
    const raw = await kv.get(KV_OVERRIDE_BUNDLE_KEY, "json");
    const value = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as OverrideMap) : null;
    bundleCache = { at: Date.now(), value };
    return value;
  } catch {
    return bundleCache?.value ?? undefined;
  }
}

type KvOverrideSource =
  | { kind: "none" }
  | { kind: "bundle"; map: OverrideMap }
  | { kind: "perSlug"; kv: KVStore; index: Set<string> | null };

async function getKvOverrideSource(): Promise<KvOverrideSource> {
  const kv = await getKV();
  if (!kv) return { kind: "none" };
  const bundle = await getOverrideBundle(kv);
  if (bundle) return { kind: "bundle", map: bundle };
  if (bundle === undefined) return { kind: "none" };
  return { kind: "perSlug", kv, index: await getOverrideIndex(kv) };
}

async function kvOverrideFor(
  source: KvOverrideSource,
  slug: string,
  direct: boolean,
): Promise<Record<string, unknown> | null> {
  if (source.kind === "bundle") return source.map[slug] ?? null;
  // 12/5: 묶음 키가 없을 때 목록까지 제품별 키(219개)를 읽다가 16시 전에 읽기 한도가 다시 찼다.
  // 묶음 키가 없으면 목록은 productOverrideLocal.json만 쓰고, 제품 상세(direct)만 제품별 키를 읽는다.
  if (source.kind === "perSlug" && direct && (source.index ? source.index.has(slug) : true)) {
    return getKvOverride(source.kv, slug);
  }
  return null;
}

/** 목록용: KV override 출처를 한 번만 정하고 모든 제품에 적용한다. */
export async function withProductOverrides(bases: ProductDetailProps[]): Promise<ProductDetailProps[]> {
  let source: KvOverrideSource = { kind: "none" };
  try {
    source = await getKvOverrideSource();
  } catch {
    // KV 없이 로컬 override만 적용
  }
  return Promise.all(bases.map((base) => applyOverride(base, source, false)));
}

export async function withProductOverride(
  base: ProductDetailProps,
  options: { direct?: boolean } = {},
): Promise<ProductDetailProps> {
  let source: KvOverrideSource = { kind: "none" };
  try {
    source = await getKvOverrideSource();
  } catch {
    // KV 없이 로컬 override만 적용
  }
  return applyOverride(base, source, Boolean(options.direct));
}

async function applyOverride(
  base: ProductDetailProps,
  source: KvOverrideSource,
  direct: boolean,
): Promise<ProductDetailProps> {
  try {
    const kvOverride = await kvOverrideFor(source, base.slug, direct).catch(() => null);
    const localOverride = getLocalOverride(base.slug);
    const override =
      kvOverride || localOverride
        ? {
            ...(kvOverride ?? {}),
            ...(localOverride ?? {}),
          }
        : null;
    if (!override) return base;

    // slug, productType은 덮어쓰지 않음
    const overrideRecord = override as Record<string, unknown>;
    const rest = Object.fromEntries(
      Object.entries(overrideRecord).filter(
        ([key]) => key !== "slug" && key !== "productType" && key !== "updatedAt",
      ),
    );
    const merged = { ...base, ...rest } as ProductDetailProps;
    if (typeof merged.coupangUrl === "string") {
      merged.coupangUrl = normalizeCoupangUrl(merged.coupangUrl) ?? merged.coupangUrl;
    }
    return merged;
  } catch {
    return base;
  }
}
