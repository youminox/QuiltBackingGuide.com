import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us & Editorial Methodology",
  description: `Learn how ${SITE_DOMAIN} calculates quilt backing yardage, evaluates 108-inch wide backs, rulers, cutting mats, and rotary cutters, and maintains editorial independence.`,
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About & Methodology" }]} />

      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-6">
        <h1 className="text-3xl font-bold text-[#182232] sm:text-4xl">
          About {SITE_NAME} &amp; Our Quilting Math Methodology
        </h1>
        <p className="text-base leading-relaxed text-[#2c384b]">
          <strong>{SITE_DOMAIN}</strong> is an independent textile engineering and quilting resource built to eliminate backing yardage guesswork. Whether you are sending a king-size patchwork top to a longarm quilter or basting a baby throw on your dining table, our calculators and guides translate fabric bolt geometry into clear cut diagrams and honest cost comparisons.
        </p>

        <section id="methodology" className="scroll-mt-24 pt-2 space-y-3">
          <h2 className="text-2xl font-bold text-[#182232]">
            How We Calculate Yardage &amp; Evaluate Products
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-sm leading-relaxed text-[#2c384b]">
            <li>
              <strong>Real-World Usable Widths:</strong> Rather than assuming full 44&Prime; or 108&Prime; bolt labels are 100% sewable, our formulas deduct selvage borders (1.5&Prime; to 2&Prime;) and account for 1/2-inch pressed-open backing seams.
            </li>
            <li>
              <strong>Longarm Overage Discipline:</strong> Every size guide and calculator preset defaults to the industry-standard 4 inches of extra backing on all four sides (+8&Prime; total width and length), with instant toggles for 2&Prime; domestic basting or 5&Prime;–6&Prime; high-loft custom quilting.
            </li>
            <li>
              <strong>Independent Gear Comparisons:</strong> Our 50 commercial buyer&apos;s guides evaluate wide-back cotton sateen, flannel, minky, acrylic rulers, self-healing cutting mats, and 45mm/60mm rotary cutters based on weave stability, shrinkage behavior, non-slip grip, PVC ply recovery, and SKS-7/titanium blade longevity.
            </li>
            <li>
              <strong>Transparent Monetization:</strong> We participate in the Amazon Services LLC Associates Program. Affiliate commissions never influence our yardage formulas or product trade-off assessments. See our{" "}
              <Link href="/affiliate-disclosure" className="underline text-[#c85a32]">
                Amazon Affiliate Disclosure
              </Link>
              .
            </li>
          </ul>
        </section>

        <section className="rounded-2xl bg-[#faf7f2] border border-[#e4dbcd] p-5 text-sm text-[#2c384b]">
          <h2 className="text-lg font-bold text-[#182232]">Ownership &amp; Contact</h2>
          <p className="mt-2">
            {SITE_DOMAIN} is owned and operated by <strong>{LEGAL_OWNER.name}</strong>, domiciled in{" "}
            <strong>{LEGAL_OWNER.location}</strong>. For editorial inquiries, corrections, or technical feedback, email{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#c85a32] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
