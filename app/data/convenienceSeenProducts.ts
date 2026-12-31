import type { ConvenienceStore } from "@/app/lib/convenienceDeals";

// CU 공식 행사상품·세븐일레븐 증정할인 목록에 실제로 있던 제품과 편의점 정상가(1개).
// 출처: .cvs-auto/kv-payload.json(2026년 12월 목록, 12/29 확인). 행사 여부가 아니라 "편의점에서 파는 것이 확인된 제품"의 근거로 쓴다.
export const CONVENIENCE_SEEN_AS_OF = "2026년 12월";

export interface ConvenienceSeenProduct {
  slug: string;
  group: "drink" | "bar-shake";
  stores: ConvenienceStore[];
  /** 편의점 정상가(원, 1개). */
  price: number;
}

export const convenienceSeenProducts: ConvenienceSeenProduct[] = [
  { slug: "ultive-protein-pistachio-250", group: "drink", stores: ["CU"], price: 2900 },
  { slug: "ultive-protein-choco-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "ottogi-dayprotein-choco-250", group: "drink", stores: ["CU"], price: 2900 },
  { slug: "ottogi-dayprotein-fivegrain-250", group: "drink", stores: ["CU"], price: 2900 },
  { slug: "danbaek-drink-chocolate-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "danbaek-drink-coffee-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "takefit-max-goso-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "takefit-max-choco-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "hymune-balance-active-deepchoco-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "hymune-balance-active-milkshake-deepchoco-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "takefit-max-banana-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "takefit-max-pumpkin-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "danbaek-drink-strawberry-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "sellex-profit-mocha-chocolate-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "sellex-profit-milk-vanilla-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "danbaek-drink-melon-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "ultive-protein-chestnut-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "sellex-profit-banana-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "newcare-all-protein-banana-245", group: "drink", stores: ["CU"], price: 3300 },
  { slug: "newcare-all-protein-choco-245", group: "drink", stores: ["CU"], price: 3300 },
  { slug: "newcare-all-protein-savory-245", group: "drink", stores: ["CU"], price: 3300 },
  { slug: "labnosh-protein-perfect-banana-350", group: "drink", stores: ["CU", "세븐일레븐"], price: 3800 },
  { slug: "labnosh-protein-perfect-cookie-cream-350", group: "drink", stores: ["CU"], price: 3800 },
  { slug: "ultive-protein-banana-250", group: "drink", stores: ["CU", "세븐일레븐"], price: 2900 },
  { slug: "newcare-all-protein-blacksesame-245", group: "drink", stores: ["CU"], price: 3300 },
  { slug: "takefit-max-strawberry-250", group: "drink", stores: ["CU"], price: 2900 },
  { slug: "hymune-balance-active-banana-250", group: "drink", stores: ["세븐일레븐"], price: 2900 },
  { slug: "oatmont-protein-choco-250", group: "drink", stores: ["세븐일레븐"], price: 2900 },
  { slug: "oatmont-protein-cookiecream-250", group: "drink", stores: ["세븐일레븐"], price: 2900 },
  { slug: "labnosh-protein-perfect-choco-350", group: "drink", stores: ["세븐일레븐"], price: 3800 },
  { slug: "post-proteinbar", group: "bar-shake", stores: ["CU", "세븐일레븐"], price: 2100 },
  { slug: "oneuldanbaek-milkchoco-caramel-bar-48", group: "bar-shake", stores: ["CU"], price: 2900 },
  { slug: "oneuldanbaek-milkchoco-pistachio-bar-48", group: "bar-shake", stores: ["CU"], price: 2900 },
  { slug: "oneuldanbaek-milkchoco-strawberry-bar-48", group: "bar-shake", stores: ["CU"], price: 2900 },
  { slug: "oneuldanbaek-milkchoco-cheesecake-bar-48", group: "bar-shake", stores: ["CU"], price: 2900 },
  { slug: "benof-proteinbar-chunky-choco", group: "bar-shake", stores: ["세븐일레븐"], price: 2400 },
  { slug: "balance-meal-protein-bar-peanutbutter-34", group: "bar-shake", stores: ["세븐일레븐"], price: 2900 },
  { slug: "balance-meal-protein-bar-matcha-choco-38", group: "bar-shake", stores: ["세븐일레븐"], price: 2900 },
  { slug: "maeilhankki-shake-choco-40", group: "bar-shake", stores: ["세븐일레븐"], price: 4000 },
  { slug: "maeilhankki-shake-grain-40", group: "bar-shake", stores: ["세븐일레븐"], price: 4000 },
  { slug: "maeilhankki-shake-sweet-corn-40", group: "bar-shake", stores: ["세븐일레븐"], price: 4000 },
];
