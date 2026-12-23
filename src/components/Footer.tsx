import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e4dbcd] bg-[#182232] text-[#e2e8f0]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#c85a32] text-sm font-bold text-white">
                QB
              </span>
              <span className="font-serif text-xl font-bold text-white">
                {SITE_NAME}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1]">
              Precision quilt backing yardage math, scaled horizontal vs. vertical cutting diagrams, leftover binding calculators, and independent comparisons of wide-back fabrics, acrylic rulers, self-healing mats, and rotary cutters.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#94a3b8]">
              Editorial &amp; publisher desk ({LEGAL_OWNER.location}). Contact:{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="underline hover:text-white"
              >
                {LEGAL_OWNER.email}
              </a>
            </p>
          </div>

          <div className="md:col-span-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#f3c98b]">
              Quilt Backing Topic Hubs
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/category/${c.id}`}
                    className="text-[#cbd5e1] hover:text-white transition-colors"
                  >
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#f3c98b]">
              Trust &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-[#cbd5e1] hover:text-white">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="text-[#cbd5e1] hover:text-white">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-[#cbd5e1] hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="text-[#cbd5e1] hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal-notice" className="text-[#cbd5e1] hover:text-white">
                  Legal Notice
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#cbd5e1] hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-[#94a3b8] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_DOMAIN} · This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja"
              className="font-semibold text-[#f3c98b] underline underline-offset-4 hover:text-white transition-colors"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>
            As an Amazon Associate, we earn from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}
