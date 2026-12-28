// 구글용 새 사이트(단백픽) 설정. 배경: docs/google-new-domain-plan-2026-12-28.md
export const SITE = {
  name: "단백픽",
  origin: "https://danbaekpick.com",
  // false면 모든 검색엔진에 noindex. Scott이 화면을 확인하고 도메인이 연결된 뒤에만 true로 바꾼다.
  launched: false,
  // 쿠팡 파트너스에 이 주소를 등록하기 전에는 false. 미리보기에서만 PREVIEW_BUY=1로 켠다.
  buyLinks: false,
  updated: "2026-12-28",
};
