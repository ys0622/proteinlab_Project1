"use client";
import { useState } from "react";

interface GuideThumbImageProps {
  src: string;
  alt: string;
  title: string;
  desc: string;
  fallbackBg: string;
  fallbackEmoji: string;
  /** 사진을 못 불러올 때 이모지 대신 가운데 둘 그림(예: 카테고리 아이콘). */
  fallbackIcon?: string;
  category: string;
  /** 마지막 줄 데이터 표시(예: "쉐이크 152종 비교"). 없으면 생략. */
  meta?: string;
  productSrcs?: readonly string[];
  /** 모바일에서 첫 카드만 큰 사진 카드로 보인다(PC는 모든 카드가 같은 모양). */
  featured?: boolean;
}

/*
 * 홈 '가이드 & 인사이트' 카드. 2026-11-03 Scott: 잡지형(사진 위 · 글 아래), 썸네일 사진에는 글자가 없다.
 * 2026-12-10 시안 v2: 사진 위 라벨을 빼고 글 영역 첫 줄로 옮겼다. 모바일은 첫 카드만 큰 사진,
 * 나머지는 왼쪽 작은 사진 + 오른쪽 글의 한 줄 카드(2열에서 제목이 "TOP / 10"으로 꺾이던 문제).
 */
export default function GuideThumbImage({ src, alt, title, desc, fallbackBg, fallbackEmoji, fallbackIcon, category, meta, productSrcs, featured }: GuideThumbImageProps) {
  const [failed, setFailed] = useState(false);
  const row = !featured;

  return (
    <div
      className={`flex h-full ${row ? "flex-row items-center gap-3 p-2.5 md:flex-col md:items-stretch md:gap-0 md:p-0" : "flex-col"}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden ${
          row
            ? "aspect-square w-[84px] rounded-[12px] md:aspect-[16/10] md:w-full md:rounded-none"
            : "aspect-[16/9] w-full md:aspect-[16/10]"
        }`}
      >
        {productSrcs?.length ? (
          <div className="absolute inset-0 isolate overflow-hidden" style={{ background: "linear-gradient(135deg, #c5a47a 0%, #e6d4b7 54%, #b99166 100%)" }}>
            <div className="absolute inset-x-2 inset-y-2 flex items-center justify-center gap-1.5 sm:gap-3">
              {productSrcs.map((productSrc, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={productSrc}
                  src={productSrc}
                  alt=""
                  loading="lazy"
                  className={`h-full min-w-0 flex-1 object-contain mix-blend-multiply ${productSrcs.length > 2 && index === 0 ? "hidden sm:block" : ""}`}
                />
              ))}
            </div>
          </div>
        ) : !failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : fallbackIcon ? (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "radial-gradient(circle at 50% 45%, #FBF6EC 0%, #EFE4D0 100%)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fallbackIcon} alt="" loading="lazy" className="h-[78%] w-auto object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: fallbackBg }}>
            <span style={{ fontSize: "40px", lineHeight: 1 }}>{fallbackEmoji}</span>
          </div>
        )}
        {/* 사진 아래쪽을 살짝 어둡게 해 글 영역과 경계를 부드럽게 */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-black/10 to-transparent md:block" />
      </div>

      <div className={`flex min-w-0 flex-1 flex-col ${row ? "md:px-5 md:pb-4 md:pt-4" : "px-4 pb-4 pt-3.5 md:px-5 md:pt-4"}`}>
        <p className="text-[11px] font-bold tracking-[-0.01em] text-[#2F7A55] md:text-[12px]">{category}</p>
        <p
          className={`mt-0.5 break-keep font-extrabold leading-[1.3] tracking-[-0.03em] text-[#14201A] md:mt-1 md:line-clamp-2 md:text-[18px] ${
            row ? "line-clamp-2 text-[15px]" : "text-[18px]"
          }`}
        >
          {title}
        </p>
        <p className={`mb-3 mt-1 line-clamp-2 break-keep text-[12.5px] leading-snug text-[#6B7A70] md:mb-3.5 md:text-[13.5px] ${row ? "hidden md:block" : ""}`}>{desc}</p>
        <div className={`mt-auto flex items-center justify-between gap-2 ${row ? "pt-1 md:border-t md:border-[#F0ECE4] md:pt-3" : "border-t border-[#F0ECE4] pt-3"}`}>
          {meta ? (
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11.5px] font-semibold text-[#8A958D] md:text-[12.5px]">
              <svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5" fill="currentColor">
                <rect x="1.5" y="8" width="3" height="6.5" rx="1" />
                <rect x="6.5" y="4.5" width="3" height="10" rx="1" />
                <rect x="11.5" y="1.5" width="3" height="13" rx="1" />
              </svg>
              {meta}
            </span>
          ) : <span />}
          <span
            aria-hidden
            className={`h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D6E2DA] text-[#1F5A3D] transition-colors duration-200 group-hover:border-[#1F5A3D] group-hover:bg-[#1F5A3D] group-hover:text-white md:flex md:h-8 md:w-8 ${row ? "hidden" : "flex"}`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </span>
        </div>
      </div>

      {row ? (
        <svg aria-hidden viewBox="0 0 16 16" className="mr-1 h-4 w-4 shrink-0 text-[#B7C2BA] md:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3l5 5-5 5" />
        </svg>
      ) : null}
    </div>
  );
}
