import Image from "next/image";
import type { ReactNode } from "react";
import TrackedCoupangLink from "./TrackedCoupangLink";
import TrackedLink from "./TrackedLink";
import { getAllProducts, getProductBySlug } from "@/app/data/products";
import { formatProductLabel } from "@/app/lib/productLabel";
import { getProductImageUrl } from "@/app/lib/productImage";
import { getCoupangRedirectHref, hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";

// 제품이 세로로 나열되는 비교표(TOP 10 등)의 휴대폰 화면(2026-12-24 Scott 지적).
// 표를 그대로 두면 제품 이름이 화면을 다 차지해 단백질·당류·열량이 화면 밖으로 밀린다. 제품마다 사진·이름·수치를 한 칸에 모두 보인다.
export interface GuideRankingRow {
  label: string;
  slug?: string;
  values: string[];
}

interface ResolvedRow {
  key: string;
  rank: string | null;
  badge: string | null;
  name: string;
  slug: string;
  values: string[];
}

const NAME_COLUMNS = ["제품명", "제품"];
const OVERSEAS = " (해외 직구)";
/** 이보다 긴 값이 있는 열(원료·포인트)은 칸에 넣지 않고 아래 한 줄로 쓴다. */
const SHORT_VALUE_LENGTH = 13;
/** 전체 순위처럼 긴 표는 이만큼만 펼쳐 두고 나머지는 눌러서 본다(HTML에는 모두 들어 있다). */
const OPEN_ROWS = 20;

/** 한글은 숫자·영문보다 넓다. 칸 폭을 나눌 때만 쓰는 어림값. */
const textWidth = (text: string) => [...text].reduce((sum, char) => sum + (/[가-힣]/.test(char) ? 1.6 : 1), 0);

function BuyLink({ slug }: { slug: string }) {
  const product = getProductBySlug(slug);
  if (!product || hasNoPurchasableCoupangLink(product.coupangUrl, product.slug)) return null;
  return (
    <TrackedCoupangLink
      href={getCoupangRedirectHref(product.coupangUrl, "guide", product.slug)}
      productId={product.slug}
      productName={formatProductLabel(product.brand, product.name)}
      productBrand={product.brand}
      productCategory={product.productType}
      linkPosition="spec_table"
      className="mt-2 inline-flex min-h-9 items-center whitespace-nowrap rounded-full bg-[#24543d] px-3.5 text-xs font-bold text-white hover:bg-[#1b4330]"
    >
      쿠팡 가격 보기 →
    </TrackedCoupangLink>
  );
}

function resolveRows(columns: string[], rows: GuideRankingRow[]): ResolvedRow[] | null {
  const nameInFirstColumn = NAME_COLUMNS.includes(columns[0]);
  const labelToSlug = new Map(getAllProducts().map((item) => [formatProductLabel(item.brand, item.name), item.slug]));
  const resolved: ResolvedRow[] = [];
  for (const row of rows) {
    const text = nameInFirstColumn ? row.values[0] : row.label.replace(/^\d+\.\s*/, "");
    const overseas = text.endsWith(OVERSEAS);
    const name = overseas ? text.slice(0, -OVERSEAS.length) : text;
    const slug = row.slug ?? labelToSlug.get(name);
    if (!slug || !getProductBySlug(slug)) return null;
    const rank = row.label.match(/^(\d+)(?:\.|위|순위)/)?.[1] ?? null;
    resolved.push({
      key: `${row.label}-${slug}`,
      rank,
      badge: overseas ? "해외 직구" : nameInFirstColumn && !rank ? row.label : null,
      name,
      slug,
      values: nameInFirstColumn ? row.values.slice(1) : row.values,
    });
  }
  return resolved;
}

/** 모든 행이 제품 하나씩이면 휴대폰용 목록을, 아니면 null(기존 표를 그대로 쓴다). */
export function buildGuideRankingList({
  columns,
  rows,
}: {
  columns: string[];
  rows: GuideRankingRow[];
}): ReactNode | null {
  if (rows.length === 0) return null;
  const resolved = resolveRows(columns, rows);
  if (!resolved) return null;
  const metricColumns = NAME_COLUMNS.includes(columns[0]) ? columns.slice(1) : columns;
  const isShort = metricColumns.map((_, index) => resolved.every((row) => (row.values[index] ?? "").length <= SHORT_VALUE_LENGTH));
  const metricOrder = metricColumns.map((_, index) => index).sort((a, b) => Number(isShort[b]) - Number(isShort[a]) || a - b);
  const shortCount = isShort.filter(Boolean).length;
  // 수치가 4칸이면 한 줄에 놓되, 값이 긴 칸("27g / 30g")에 폭을 더 준다.
  const gridTemplateColumns =
    shortCount === 4
      ? metricColumns
          .map((column, index) => (isShort[index] ? `minmax(0, ${Math.max(6, textWidth(column) * 0.8, ...resolved.map((row) => textWidth(row.values[index]))).toFixed(1)}fr)` : ""))
          .filter(Boolean)
          .join(" ")
      : `repeat(${shortCount === 2 ? 2 : 3}, minmax(0, 1fr))`;

  const list = (items: ResolvedRow[]) => (
    <ol className="divide-y divide-[#e8edf3]">
      {items.map((row) => {
        const image = getProductImageUrl(row.slug);
        return (
          <li key={row.key} className="py-4">
            <div className="flex items-start gap-3">
              <TrackedLink
                href={`/product/${row.slug}`}
                trackingLabel={row.name}
                trackingSection="guide_ranking_list"
                trackingPageType="guide"
                linkPosition="ranking"
                ctaType="product_detail"
                productId={row.slug}
                className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl border border-[#e8edf3] bg-white"
              >
                {image ? <Image src={image} alt={row.name} width={72} height={72} className="h-full w-full object-contain p-1" /> : null}
                {row.rank ? (
                  <span className="absolute -left-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#1F5A3D] px-1 text-xs font-bold text-white">{row.rank}</span>
                ) : null}
              </TrackedLink>
              <div className="min-w-0 flex-1">
                <TrackedLink
                  href={`/product/${row.slug}`}
                  trackingLabel={row.name}
                  trackingSection="guide_ranking_list"
                  trackingPageType="guide"
                  linkPosition="ranking"
                  ctaType="product_detail"
                  productId={row.slug}
                  className="block break-keep text-[15px] font-bold leading-[1.4] text-[var(--foreground)] [overflow-wrap:anywhere]"
                >
                  {row.name}
                </TrackedLink>
                {row.badge ? <span className="mt-1 inline-block rounded-md bg-[#eef3f9] px-1.5 py-0.5 text-[11px] font-semibold text-[#4a6178]">{row.badge}</span> : null}
                <div><BuyLink slug={row.slug} /></div>
              </div>
            </div>
            <dl className="mt-3 grid gap-x-2 gap-y-2.5 rounded-xl bg-[#f7f9fc] px-3 py-2.5" style={{ gridTemplateColumns }}>
              {metricOrder.map((index) => {
                const column = metricColumns[index];
                return isShort[index] ? (
                  <div key={column} className="min-w-0">
                    <dt className="break-keep text-[11px] leading-4 text-[var(--foreground-muted)]">{column}</dt>
                    <dd className="mt-0.5 break-keep text-sm font-bold leading-5 text-[var(--foreground)]">{row.values[index]}</dd>
                  </div>
                ) : (
                  <div key={column} className="col-span-full flex gap-2 text-xs leading-5">
                    <dt className="shrink-0 text-[var(--foreground-muted)]">{column}</dt>
                    <dd className="min-w-0 break-keep text-[var(--foreground)] [overflow-wrap:anywhere]">{row.values[index]}</dd>
                  </div>
                );
              })}
            </dl>
          </li>
        );
      })}
    </ol>
  );
  const rest = resolved.slice(OPEN_ROWS);
  return (
    <div className="mt-1 md:hidden" data-guide-ranking-list>
      {list(resolved.slice(0, OPEN_ROWS))}
      {rest.length > 0 ? (
        <details className="group border-t border-[#e8edf3] pt-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#cfdccf] bg-white text-sm font-semibold text-[#24543d] group-open:hidden">나머지 {rest.length}개 더 보기</summary>
          {list(rest)}
        </details>
      ) : null}
    </div>
  );
}
