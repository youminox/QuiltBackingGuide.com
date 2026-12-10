import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing access to calculators, guides, and content on ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service` },
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]} />
      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-5 text-sm leading-relaxed text-[#2c384b]">
        <h1 className="text-3xl font-bold text-[#182232]">Terms of Service</h1>
        <p>
          By accessing <strong>{SITE_DOMAIN}</strong>, operated by <strong>{LEGAL_OWNER.name}</strong> ({LEGAL_OWNER.location}), you agree to these Terms of Service.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">1. Informational &amp; Estimating Purpose</h2>
        <p>
          All backing yardage formulas, seam cut blueprints, and cost comparisons are provided for informational and planning purposes. Actual fabric bolt widths, shrinkage rates after pre-washing, and individual longarm quilter loading requirements can vary. Always confirm exact overage margins with your longarmer and verify actual bolt width before cutting fabric.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">2. Intellectual Property</h2>
        <p>
          All original text, calculator logic, SVG diagrams, and editorial comparisons published on {SITE_DOMAIN} are the property of {LEGAL_OWNER.name} and may not be scraped, republished, or redistributed without written permission.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">3. External Links</h2>
        <p>
          {SITE_DOMAIN} links to third-party merchants including Amazon.com and Amazon.es. We are not responsible for merchant pricing, shipping, warranties, or return policies.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">4. Contact</h2>
        <p>
          Questions regarding these Terms should be sent to{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline text-[#c85a32]">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
