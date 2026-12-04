import slugToImage from "../data/slugToImage.json";
import slugToBarImage from "../data/slugToBarImage.json";
import slugToShakeImage from "../data/slugToShakeImage.json";
import slugToYogurtImage from "../data/slugToYogurtImage.json";
import slugToSoymilkImage from "../data/slugToSoymilkImage.json";
import slugToPowderImage from "../data/slugToPowderImage.json";
import slugToSoymilkSpec from "../data/slugToSoymilkSpec.json";
import slugToBarSpec from "../data/slugToBarSpec.json";
import slugToDrinkSpec from "../data/slugToDrinkSpec.json";
import slugToShakeSpec from "../data/slugToShakeSpec.json";
import slugToYogurtSpec from "../data/slugToYogurtSpec.json";
import slugToPowderSpec from "../data/slugToPowderSpec.json";
import slugToChickenImage from "../data/slugToChickenImage.json";
import slugToChickenSpec from "../data/slugToChickenSpec.json";
import slugToSnackImage from "../data/slugToSnackImage.json";
import slugToSnackSpec from "../data/slugToSnackSpec.json";

const drinkImageMap: Record<string, string> = slugToImage;
const barImageMap: Record<string, string> = slugToBarImage;
const shakeImageMap: Record<string, string> = slugToShakeImage;
const yogurtImageMap: Record<string, string> = slugToYogurtImage;
const soymilkImageMap: Record<string, string> = slugToSoymilkImage;
const powderImageMap: Record<string, string> = slugToPowderImage;
const soymilkSpecImageMap: Record<string, string> = slugToSoymilkSpec;
const barSpecImageMap: Record<string, string> = slugToBarSpec;
const drinkSpecImageMap: Record<string, string> = slugToDrinkSpec;
const shakeSpecImageMap: Record<string, string> = slugToShakeSpec;
const yogurtSpecImageMap: Record<string, string> = slugToYogurtSpec;
const powderSpecImageMap: Record<string, string> = slugToPowderSpec;
const chickenImageMap: Record<string, string> = slugToChickenImage;
const chickenSpecImageMap: Record<string, string> = slugToChickenSpec;
const snackImageMap: Record<string, string> = slugToSnackImage;
const snackSpecImageMap: Record<string, string> = slugToSnackSpec;

const DRINK_IMAGE_BASE = "/rtd-drink-image";
const DRINK_SPEC_IMAGE_BASE = "/rtd-drink-spec";
const BAR_IMAGE_BASE = "/bar-image";
const BAR_SPEC_IMAGE_BASE = "/bar-spec";
const SHAKE_IMAGE_BASE = "/shake-image";
const SHAKE_SPEC_IMAGE_BASE = "/shake-spec";
const YOGURT_IMAGE_BASE = "/protein-yogurt-image";
const YOGURT_SPEC_IMAGE_BASE = "/protein-yogurt-spec";
const SOYMILK_IMAGE_BASE = "/soymilk-image";
const SOYMILK_SPEC_IMAGE_BASE = "/soymilk-spec";
const POWDER_IMAGE_BASE = "/powder-image";
const POWDER_SPEC_IMAGE_BASE = "/powder-spec";
const CHICKEN_IMAGE_BASE = "/chicken-image";
const CHICKEN_SPEC_IMAGE_BASE = "/chicken-spec";
const SNACK_IMAGE_BASE = "/snack-image";
const SNACK_SPEC_IMAGE_BASE = "/snack-spec";

export function getProductImageFilename(slug: string): string | null {
  return drinkImageMap[slug] ?? barImageMap[slug] ?? shakeImageMap[slug] ?? yogurtImageMap[slug] ?? soymilkImageMap[slug] ?? powderImageMap[slug] ?? chickenImageMap[slug] ?? snackImageMap[slug] ?? null;
}

