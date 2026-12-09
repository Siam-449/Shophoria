import { getProducts, getCategories } from '../../lib/firebase';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const URL = 'https://www.shophoriabd.com';

export async function GET() {
  try {
    let products = [];
    let categoriesData = [];
    try {
      [products, categoriesData] = await Promise.all([
        getProducts(),
        getCategories()
      ]);
    } catch (e) {
      console.error("Sitemap fetch error:", e);
    }

    const productUrls = (products || []).map((product) => {
      const slug = product.slug || 'product';
      return `  <url>
    <loc>${URL}/products/${slug}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
    }).join('\n');

    const categories = categoriesData && categoriesData.length > 0 ? categoriesData : [
      { name: 'Fashion & Beauty', slug: 'fashion' },
      { name: 'Electronics', slug: 'electronics' },
      { name: 'Home & Toys', slug: 'home-toy' },
      { name: 'Knife', slug: 'knife' },
    ];

    const categoryUrls = categories.map((cat) => {
      let slug = cat.slug || 'category';
      let path = `/category/${slug}`;
      if (slug === 'fashion' || slug === 'fashion-beauty') path = '/fashion';
      else if (slug === 'electronics' || slug === 'electronics-gadgets') path = '/electronics';
      else if (slug === 'home-toy' || slug === 'toys-kids') path = '/home-toy';
      else if (slug === 'knife') path = '/knife';

      return `  <url>
    <loc>${URL}${path}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    }).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${URL}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${URL}/products</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${URL}/contact</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.5</priority>
  </url>
${categoryUrls}
${productUrls}
</urlset>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error("Critical sitemap generation error:", error);
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${URL}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
    return new NextResponse(fallbackXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
      },
    });
  }
}
