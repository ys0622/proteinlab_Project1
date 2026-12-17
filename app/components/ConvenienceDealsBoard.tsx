"use client";

import { useState, type ReactNode } from "react";

export interface ConvenienceDealsBoardItem {
  slug: string;
  /** 행사가 있는 편의점 짧은 이름(CU·세븐). */
  stores: string[];
  /** 필터 종류(음료·바·쉐이크·요거트·두유). */
  kind: string;
  card: ReactNode;
}

const INITIAL = 8;

/** 편의점 행사 카드 목록: 필터 한 줄 + 처음 8개 + 더 보기. 카드는 서버에서 모두 렌더링해 HTML에 들어간다. */
export default function ConvenienceDealsBoard({ items, filters }: { items: ConvenienceDealsBoardItem[]; filters: string[] }) {
  const [filter, setFilter] = useState("전체");
  const [open, setOpen] = useState(false);
  const match = (item: ConvenienceDealsBoardItem, f: string) => f === "전체" || item.stores.includes(f) || item.kind === f;
  const visible = items.filter((item) => match(item, filter));
  const rest = visible.length - INITIAL;

  return (
    <div>
      <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {filters.map((f) => {
          const count = items.filter((item) => match(item, f)).length;
          if (count === 0) return null;
          const on = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFilter(f);
                setOpen(false);
              }}
              className={`min-h-9 flex-none whitespace-nowrap rounded-full border px-3.5 text-[13px] transition-colors ${
                on ? "border-[#16412D] bg-[#16412D] font-bold text-white" : "border-[#E7DFC9] bg-white text-[#333] hover:border-[#16412D]"
              }`}
            >
              {f} {count}
            </button>
          );
        })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-2.5 lg:grid-cols-4">
        {items.map((item) => {
          const index = visible.indexOf(item);
          const shown = index >= 0 && (open || index < INITIAL);
          return (
            <div key={item.slug} className={shown ? "flex min-w-0" : "hidden"}>
              {item.card}
            </div>
          );
        })}
      </div>
      {rest > 0 ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-3 min-h-11 w-full rounded-full border border-[#E7DFC9] bg-white text-sm font-bold text-[#16412D] hover:border-[#16412D]"
        >
          {open ? "접기" : `${rest}개 더 보기`}
        </button>
      ) : null}
    </div>
  );
}