/** 제품 상세/카드에서 쓸 이미지 URL. 없으면 null */
export function getProductImageUrl(slug: string): string | null {
  if (drinkImageMap[slug]) {
    return `${DRINK_IMAGE_BASE}/${encodeURIComponent(drinkImageMap[slug])}`;
  }
  if (barImageMap[slug]) {
    return `${BAR_IMAGE_BASE}/${encodeURIComponent(barImageMap[slug])}`;
  }
  if (shakeImageMap[slug]) {
    return `${SHAKE_IMAGE_BASE}/${encodeURIComponent(shakeImageMap[slug])}`;
  }
  if (yogurtImageMap[slug]) {
    return `${YOGURT_IMAGE_BASE}/${encodeURIComponent(yogurtImageMap[slug])}`;
  }
  if (soymilkImageMap[slug]) {
    return `${SOYMILK_IMAGE_BASE}/${encodeURIComponent(soymilkImageMap[slug])}`;
  }
  if (powderImageMap[slug]) {
    return `${POWDER_IMAGE_BASE}/${encodeURIComponent(powderImageMap[slug])}`;
  }
  if (chickenImageMap[slug]) {
    return `${CHICKEN_IMAGE_BASE}/${encodeURIComponent(chickenImageMap[slug])}`;
  }
  if (snackImageMap[slug]) {
    return `${SNACK_IMAGE_BASE}/${encodeURIComponent(snackImageMap[slug])}`;
  }
  return null;
}

export function isPlaceholderImage(slug: string): boolean {
  return [drinkImageMap, barImageMap, shakeImageMap, yogurtImageMap, soymilkImageMap, powderImageMap, chickenImageMap, snackImageMap]
    .some((map) => map[slug] === "no-image.webp");
}

export function getDrinkSpecImageUrl(slug: string): string | null {
  const filename = drinkSpecImageMap[slug];
  if (!filename) return null;
  return `${DRINK_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getBarSpecImageUrl(slug: string): string | null {
  const filename = barSpecImageMap[slug];
  if (!filename) return null;
  return `${BAR_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getShakeSpecImageUrl(slug: string): string | null {
  const filename = shakeSpecImageMap[slug];
  if (!filename) return null;
  return `${SHAKE_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getYogurtSpecImageUrl(slug: string): string | null {
  const filename = yogurtSpecImageMap[slug];
  if (!filename) return null;
  return `${YOGURT_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getSoymilkSpecImageUrl(slug: string): string | null {
  const filename = soymilkSpecImageMap[slug];
  if (!filename) return null;
  return `${SOYMILK_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getPowderSpecImageUrl(slug: string): string | null {
  const filename = powderSpecImageMap[slug];
  if (!filename) return null;
  return `${POWDER_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getChickenSpecImageUrl(slug: string): string | null {
  const filename = chickenSpecImageMap[slug];
  if (!filename) return null;
  return `${CHICKEN_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getSnackSpecImageUrl(slug: string): string | null {
  const filename = snackSpecImageMap[slug];
  if (!filename) return null;
  return `${SNACK_SPEC_IMAGE_BASE}/${encodeURIComponent(filename)}`;
}

export function getProductSpecImageUrl(
  slug: string,
  productType?: "drink" | "bar" | "yogurt" | "shake" | "soymilk" | "powder" | "chicken" | "snack",
): string | null {
  if (productType === "drink") return getDrinkSpecImageUrl(slug);
  if (productType === "bar") return getBarSpecImageUrl(slug);
  if (productType === "yogurt") return getYogurtSpecImageUrl(slug);
  if (productType === "shake") return getShakeSpecImageUrl(slug);
  if (productType === "soymilk") return getSoymilkSpecImageUrl(slug);
  if (productType === "powder") return getPowderSpecImageUrl(slug);
  if (productType === "chicken") return getChickenSpecImageUrl(slug);
  if (productType === "snack") return getSnackSpecImageUrl(slug);
  return null;
}
