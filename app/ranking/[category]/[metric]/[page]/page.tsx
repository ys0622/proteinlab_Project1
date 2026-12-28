import { SEO_YEAR } from "@/app/lib/seoYear";
import { notFound } from "next/navigation";
import { renderRankingPage } from "../../../RankingContent";
import type { FullCatalogProductCategory } from "../../../../lib/categories";

type GradeMetric = "density" | "diet" | "performance";
interface PageProps {
  params: Promise<{ category: string; metric: string; page: string }>;
}

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps) {
  const { category, metric, page } = await params;
  return {
    title: `단백질 랭킹 ${SEO_YEAR} — 밀도·다이어트·퍼포먼스 기준 순위`,
    description: "단백질 음료, 바, 요거트, 쉐이크, 두유, 파우더, 닭가슴살, 단백질 과자를 영양성분 기준으로 계산한 순위입니다.",
    alternates: { canonical: `https://proteinlab.kr/ranking/${category}/${metric}/${page}` },
  };
}

export default async function RankingDetailPage({ params }: PageProps) {
  const { category, metric, page } = await params;
  const pageNumber = Number(page);
  if (!["drink", "bar", "yogurt", "shake", "soymilk", "powder", "chicken", "snack"].includes(category)
    || !["density", "diet", "performance"].includes(metric)
    || (category === "soymilk" && metric !== "density")
    || !Number.isSafeInteger(pageNumber) || pageNumber < 1) notFound();

  return renderRankingPage(category as FullCatalogProductCategory, metric as GradeMetric, pageNumber);
}
