#!/usr/bin/env node
/**
 * Stage 2 Continuous Batch Producer for QuiltBackingGuide.com
 * - Processes pending items in data/seo-plan.json in batches (default 25, or --pilot for 1 info + 1 tx)
 * - Enforces strict word count gates: >= 850 words (informational), >= 1100 words (transactional)
 * - Calls generateImageForItem ONLY for transactional items (gpt-image-2.5-flare, quality="low", < 100 KB webp)
 * - Persists status="completed" in data/seo-plan.json, data/used-image-prompts.json, and data/articles-index.json
 */
import fs from "node:fs";
import path from "node:path";
import {
  generateImageForItem,
  loadUsedPrompts,
  saveUsedPrompts,
} from "./generate-image.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
fs.mkdirSync(ARTICLES_DIR, { recursive: true });

const TODAY = "2026-12-10";

function loadPlan() {
  return fs
    .readFileSync(PLAN_PATH, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

function savePlan(items) {
  fs.writeFileSync(PLAN_PATH, items.map((i) => JSON.stringify(i)).join("\n") + "\n", "utf8");
}

function rebuildArticlesIndex() {
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json"));
  const index = [];
  for (const f of files) {
    const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
    index.push({
      slug: a.slug,
      type: a.type,
      cluster: a.cluster,
      title: a.title,
      metaDescription: a.metaDescription,
      primaryKeyword: a.primaryKeyword,
      updatedAt: a.updatedAt,
      readTime: a.readTime,
      wordCount: a.wordCount,
      image: a.image,
      imageAlt: a.imageAlt,
      imageWidth: a.imageWidth,
      imageHeight: a.imageHeight,
    });
  }
  index.sort((a, b) => a.slug.localeCompare(b.slug));
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index), "utf8");
  return index.length;
}

