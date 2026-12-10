"use client";

import { useState } from "react";
import TrackedLink from "./TrackedLink";
import homeIndexLinks from "../data/homeIndexLinks.json";

// 홈(구글이 색인한 유일한 페이지)에서 구글 색인 대상 페이지로 바로 가는 링크 묶음(2026-11-13).
// 목록은 app/data/googleIndexKeep.json 중 홈에 링크가 없던 페이지, 네이버 30일 클릭순.
type LinkItem = { href: string; label: string };
type GroupKey = "compare" | "pick" | "intake" | "brand";

const GROUPS: { key: GroupKey; title: string; short: string }[] = [
  { key: "compare", title: "많이 찾는 비교", short: "비교" },
  { key: "pick", title: "추천·순위 가이드", short: "추천·순위" },
  { key: "intake", title: "섭취 궁금증", short: "섭취" },
  { key: "brand", title: "브랜드 성분표", short: "브랜드" },
];

const VISIBLE = 8;

// 2026-12-10 시안: 이 묶음은 클릭 기록이 없어 쓰임새를 판단할 수 없었다. 링크를 누르면 묶음과 주소를 남긴다
// (internal_cta_click, content_id internal:home:index_<묶음>:<주소>).
// 시안 v2: 링크를 한 줄씩 나눈 목록(› 표시)으로, 모바일은 4개 묶음을 위 탭으로 골라 본다(세로 길이를 1/4로).
// 탭에 숨은 묶음도 HTML에는 그대로 있다(검색엔진이 읽는 링크 수는 같다).
function LinkList({ items, group }: { items: LinkItem[]; group: string }) {
  return (
    <ul className="divide-y divide-[#F0ECE4]">
      {items.map((item) => (
        <li key={item.href} className="min-w-0">
          <TrackedLink
            href={item.href}
            trackingLabel={item.href}
            trackingSection={`index_${group}`}
            trackingPageType="home"
            linkPosition="home_featured"
            className="group/link -mx-2 flex items-center justify-between gap-2 rounded-[8px] px-2 py-[9px] text-[13.5px] leading-snug text-[#2B3A30] transition-colors hover:bg-[#F4F8F5] hover:text-[#1F5A3D] md:py-2 md:text-[13.5px]"
          >
            <span className="min-w-0 break-keep">{item.label}</span>
            <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-[#C3CCC5] transition-transform group-hover/link:translate-x-0.5 group-hover/link:text-[#1F5A3D]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3l5 5-5 5" />
            </svg>
          </TrackedLink>
        </li>
      ))}
    </ul>
  );
}

export default function HomeIndexLinks() {
  const data = homeIndexLinks as Record<string, LinkItem[]>;
  const groups = GROUPS.filter((group) => (data[group.key] ?? []).length > 0);
  const [active, setActive] = useState<GroupKey>(groups[0]?.key ?? "compare");

  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-5 md:px-5 md:pt-8" aria-labelledby="home-index-links">
      <div className="mb-3 md:mb-4">
        <h2
          id="home-index-links"
          className="font-extrabold text-[17px] md:text-[24px]"
          style={{ color: "#1A2B1E", letterSpacing: "-0.02em" }}
        >
          자주 찾는 비교·가이드
        </h2>
        <p className="mt-0.5 text-[12px] text-[#6B7A70] md:text-[14px]">검색으로 많이 찾아오는 질문과 비교</p>
      </div>
      <div className="rounded-[16px] border border-[#EAE5DB] bg-white p-3 shadow-[0_1px_2px_rgba(20,32,26,0.05)] md:rounded-[18px] md:p-6">
        {/* 모바일 묶음 탭 */}
        <div role="tablist" aria-label="링크 묶음" className="mb-2 grid grid-cols-4 gap-1 rounded-[12px] bg-[#F4F1EA] p-1 md:hidden">
          {groups.map((group) => (
            <button
              key={group.key}
              type="button"
              role="tab"
              aria-selected={active === group.key}
              onClick={() => setActive(group.key)}
              className={`h-8 min-w-0 whitespace-nowrap rounded-[9px] px-1 text-[12px] font-bold transition-all ${
                active === group.key ? "bg-white text-[#16412D] shadow-[0_1px_3px_rgba(20,32,26,0.12)]" : "text-[#6B7A70]"
              }`}
            >
              {group.short}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 md:gap-y-6 lg:grid-cols-4">
          {groups.map((group) => {
            const items = data[group.key] ?? [];
            const cut = items.length - VISIBLE <= 2 ? items.length : VISIBLE;
            const head = items.slice(0, cut);
            const rest = items.slice(cut);
            return (
              <div key={group.key} className={`min-w-0 ${active === group.key ? "block" : "hidden md:block"}`}>
                <h3 className="mb-1 hidden items-center gap-2 text-[14px] font-extrabold text-[#16412D] md:flex">
                  {group.title}
                  <span className="rounded-full bg-[#EEF3EF] px-1.5 py-px text-[11px] font-bold text-[#5E6E61]">{items.length}</span>
                </h3>
                <LinkList items={head} group={group.key} />
                {rest.length ? (
                  <details className="group/more mt-1 border-t border-[#F0ECE4]">
                    <summary className="flex cursor-pointer list-none items-center gap-1 py-2 text-[12.5px] font-bold text-[#1F5A3D] [&::-webkit-details-marker]:hidden">
                      <span className="group-open/more:hidden">{rest.length}개 더 보기</span>
                      <span className="hidden group-open/more:inline">접기</span>
                      <svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3 transition-transform group-open/more:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3.5 6l4.5 4.5L12.5 6" />
                      </svg>
                    </summary>
                    <LinkList items={rest} group={group.key} />
                  </details>
                ) : null}
              </div>
            );
          })}
        </div>
        {data.etc?.length ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#F0ECE4] pt-3 text-[12px] text-[#8A958D] md:mt-4 md:pt-4">
            {data.etc.map((item) => (
              <TrackedLink
                key={item.href}
                href={item.href}
                trackingLabel={item.href}
                trackingSection="index_etc"
                trackingPageType="home"
                linkPosition="home_featured"
                className="font-semibold hover:text-[#1F5A3D] hover:underline"
              >
                {item.label}
              </TrackedLink>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  );
}
