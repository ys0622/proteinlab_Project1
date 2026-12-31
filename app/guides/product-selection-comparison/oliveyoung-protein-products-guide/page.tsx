import { buildCategoryGuideMetadata, CategoryGuidePage } from "../categoryGuideShared";
import { oliveYoungProductsConfig } from "../oliveYoungProductsContent";

export const metadata = buildCategoryGuideMetadata(oliveYoungProductsConfig);

export default function OliveyoungProteinProductsGuidePage() {
  return <CategoryGuidePage config={oliveYoungProductsConfig} />;
}