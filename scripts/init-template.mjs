#!/usr/bin/env node
/**
 * init-template.mjs
 *
 * Replaces template placeholders with the values you provide.
 *
 * Usage:
 *   node scripts/init-template.mjs
 *   node scripts/init-template.mjs --app-name "My App" --app-slug my-app --app-id com.example.myapp
 *   pnpm run init
 *   pnpm run init -- --app-name "My App" --app-slug my-app --app-id com.example.myapp
 */

import { execSync } from "node:child_process";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";

const ROOT = path.resolve(import.meta.dirname, "..");

function parseArgs(argv) {
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) continue;

    const trimmed = arg.slice(2);
    const [key, inlineValue] = trimmed.split("=", 2);
    if (!key) continue;

    if (inlineValue !== undefined) {
      options[key] = inlineValue;
      continue;
    }

    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      options[key] = next;
      index += 1;
      continue;
    }

    options[key] = "true";
  }

  return options;
}

const cliArgs = parseArgs(process.argv.slice(2));

if (cliArgs.help === "true") {
  console.log("Usage:");
  console.log("  node scripts/init-template.mjs");
  console.log("  pnpm run init");
  console.log(
    '  pnpm run init -- --app-name "My App" --app-slug my-app --app-id com.example.myapp',
  );
  console.log("");
  console.log("Supported flags:");
  console.log("  --app-name");
  console.log("  --app-slug");
  console.log("  --app-id");
  console.log("  --app-description");
  console.log("  --app-author");
  console.log("  --github-repo");
  process.exit(0);
}

let rl;

function ask(question) {
  if (!rl) {
    rl = createInterface({ input: process.stdin, output: process.stdout });
  }

  return new Promise((resolve) => rl.question(question, resolve));
}

async function resolveValue(key, question, fallback = "") {
  const cliValue = cliArgs[key];
  if (typeof cliValue === "string" && cliValue !== "true") {
    return cliValue.trim() || fallback;
  }

  if (!process.stdin.isTTY) {
    return fallback;
  }

  const answer = (await ask(question)).trim();
  return answer || fallback;
}

function toScreamingSnake(slug) {
  return slug.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
}

function toValidSlug(raw) {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toValidCrateSlug(slug) {
  return slug.replace(/-/g, "_");
}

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

async function replaceInFile(filePath, replacements) {
  const content = await readFile(filePath, "utf8");
  const pattern = new RegExp(
    replacements
      .map(([from]) => from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .sort((left, right) => right.length - left.length)
      .join("|"),
    "g",
  );
  const replacementMap = new Map(replacements);
  let changed = false;

  const nextContent = content.replace(pattern, (match) => {
    changed = true;
    return replacementMap.get(match) ?? match;
  });

  if (changed) {
    await writeFile(filePath, nextContent, "utf8");
  }

  return changed;
}

console.log("\n+--------------------------------------+");
console.log("|  Tauri Starter - init-template.mjs  |");
console.log("+--------------------------------------+\n");
console.log(
  "This script replaces template placeholders with your app identity.\n",
);

const appName = await resolveValue("app-name", "App name (e.g. MyApp):  ");
if (!appName) {
  console.error(
    "App name is required. Pass --app-name in non-interactive mode.",
  );
  process.exit(1);
}

const defaultSlug = toValidSlug(appName);
const appSlugRaw = await resolveValue(
  "app-slug",
  `App slug (e.g. ${defaultSlug}) [${defaultSlug}]:  `,
  defaultSlug,
);
const appSlug = toValidSlug(appSlugRaw);
if (!appSlug) {
  console.error(
    "App slug is required. Pass --app-slug in non-interactive mode.",
  );
  process.exit(1);
}

const defaultId = `com.example.${appSlug}`;
const appId = await resolveValue(
  "app-id",
  `Bundle identifier (e.g. ${defaultId}) [${defaultId}]:  `,
  defaultId,
);
const appDescription = await resolveValue(
  "app-description",
  "Short description (one line):  ",
  "A desktop app built with Tauri.",
);
const appAuthor = await resolveValue(
  "app-author",
  `Author (e.g. Your Name or OrgName) [${appName}]:  `,
  appName,
);
const defaultRepo = `your-org/${appSlug}`;
const githubRepo = await resolveValue(
  "github-repo",
  `GitHub repo (owner/repo, e.g. ${defaultRepo}) [${defaultRepo}]:  `,
  defaultRepo,
);

if (rl) {
  rl.close();
}

const crateLib = `${toValidCrateSlug(appSlug)}_lib`;
const crateSlug = toValidCrateSlug(appSlug);
const updaterPrefix = toScreamingSnake(appSlug);

console.log("\n-----------------------------------------");
console.log(`  App name:    ${appName}`);
console.log(`  App slug:    ${appSlug}`);
console.log(`  Bundle ID:   ${appId}`);
console.log(`  Description: ${appDescription}`);
console.log(`  Author:      ${appAuthor}`);
console.log(`  GitHub repo: ${githubRepo}`);
console.log(`  Crate lib:   ${crateLib}`);
console.log(`  Env prefix:  ${updaterPrefix}`);
console.log("-----------------------------------------\n");

const replacements = [
  ["__APP_NAME__", appName],
  ["__APP_SLUG__", appSlug],
  ["__APP_ID__", appId],
  ["__APP_DESCRIPTION__", appDescription],
  ["__APP_AUTHOR__", appAuthor],
  ["__GITHUB_REPO__", githubRepo],
  ["__CRATE_LIB__", crateLib],
  ["__UPDATER_ENV_PREFIX__", updaterPrefix],
  ["tauri-starter", appSlug],
  ["tauri_starter_lib", crateLib],
  ["tauri_starter", crateSlug],
];

console.log("Scanning files...");
const files = await collectTextFiles(ROOT);
let changed = 0;

for (const file of files) {
  const wasChanged = await replaceInFile(file, replacements);
  if (wasChanged) {
    changed += 1;
    console.log(`  OK ${path.relative(ROOT, file)}`);
  }
}

console.log(`\nReplaced placeholders in ${changed} file(s).\n`);
console.log("Running verify script to confirm no placeholders remain...");

try {
  execSync("node scripts/verify-template.mjs --check-placeholders", {
    cwd: ROOT,
    stdio: "inherit",
  });
} catch {
  console.error(
    "\nSome placeholders may still remain. Check the output above.",
  );
  process.exit(1);
}

console.log("\n-----------------------------------------");
console.log("  Template initialized successfully.");
console.log("-----------------------------------------");
console.log("\nNext steps:");
console.log("  1. pnpm install");
console.log("  2. Replace src-tauri/icons/ with your own icons");
console.log("  3. Replace public/images/logo.png with your logo");
console.log("  4. pnpm tauri dev");
console.log("  5. pnpm tauri build");
console.log("\nFor releases:");
console.log("  bash scripts/bump-version.sh 0.1.0");
console.log("  git add -A && git commit -m 'chore: bump version to v0.1.0'");
console.log("  git tag v0.1.0 && git push && git push --tags");
