#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for QuiltBackingGuide.com
 * STRICT RULE: ONLY runs for items with type === "transactional" and requiresImage === true.
 * Calls Supabase Edge Function `quiltbackingguide-images` (gpt-image-2.5-flare, quality="low", output_format="webp"),
 * compresses via `sharp` to strictly < 100 KB, and enforces anti-similarity in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quiltbackingguide-images";
const TOKEN = "qbg-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling (< 100 KB)

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

export function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function buildUniquePromptParts(item, usedPrompts) {
  const b = item.uniqueVisualBrief || {
    subject: item.amazonProductFocus || item.title,
    action: "arranged neatly on a quilting studio table",
    setting: "sunlit American quilting studio",
    lighting: "soft natural window daylight",
    palette: "warm linen, indigo, terracotta, sage",
    cameraAngle: "35mm editorial quilting studio shot",
  };

  const recentKeys = new Set(
    usedPrompts.slice(-30).map((u) => `${u.setting}|${u.lighting}|${u.angle}`)
  );
  let angle = b.cameraAngle;
  if (recentKeys.has(`${b.setting}|${b.lighting}|${angle}`)) {
    angle = `${angle}, distinct off-center editorial composition`;
  }

  const prompt = `${b.subject}, ${b.action}, ${angle}, set in a ${b.setting}, ${b.lighting}, color palette of ${b.palette}`;
  return {
    slug: item.slug,
    subject: b.subject,
    action: b.action,
    setting: b.setting,
    lighting: b.lighting,
    palette: b.palette,
    angle,
    prompt,
  };
}

async function optimizeWebpUnder100KB(buffer) {
  let width = 800;
  let quality = 74;
  let out = await sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (out.length >= MAX_BYTES && quality > 24) {
    quality -= 10;
    if (quality <= 44 && width > 640) {
      width = 640;
    }
    out = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (out.length >= MAX_BYTES) {
    out = await sharp(buffer)
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 22, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  return {
    buffer: out,
    bytes: out.length,
    width: meta.width || width,
    height: meta.height || Math.round((width * 2) / 3),
  };
}

export async function generateImageForItem(item, usedPrompts) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`FORBIDDEN: Attempted to generate image for non-transactional item: ${item.slug}`);
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      return {
        slug: item.slug,
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: stat.size,
        width: meta.width || 800,
        height: meta.height || 533,
        cached: true,
      };
    }
  }

  const parts = buildUniquePromptParts(item, usedPrompts);
  let data = null;
  let lastErr = null;
  const delays = [4000, 10000, 18000, 30000, 45000];

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-qbg-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt: parts.prompt,
          size: "landscape",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.b64_json) {
        data = json;
        break;
      }
      const errText = String(json.error || res.status);
      lastErr = new Error(`Image API failed for ${item.slug}: ${errText}`);
      if (/insufficient_quota|billing_hard_limit_reached/i.test(errText)) {
        throw new Error(`OPENAI_BILLING_BLOCK: ${errText}`);
      }
      const isRetryable = res.status === 429 || res.status >= 500 || /rate limit/i.test(errText);
      if (!isRetryable) break;
    } catch (err) {
      if (String(err.message || err).includes("OPENAI_BILLING_BLOCK")) throw err;
      lastErr = err;
    }
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }

  if (!data) {
    throw lastErr || new Error(`Image API failed for ${item.slug}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const opt = await optimizeWebpUnder100KB(rawBuf);
  if (opt.bytes >= MAX_BYTES) {
    throw new Error(`Optimized image still >= 100 KB (${opt.bytes} bytes) for ${item.slug}`);
  }

  fs.writeFileSync(outPath, opt.buffer);

  const existingIdx = usedPrompts.findIndex((u) => u.slug === item.slug);
  const record = {
    slug: item.slug,
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    bytes: opt.bytes,
    createdAt: new Date().toISOString(),
  };
  if (existingIdx >= 0) usedPrompts[existingIdx] = record;
  else usedPrompts.push(record);

  return {
    slug: item.slug,
    imagePath: `/images/articles/${item.slug}.webp`,
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    cached: false,
  };
}

// CLI mode: node scripts/generate-image.mjs --slug <slug>
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const slugIdx = args.indexOf("--slug");
  if (slugIdx >= 0 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const plan = fs
      .readFileSync(SEO_PLAN_PATH, "utf8")
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l));
    const item = plan.find((x) => x.slug === slug);
    if (!item) {
      console.error(`Slug not found: ${slug}`);
      process.exit(1);
    }
    const used = loadUsedPrompts();
    const res = await generateImageForItem(item, used);
    saveUsedPrompts(used);
    console.log(JSON.stringify(res));
  }
}
