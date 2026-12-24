export const GET = ({ site }: { site: URL }) => new Response(`User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${new URL('sitemap-index.xml', site)}\n`);
