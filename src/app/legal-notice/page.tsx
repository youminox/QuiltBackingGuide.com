import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal Notice",
  description: `Legal ownership and publisher identification for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice` },
};

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Legal Notice" }]} />
      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-5 text-sm leading-relaxed text-[#2c384b]">
        <h1 className="text-3xl font-bold text-[#182232]">Legal Notice</h1>
        <p>
          In compliance with international digital publishing transparency standards, the owner and operator of <strong>{SITE_DOMAIN}</strong> is:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li><strong>Owner / Publisher:</strong> {LEGAL_OWNER.name}</li>
          <li><strong>Domicile:</strong> {LEGAL_OWNER.location}</li>
          <li><strong>Contact Email:</strong> <a href={`mailto:${LEGAL_OWNER.email}`} className="underline text-[#c85a32]">{LEGAL_OWNER.email}</a></li>
          <li><strong>Domain:</strong> {SITE_URL}</li>
        </ul>
        <p>
          All trademarks, fabric mill names, and tool brand names referenced in product comparisons (including Moda, Robert Kaufman, OLFA, Fiskars, Creative Grids, Martelli, and Amazon) remain the property of their respective trademark holders.
        </p>
      </div>
    </div>
  );
}
