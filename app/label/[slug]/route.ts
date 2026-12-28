import pages from "@/app/data/labelPages.json";

/**
 * 구글 색인 시험용 비교 글 8쪽(2026-12-29 Scott 승인, docs/google-new-domain-plan-2026-12-28.md).
 * 다른 가이드와 틀이 다른 HTML을 그대로 내보낸다. 원고와 표는 sites/label/에 있고 build.mjs가 labelPages.json을 만든다.
 * 구글만 색인한다: 네이버·다음은 robots.txt, 빙은 아래 머리글로 막고 sitemap.xml에는 넣지 않는다.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
const SUB_ID = process.env.NEXT_PUBLIC_COUPANG_PARTNERS_SUB_ID?.trim() || "proteinlab";
const PAGES = pages as Record<string, string>;

// 이벤트 이름·항목은 lib/analytics.ts와 같게 둔다. ?internal=1 표시도 app/layout.tsx와 같은 규칙이다.
const analytics = GA_ID
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());
(function(){var c={site_name:'proteinlab',page_type:'guide',page_path:location.pathname+location.search};
try{var f=new URLSearchParams(location.search).get('internal');if(f==='1')localStorage.setItem('pl_internal','1');if(f==='0')localStorage.removeItem('pl_internal');if(localStorage.getItem('pl_internal')==='1'){c.traffic_type='internal';gtag('set',{traffic_type:'internal'})}}catch(e){}
gtag('config','${GA_ID}',{send_page_view:false});
gtag('event','page_view',Object.assign({page_location:location.href,page_title:document.title,page_referrer:document.referrer||undefined},c));
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.buy');if(!a)return;var d=a.dataset;
gtag('event','affiliate_click',Object.assign({product_id:d.slug,product_name:d.name,product_brand:d.brand,product_category:d.cat,retailer:'coupang',destination_url:a.getAttribute('href'),affiliate_link_id:'coupang:'+d.slug+':'+d.cat,subid:'${SUB_ID}',affiliate_link_type:'product_specific',link_position:'mid_content',content_id:'label_page',device_type:matchMedia('(max-width: 767px)').matches?'mobile':matchMedia('(max-width: 1023px)').matches?'tablet':'desktop'},c))})})();
</script>`
  : "";

export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const html = Object.hasOwn(PAGES, slug) ? PAGES[slug] : undefined;
  if (!html) return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(html.replace("<!--analytics-->", () => analytics), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400",
      "X-Robots-Tag": "bingbot: noindex",
    },
  });
}