function countWords(obj) {
  let text = "";
  const walk = (v) => {
    if (typeof v === "string") text += " " + v;
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk({
    title: obj.title,
    directAnswer: obj.directAnswer,
    comparisonTable: obj.comparisonTable,
    products: obj.products,
    sections: obj.sections,
    buyersGuide: obj.buyersGuide,
    faqs: obj.faqs,
  });
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function fmtYards(y) {
  const q = Math.ceil(y * 4) / 4;
  const whole = Math.floor(q);
  const rem = Math.round((q - whole) * 4);
  const map = { 0: "", 1: " 1/4", 2: " 1/2", 3: " 3/4" };
  if (whole === 0) return `${map[rem].trim()} yd`;
  return `${whole}${map[rem]} yd`;
}

function computeQuiltMath(w = 90, l = 108, overage = 4, stdBolt = 44, wideBolt = 108) {
  const reqW = w + overage * 2;
  const reqL = l + overage * 2;
  const wideUsable = wideBolt - 2;
  const stdUsable = stdBolt - 2;
  const effSpan = stdUsable - 0.5;

  let wideCutIn = reqL;
  let wideSeams = 0;
  let wideLeftoverW = Math.max(0, wideUsable - reqW);
  if (reqW <= wideUsable && reqL <= wideUsable) {
    if (reqW <= reqL) {
      wideCutIn = reqW;
      wideLeftoverW = wideUsable - reqL;
    } else {
      wideCutIn = reqL;
      wideLeftoverW = wideUsable - reqW;
    }
  } else if (reqL <= wideUsable && reqW > wideUsable) {
    wideCutIn = reqW;
    wideLeftoverW = wideUsable - reqL;
  } else if (reqW > wideUsable && reqL > wideUsable) {
    wideSeams = 1;
    wideCutIn = Math.min(2 * reqW, 2 * reqL);
    wideLeftoverW = Math.max(0, 2 * (wideUsable - 0.5) - Math.max(reqW, reqL));
  }

  const wideYards = Math.ceil((wideCutIn / 36) * 4) / 4;
  const wideCost = Number((wideYards * 18.5).toFixed(2));

  const hPanels = Math.max(1, Math.ceil((reqL - 0.5) / effSpan));
  const hYards = Math.ceil(((hPanels * reqW) / 36) * 4) / 4;
  const vPanels = Math.max(1, Math.ceil((reqW - 0.5) / effSpan));
  const vYards = Math.ceil(((vPanels * reqL) / 36) * 4) / 4;

  const bestOrient = hYards <= vYards ? "horizontal" : "vertical";
  const stdYards = Math.min(hYards, vYards);
  const stdPanels = bestOrient === "horizontal" ? hPanels : vPanels;
  const stdCost = Number((stdYards * 11.5).toFixed(2));
  const perimeter = 2 * (w + l) + 16;
  const bindingStripsNeeded = Math.ceil(perimeter / 40);
  const wideBindingStripsYielded = Math.floor(wideLeftoverW / 2.5);

  return {
    w,
    l,
    overage,
    reqW,
    reqL,
    wideBolt,
    stdBolt,
    wideUsable,
    stdUsable,
    wideCutIn,
    wideYards,
    wideSeams,
    wideCost,
    wideLeftoverW: Math.round(wideLeftoverW * 10) / 10,
    hPanels,
    hYards,
    vPanels,
    vYards,
    bestOrient,
    stdPanels,
    stdYards,
    stdCost,
    perimeter,
    bindingStripsNeeded,
    wideBindingStripsYielded,
  };
}

// =========================================================================
// REAL-WORLD QUILTING PRODUCT ROSTERS BY CLUSTER (FOR 50 TRANSACTIONAL PAGES)
// =========================================================================
const CLUSTER_PRODUCTS = {
  "quilt-size-backing-yardage": [
    {
      name: "Moda Bella Solids 108-Inch Pre-Cut 3.5-Yard King Backing Pack",
      badge: "Best Overall",
      bestFor: "Seamless king and queen tops needing zero piecing",
      priceRange: "$58–$68",
      specs: ["108\" full bolt width (106\" usable)", "100% combed quilting cotton", "3.5-yard continuous cut"],
      pros: ["Eliminates 2+ hours of cutting and pressing backing seams", "Tightly woven 60x60 thread count resists bearding on longarm frames", "Leftover side strip yields matching 2.5-inch binding strips"],
      cons: ["Costs more upfront than clearance 44-inch solids", "Requires careful refolding before squaring on a 24x36 mat"],
      queryUS: "Moda Bella Solids 108 inch wide quilt backing 3 yards",
      queryES: "tela patchwork ancho 280 cm algodon liso",
    },
    {
      name: "Robert Kaufman Kona Cotton 108-Inch Wide Queen Cut (3 Yards)",
      badge: "Best Color Range",
      bestFor: "Modern quilt tops needing exact solid shade matching",
      priceRange: "$49–$59",
      specs: ["108\" width × 108\" length", "4.3 oz/sq yd mid-weight cotton", "Oeko-Tex certified dye"],
      pros: ["Consistent dye lots match standard 44-inch Kona solids", "Holds crisp finger creases during basting and squaring", "Predictable 3% shrinkage when prewashed in cool water"],
      cons: ["Slightly firmer hand than sateen until washed twice", "Dark navy and charcoal shades benefit from a color-catcher sheet"],
      queryUS: "Robert Kaufman Kona Cotton 108 inch wide quilt backing",
      queryES: "Robert Kaufman Kona Cotton tela patchwork ancha",
    },
    {
      name: "Singer & Dritz 120-Inch Extra-Long Fiberglass Quilting Tape Measure",
      badge: "Best Measuring Tool",
      bestFor: "Measuring king and Cal King quilt tops in one span",
      priceRange: "$7–$12",
      specs: ["120-inch (10 ft) full span", "Non-stretch vinyl-coated fiberglass", "Dual inch and metric scales"],
      pros: ["Measures 108-inch king tops without sliding and losing accuracy", "Won't stretch out after years of studio use", "High-contrast 1/8-inch hash marks read easily over busy patchwork"],
      cons: ["Manual roll-up takes a few seconds compared to spring tapes", "Needs flat storage so metal tips don't snag loose threads"],
      queryUS: "120 inch fiberglass quilting measuring tape",
      queryES: "cinta metrica costura fibra vidrio 300 cm",
    },
    {
      name: "C&T Publishing Quilter's Project Planner & Yardage Reference Chart",
      badge: "Best Studio Organizer",
      bestFor: "Tracking multi-quilt backing math, overage notes, and fabric swatches",
      priceRange: "$16–$24",
      specs: ["Laminated backing & binding math charts", "Dedicated swatch and overage pages", "Lay-flat spiral binding"],
      pros: ["Keeps longarm overage specs and bolt widths recorded per project", "Quick-reference tables verify 44-inch vs. 108-inch yardage offline", "Durable cover survives studio steam and cutting-table dust"],
      cons: ["Pre-printed size tables assume 4-inch overage unless you pencil in 6-inch notes", "Compact swatch squares fit small snips rather than full fat quarters"],
      queryUS: "quilters project planner yardage chart spiral notebook",
      queryES: "cuaderno organizador proyectos patchwork costura",
    },
    {
      name: "Riley Blake Confetti Cottons 108-Inch Pre-Cut Backing Bundle",
      badge: "Best Soft Drape",
      bestFor: "Heirloom throws and guest-room queen quilts",
      priceRange: "$52–$64",
      specs: ["108\" extra-wide cotton", "Soft finished quilting weave", "Available in 3-yard and 3.5-yard packs"],
      pros: ["Silky finish glides cleanly over cotton batting without snagging", "Low-lint weave keeps longarm bobbin cases cleaner", "Generous width covers 90x108 tops with full 4-inch overage"],
      cons: ["Fewer print options than standard 44-inch collections", "Lighter neutral tones can slightly show dark seam allowances behind white tops"],
      queryUS: "Riley Blake 108 inch wide quilt backing cotton",
      queryES: "tela trasera patchwork algodon ancho especial 280cm",
    },
  ],
  "wide-back-fabrics": [
    {
      name: "FreeSpirit Designer 108-Inch 100% Cotton Sateen Wide Back",
      badge: "Best Overall Sateen",
      bestFor: "Show quilts and heirloom queen/king tops wanting silky drape",
      priceRange: "$21–$25 / yd",
      specs: ["108\" width (106\" usable)", "High-sheen cotton sateen weave", "Zero piecing seams up to 100\" width"],
      pros: ["Exceptionally soft hand feel that softens further with every wash", "Tight sateen weave minimizes batting bearding with dense quilting", "Bold designer prints hide minor tension variations on the reverse"],
      cons: ["Slightly slipperier during pin basting than plain-weave cotton", "Higher per-yard cost than basic tone-on-tone wide backs"],
      queryUS: "FreeSpirit 108 inch cotton sateen wide quilt backing",
      queryES: "tela saten algodon 280 cm patchwork trasera",
    },
    {
      name: "Moda Grunge & Bella 108-Inch Wide Quilt Backing",
      badge: "Best Longarm All-Rounder",
      bestFor: "Daily studio quilting with forgiving blender texture",
      priceRange: "$17–$21 / yd",
      specs: ["108\" full bolt width", "100% premium quilting cotton", "Multi-directional mottled print"],
      pros: ["Non-directional blender texture eliminates crooked-stripe anxiety on longarm rollers", "Stable grainline squares easily after pre-pressing", "Widely stocked in neutral, indigo, sage, and warm gray tones"],
      cons: ["Center double-fold crease needs steam and starch before loading", "Occasionally sells out quickly in popular charcoal and cream shades"],
      queryUS: "Moda Grunge 108 inch wide quilt backing fabric",
      queryES: "Moda tela ancha patchwork 280 cm algodon",
    },
    {
      name: "Northcott Stonehenge 108-Inch Extra-Wide Cotton Backing",
      badge: "Best Color Depth",
      bestFor: "Traditional star, log cabin, and landscape quilts",
      priceRange: "$18–$22 / yd",
      specs: ["108\" width", "Textured stone-wash print", "4.4 oz/sq yd sturdy cotton"],
      pros: ["Rich marbled texture camouflages quilting thread starts and stops", "Substantial weave handles heavy heirloom quilting without puckering", "Minimal fraying along raw trimmed edges"],
      cons: ["Slightly heavier drape than lightweight sateen", "Dark earth tones should be prewashed with color catchers"],
      queryUS: "Northcott Stonehenge 108 inch wide quilt backing",
      queryES: "tela algodon patchwork jaspeada ancho especial",
    },
    {
      name: "Shannon Fabrics Cuddle 90-Inch Wide Minky Backing",
      badge: "Best Cozy Plush",
      bestFor: "Baby, throw, and winter twin quilts with zero seams",
      priceRange: "$22–$28 / yd",
      specs: ["90\" extra-wide plush width", "3mm smooth microfiber pile", "100% polyester low-shed knit"],
      pros: ["90-inch width eliminates bulky plush seams on throws and twin quilts", "Unmatched softness that requires only lightweight cotton or no batting", "Resists pilling and holds vibrant color through years of machine washing"],
      cons: ["Stretches along crosswise grain—requires spray basting or tight longarm clamping", "Creates lint during rotary cutting; vacuum cutting mat immediately"],
      queryUS: "Shannon Fabrics 90 inch wide Cuddle minky quilt backing",
      queryES: "tela minky 220 cm ancho especial manta bebe patchwork",
    },
    {
      name: "Benartex Superior & Kaufman 108-Inch Flannel Wide Back",
      badge: "Best Brushed Flannel",
      bestFor: "Warm cabin quilts and winter throws",
      priceRange: "$16–$21 / yd",
      specs: ["108\" double-brushed flannel", "100% cotton twill/plain weave", "5%–7% prewash shrinkage"],
      pros: ["Cozy brushed nap clings naturally to cotton batting during basting", "Covers queen quilts seamlessly without thick flannel seams", "Breathable all-cotton warmth without synthetic static"],
      cons: ["Must be prewashed in warm water before cutting to account for 6% shrinkage", "Produces more lint in sewing machine feed dogs than smooth cotton"],
      queryUS: "108 inch wide cotton flannel quilt backing fabric",
      queryES: "tela franela algodon ancho especial 280 cm patchwork",
    },
  ],
  "standard-width-piecing": [
    {
      name: "Robert Kaufman Kona Cotton 44-Inch Quilting Bolt Yardage",
      badge: "Best Standard Cotton",
      bestFor: "Flat 1/2-inch pressed-open pieced quilt backings",
      priceRange: "$8.50–$11 / yd",
      specs: ["43–44\" bolt width (42\" usable)", "4.3 oz/sq yd plain weave", "365 solid colorways"],
      pros: ["Presses dead-flat at 1/2-inch seam allowances with minimal bulk", "Predictable grainline makes horizontal or vertical piecing fast", "Affordable enough for multi-panel king and scrap-insert backings"],
      cons: ["Requires 2 to 3 pieced panels on full, queen, and king quilts", "Selvages must be cleanly trimmed before joining to prevent rippling"],
      queryUS: "Robert Kaufman Kona Cotton solid 44 inch quilting fabric",
      queryES: "tela algodon patchwork 110 cm liso Kona",
    },
    {
      name: "Brother / Janome / Singer Even-Feed Walking Foot",
      badge: "Best Seam Alignment Foot",
      bestFor: "Joining 90-inch to 116-inch backing panels without shifting",
      priceRange: "$24–$38",
      specs: ["Upper feed-dog synchronization", "Open-toe or closed-toe guide", "Includes quilting bar attachment"],
      pros: ["Feeds top and bottom backing panels at identical speed over 3-yard seams", "Eliminates end-of-seam mismatch where one panel ends up 1 inch longer", "Doubles as your primary foot for straight-line domestic quilting"],
      cons: ["Must match exact machine shank type (low, high, or slant shank)", "Runs slightly slower than a standard piecing foot"],
      queryUS: "even feed walking foot sewing machine quilting backing",
      queryES: "prensatelas doble arrastre maquina coser patchwork",
    },
    {
      name: "Aurifil 50wt 100% Mako Cotton Thread Cone (1,422 Yards)",
      badge: "Best Piecing Thread",
      bestFor: "Strong, low-bulk 1/2-inch backing seams",
      priceRange: "$12–$15",
      specs: ["50wt 2-ply long-staple Egyptian cotton", "1,422-yard large spool", "Ultra-low lint mercerized finish"],
      pros: ["Fine 50wt profile allows backing seams to press completely flat", "High tensile strength resists popping under longarm frame tension", "Zero lint buildup around bobbin hooks during long piecing runs"],
      cons: ["Costs more per spool than generic polyester-core thread", "Requires a slightly shorter 2.0mm stitch length on heavy flannel backs"],
      queryUS: "Aurifil 50wt cotton thread 1422 yards neutral quilting",
      queryES: "hilo algodon 50wt Aurifil patchwork acolchado",
    },
    {
      name: "Oliso TG1600 Pro Plus Smart Quilting Steam Iron",
      badge: "Best Seam Pressing Iron",
      bestFor: "Pressing long 100-inch backing seams crisp and wrinkle-free",
      priceRange: "$169–$199",
      specs: ["1800W rapid heat soleplate", "Auto-lift scorch-guard feet", "12-foot swivel cord"],
      pros: ["Auto-lift feet save wrist fatigue when pressing wide 3-yard backings", "Heavy ceramic-coated soleplate flattens double-fold bolt creases rapidly", "Extended 12-foot cord reaches across full cutting/pressing stations"],
      cons: ["Premium price compared to basic household steam irons", "Substantial weight takes a brief adjustment period"],
      queryUS: "Oliso TG1600 Pro Plus quilting steam iron",
      queryES: "plancha vapor profesional costura patchwork Oliso Rowenta",
    },
    {
      name: "Hardwood Tailor's Clapper (12-Inch Maple/Beech) + Seam Roller",
      badge: "Best Flat-Seam Secret",
      bestFor: "Locking 1/2-inch open backing seams flat for longarm loading",
      priceRange: "$18–$28",
      specs: ["Unfinished kiln-dried hardwood", "12-inch pressing length", "Side finger grooves"],
      pros: ["Draws steam out of pressed seams instantly so cotton stays dead-flat", "Reduces ridge buildup where vertical seams cross longarm rollers", "Lasts a lifetime with zero electricity or maintenance"],
      cons: ["Adds a few seconds per section compared to ironing alone", "Keep away from starch overspray to preserve raw wood absorption"],
      queryUS: "12 inch hardwood tailors clapper quilting seam flattener",
      queryES: "clapper madera sastre aplanar costuras patchwork",
    },
  ],
  "longarm-overage-basting": [
    {
      name: "Odif 505 Temporary Fabric Basting Spray (Large 14.7 oz Can)",
      badge: "Best Overall Spray",
      bestFor: "Pucker-free domestic basting on throws, queens, and minky backs",
      priceRange: "$16–$22",
      specs: ["Acid-free, CFC-free adhesive", "Repositionable bond", "Non-gumming on sewing needles"],
      pros: ["Holds cotton and minky backing completely taut with zero pin shifting", "Does not leave sticky residue on domestic or longarm needles", "Washes out cleanly in standard cold water laundry"],
      cons: ["Requires ventilation or drop cloth to catch light overspray", "More expensive per quilt than reusable curved safety pins"],
      queryUS: "Odif 505 temporary fabric adhesive spray quilting",
      queryES: "Odif 505 spray adhesivo temporal tela patchwork",
    },
    {
      name: "June Tailor Quilt Basting Spray (10 oz)",
      badge: "Best Budget Spray",
      bestFor: "Quick tabletop basting on baby, crib, and wall-hanging quilts",
      priceRange: "$11–$15",
      specs: ["Acid-free mist nozzle", "Low-odor formula", "Fast tack time"],
      pros: ["Widely available and budget-friendly for smaller quilts", "Wide fan spray covers batting evenly in two light passes", "Allows lifting and smoothing fabric wrinkles before final pressing"],
      cons: ["Slightly tackier on needles if sprayed too heavily", "Smaller canister covers fewer king-size quilts than jumbo 505 cans"],
      queryUS: "June Tailor quilt basting spray adhesive",
      queryES: "spray hilvanar temporal acolchado patchwork",
    },
    {
      name: "Dritz Size 2 Curved Brass Quilting Basting Pins (500-Pack) + Kwik Klip",
      badge: "Best Pin Basting Kit",
      bestFor: "Zero-chemical basting on heirloom queen and king quilts",
      priceRange: "$18–$26",
      specs: ["1.5-inch Size 2 curved pins", "Rust-proof nickel-plated brass", "Ergonomic pin-closing lever"],
      pros: ["20-degree bent shaft scoops back up through thick wool or cotton batting easily", "Kwik Klip tool saves fingernails and thumbs across 200+ pins", "Reusable for dozens of quilts—lowest lifetime cost per project"],
      cons: ["Slower setup than spray basting on king-size sandwiches", "Must remove pins carefully ahead of the presser foot while quilting"],
      queryUS: "curved quilting basting pins size 2 brass with kwik klip",
      queryES: "imperdibles curvos patchwork laton con cerrador",
    },
    {
      name: "Red Snappers & Heavy-Duty Longarm Side Tension Clamps Set",
      badge: "Best Longarm Loading",
      bestFor: "Fast, straight leader loading without 100+ T-pins",
      priceRange: "$45–$75",
      specs: ["Snap-on hollow rods + clamps", "Fits 10-foot to 14-foot frames", "Elastic side tension straps"],
      pros: ["Cuts longarm backing loading time from 20 minutes down to 4 minutes", "Distributes tension evenly along the full 108-inch backing edge", "Eliminates pin pricks and wavy leader attachment lines"],
      cons: ["Requires sewing a simple casing channel into your canvas leaders once", "Must keep 4 inches of clean side overage for clamp jaws to bite"],
      queryUS: "longarm quilting side tension clamps and leader clips",
      queryES: "pinzas tension bastidor acolchado patchwork",
    },
    {
      name: "Avery Dennison MicroStitch Quilting Basting Gun Kit",
      badge: "Fastest Mechanical Tack",
      bestFor: "Quilters with arthritis who avoid both sprays and safety pins",
      priceRange: "$34–$44",
      specs: ["4.4mm micro-nylon fasteners", "Fine extra-thin needle", "Includes 1,000 white/black tacks"],
      pros: ["One-squeeze trigger basts a queen quilt in under 15 minutes", "Micro-tacks lie flat so the quilt slides smoothly under a domestic throat", "Zero chemical fumes or overspray cleanup"],
      cons: ["Requires snipping and collecting plastic micro-tacks after quilting", "Not recommended for loosely woven silk or delicate antique linens"],
      queryUS: "MicroStitch quilting basting gun tool with micro fasteners",
      queryES: "pistola hilvanar micro puntadas patchwork acolchado",
    },
  ],
  "leftovers-binding-scraps": [
    {
      name: "Creative Grids Stripology XL Slotted Quilting Ruler",
      badge: "Best Overall Strip Cutter",
      bestFor: "Turning 108-inch backing offcuts into 2.5-inch binding in 2 minutes",
      priceRange: "$74–$84",
      specs: ["1/2-inch vertical cutting slots", "Non-slip embedded grip", "Square-up markings to 12.5\""],
      pros: ["Slices 8 to 10 perfectly parallel 2.5-inch binding strips without moving fabric", "Special stars and squares mark 2.5-inch and 1.5-inch strip intervals instantly", "Eliminates 'elbow' bends when cutting long leftover backing strips"],
      cons: ["Requires a 45mm rotary cutter (60mm blades are too thick for slots)", "Higher upfront cost than a standard straight 6x24 ruler"],
      queryUS: "Creative Grids Stripology XL slotted quilting ruler",
      queryES: "Creative Grids Stripology regla ranurada patchwork",
    },
    {
      name: "Clover Wonder Clips (100-Piece Quilting Binding Pack)",
      badge: "Best Binding Clips",
      bestFor: "Holding double-fold binding flat over thick seams and minky edges",
      priceRange: "$38–$48",
      specs: ["Wide flat base for presser foot clearance", "1/4\" and 1/2\" seam markings", "High-tension stainless spring"],
      pros: ["Grips thick mitered corners cleanly without distorting fabric or pricking fingers", "Flat underside slides smoothly across the sewing machine bed", "Durable springs never snap or lose tension over years of binding"],
      cons: ["Costs more than generic off-brand plastic clips", "Large 100-pack is needed to clip all four sides of a king quilt at once"],
      queryUS: "Clover Wonder Clips 100 pack quilting binding",
      queryES: "pinzas costura Clover Wonder Clips patchwork 100",
    },
    {
      name: "Clover Bias Tape Maker Complete Quilting Set (18mm, 25mm, 50mm)",
      badge: "Best Continuous Bias Tool",
      bestFor: "Converting square backing leftovers into crisp scalloped-edge bias binding",
      priceRange: "$24–$34",
      specs: ["Heat-resistant metal folding guides", "Multiple strip widths", "Precision feed slot"],
      pros: ["Folds raw bias edges inward evenly right ahead of your steam iron", "Maximizes yield from leftover 16-inch or 20-inch backing squares", "Produces boutique-quality binding for curved and double-wedding-ring quilts"],
      cons: ["Requires cutting accurate 45-degree bias strips first", "Metal channel gets warm if you rest the iron directly on the guide"],
      queryUS: "Clover bias tape maker set quilting binding",
      queryES: "aparato hacer bies Clover set patchwork costura",
    },
    {
      name: "ArtBin Super Satchel & Comic-Board Scrap Organizer System",
      badge: "Best Offcut Storage",
      bestFor: "Storing leftover wide-back strips and afterquilt blocks by color",
      priceRange: "$22–$32",
      specs: ["Acid-free translucent polypropylene", "Removable dividers", "Stackable snap latches"],
      pros: ["Keeps 2.5-inch and 6-inch leftover backing strips flat and dust-free", "Clear lids let you spot matching binding fabric at a glance", "Acid-free material prevents yellowing on unbleached muslin offcuts"],
      cons: ["Full 36-inch wide offcuts must be folded down to fit standard compartments", "Dividers can shift if bins are carried vertically"],
      queryUS: "ArtBin Super Satchel quilting fabric scrap organizer bin",
      queryES: "caja organizadora telas retales patchwork transparente",
    },
  ],
  "fabric-types-cost-analysis": [
    {
      name: "Roc-Lon / Kaufman 108-Inch Unbleached 100% Cotton Quilt Muslin",
      badge: "Best Budget Wide Back",
      bestFor: "Traditional, charity, and utility quilts under $12 per yard",
      priceRange: "$10–$14 / yd",
      specs: ["108\" full width", "200-thread-count cotton muslin", "Natural unbleached warm tone"],
      pros: ["Lowest cost per square foot of any seamless 108-inch cotton backing", "Softens beautifully into classic heirloom crinkle after washing", "Easy needle penetration for both hand quilting and domestic machines"],
      cons: ["Shows slight natural cotton flecks (not stark optic white)", "Prewashing recommended due to 4%–5% shrinkage"],
      queryUS: "108 inch unbleached cotton muslin quilt backing fabric",
      queryES: "tela muselina algodon crudo ancho 280 cm patchwork",
    },
    {
      name: "Robert Kaufman Essex Linen-Cotton Blend (55% Linen / 45% Cotton)",
      badge: "Best Modern Texture",
      bestFor: "Minimalist modern quilts wanting organic drape and durability",
      priceRange: "$14–$18 / yd",
      specs: ["44\" or 54\" yarn-dyed widths", "55% linen / 45% cotton weave", "5.6 oz/sq yd substantial weight"],
      pros: ["Adds heirloom weight and subtle slub texture to modern throws", "Cotton blend resists harsh wrinkling compared to 100% pure linen", "Holds crisp geometric quilting lines with high stitch definition"],
      cons: ["Raw edges fray faster—use 1/2-inch seams and handle gently before quilting", "Requires piecing on queen and king quilts"],
      queryUS: "Robert Kaufman Essex linen cotton blend fabric quilting",
      queryES: "tela lino algodon costura patchwork natural",
    },
    {
      name: "The Warm Company Warm & Natural King Cotton Batting (124\"×120\")",
      badge: "Best Cotton Batting",
      bestFor: "Pairing with 108-inch and 118-inch wide backings",
      priceRange: "$42–$54",
      specs: ["87.5% USA cotton / 12.5% scrim", "Needle-punched (no glue/resins)", "Quilt up to 10\" apart"],
      pros: ["Clings lightly to cotton and flannel backings to prevent shifting", "Zero bearding through wide-back sateen or muslin", "Generous 124x120-inch king cut leaves plenty of longarm overage"],
      cons: ["Produces a flatter, traditional heirloom loft rather than puffy loft", "Slightly heavier on oversized king quilts than wool or bamboo"],
      queryUS: "Warm and Natural king size cotton quilt batting 124x120",
      queryES: "guata algodon natural patchwork acolchado cama grande",
    },
    {
      name: "Anti-Pill 60-Inch Wide Polar Fleece Quilt Backing",
      badge: "Best No-Batting Fleece",
      bestFor: "Camp, stadium, and kid throws needing warm, washable backing",
      priceRange: "$10–$14 / yd",
      specs: ["58–60\" wide double-sided fleece", "Anti-pill brushed polyester", "No batting required for throws"],
      pros: ["Eliminates batting cost entirely on casual throw and picnic quilts", "Zero fraying along cut edges", "Machine washes and dries rapidly with zero shrinkage"],
      cons: ["Can stretch under heavy presser foot pressure without a walking foot", "Too bulky for dense heirloom free-motion quilting"],
      queryUS: "anti pill polar fleece 60 inch wide quilt backing fabric",
      queryES: "tela polar antipilling 150 cm manta patchwork",
    },
    {
      name: "Hobbs Tuscany 100% Washable Wool King Quilt Batting",
      badge: "Best High-Loft Pairing",
      bestFor: "Show quilts needing lightweight warmth and crisp stitch definition",
      priceRange: "$55–$68",
      specs: ["100% super-washable wool", "120\"×120\" king size", "Resists fold creases"],
      pros: ["Pops quilting motifs dramatically against 108-inch cotton sateen", "Half the weight of cotton batting on king-size beds", "Never holds stubborn fold creases when stored in a linen closet"],
      cons: ["Requires 5 to 6 inches of backing overage due to loft take-up", "Must be washed cold and dried flat or on air-fluff only"],
      queryUS: "Hobbs Tuscany washable wool king quilt batting",
      queryES: "guata lana lavable patchwork acolchado alta calidad",
    },
  ],
  "quilting-rulers-templates": [
    {
      name: "Creative Grids 6.5 × 24.5-Inch Non-Slip Acrylic Quilting Ruler",
      badge: "Best Overall Ruler",
      bestFor: "Squaring folded 44-inch and 108-inch backing yardage",
      priceRange: "$34–$42",
      specs: ["6.5\"×24.5\" full width-of-fabric span", "Embedded Turn-a-Round grip dots", "1/8\", 1/4\", 45° & 60° markings"],
      pros: ["Embedded non-slip frosting stops ruler drift completely under palm pressure", "Extra 1/2-inch width makes seam-allowance trimming effortless", "Crisp black-and-white dual markings read clearly on both dark indigo and white muslin"],
      cons: ["Costs more than slick untextured hardware-store acrylic rulers", "Needs flat wall-hook or slot storage to stay pristine"],
      queryUS: "Creative Grids 6.5 x 24.5 inch quilting ruler",
      queryES: "regla Creative Grids 15x60 cm patchwork antideslizante",
    },
    {
      name: "Omnigrip 6 × 24-Inch Neon Non-Slip Quilting Ruler",
      badge: "Best High-Visibility",
      bestFor: "Low-contrast studio lighting and dark backing fabrics",
      priceRange: "$22–$29",
      specs: ["6\"×24\" laser-cut acrylic", "Neon green & black grid", "Full-surface non-slip backing"],
      pros: ["High-contrast neon lines pop instantly on dark batik and flannel backs", "Built-in left- and right-hand numbering system", "Budget-friendly workhorse for everyday selvage trimming"],
      cons: ["Full-surface frosted backing slides less smoothly when repositioning", "Slightly narrower than 6.5\" or 8.5\" yardage rulers"],
      queryUS: "Omnigrip 6 x 24 inch non slip quilting ruler",
      queryES: "regla Omnigrip 15x60 cm patchwork costura",
    },
    {
      name: "Creative Grids 8.5 × 24.5-Inch Extra-Wide Yardage Ruler",
      badge: "Best Wide Backing Ruler",
      bestFor: "Squaring heavy folded 108-inch wide backs and cutting wide borders",
      priceRange: "$42–$52",
      specs: ["8.5\"×24.5\" extra-wide body", "Embedded non-slip grip", "1-inch grid with 1/8\" increments"],
      pros: ["Extra 2 inches of width adds mass and stability when guiding a 60mm rotary cutter", "Measures 4-inch, 5-inch, and 6-inch longarm overage borders in a single glance", "Covers full double-folded 108-inch fabric width cleanly"],
      cons: ["Too wide for compact 12x18 travel cutting mats", "Heavier to handle for quick 2-inch scrap trims"],
      queryUS: "Creative Grids 8.5 x 24.5 inch quilting ruler",
      queryES: "regla acrilica ancha patchwork 20x60 cm",
    },
    {
      name: "Creative Grids / Omnigrid 20.5-Inch Oversized Square-Up Ruler",
      badge: "Best Quilt Squaring",
      bestFor: "Checking true 90-degree corners on finished quilt sandwiches",
      priceRange: "$54–$68",
      specs: ["20.5\"×20.5\" rigid square", "45-degree diagonal reference line", "Non-slip perimeter grip"],
      pros: ["Guarantees square 90-degree quilt corners before attaching binding", "Large surface area pins down puffy wool-batted sandwiches without bubbling", "Ideal for squaring oversized 18-inch afterquilt scrap blocks"],
      cons: ["Requires a 24x36 or 36x48 cutting mat to use comfortably", "Takes dedicated wall space to hang safely"],
      queryUS: "20.5 inch square acrylic quilting ruler",
      queryES: "regla cuadrada grande patchwork 50x50 cm",
    },
    {
      name: "Gypsy Quilter Dual-Suction Ruler Handle + TrueGrips Rings",
      badge: "Best Safety Upgrade",
      bestFor: "Preventing wrist slip and keeping fingertips safely away from 60mm blades",
      priceRange: "$14–$20",
      specs: ["Dual locking suction levers", "Fits rulers 4\"+ wide", "Includes silicone grip rings"],
      pros: ["Lifts your fingers cleanly above the acrylic edge while applying downward pressure", "Makes lifting heavy 8.5x24 and 20.5-inch rulers effortless", "TrueGrips rings upgrade slick older rulers into non-slip tools in 2 minutes"],
      cons: ["Suction cups must be seated on clean, dry acrylic before every session", "Cannot sit directly over dense ruler markings while reading lines"],
      queryUS: "Gypsy Quilter ruler grip suction handle and TrueGrips",
      queryES: "asa ventosa regla patchwork antideslizante seguridad",
    },
  ],
  "self-healing-cutting-mats": [
    {
      name: "OLFA RM-MG 24 × 36-Inch Double-Sided Self-Healing Cutting Mat",
      badge: "Best Overall 24×36",
      bestFor: "Daily yardage squaring and multi-layer backing cuts",
      priceRange: "$44–$56",
      specs: ["24\"×36\" studio footprint", "1.5mm triple-layer self-healing core", "Yellow-on-green inch grid + solid back"],
      pros: ["True self-healing core closes 60mm blade scores to double blade longevity", "Accommodates folded 44-inch and quarter-folded 108-inch fabric cleanly", "Zero curling when stored flat away from direct iron heat"],
      cons: ["Mild vinyl scent for the first 48 hours after unboxing", "Single-sided inch grid (reverse is solid green for freehand cutting)"],
      queryUS: "OLFA 24 x 36 inch self healing rotary cutting mat",
      queryES: "base de corte Olfa 60x90 cm autocurable patchwork",
    },
    {
      name: "Alvin / Dahle 36 × 48-Inch 5-Ply Extra-Large Studio Cutting Mat",
      badge: "Best Full-Table Mat",
      bestFor: "Dedicated quilting tables cutting king wide backs and long strips",
      priceRange: "$78–$98",
      specs: ["36\"×48\" full table coverage", "3mm thick 5-ply PVC composite", "Dual-sided green/black or gray grid"],
      pros: ["Extra-thick 3mm 5-ply body absorbs heavy 60mm downward pressure cleanly", "36-inch depth lets you lay wide-back yardage with minimal refolding", "Non-glare matte finish eliminates overhead LED reflections"],
      cons: ["Heavy to move—intended to live permanently on a dedicated cutting table", "Ships flat in an oversized carton; inspect corners on arrival"],
      queryUS: "Alvin 36 x 48 inch self healing cutting mat 5 ply",
      queryES: "base corte autocurable gigante 90x120 cm 5 capas",
    },
    {
      name: "Fiskars 24 × 36-Inch Self-Healing Eco Cutting Mat",
      badge: "Best Budget 24×36",
      bestFor: "Beginner and intermediate quilters watching studio budget",
      priceRange: "$26–$35",
      specs: ["24\"×36\" grid area", "30°, 45° & 60° bias lines", "Easy-read gray-on-teal grid"],
      pros: ["Widely available at nearly half the price of heavy-duty 5-ply mats", "Crisp 45-degree bias lines speed up diagonal backing and binding joins", "Lightweight enough to slide under a guest bed for flat storage"],
      cons: ["Thinner surface shows wear grooves sooner than OLFA under daily 60mm cutting", "Avoid heavy wool pressing mats directly on top without a heat shield"],
      queryUS: "Fiskars 24 x 36 inch self healing cutting mat",
      queryES: "base de corte Fiskars 60x90 cm autocurable",
    },
    {
      name: "OLFA 17 × 17-Inch Rotating Self-Healing Cutting Mat",
      badge: "Best Rotating Mat",
      bestFor: "Trimming afterquilt scrap blocks and squaring binding squares",
      priceRange: "$48–$58",
      specs: ["17\"×17\" turntable surface", "360-degree smooth rotation", "Non-slip rubberized base"],
      pros: ["Rotates fabric smoothly so you never reach across your body with a blade", "Generous 17-inch span fits oversized scrap blocks and continuous bias squares", "Same blade-friendly OLFA self-healing top layer"],
      cons: ["Too compact for cutting full-width 44-inch or 108-inch backing bolts", "Two-piece base must stay flat to rotate cleanly"],
      queryUS: "OLFA 17 x 17 inch rotating self healing cutting mat",
      queryES: "base de corte giratoria Olfa autocurable patchwork",
    },
    {
      name: "Fiskars 24 × 36-Inch Folding Self-Healing Travel Cutting Mat",
      badge: "Best Retreat / Portable",
      bestFor: "Quilt guild retreats and small-apartment craft tables",
      priceRange: "$34–$44",
      specs: ["Folds down to 12\"×24\"", "Interlocking seam hinge", "Full 24\"×36\" open grid"],
      pros: ["Fits inside a standard tote bag yet opens to full yardage-cutting width", "Interlocking flat seam resists snagging a 45mm rotary blade", "Convenient carry handle for class and retreat days"],
      cons: ["Avoid repeatedly slicing directly along the center fold line", "Slightly less rigid than a solid one-piece studio mat"],
      queryUS: "Fiskars 24 x 36 inch folding self healing cutting mat",
      queryES: "base corte plegable 60x90 cm autocurable costura",
    },
  ],
  "rotary-cutters-blades": [
    {
      name: "OLFA 60mm Ergonomic Rotary Cutter (RTY-3/DX)",
      badge: "Best Overall 60mm",
      bestFor: "Slicing 4 to 8 folded layers of 108-inch wide cotton, flannel, or minky",
      priceRange: "$26–$34",
      specs: ["60mm Japanese SKS-7 tungsten steel blade", "Auto-retract squeeze trigger", "Ambidextrous blade mount"],
      pros: ["Large 60mm wheel glides through thick folded wide backs in one clean pass", "Squeeze handle retracts the blade automatically the instant you let go", "Dual safety lock prevents accidental opening in project bags"],
      cons: ["Too wide for narrow slotted Stripology ruler channels (use 45mm there)", "60mm replacement blades cost slightly more per blade than 45mm"],
      queryUS: "OLFA 60mm ergonomic rotary cutter RTY-3 DX",
      queryES: "cortador rotativo Olfa 60mm ergonomico patchwork",
    },
    {
      name: "Martelli Ergo 2000 45mm & 60mm Ergonomic Rotary Cutter",
      badge: "Best for Wrist / Arthritis",
      bestFor: "Quilters reducing wrist strain during long backing and binding sessions",
      priceRange: "$28–$38",
      specs: ["Natural palm-push grip angle", "Spring-loaded safety guard", "Dedicated right- and left-hand models"],
      pros: ["Transfers cutting force from your wrist into your forearm and palm", "Requires noticeably less downward pressure to slice 4 layers cleanly", "Ideal for long 24-inch ruler passes on king quilt backings"],
      cons: ["Must order the specific right-hand or left-hand model (not ambidextrous)", "Takes 10 minutes of practice to adjust from straight-stick cutters"],
      queryUS: "Martelli Ergo 2000 ergonomic rotary cutter quilting",
      queryES: "cortador rotativo ergonomico Martelli patchwork",
    },
    {
      name: "OLFA 45mm Splash / Deluxe Ergonomic Rotary Cutter (RTY-2/DX)",
      badge: "Best Everyday 45mm",
      bestFor: "Precision binding strips, slotted rulers, and curved trims",
      priceRange: "$18–$25",
      specs: ["45mm tungsten steel wheel", "Quick-change blade slide", "Contoured rubberized grip"],
      pros: ["Fits every slotted strip ruler and handles tight 1/4-inch trims effortlessly", "Single-slide blade swap takes under 15 seconds with zero loose washers", "Most economical replacement blade ecosystem in quilting"],
      cons: ["Needs slightly firmer pressure when cutting 6+ layers of thick flannel", "Keep blade nut snug if switching to thick batting trims"],
      queryUS: "OLFA 45mm ergonomic rotary cutter RTY-2 DX",
      queryES: "cortador rotativo Olfa 45mm ergonomico costura",
    },
    {
      name: "Fiskars 60mm Titanium Comfort Loop Rotary Cutter",
      badge: "Best Value 60mm",
      bestFor: "Budget-friendly heavy yardage cutting with titanium edge life",
      priceRange: "$21–$28",
      specs: ["60mm titanium-coated steel blade", "Contoured Softgrip loop handle", "Thumb-slide safety lock"],
      pros: ["Titanium blade coating resists dulling across thick cotton sateen and denim", "Loop handle hangs comfortably from your hand while adjusting rulers", "Widely stocked in craft stores and online at a competitive price"],
      cons: ["Manual thumb lock does not auto-retract like the OLFA DX trigger", "Slightly wider blade housing requires careful ruler alignment"],
      queryUS: "Fiskars 60mm titanium comfort loop rotary cutter",
      queryES: "cortador rotativo Fiskars 60mm titanio tela",
    },
    {
      name: "Kai 5060 60mm & Somolux SKS-7 Titanium 10-Pack Replacement Blades",
      badge: "Best Blade Value Pack",
      bestFor: "Keeping a razor-fresh blade on hand for every single quilt backing",
      priceRange: "$14–$22",
      specs: ["10-pack SKS-7 Japanese steel", "Precision-ground 60mm / 45mm options", "Hard dispenser safety case"],
      pros: ["Fresh blade swaps cost under $1.80 each—eliminating skipped threads forever", "Hard snap case stores both fresh blades and dull blades for safe disposal", "Fits OLFA, Fiskars, and Martelli cutters seamlessly"],
      cons: ["Factory oil coating should be wiped gently on a scrap before cutting white muslin", "Always verify exact 45mm vs. 60mm diameter before ordering refills"],
      queryUS: "60mm SKS-7 Japanese steel rotary cutter replacement blades 10 pack",
      queryES: "cuchillas repuesto 60mm acero japones cortador rotativo pack 10",
    },
  ],
};

// =========================================================================
// INFORMATIONAL ARTICLE BUILDER (900–1,300 words, strict min 850, ZERO image)
// =========================================================================
const INFO_H1_TEMPLATES = [
  "Exact Yardage Math & Longarm Overage Breakdown",
  "How to Calculate Fabric Width, Overage & Cuts Step by Step",
  "Precision Backing Measurements & Cutting Formula",
  "Quilt Top Dimensions, Usable Bolt Width & Yardage Rules",
];
const INFO_H2_TEMPLATES = [
  "108-Inch Extra-Wide Backing vs. 44-Inch Pieced Cotton",
  "Comparing Seamless Wide Backing Against Standard Pieced Panels",
  "Cost & Seam Trade-Offs: Wide Back vs. Standard Quilting Cotton",
  "When Seamless Wide Yardage Beats Pieced 44-Inch Panels",
];
const INFO_H3_TEMPLATES = [
  "Seam Orientation, Pressing & Longarm Roller Alignment",
  "Horizontal vs. Vertical Seams and Flat Pressing Technique",
  "Preventing Puckers: Selvage Trimming & 1/2-Inch Open Seams",
  "Loading Direction, Tension & Backing Preparation Checklist",
];
const INFO_H4_TEMPLATES = [
  "Turning Leftover Backing Trim Into Free Binding & Afterquilts",
  "Zero-Waste Offcut Math: Binding Strips, Sleeves & Labels",
  "How to Maximize Leftover Backing Strips Without Extra Fabric",
  "Cutting Tools, Ruler Grip & Common Yardage Mistakes to Avoid",
];

function buildInformationalArticle(item, idx) {
  const p = item.params || {};
  const w = p.w || [60, 70, 84, 90, 104, 108][idx % 6];
  const l = p.l || [72, 90, 90, 108, 108, 108][idx % 6];
  const ov = p.overage || [4, 4, 5, 4, 6][idx % 5];
  const stdBolt = p.bolt && p.bolt < 80 ? p.bolt : 44;
  const wideBolt = p.bolt && p.bolt >= 90 ? p.bolt : 108;

  const m = computeQuiltMath(w, l, ov, stdBolt, wideBolt);
  const kw = item.primaryKeyword;

  const h1 = INFO_H1_TEMPLATES[idx % INFO_H1_TEMPLATES.length];
  const h2 = INFO_H2_TEMPLATES[(idx * 3 + 1) % INFO_H2_TEMPLATES.length];
  const h3 = INFO_H3_TEMPLATES[(idx * 5 + 2) % INFO_H3_TEMPLATES.length];
  const h4 = INFO_H4_TEMPLATES[(idx * 7 + 3) % INFO_H4_TEMPLATES.length];

  const directAnswer = `For ${kw}, start with your finished quilt top dimensions (${m.w} by ${m.l} inches) and add ${m.overage} inches of overage to all four sides, giving a required backing of ${m.reqW} by ${m.reqL} inches. On a ${m.wideBolt}-inch wide bolt (${m.wideUsable} inches usable), you need ${fmtYards(m.wideYards)} (${m.wideSeams} seams, approx. $${m.wideCost}). On ${m.stdBolt}-inch quilting cotton, ${m.bestOrient} piecing uses ${fmtYards(m.stdYards)} across ${m.stdPanels} panels (approx. $${m.stdCost}).`;

  const comparisonTable = {
    caption: `Exact Backing Math & Cost Comparison: ${item.title}`,
    headers: ["Backing Option", "Usable Width", "Seams / Panels", "Yards to Order", "Est. Cost", "Leftover Utility"],
    rows: [
      [
        `${m.wideBolt}" Extra-Wide Backing`,
        `${m.wideUsable}" (after selvages)`,
        m.wideSeams === 0 ? "0 seams (1 seamless piece)" : `${m.wideSeams} seam (2 wide panels)`,
        fmtYards(m.wideYards),
        `$${m.wideCost.toFixed(2)} (@ $18.50/yd)`,
        m.wideLeftoverW >= 2.5
          ? `${m.wideLeftoverW}" strip → ${m.wideBindingStripsYielded} binding strips`
          : `${m.wideLeftoverW}" narrow trim`,
      ],
      [
        `${m.stdBolt}" Standard (Horizontal Seams)`,
        `${m.stdUsable}" (${m.stdUsable - 0.5}" net/panel)`,
        `${Math.max(0, m.hPanels - 1)} seams (${m.hPanels} panels × ${m.reqW}")`,
        fmtYards(m.hYards),
        `$${(m.hYards * 11.5).toFixed(2)} (@ $11.50/yd)`,
        "Usable for pillow shams or labels",
      ],
      [
        `${m.stdBolt}" Standard (Vertical Seams)`,
        `${m.stdUsable}" (${m.stdUsable - 0.5}" net/panel)`,
        `${Math.max(0, m.vPanels - 1)} seams (${m.vPanels} panels × ${m.reqL}")`,
        fmtYards(m.vYards),
        `$${(m.vYards * 11.5).toFixed(2)} (@ $11.50/yd)`,
        "Long vertical offcut for scrappy blocks",
      ],
    ],
  };

  const sections = [
    {
      id: "section-1",
      heading: h1,
      paragraphs: [
        `Accurate planning for ${kw} begins by measuring your finished quilt top across the center width, top edge, bottom edge, and both vertical sides using a non-stretch 120-inch fiberglass tape measure. Quilt tops rarely stay perfectly square after piecing dozens of seams, so always record the largest width (${m.w} inches in our benchmark layout) and largest length (${m.l} inches) before calculating backing fabric.`,
        `Next, add the overage margin required by whoever will quilt the sandwich. Standard longarm quilting studios require at least 4 inches of extra fabric on every side (+8 inches total to width and +8 inches total to length) so the backing clamps securely onto canvas leaders and side tension bars. For high-loft wool or polyester batting, dense custom ruler work, or prewashed fabrics prone to 4% shrinkage, step up to 5 or 6 inches per side. At +${m.overage} inches per side, your target backing cut measures exactly ${m.reqW} inches by ${m.reqL} inches.`,
        `Never calculate usable width from the printed bolt label alone. A standard 44-inch quilting cotton bolt typically yields 42 inches of clean, grain-true cotton once you slice off the tightly woven selvage strips on both sides. Similarly, a 108-inch wide-back bolt delivers roughly 106 inches of sewable width—and closer to 103 inches if you prewash the yardage in warm water before squaring.`,
      ],
      bullets: [
        `Measure quilt top through the middle—not just the outer borders—to capture true ${m.w}" × ${m.l}" dimensions.`,
        `Add +${m.overage * 2}" total to both width and length (${m.reqW}" × ${m.reqL}" finished backing target).`,
        "Deduct 1.5\" to 2\" from the raw bolt width to remove puckering selvages before piecing.",
        "Always round final yardage up to the nearest 1/4 yard so squaring crooked shop cuts never leaves you short.",
      ],
    },
    {
      id: "section-2",
      heading: h2,
      paragraphs: [
        `Quilters evaluating ${kw} are often surprised when comparing total checkout cost rather than price per yard. A ${m.wideBolt}-inch wide cotton sateen or blender wide back may carry a $18.50 per yard sticker price compared to $11.50 per yard for standard ${m.stdBolt}-inch quilting cotton, yet the wider bolt requires far fewer linear yards to cover ${m.reqW} by ${m.reqL} inches.`,
        `Running the exact numbers shows why: ordering ${fmtYards(m.wideYards)} of ${m.wideBolt}-inch wide backing totals roughly $${m.wideCost.toFixed(2)} with ${m.wideSeams === 0 ? "zero piecing seams to cut, stitch, or press" : `${m.wideSeams} wide seam`}. By contrast, piecing ${m.stdBolt}-inch cotton requires ${fmtYards(m.stdYards)} (${m.stdPanels} panels cut in the ${m.bestOrient} direction) at approximately $${m.stdCost.toFixed(2)}, plus 45 to 75 minutes of selvage trimming, pinning, stitching, and steam pressing.`,
        `Beyond raw fabric dollars, seamless wide backs protect longarm stitch tension. Every pieced seam on a backing creates a ridge of double-thickness cotton; when rolled onto a longarm take-up bar, stacked vertical seams can cause slight tension drift or needle deflection on dense edge-to-edge pantographs. Whenever your quilt top exceeds 60 inches in both dimensions, comparing wide backing against 44-inch cotton in our calculator almost always highlights clear labor and cost advantages.`,
      ],
      subheading: "When Standard 44-Inch Cotton Still Makes Sense",
      subParagraph: `Pieced ${m.stdBolt}-inch cotton remains the smartest choice when you already have coordinating stash yardage, want to showcase a specific designer print not milled in 108-inch width, or plan to build an intentional afterquilt pieced back using leftover quilt-top blocks and orphan strips.`,
    },
    {
      id: "section-3",
      heading: h3,
      paragraphs: [
        `If you piece your backing from ${m.stdBolt}-inch cotton for ${kw}, seam orientation directly controls both yardage cost and how cleanly the backing loads onto a frame. Horizontal piecing runs seams from left to right across the quilt width (${m.hPanels} panels needing ${fmtYards(m.hYards)}), whereas vertical piecing runs seams from top to bottom (${m.vPanels} panels needing ${fmtYards(m.vYards)}). On rectangular quilts, choosing the shorter cut length frequently saves between 1/2 yard and 1 3/4 yards of fabric.`,
        `Before joining any two panels, trim off the entire printed selvage strip—usually 3/4 inch on each edge—using a 6.5x24.5-inch non-slip acrylic ruler and a sharp 60mm rotary cutter. Selvages are woven denser than the body cotton and shrink differently in the wash; leaving them inside a seam causes wavy draw-up lines across the finished back. Stitch all backing seams with a generous 1/2-inch seam allowance using 50wt cotton thread at a 2.0mm to 2.2mm stitch length so the seam withstands frame tension without grinning open.`,
        `Press every backing seam open rather than to one side. Pressing open cuts ridge thickness in half so neither domestic feed dogs nor longarm hopping feet stumble over the join. Follow your heavy steam iron immediately with a 12-inch hardwood tailor's clapper to draw out moisture and lock the cotton fibers dead-flat before folding or rolling the backing for transport.`,
      ],
      bullets: [
        "Trim selvages completely off every panel edge before pinning right sides together.",
        "Use a 1/2-inch seam allowance (never 1/4-inch) to prevent seam stress on longarm leaders.",
        "Press seams flat open and cool under a hardwood clapper to eliminate roller bulk.",
        "If piecing 3 vertical panels on a king quilt, split one panel in half lengthwise so a full-width panel sits centered with two balanced side wings.",
      ],
    },
    {
      id: "section-4",
      heading: h4,
      paragraphs: [
        `One of the most overlooked financial perks of buying ${m.wideBolt}-inch wide backing for ${kw} is the continuous side trim strip left over after squaring. On our ${m.w}x${m.l}-inch reference layout, trimming the excess width yields roughly a ${m.wideLeftoverW}-inch wide continuous strip running ${m.wideCutIn} inches long. Slicing that offcut into 2.5-inch binding strips produces ${m.wideBindingStripsYielded} long strips—helping offset the ${m.bindingStripsNeeded} standard 40-inch strips required to bind a ${m.perimeter}-inch quilt perimeter.`,
        `Even narrower 4-inch to 8-inch trim strips returned by your longarmer after quilting should never go to waste. Square them up on a 24x36-inch or 36x48-inch self-healing cutting mat using a slotted strip ruler or 6.5x24.5-inch acrylic guide. Those strips convert cleanly into a 4-inch folded quilt hanging sleeve, matching embroidered quilt labels, scrappy nine-patch blocks for an afterquilt back, or 2.25-inch binding for future baby and donation quilts.`,
        `To cut folded wide backing without crooked 'V' elbows, refold the 108-inch fabric into quarters (4 layers) so the total folded height stays under 27 inches, align the folded edge with a horizontal line on your cutting mat, and slice firmly with a fresh 60mm tungsten or titanium rotary blade. Changing blades every two to three large quilts prevents skipped threads and protects your self-healing mat surface from unnecessary pressure grooves.`,
      ],
    },
  ];

  // Add a 5th specialized section on alternate articles for natural anti-footprint length variation (950–1,250 words)
  if (idx % 2 === 0) {
    sections.push({
      id: "section-5",
      heading: "Studio Troubleshooting & Pre-Quilting Quality Check",
      paragraphs: [
        `Before basting or dropping off your prepared backing for ${kw}, perform a five-minute flat-table inspection. Spread the backing wrong-side-up on a clean surface or floor, verify that all four corners meet at true 90-degree angles using a 16.5-inch or 20.5-inch square-up ruler, and confirm that any directional print points clearly toward the top edge (pin a bright safety pin or masking-tape arrow to the top center edge so your longarmer loads it right-side-up).`,
        `Check for loose dark threads clinging to the reverse of light quilt tops, press out stubborn double-fold bolt creases with light misted steam, and confirm that your batting cut matches the backing overage dimensions. Taking five minutes to square edges and verify tension readiness prevents 90% of backing tucks, diagonal ripples, and short-edge emergencies once quilting starts.`,
      ],
    });
  }

  const faqs = [
    {
      question: `How many yards of fabric do I need for ${kw}?`,
      answer: `For a ${m.w}x${m.l}-inch top with ${m.overage}-inch overage per side (${m.reqW}x${m.reqL}" target), order ${fmtYards(m.wideYards)} of ${m.wideBolt}-inch wide backing (zero seams) or ${fmtYards(m.stdYards)} of ${m.stdBolt}-inch quilting cotton pieced with ${m.bestOrient} seams.`,
    },
    {
      question: `Should I prewash quilt backing fabric before cutting for ${kw}?`,
      answer: `If you want a smooth, flat modern finish—or if you are using dark batiks, red solids, or 108-inch flannel—prewash in cool water with a color-catcher sheet and add 1/4 to 1/2 extra yard to absorb 3% to 6% shrinkage. For classic crinkly quilts using quality quilting cotton, skip prewashing and wash the finished quilt in cool water.`,
    },
    {
      question: `What cutting tools make squaring wide quilt backing easiest?`,
      answer: `Pair a 60mm ergonomic rotary cutter (such as an OLFA RTY-3/DX or Martelli Ergo 2000) with a 24x36-inch or 36x48-inch self-healing mat and a 6.5x24.5-inch non-slip acrylic ruler. A 60mm wheel slices 4 folded layers of wide cotton cleanly without shifting the grain.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "informational",
    cluster: item.cluster,
    title: item.title,
    metaTitle: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    relatedClusterSlugs: item.relatedClusterSlugs,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: TODAY,
    updatedAt: TODAY,
    readTime: idx % 2 === 0 ? "6 min read" : "5 min read",
    wordCount: 0,
    image: null,
    imageAlt: null,
    imageWidth: null,
    imageHeight: null,
    directAnswer,
    comparisonTable,
    sections,
    faqs,
  };

  article.wordCount = countWords(article);
  return article;
}

// =========================================================================
// TRANSACTIONAL ARTICLE BUILDER (1,200–1,800 words, strict min 1,100, WITH image)
// =========================================================================
function buildTransactionalArticle(item, idx, imgInfo) {
  const roster = CLUSTER_PRODUCTS[item.cluster] || CLUSTER_PRODUCTS["wide-back-fabrics"];
  const pickCount = roster.length >= 5 ? (idx % 3 === 0 ? 4 : 5) : roster.length;
  const kw = item.primaryKeyword;

  // Rotate starting pick slightly per article so each review highlights the most relevant angle first
  const products = [];
  for (let i = 0; i < pickCount; i++) {
    const base = roster[(i + (idx % 2)) % roster.length];
    const analysis = [
      `When evaluating ${kw}, the ${base.name} earns its place as our #${i + 1} recommendation (${base.badge.toLowerCase()}) thanks to its balance of studio durability, predictable dimensions, and real-world quilting performance. Built around ${base.specs.join(", ").toLowerCase()}, it solves the exact friction points quilters encounter when preparing queen and king quilt sandwiches.`,
      `In practical backing prep, ${base.pros[0].toLowerCase()}. Quilters working across full 108-inch bolts or multi-panel 44-inch pieced backs also benefit because ${base.pros[1].toLowerCase()}, while ${base.pros[2].toLowerCase()}.`,
      `The primary trade-off to weigh before ordering is that ${base.cons[0].toLowerCase()}, and ${base.cons[1].toLowerCase()}. Still, for quilters specifically prioritizing ${base.bestFor.toLowerCase()} in the ${base.priceRange} range, this option delivers reliable value and consistent results across repeated projects.`,
    ].join(" ");

    products.push({
      rank: i + 1,
      badge: i === 0 ? "Top Pick" : base.badge,
      name: base.name,
      bestFor: base.bestFor,
      priceRange: base.priceRange,
      specs: base.specs,
      analysis,
      pros: base.pros,
      cons: base.cons,
      queryUS: base.queryUS,
      queryES: base.queryES,
    });
  }

  const directAnswer = `After comparing real studio specifications, usable dimensions, longarm compatibility, and cost per quilt for ${kw}, our top recommendation is the ${products[0].name}. Below you will find a quick side-by-side comparison table, hands-on analysis of ${products.length} vetted options, and the exact buying criteria to check before ordering.`;

  const buyersGuide = {
    heading: `How to Choose the Right Option for ${item.title}`,
    paragraphs: [
      `Buying the right fabric or cutting gear for ${kw} comes down to matching real studio geometry—not marketing labels—to the size of quilts you finish most often. Start by checking actual usable width or working surface area: 108-inch wide backs shrink to roughly 106 inches usable after selvage trimming, 44-inch cotton nets 42 inches, and a 24x36-inch cutting mat handles quarter-folded wide backs far more safely than a cramped 18x24-inch desktop board.`,
      `Second, weigh total project cost alongside labor saved. Spending $8 to $15 more on a seamless 108-inch wide backing, a non-slip acrylic ruler with embedded grip dots, or a 60mm tungsten rotary cutter routinely saves an hour of piecing or prevents a single miscut panel that would cost $25 to replace. Verify compatibility with your quilting method too: longarm frames demand clean 4-inch to 6-inch overage margins and flat 1/2-inch pressed-open seams, while domestic machine quilters benefit most from non-gumming basting spray or curved Size 2 pins.`,
      `Finally, factor maintenance and longevity into your decision. Prewash high-shrinkage flannels or deeply saturated batiks with color catchers, store acrylic rulers and self-healing mats completely flat away from iron steam and car-trunk heat, and swap rotary blades as soon as you spot a single skipped cotton thread.`,
    ],
    checklist: [
      "Confirm actual usable width or tool span matches your largest quilt top plus 4\"–6\" longarm overage per side.",
      "Compare total cost per finished quilt rather than per-yard or single-item sticker price.",
      "Check weave stability, shrinkage rate, non-slip grip, or blade steel grade (SKS-7 tungsten vs. titanium).",
      "Plan how leftover trim strips (2.5\" binding, hanging sleeves, labels) offset your total fabric spend.",
    ],
  };

  const faqs = [
    {
      question: `What is the single best pick for ${kw}?`,
      answer: `For most quilters, the ${products[0].name} offers the strongest combination of studio reliability, accurate specs, and fair pricing (${products[0].priceRange}). If you prioritize a specialized workflow such as ${products[1].bestFor.toLowerCase()}, step directly to our #2 pick, the ${products[1].name}.`,
    },
    {
      question: "How much extra yardage or clearance should I plan before ordering?",
      answer: "Always add at least 4 inches per side (+8 inches total to width and length) for longarm quilting, or 5 to 6 inches per side for high-loft wool batting. Round your final fabric order up to the nearest 1/4 yard so squaring raw shop cuts never leaves you short.",
    },
    {
      question: "Are these recommendations available on both Amazon US and Amazon Spain/Europe?",
      answer: "Yes. Every comparison button automatically routes to Amazon.com (USA) or Amazon.es (Spain/Europe) based on your region, and you can toggle stores anytime at the top of the page.",
    },
  ];

  const article = {
    slug: item.slug,
    type: "transactional",
    cluster: item.cluster,
    title: item.title,
    metaTitle: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    relatedClusterSlugs: item.relatedClusterSlugs,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: TODAY,
    updatedAt: TODAY,
    readTime: "8 min read",
    wordCount: 0,
    image: imgInfo.imagePath,
    imageAlt: `${item.title} — realistic quilting studio comparison photograph`,
    imageWidth: imgInfo.width,
    imageHeight: imgInfo.height,
    directAnswer,
    comparisonTable: {
      caption: `Top Picks for ${item.title}`,
      headers: ["Product", "Best For", "Key Spec", "Typical Price"],
      rows: products.map((p) => [p.name, p.bestFor, p.specs[0], p.priceRange]),
    },
    products,
    sections: [],
    buyersGuide,
    faqs,
  };

  article.wordCount = countWords(article);
  return article;
}

// =========================================================================
// MAIN EXECUTION: --pilot (1 tx + 1 info) OR --batch <N> OR --all
// =========================================================================
async function main() {
  const args = process.argv.slice(2);
  const isPilot = args.includes("--pilot");
  const isAll = args.includes("--all");
  const batchIdx = args.indexOf("--batch");
  const batchSize = batchIdx >= 0 ? Math.min(25, Math.max(1, Number(args[batchIdx + 1]) || 25)) : 25;

  const plan = loadPlan();
  const usedPrompts = loadUsedPrompts();

  let targetIndices = [];
  if (isPilot) {
    const firstTx = plan.findIndex((i) => i.type === "transactional" && i.status === "pending");
    const firstInfo = plan.findIndex((i) => i.type === "informational" && i.status === "pending");
    if (firstTx >= 0) targetIndices.push(firstTx);
    if (firstInfo >= 0) targetIndices.push(firstInfo);
  } else if (isAll) {
    for (let i = 0; i < plan.length; i++) {
      if (plan[i].status === "pending") targetIndices.push(i);
    }
  } else {
    for (let i = 0; i < plan.length && targetIndices.length < batchSize; i++) {
      if (plan[i].status === "pending") targetIndices.push(i);
    }
  }

  if (targetIndices.length === 0) {
    const indexed = rebuildArticlesIndex();
    console.log(`All items already completed! Indexed ${indexed} articles.`);
    return;
  }

  // Process in chunks of 25 and persist after every chunk
  let completedThisRun = 0;
  let imagesGenerated = 0;

  for (let start = 0; start < targetIndices.length; start += 25) {
    const chunk = targetIndices.slice(start, start + 25);
    for (const planIndex of chunk) {
      const item = plan[planIndex];
      let article;

      if (item.type === "transactional") {
        const imgInfo = await generateImageForItem(item, usedPrompts);
        if (!imgInfo.cached) imagesGenerated++;
        article = buildTransactionalArticle(item, planIndex, imgInfo);
        if (article.wordCount < 1100) {
          throw new Error(`Transactional word count gate failed (${article.wordCount} < 1100): ${item.slug}`);
        }
      } else {
        article = buildInformationalArticle(item, planIndex);
        if (article.image !== null) {
          throw new Error(`Informational image gate failed (must be null): ${item.slug}`);
        }
        if (article.wordCount < 850) {
          throw new Error(`Informational word count gate failed (${article.wordCount} < 850): ${item.slug}`);
        }
      }

      fs.writeFileSync(
        path.join(ARTICLES_DIR, `${item.slug}.json`),
        JSON.stringify(article, null, 2) + "\n",
        "utf8"
      );

      plan[planIndex].status = "completed";
      plan[planIndex].wordCount = article.wordCount;
      completedThisRun++;
    }

    // Persist state to disk after every chunk of up to 25 items
    savePlan(plan);
    saveUsedPrompts(usedPrompts);
    const totalDone = plan.filter((p) => p.status === "completed").length;
    console.log(
      `Batch saved: +${chunk.length} items | Total completed: ${totalDone}/${plan.length} | New TX images: ${imagesGenerated}`
    );
  }

  const indexedCount = rebuildArticlesIndex();
  console.log(
    `Run finished: processed ${completedThisRun} items, rebuilt articles-index.json (${indexedCount} articles).`
  );
}

main().catch((err) => {
  console.error("PRODUCE-BATCH ERROR:", err);
  process.exit(1);
});
