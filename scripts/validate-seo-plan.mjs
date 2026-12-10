#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Auditor for data/seo-plan.json
 * Verifies exact counts (50 transactional + 1,500 informational = 1,550),
 * 0 duplicate slugs, 0 duplicate primaryKeywords, 0 duplicate titles/metaDescriptions,
 * 0 informational items with requiresImage=true, and 0 orphan pages in the internal link graph.
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const lines = fs.readFileSync(PLAN_PATH, "utf8").trim().split("\n").filter(Boolean);
const items = lines.map((l) => JSON.parse(l));

const tx = items.filter((i) => i.type === "transactional");
const info = items.filter((i) => i.type === "informational");

const errors = [];
if (items.length !== 1550) errors.push(`Expected 1550 total, got ${items.length}`);
if (tx.length !== 50) errors.push(`Expected 50 transactional, got ${tx.length}`);
if (info.length !== 1500) errors.push(`Expected 1500 informational, got ${info.length}`);

const slugs = new Set();
const kws = new Set();
const titles = new Set();
const metas = new Set();
const inboundCount = new Map();

for (const item of items) {
  inboundCount.set(item.slug, 0);
}

for (const item of items) {
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kwNorm = item.primaryKeyword.toLowerCase().trim();
  if (kws.has(kwNorm)) errors.push(`Duplicate primaryKeyword: ${kwNorm}`);
  kws.add(kwNorm);

  const titleNorm = item.title.toLowerCase().trim();
  if (titles.has(titleNorm)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(titleNorm);

  const metaNorm = item.metaDescription.toLowerCase().trim();
  if (metas.has(metaNorm)) errors.push(`Duplicate metaDescription: ${item.slug}`);
  metas.add(metaNorm);

  if (item.type === "informational") {
    if (item.requiresImage !== false) errors.push(`Informational requiresImage !== false: ${item.slug}`);
    if (item.uniqueVisualBrief !== null) errors.push(`Informational uniqueVisualBrief !== null: ${item.slug}`);
    if (item.minWords !== 850) errors.push(`Informational minWords !== 850: ${item.slug}`);
  } else {
    if (item.requiresImage !== true) errors.push(`Transactional requiresImage !== true: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Transactional missing uniqueVisualBrief: ${item.slug}`);
    if (item.minWords !== 1100) errors.push(`Transactional minWords !== 1100: ${item.slug}`);
  }

  for (const target of item.relatedClusterSlugs || []) {
    if (!inboundCount.has(target)) {
      errors.push(`Broken relatedClusterSlug ${target} in ${item.slug}`);
    } else {
      inboundCount.set(target, inboundCount.get(target) + 1);
    }
  }
}

let orphans = 0;
for (const [slug, count] of inboundCount.entries()) {
  if (count === 0) {
    orphans++;
    if (orphans <= 10) errors.push(`Orphan slug (0 inbound article links): ${slug}`);
  }
}

if (errors.length > 0) {
  console.error(`SEO Plan Audit FAILED with ${errors.length} error(s):`);
  errors.slice(0, 25).forEach((e) => console.error("  -", e));
  process.exit(1);
}

const byCluster = {};
for (const item of items) {
  if (!byCluster[item.cluster]) byCluster[item.cluster] = { tx: 0, info: 0 };
  if (item.type === "transactional") byCluster[item.cluster].tx++;
  else byCluster[item.cluster].info++;
}

console.log("SEO Plan Audit PASSED 100%:");
console.log(`  Total URLs: ${items.length} (${tx.length} transactional + ${info.length} informational)`);
console.log("  Duplicate slugs / keywords / titles / descriptions: 0");
console.log("  Orphan pages in internal link graph: 0");
console.log("  Cluster breakdown:", JSON.stringify(byCluster));
