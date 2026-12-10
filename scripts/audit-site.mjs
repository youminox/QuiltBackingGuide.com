#!/usr/bin/env node
/**
 * Full-Site SEO, Word Count, Image Size (< 100 KB), and Zero-Orphan Auditor
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const MAX_IMG_BYTES = 100 * 1024;

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const errors = [];
let txCount = 0;
let infoCount = 0;
let minInfoWords = Infinity;
let maxInfoWords = 0;
let minTxWords = Infinity;
let maxTxWords = 0;
let maxImgBytes = 0;

const titles = new Set();
const metas = new Set();
const inbound = new Map(plan.map((p) => [p.slug, 0]));

for (const item of plan) {
  if (item.status !== "completed") {
    errors.push(`Pending item: ${item.slug}`);
    continue;
  }
  const filePath = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing article JSON: ${item.slug}`);
    continue;
  }
  const a = JSON.parse(fs.readFileSync(filePath, "utf8"));

  if (titles.has(a.title.toLowerCase())) errors.push(`Duplicate title: ${a.title}`);
  titles.add(a.title.toLowerCase());

  if (metas.has(a.metaDescription.toLowerCase())) errors.push(`Duplicate metaDescription: ${a.slug}`);
  metas.add(a.metaDescription.toLowerCase());

  for (const rel of a.relatedClusterSlugs || []) {
    if (inbound.has(rel)) inbound.set(rel, inbound.get(rel) + 1);
  }

  if (a.type === "transactional") {
    txCount++;
    minTxWords = Math.min(minTxWords, a.wordCount);
    maxTxWords = Math.max(maxTxWords, a.wordCount);
    if (a.wordCount < 1100 || a.wordCount > 1800) errors.push(`TX out of 1100-1800 range (${a.wordCount}): ${a.slug}`);
    if (!a.image) {
      errors.push(`TX missing image field: ${a.slug}`);
    } else {
      const imgDisk = path.join(IMAGES_DIR, `${a.slug}.webp`);
      if (!fs.existsSync(imgDisk)) {
        errors.push(`TX missing image file on disk: ${imgDisk}`);
      } else {
        const size = fs.statSync(imgDisk).size;
        maxImgBytes = Math.max(maxImgBytes, size);
        if (size === 0 || size >= MAX_IMG_BYTES) {
          errors.push(`TX image >= 100 KB (${size} bytes): ${a.slug}`);
        }
      }
    }
  } else {
    infoCount++;
    minInfoWords = Math.min(minInfoWords, a.wordCount);
    maxInfoWords = Math.max(maxInfoWords, a.wordCount);
    if (a.wordCount < 850 || a.wordCount > 1300) errors.push(`INFO out of 850-1300 range (${a.wordCount}): ${a.slug}`);
    if (a.image !== null) errors.push(`INFO has non-null image: ${a.slug}`);
    const forbiddenImg = path.join(IMAGES_DIR, `${a.slug}.webp`);
    if (fs.existsSync(forbiddenImg)) errors.push(`INFO has image file on disk: ${a.slug}`);
  }
}

let orphans = 0;
for (const [slug, count] of inbound.entries()) {
  if (count === 0) orphans++;
}
if (orphans > 0) errors.push(`Found ${orphans} orphan pages`);

const totalImages = fs.existsSync(IMAGES_DIR)
  ? fs.readdirSync(IMAGES_DIR).filter((f) => f.endsWith(".webp")).length
  : 0;
if (totalImages !== 50) {
  errors.push(`Expected exactly 50 .webp images in public/images/articles, found ${totalImages}`);
}

if (errors.length > 0) {
  console.error(`FULL-SITE AUDIT FAILED (${errors.length} errors):`);
  errors.slice(0, 25).forEach((e) => console.error("  -", e));
  process.exit(1);
}

console.log("FULL-SITE SEO & TECHNICAL AUDIT PASSED 100%:");
console.log(`  Completed articles: ${txCount + infoCount} (${txCount} transactional + ${infoCount} informational)`);
console.log(`  Transactional word range: ${minTxWords}–${maxTxWords} words (min 1100)`);
console.log(`  Informational word range: ${minInfoWords}–${maxInfoWords} words (min 850)`);
console.log(`  Transactional .webp images: ${totalImages} (max size: ${(maxImgBytes / 1024).toFixed(1)} KB < 100 KB)`);
console.log(`  Informational images: 0`);
console.log(`  Orphan pages: 0 | Duplicate titles/descriptions: 0`);
