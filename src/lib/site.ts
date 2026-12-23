export const SITE_NAME = "QuiltBackingGuide";
export const SITE_DOMAIN = "QuiltBackingGuide.com";
export const SITE_URL = "https://quiltbackingguide.com";
export const SITE_TAGLINE =
  "Quilt Backing Yardage Calculator, Seam Cut Diagrams & Extra-Wide vs. Standard Cost Comparison";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  location: "Lima, Peru",
  email: "info@charlielingan.com",
};

export interface ClusterDef {
  id: string;
  name: string;
  shortName: string;
  description: string;
  transactionalTarget: number;
  informationalTarget: number;
}

export const CLUSTERS: ClusterDef[] = [
  {
    id: "quilt-size-backing-yardage",
    name: "Backing Yardage by Quilt & Bed Size",
    shortName: "Yardage by Size",
    description:
      "Exact backing yardage math for baby, crib, throw, twin, full, queen, king, and California king quilts across 42-inch, 44-inch, 108-inch, and 118-inch bolts.",
    transactionalTarget: 4,
    informationalTarget: 320,
  },
  {
    id: "wide-back-fabrics",
    name: "108-Inch & 118-Inch Wide Quilt Backing",
    shortName: "Wide Back Fabrics",
    description:
      "Seamless extra-wide cotton sateen, batik, flannel, blender, and 90-inch minky backings evaluated for shrinkage, drape, thread count, and longarm tension.",
    transactionalTarget: 10,
    informationalTarget: 180,
  },
  {
    id: "standard-width-piecing",
    name: "42–44 Inch Fabric Piecing & Seam Orientation",
    shortName: "Seam Orientation",
    description:
      "Horizontal vs. vertical piecing math, 2-panel and 3-panel center layouts, John Flynn diagonal backing formulas, selvage trimming, and 1/2-inch pressed-open seams.",
    transactionalTarget: 5,
    informationalTarget: 210,
  },
  {
    id: "longarm-overage-basting",
    name: "Longarm Margins, Leaders & Basting Prep",
    shortName: "Longarm & Basting",
    description:
      "Longarm overage margins (4 to 6 inches per side), leader attachment systems, directional backing squaring, spray basting, and curved pin basting preparation.",
    transactionalTarget: 5,
    informationalTarget: 170,
  },
  {
    id: "leftovers-binding-scraps",
    name: "Leftover Backing Trim, Binding & Afterquilts",
    shortName: "Leftovers & Binding",
    description:
      "Turn wide-back side strips and pieced offcuts into 2.25-inch or 2.5-inch straight and continuous bias binding, hanging sleeves, quilt labels, and afterquilt blocks.",
    transactionalTarget: 4,
    informationalTarget: 170,
  },
  {
    id: "fabric-types-cost-analysis",
    name: "Backing Fabric Types & Cost Comparisons",
    shortName: "Fabrics & Cost",
    description:
      "Cost-per-quilt comparisons between 108-inch wide backs and pieced 44-inch cotton, plus technical trade-offs of flannel, minky, linen, unbleached muslin, and flat sheets.",
    transactionalTarget: 6,
    informationalTarget: 150,
  },
  {
    id: "quilting-rulers-templates",
    name: "Acrylic Quilting Rulers & Squaring Guides",
    shortName: "Quilting Rulers",
    description:
      "Long 6.5x24 and 8.5x24 yardage rulers, oversized 16.5-inch and 20.5-inch squaring templates, slotted strip rulers, and non-slip grip techniques for long cuts.",
    transactionalTarget: 5,
    informationalTarget: 100,
  },
  {
    id: "self-healing-cutting-mats",
    name: "Self-Healing Cutting Mats for Yardage",
    shortName: "Cutting Mats",
    description:
      "Choosing 24x36 vs. 36x48 self-healing cutting mats for folded wide-back yardage, 5-ply PVC durability, lint cleaning, and preventing mat warping.",
    transactionalTarget: 5,
    informationalTarget: 100,
  },
  {
    id: "rotary-cutters-blades",
    name: "45mm & 60mm Rotary Cutters & Blades",
    shortName: "Rotary Cutters",
    description:
      "Heavy-duty 60mm vs. 45mm rotary cutters for slicing 4 to 8 layers of quilt backing, ergonomic handles, tungsten vs. titanium blades, and safe blade replacement.",
    transactionalTarget: 6,
    informationalTarget: 100,
  },
];

export function getClusterById(id: string): ClusterDef | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
