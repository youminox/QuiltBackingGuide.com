"use client";

import Link from "next/link";
import { useState } from "react";
import { CLUSTERS, SITE_NAME } from "@/lib/site";
import { triggerOpenChat } from "@/lib/chat-constants";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4dbcd] bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#182232] text-sm font-bold text-[#faf7f2] shadow-sm transition-transform group-hover:scale-105">
            QB
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-bold tracking-tight text-[#182232]">
              {SITE_NAME}
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-wider text-[#c85a32] sm:block">
              Yardage · Seams · Cost
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 md:flex">
          <Link
            href="/#calculator"
            className="text-sm font-semibold text-[#182232] hover:text-[#c85a32] transition-colors"
          >
            Calculator
          </Link>
          <Link
            href="/#reviews"
            className="text-sm font-semibold text-[#182232] hover:text-[#c85a32] transition-colors"
          >
            Buyer&apos;s Guides
          </Link>
          <Link
            href="/#clusters"
            className="text-sm font-semibold text-[#182232] hover:text-[#c85a32] transition-colors"
          >
            All Topics
          </Link>
          <Link
            href="/about"
            className="text-sm font-semibold text-[#435066] hover:text-[#c85a32] transition-colors"
          >
            Methodology
          </Link>
          <button
            type="button"
            onClick={() => triggerOpenChat("Help me compare 108-inch wide backing vs 44-inch pieced cotton for my quilt.")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#182232] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c85a32]"
          >
            <span aria-hidden="true">💬</span>
            <span>Ask Quilting AI</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#e4dbcd] bg-white px-3 py-2 text-sm font-semibold text-[#182232] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[#e4dbcd] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-[#182232]">
            <Link href="/#calculator" onClick={() => setMenuOpen(false)}>
              Backing Yardage Calculator
            </Link>
            <Link href="/#reviews" onClick={() => setMenuOpen(false)}>
              Product Reviews &amp; Comparisons
            </Link>
            <Link href="/about" onClick={() => setMenuOpen(false)}>
              About &amp; Methodology
            </Link>
            <div className="mt-1 border-t border-[#f0e9dc] pt-3">
              <p className="mb-2 text-xs uppercase tracking-wider text-[#435066]">
                Topic Hubs
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                {CLUSTERS.map((c) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md bg-[#faf7f2] px-2.5 py-1.5 text-[#182232] hover:text-[#c85a32]"
                  >
                    {c.shortName}
                  </Link>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                triggerOpenChat();
              }}
              className="mt-2 rounded-lg bg-[#182232] py-2.5 text-center text-xs font-semibold text-white"
            >
              💬 Ask Quilting AI Assistant
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
