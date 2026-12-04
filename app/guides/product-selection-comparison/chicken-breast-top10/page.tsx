import { chickenBreastTop10Config } from "../chickenGuideContent";
import { buildGuideMetadata, ComparisonGuidePage } from "../productCompareShared";

export const metadata = buildGuideMetadata(chickenBreastTop10Config);

export default function ChickenBreastTop10Page() {
  return <ComparisonGuidePage config={chickenBreastTop10Config} />;
}
