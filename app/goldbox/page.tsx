import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getActiveGoldboxCards } from "@/app/lib/activeGoldbox";
import { getProductsByCategoryAsync } from "@/app/lib/productData";
import { getProductImageUrl } from "@/app/lib/productImage";
import GoldboxCatalog, { type GoldboxCard } from "./GoldboxCatalog";

export const dynamic = "force-dynamic";
// 공유 미리보기가 홈 주소·기본 문구로 나가던 것(2026-12-14) → 이 페이지 주소와 문구. 요청 때 KV를 더 읽지 않게 고정 문구.
const GOLDBOX_TITLE = "오늘의 골드박스 단백질 특가 | 프로틴랩 ProteinLab";
const GOLDBOX_DESCRIPTION = "오늘 쿠팡 골드박스에 나온 단백질 음료·바·쉐이크·두유·파우더 특가를 성분표 수치와 함께 봅니다. 특가는 매일 아침 바뀝니다.";
export const metadata = {
  title: "오늘의 골드박스 | ProteinLab",
  description: GOLDBOX_DESCRIPTION,
  robots: { index: false, follow: true },
  alternates: { canonical: "https://proteinlab.kr/goldbox" },
  openGraph: { title: GOLDBOX_TITLE, description: GOLDBOX_DESCRIPTION, url: "https://proteinlab.kr/goldbox", type: "website", locale: "ko_KR", siteName: "ProteinLab" },
  twitter: { card: "summary_large_image", title: GOLDBOX_TITLE, description: GOLDBOX_DESCRIPTION },
};

export default async function GoldboxPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const params = await searchParams;
  const preview = process.env.NODE_ENV === "development" ? params.preview : undefined;
  let cards: GoldboxCard[];
  let status: "ready" | "unavailable";
  let checkedAt: string | null;

  if (preview) {
    const groups = await Promise.all(["drink", "bar", "yogurt", "shake", "soymilk"].map(category => getProductsByCategoryAsync(category as "drink" | "bar" | "yogurt" | "shake" | "soymilk")));
    cards = preview === "items" ? groups.flatMap(group => group.slice(0, 1)).map((product, index) => ({
      id: `preview-${index}`, slug: product.slug, name: product.name, brand: product.brand,
      category: product.productType ?? "drink", image: getProductImageUrl(product.slug) ?? "",
      offerName: "화면 예시 · 판매 구성 확인 전", price: [19900, 15900, 12900, 24900][index], href: null,
      protein: product.proteinPerServing, sugarLabel: product.sugarLabel ?? `${product.sugar}g`, calories: product.calories, capacity: product.capacity,
    })) : [];
    status = preview === "error" ? "unavailable" : "ready";
    checkedAt = null;
  } else {
    const activeGoldbox = await getActiveGoldboxCards();
    cards = activeGoldbox.cards;
    status = cards.length ? "ready" : activeGoldbox.status;
    checkedAt = activeGoldbox.checkedAt;
  }

  return <div className="min-h-screen bg-[#faf8f3]"><Header />
    <main className="mx-auto max-w-[960px] px-4 pb-10 pt-5">
      <GoldboxCatalog cards={cards} status={status} checkedAt={checkedAt} preview={Boolean(preview)} />
    </main><Footer /></div>;
}
