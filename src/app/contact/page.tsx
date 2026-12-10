import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact the editorial team at ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-5 text-sm leading-relaxed text-[#2c384b]">
        <h1 className="text-3xl font-bold text-[#182232]">Contact {SITE_DOMAIN}</h1>
        <p>
          Have a question about a custom quilt backing layout, noticed a specification update on a wide-back fabric or rotary cutter, or want to reach the publisher?
        </p>
        <div className="rounded-2xl bg-[#faf7f2] border border-[#e4dbcd] p-6 space-y-2">
          <p><strong>Publisher:</strong> {LEGAL_OWNER.name}</p>
          <p><strong>Location:</strong> {LEGAL_OWNER.location}</p>
          <p>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-semibold text-[#c85a32] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
        <p>
          For immediate yardage calculations, seam orientation advice, or tool recommendations, you can also use the <strong>Ask Quilting AI</strong> chat button in the bottom-right corner of any page.
        </p>
      </div>
    </div>
  );
}
