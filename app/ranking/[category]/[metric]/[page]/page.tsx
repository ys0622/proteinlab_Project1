import { notFound } from "next/navigation";
import { getRankingText, renderRankingPage } from "../../../RankingContent";
import type { FullCatalogProductCategory } from "../../../../lib/categories";

type GradeMetric = "density" | "diet" | "performance";
interface PageProps {
  params: Promise<{ category: string; metric: string; page: string }>;
}

function isValidRanking(category: string, metric: string, pageNumber: number) {
  return ["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"].includes(category)
    && ["density", "diet", "performance"].includes(metric)
    && !(category === "soymilk" && metric !== "density")
    && Number.isSafeInteger(pageNumber) && pageNumber >= 1;
}

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps) {
  const { category, metric, page } = await params;
  const pageNumber = Number(page);
  if (!isValidRanking(category, metric, pageNumber)) return {};
  const { title, description } = await getRankingText(category as FullCatalogProductCategory, metric as GradeMetric, pageNumber);
  // 음료 밀도 1쪽은 /ranking과 같은 화면이라 그쪽을 대표 주소로 둔다.
  const url = category === "drink" && metric === "density" && pageNumber === 1
    ? "https://proteinlab.kr/ranking"
    : `https://proteinlab.kr/ranking/${category}/${metric}/${pageNumber}`;
  const images = [{ url: "https://proteinlab.kr/og-image.jpg", width: 1200, height: 630, alt: "ProteinLab 단백질 제품 비교" }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "ko_KR", siteName: "ProteinLab", images },
    twitter: { card: "summary", title, description, images: ["https://proteinlab.kr/og-image.jpg"] },
  };
}

export default async function RankingDetailPage({ params }: PageProps) {
  const { category, metric, page } = await params;
  const pageNumber = Number(page);
  if (!isValidRanking(category, metric, pageNumber)) notFound();

  return renderRankingPage(category as FullCatalogProductCategory, metric as GradeMetric, pageNumber);
}
