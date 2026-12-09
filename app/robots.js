export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/checkout', '/cart', '/search'],
    },
    sitemap: 'https://www.shophoriabd.com/sitemap.xml',
  };
}
