import Link from "next/link";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { type ArticleData, type ArticleIndexEntry } from "@/lib/articles";
import { getContextualProductsForCluster } from "@/lib/amazon";
import { getClusterById, SITE_NAME, SITE_URL } from "@/lib/site";

interface InformationalTemplateProps {
  article: ArticleData;
  related: ArticleIndexEntry[];
}

export default function InformationalTemplate({
  article,
  related,
}: InformationalTemplateProps) {
  const cluster = getClusterById(article.cluster);
  const products = getContextualProductsForCluster(article.cluster, 2);
  const canonicalUrl = `${SITE_URL}/${article.slug}`;

  const relatedTransactional = related.filter((r) => r.type === "transactional");
  const relatedInformational = related.filter((r) => r.type === "informational");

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
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    wordCount: article.wordCount,
    inLanguage: "en-US",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    author: {
      "@type": "Organization",
      name: `${SITE_NAME} Editorial & Textile Math Team`,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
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
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={[breadcrumbSchema, articleSchema, faqSchema]} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          ...(cluster
            ? [{ label: cluster.shortName, href: `/category/${cluster.id}` }]
            : []),
          { label: article.title },
        ]}
      />

      {/* Editorial Header (Strictly text/typographic — zero images on informational articles) */}
      <header className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-9 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {cluster && (
            <Link
              href={`/category/${cluster.id}`}
              className="rounded-full bg-[#f2ece1] px-3 py-1 uppercase tracking-wider text-[#c85a32] hover:bg-[#e4dbcd]"
            >
              {cluster.shortName}
            </Link>
          )}
          <span className="text-[#435066]">{article.readTime}</span>
          <span aria-hidden="true" className="text-[#d6c9b4]">
            ·
          </span>
          <time dateTime={article.updatedAt} className="text-[#435066]">
            Updated {article.updatedAt}
          </time>
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight text-[#182232] sm:text-4xl">
          {article.title}
        </h1>

        <p className="mt-4 text-xs text-[#435066]">
          Reviewed by{" "}
          <Link href="/about" className="font-semibold text-[#182232] underline hover:text-[#c85a32]">
            QuiltBackingGuide Editorial &amp; Textile Math Team
          </Link>{" "}
          · Contains Amazon affiliate recommendations (
          <Link href="/affiliate-disclosure" className="underline hover:text-[#c85a32]">
            disclosure
          </Link>
          ).
        </p>

        {/* Direct Answer Box (50-60 words optimized for Featured Snippets & AI Overviews) */}
        <div className="mt-6 rounded-2xl border-l-4 border-[#2a6a54] bg-[#f4faf7] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
            Quick Answer
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#182232] sm:text-base">
            {article.directAnswer}
          </p>
        </div>
      </header>

      {/* Jump-Link Table of Contents */}
      <nav
        aria-label="Table of contents"
        className="mt-7 rounded-2xl border border-[#e4dbcd] bg-[#f2ece1]/60 p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#182232]">
          In This Guide
        </p>
        <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <li>
            <a href="#reference-table" className="text-[#435066] hover:text-[#c85a32] hover:underline">
              1. Quick Calculation &amp; Reference Table
            </a>
          </li>
          {article.sections.map((sec, idx) => (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                className="text-[#435066] hover:text-[#c85a32] hover:underline"
              >
                {idx + 2}. {sec.heading}
              </a>
            </li>
          ))}
          <li>
            <a href="#faq" className="text-[#435066] hover:text-[#c85a32] hover:underline">
              {article.sections.length + 2}. Frequently Asked Questions
            </a>
          </li>
        </ol>
      </nav>

      {/* Reference HTML Data Table */}
      <section id="reference-table" className="mt-8 scroll-mt-24">
        <h2 className="text-2xl font-bold text-[#182232]">
          {article.comparisonTable.caption}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e4dbcd] bg-white shadow-sm">
          <table className="min-w-full divide-y divide-[#e4dbcd] text-left text-sm">
            <thead className="bg-[#182232] text-white">
              <tr>
                {article.comparisonTable.headers.map((h, i) => (
                  <th key={i} scope="col" className="px-4 py-3 font-semibold text-xs uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0e9dc]">
              {article.comparisonTable.rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-[#faf7f2]" : "bg-white"}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 ${cIdx === 0 ? "font-semibold text-[#182232]" : "text-[#435066]"}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Calculator Banner */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4dbcd] bg-[#182232] px-6 py-4 text-white">
        <div>
          <p className="text-sm font-bold text-[#f3c98b]">
            Need exact cut diagrams for your custom quilt top?
          </p>
          <p className="text-xs text-[#cbd5e1]">
            Compare 108&Prime; wide backing vs. 44&Prime; pieced cotton with longarm overage and leftover binding math.
          </p>
        </div>
        <Link
          href="/#calculator"
          className="shrink-0 rounded-xl bg-[#c85a32] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a54623] transition-colors"
        >
          Open Backing Calculator →
        </Link>
      </div>

      {/* Main Article Body Sections */}
      <div className="mt-8 space-y-9">
        {article.sections.map((sec, idx) => (
          <section key={sec.id} id={sec.id} className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-[#182232]">{sec.heading}</h2>
            <div className="mt-3 space-y-4 text-base leading-relaxed text-[#2c384b]">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="mt-4 space-y-2 rounded-2xl border border-[#e4dbcd] bg-white p-5 text-sm text-[#182232]">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#c85a32]" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {sec.subheading && sec.subParagraph && (
              <div className="mt-5 rounded-xl bg-[#f2ece1]/70 p-4">
                <h3 className="text-lg font-bold text-[#182232]">{sec.subheading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2c384b]">
                  {sec.subParagraph}
                </p>
              </div>
            )}

            {/* Inject Contextual Amazon Card after section 2 */}
            {idx === 1 && (
              <AmazonAffiliateBox
                products={products}
                heading={`Recommended Supplies for ${cluster ? cluster.shortName : "Quilt Backing"}`}
                customFocusQuery={article.amazonProductFocus}
              />
            )}
          </section>
        ))}
      </div>

      {/* FAQs */}
      <section id="faq" className="mt-10 scroll-mt-24 rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-[#182232]">
          Frequently Asked Questions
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

      {/* Cluster Interlinking (Transactional Buyer Guides + Related Informational Guides) */}
      <section className="mt-10 space-y-6">
        {relatedTransactional.length > 0 && (
          <div className="rounded-2xl border border-[#e4dbcd] bg-[#fff8f5] p-6">
            <h2 className="text-lg font-bold text-[#182232]">
              Related Product Comparisons &amp; Buyer&apos;s Guides
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {relatedTransactional.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="rounded-xl border border-[#eadbd2] bg-white p-4 hover:border-[#c85a32] transition-colors"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#c85a32]">
                    Buyer&apos;s Guide
                  </span>
                  <p className="mt-1 text-sm font-bold text-[#182232]">{item.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {relatedInformational.length > 0 && (
          <div className="rounded-2xl border border-[#e4dbcd] bg-white p-6">
            <h2 className="text-lg font-bold text-[#182232]">
              Continue Reading in {cluster ? cluster.name : "Quilt Backing Guides"}
            </h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 text-sm">
              {relatedInformational.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${item.slug}`}
                    className="block rounded-lg bg-[#faf7f2] px-3.5 py-2.5 font-medium text-[#182232] hover:text-[#c85a32] hover:bg-[#f2ece1] transition-colors"
                  >
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </article>
  );
}
