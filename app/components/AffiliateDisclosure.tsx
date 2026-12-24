interface AffiliateDisclosureProps {
  className?: string;
}

export default function AffiliateDisclosure({
  className = "",
}: AffiliateDisclosureProps) {
  return (
    <p className={`mb-1.5 break-keep text-[12px] leading-5 text-[#5f6b61] md:mb-2 ${className}`.trim()}>
      이 페이지에는 쿠팡 파트너스 링크가 있으며, 구매 시 이에 따른 일정액의 수수료를 제공받습니다.
    </p>
  );
}
