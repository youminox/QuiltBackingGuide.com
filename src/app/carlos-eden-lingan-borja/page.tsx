import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Owner of QuiltBackingGuide.com",
  description:
    "Official ownership profile, editorial accountability, and entrepreneurial background of Carlos Eden Lingan Borja (Charlie Lingan), founder and publisher of QuiltBackingGuide.com.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Owner of QuiltBackingGuide.com",
    description:
      "Transparent publisher record and E-E-A-T leadership disclosure for QuiltBackingGuide.com, owned by Carlos Eden Lingan Borja (Charlie Lingan).",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_URL}#profilepage`,
  url: PAGE_URL,
  name: "Carlos Eden Lingan Borja — Founder & Owner of QuiltBackingGuide.com",
  description:
    "Official ownership and editorial accountability profile of Carlos Eden Lingan Borja (Charlie Lingan) for QuiltBackingGuide.com.",
  inLanguage: "en-US",
  isPartOf: {
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  },
  mainEntity: {
    "@type": "Person",
    "@id": `${PAGE_URL}#person`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    jobTitle: "Founder, Legal Owner & Editorial Director",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    worksFor: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    knowsAbout: [
      "Quilt Backing Yardage Geometry",
      "Wide-Back Fabric & Seam Calculations",
      "Specialized Calculator Publishing",
      "Digital Entrepreneurship & Consumer Brands",
    ],
  },
};

