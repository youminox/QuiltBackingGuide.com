import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AMAZON_TAG_ES, AMAZON_TAG_US } from "@/lib/amazon";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Official Amazon Associates affiliate disclosure for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure` },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Affiliate Disclosure" }]} />
      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-5 text-sm leading-relaxed text-[#2c384b]">
        <h1 className="text-3xl font-bold text-[#182232]">Amazon Affiliate Disclosure</h1>
        <p>
          <strong>{SITE_DOMAIN}</strong> is a participant in the Amazon Services LLC Associates Program and the Amazon EU Associates Programme, affiliate advertising programs designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com and Amazon.es.
        </p>
        <p className="rounded-xl bg-[#f4faf7] border border-[#dce6e1] p-4 font-semibold text-[#182232]">
          As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.
        </p>
        <p>
          Outbound product links to Amazon.com use our official tracking ID (<code>{AMAZON_TAG_US}</code>) and outbound links to Amazon.es use our official European tracking ID (<code>{AMAZON_TAG_ES}</code>). Every affiliate link is explicitly tagged with <code>rel=&quot;nofollow sponsored&quot;</code> in accordance with Google Search Essentials and FTC endorsement guidelines.
        </p>
        <p>
          Clicking an affiliate link never increases the price you pay on Amazon. Product prices, bolt availability, and specifications can change at any time on Amazon&apos;s marketplace.
        </p>
        <p>
          Site owner: <strong>{LEGAL_OWNER.name}</strong>, domiciled in <strong>{LEGAL_OWNER.location}</strong>. Questions may be directed to{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline text-[#c85a32]">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
