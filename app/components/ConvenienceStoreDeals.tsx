import Image from "next/image";
import AffiliateDisclosure from "./AffiliateDisclosure";
import ConvenienceDealsBoard, { type ConvenienceDealsBoardItem } from "./ConvenienceDealsBoard";
import TrackedLink from "./TrackedLink";
import TrackedCoupangLink from "./TrackedCoupangLink";
import { getProductBySlug } from "@/app/data/products";
import { getConvenienceDeals, getDealUnitPrice, type ConvenienceDealGroup, type ConvenienceDealOffer } from "@/app/lib/convenienceDeals";
import { getCoupangRedirectHref, hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";
import { formatProductLabel } from "@/app/lib/productLabel";
import { getProductImageUrl } from "@/app/lib/productImage";

const STORE_SHORT: Record<ConvenienceDealOffer["store"], string> = { CU: "CU", 세븐일레븐: "세븐" };
const KIND: Record<ConvenienceDealGroup["key"], string> = { drink: "음료", "bar-shake": "바·쉐이크", yogurt: "요거트·두유", soymilk: "요거트·두유" };
const FILTERS = ["전체", "CU", "세븐", "음료", "바·쉐이크", "요거트·두유"];
const CONTENT_ID = "events:cvs-deals";

function won(value: number) {
  return `${value.toLocaleString("ko-KR")}원`;
}

/**
 * 편의점 단백질 1+1·2+1 행사(2026-12-17 Scott 승인 2차 시안): 필터 한 줄 + 사진 카드 8개 + 더 보기.
 * 순서는 개당 값 대비 단백질 많은 순. 사진·이름 → 성분표 상세, 버튼 → 쿠팡. 이달 목록이 없으면 숨는다.
 */
export default async function ConvenienceStoreDeals() {
  const deals = await getConvenienceDeals();
  if (!deals) return null;

  const seen = new Set<string>();
  const rows = deals.groups.flatMap((group) =>
    group.items.flatMap((item) => {
      const product = getProductBySlug(item.slug);
      if (!product || item.offers.length === 0 || seen.has(item.slug)) return [];
      seen.add(item.slug);
      const offers = [...item.offers].sort((a, b) => getDealUnitPrice(a) - getDealUnitPrice(b));
      const unit = getDealUnitPrice(offers[0]);
      return [{ product, offers, unit, kind: KIND[group.key] ?? group.title, perWon: product.proteinPerServing / unit }];
    }),
  );
  if (rows.length === 0) return null;
  rows.sort((a, b) => b.perWon - a.perWon || a.unit - b.unit);

  const countStore = (store: ConvenienceDealOffer["store"]) => rows.filter((row) => row.offers.some((offer) => offer.store === store)).length;

  const items: ConvenienceDealsBoardItem[] = rows.map(({ product, offers, unit, kind }) => {
    const label = formatProductLabel(product.brand, product.name);
    const image = getProductImageUrl(product.slug);
    const buyable = !hasNoPurchasableCoupangLink(product.coupangUrl, product.slug);
    return {
      slug: product.slug,
      stores: offers.map((offer) => STORE_SHORT[offer.store]),
      kind,
      card: (
        <article className="flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E7DFC9] bg-white">
          <TrackedLink
            href={`/product/${product.slug}`}
            trackingLabel={`${label} 상세 보기`}
            trackingSection="cvs_deals"
            trackingPageType="guide"
            contentId={CONTENT_ID}
            productId={product.slug}
            linkPosition="product_card"
            ctaType="product_detail"
            className="flex flex-col"
          >
            <span className="relative flex h-28 items-center justify-center bg-white md:h-32">
              {image ? <Image src={image} alt={label} width={160} height={128} className="h-full w-full object-contain p-2" /> : null}
              <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
                {offers.map((offer) => (
                  <span
                    key={offer.store}
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white ${offer.store === "CU" ? "bg-[#6A2C91]" : "bg-[#008061]"}`}
                  >
                    {STORE_SHORT[offer.store]} {offer.type}
                  </span>
                ))}
              </span>
            </span>
            <span className="line-clamp-2 min-h-[2.6rem] px-2.5 pt-2 text-[13px] font-bold leading-5 text-[var(--foreground)]">{label}</span>
          </TrackedLink>
          <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 px-2.5 pt-1">
            <span className="whitespace-nowrap text-base font-bold text-[var(--foreground)]">
              {won(unit)}
              <span className="ml-0.5 text-[11px] font-normal text-[var(--foreground-muted)]">개당</span>
            </span>
            <span className="whitespace-nowrap text-[13px] font-bold text-[#16412D]">단백질 {product.proteinPerServing}g</span>
          </div>
          <div className="mt-auto px-2.5 pb-2.5 pt-2">
            {buyable ? (
              <TrackedCoupangLink
                href={getCoupangRedirectHref(product.coupangUrl, "guide", product.slug)}
                productId={product.slug}
                productName={label}
                productBrand={product.brand}
                productCategory={product.productType}
                linkPosition="product_card"
                className="flex min-h-10 items-center justify-center rounded-full bg-[#16412D] px-2 text-[13px] font-bold text-white transition-colors hover:bg-[#0F2E20]"
              >
                쿠팡 가격
              </TrackedCoupangLink>
            ) : (
              <span className="flex min-h-10 items-center justify-center rounded-full border border-[#E7DFC9] text-xs text-[var(--foreground-muted)]">판매 확인 안 됨</span>
            )}
          </div>
        </article>
      ),
    };
  });

  return (
    <section id="cvs-deals" aria-labelledby="cvs-deals-title">
      <div className="rounded-[28px] border border-[#E7DFC9] bg-[#FFFDF8] px-4 py-5 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#FDEDE3] px-3 py-1 text-xs font-bold text-[#C2410C]">편의점 행사 · {deals.until}</span>
          <AffiliateDisclosure className="mb-0" />
        </div>
        <h2 id="cvs-deals-title" className="mt-2 text-xl font-bold leading-tight text-[#16412D] md:text-2xl">
          {deals.month} 편의점 단백질 1+1·2+1 {rows.length}개
        </h2>
        <p className="mt-1 text-[13px] leading-5 text-[var(--foreground-muted)]">
          CU {countStore("CU")} · 세븐일레븐 {countStore("세븐일레븐")} · 개당 값 대비 단백질 많은 순 · {deals.checkedAt} 확인
        </p>
        <ConvenienceDealsBoard items={items} filters={FILTERS} />
        <p className="mt-3 text-xs leading-5 text-[var(--foreground-muted)]">
          개당 = 행사 묶음으로 샀을 때 1개 값. CU·세븐일레븐 공식 행사 목록에서 프로틴랩에 성분표가 있는 제품만 골랐고, 매장·재고에 따라 다를 수 있습니다. GS25는 웹에 행사 목록이 없어 빠졌습니다.
        </p>
      </div>
    </section>
  );
}
