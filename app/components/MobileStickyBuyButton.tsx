"use client";

import { useEffect, useState } from "react";
import { useCompare } from "../context/CompareContext";
import { useFavorites } from "../context/FavoritesContext";
import useVisualViewportBox from "../lib/useVisualViewportBox";
import { internalCtaClick } from "@/lib/analytics";

type Props = {
  slug: string;
  /** 본문 구매 카드의 id. 이 카드로 스크롤하고, 카드의 구매 버튼이 화면에 보이면 바를 숨긴다. */
  targetId: string;
  hasPurchaseLink: boolean;
  /** 버튼 아래에 보여 줄 핵심 수치(예: "단백질 20g", "당류 1g"). */
  quickFacts?: string[];
};

/**
 * 모바일 상품 상세 하단 고정 바: [찜] [비교] + 본문 구매 버튼으로 스크롤하는 버튼.
 * 쿠팡 링크·이동 코드를 넣지 않는다. 쿠팡 파트너스는 스크롤을 따라다니며 본문을 가리는 광고(플로팅 배너)를
 * 이용약관 제16조로 금지한다(2026-12-24 쿠팡 답변, 공지 118). 비교에 제품이 담기면 비교 트레이가 하단을 쓰므로 숨긴다.
 */
export default function MobileStickyBuyButton({ slug, targetId, hasPurchaseLink, quickFacts = [] }: Props) {
  const { selectedSlugs, isSelected, toggle: toggleCompare } = useCompare();
  const { isFavorited, toggle: toggleFavorite } = useFavorites();
  // 관찰 결과가 오기 전에는 숨겨 둔다(구매 카드가 첫 화면에 보일 때 바가 깜빡이지 않게).
  const [targetVisible, setTargetVisible] = useState(true);
  const comparingAny = selectedSlugs.length > 0;
  const viewport = useVisualViewportBox();

  useEffect(() => {
    const card = document.getElementById(targetId);
    if (!card) return;
    // 카드 윗부분만 보이고 버튼은 화면 아래에 있을 수 있어, 구매 버튼이 있으면 버튼을 기준으로 본다.
    const buyButton = hasPurchaseLink ? card.querySelector('a[rel*="sponsored"]') : null;
    const observer = new IntersectionObserver(([entry]) => setTargetVisible(entry.isIntersecting), {
      threshold: buyButton ? 0.5 : 0,
    });
    observer.observe(buyButton ?? card);
    return () => observer.disconnect();
  }, [targetId, hasPurchaseLink]);

  // 고정 바가 페이지 맨 아래 내용(푸터)을 가리지 않도록 모바일에서만 body 아래 여백을 준다.
  useEffect(() => {
    if (comparingAny) return;
    const media = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      document.body.style.paddingBottom = media.matches ? "80px" : "";
    };
    apply();
    media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      document.body.style.paddingBottom = "";
    };
  }, [comparingAny]);

  if (comparingAny || targetVisible) return null;
  const favorited = isFavorited(slug);
  const comparing = isSelected(slug);
  const facts = quickFacts.slice(0, 2).join(" · ");
  const sideButton =
    "flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border bg-white text-[11px] font-semibold";

  return (
    // 바깥 상자: 보이는 화면 크기의 투명 상자(누름은 통과). 바는 그 바닥에 둔다(웨일 전체화면 스크롤 대응, useVisualViewportBox 참고).
    <div className="pointer-events-none fixed inset-x-0 z-40 flex flex-col justify-end md:hidden" style={viewport}>
      <div
        className="pointer-events-auto"
        style={{
          background: "rgba(250,248,243,0.97)",
          borderTop: "1px solid #e8e6e3",
          padding: "6px 12px",
          paddingBottom: "calc(8px + env(safe-area-inset-bottom))",
          boxShadow: "0 -4px 16px rgba(0,0,0,0.06)",
        }}
      >
        <div className="flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(slug)}
            aria-pressed={favorited}
            aria-label={favorited ? "찜 해제" : "찜하기"}
            className={`${sideButton} ${favorited ? "border-[#e8a4a4] text-[#c0392b]" : "border-[#dedbd3] text-[#5f6b61]"}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={favorited ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
            찜
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(slug)}
            aria-pressed={comparing}
            aria-label="비교에 담기"
            className={`${sideButton} border-[#dedbd3] text-[#5f6b61]`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 20V10M12 20V4M18 20v-6" />
            </svg>
            비교
          </button>
          <button
            type="button"
            onClick={() => {
              // 쿠팡 클릭(affiliate_click)과 섞이지 않게 페이지 안 이동으로 기록한다.
              internalCtaClick({ destinationUrl: `#${targetId}`, contentId: "product_sticky_buy_scroll", linkPosition: "sticky_mobile", productId: slug });
              document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
            className="flex min-h-[52px] flex-1 flex-col items-center justify-center rounded-xl px-2 text-white shadow-[0_2px_8px_rgba(31,90,61,0.28)]"
            style={{ background: "#3f7a5a" }}
          >
            <span className="text-[15px] font-bold">{hasPurchaseLink ? "구매 버튼 보기" : "판매 정보 보기"}</span>
            {facts ? <span className="text-[11px] font-medium opacity-90">{facts}</span> : null}
          </button>
        </div>
      </div>
    </div>
  );
}
