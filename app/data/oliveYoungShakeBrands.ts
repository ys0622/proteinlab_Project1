// 올리브영에서 단백질 쉐이크를 파는 것이 공개 자료로 확인된 브랜드(2026-12-31 확인).
// 올리브영 온라인몰은 자동 접속을 막아 상품 목록·가격·재고는 읽지 않았다. 확인은 브랜드 단위이고, flavorsConfirmed만 맛 이름까지 자료와 맞는다.
// 랩노쉬는 브랜드관은 있으나 쉐이크 판매를 확인하지 못해 뺐다. 후기 글만 있는 브랜드는 넣지 않는다.
export const OLIVE_YOUNG_CHECKED_AT = "2026-12-31";

export interface OliveYoungShakeBrand {
  brand: string;
  /** 올리브영 자체 브랜드인지(올리브영 뉴스룸 2026-08-03). */
  own?: boolean;
  /** 등록된 맛이 모두 근거 자료에 이름으로 나오는지. */
  flavorsConfirmed?: boolean;
  /** 표에 넣는 짧은 근거. */
  short: string;
  /** 본문에 쓰는 근거 문장. */
  basis: string;
}

export const oliveYoungShakeBrands: OliveYoungShakeBrand[] = [
  { brand: "딜라이트 프로젝트", own: true, short: "자체 브랜드", basis: "올리브영 자체 브랜드입니다(올리브영 뉴스룸, 2026년 8월)." },
  { brand: "올더배러", own: true, short: "자체 브랜드", basis: "올리브영 자체 브랜드입니다(올리브영 뉴스룸, 2026년 8월). 올리브영은 '올더베러'로 적습니다." },
  { brand: "단백하니", flavorsConfirmed: true, short: "출시 기사", basis: "CJ제일제당 제품으로, 시그니처·초코·말차 3종이 올리브영에서 판매 중이라고 보도됐습니다(2025년 11월)." },
  { brand: "크런틴", short: "입점 기사", basis: "올리브영의 웰니스 플랫폼 올리브베러에 쉐이크·바 6종이 입점했다고 보도됐고(2026년 2월), 올리브영 온라인몰에 브랜드관이 있습니다." },
  { brand: "테이크핏", flavorsConfirmed: true, short: "온라인몰 상품", basis: "올리브영 온라인몰에 브레드밀 4가지 맛 상품이 올라와 있습니다(2026년 12월 검색 결과)." },
  { brand: "쉐이크베이비", flavorsConfirmed: true, short: "입점 기사", basis: "온라인몰과 주요 매장에 파우치 5종이 입점했다고 보도됐습니다(2023년 7월)." },
  { brand: "프로티원", short: "입점 기사", basis: "온라인몰에 이어 오프라인 매장에 입점했다고 보도됐습니다(2024년 3월)." },
  { brand: "플라이밀", short: "브랜드 표기", basis: "브랜드 공식 스토어가 파우치 상품명에 '올리브영입점'이라고 적고 있습니다(2026년 12월)." },
  { brand: "프롬잇", short: "온라인몰 브랜드관", basis: "올리브영 온라인몰에 브랜드관이 있습니다(2026년 12월 검색 결과)." },
  { brand: "베노프", short: "브랜드 안내", basis: "브랜드 공식 블로그가 올리브영과 올리브베러 강남역점 판매를 안내합니다." },
];
