#!/usr/bin/env node
/**
 * Generates data/seo-plan.json (JSONL: 1 compact JSON object per line)
 * Exact counts:
 * - 50 transactional articles (requiresImage: true, minWords: 1100, targetWords: "1200-1800")
 * - 1,500 informational articles (requiresImage: false, uniqueVisualBrief: null, minWords: 850, targetWords: "900-1300")
 * - Total: 1,550 unique, non-cannibalizing US English URLs across 9 hubs.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });
const OUT_PATH = path.join(DATA_DIR, "seo-plan.json");

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function trimTitle(str) {
  if (str.length <= 60) return str;
  const cut = str.slice(0, 59);
  const lastSpace = cut.lastIndexOf(" ");
  return lastSpace > 42 ? cut.slice(0, lastSpace) : cut;
}

function buildMetaDesc(base, suffix) {
  const full = `${base} ${suffix}`.replace(/\s+/g, " ").trim();
  if (full.length >= 140 && full.length <= 155) return full;
  if (full.length > 155) {
    const cut = full.slice(0, 154);
    const sp = cut.lastIndexOf(" ");
    return (sp > 125 ? cut.slice(0, sp) : cut).replace(/[.,;:\-–]+$/, "") + ".";
  }
  const pad = " Compare yardage, seam layouts, and real fabric costs.";
  const combined = (full + pad).slice(0, 154);
  const sp = combined.lastIndexOf(" ");
  return (sp > 125 ? combined.slice(0, sp) : combined).replace(/[.,;:\-–]+$/, "") + ".";
}

// =========================================================================
// 1. EXACTLY 50 TRANSACTIONAL BUYER'S GUIDES (4+10+5+5+4+6+5+5+6 = 50)
// =========================================================================
const TRANSACTIONAL_SPECS = [
  // Cluster 1: quilt-size-backing-yardage (4)
  {
    cluster: "quilt-size-backing-yardage",
    slug: "best-pre-cut-king-size-quilt-backing-bundles",
    kw: "best pre-cut king size quilt backing bundles",
    title: "Best Pre-Cut King Quilt Backing Bundles (3.5-Yard Cuts)",
    focus: "pre-cut 108 inch king quilt backing fabric 3.5 yard bundle",
    subject: "folded 108-inch wide cotton king quilt backing bundles stacked neatly on a bright wooden studio table",
  },
  {
    cluster: "quilt-size-backing-yardage",
    slug: "best-pre-cut-queen-size-quilt-backing-packs",
    kw: "best pre-cut queen size quilt backing packs",
    title: "Best Pre-Cut Queen Quilt Backing Packs (3-Yard Wide Cuts)",
    focus: "pre-cut 108 inch queen quilt backing fabric 3 yard pack",
    subject: "neatly folded 3-yard queen quilt backing packs in indigo and cream tones beside a fiberglass tape",
  },
  {
    cluster: "quilt-size-backing-yardage",
    slug: "best-120-inch-quilting-tape-measures-for-backing",
    kw: "best 120 inch quilting tape measures for backing",
    title: "Best 120-Inch Quilting Tape Measures for King Quilt Tops",
    focus: "120 inch fiberglass quilting measuring tape retractable",
    subject: "120-inch fiberglass quilting tape measure stretched across a patchwork quilt top on a studio floor",
  },
  {
    cluster: "quilt-size-backing-yardage",
    slug: "best-quilting-project-planners-yardage-charts",
    kw: "best quilting project planners and yardage charts",
    title: "Best Quilting Project Planners & Backing Yardage Charts",
    focus: "quilting project planner notebook and laminated yardage chart",
    subject: "open quilting project planner notebook with fabric swatches and brass ruler on an oak desk",
  },

  // Cluster 2: wide-back-fabrics (10)
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-cotton-sateen-wide-quilt-backing",
    kw: "best 108 inch cotton sateen wide quilt backing",
    title: "Best 108-Inch Cotton Sateen Wide Quilt Backing Fabrics",
    focus: "108 inch cotton sateen wide quilt backing fabric by the yard",
    subject: "lustrous 108-inch cotton sateen wide quilt backing draped over a studio cutting table in morning light",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-batik-wide-quilt-backing-fabric",
    kw: "best 108 inch batik wide quilt backing fabric",
    title: "Best 108-Inch Batik Wide Quilt Backing Fabrics Tested",
    focus: "108 inch wide batik quilt backing fabric cotton",
    subject: "rich hand-dyed teal and ochre 108-inch batik quilt backing bolts unrolled beside quilt batting",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-tone-on-tone-blender-wide-back",
    kw: "best 108 inch tone on tone blender wide quilt back",
    title: "Best 108-Inch Tone-on-Tone Blender Wide Quilt Backings",
    focus: "108 inch tone on tone blender wide quilt backing cotton",
    subject: "subtle cream and sage tone-on-tone 108-inch wide-back cotton fabrics fanned out on linen",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-organic-cotton-quilt-backing",
    kw: "best 108 inch organic cotton quilt backing",
    title: "Best 108-Inch Organic Cotton Wide Quilt Backing Fabrics",
    focus: "108 inch GOTS organic cotton wide quilt backing fabric",
    subject: "natural undyed and botanical-dyed 108-inch organic cotton quilt backing bolts on birch shelving",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-flannel-wide-quilt-backing",
    kw: "best 108 inch flannel wide quilt backing",
    title: "Best 108-Inch Brushed Flannel Wide Quilt Backings",
    focus: "108 inch wide cotton flannel quilt backing fabric",
    subject: "soft double-brushed plaid and solid 108-inch cotton flannel quilt backing folded on a sewing bench",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-118-inch-extra-wide-king-quilt-backing",
    kw: "best 118 inch extra wide king quilt backing",
    title: "Best 118-Inch Extra-Wide Quilt Backing for Oversized Kings",
    focus: "118 inch extra wide quilt backing fabric cotton",
    subject: "oversized 118-inch extra-wide cotton backing rolled out across a longarm quilting studio table",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-90-inch-minky-cuddle-quilt-backing",
    kw: "best 90 inch minky cuddle quilt backing",
    title: "Best 90-Inch Wide Minky & Cuddle Quilt Backing Fabrics",
    focus: "90 inch wide Shannon cuddle minky quilt backing fabric",
    subject: "plush 90-inch smooth minky quilt backing in dove gray and navy draped beside curved basting pins",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-budget-108-inch-quilt-backing-under-15",
    kw: "best budget 108 inch quilt backing under 15 per yard",
    title: "Best Budget 108-Inch Quilt Backings Under $15 a Yard",
    focus: "affordable 108 inch cotton quilt backing fabric under 15",
    subject: "stacked rolls of affordable 108-inch solid cotton quilt backing in warm neutrals inside a bright craft room",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "moda-108-wide-back-vs-kaufman-kona-108-review",
    kw: "moda 108 wide back vs kaufman kona 108",
    title: "Moda 108-Inch Wide Back vs. Kaufman Kona 108 Comparison",
    focus: "Moda 108 wide back fabric vs Robert Kaufman Kona 108",
    subject: "two contrasting 108-inch cotton quilt backing weaves laid side by side under crisp studio daylight",
  },
  {
    cluster: "wide-back-fabrics",
    slug: "best-108-inch-floral-wide-quilt-backing",
    kw: "best 108 inch floral wide quilt backing",
    title: "Best 108-Inch Floral Print Wide Quilt Backing Fabrics",
    focus: "108 inch wide floral print cotton quilt backing fabric",
    subject: "vintage botanical floral 108-inch wide cotton quilt backing spread smoothly over a cutting mat",
  },

  // Cluster 3: standard-width-piecing (5)
  {
    cluster: "standard-width-piecing",
    slug: "best-44-inch-solid-cotton-bolts-for-quilt-backing",
    kw: "best 44 inch solid cotton bolts for quilt backing",
    title: "Best 44-Inch Solid Quilting Cotton Bolts for Pieced Backs",
    focus: "Robert Kaufman Kona 44 inch solid quilting cotton bolt",
    subject: "colorful bolts of 44-inch solid quilting cotton arranged vertically on a sunlit studio rack",
  },
  {
    cluster: "standard-width-piecing",
    slug: "best-walking-foot-for-piecing-quilt-backing-seams",
    kw: "best walking foot for piecing quilt backing seams",
    title: "Best Walking Feet for Flat, Pucker-Free Backing Seams",
    focus: "even feed walking foot sewing machine quilting backing",
    subject: "metal even-feed walking foot stitched neatly along a 1/2-inch pressed quilt backing seam",
  },
  {
    cluster: "standard-width-piecing",
    slug: "best-50wt-cotton-thread-cones-for-backing-seams",
    kw: "best 50wt cotton thread cones for quilt backing seams",
    title: "Best 50wt Cotton Thread Cones for Strong Backing Seams",
    focus: "Aurifil 50wt cotton thread cone quilting piecing",
    subject: "large spools and cones of 50wt Egyptian cotton quilting thread beside pressed cotton seams",
  },
  {
    cluster: "standard-width-piecing",
    slug: "best-steam-irons-for-pressing-wide-quilt-backing",
    kw: "best steam irons for pressing wide quilt backing",
    title: "Best Heavy Steam Irons for Pressing Quilt Backing Seams",
    focus: "Oliso Rowenta quilting steam iron heavy soleplate",
    subject: "stainless soleplate quilting steam iron pressing a long 1/2-inch open seam on a wide ironing board",
  },
  {
    cluster: "standard-width-piecing",
    slug: "best-seam-rollers-and-tailor-clappers-for-backing",
    kw: "best seam rollers and tailor clappers for quilt backing",
    title: "Best Hardwood Tailor Clappers & Seam Rollers for Backing",
    focus: "hardwood tailor clapper and quilt seam roller tool",
    subject: "solid beechwood tailor clapper resting over a crisp pressed-open quilt backing seam",
  },

  // Cluster 4: longarm-overage-basting (5)
  {
    cluster: "longarm-overage-basting",
    slug: "best-temporary-basting-spray-for-quilt-backing",
    kw: "best temporary basting spray for quilt backing",
    title: "Best Temporary Basting Sprays for Quilt Backings (Tested)",
    focus: "Odif 505 temporary fabric basting spray quilting",
    subject: "quilt sandwich layers being smoothed taut on a table next to a basting spray canister and cloth",
  },
  {
    cluster: "longarm-overage-basting",
    slug: "odif-505-vs-june-tailor-basting-spray-comparison",
    kw: "odif 505 vs june tailor basting spray",
    title: "Odif 505 vs. June Tailor Quilt Basting Spray Compared",
    focus: "Odif 505 vs June Tailor quilt basting spray adhesive",
    subject: "smooth basted cotton quilt backing stretched over cotton batting under raking studio light",
  },
  {
    cluster: "longarm-overage-basting",
    slug: "best-curved-basting-pins-and-kwik-klip-sets",
    kw: "best curved basting pins and kwik klip sets",
    title: "Best Curved Quilting Basting Pins & Pin Closing Tools",
    focus: "size 2 curved stainless quilting basting pins with kwik klip",
    subject: "macro close-up of curved stainless basting pins arranged neatly in a ceramic dish on cotton backing",
  },
  {
    cluster: "longarm-overage-basting",
    slug: "best-longarm-leader-clips-and-loading-clamps",
    kw: "best longarm leader clips and side clamps",
    title: "Best Longarm Leader Clips & Side Tension Clamps Reviewed",
    focus: "longarm quilting side clamps and red snapper leader clips",
    subject: "heavy-duty quilting frame side tension clamps gripping a squared cotton backing edge",
  },
  {
    cluster: "longarm-overage-basting",
    slug: "best-basting-guns-and-micro-tacks-for-quilts",
    kw: "best basting guns and micro tacks for quilts",
    title: "Best Micro-Stitch Basting Guns for Large Quilt Backings",
    focus: "micro stitch quilting basting gun with fine tacks",
    subject: "fine quilting basting tack tool resting beside a basted throw quilt on a clean workbench",
  },

  // Cluster 5: leftovers-binding-scraps (4)
  {
    cluster: "leftovers-binding-scraps",
    slug: "best-slotted-strip-rulers-for-binding-leftovers",
    kw: "best slotted strip rulers for quilt binding leftovers",
    title: "Best Slotted Strip Rulers for Cutting Binding from Scraps",
    focus: "Creative Grids Stripology XL slotted quilting ruler",
    subject: "clear slotted acrylic strip ruler aligned over folded wide-back offcut fabric on a cutting mat",
  },
  {
    cluster: "leftovers-binding-scraps",
    slug: "best-quilting-binding-clips-for-backing-trims",
    kw: "best quilting binding clips for thick quilt edges",
    title: "Best Quilting Binding Clips (Wonder Clips vs. Bulk Packs)",
    focus: "Clover Wonder Clips quilting binding clips 100 pack",
    subject: "colorful spring binding clips holding mitered 2.5-inch cotton binding along a finished quilt edge",
  },
  {
    cluster: "leftovers-binding-scraps",
    slug: "best-bias-tape-makers-for-continuous-quilt-binding",
    kw: "best bias tape makers for continuous quilt binding",
    title: "Best Bias Tape Makers for Continuous Quilt Binding Strips",
    focus: "Clover 1 inch and 2 inch bias tape maker quilting set",
    subject: "metal bias tape makers folding a pressed cotton strip cut from quilt backing trim on a wool mat",
  },
  {
    cluster: "leftovers-binding-scraps",
    slug: "best-scrap-fabric-storage-bins-for-backing-strips",
    kw: "best scrap fabric storage bins for quilt backing strips",
    title: "Best Storage Bins & Boards for Leftover Backing Strips",
    focus: "clear quilting scrap fabric organizer bins and comic boards",
    subject: "organized clear studio bins filled with color-sorted 2.5-inch binding strips and folded offcuts",
  },

  // Cluster 6: fabric-types-cost-analysis (6)
  {
    cluster: "fabric-types-cost-analysis",
    slug: "best-108-inch-unbleached-muslin-quilt-backing",
    kw: "best 108 inch unbleached muslin quilt backing",
    title: "Best 108-Inch Unbleached Cotton Muslin Quilt Backings",
    focus: "108 inch unbleached cotton muslin quilt backing fabric",
    subject: "warm natural unbleached 108-inch cotton muslin folded neatly beside vintage patchwork blocks",
  },
  {
    cluster: "fabric-types-cost-analysis",
    slug: "best-linen-cotton-blend-quilt-backing-fabric",
    kw: "best linen cotton blend quilt backing fabric",
    title: "Best Linen-Cotton Blend Fabrics for Modern Quilt Backings",
    focus: "Essex linen cotton blend wide fabric for quilt backing",
    subject: "textured oatmeal linen-cotton blend quilt backing fabric draped with a wooden spool of thread",
  },
  {
    cluster: "fabric-types-cost-analysis",
    slug: "best-polar-fleece-and-sherpa-quilt-backing",
    kw: "best polar fleece and sherpa quilt backing fabric",
    title: "Best Anti-Pill Fleece & Sherpa Quilt Backing Fabrics",
    focus: "anti pill polar fleece 60 inch wide quilt backing fabric",
    subject: "thick anti-pill charcoal fleece and cream sherpa backing swatches on a cozy sewing table",
  },
  {
    cluster: "fabric-types-cost-analysis",
    slug: "best-cotton-batting-for-wide-quilt-backings",
    kw: "best cotton batting for wide quilt backings",
    title: "Best Queen & King Cotton Batting for Wide Quilt Backings",
    focus: "Warm and Natural king size cotton quilt batting roll",
    subject: "unrolled natural cotton quilt batting layered neatly on top of a 108-inch wide cotton backing",
  },
  {
    cluster: "fabric-types-cost-analysis",
    slug: "108-cotton-sateen-vs-flannel-quilt-backing-review",
    kw: "108 cotton sateen vs flannel quilt backing",
    title: "108-Inch Cotton Sateen vs. Flannel Backing: Full Review",
    focus: "108 inch cotton sateen vs flannel quilt backing fabric",
    subject: "split comparison flat-lay of smooth cotton sateen and brushed cotton flannel quilt backings",
  },
  {
    cluster: "fabric-types-cost-analysis",
    slug: "best-wool-and-bamboo-batting-for-heavy-backings",
    kw: "best wool and bamboo batting for heavy quilt backings",
    title: "Best Wool & Bamboo Quilt Batting for Plush Wide Backings",
    focus: "Hobbs Tuscany wool and bamboo king quilt batting",
    subject: "lofty wool and silky bamboo batting samples arranged next to cotton sateen backing fabric",
  },

  // Cluster 7: quilting-rulers-templates (5)
  {
    cluster: "quilting-rulers-templates",
    slug: "best-6x24-acrylic-quilting-rulers-for-yardage",
    kw: "best 6x24 acrylic quilting rulers for yardage",
    title: "Best 6.5×24.5-Inch Acrylic Quilting Rulers for Yardage",
    focus: "Creative Grids 6.5 x 24.5 inch acrylic quilting ruler",
    subject: "transparent 6.5x24.5-inch acrylic quilting ruler positioned on folded cotton yardage over a green mat",
  },
  {
    cluster: "quilting-rulers-templates",
    slug: "best-8-5x24-wide-quilting-rulers-for-backing",
    kw: "best 8.5x24 wide quilting rulers for backing",
    title: "Best 8.5×24-Inch Wide Quilting Rulers for Squaring Cuts",
    focus: "8.5 x 24.5 inch wide non slip acrylic quilting ruler",
    subject: "wide 8.5x24-inch acrylic quilting ruler squaring the raw edge of a folded 108-inch backing",
  },
  {
    cluster: "quilting-rulers-templates",
    slug: "best-large-square-quilting-rulers-16-5-and-20-5",
    kw: "best large square quilting rulers 16.5 and 20.5 inch",
    title: "Best 16.5-Inch & 20.5-Inch Square Quilting Rulers",
    focus: "20.5 inch large square quilting ruler for squaring quilts",
    subject: "oversized 20.5-inch square acrylic ruler checking a 90-degree corner on a quilted backing sandwich",
  },
  {
    cluster: "quilting-rulers-templates",
    slug: "creative-grids-vs-omnigrip-quilting-rulers",
    kw: "creative grids vs omnigrip quilting rulers",
    title: "Creative Grids vs. Omnigrip Quilting Rulers Compared",
    focus: "Creative Grids vs Omnigrip non slip quilting rulers",
    subject: "two transparent acrylic quilting rulers resting side by side on pressed indigo cotton fabric",
  },
  {
    cluster: "quilting-rulers-templates",
    slug: "best-non-slip-ruler-grips-and-suction-handles",
    kw: "best non slip ruler grips and suction handles",
    title: "Best Non-Slip Ruler Grips & Suction Handles for Safety",
    focus: "TrueGrips non slip ruler rings and suction cup handle",
    subject: "ergonomic dual-suction handle mounted on a long acrylic quilting ruler during a straight cut",
  },

  // Cluster 8: self-healing-cutting-mats (5)
  {
    cluster: "self-healing-cutting-mats",
    slug: "best-24x36-self-healing-cutting-mats-for-quilting",
    kw: "best 24x36 self healing cutting mats for quilting",
    title: "Best 24×36-Inch Self-Healing Cutting Mats for Quilters",
    focus: "OLFA 24 x 36 inch self healing rotary cutting mat",
    subject: "classic sage green 24x36-inch self-healing cutting mat centered on a bright wooden quilting table",
  },
  {
    cluster: "self-healing-cutting-mats",
    slug: "best-36x48-extra-large-quilting-cutting-mats",
    kw: "best 36x48 extra large quilting cutting mats",
    title: "Best 36×48-Inch Extra-Large Self-Healing Cutting Mats",
    focus: "36 x 48 inch extra large self healing cutting mat quilting",
    subject: "full-table 36x48-inch self-healing cutting mat holding quarter-folded wide quilt backing yardage",
  },
  {
    cluster: "self-healing-cutting-mats",
    slug: "best-rotating-cutting-mats-for-squaring-scraps",
    kw: "best rotating cutting mats for squaring quilt blocks",
    title: "Best Rotating Self-Healing Cutting Mats for Backing Scraps",
    focus: "OLFA 12 inch and 17 inch rotating self healing cutting mat",
    subject: "compact rotating self-healing cutting mat angled next to freshly trimmed quilt binding squares",
  },
  {
    cluster: "self-healing-cutting-mats",
    slug: "olfa-vs-fiskars-vs-alvin-cutting-mat-comparison",
    kw: "olfa vs fiskars vs alvin self healing cutting mat",
    title: "OLFA vs. Fiskars vs. Alvin Cutting Mats: Longevity Test",
    focus: "OLFA vs Fiskars vs Alvin self healing cutting mat",
    subject: "layered corner view of green and gray 5-ply self-healing cutting mats beside a rotary cutter",
  },
  {
    cluster: "self-healing-cutting-mats",
    slug: "best-foldable-and-portable-quilting-cutting-mats",
    kw: "best foldable portable quilting cutting mats",
    title: "Best Foldable & Portable Cutting Mats for Retreat Sewing",
    focus: "foldable 24x36 self healing quilting cutting mat",
    subject: "portable folding self-healing cutting mat open beside a travel iron and folded cotton panels",
  },

  // Cluster 9: rotary-cutters-blades (6)
  {
    cluster: "rotary-cutters-blades",
    slug: "best-60mm-rotary-cutters-for-thick-quilt-backing",
    kw: "best 60mm rotary cutters for thick quilt backing",
    title: "Best 60mm Rotary Cutters for 108-Inch Wide Quilt Backings",
    focus: "OLFA 60mm ergonomic rotary cutter RTY-3 DX quilting",
    subject: "heavy-duty 60mm ergonomic rotary cutter slicing four folded layers of cotton quilt backing",
  },
  {
    cluster: "rotary-cutters-blades",
    slug: "best-45mm-ergonomic-rotary-cutters-for-quilters",
    kw: "best 45mm ergonomic rotary cutters for quilters",
    title: "Best 45mm Ergonomic Rotary Cutters for Precision Trimming",
    focus: "45mm ergonomic rotary cutter OLFA Martelli quilting",
    subject: "ergonomic 45mm rotary cutter resting along the edge of a clear quilting ruler on linen cotton",
  },
  {
    cluster: "rotary-cutters-blades",
    slug: "martelli-vs-olfa-ergonomic-rotary-cutter-review",
    kw: "martelli vs olfa ergonomic rotary cutter",
    title: "Martelli vs. OLFA Rotary Cutters: Wrist Comfort Compared",
    focus: "Martelli Ergo 2000 vs OLFA ergonomic rotary cutter",
    subject: "angled palm-grip rotary cutter and classic straight-handle rotary cutter side by side on a cutting mat",
  },
  {
    cluster: "rotary-cutters-blades",
    slug: "45mm-vs-60mm-rotary-cutter-for-quilt-backing",
    kw: "45mm vs 60mm rotary cutter for quilt backing",
    title: "45mm vs. 60mm Rotary Cutter: Which Cuts Backing Cleaner?",
    focus: "45mm vs 60mm rotary cutter blade quilting",
    subject: "side-by-side close-up comparing a 45mm rotary wheel and a larger 60mm rotary wheel on flannel",
  },
  {
    cluster: "rotary-cutters-blades",
    slug: "best-titanium-vs-tungsten-rotary-replacement-blades",
    kw: "best titanium vs tungsten rotary replacement blades",
    title: "Best Titanium & Tungsten Rotary Replacement Blades Tested",
    focus: "60mm titanium and tungsten SKS-7 rotary replacement blades",
    subject: "gleaming steel and gold-tinted titanium rotary replacement blades beside a protective storage case",
  },
  {
    cluster: "rotary-cutters-blades",
    slug: "best-left-handed-rotary-cutters-for-quilting",
    kw: "best left handed rotary cutters for quilting",
    title: "Best Left-Handed & Ambidextrous Rotary Cutters Reviewed",
    focus: "left handed Martelli and OLFA rotary cutter quilting",
    subject: "ambidextrous rotary cutter positioned on the left edge of a transparent acrylic ruler over cotton",
  },
];

const CAMERA_ANGLES = [
  "35mm editorial eye-level quilting studio shot",
  "50mm shallow depth-of-field overhead flat-lay",
  "40mm three-quarter tabletop perspective",
  "85mm crisp textile macro detail shot",
  "28mm bright natural-light atelier wide angle",
  "45mm side-profile craft bench view",
];
const LIGHTINGS = [
  "soft diffused north-facing studio window daylight",
  "warm late-morning sunlit craft room illumination",
  "crisp overcast natural daylight showing true cotton weave",
  "clean neutral 4800K editorial studio bounce light",
  "gentle golden afternoon sunlight across wooden table",
];
const SETTINGS = [
  "bright American quilting atelier with oak cutting table",
  "sunlit sewing room with white pegboard and natural linen",
  "clean minimalist textile studio with maple workbench",
  "cozy home quilting loft beside a longarm frame",
  "modern bright craft table with warm brass accents",
];
const PALETTES = [
  "warm alabaster linen, deep indigo cotton, terracotta thread, brass",
  "sage cutting-mat green, cream sateen, walnut wood, brushed steel",
  "muted slate blue, unbleached muslin, ochre batik, natural birch",
  "soft dove gray, crisp white, copper shears, warm oak",
  "dusty rose floral cotton, ivory batting, matte black, sage",
];

// =========================================================================
// 2. EXACTLY 1,500 NON-OVERLAPPING INFORMATIONAL ARTICLES
//    320 + 180 + 210 + 170 + 170 + 150 + 100 + 100 + 100 = 1,500
// =========================================================================
function buildInformationalSpecs() {
  const specs = [];
  const usedSlugs = new Set(TRANSACTIONAL_SPECS.map((t) => t.slug));
  const usedKws = new Set(TRANSACTIONAL_SPECS.map((t) => t.kw.toLowerCase()));

  function pushInfo(cluster, slugRaw, kwRaw, titleRaw, intentSummary, focus, params = {}) {
    const slug = slugify(slugRaw);
    const kw = kwRaw.toLowerCase().replace(/\s+/g, " ").trim();
    if (usedSlugs.has(slug) || usedKws.has(kw)) {
      throw new Error(`Duplicate detected during plan build: slug=${slug} kw=${kw}`);
    }
    usedSlugs.add(slug);
    usedKws.add(kw);
    specs.push({
      cluster,
      slug,
      kw,
      title: trimTitle(titleRaw),
      intentSummary,
      focus,
      params,
    });
  }

  // -----------------------------------------------------------------------
  // CLUSTER 1: quilt-size-backing-yardage (EXACTLY 320 informational)
  // -----------------------------------------------------------------------
  // 1A. 160 exact W x L dimension matrices (width x length in inches)
  const dimPairs = [
    [30, 40], [32, 42], [34, 44], [36, 48], [36, 52], [38, 48], [40, 50], [40, 54],
    [42, 52], [42, 56], [44, 56], [45, 60], [46, 58], [48, 60], [48, 64], [50, 60],
    [50, 65], [50, 70], [52, 64], [52, 68], [54, 66], [54, 72], [55, 70], [56, 72],
    [58, 70], [58, 74], [60, 60], [60, 70], [60, 72], [60, 75], [60, 80], [62, 74],
    [62, 78], [64, 76], [64, 80], [64, 84], [65, 80], [66, 82], [66, 86], [68, 84],
    [68, 88], [70, 70], [70, 84], [70, 88], [70, 90], [72, 72], [72, 84], [72, 90],
    [72, 96], [74, 88], [74, 92], [75, 90], [76, 90], [76, 94], [78, 90], [78, 96],
    [80, 80], [80, 90], [80, 94], [80, 96], [80, 100], [82, 92], [82, 96], [84, 84],
    [84, 90], [84, 96], [84, 100], [84, 104], [85, 95], [86, 96], [86, 100], [86, 104],
    [88, 96], [88, 102], [88, 106], [90, 90], [90, 96], [90, 100], [90, 104], [90, 108],
    [90, 110], [92, 92], [92, 100], [92, 104], [92, 108], [94, 94], [94, 102], [94, 106],
    [94, 108], [96, 96], [96, 102], [96, 106], [96, 108], [96, 112], [98, 98], [98, 104],
    [98, 108], [100, 100], [100, 104], [100, 108], [100, 112], [102, 102], [102, 106], [102, 108],
    [104, 104], [104, 108], [104, 112], [105, 105], [106, 106], [106, 110], [108, 108], [108, 112],
    [108, 116], [110, 110], [110, 114], [112, 112], [112, 116], [114, 114], [116, 116], [118, 118],
    [120, 120], [36, 36], [40, 40], [44, 44], [48, 48], [50, 50], [54, 54], [56, 56],
    [62, 62], [64, 64], [66, 66], [68, 68], [74, 74], [76, 76], [78, 78], [82, 82],
    [86, 86], [88, 88], [45, 55], [48, 68], [52, 72], [56, 76], [62, 82], [65, 85],
    [68, 92], [72, 92], [75, 95], [78, 98], [82, 102], [85, 105], [88, 108], [92, 112],
    [95, 105], [98, 110], [100, 115], [102, 114], [104, 116], [106, 114], [110, 120], [114, 120],
  ]; // 160 pairs

  for (const [w, l] of dimPairs) {
    pushInfo(
      "quilt-size-backing-yardage",
      `quilt-backing-yardage-for-${w}x${l}-quilt`,
      `quilt backing yardage for ${w}x${l} quilt`,
      `Backing Yardage for a ${w}x${l} Quilt (44" vs 108" Math)`,
      `Exact backing yardage calculation for a ${w}x${l}-inch quilt top comparing 108-inch wide backing and pieced 44-inch cotton.`,
      `108 inch wide quilt backing fabric for ${w}x${l} quilt`,
      { w, l, overage: 4, bolt: 44, wideBolt: 108 }
    );
  }

  // 1B. 80 Bed-size × Overage × Fabric Width combinations (8 bed sizes × 10 scenarios = 80)
  const bedSizes = [
    { name: "baby", label: "Baby", w: 36, l: 52 },
    { name: "crib", label: "Crib", w: 45, l: 60 },
    { name: "throw", label: "Throw", w: 60, l: 72 },
    { name: "twin", label: "Twin", w: 70, l: 90 },
    { name: "full-double", label: "Full Size", w: 84, l: 90 },
    { name: "queen", label: "Queen", w: 90, l: 108 },
    { name: "king", label: "King", w: 108, l: 108 },
    { name: "california-king", label: "Cal King", w: 104, l: 108 },
  ];
  const bedScenarios = [
    { slug: "108-inch-wide-back", kw: "108 inch wide back", title: "108\" Wide Back", ov: 4, bolt: 108 },
    { slug: "44-inch-cotton-horizontal-seam", kw: "44 inch cotton horizontal seam", title: "44\" Horizontal Seam", ov: 4, bolt: 44 },
    { slug: "44-inch-cotton-vertical-seam", kw: "44 inch cotton vertical seam", title: "44\" Vertical Seam", ov: 4, bolt: 44 },
    { slug: "6-inch-longarm-overage", kw: "6 inch longarm overage", title: "6\" Longarm Overage", ov: 6, bolt: 44 },
    { slug: "5-inch-longarm-overage", kw: "5 inch longarm overage", title: "5\" Longarm Overage", ov: 5, bolt: 44 },
    { slug: "2-inch-domestic-basting-margin", kw: "2 inch domestic basting margin", title: "2\" Domestic Margin", ov: 2, bolt: 44 },
    { slug: "118-inch-extra-wide-backing", kw: "118 inch extra wide backing", title: "118\" Wide Back", ov: 4, bolt: 118 },
    { slug: "90-inch-minky-backing", kw: "90 inch minky backing", title: "90\" Minky Back", ov: 4, bolt: 90 },
    { slug: "54-inch-linen-backing", kw: "54 inch linen backing", title: "54\" Linen Back", ov: 4, bolt: 54 },
    { slug: "42-inch-batik-backing", kw: "42 inch batik backing", title: "42\" Batik Back", ov: 4, bolt: 42 },
  ];
  for (const b of bedSizes) {
    for (const s of bedScenarios) {
      pushInfo(
        "quilt-size-backing-yardage",
        `${b.name}-quilt-backing-yardage-${s.slug}`,
        `${b.name.replace(/-/g, " ")} quilt backing yardage ${s.kw}`,
        `${b.label} Quilt Backing Yardage: ${s.title} Formula`,
        `Exact yardage and cut dimensions for a ${b.label} (${b.w}x${b.l}") quilt using ${s.kw}.`,
        `${s.kw} quilt fabric`,
        { w: b.w, l: b.l, overage: s.ov, bolt: s.bolt, wideBolt: 108 }
      );
    }
  }

  // 1C. 80 Specialty Quilt Shapes, Mattress Drops & Runner/Wall-Hanging Backing Math
  const specialShapes = [
    ["twin-xl-dorm-quilt-backing-yardage", "twin xl dorm quilt backing yardage", "Twin XL Dorm Quilt Backing Yardage", 68, 95],
    ["oversized-queen-pillow-top-quilt-backing", "oversized queen pillow top quilt backing yardage", "Oversized Queen Pillow-Top Backing", 96, 108],
    ["oversized-king-deep-mattress-quilt-backing", "oversized king deep mattress quilt backing yardage", "Oversized King Deep-Mattress Backing", 116, 112],
    ["toddler-bed-quilt-backing-yardage-guide", "toddler bed quilt backing yardage", "Toddler Bed Quilt Backing Yardage", 42, 58],
    ["lap-quilt-wheelchair-backing-yardage", "lap quilt wheelchair backing yardage", "Lap & Wheelchair Quilt Backing", 40, 48],
    ["couch-throw-quilt-backing-yardage", "couch throw quilt backing yardage", "Couch Throw Quilt Backing Yardage", 55, 70],
    ["long-bed-runner-quilt-backing-yardage", "bed runner quilt backing yardage", "Bed Runner Quilt Backing Yardage", 24, 96],
    ["table-runner-quilt-backing-yardage", "table runner quilt backing yardage", "Table Runner Quilt Backing Math", 16, 72],
    ["mini-wall-hanging-quilt-backing-yardage", "mini wall hanging quilt backing yardage", "Wall Hanging Quilt Backing Math", 24, 30],
    ["rag-quilt-backing-square-yardage-math", "rag quilt backing yardage", "Rag Quilt Backing Square Yardage", 60, 72],
    ["t-shirt-quilt-backing-yardage-guide", "t-shirt quilt backing yardage", "T-Shirt Quilt Backing Yardage", 64, 80],
    ["memory-quilt-backing-yardage-calculator", "memory quilt backing yardage", "Memory Quilt Backing Yardage", 60, 75],
    ["jelly-roll-race-quilt-backing-yardage", "jelly roll race quilt backing yardage", "Jelly Roll Race Quilt Backing", 50, 64],
    ["layer-cake-quilt-backing-yardage", "layer cake quilt backing yardage", "Layer Cake Quilt Backing Yardage", 60, 70],
    ["charm-pack-baby-quilt-backing-yardage", "charm pack baby quilt backing yardage", "Charm Pack Baby Quilt Backing", 36, 42],
    ["fat-quarter-throw-quilt-backing-yardage", "fat quarter throw quilt backing yardage", "Fat Quarter Throw Quilt Backing", 58, 72],
    ["hexagon-quilt-backing-yardage-allowance", "hexagon quilt backing yardage allowance", "Hexagon Quilt Backing Allowance", 66, 78],
    ["double-wedding-ring-scalloped-backing-math", "double wedding ring scalloped quilt backing yardage", "Double Wedding Ring Backing Math", 88, 102],
    ["round-circular-quilt-backing-yardage", "round circular quilt backing yardage", "Round & Circular Quilt Backing", 72, 72],
    ["bunk-bed-narrow-quilt-backing-yardage", "bunk bed narrow quilt backing yardage", "Bunk Bed Quilt Backing Yardage", 60, 86],
  ];
  const dropModifiers = [
    { suffix: "", kwAdd: "", titleAdd: "", ov: 4 },
    { suffix: "-with-prewash-shrinkage", kwAdd: " with prewash shrinkage", titleAdd: " + Shrinkage", ov: 5 },
    { suffix: "-for-high-loft-batting", kwAdd: " for high loft batting", titleAdd: " (High Loft)", ov: 6 },
    { suffix: "-with-directional-print", kwAdd: " with directional print", titleAdd: " (Directional)", ov: 4 },
  ];
  for (const [sBase, kwBase, tBase, w, l] of specialShapes) {
    for (const m of dropModifiers) {
      pushInfo(
        "quilt-size-backing-yardage",
        `${sBase}${m.suffix}`,
        `${kwBase}${m.kwAdd}`,
        `${tBase}${m.titleAdd}`,
        `Step-by-step backing yardage calculation for ${kwBase}${m.kwAdd} (${w}x${l}" base top).`,
        `quilt backing fabric for ${kwBase}`,
        { w, l, overage: m.ov, bolt: 44, wideBolt: 108 }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 2: wide-back-fabrics (EXACTLY 180 informational)
  // -----------------------------------------------------------------------
  const wideSubjects = [
    "108-inch cotton sateen", "108-inch quilting cotton", "108-inch batik", "108-inch flannel",
    "108-inch unbleached muslin", "108-inch organic cotton", "108-inch tone-on-tone blender",
    "108-inch digital print", "108-inch yarn-dyed gingham", "108-inch brushed twill",
    "118-inch king sateen", "118-inch sheeting cotton", "118-inch unbleached wide muslin",
    "90-inch cuddle minky", "90-inch plush fleece", "90-inch wide flannel",
    "108-inch lawn cotton", "108-inch linen-cotton blend", "108-inch chambray", "108-inch polka dot print",
  ]; // 20
  const wideAngles = [
    { slug: "prewash-shrinkage-rate", kw: "prewash shrinkage rate", title: "Prewash Shrinkage & Sizing Math" },
    { slug: "how-to-square-double-folded-bolt", kw: "how to square double folded bolt", title: "How to Square a Double-Folded Bolt" },
    { slug: "usable-width-after-selvages", kw: "usable width after selvages", title: "True Usable Width After Selvages" },
    { slug: "longarm-tension-needle-size", kw: "longarm tension and needle size", title: "Longarm Tension & Needle Sizing" },
    { slug: "pressing-center-crease-removal", kw: "removing stubborn center bolt crease", title: "Removing Stubborn Bolt Creases" },
    { slug: "thread-count-needle-deflection", kw: "thread count and needle deflection", title: "Thread Count & Stitch Quality" },
    { slug: "cutting-straight-grain-on-grain", kw: "finding straight grain for cutting", title: "Finding Straight Grain Before Cutting" },
    { slug: "prewashing-color-bleed-prevention", kw: "preventing color bleed when prewashing", title: "Preventing Color Bleed on First Wash" },
    { slug: "drape-crinkle-after-quilting", kw: "drape and crinkle after quilting", title: "Drape & Quilt Crinkle Behavior" },
  ]; // 9 => 20 * 9 = 180 exact!
  for (const subj of wideSubjects) {
    for (const ang of wideAngles) {
      pushInfo(
        "wide-back-fabrics",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} quilt backing ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Technical quilting guide on ${ang.kw} for ${subj} wide quilt backing fabric.`,
        `${subj.replace(/-/g, " ")} wide quilt backing fabric`,
        { wideType: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 3: standard-width-piecing (EXACTLY 210 informational)
  // -----------------------------------------------------------------------
  const pieceSubjects = [
    "2-panel horizontal seam", "2-panel vertical seam", "3-panel horizontal seam",
    "3-panel vertical center panel", "john flynn diagonal pieced backing", "offset vertical seam",
    "scrappy striped pieced backing", "directional print horizontal piecing", "directional print vertical piecing",
    "plaid matching pieced backing", "floral motif matching pieced back", "batik 42-inch pieced backing",
    "flannel 44-inch pieced backing", "linen 54-inch pieced backing", "half-inch pressed open seam",
    "french seam quilt backing", "flat-felled quilt backing seam", "selvage removal before piecing",
    "pieced backing with orphan blocks", "jelly-roll strip insert backing", "color-blocked 3-fabric backing",
  ]; // 21
  const pieceAngles = [
    { slug: "yardage-formula-and-cut-plan", kw: "yardage formula and cut plan", title: "Yardage Formula & Cut Plan" },
    { slug: "seam-allowance-pressing-guide", kw: "seam allowance and pressing guide", title: "Seam Allowance & Pressing Guide" },
    { slug: "longarm-roller-loading-direction", kw: "longarm roller loading direction", title: "Longarm Loading Direction Rules" },
    { slug: "preventing-seam-puckering", kw: "preventing seam puckering", title: "How to Prevent Seam Puckering" },
    { slug: "saving-yardage-vs-alternative", kw: "how much yardage it saves", title: "Yardage Savings Breakdown" },
    { slug: "stitch-length-and-thread-weight", kw: "stitch length and thread weight", title: "Best Stitch Length & Thread Weight" },
    { slug: "squaring-after-piecing", kw: "squaring backing after piecing", title: "Squaring the Backing After Piecing" },
    { slug: "avoiding-center-seam-stress", kw: "avoiding center seam stress", title: "Avoiding Center Seam Stress" },
    { slug: "cutting-selvages-accurately", kw: "trimming selvages cleanly", title: "Trimming Selvages Cleanly" },
    { slug: "estimating-offcut-leftovers", kw: "estimating leftover offcuts", title: "Estimating Leftover Offcuts" },
  ]; // 10 => 21 * 10 = 210 exact!
  for (const subj of pieceSubjects) {
    for (const ang of pieceAngles) {
      pushInfo(
        "standard-width-piecing",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} quilt backing ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Practical piecing tutorial covering ${ang.kw} for ${subj} quilt backings.`,
        `44 inch quilting cotton and walking foot for pieced backing`,
        { pieceType: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 4: longarm-overage-basting (EXACTLY 170 informational)
  // -----------------------------------------------------------------------
  const longarmSubjects = [
    "4-inch longarm overage rule", "5-inch longarm overage rule", "6-inch heirloom overage rule",
    "red snapper leader loading", "zippered leader cloth loading", "pinned canvas leader loading",
    "magnetic frame bar loading", "side tension clamp placement", "domestic machine spray basting",
    "floor pin basting technique", "tabletop board basting method", "wall vertical basting method",
    "pool noodle quilt rolling", "curved basting pin spacing", "starch prep for stretchy backings",
    "squaring crooked backing edges", "marking quilt top centerlines",
  ]; // 17
  const longarmAngles = [
    { slug: "step-by-step-prep-checklist", kw: "step by step prep checklist", title: "Step-by-Step Prep Checklist" },
    { slug: "why-longarmers-require-it", kw: "why longarmers require it", title: "Why Longarmers Require It" },
    { slug: "preventing-back-tucks-and-pleats", kw: "preventing backing tucks and pleats", title: "Preventing Backing Tucks & Pleats" },
    { slug: "queen-and-king-size-adjustments", kw: "queen and king size adjustments", title: "Queen & King Adjustments" },
    { slug: "high-loft-batting-shrinkage-factor", kw: "high loft batting shrinkage factor", title: "High-Loft Batting Factor" },
    { slug: "directional-print-orientation-rules", kw: "directional print orientation rules", title: "Directional Print Rules" },
    { slug: "seam-direction-on-frame-rollers", kw: "seam direction on frame rollers", title: "Seam Direction on Rollers" },
    { slug: "common-drop-off-mistakes", kw: "common longarm drop off mistakes", title: "Common Drop-Off Mistakes" },
    { slug: "domestic-vs-longarm-differences", kw: "domestic vs longarm differences", title: "Domestic vs. Longarm Margin" },
    { slug: "edge-stay-stitching-guide", kw: "stay stitching outer edges", title: "Stay-Stitching Outer Edges" },
  ]; // 10 => 17 * 10 = 170 exact!
  for (const subj of longarmSubjects) {
    for (const ang of longarmAngles) {
      pushInfo(
        "longarm-overage-basting",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Detailed longarm and basting preparation guide on ${ang.kw} for ${subj}.`,
        `Odif 505 basting spray and curved quilting basting pins`,
        { longarmTopic: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 5: leftovers-binding-scraps (EXACTLY 170 informational)
  // -----------------------------------------------------------------------
  const scrapSubjects = [
    "4-inch wide backing trim strip", "6-inch wide backing trim strip", "8-inch wide backing trim strip",
    "10-inch wide backing trim strip", "12-inch wide backing trim strip", "16-inch wide backing offcut",
    "18-inch wide backing offcut", "24-inch wide backing leftover", "2.25-inch straight grain binding",
    "2.5-inch double-fold binding", "continuous bias binding from scrap square", "quilt hanging sleeve from trim",
    "matching pillow sham from leftovers", "afterquilt pieced scrap backing", "embroidered quilt label from trim",
    "scrappy cornerstone backing insert", "self-binding fold-over backing method",
  ]; // 17
  const scrapAngles = [
    { slug: "how-many-binding-strips-yielded", kw: "how many binding strips it yields", title: "Binding Strip Yield Math" },
    { slug: "exact-cutting-layout-steps", kw: "exact cutting layout steps", title: "Exact Cutting Layout Steps" },
    { slug: "diagonal-45-degree-joining-math", kw: "45 degree diagonal join math", title: "45° Diagonal Join Math" },
    { slug: "baby-and-throw-quilt-uses", kw: "baby and throw quilt uses", title: "Baby & Throw Quilt Uses" },
    { slug: "queen-and-king-perimeter-math", kw: "queen and king perimeter math", title: "Queen & King Perimeter Math" },
    { slug: "preventing-bias-stretch-distortion", kw: "preventing bias stretch distortion", title: "Preventing Bias Stretch" },
    { slug: "pressing-and-folding-workflow", kw: "pressing and folding workflow", title: "Pressing & Folding Workflow" },
    { slug: "dollar-savings-per-quilt", kw: "how much money it saves", title: "Real Dollar Savings Per Quilt" },
    { slug: "organizing-and-storing-trims", kw: "organizing and storing leftover trims", title: "Storing & Labeling Offcuts" },
    { slug: "matching-grainline-with-quilt-top", kw: "matching grainline cleanly", title: "Grainline & Drape Matching" },
  ]; // 10 => 17 * 10 = 170 exact!
  for (const subj of scrapSubjects) {
    for (const ang of scrapAngles) {
      pushInfo(
        "leftovers-binding-scraps",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Zero-waste quilting guide explaining ${ang.kw} for ${subj}.`,
        `slotted strip cutting quilting ruler and Wonder Clips`,
        { scrapTopic: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 6: fabric-types-cost-analysis (EXACTLY 150 informational)
  // -----------------------------------------------------------------------
  const costSubjects = [
    "108-inch wide back vs 44-inch cotton", "cotton sateen vs quilting cotton backing",
    "flannel vs cotton quilt backing", "minky vs fleece quilt backing", "unbleached muslin vs bleached muslin",
    "bedsheet vs quilting cotton backing", "linen blend vs 100-percent cotton backing",
    "batik vs regular cotton backing", "chambray vs solid cotton backing", "voile and lawn vs quilting cotton",
    "double gauze vs flannel backing", "sherpa vs minky quilt backing", "organic cotton vs conventional wide back",
    "118-inch wide back vs 3-panel 44-inch", "clearance 44-inch bolts vs full-price 108-inch",
  ]; // 15
  const costAngles = [
    { slug: "total-cost-breakdown-by-quilt-size", kw: "total cost breakdown by quilt size", title: "Total Cost Breakdown by Size" },
    { slug: "longarm-quilting-performance", kw: "longarm quilting performance", title: "Longarm Frame Performance" },
    { slug: "shrinkage-and-wash-durability", kw: "shrinkage and wash durability", title: "Shrinkage & Wash Durability" },
    { slug: "needle-size-and-thread-compatibility", kw: "needle size and thread compatibility", title: "Needle & Thread Compatibility" },
    { slug: "weight-and-warmth-comparison", kw: "weight and warmth comparison", title: "Weight & Warmth Compared" },
    { slug: "seam-bulk-and-piecing-time", kw: "seam bulk and piecing time", title: "Seam Bulk & Piecing Time" },
    { slug: "best-batting-pairing-guide", kw: "best batting pairing guide", title: "Best Batting Pairing Guide" },
    { slug: "drape-softness-after-five-washes", kw: "drape and softness after washing", title: "Softness After 5 Washes" },
    { slug: "budget-sweet-spot-price-per-yard", kw: "price per yard break-even point", title: "Price-Per-Yard Break-Even" },
    { slug: "pros-cons-for-beginners", kw: "pros and cons for beginner quilters", title: "Beginner Pros & Cons" },
  ]; // 10 => 15 * 10 = 150 exact!
  for (const subj of costSubjects) {
    for (const ang of costAngles) {
      pushInfo(
        "fabric-types-cost-analysis",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Cost and textile comparison analyzing ${ang.kw} for ${subj}.`,
        `108 inch wide quilt backing fabric cotton vs flannel`,
        { costTopic: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 7: quilting-rulers-templates (EXACTLY 100 informational)
  // -----------------------------------------------------------------------
  const rulerSubjects = [
    "6.5x24.5-inch acrylic quilting ruler", "8.5x24-inch wide yardage ruler", "12.5-inch square quilting ruler",
    "16.5-inch squaring ruler", "20.5-inch oversized quilt square", "slotted strip cutting ruler",
    "45-degree bias angle markings", "60-degree triangle markings", "non-slip ruler grip dots",
    "suction cup ruler handles",
  ]; // 10
  const rulerAngles = [
    { slug: "squaring-long-backing-yardage", kw: "squaring long backing yardage", title: "Squaring Long Yardage Cleanly" },
    { slug: "preventing-ruler-slip-and-drift", kw: "preventing ruler slip and drift", title: "Stopping Ruler Slip & Drift" },
    { slug: "reading-eighth-inch-grid-lines", kw: "reading eighth inch markings accurately", title: "Reading 1/8\" & 1/4\" Lines" },
    { slug: "hand-placement-and-finger-safety", kw: "hand placement and finger safety", title: "Safe Hand Placement Guide" },
    { slug: "cutting-double-folded-108-wide-back", kw: "cutting double folded 108 wide back", title: "Cutting Folded 108\" Wide Back" },
    { slug: "trimming-selvages-straight", kw: "trimming selvages straight", title: "Trimming Selvages Straight" },
    { slug: "left-handed-measurement-reading", kw: "left handed measurement reading", title: "Left-Handed Reading Tips" },
    { slug: "cleaning-and-preventing-acrylic-scratches", kw: "cleaning acrylic rulers without fogging", title: "Cleaning & Scratch Care" },
    { slug: "hanging-and-flat-storage-methods", kw: "storing long quilting rulers flat", title: "Flat & Rack Storage Guide" },
    { slug: "choosing-right-ruler-size-for-table", kw: "choosing right size for cutting table", title: "Matching Ruler to Table Size" },
  ]; // 10 => 10 * 10 = 100 exact!
  for (const subj of rulerSubjects) {
    for (const ang of rulerAngles) {
      pushInfo(
        "quilting-rulers-templates",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Practical quilting ruler technique guide covering ${ang.kw} using a ${subj}.`,
        `Creative Grids 6.5 x 24.5 inch non slip quilting ruler`,
        { rulerTopic: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 8: self-healing-cutting-mats (EXACTLY 100 informational)
  // -----------------------------------------------------------------------
  const matSubjects = [
    "24x36-inch self-healing cutting mat", "36x48-inch studio table cutting mat", "18x24-inch compact cutting mat",
    "rotating self-healing cutting mat", "5-ply pvc vs polypropylene mat", "double-sided inch and metric mat",
    "foldable travel cutting mat", "warped cutting mat flattening", "cotton lint removal from mat grooves",
    "full-table twin-mat joining setup",
  ]; // 10
  const matAngles = [
    { slug: "cutting-108-inch-folded-backing", kw: "cutting 108 inch folded backing", title: "Cutting Folded 108\" Backing" },
    { slug: "extending-rotary-blade-lifespan", kw: "extending rotary blade lifespan", title: "Extending Blade Lifespan" },
    { slug: "proper-flat-storage-and-heat-safety", kw: "heat safety and flat storage", title: "Heat Safety & Flat Storage" },
    { slug: "soaking-and-rehydrating-surface", kw: "cleaning and rehydrating surface", title: "Cleaning & Rehydrating Guide" },
    { slug: "preventing-deep-gouge-channels", kw: "preventing deep cut channels", title: "Preventing Deep Cut Grooves" },
    { slug: "matching-mat-grid-to-acrylic-ruler", kw: "using ruler lines vs mat grid", title: "Ruler Lines vs. Mat Grid" },
    { slug: "ideal-cutting-table-height-ergonomics", kw: "ideal cutting table height", title: "Ergonomic Table Height Math" },
    { slug: "cutting-four-to-eight-fabric-layers", kw: "cutting multiple fabric layers", title: "Cutting 4–8 Backing Layers" },
    { slug: "eliminating-new-mat-pvc-odor", kw: "removing new pvc mat smell", title: "Removing New Mat Odor Safely" },
    { slug: "when-to-replace-worn-cutting-mat", kw: "signs it is time to replace mat", title: "When to Replace a Worn Mat" },
  ]; // 10 => 10 * 10 = 100 exact!
  for (const subj of matSubjects) {
    for (const ang of matAngles) {
      pushInfo(
        "self-healing-cutting-mats",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Studio cutting mat guide detailing ${ang.kw} for ${subj}.`,
        `OLFA 24 x 36 inch self healing rotary cutting mat`,
        { matTopic: subj, angle: ang.slug }
      );
    }
  }

  // -----------------------------------------------------------------------
  // CLUSTER 9: rotary-cutters-blades (EXACTLY 100 informational)
  // -----------------------------------------------------------------------
  const cutterSubjects = [
    "60mm heavy-duty rotary cutter", "45mm standard rotary cutter", "28mm detail rotary cutter",
    "ergonomic palm-grip rotary cutter", "squeeze-trigger safety rotary cutter", "titanium-coated rotary blades",
    "tungsten SKS-7 steel rotary blades", "skip-stitch and pinking rotary blades", "rotary blade sharpening tools",
    "used rotary blade safe disposal",
  ]; // 10
  const cutterAngles = [
    { slug: "cutting-thick-wide-quilt-backing", kw: "cutting thick wide quilt backing", title: "Cutting Thick Wide Backings" },
    { slug: "preventing-skipped-threads-and-fraying", kw: "preventing skipped threads", title: "Fixing Skipped Threads" },
    { slug: "how-often-to-change-blades", kw: "how often to change blades", title: "Blade Replacement Schedule" },
    { slug: "wrist-and-arthritis-ergonomics", kw: "wrist comfort and ergonomics", title: "Wrist & Arthritis Ergonomics" },
    { slug: "slicing-flannel-and-minky-cleanly", kw: "cutting flannel and minky cleanly", title: "Cutting Flannel & Minky" },
    { slug: "proper-blade-angle-against-ruler", kw: "blade angle against acrylic ruler", title: "Correct Angle Against Rulers" },
    { slug: "cleaning-lint-and-oiling-axle", kw: "cleaning lint and oiling blade", title: "Cleaning Lint & Oiling Axle" },
    { slug: "switching-blade-for-left-hand-use", kw: "switching blade for left handers", title: "Left-Handed Blade Assembly" },
    { slug: "blade-cost-per-quilt-math", kw: "blade cost per quilt project", title: "Blade Cost Per Quilt Math" },
    { slug: "studio-safety-lock-habits", kw: "blade safety lock habits", title: "Studio Safety Lock Habits" },
  ]; // 10 => 10 * 10 = 100 exact!
  for (const subj of cutterSubjects) {
    for (const ang of cutterAngles) {
      pushInfo(
        "rotary-cutters-blades",
        `${subj}-${ang.slug}`,
        `${subj.replace(/-/g, " ")} ${ang.kw}`,
        `${subj.replace(/\b\w/g, (c) => c.toUpperCase())}: ${ang.title}`,
        `Rotary cutting guide explaining ${ang.kw} with ${subj}.`,
        `OLFA 60mm ergonomic rotary cutter and titanium blades`,
        { cutterTopic: subj, angle: ang.slug }
      );
    }
  }

  return specs;
}

const infoSpecs = buildInformationalSpecs();
if (TRANSACTIONAL_SPECS.length !== 50) {
  throw new Error(`Expected 50 transactional, got ${TRANSACTIONAL_SPECS.length}`);
}
if (infoSpecs.length !== 1500) {
  throw new Error(`Expected 1500 informational, got ${infoSpecs.length}`);
}

// Group slugs by cluster for zero-orphan interlinking
const txByCluster = new Map();
const infoByCluster = new Map();
for (const t of TRANSACTIONAL_SPECS) {
  if (!txByCluster.has(t.cluster)) txByCluster.set(t.cluster, []);
  txByCluster.get(t.cluster).push(t.slug);
}
for (const inf of infoSpecs) {
  if (!infoByCluster.has(inf.cluster)) infoByCluster.set(inf.cluster, []);
  infoByCluster.get(inf.cluster).push(inf.slug);
}

const plan = [];
let idCounter = 1;

// Build 50 transactional entries
TRANSACTIONAL_SPECS.forEach((t, idx) => {
  const clusterTx = txByCluster.get(t.cluster) || [];
  const clusterInf = infoByCluster.get(t.cluster) || [];
  const tPos = clusterTx.indexOf(t.slug);
  const related = [
    clusterTx[(tPos + 1) % clusterTx.length],
    clusterTx[(tPos + 2) % clusterTx.length],
    clusterInf[(idx * 5) % clusterInf.length],
    clusterInf[(idx * 5 + 1) % clusterInf.length],
    clusterInf[(idx * 5 + 2) % clusterInf.length],
    clusterInf[(idx * 5 + 3) % clusterInf.length],
  ].filter((s, i, arr) => s && s !== t.slug && arr.indexOf(s) === i);

  plan.push({
    id: idCounter++,
    type: "transactional",
    cluster: t.cluster,
    slug: t.slug,
    primaryKeyword: t.kw,
    secondaryKeywords: [
      `${t.kw} comparison`,
      `${t.cluster.replace(/-/g, " ")} buying guide`,
      t.focus,
      "quilt backing studio review",
    ],
    searchIntentSummary: `Commercial buyer's guide and hands-on product comparison for ${t.kw}.`,
    title: trimTitle(t.title),
    metaDescription: buildMetaDesc(
      `Compare the ${t.kw} side by side with real quilting specs, pros, cons, and pricing.`,
      "Find the best option for your quilt backing studio."
    ),
    relatedClusterSlugs: related,
    amazonProductFocus: t.focus,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage: true,
    uniqueVisualBrief: {
      subject: t.subject,
      action: "arranged cleanly for a quilting studio comparison shoot",
      setting: SETTINGS[idx % SETTINGS.length],
      lighting: LIGHTINGS[(idx * 2 + 1) % LIGHTINGS.length],
      palette: PALETTES[(idx * 3 + 2) % PALETTES.length],
      cameraAngle: CAMERA_ANGLES[idx % CAMERA_ANGLES.length],
    },
    status: "pending",
  });
});

// Build 1,500 informational entries
infoSpecs.forEach((inf, idx) => {
  const clusterTx = txByCluster.get(inf.cluster) || [];
  const clusterInf = infoByCluster.get(inf.cluster) || [];
  const iPos = clusterInf.indexOf(inf.slug);
  const related = [
    clusterTx[idx % clusterTx.length],
    clusterTx[(idx + 1) % clusterTx.length],
    clusterInf[(iPos + 1) % clusterInf.length],
    clusterInf[(iPos + 2) % clusterInf.length],
    clusterInf[(iPos + clusterInf.length - 1) % clusterInf.length],
    clusterInf[(iPos + 7) % clusterInf.length],
  ].filter((s, i, arr) => s && s !== inf.slug && arr.indexOf(s) === i);

  plan.push({
    id: idCounter++,
    type: "informational",
    cluster: inf.cluster,
    slug: inf.slug,
    primaryKeyword: inf.kw,
    secondaryKeywords: [
      `${inf.kw} chart`,
      `${inf.kw} formula`,
      `${inf.cluster.replace(/-/g, " ")} guide`,
      "quilt backing math",
    ],
    searchIntentSummary: inf.intentSummary,
    title: inf.title,
    metaDescription: buildMetaDesc(
      `Learn exact ${inf.kw} math, longarm overage margins, seam orientation, and leftover trim tips.`,
      `Clear ${inf.cluster.replace(/-/g, " ")} reference.`
    ),
    relatedClusterSlugs: related,
    amazonProductFocus: inf.focus,
    params: inf.params,
    targetWords: "900-1300",
    minWords: 850,
    requiresImage: false,
    uniqueVisualBrief: null,
    status: "pending",
  });
});

// Write compact JSONL (1 object per line)
fs.writeFileSync(OUT_PATH, plan.map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");
console.log(
  `Generated ${OUT_PATH}: ${plan.length} total (${plan.filter((p) => p.type === "transactional").length} transactional, ${plan.filter((p) => p.type === "informational").length} informational).`
);
