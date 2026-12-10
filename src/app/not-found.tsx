import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#c85a32]">
        404 · Pattern Not Found
      </p>
      <h1 className="mt-3 text-4xl font-bold text-[#182232]">
        We couldn&apos;t find that quilt backing page
      </h1>
      <p className="mt-4 text-base text-[#435066]">
        Jump back to our interactive Quilt Backing Yardage Calculator or browse all 9 topic hubs.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/#calculator"
          className="rounded-xl bg-[#182232] px-6 py-3 text-sm font-semibold text-white hover:bg-[#c85a32] transition-colors"
        >
          Open Yardage Calculator
        </Link>
        <Link
          href="/#clusters"
          className="rounded-xl border border-[#e4dbcd] bg-white px-6 py-3 text-sm font-semibold text-[#182232] hover:border-[#c85a32]"
        >
          Browse All Topic Hubs
        </Link>
      </div>
    </div>
  );
}
