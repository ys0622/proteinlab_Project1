import { proteinSnackTop10Config } from "../snackGuideContent";
import { buildGuideMetadata, ComparisonGuidePage } from "../productCompareShared";

export const metadata = buildGuideMetadata(proteinSnackTop10Config);

export default function ProteinSnackTop10Page() {
  return <ComparisonGuidePage config={proteinSnackTop10Config} />;
}
