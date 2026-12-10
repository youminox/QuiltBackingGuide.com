import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy explaining how ${SITE_DOMAIN} handles cookies, analytics, advertising, and AI chat interactions.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <div className="rounded-3xl border border-[#e4dbcd] bg-white p-6 sm:p-10 shadow-sm space-y-5 text-sm leading-relaxed text-[#2c384b]">
        <h1 className="text-3xl font-bold text-[#182232]">Privacy Policy</h1>
        <p>
          This Privacy Policy governs the manner in which <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong> (domiciled in <strong>{LEGAL_OWNER.location}</strong>), collects, uses, and protects information from visitors.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">1. Calculator &amp; Browsing Data</h2>
        <p>
          All quilt backing calculations run directly in your browser. We detect your general timezone/locale locally in your browser solely to route Amazon links to the most relevant storefront (Amazon.com or Amazon.es).
        </p>
        <h2 className="text-xl font-bold text-[#182232]">2. Online AI Chat Assistant</h2>
        <p>
          When you voluntarily submit questions through the {SITE_DOMAIN} AI chat widget, your conversation messages and an anonymous browser session identifier are stored securely so we can deliver quilting answers and improve support quality. Do not share sensitive personal or payment details in chat.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">3. Advertising &amp; Affiliate Partners</h2>
        <p>
          We use Google AdSense (Auto Ads) to display contextual advertisements and participate in the Amazon Associates Program. Third-party vendors, including Google, use cookies to serve ads based on prior visits to this or other websites. You may opt out of personalized advertising via Google Ads Settings.
        </p>
        <h2 className="text-xl font-bold text-[#182232]">4. Contact &amp; Data Requests</h2>
        <p>
          To request deletion of chat records or ask privacy questions, email{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline text-[#c85a32]">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
