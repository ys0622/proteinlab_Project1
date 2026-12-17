import { ALL_CATEGORY_IDS, getCategoryHref, getCategoryLabel } from "@/app/lib/categories";

export type NavigationChildItem = {
  label: string;
  href: string;
};

export type NavigationItem = {
  label: string;
  href?: string;
  children?: NavigationChildItem[];
  adminOnly?: boolean;
};

export const navigationItems: NavigationItem[] = [
  {
    label: "제품 카테고리",
    children: ALL_CATEGORY_IDS.map((category) => ({
      label: getCategoryLabel(category),
      href: getCategoryHref(category),
    })),
  },
  {
    label: "랭킹·추천",
    children: [
      { label: "실시간 인기", href: "/trending" },
      { label: "제품 랭킹", href: "/ranking" },
      { label: "맞춤 추천", href: "/recommend" },
      { label: "등급 기준", href: "/grade-criteria" },
    ],
  },
  { label: "🔥 골드박스 특가", href: "/goldbox" },
  { label: "편의점 행사", href: "/guides/product-selection-comparison/convenience-store-protein-guide#cvs-deals" },
  { label: "가이드", href: "/guides" },
];
