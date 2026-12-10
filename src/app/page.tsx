import type { Metadata } from "next";
import Link from "next/link";
import QuiltBackingCalculator from "@/components/QuiltBackingCalculator";
import SplitHeading from "@/components/SplitHeading";
import { JsonLd } from "@/components/Breadcrumbs";
import { getFeaturedTransactionalArticles, getAllArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE_NAME} — Quilt Backing Yardage Calculator, Seam Cuts & Wide-Back Guides`,
  description:
    "Calculate exact quilt backing yardage with longarm overage, compare 108-inch wide backing vs. 44-inch pieced cotton with scaled cut diagrams, and review rulers, mats, and rotary cutters.",
  alternates: { canonical: SITE_URL },
};

const SPEC_PILLS = [
  "108\" & 118\" Seamless Wide Backs",
  "4\" to 6\" Longarm Overage Math",
  "Horizontal vs. Vertical Seam Savings",
  "1/2\" Pressed-Open Backing Seams",
  "Leftover Trim → 2.5\" Binding Yield",
  "John Flynn Diagonal Backing Formula",
  "45mm vs. 60mm Rotary Cutters",
  "24x36 & 36x48 Self-Healing Mats",
];

const HOME_FAQS = [
  {
    q: "How much extra backing fabric does a longarm quilter require?",
    a: "Most professional longarmers require 4 inches of extra backing on all four sides—meaning +8 inches added to your quilt top width and +8 inches added to your quilt top length. High-loft batting or custom ruler work often requires 5 to 6 inches per side.",
  },
  {
    q: "When is 108-inch wide backing cheaper than piecing 44-inch quilting cotton?",
    a: "On full, queen, and king quilts, a 108-inch wide backing typically requires 3 to 3.5 yards with zero seams, whereas 44-inch cotton needs 7.5 to 9.5 yards across 2 or 3 pieced panels. Even at $18–$21 per yard, wide backing frequently costs $20 to $45 less overall and saves an hour of piecing.",
  },
  {
    q: "Should quilt backing seams run horizontally or vertically?",
    a: "Always compare both orientations in the calculator first—horizontal seams often save 1 to 2 yards on rectangular throw and queen quilts. However, many longarm quilters prefer horizontal seams so the seam runs parallel to the frame rollers and distributes bulk evenly.",
  },
  {
    q: "Why do I need to trim selvages off before piecing a quilt back?",
    a: "Selvage edges are woven tighter than the main cotton body and shrink at a different rate in the wash. Leaving selvages inside a backing seam causes puckering along the stitch line and can deflect longarm needles.",
  },
  {
    q: "Can I cut binding strips from leftover 108-inch wide backing trim?",
    a: "Yes. On a 60x72 throw or 90x108 queen quilt, trimming a 108-inch bolt leaves a continuous strip 8 to 36 inches wide along the length of the cut—frequently enough to slice all 2.5-inch binding strips for the entire quilt perimeter at zero extra fabric cost.",
  },
  {
    q: "What size rotary cutter and mat work best for squaring quilt backing?",
    a: "A 60mm ergonomic rotary cutter paired with a 24x36-inch or 36x48-inch self-healing cutting mat and a 6.5x24.5-inch non-slip acrylic ruler slices cleanly through 4 to 8 folded layers of 108-inch cotton or flannel without shifting.",
  },
];

export default function HomePage() {
  const featuredTransactional = getFeaturedTransactionalArticles(9);
  const allArticles = getAllArticleIndex();
  const totalArticles = allArticles.length;
  const totalTransactional = allArticles.filter((a) => a.type === "transactional").length;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_TAGLINE,
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    email: "info@charlielingan.com",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="quilt-grid-bg">
      <JsonLd data={[websiteSchema, orgSchema, faqSchema]} />

      {/* Hero + Interactive Calculator */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e4dbcd] bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#c85a32] shadow-xs">
            Precision Quilting Math &amp; Studio Gear Reviews
          </span>
          <SplitHeading
            as="h1"
            className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-[3.35rem]"
          >
            Calculate Exact Quilt Backing Yardage, Seams &amp; True Fabric Cost
          </SplitHeading>
          <p className="mt-4 text-base leading-relaxed text-[#435066] sm:text-lg">
            Enter your quilt top dimensions and longarm overage margin to compare{" "}
            <strong className="text-[#182232]">108&Prime; extra-wide backing</strong> against{" "}
            <strong className="text-[#182232]">pieced 44&Prime; cotton</strong>—complete with scaled cutting blueprints, leftover binding yield, and dollar savings.
          </p>
        </div>

        <QuiltBackingCalculator />
      </section>

      {/* Scrolling Technical Spec Strip (elevated prunex1 marquee) */}
      <div className="overflow-hidden border-y border-[#e4dbcd] bg-[#182232] py-3.5 text-[#faf7f2]">
        <div className="animate-qbg-marquee flex items-center gap-8">
          {[...SPEC_PILLS, ...SPEC_PILLS].map((pill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 whitespace-nowrap text-xs font-semibold uppercase tracking-wider"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#c85a32]" aria-hidden="true" />
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Featured Transactional Buyer's Guides WITH Real WebP (< 100 KB) Photos */}
      <section
        id="reviews"
        data-reveal
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#c85a32]">
              Tested Gear &amp; Fabric Comparisons
            </span>
            <SplitHeading as="h2" className="mt-1 text-3xl font-bold sm:text-4xl">
              Featured Wide-Back Fabric &amp; Cutting Tool Reviews
            </SplitHeading>
            <p className="mt-2 max-w-2xl text-sm text-[#435066] sm:text-base">
              Hands-on comparisons of 108-inch cotton sateen wide backs, non-slip acrylic rulers, 24×36 and 36×48 self-healing mats, and 60mm rotary cutters.
            </p>
          </div>
          <Link
            href="/category/wide-back-fabrics"
            className="rounded-full border border-[#182232] px-5 py-2 text-xs font-bold text-[#182232] hover:bg-[#182232] hover:text-white transition-colors"
          >
            View All {totalTransactional || 50} Buyer&apos;s Guides →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTransactional.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4dbcd] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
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
                  <span className="inline-block rounded-full bg-[#2a6a54]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#2a6a54]">
                    Buyer&apos;s Guide
                  </span>
                  <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#182232] group-hover:text-[#c85a32] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#435066]">
                    {item.metaDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#c85a32]">
                  Read Full Comparison →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Visual Seam Orientation & Leftover Economy Counters (inspired by prunex1 metrics) */}
      <section data-reveal className="bg-[#182232] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#f3c98b]">
                Why Backing Math Matters
              </span>
              <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
                Stop Overbuying Yardage &amp; Turn Offcuts Into Free Binding
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1]">
                A single seam orientation mistake on a queen quilt can waste 2 full yards of quilting cotton. Our guides break down exact longarm tolerances, horizontal vs. vertical layouts, John Flynn diagonal piecing, and leftover binding math.
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center rounded-xl bg-[#c85a32] px-5 py-3 text-xs font-bold text-white hover:bg-[#a54623] transition-colors"
              >
                Read Our Editorial &amp; Math Methodology →
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p
                  data-counter="108"
                  data-suffix="&quot;"
                  className="font-serif text-4xl font-bold text-[#f3c98b]"
                >
                  108&Prime;
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Seamless Wide-Back Coverage
                </p>
                <p className="mt-1 text-xs text-[#cbd5e1]">
                  Covers baby through queen quilts in one continuous cut with zero backing seams to press.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p
                  data-counter="8"
                  data-prefix="+"
                  data-suffix="&quot;"
                  className="font-serif text-4xl font-bold text-[#6ee7b7]"
                >
                  +8&Prime;
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Standard Longarm Buffer
                </p>
                <p className="mt-1 text-xs text-[#cbd5e1]">
                  4 inches per side on top, bottom, left, and right keeps clamps and leaders securely gripped.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p
                  data-counter="35"
                  data-suffix="%"
                  className="font-serif text-4xl font-bold text-[#f9a8d4]"
                >
                  35%
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Potential Diagonal / Seam Savings
                </p>
                <p className="mt-1 text-xs text-[#cbd5e1]">
                  Switching from vertical to horizontal or diagonal seams eliminates wasted panel drops.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p
                  data-counter={String(totalArticles || 1550)}
                  className="font-serif text-4xl font-bold text-white"
                >
                  {(totalArticles || 1550).toLocaleString("en-US")}
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Dedicated Quilting Guides &amp; Reviews
                </p>
                <p className="mt-1 text-xs text-[#cbd5e1]">
                  Organized into 9 zero-overlap topic hubs with direct answers, tables, and gear picks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 9-Cluster Topic Hub Directory (Max 2 Clicks to All 1,550 Articles) */}
      <section
        id="clusters"
        data-reveal
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
            Complete Knowledge Library
          </span>
          <SplitHeading as="h2" className="mt-1 text-3xl font-bold sm:text-4xl">
            Explore All 9 Quilt Backing Topic Hubs
          </SplitHeading>
          <p className="mt-2 text-sm text-[#435066] sm:text-base">
            Every size calculation, seam orientation blueprint, leftover binding tutorial, and quilting tool review organized in clean topical silos.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUSTERS.map((cluster, idx) => (
            <Link
              key={cluster.id}
              href={`/category/${cluster.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#e4dbcd] bg-white p-6 shadow-sm transition-all hover:border-[#c85a32] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#c85a32]">Hub 0{idx + 1}</span>
                  <span className="rounded-full bg-[#f2ece1] px-2.5 py-0.5 text-[#435066]">
                    {cluster.transactionalTarget + cluster.informationalTarget} Guides
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-[#182232] group-hover:text-[#c85a32] transition-colors">
                  {cluster.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#435066]">
                  {cluster.description}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#f0e9dc] pt-3 text-xs font-semibold">
                <span className="text-[#2a6a54]">
                  {cluster.transactionalTarget} Reviews · {cluster.informationalTarget} Guides
                </span>
                <span className="text-[#182232] group-hover:text-[#c85a32]">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Home FAQs */}
      <section data-reveal className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm">
          <h2 className="text-2xl font-bold text-[#182232] sm:text-3xl">
            Quilt Backing Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-[#f0e9dc]">
            {HOME_FAQS.map((faq, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-bold text-[#182232]">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#435066]">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
