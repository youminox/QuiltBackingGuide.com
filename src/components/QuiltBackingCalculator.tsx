"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type AmazonStoreRegion,
  buildAmazonSearchUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

interface QuiltPreset {
  label: string;
  width: number;
  length: number;
}

const PRESETS: QuiltPreset[] = [
  { label: "Baby", width: 36, length: 52 },
  { label: "Crib", width: 45, length: 60 },
  { label: "Throw", width: 60, length: 72 },
  { label: "Twin", width: 70, length: 90 },
  { label: "Full", width: 84, length: 90 },
  { label: "Queen", width: 90, length: 108 },
  { label: "King", width: 108, length: 108 },
  { label: "Cal King", width: 104, length: 108 },
];

type SeamMode = "auto" | "horizontal" | "vertical";

function roundUpEighth(yards: number): number {
  return Math.ceil(yards * 8) / 8;
}

function roundUpQuarter(yards: number): number {
  return Math.ceil(yards * 4) / 4;
}

function formatYards(y: number): string {
  const whole = Math.floor(y);
  const rem = Math.round((y - whole) * 8);
  const fracMap: Record<number, string> = {
    0: "",
    1: " 1/8",
    2: " 1/4",
    3: " 3/8",
    4: " 1/2",
    5: " 5/8",
    6: " 3/4",
    7: " 7/8",
  };
  if (rem === 8) return `${whole + 1} yd`;
  if (whole === 0) return `${fracMap[rem].trim()} yd`;
  return `${whole}${fracMap[rem]} yd`;
}

