/**
 * 검색 사용자가 실제로 치는 브랜드 표기가 우리 표기와 다른 경우(2026-10-20 네이버 자동완성 확인).
 * "베어벨즈"로 표기하지만 네이버 자동완성은 전부 "베어벨스 프로틴바/프로틴/단백질"이다.
 * 검색 제목에만 "베어벨즈(베어벨스)"처럼 붙인다. 본문 표기는 그대로 둔다.
 * "비에스엔"은 네이버 자동완성이 "bsn 신타6"·"BSN 신타-6"처럼 영문으로만 이어진다(2026-11-05 확인).
 * "YOZM"은 자동완성이 "요즘 그릭요거트 성분·450·말차"로 이어져 한글을 앞에 둔다(BRAND_ALIAS_FIRST).
 * 2026-12-29: 제목에 "요즘(YOZM)"이 있는 비교 3개는 네이버 CTR 3.6~18%, 없는 브랜드 페이지는 "요즘 그릭요거트 성분표"에 미노출.
 */
export const BRAND_SEARCH_ALIASES: Record<string, string> = {
  베어벨즈: "베어벨스",
  비에스엔: "BSN",
  YOZM: "요즘",
};
/** 검색 표기를 앞에 쓰는 브랜드: "요즘(YOZM)". */
const BRAND_ALIAS_FIRST = new Set(["YOZM"]);

export function brandWithSearchAlias(brand: string): string {
  const alias = BRAND_SEARCH_ALIASES[brand];
  if (!alias) return brand;
  return BRAND_ALIAS_FIRST.has(brand) ? `${alias}(${brand})` : `${brand}(${alias})`;
}

/** 본문(H1·첫 문단)용. 한글 표기로만 검색하는 브랜드만 바꾸고 나머지는 원래 표기를 둔다. */
export function brandHeadingName(brand: string): string {
  return BRAND_ALIAS_FIRST.has(brand) ? brandWithSearchAlias(brand) : brand;
}

/** label 안의 첫 브랜드 표기에 검색 표기를 붙인다. 브랜드가 없으면 그대로 돌려준다. */
export function labelWithSearchAlias(label: string, brand: string): string {
  if (!BRAND_SEARCH_ALIASES[brand] || !label.includes(brand)) return label;
  return label.replace(brand, brandWithSearchAlias(brand));
}
