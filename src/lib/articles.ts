import fs from "node:fs";
import path from "node:path";

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  subheading?: string;
  subParagraph?: string;
}

export interface ArticleComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface TransactionalProductReview {
  rank: number;
  badge: string;
  name: string;
  bestFor: string;
  priceRange: string;
  specs: string[];
  analysis: string;
  pros: string[];
  cons: string[];
  queryUS: string;
  queryES: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleData {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaTitle?: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords?: string[];
  searchIntentSummary: string;
  relatedClusterSlugs: string[];
  amazonProductFocus: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  image: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  directAnswer: string;
  comparisonTable: ArticleComparisonTable;
  products?: TransactionalProductReview[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
    checklist: string[];
  };
  faqs: ArticleFaq[];
}

export interface ArticleIndexEntry {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  image: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
}

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const INDEX_PATH = path.join(process.cwd(), "data", "articles-index.json");

let cachedIndex: ArticleIndexEntry[] | null = null;
let cachedIndexMap: Map<string, ArticleIndexEntry> | null = null;

function loadIndex(): ArticleIndexEntry[] {
  if (cachedIndex) return cachedIndex;

  if (fs.existsSync(INDEX_PATH)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
      if (Array.isArray(raw) && raw.length > 0) {
        cachedIndex = raw as ArticleIndexEntry[];
        cachedIndexMap = new Map(cachedIndex.map((a) => [a.slug, a]));
        return cachedIndex;
      }
    } catch {
      // Fallback to directory scan
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) {
    cachedIndex = [];
    cachedIndexMap = new Map();
    return cachedIndex;
  }

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json"));
  const entries: ArticleIndexEntry[] = [];
  for (const file of files) {
    try {
      const data = JSON.parse(
        fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")
      ) as ArticleData;
      entries.push({
        slug: data.slug,
        type: data.type,
        cluster: data.cluster,
        title: data.title,
        metaDescription: data.metaDescription,
        primaryKeyword: data.primaryKeyword,
        updatedAt: data.updatedAt,
        readTime: data.readTime,
        wordCount: data.wordCount,
        image: data.image,
        imageAlt: data.imageAlt,
        imageWidth: data.imageWidth,
        imageHeight: data.imageHeight,
      });
    } catch {
      // Skip malformed JSON
    }
  }

  entries.sort((a, b) => a.slug.localeCompare(b.slug));
  cachedIndex = entries;
  cachedIndexMap = new Map(entries.map((a) => [a.slug, a]));
  return cachedIndex;
}

export function getAllArticleIndex(): ArticleIndexEntry[] {
  return loadIndex();
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as ArticleData;
  } catch {
    return null;
  }
}

export function getArticlesByCluster(clusterId: string): {
  transactional: ArticleIndexEntry[];
  informational: ArticleIndexEntry[];
} {
  const all = loadIndex().filter((a) => a.cluster === clusterId);
  return {
    transactional: all.filter((a) => a.type === "transactional"),
    informational: all.filter((a) => a.type === "informational"),
  };
}

export function getFeaturedTransactionalArticles(limit = 12): ArticleIndexEntry[] {
  return loadIndex()
    .filter((a) => a.type === "transactional" && Boolean(a.image))
    .slice(0, limit);
}

export function getRelatedArticles(
  slugs: string[],
  currentSlug: string,
  clusterId: string
): ArticleIndexEntry[] {
  loadIndex();
  const map = cachedIndexMap || new Map<string, ArticleIndexEntry>();
  const resolved: ArticleIndexEntry[] = [];
  const seen = new Set<string>([currentSlug]);

  for (const s of slugs || []) {
    if (seen.has(s)) continue;
    const found = map.get(s);
    if (found) {
      resolved.push(found);
      seen.add(s);
    }
  }

  if (resolved.length < 6) {
    const clusterItems = loadIndex().filter((a) => a.cluster === clusterId && !seen.has(a.slug));
    for (const item of clusterItems) {
      if (resolved.length >= 6) break;
      resolved.push(item);
      seen.add(item.slug);
    }
  }

  return resolved.slice(0, 6);
}
