import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getArticlesByCluster } from "@/lib/articles";
import { getContextualProductsForCluster } from "@/lib/amazon";
import { CLUSTERS, getClusterById, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};

  const canonical = `${SITE_URL}/category/${cluster.id}`;
  return {
    title: `${cluster.name} — Guides & Reviews`,
    description: cluster.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title: `${cluster.name} | ${SITE_NAME}`,
      description: cluster.description,
    },
  };
}

export default async function ClusterHubPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const { transactional, informational } = getArticlesByCluster(cluster.id);
  const products = getContextualProductsForCluster(cluster.id, 2);
  const canonical = `${SITE_URL}/category/${cluster.id}`;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: cluster.name, item: canonical },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cluster.name,
    description: cluster.description,
    url: canonical,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={[breadcrumbSchema, collectionSchema]} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: cluster.name },
        ]}
      />

      <header className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm">
        <span className="inline-block rounded-full bg-[#c85a32]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#c85a32]">
          Topic Hub · {transactional.length + informational.length} Published Guides
        </span>
        <h1 className="mt-3 text-3xl font-bold text-[#182232] sm:text-4xl">
          {cluster.name}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#435066]">
          {cluster.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/#calculator"
            className="rounded-xl bg-[#182232] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#c85a32] transition-colors"
          >
            Open Interactive Backing Calculator →
          </Link>
          <a
            href="#all-guides"
            className="rounded-xl border border-[#e4dbcd] bg-[#faf7f2] px-4 py-2.5 text-xs font-bold text-[#182232] hover:border-[#c85a32]"
          >
            Browse All {informational.length} Technical Guides
          </a>
        </div>
      </header>

      {/* Featured Transactional Buyer's Guides in this Cluster */}
      {transactional.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-[#182232]">
            Product Comparisons &amp; Buyer&apos;s Guides ({transactional.length})
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {transactional.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4dbcd] bg-white shadow-sm hover:border-[#c85a32] transition-all"
              >
                {item.image && (
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#f2ece1]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 800}
                      height={item.imageHeight || 533}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2a6a54]">
                      Buyer&apos;s Guide
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-[#182232] group-hover:text-[#c85a32]">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-[#435066]">
                      {item.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-bold text-[#c85a32]">
                    Read Comparison →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <AmazonAffiliateBox
        products={products}
        heading={`Top-Rated Gear for ${cluster.shortName}`}
      />

      {/* Complete Static HTML Crawlable Directory of All Informational Guides (0 Orphan Pages) */}
      <section id="all-guides" className="mt-12 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#182232]">
            All Technical &amp; Math Guides ({informational.length})
          </h2>
          <span className="text-xs text-[#435066]">
            Direct static links — 2 clicks from Home
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {informational.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className="rounded-xl border border-[#e4dbcd] bg-white p-4 hover:border-[#c85a32] hover:bg-[#faf7f2] transition-colors"
            >
              <h3 className="text-sm font-bold leading-snug text-[#182232]">
                {item.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-[#435066]">
                {item.metaDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sibling Clusters Navigation */}
      <section className="mt-14 rounded-2xl border border-[#e4dbcd] bg-white p-6">
        <h2 className="text-lg font-bold text-[#182232]">
          Explore Other Quilt Backing Hubs
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CLUSTERS.filter((c) => c.id !== cluster.id).map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.id}`}
              className="rounded-full border border-[#e4dbcd] bg-[#faf7f2] px-3.5 py-1.5 text-xs font-semibold text-[#182232] hover:border-[#c85a32] hover:text-[#c85a32]"
            >
              {c.shortName}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
