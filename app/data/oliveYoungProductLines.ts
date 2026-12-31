// 올리브영에서 단백질바·과자·음료를 파는 근거를 찾은 제품군(2027-01-01 확인).
// 올리브영 온라인몰은 자동 접속을 막아 직접 읽지 않았다. 가격·재고는 넣지 않는다.
// 뺀 것: 소이조이·더단백 바(해시태그뿐), 랩노쉬 음료(판매처 기사가 오래됨), 빼바 소프트 크런치·딜라이트 프로젝트 프로틴칩(미등록).
export const OLIVE_YOUNG_PRODUCTS_CHECKED_AT = "2027-01-01";

export interface OliveYoungItemLine {
  kind: "bar" | "snack" | "drink";
  brand: string;
  /** 등록 제품명이 이 말로 시작하는 것만 포함한다. */
  namePrefix: string;
  title: string;
  unit: "개" | "봉" | "팩";
  /** 표에 쓰는 짧은 근거. */
  short: string;
  /** 본문에 쓰는 근거 문장. */
  basis: string;
}

export const oliveYoungItemLines: OliveYoungItemLine[] = [
  { kind: "bar", brand: "빼바", namePrefix: "리얼초콜릿 프로틴바", title: "리얼초콜릿 프로틴바", unit: "개", short: "입점 기사", basis: "리얼초콜릿 프로틴바 4종이 올리브베러에 입점했다고 보도됐습니다(2026년 1월)." },
  { kind: "bar", brand: "베노프", namePrefix: "소프트바", title: "소프트바", unit: "개", short: "브랜드 안내", basis: "브랜드 공식 블로그가 올리브베러 강남역점의 단백질바 진열을 안내합니다." },
  { kind: "bar", brand: "단백하니", namePrefix: "프로틴바", title: "프로틴바", unit: "개", short: "CJ 뉴스룸", basis: "CJ제일제당이 올리브영과 함께 기획한 브랜드로, 2025년 6월 프로틴바를 먼저 냈습니다(CJ 뉴스룸)." },
  { kind: "bar", brand: "크런틴", namePrefix: "단백질바", title: "단백질바", unit: "개", short: "입점 기사", basis: "쉐이크와 바 6종이 올리브베러에 입점했다고 보도됐습니다(2026년 2월)." },
  { kind: "bar", brand: "마이프로틴", namePrefix: "소프트 단백질바", title: "소프트 단백질바", unit: "개", short: "온라인몰 상품", basis: "올리브영 온라인몰에 45g 3종 상품이 있고(2027년 1월 검색 결과), 올리브베러 광화문점 입점도 보도됐습니다(2026년 2월)." },
  { kind: "bar", brand: "플라이밀", namePrefix: "단백질바 크런치", title: "단백질바 크런치", unit: "개", short: "구매 후기", basis: "올리브영에서 샀다는 구매 후기가 여러 건 있습니다. 브랜드 공지로는 확인하지 못했습니다." },
  { kind: "snack", brand: "프롬잇", namePrefix: "프로틴칩", title: "프로틴칩", unit: "봉", short: "구매 후기", basis: "올리브영 온라인몰에 브랜드관이 있고, 올리브영에서 샀다는 구매 후기가 여러 건 있습니다." },
  { kind: "snack", brand: "레디블룸", namePrefix: "저당 프로틴팝", title: "저당 프로틴팝", unit: "봉", short: "온라인몰 상품", basis: "올리브영 온라인몰에 30g 4종 상품이 있습니다(2027년 1월 검색 결과)." },
  { kind: "snack", brand: "카인다바이트", namePrefix: "저당 고메 프로틴 쿠키", title: "저당 고메 프로틴 쿠키", unit: "봉", short: "입점 기사", basis: "올리브영과 올리브베러에 입점했다고 보도됐습니다(2026년 1월)." },
  { kind: "snack", brand: "랩노쉬", namePrefix: "단백쿠키", title: "단백쿠키", unit: "봉", short: "구매 후기", basis: "올리브영에서 샀다는 구매 후기가 여러 건 있습니다. 브랜드 공지로는 확인하지 못했습니다." },
  { kind: "drink", brand: "퓨어틴", namePrefix: "퓨어틴", title: "단백질 음료", unit: "팩", short: "입점 기사", basis: "매일유업이 올리브영 매장 판매를 시작했다고 보도됐습니다(2026년 9월)." },
];