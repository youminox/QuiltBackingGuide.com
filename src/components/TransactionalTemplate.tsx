"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import { type ArticleData, type ArticleIndexEntry } from "@/lib/articles";
import {
  type AmazonStoreRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import { getClusterById, SITE_NAME, SITE_URL } from "@/lib/site";

interface TransactionalTemplateProps {
  article: ArticleData;
  related: ArticleIndexEntry[];
}

export default function TransactionalTemplate({
  article,
  related,
}: TransactionalTemplateProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const cluster = getClusterById(article.cluster);
  const canonicalUrl = `${SITE_URL}/${article.slug}`;
  const products = article.products || [];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      ...(cluster
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: cluster.name,
              item: `${SITE_URL}/category/${cluster.id}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: cluster ? 3 : 2,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    image: article.image ? `${SITE_URL}${article.image}` : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    wordCount: article.wordCount,
    inLanguage: "en-US",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    author: {
      "@type": "Organization",
      name: `${SITE_NAME} Testing & Editorial Team`,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: article.title,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: products.length,
    itemListElement: products.map((p) => ({
      "@type": "ListItem",
      position: p.rank,
      name: p.name,
      url: `${canonicalUrl}#pick-${p.rank}`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={[breadcrumbSchema, articleSchema, itemListSchema, faqSchema]} />

      {/* Top Affiliate Transparency Notice */}
      <div className="mb-4 rounded-xl border border-[#e4dbcd] bg-[#f2ece1]/80 px-4 py-2.5 text-xs text-[#435066] flex flex-wrap items-center justify-between gap-2">
        <p>
          <strong>Affiliate Disclosure:</strong> When you purchase through links on {SITE_NAME}, we may earn an Amazon Associate commission at no additional cost to you.{" "}
          <Link href="/affiliate-disclosure" className="underline text-[#182232]">
            Learn how we evaluate gear
          </Link>
          .
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`rounded px-2 py-0.5 font-semibold ${
              region === "US" ? "bg-[#182232] text-white" : "bg-white text-[#435066]"
            }`}
          >
            US
          </button>
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`rounded px-2 py-0.5 font-semibold ${
              region === "ES" ? "bg-[#182232] text-white" : "bg-white text-[#435066]"
            }`}
          >
            ES/EU
          </button>
        </div>
      </div>

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          ...(cluster
            ? [{ label: cluster.shortName, href: `/category/${cluster.id}` }]
            : []),
          { label: article.title },
        ]}
      />

      {/* Above-the-Fold Hero + Realistic WebP (< 100 KB) Image */}
      <header className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[#c85a32]/10 px-3 py-1 uppercase tracking-wider text-[#c85a32]">
                Buyer&apos;s Guide &amp; Comparison
              </span>
              {cluster && (
                <Link
                  href={`/category/${cluster.id}`}
                  className="text-[#435066] hover:text-[#c85a32]"
                >
                  {cluster.shortName}
                </Link>
              )}
              <span className="text-[#435066]">· Updated {article.updatedAt}</span>
            </div>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-[#182232] sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#2c384b] sm:text-base">
              {article.directAnswer}
            </p>
            <p className="mt-4 text-xs text-[#435066]">
              Evaluated by{" "}
              <Link href="/about#methodology" className="font-semibold text-[#182232] underline">
                QuiltBackingGuide Testing Team
              </Link>{" "}
              · {article.readTime}
            </p>
          </div>

          {article.image && (
            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-2xl border border-[#e4dbcd] bg-[#faf7f2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width={article.imageWidth || 800}
                  height={article.imageHeight || 533}
                  fetchPriority="high"
                  className="h-auto w-full object-cover"
                />
              </figure>
            </div>
          )}
        </div>
      </header>

      {/* Above-the-Fold Quick Comparison Table */}
      <section id="comparison-table" className="mt-8 scroll-mt-24">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#182232]">
            Quick Side-by-Side Comparison
          </h2>
          <span className="text-xs font-medium text-[#435066]">
            {products.length} Tested Picks
          </span>
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e4dbcd] bg-white shadow-sm">
          <table className="min-w-full divide-y divide-[#e4dbcd] text-left text-sm">
            <thead className="bg-[#182232] text-white">
              <tr>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                  Pick
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                  Best For
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                  Key Spec
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                  Typical Price
                </th>
                <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                  Store
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e9dc]">
              {products.map((p, idx) => (
                <tr key={p.rank} className={idx % 2 === 1 ? "bg-[#faf7f2]" : "bg-white"}>
                  <td className="px-4 py-3.5">
                    <span className="block text-[11px] font-bold uppercase text-[#c85a32]">
                      #{p.rank} · {p.badge}
                    </span>
                    <a
                      href={`#pick-${p.rank}`}
                      className="font-bold text-[#182232] hover:text-[#c85a32]"
                    >
                      {p.name}
                    </a>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#435066]">{p.bestFor}</td>
                  <td className="px-4 py-3.5 text-xs text-[#182232]">{p.specs[0]}</td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#182232]">
                    {p.priceRange}
                  </td>
                  <td className="px-4 py-3.5">
                    <a
                      href={buildAmazonSearchUrl(p.queryUS, region, p.queryES)}
                      target="_blank"
                      rel="nofollow sponsored"
                      className="inline-flex items-center whitespace-nowrap rounded-lg bg-[#c85a32] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#a54623] transition-colors"
                    >
                      Check Price ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Jump-Link TOC */}
      <nav
        aria-label="Table of contents"
        className="mt-7 rounded-2xl border border-[#e4dbcd] bg-[#f2ece1]/60 p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#182232]">
          Jump To Section
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          {products.map((p) => (
            <a
              key={p.rank}
              href={`#pick-${p.rank}`}
              className="rounded-full bg-white px-3 py-1.5 text-[#182232] border border-[#e4dbcd] hover:border-[#c85a32] hover:text-[#c85a32]"
            >
              #{p.rank} {p.badge}
            </a>
          ))}
          <a
            href="#buyers-guide"
            className="rounded-full bg-white px-3 py-1.5 text-[#182232] border border-[#e4dbcd] hover:border-[#c85a32]"
          >
            Buying Criteria
          </a>
          <a
            href="#faq"
            className="rounded-full bg-white px-3 py-1.5 text-[#182232] border border-[#e4dbcd] hover:border-[#c85a32]"
          >
            FAQs
          </a>
        </div>
      </nav>

      {/* Detailed Product Reviews */}
      <section className="mt-9 space-y-7">
        <h2 className="text-2xl font-bold text-[#182232]">
          In-Depth Product Analysis
        </h2>

        {products.map((p) => (
          <div
            key={p.rank}
            id={`pick-${p.rank}`}
            className="scroll-mt-24 rounded-3xl border border-[#e4dbcd] bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0e9dc] pb-4">
              <div>
                <span className="inline-block rounded-full bg-[#2a6a54]/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
                  #{p.rank} · {p.badge}
                </span>
                <h3 className="mt-2 text-xl font-bold text-[#182232] sm:text-2xl">
                  {p.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#435066]">
                  <strong>Ideal for:</strong> {p.bestFor} · <strong>Typical Range:</strong> {p.priceRange}
                </p>
              </div>
              <a
                href={buildAmazonSearchUrl(p.queryUS, region, p.queryES)}
                target="_blank"
                rel="nofollow sponsored"
                className="shrink-0 rounded-xl bg-[#c85a32] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#a54623] transition-colors"
              >
                Check Price on {region === "ES" ? "Amazon.es" : "Amazon.com"} ↗
              </a>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {p.specs.map((spec, sIdx) => (
                <span
                  key={sIdx}
                  className="rounded-lg bg-[#faf7f2] border border-[#e4dbcd] px-2.5 py-1 text-xs font-medium text-[#182232]"
                >
                  {spec}
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#2c384b] sm:text-base">
              {p.analysis}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f4faf7] border border-[#dce6e1] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
                  What Stands Out (Pros)
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#182232]">
                  {p.pros.map((pro, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#2a6a54] font-bold">+</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#fff8f5] border border-[#eadbd2] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#c85a32]">
                  Trade-Offs to Watch (Cons)
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#182232]">
                  {p.cons.map((con, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#c85a32] font-bold">−</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Buyer's Guide Section */}
      {article.buyersGuide && (
        <section
          id="buyers-guide"
          className="mt-10 scroll-mt-24 rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8"
        >
          <h2 className="text-2xl font-bold text-[#182232]">
            {article.buyersGuide.heading}
          </h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-[#2c384b]">
            {article.buyersGuide.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {article.buyersGuide.checklist.length > 0 && (
            <ul className="mt-5 space-y-2 rounded-2xl bg-[#faf7f2] p-5 text-sm text-[#182232] border border-[#e4dbcd]">
              {article.buyersGuide.checklist.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#2a6a54] font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Additional Technical Sections if present */}
      {article.sections && article.sections.length > 0 && (
        <div className="mt-8 space-y-6">
          {article.sections.map((sec) => (
            <section
              key={sec.id}
              id={sec.id}
              className="rounded-2xl border border-[#e4dbcd] bg-white p-6"
            >
              <h2 className="text-xl font-bold text-[#182232]">{sec.heading}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#2c384b] sm:text-base">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Commercial FAQs */}
      <section
        id="faq"
        className="mt-10 scroll-mt-24 rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8"
      >
        <h2 className="text-2xl font-bold text-[#182232]">
          Buying &amp; Sizing Questions
        </h2>
        <div className="mt-5 divide-y divide-[#f0e9dc]">
          {article.faqs.map((faq, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-base font-bold text-[#182232]">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#435066]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Cluster Pages */}
      {related.length > 0 && (
        <section className="mt-10 rounded-2xl border border-[#e4dbcd] bg-white p-6">
          <h2 className="text-lg font-bold text-[#182232]">
            Related Guides &amp; Comparisons
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 6).map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="rounded-xl border border-[#e9e1d4] bg-[#faf7f2] p-4 hover:border-[#c85a32] transition-colors"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2a6a54]">
                  {item.type === "transactional" ? "Buyer's Guide" : "How-To Guide"}
                </span>
                <p className="mt-1 text-sm font-bold text-[#182232]">{item.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
