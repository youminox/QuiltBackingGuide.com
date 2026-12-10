"use client";

import { useEffect, useState } from "react";
import {
  type AmazonProductRecommendation,
  type AmazonStoreRegion,
  buildAmazonSearchUrl,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

interface AmazonAffiliateBoxProps {
  products: AmazonProductRecommendation[];
  heading?: string;
  customFocusQuery?: string;
}

export default function AmazonAffiliateBox({
  products,
  heading = "Recommended Quilting Backing & Cutting Essentials",
  customFocusQuery,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  return (
    <aside className="my-8 rounded-2xl border border-[#e4dbcd] bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e9dc] pb-3">
        <div>
          <span className="inline-block rounded-full bg-[#f2ece1] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#c85a32]">
            Editor&apos;s Gear Picks
          </span>
          <h3 className="mt-1 text-lg font-bold text-[#182232]">{heading}</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[#435066]">Store:</span>
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`rounded-md px-2 py-1 font-semibold transition-colors ${
              region === "US"
                ? "bg-[#182232] text-white"
                : "bg-[#f2ece1] text-[#435066] hover:bg-[#e4dbcd]"
            }`}
          >
            Amazon.com (US)
          </button>
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`rounded-md px-2 py-1 font-semibold transition-colors ${
              region === "ES"
                ? "bg-[#182232] text-white"
                : "bg-[#f2ece1] text-[#435066] hover:bg-[#e4dbcd]"
            }`}
          >
            Amazon.es (EU)
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {products.map((product) => {
          const href = buildAmazonUrl(product, region);
          return (
            <div
              key={product.id}
              className="flex flex-col justify-between rounded-xl border border-[#e9e1d4] bg-[#faf7f2] p-4"
            >
              <div>
                <span className="inline-block rounded bg-[#2a6a54]/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#2a6a54]">
                  {product.badge}
                </span>
                <h4 className="mt-2 text-base font-bold leading-snug text-[#182232]">
                  {product.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#435066]">
                  {product.subtitle}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[#182232]">
                  {product.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 text-[#c85a32]" aria-hidden="true">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[#e4dbcd]">
                <a
                  href={href}
                  target="_blank"
                  rel="nofollow sponsored"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#c85a32] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a54623]"
                >
                  <span>{product.ctaLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {customFocusQuery && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#182232] px-4 py-3 text-white">
          <p className="text-xs sm:text-sm">
            Looking specifically for <strong className="text-[#f3c98b]">{customFocusQuery}</strong>? Compare current bolt and tool prices directly.
          </p>
          <a
            href={buildAmazonSearchUrl(customFocusQuery, region)}
            target="_blank"
            rel="nofollow sponsored"
            className="shrink-0 rounded-lg bg-[#c85a32] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a54623] transition-colors"
          >
            Browse on {region === "ES" ? "Amazon.es" : "Amazon.com"} ↗
          </a>
        </div>
      )}

      <p className="mt-3 text-[11px] text-[#64748b]">
        Affiliate disclosure: As an Amazon Associate, QuiltBackingGuide.com earns from qualifying purchases at no extra cost to you.
      </p>
    </aside>
  );
}