export default function QuiltBackingCalculator() {
  const [topWidth, setTopWidth] = useState(90);
  const [topLength, setTopLength] = useState(108);
  const [overage, setOverage] = useState(4);
  const [wideBolt, setWideBolt] = useState(108);
  const [widePrice, setWidePrice] = useState(18.5);
  const [stdBolt, setStdBolt] = useState(44);
  const [stdPrice, setStdPrice] = useState(11.5);
  const [seamMode, setSeamMode] = useState<SeamMode>("auto");
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const calc = useMemo(() => {
    const w = Math.max(20, Math.min(160, Number(topWidth) || 60));
    const l = Math.max(20, Math.min(160, Number(topLength) || 72));
    const ov = Math.max(0, Math.min(10, Number(overage) || 0));

    const reqW = w + ov * 2;
    const reqL = l + ov * 2;

    // Option A: Extra-wide fabric (deduct 2" for selvages/shrinkage)
    const wideUsable = Math.max(60, wideBolt - 2);
    let widePanels = 1;
    let wideCutInches = 0;
    let wideRotated = false;
    let wideLeftoverStripW = 0;
    let wideLeftoverStripL = 0;

    if (reqW <= wideUsable && reqL <= wideUsable) {
      // Choose orientation that uses fewer yards along the bolt
      if (reqW <= reqL) {
        wideCutInches = reqW;
        wideRotated = true;
        wideLeftoverStripW = wideUsable - reqL;
        wideLeftoverStripL = reqW;
      } else {
        wideCutInches = reqL;
        wideRotated = false;
        wideLeftoverStripW = wideUsable - reqW;
        wideLeftoverStripL = reqL;
      }
    } else if (reqW <= wideUsable) {
      wideCutInches = reqL;
      wideRotated = false;
      wideLeftoverStripW = wideUsable - reqW;
      wideLeftoverStripL = reqL;
    } else if (reqL <= wideUsable) {
      wideCutInches = reqW;
      wideRotated = true;
      wideLeftoverStripW = wideUsable - reqL;
      wideLeftoverStripL = reqW;
    } else {
      // Very large quilt exceeding wide bolt width in both dimensions: 2 pieced wide panels
      const horizPanels = Math.ceil(reqL / (wideUsable - 0.5));
      const vertPanels = Math.ceil(reqW / (wideUsable - 0.5));
      const horizInches = horizPanels * reqW;
      const vertInches = vertPanels * reqL;
      if (horizInches <= vertInches) {
        widePanels = horizPanels;
        wideCutInches = horizInches;
        wideRotated = true;
        wideLeftoverStripW = horizPanels * (wideUsable - 0.5) - reqL;
        wideLeftoverStripL = reqW;
      } else {
        widePanels = vertPanels;
        wideCutInches = vertInches;
        wideRotated = false;
        wideLeftoverStripW = vertPanels * (wideUsable - 0.5) - reqW;
        wideLeftoverStripL = reqL;
      }
    }

    const wideYardsExact = wideCutInches / 36;
    const wideYardsOrder = roundUpQuarter(wideYardsExact);
    const wideYardsEighth = roundUpEighth(wideYardsExact);
    const wideCost = wideYardsOrder * widePrice;

    // Binding yield from wide leftover strip (2.5" strips)
    const perimeter = 2 * (w + l) + 16; // +16" for mitered corners & join
    const wideBindingStrips = Math.floor(Math.max(0, wideLeftoverStripW) / 2.5);
    const wideBindingLinearInches = wideBindingStrips * Math.max(0, wideLeftoverStripL - 2);
    const wideCoversFullBinding = wideBindingLinearInches >= perimeter;

    // Option B: Standard 42"-44" quilting cotton
    // Deduct 1.5" for selvages + 0.5" pressed-open seam allowance per joined panel
    const stdUsable = Math.max(36, stdBolt - 2);
    const effectivePanelSpan = stdUsable - 0.5;

    // Vertical seams: panels run vertically (each panel length = reqL)
    const vertPanels = Math.max(1, Math.ceil((reqW - 0.5) / effectivePanelSpan));
    const vertTotalInches = vertPanels * reqL;
    const vertYardsOrder = roundUpQuarter(vertTotalInches / 36);
    const vertLeftoverW = Math.max(0, vertPanels * effectivePanelSpan + 0.5 - reqW);

    // Horizontal seams: panels run horizontally (each panel length = reqW)
    const horizPanels = Math.max(1, Math.ceil((reqL - 0.5) / effectivePanelSpan));
    const horizTotalInches = horizPanels * reqW;
    const horizYardsOrder = roundUpQuarter(horizTotalInches / 36);
    const horizLeftoverW = Math.max(0, horizPanels * effectivePanelSpan + 0.5 - reqL);

    const bestStdOrientation: "horizontal" | "vertical" =
      horizTotalInches <= vertTotalInches ? "horizontal" : "vertical";
    const activeStdOrientation: "horizontal" | "vertical" =
      seamMode === "auto" ? bestStdOrientation : seamMode;

    const stdPanels =
      activeStdOrientation === "horizontal" ? horizPanels : vertPanels;
    const stdPanelCutLen =
      activeStdOrientation === "horizontal" ? reqW : reqL;
    const stdTotalInches =
      activeStdOrientation === "horizontal" ? horizTotalInches : vertTotalInches;
    const stdYardsExact = stdTotalInches / 36;
    const stdYardsOrder =
      activeStdOrientation === "horizontal" ? horizYardsOrder : vertYardsOrder;
    const stdYardsEighth = roundUpEighth(stdYardsExact);
    const stdCost = stdYardsOrder * stdPrice;
    const stdSeams = Math.max(0, stdPanels - 1);
    const stdLeftoverW =
      activeStdOrientation === "horizontal" ? horizLeftoverW : vertLeftoverW;
    const stdLeftoverL = stdPanelCutLen;
    const stdBindingStrips = Math.floor(stdLeftoverW / 2.5);

    const savingsDiff = stdCost - wideCost;
    const winner = savingsDiff >= 0 ? "wide" : "standard";
    const orientationYardSavings = Math.abs(vertYardsOrder - horizYardsOrder);

    return {
      w,
      l,
      ov,
      reqW,
      reqL,
      perimeter,
      wideUsable,
      widePanels,
      wideSeams: Math.max(0, widePanels - 1),
      wideRotated,
      wideCutInches,
      wideYardsOrder,
      wideYardsEighth,
      wideCost,
      wideLeftoverStripW: Math.max(0, Math.round(wideLeftoverStripW * 10) / 10),
      wideLeftoverStripL: Math.round(wideLeftoverStripL),
      wideBindingStrips,
      wideCoversFullBinding,
      stdUsable,
      activeStdOrientation,
      bestStdOrientation,
      stdPanels,
      stdPanelCutLen,
      stdSeams,
      stdYardsOrder,
      stdYardsEighth,
      stdCost,
      stdLeftoverW: Math.max(0, Math.round(stdLeftoverW * 10) / 10),
      stdLeftoverL: Math.round(stdLeftoverL),
      stdBindingStrips,
      vertYardsOrder,
      horizYardsOrder,
      orientationYardSavings,
      winner,
      absSavings: Math.abs(savingsDiff),
    };
  }, [topWidth, topLength, overage, wideBolt, widePrice, stdBolt, stdPrice, seamMode]);

  return (
    <section
      id="calculator"
      className="rounded-3xl border border-[#e4dbcd] bg-white p-5 shadow-lg sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f0e9dc] pb-5">
        <div>
          <span className="inline-block rounded-full bg-[#c85a32]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#c85a32]">
            Interactive Backing Estimator
          </span>
          <h2 className="mt-2 text-2xl font-bold text-[#182232] sm:text-3xl">
            Quilt Backing Yardage, Seam Diagram &amp; Cost Comparison
          </h2>
          <p className="mt-1 text-sm text-[#435066]">
            Compare one seamless extra-wide backing against pieced 44-inch quilting cotton with longarm overage, seam layout, and leftover binding yield.
          </p>
        </div>
        <div className="rounded-xl bg-[#faf7f2] px-4 py-2.5 text-right border border-[#e4dbcd]">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#435066]">
            Required Backing Size
          </span>
          <span className="text-lg font-bold text-[#182232]">
            {calc.reqW}&Prime; × {calc.reqL}&Prime;
          </span>
          <span className="block text-[11px] text-[#2a6a54]">
            Includes +{calc.ov}&Prime; overage per side
          </span>
        </div>
      </div>

      {/* Presets */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#435066]">
          Quick Quilt Top Presets (Inches)
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = topWidth === p.width && topLength === p.length;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTopWidth(p.width);
                  setTopLength(p.length);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#182232] text-white"
                    : "bg-[#f2ece1] text-[#182232] hover:bg-[#e4dbcd]"
                }`}
              >
                {p.label} ({p.width}&Prime;×{p.length}&Prime;)
              </button>
            );
          })}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#e4dbcd] bg-[#faf7f2] p-3.5">
          <label htmlFor="qbg-width" className="block text-xs font-bold text-[#182232]">
            Quilt Top Width (in)
          </label>
          <input
            id="qbg-width"
            type="number"
            min={20}
            max={150}
            value={topWidth}
            onChange={(e) => setTopWidth(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-base font-bold text-[#182232]"
          />
          <label htmlFor="qbg-length" className="mt-3 block text-xs font-bold text-[#182232]">
            Quilt Top Length (in)
          </label>
          <input
            id="qbg-length"
            type="number"
            min={20}
            max={150}
            value={topLength}
            onChange={(e) => setTopLength(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-base font-bold text-[#182232]"
          />
        </div>

        <div className="rounded-xl border border-[#e4dbcd] bg-[#faf7f2] p-3.5">
          <label htmlFor="qbg-overage" className="block text-xs font-bold text-[#182232]">
            Longarm Overage / Side (in)
          </label>
          <input
            id="qbg-overage"
            type="number"
            min={0}
            max={10}
            step={0.5}
            value={overage}
            onChange={(e) => setOverage(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-base font-bold text-[#182232]"
          />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[2, 4, 5, 6].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setOverage(val)}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                  overage === val
                    ? "bg-[#c85a32] text-white"
                    : "bg-white text-[#435066] border border-[#e4dbcd]"
                }`}
              >
                +{val}&Prime;/side
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[#435066]">
            Most longarmers require 4&Prime; per side (+8&Prime; total W &amp; L).
          </p>
        </div>

        <div className="rounded-xl border border-[#e4dbcd] bg-[#faf7f2] p-3.5">
          <label htmlFor="qbg-wide-bolt" className="block text-xs font-bold text-[#182232]">
            Option A: Extra-Wide Bolt
          </label>
          <select
            id="qbg-wide-bolt"
            value={wideBolt}
            onChange={(e) => setWideBolt(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-sm font-bold text-[#182232]"
          >
            <option value={108}>108&Prime; Wide Cotton / Sateen (106&Prime; usable)</option>
            <option value={118}>118&Prime; King Wide Back (116&Prime; usable)</option>
            <option value={90}>90&Prime; Cuddle Minky / Fleece (88&Prime; usable)</option>
          </select>
          <label htmlFor="qbg-wide-price" className="mt-3 block text-xs font-bold text-[#182232]">
            Wide-Back Price ($ / yard)
          </label>
          <input
            id="qbg-wide-price"
            type="number"
            min={4}
            max={60}
            step={0.5}
            value={widePrice}
            onChange={(e) => setWidePrice(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-sm font-bold text-[#182232]"
          />
        </div>

        <div className="rounded-xl border border-[#e4dbcd] bg-[#faf7f2] p-3.5">
          <label htmlFor="qbg-std-bolt" className="block text-xs font-bold text-[#182232]">
            Option B: Standard Cotton Bolt
          </label>
          <select
            id="qbg-std-bolt"
            value={stdBolt}
            onChange={(e) => setStdBolt(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-sm font-bold text-[#182232]"
          >
            <option value={44}>44&Prime; Quilting Cotton (42&Prime; usable)</option>
            <option value={42}>42&Prime; Standard / Batik (40&Prime; usable)</option>
            <option value={54}>54&Prime; Linen / Decorator (52&Prime; usable)</option>
          </select>
          <label htmlFor="qbg-std-price" className="mt-3 block text-xs font-bold text-[#182232]">
            Standard Fabric Price ($ / yard)
          </label>
          <input
            id="qbg-std-price"
            type="number"
            min={3}
            max={40}
            step={0.5}
            value={stdPrice}
            onChange={(e) => setStdPrice(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[#d6c9b4] bg-white px-3 py-2 text-sm font-bold text-[#182232]"
          />
        </div>
      </div>

      {/* Seam orientation selector */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f2ece1] px-4 py-3">
        <div className="text-xs text-[#182232]">
          <strong>Standard Fabric Seam Orientation:</strong>{" "}
          Horizontal needs <strong>{formatYards(calc.horizYardsOrder)}</strong> vs. Vertical{" "}
          <strong>{formatYards(calc.vertYardsOrder)}</strong>
          {calc.orientationYardSavings > 0 && (
            <span className="ml-1.5 inline-block rounded bg-[#2a6a54] px-2 py-0.5 text-[11px] font-semibold text-white">
              {calc.bestStdOrientation === "horizontal" ? "Horizontal" : "Vertical"} saves{" "}
              {formatYards(calc.orientationYardSavings)}
            </span>
          )}
        </div>
        <div className="flex gap-1.5 text-xs">
          {(["auto", "horizontal", "vertical"] as SeamMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSeamMode(mode)}
              className={`rounded-md px-2.5 py-1 font-semibold capitalize transition-colors ${
                seamMode === mode
                  ? "bg-[#182232] text-white"
                  : "bg-white text-[#435066] hover:bg-[#e4dbcd]"
              }`}
            >
              {mode === "auto" ? "Auto Best" : `${mode} Seams`}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {/* Option A */}
        <div
          className={`rounded-2xl border-2 p-5 transition-colors ${
            calc.winner === "wide"
              ? "border-[#2a6a54] bg-[#f4faf7]"
              : "border-[#e4dbcd] bg-[#faf7f2]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2a6a54]">
              Option A · {wideBolt}&Prime; Extra-Wide Backing
            </span>
            {calc.winner === "wide" && (
              <span className="rounded-full bg-[#2a6a54] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Saves ${calc.absSavings.toFixed(2)}
              </span>
            )}
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-bold text-[#182232]">
                {formatYards(calc.wideYardsOrder)}
              </p>
              <p className="text-xs text-[#435066]">
                Exact math: {formatYards(calc.wideYardsEighth)} ({calc.wideCutInches}&Prime; cut)
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#182232]">
                ${calc.wideCost.toFixed(2)}
              </p>
              <p className="text-xs text-[#435066]">
                {calc.wideSeams === 0
                  ? "0 seams (100% seamless)"
                  : `${calc.wideSeams} pieced seam`}
              </p>
            </div>
          </div>

          {/* Scaled SVG Blueprint for Option A */}
          <div className="mt-4 rounded-xl border border-[#dce6e1] bg-white p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#435066]">
              Cut Blueprint — {wideBolt}&Prime; Bolt ({calc.wideUsable}&Prime; Usable)
            </p>
            <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Scaled cutting diagram for extra-wide quilt backing">
              <rect x="10" y="12" width="300" height="96" rx="4" fill="#f2ece1" stroke="#182232" strokeWidth="1.5" />
              {/* Usable backing region */}
              <rect
                x="10"
                y="12"
                width={Math.min(300, Math.max(170, Math.round((calc.reqW / Math.max(calc.wideUsable, calc.reqW)) * 280)))}
                height="96"
                fill="#dbeee6"
                stroke="#2a6a54"
                strokeWidth="1.5"
              />
              {/* Quilt top inside overage */}
              <rect
                x="24"
                y="24"
                width={Math.min(260, Math.max(140, Math.round((calc.reqW / Math.max(calc.wideUsable, calc.reqW)) * 250)))}
                height="72"
                fill="#ffffff"
                stroke="#182232"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text x="95" y="56" fontSize="10" fontWeight="700" fill="#182232">
                Quilt Top ({calc.w}&Prime;×{calc.l}&Prime;)
              </text>
              <text x="95" y="70" fontSize="9" fill="#2a6a54">
                +{calc.ov}&Prime; Overage · {calc.wideSeams} Seams
              </text>
              {calc.wideLeftoverStripW >= 2 && (
                <>
                  <text x="242" y="54" fontSize="8.5" fontWeight="700" fill="#c85a32">
                    Leftover Strip
                  </text>
                  <text x="242" y="66" fontSize="8.5" fill="#435066">
                    {calc.wideLeftoverStripW}&Prime;×{calc.wideLeftoverStripL}&Prime;
                  </text>
                </>
              )}
              <text x="10" y="123" fontSize="9" fill="#435066">
                Bolt Cut: {calc.wideCutInches}&Prime; ({formatYards(calc.wideYardsOrder)}) · Selvages trimmed
              </text>
            </svg>
          </div>

          <div className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-[#182232] border border-[#dce6e1]">
            <strong>Leftover Trim Utility:</strong>{" "}
            {calc.wideLeftoverStripW >= 2.5 ? (
              <>
                Yields a <strong>{calc.wideLeftoverStripW}&Prime; × {calc.wideLeftoverStripL}&Prime;</strong> side strip — enough for{" "}
                <strong>{calc.wideBindingStrips}</strong> strips of 2.5&Prime; binding
                {calc.wideCoversFullBinding
                  ? " (covers 100% of your quilt perimeter binding!)."
                  : " (great for partial binding, hanging sleeve, or labels)."}
              </>
            ) : (
              <>Minimal trim waste ({calc.wideLeftoverStripW}&Prime; strip). Order separate fabric for binding.</>
            )}
          </div>

          <a
            href={buildAmazonSearchUrl(
              `${wideBolt} inch wide quilt backing fabric 100 percent cotton`,
              region,
              "tela trasera patchwork ancho 280 cm algodon"
            )}
            target="_blank"
            rel="nofollow sponsored"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2a6a54] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#205442] transition-colors"
          >
            <span>Browse {wideBolt}&Prime; Wide Quilt Backings on {region === "ES" ? "Amazon.es" : "Amazon.com"}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Option B */}
        <div
          className={`rounded-2xl border-2 p-5 transition-colors ${
            calc.winner === "standard"
              ? "border-[#c85a32] bg-[#fff8f5]"
              : "border-[#e4dbcd] bg-[#faf7f2]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#c85a32]">
              Option B · {stdBolt}&Prime; Standard Pieced ({calc.activeStdOrientation})
            </span>
            {calc.winner === "standard" && (
              <span className="rounded-full bg-[#c85a32] px-2.5 py-0.5 text-[11px] font-bold text-white">
                Saves ${calc.absSavings.toFixed(2)}
              </span>
            )}
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-bold text-[#182232]">
                {formatYards(calc.stdYardsOrder)}
              </p>
              <p className="text-xs text-[#435066]">
                {calc.stdPanels} lengths × {calc.stdPanelCutLen}&Prime; ({formatYards(calc.stdYardsEighth)} exact)
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#182232]">
                ${calc.stdCost.toFixed(2)}
              </p>
              <p className="text-xs text-[#435066]">
                {calc.stdSeams} pressed-open 1/2&Prime; {calc.stdSeams === 1 ? "seam" : "seams"}
              </p>
            </div>
          </div>

          {/* Scaled SVG Blueprint for Option B */}
          <div className="mt-4 rounded-xl border border-[#eadbd2] bg-white p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#435066]">
              Cut Blueprint — {calc.stdPanels} {stdBolt}&Prime; Panels ({calc.activeStdOrientation} Seams)
            </p>
            <svg viewBox="0 0 320 130" className="w-full h-auto" role="img" aria-label="Scaled piecing and seam diagram for standard width quilt backing">
              <rect x="10" y="12" width="300" height="96" rx="4" fill="#fdf1ec" stroke="#182232" strokeWidth="1.5" />
              {calc.activeStdOrientation === "horizontal"
                ? Array.from({ length: Math.max(0, calc.stdPanels - 1) }).map((_, i) => {
                    const y = 12 + ((i + 1) * 96) / calc.stdPanels;
                    return (
                      <line
                        key={i}
                        x1="10"
                        y1={y}
                        x2="310"
                        y2={y}
                        stroke="#c85a32"
                        strokeWidth="2"
                        strokeDasharray="6 3"
                      />
                    );
                  })
                : Array.from({ length: Math.max(0, calc.stdPanels - 1) }).map((_, i) => {
                    const x = 10 + ((i + 1) * 300) / calc.stdPanels;
                    return (
                      <line
                        key={i}
                        x1={x}
                        y1="12"
                        x2={x}
                        y2="108"
                        stroke="#c85a32"
                        strokeWidth="2"
                        strokeDasharray="6 3"
                      />
                    );
                  })}
              <rect
                x="26"
                y="24"
                width="240"
                height="72"
                fill="rgba(255,255,255,0.72)"
                stroke="#182232"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text x="72" y="56" fontSize="10" fontWeight="700" fill="#182232">
                {calc.stdPanels} Panels · {calc.stdSeams} {calc.activeStdOrientation} {calc.stdSeams === 1 ? "Seam" : "Seams"}
              </text>
              <text x="72" y="70" fontSize="9" fill="#c85a32">
                1/2&Prime; seam allowance · Press seams open
              </text>
              <text x="10" y="123" fontSize="9" fill="#435066">
                Cut {calc.stdPanels} strips at {calc.stdPanelCutLen}&Prime; WOF · Leftover: {calc.stdLeftoverW}&Prime;×{calc.stdLeftoverL}&Prime;
              </text>
            </svg>
          </div>

          <div className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-[#182232] border border-[#eadbd2]">
            <strong>Piecing &amp; Leftover Note:</strong> Trim selvages off before stitching 1/2&Prime; seams and press open to eliminate bulk on longarm rollers. Leftover offcut (~<strong>{calc.stdLeftoverW}&Prime; × {calc.stdLeftoverL}&Prime;</strong>) yields up to <strong>{calc.stdBindingStrips}</strong> binding strips or scrappy pieced blocks.
          </div>

          <a
            href={buildAmazonSearchUrl(
              "Robert Kaufman Kona cotton 44 inch quilting fabric yardage",
              region,
              "tela algodon patchwork 110 cm por metros"
            )}
            target="_blank"
            rel="nofollow sponsored"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c85a32] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a54623] transition-colors"
          >
            <span>Compare {stdBolt}&Prime; Quilting Cotton Bolts on {region === "ES" ? "Amazon.es" : "Amazon.com"}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
