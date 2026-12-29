"use client";

import KakaoShareButton from "./KakaoShareButton";
import MobileStickyBuyButton from "./MobileStickyBuyButton";
import ProductDetailPurchaseActions, { type DiscontinuedAlternative } from "./ProductDetailPurchaseActions";

const BUY_CARD_ID = "product-buy";

type Props = {
  brand: string;
  coupangHref: string | null;
  naverHref: string | null;
  officialMallHref: string | null;
  productName: string;
  slug: string;
  proteinG?: number;
  quickFacts?: string[];
  imageUrl?: string;
  description?: string;
  productType?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack";
  alternatives?: DiscontinuedAlternative[];
  linkPending?: boolean;
  officialOnly?: boolean;
};

export default function ProductDetailBuyWrapper(props: Props) {

  const shareTitle = `${props.brand} ${props.productName}${props.proteinG ? ` — 단백질 ${props.proteinG}g` : ""}`;
  const shareUrl = `/product/${props.slug}`;

  return (
    <>
      {/* 구매 카드는 모든 폭에서 보인다. 모바일 하단 바에는 쿠팡 링크가 없고 이 카드로 스크롤만 한다(쿠팡 파트너스 플로팅 배너 금지, 2026-12-24). */}
      <div id={BUY_CARD_ID}>
        <ProductDetailPurchaseActions
          {...props}
          headerAction={
            // 카카오톡 공유: 따로 한 줄을 차지하지 않게 구매 카드 제목 줄 오른쪽 노란 동그라미로 둔다.
            <KakaoShareButton
              url={shareUrl}
              title={shareTitle}
              description={props.description ?? `ProteinLab에서 ${props.brand} ${props.productName} 성분을 확인했어요.`}
              imageUrl={props.imageUrl}
              variant="icon"
            />
          }
        />
      </div>

      <MobileStickyBuyButton
        slug={props.slug}
        targetId={BUY_CARD_ID}
        hasPurchaseLink={Boolean(props.coupangHref)}
        quickFacts={props.quickFacts}
      />
    </>
  );
}
