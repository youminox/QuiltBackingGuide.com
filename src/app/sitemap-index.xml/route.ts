import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const now = new Date().toISOString();
  const sitemaps = [
    `${SITE_URL}/sitemaps/core.xml`,
    `${SITE_URL}/sitemaps/transactional.xml`,
    `${SITE_URL}/sitemaps/informational-1.xml`,
    `${SITE_URL}/sitemaps/informational-2.xml`,
    `${SITE_URL}/sitemaps/informational-3.xml`,
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
