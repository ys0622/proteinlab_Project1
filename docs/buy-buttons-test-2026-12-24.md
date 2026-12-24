# 제품 상세 구매 버튼 변경 — 판정 기준 (2026-12-24)

상태: 2026-12-24 Scott 승인, 배포. 판정일 **2027-01-21**.

## 판정 (배포 28일 뒤)
- **주 지표: 모바일 상세에서 쿠팡 버튼을 한 번이라도 누른 사람 ÷ 모바일 상세 방문자.** 기준값 **10.4%**(53명/512명, GA4 2026-11-26~12-23).
- 참고만: 클릭 수 ÷ 방문자 = 13.5%(69회/512명). 주 지표와 섞지 않는다.
- 새 버튼만의 클릭이 아니라 상세 페이지의 모든 쿠팡 버튼을 합쳐 본다.
- 12/08은 쿠팡 리포트에서 91회로 튀어 봇이 의심되므로 따로 본다.

## 측정 값
| 자리 | 이벤트 | link_position | content_id |
|---|---|---|---|
| 성분표 아래 버튼 | affiliate_click | product_label_row | product_label_row |
| '지금 보는 제품' 줄 | affiliate_click | product_compare_self | product_compare_self |
| 하단 바 '구매 버튼 보기' | internal_cta_click | sticky_mobile | product_sticky_buy_scroll |
| 가이드·브랜드 본문 버튼 | affiliate_click | mid_content(그대로) | 자리별 값 |
