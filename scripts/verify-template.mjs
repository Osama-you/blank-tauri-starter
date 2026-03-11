#!/usr/bin/env node
/**
 * verify-template.mjs
 *
 * Scans the project for leftover sample branding or unreplaced placeholder
 * tokens.
 *
 * Modes:
 *   node scripts/verify-template.mjs
 *     Check for leftover branding only. This is the healthy state for the
 *     template repo before init runs.
 *
 *   node scripts/verify-template.mjs --check-placeholders
 *     Check unreplaced placeholder tokens only.
 *
 *   node scripts/verify-template.mjs --all
 *     Run both checks. This is the healthy state after init runs.
 *
 * Exit code 0 = clean. Exit code 1 = issues found.
 */

import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const checkBranding = !args.includes("--check-placeholders");
const checkPlaceholders =
  args.includes("--check-placeholders") || args.includes("--all");

const SKIP_DIRS = new Set([
  "node_modules",
  "target",
  ".git",
  "dist",
  "gen",
  "icons",
  "ios",
]);
const SKIP_FILES = new Set([
  "pnpm-lock.yaml",
  "Cargo.lock",
  "init-template.mjs",
  "verify-template.mjs",
]);
const BINARY_EXTS = new Set([
  ".png",
  ".ico",
  ".icns",
  ".svg",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
]);

const OLD_BRANDING_PATTERNS = [
  /snibox/i,
  /com\.snibox\.app/i,
  /Starter Deck/i,
  /com\.example\.starterdeck/i,
  /example\/starter-deck/i,
  /starter-deck/i,
  /starterdeck/i,
  /starter_deck/i,
  /STARTER_DECK/i,
  // Note: tauri_starter / tauri_starter_lib are intentional template defaults
  // in Rust files. They are replaced by init-template.mjs.
];

const PLACEHOLDER_PATTERNS = [
  /__APP_NAME__/,
  /__APP_SLUG__/,
  /__APP_ID__/,
  /__APP_DESCRIPTION__/,
  /__APP_AUTHOR__/,
  /__CRATE_LIB__/,
  /__UPDATER_ENV_PREFIX__/,
  /__GITHUB_REPO__/,
];

async function collectTextFiles(dir) {
  const results = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    const fileStat = await stat(fullPath);
    if (fileStat.isDirectory()) {
      results.push(...(await collectTextFiles(fullPath)));
      continue;
    }

    if (SKIP_FILES.has(entry.name)) continue;

    const ext = path.extname(entry.name).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;

    results.push(fullPath);
  }
  return results;
}

let totalIssues = 0;

async function scanFile(filePath, patterns, label) {
  const content = await readFile(filePath, "utf8");
  const lines = content.split("\n");
  const hits = [];

  for (let index = 0; index < lines.length; index += 1) {
    for (const pattern of patterns) {
      if (pattern.test(lines[index])) {
        hits.push({ line: index + 1, text: lines[index].trim() });
        break;
      }
    }
  }

  if (hits.length === 0) {
    return;
  }

  const relativePath = path.relative(ROOT, filePath);
  console.log(`\n  [${label}] ${relativePath}`);
  for (const hit of hits) {
    console.log(`    line ${hit.line}: ${hit.text.slice(0, 120)}`);
  }
  totalIssues += hits.length;
}

const files = await collectTextFiles(ROOT);

if (checkBranding) {
  console.log("Checking for leftover branding...");
  for (const file of files) {
    await scanFile(file, OLD_BRANDING_PATTERNS, "OLD BRANDING");
  }
}

if (checkPlaceholders) {
  console.log("Checking for unreplaced placeholder tokens...");
  for (const file of files) {
    await scanFile(file, PLACEHOLDER_PATTERNS, "PLACEHOLDER");
  }
}

if (totalIssues === 0) {
  console.log("  OK: no issues found.\n");
  process.exit(0);
}

console.log(`\n  ERROR: found ${totalIssues} issue(s).\n`);
process.exit(1);
