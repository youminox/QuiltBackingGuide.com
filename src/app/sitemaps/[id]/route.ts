import { NextResponse } from "next/server";
import { getAllArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    { id: "core.xml" },
    { id: "transactional.xml" },
    { id: "informational-1.xml" },
    { id: "informational-2.xml" },
    { id: "informational-3.xml" },
  ];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildUrlSet(entries: { loc: string; lastmod: string; priority: string }[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${escapeXml(e.loc)}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const now = new Date().toISOString();
  const all = getAllArticleIndex();

  let entries: { loc: string; lastmod: string; priority: string }[] = [];

  if (id === "core.xml") {
    entries = [
      { loc: SITE_URL, lastmod: now, priority: "1.0" },
      ...CLUSTERS.map((c) => ({
        loc: `${SITE_URL}/category/${c.id}`,
        lastmod: now,
        priority: "0.85",
      })),
      { loc: `${SITE_URL}/about`, lastmod: now, priority: "0.5" },
      { loc: `${SITE_URL}/affiliate-disclosure`, lastmod: now, priority: "0.3" },
      { loc: `${SITE_URL}/privacy-policy`, lastmod: now, priority: "0.3" },
      { loc: `${SITE_URL}/terms-of-service`, lastmod: now, priority: "0.3" },
      { loc: `${SITE_URL}/legal-notice`, lastmod: now, priority: "0.3" },
      { loc: `${SITE_URL}/contact`, lastmod: now, priority: "0.3" },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja`, lastmod: now, priority: "0.7" },
    ];
  } else if (id === "transactional.xml") {
    entries = all
      .filter((a) => a.type === "transactional")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}`,
        lastmod: a.updatedAt || now,
        priority: "0.85",
      }));
  } else if (id.startsWith("informational-")) {
    const pageNum = Number(id.replace("informational-", "").replace(".xml", "")) || 1;
    const info = all.filter((a) => a.type === "informational");
    const chunkSize = 500;
    const slice = info.slice((pageNum - 1) * chunkSize, pageNum * chunkSize);
    entries = slice.map((a) => ({
      loc: `${SITE_URL}/${a.slug}`,
      lastmod: a.updatedAt || now,
      priority: "0.75",
    }));
  }

  return new NextResponse(buildUrlSet(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
