import TrackedCoupangLink from "@/app/components/TrackedCoupangLink";
import { getProductBySlug } from "@/app/data/products";
import { formatProductLabel } from "@/app/lib/productLabel";
import { getCoupangRedirectHref, hasNoPurchasableCoupangLink } from "@/app/lib/purchaseLinks";

/**
 * 가이드 '목적별 추천' 칸이 말하는 제품의 구매 버튼(2026-12-26).
 * 전에는 맨 위 구매 링크 3개의 브랜드 이름이 문단에 있을 때만 버튼이 붙어, 이름을 콕 집은 칸 25개 안팎에 버튼이 없었다.
 * 살 수 있는 쿠팡 링크가 없는 제품은 그리지 않는다.
 */
export default function GuidePickLinks({ slugs }: { slugs: string[] }) {
  const products = slugs
    .map((slug) => getProductBySlug(slug))
    .filter((product): product is NonNullable<typeof product> => product != null && !hasNoPurchasableCoupangLink(product.coupangUrl, product.slug));
  if (products.length === 0) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {products.map((product) => (
        <TrackedCoupangLink
          key={product.slug}
          href={getCoupangRedirectHref(product.coupangUrl, "guide", product.slug)}
          productId={product.slug}
          productName={formatProductLabel(product.brand, product.name)}
          productBrand={product.brand}
          productCategory={product.productType ?? "drink"}
          linkPosition="mid_content"
          contentId="guide_purpose_pick"
          className="inline-flex min-h-10 max-w-full items-center gap-1 break-keep rounded-full bg-[#24543d] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1b4330]"
        >
          {formatProductLabel(product.brand, product.name)} 가격 보기 →
        </TrackedCoupangLink>
      ))}
    </div>
  );
}