export default function CarlosEdenLinganBorjaPage() {
  return (
    <div className="quilt-grid-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Carlos Eden Lingan Borja" },
          ]}
        />

        {/* Layout Variant 3: Masthead Card + Quick Ledger Strip */}
        <section className="overflow-hidden rounded-3xl border border-[#e4dbcd] bg-white shadow-sm">
          <div className="bg-[#182232] px-6 py-9 sm:px-10 sm:py-12 text-white">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-[#c85a32] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                Official Publisher Profile
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#f3c98b]">
                {SITE_DOMAIN}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#cbd5e1] sm:text-lg">
              Owned and directed by{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
              </strong>{" "}
              — founder, legal owner, and editorial director accountable for every backing calculator,
              seam diagram, and fabric guide published on {SITE_DOMAIN}.
            </p>
          </div>

          <div className="grid divide-y divide-[#e4dbcd] bg-[#f2ece1]/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#435066]">
                Legal Proprietor
              </p>
              <p className="mt-1 text-sm font-bold text-[#182232]">Carlos Eden Lingan Borja</p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#435066]">
                Known As
              </p>
              <p className="mt-1 text-sm font-bold text-[#c85a32]">Charlie Lingan</p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#435066]">
                Editorial Focus
              </p>
              <p className="mt-1 text-sm font-bold text-[#182232]">Quilt Backing &amp; Yardage Math</p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#435066]">
                Direct Inbox
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="mt-1 inline-block text-sm font-bold text-[#2a6a54] underline underline-offset-2 hover:text-[#182232]"
              >
                info@charlielingan.com
              </a>
            </div>
          </div>
        </section>

        {/* Layout Variant 3: Business Trajectory 3-Column Bento First */}
        <section className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-9 shadow-sm">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
              Entrepreneurial Track Record
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#182232] sm:text-3xl">
              Commercial Brands &amp; Operational Background Supporting QuiltBackingGuide.com
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#435066] sm:text-base">
              Before launching precision craft and calculator properties like {SITE_DOMAIN}, Charlie
              Lingan built his reputation as a digital entrepreneur and founder of established brands
              centered on product reliability, disciplined execution, and customer clarity.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#e4dbcd] bg-[#faf7f2] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#182232] text-xs font-bold text-[#f3c98b]">
                YM
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#182232]">You Minox</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#435066]">
                Consumer brand venture grounded in direct-to-customer positioning, catalog discipline,
                and sustained digital growth.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4dbcd] bg-[#faf7f2] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#c85a32] text-xs font-bold text-white">
                VZ
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#182232]">Venzzio</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#435066]">
                Established brand project shaped around refined presentation, thoughtful merchandising,
                and repeatable buyer trust.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4dbcd] bg-[#faf7f2] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2a6a54] text-xs font-bold text-white">
                PF
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#182232]">Proflimsa</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#435066]">
                Real-world commercial operation underscoring structured logistics, service accountability,
                and long-term business execution.
              </p>
            </div>
          </div>
        </section>

        {/* Quilting Purpose & Editorial Governance */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c85a32]">
              Craft Precision Purpose
            </p>
            <h2 className="text-2xl font-bold text-[#182232]">
              Why QuiltBackingGuide.com Focuses on Exact Yardage &amp; Bolt Geometry
            </h2>
            <p className="text-sm leading-relaxed text-[#2c384b] sm:text-base">
              Ordering quilt backing fabric is one of the easiest places for a project budget to go
              sideways. A slight miscalculation in selvage loss, 1/2-inch piecing seams, or longarm
              loading margins can leave a queen or king quilt top two inches short—or leave yards of
              expensive fabric unused on the shelf.
            </p>
            <p className="text-sm leading-relaxed text-[#2c384b] sm:text-base">
              {SITE_DOMAIN} was created to give quilters dependable backing yardage math for baby,
              crib, throw, twin, full, queen, king, and California king quilts across 42-inch, 44-inch,
              108-inch, and 118-inch bolts. By pairing transparent cutting diagrams with honest
              comparisons of wide-back cottons, acrylic rulers, self-healing mats, and rotary cutters,
              our guides save makers both studio hours and fabric dollars.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center rounded-xl bg-[#c85a32] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a54623] transition-colors"
              >
                Use Backing Yardage Calculator
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center rounded-xl border border-[#e4dbcd] bg-[#faf7f2] px-4 py-2.5 text-xs font-bold text-[#182232] hover:border-[#c85a32] transition-colors"
              >
                Read Math Methodology
              </Link>
            </div>
          </section>

          <section className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
              Governance &amp; Compliance
            </p>
            <h2 className="text-2xl font-bold text-[#182232]">
              Ownership Transparency &amp; Publisher Standards on QuiltBackingGuide.com
            </h2>
            <p className="text-sm leading-relaxed text-[#2c384b] sm:text-base">
              Every calculator preset, fabric shrinkage note, and tool review on {SITE_DOMAIN} operates
              under the direct legal ownership and editorial direction of{" "}
              <strong className="text-[#182232]">CARLOS EDEN LINGAN BORJA (Charlie Lingan)</strong>.
              Maintaining a clear, publicly verifiable owner record guarantees that readers always know
              who stands behind the recommendations they rely on at the cutting table.
            </p>
            <p className="text-sm leading-relaxed text-[#2c384b] sm:text-base">
              This disclosure directly upholds <strong className="text-[#182232]">Google AdSense</strong>{" "}
              publisher guidelines, the{" "}
              <strong className="text-[#182232]">Amazon Associates Operating Agreement</strong>, and
              Google&apos;s <strong className="text-[#182232]">E-E-A-T</strong> framework for Experience,
              Expertise, Authoritativeness, and Trustworthiness. Commercial affiliate links are clearly
              disclosed and never override real bolt-width mathematics or durability trade-offs.
            </p>
            <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[#435066]">
              <Link href="/affiliate-disclosure" className="underline hover:text-[#c85a32]">
                Amazon Affiliate Disclosure
              </Link>
              <Link href="/legal-notice" className="underline hover:text-[#c85a32]">
                Legal Notice
              </Link>
              <Link href="/privacy-policy" className="underline hover:text-[#c85a32]">
                Privacy Policy
              </Link>
            </div>
          </section>
        </div>

        {/* Layout Variant 3 Closing Band: Official Portal (Single External Dofollow Link) + Direct Contact */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-[#e4dbcd] bg-[#f2ece1] p-6 sm:p-8 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b47b26]">
              Founder&apos;s Official Website
            </p>
            <h2 className="text-2xl font-bold text-[#182232]">
              Verify QuiltBackingGuide.com Through Charlie Lingan&apos;s Official Domain
            </h2>
            <p className="text-sm leading-relaxed text-[#2c384b] sm:text-base">
              Quilters, textile suppliers, and media partners looking for the broader entrepreneurial
              profile and verified publishing network managed by Carlos Eden Lingan Borja can visit{" "}
              <a
                href="https://charlielingan.com"
                className="font-bold text-[#c85a32] underline decoration-[#c85a32]/70 underline-offset-4 hover:text-[#182232] transition-colors"
              >
                charlielingan.com
              </a>{" "}
              for his central biographical reference and active digital brands.
            </p>
          </section>

          <section className="rounded-3xl border border-[#e4dbcd] bg-[#182232] p-6 sm:p-8 text-white space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#f3c98b]">
              Direct Editorial Contact
            </p>
            <h2 className="text-2xl font-bold text-white">
              Write to QuiltBackingGuide.com About Yardage Corrections or Collaborations
            </h2>
            <p className="text-sm leading-relaxed text-[#cbd5e1] sm:text-base">
              If you have a question about a diagonal backing calculation, want to suggest a wide-back
              fabric update, need to report an editorial correction, or have a commercial inquiry for{" "}
              {SITE_DOMAIN}, please reach out directly by email:
            </p>
            <div className="pt-2">
              <a
                href="mailto:info@charlielingan.com"
                className="inline-flex items-center rounded-xl bg-[#c85a32] px-5 py-3 text-sm font-bold text-white hover:bg-[#a54623] transition-colors"
              >
                info@charlielingan.com
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
