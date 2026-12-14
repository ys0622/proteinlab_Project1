export const metadata = {
  title: "단백질 제품 등급 기준 | ProteinLab",
  description:
    "ProteinLab의 단백질 제품 등급(A·B·C·D) 산정 기준을 공개합니다. 같은 카테고리 안 상대 순위(상위 20·50·80%)로 매기며, 음료 100mL당·요거트 100g당·바·쉐이크·파우더 100kcal당 단백질 밀도 경계값을 카테고리별로 확인하세요.",
  alternates: { canonical: "https://proteinlab.kr/grade-criteria" },
};

export default function GradeCriteriaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
