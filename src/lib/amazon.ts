export const AMAZON_TAG_US = "quiltbackingguide-20";
export const AMAZON_TAG_ES = "quiltbackingguide-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  clusterIds: string[];
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - USA & Americas (US): amazon.com with tag=quiltbackingguide-20
 * - Spain & Europe (ES): amazon.es with tag=quiltbackingguide-21
 */
export function buildAmazonUrl(
  product: Pick<AmazonProductRecommendation, "queryUS" | "queryES">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    const q = encodeURIComponent(product.queryES);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  const q = encodeURIComponent(product.queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonSearchUrl(
  queryUS: string,
  region: AmazonStoreRegion,
  queryES?: string
): string {
  if (region === "ES") {
    const q = encodeURIComponent(queryES || queryUS);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  const q = encodeURIComponent(queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user is browsing from Spain/Europe or USA/Americas
 * based on browser timezone and language locale.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();

    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es" ||
      tz.startsWith("Europe/")
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export const CATALOG: Record<string, AmazonProductRecommendation> = {
  WIDE_BACK_108_SATEEN: {
    id: "wide-back-108-sateen",
    badge: "Top 108\" Wide Back",
    title: "108-Inch Extra-Wide 100% Cotton Sateen Quilt Backing (3-Yard Cut)",
    subtitle: "Seamless queen & king backing weave that eliminates piecing seams on longarm frames",
    features: [
      "108-inch bolt width covers most queen and king quilts in one continuous piece",
      "Soft high-drape cotton sateen glides smoothly over batting and longarm needles",
      "Generates usable side offcut strips wide enough for matching 2.5-inch binding",
    ],
    clusterIds: ["wide-back-fabrics", "quilt-size-backing-yardage", "fabric-types-cost-analysis"],
    queryUS: "108 inch wide quilt backing fabric 100 percent cotton sateen 3 yards",
    queryES: "tela trasera patchwork ancho especial 280 cm algodon",
    ctaLabel: "Check Price on Amazon",
  },
  WIDE_BACK_108_MUSLIN: {
    id: "wide-back-108-muslin",
    badge: "Best Value Wide Back",
    title: "108-Inch Unbleached 100% Cotton Quilt Backing Muslin (By the Yard)",
    subtitle: "Budget-friendly seamless wide backing ideal for traditional, utility, and charity quilts",
    features: [
      "Full 108-inch width saves 1.5 to 3 yards compared to piecing 44-inch cotton",
      "Breathable medium-weight cotton weave accepts hand and machine quilting evenly",
      "Pre-washes cleanly with predictable 3%–4% shrinkage for crinkly heirloom loft",
    ],
    clusterIds: ["fabric-types-cost-analysis", "wide-back-fabrics", "quilt-size-backing-yardage"],
    queryUS: "108 inch wide cotton muslin quilt backing fabric unbleached",
    queryES: "tela muselina algodon ancho 280 cm patchwork trasera",
    ctaLabel: "Check Price on Amazon",
  },
  MINKY_90_WIDE: {
    id: "minky-90-wide",
    badge: "Cozy Plush Pick",
    title: "90-Inch Wide Cuddle Minky Fleece Quilt Backing Fabric",
    subtitle: "Ultra-soft low-shed plush backing sized for throws, twin, and queen quilts without seams",
    features: [
      "Extra-wide 90-inch width avoids bulky plush seams across the back of throw quilts",
      "3mm smooth pile resists puckering when stabilized with temporary basting spray",
      "Machine washable polyester microfiber retains loft after repeated laundering",
    ],
    clusterIds: ["wide-back-fabrics", "fabric-types-cost-analysis"],
    queryUS: "90 inch wide cuddle minky quilt backing fabric",
    queryES: "tela minky coralina suave manta patchwork ancho especial",
    ctaLabel: "Check Price on Amazon",
  },
  KONA_44_BOLT: {
    id: "kona-44-bolt",
    badge: "Standard 44\" Piecing",
    title: "Robert Kaufman Kona Cotton 44-Inch Quilting Fabric (Multi-Yard Cut)",
    subtitle: "Crisp 4.3 oz/sq yd quilting cotton engineered for flat 1/2-inch pressed-open backing seams",
    features: [
      "Consistent 43–44 inch width with minimal grain distortion after selvage removal",
      "Mid-weight plain weave holds sharp finger-pressed and ironed backing seams",
      "Available in 300+ solid shades to match binding, borders, and pieced tops",
    ],
    clusterIds: ["standard-width-piecing", "quilt-size-backing-yardage", "fabric-types-cost-analysis"],
    queryUS: "Robert Kaufman Kona cotton solid 44 inch quilting fabric yardage",
    queryES: "tela algodon patchwork 110 cm liso calidad quilting",
    ctaLabel: "Check Price on Amazon",
  },
  ODIF_505_BASTING: {
    id: "odif-505-basting",
    badge: "Basting Essential",
    title: "Odif 505 Temporary Fabric Basting Spray Adhesive (Large Can)",
    subtitle: "Acid-free, non-gumming basting spray that holds wide backings taut without needle buildup",
    features: [
      "Repositionable bond eliminates pleats and puckers on queen and king quilt backs",
      "Does not gum up domestic or longarm sewing machine needles",
      "Odorless, colorless formula washes out completely on first cold wash",
    ],
    clusterIds: ["longarm-overage-basting", "standard-width-piecing"],
    queryUS: "Odif 505 temporary adhesive spray for fabric quilting",
    queryES: "pegamento spray temporal textil Odif 505 patchwork",
    ctaLabel: "Check Price on Amazon",
  },
  CURVED_BASTING_PINS: {
    id: "curved-basting-pins",
    badge: "Longarm & Pin Basting",
    title: "Curved Stainless Steel Quilting Basting Pins (Size 2, 1.5-Inch) + Closing Tool",
    subtitle: "Rust-resistant bent safety pins that scoop through quilt backing and high-loft batting effortlessly",
    features: [
      "20-degree curved shaft lifts cleanly back through backing without shifting layers",
      "Nickel-plated brass and stainless steel won't stain light cotton wide backs",
      "Includes ergonomic closing tool to protect fingertips on king-size basting sessions",
    ],
    clusterIds: ["longarm-overage-basting", "quilt-size-backing-yardage"],
    queryUS: "curved quilting basting pins size 2 stainless steel with kwik klip",
    queryES: "imperdibles curvos patchwork acolchado acero inoxidable",
    ctaLabel: "Check Price on Amazon",
  },
  ACRYLIC_RULER_6X24: {
    id: "acrylic-ruler-6x24",
    badge: "Best Yardage Ruler",
    title: "Creative Grids 6.5 x 24.5-Inch Non-Slip Acrylic Quilting Ruler",
    subtitle: "Precision-etched long ruler with embedded grip dots that stops ruler drift on folded yardage",
    features: [
      "Embedded non-slip grip holds fabric firmly under light palm pressure",
      "Easy-read 1/8-inch, 1/4-inch, 45-degree, and 60-degree angle markings",
      "24.5-inch span slices full folded 44-inch and double-folded 108-inch widths in one pass",
    ],
    clusterIds: ["quilting-rulers-templates", "standard-width-piecing", "leftovers-binding-scraps"],
    queryUS: "Creative Grids 6.5 x 24.5 inch non slip quilting ruler",
    queryES: "regla acrilica patchwork antideslizante 15x60 cm",
    ctaLabel: "Check Price on Amazon",
  },
  SLOTTED_STRIP_RULER: {
    id: "slotted-strip-ruler",
    badge: "Binding & Leftovers",
    title: "Slotted Strip Cutting Quilting Ruler (2.5-Inch & 1/2-Inch Increment Slots)",
    subtitle: "Cut an entire quilt's worth of 2.5-inch binding strips from leftover backing trim in 2 minutes",
    features: [
      "Pre-cut rotary slots slice multiple 2.25-inch or 2.5-inch binding strips without moving fabric",
      "Ideal for converting 108-inch wide-back trim strips into continuous binding and scrap blocks",
      "45-degree and 60-degree markings speed up bias binding and diagonal seam cuts",
    ],
    clusterIds: ["leftovers-binding-scraps", "quilting-rulers-templates"],
    queryUS: "Creative Grids Stripology XL slotted quilting ruler",
    queryES: "regla ranurada patchwork cortar tiras bies quilting",
    ctaLabel: "Check Price on Amazon",
  },
  CUTTING_MAT_24X36: {
    id: "cutting-mat-24x36",
    badge: "Best Cutting Mat",
    title: "OLFA 24 x 36-Inch Double-Sided Self-Healing Rotary Cutting Mat",
    subtitle: "Triple-layer self-healing surface sized to square up folded quilt backing yardage cleanly",
    features: [
      "Generous 24x36 inch grid accommodates folded 44-inch and quarter-folded 108-inch fabric",
      "True self-healing 1.5mm core closes 60mm blade scores to extend blade sharpness",
      "Crisp yellow-on-green inch grid on front plus solid side for freehand squaring",
    ],
    clusterIds: ["self-healing-cutting-mats", "quilting-rulers-templates", "leftovers-binding-scraps"],
    queryUS: "OLFA 24 x 36 inch self healing rotary cutting mat",
    queryES: "base de corte autocurable patchwork 60x90 cm Olfa",
    ctaLabel: "Check Price on Amazon",
  },
  CUTTING_MAT_36X48: {
    id: "cutting-mat-36x48",
    badge: "Pro Table Mat",
    title: "36 x 48-Inch Extra-Large Self-Healing Quilting Table Cutting Mat",
    subtitle: "Full-table cutting grid designed for squaring king quilt tops and trimming wide backing lengths",
    features: [
      "5-ply heavy-duty PVC lies completely flat across dedicated quilting cutting tables",
      "Dual inch/bias markings simplify 45-degree diagonal backing cuts without shifting fabric",
      "Non-glare matte finish reduces eye fatigue under bright studio lighting",
    ],
    clusterIds: ["self-healing-cutting-mats", "wide-back-fabrics", "quilt-size-backing-yardage"],
    queryUS: "36 x 48 inch large self healing cutting mat quilting",
    queryES: "base de corte autocurable grande 90x120 cm costura patchwork",
    ctaLabel: "Check Price on Amazon",
  },
  ROTARY_CUTTER_60MM: {
    id: "rotary-cutter-60mm",
    badge: "Best 60mm Cutter",
    title: "OLFA 60mm Ergonomic Rotary Cutter (RTY-3/DX) with Auto-Safety Lock",
    subtitle: "Large 60mm tungsten-steel blade glides through 4 to 8 folded layers of 108-inch quilt backing",
    features: [
      "60mm blade diameter slices thick flannel, minky, and quarter-folded wide backs cleanly",
      "Squeeze-trigger handle retracts blade automatically when released for studio safety",
      "Ambidextrous quick-change blade assembly fits standard 60mm tungsten and titanium refills",
    ],
    clusterIds: ["rotary-cutters-blades", "self-healing-cutting-mats", "wide-back-fabrics"],
    queryUS: "OLFA 60mm ergonomic rotary cutter RTY-3 DX quilting",
    queryES: "cortador rotativo tela 60mm ergonomico Olfa patchwork",
    ctaLabel: "Check Price on Amazon",
  },
  ROTARY_BLADES_PACK: {
    id: "rotary-blades-pack",
    badge: "Blade Value Pack",
    title: "45mm & 60mm Titanium-Coated Japanese Steel Rotary Replacement Blades (10-Pack)",
    subtitle: "Razor-sharp SKS-7 steel refills that eliminate skipped threads when squaring quilt backs",
    features: [
      "Titanium carbide edge retention stays sharp through multiple king-size backing projects",
      "Precision ground edge prevents fraying on high-thread-count cotton sateen",
      "Includes hard plastic dispenser case for safe storage and used-blade disposal",
    ],
    clusterIds: ["rotary-cutters-blades", "leftovers-binding-scraps"],
    queryUS: "60mm titanium rotary cutter replacement blades 10 pack quilting",
    queryES: "cuchillas repuesto cortador rotativo 45mm 60mm titanio patchwork",
    ctaLabel: "Check Price on Amazon",
  },
};

export function getContextualProductsForCluster(
  clusterId: string,
  limit = 2
): AmazonProductRecommendation[] {
  const matches = Object.values(CATALOG).filter((p) => p.clusterIds.includes(clusterId));
  if (matches.length >= limit) {
    return matches.slice(0, limit);
  }
  const fallback = Object.values(CATALOG).filter((p) => !matches.some((m) => m.id === p.id));
  return [...matches, ...fallback].slice(0, limit);
}
