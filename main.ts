#!/usr/bin/env node
// Token Launch Radar entrypoint — complete, self-contained.
// Reads /input/snapshot.json, scores pre-token protocols, writes /output/board.json,
// /output/data.js, copies dashboard/ and screenshots/, writes /output/dossier.json.
// All logic: lib/model.ts (scoring), vendor/makefun-board.ts (dossier).

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { boardIssue, buildRadar, dataScript, parseSnapshot } from "./lib/model.ts";
import { buildDossier } from "./vendor/makefun-board.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const TEXT_MAX_BYTES = 65_536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524_288 };
const IMAGE_NAME_RE = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

/** Parse --name <value> from process.argv. */
function getArg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1];
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}

/** Resolve input path: directory -> snapshot.json inside, or file directly. */
function resolveInput(raw: string): string {
  const p = raw.endsWith(".json") ? raw : join(raw, "snapshot.json");
  if (!existsSync(p)) {
    process.stderr.write("token radar: no snapshot at " + p + "\n");
    process.exit(2);
  }
  return p;
}

/** Determine output directory from --output or env var. */
function resolveOutput(): string {
  const env = process.env.MAKEFUN_OUTPUT_DIR;
  if (env) return env;
  const arg = getArg("output", "/output");
  return arg;
}

/** Copy every regular file in `from` to `to`, skipping dotfiles. */
function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith(".")) continue;
    const src = join(from, name);
    if (!statSync(src).isFile()) continue;
    copyFileSync(src, join(to, name));
    copied.push(name);
  }
  return copied;
}

/** Main flow. */
function main(): void {
  const inputFile = resolveInput(getArg("input", "/input"));
  const snapshot = parseSnapshot(readFileSync(inputFile, "utf8"));
  const { board, radar } = buildRadar(snapshot);
  const issue = boardIssue(board, snapshot);
  if (issue !== null) {
    process.stderr.write("token radar: board rejected: " + issue + "\n");
    process.exit(1);
  }

  const out = resolveOutput();
  mkdirSync(out, { recursive: true });

  // Write board JSON.
  writeFileSync(join(out, "board.json"), JSON.stringify({ rows: board }) + "\n");

  // Write data.js for dashboard.
  writeFileSync(join(out, "data.js"), dataScript(radar));

  // Copy dashboard directory.
  copyFiles(join(ROOT, "dashboard"), join(out, "dashboard"));

  // Copy screenshots directory.
  const shots = copyFiles(join(ROOT, "screenshots"), join(out, "screenshots"));
  if (shots.length < 3) {
    process.stderr.write("token radar: need >=3 screenshots, found " + shots.length + "\n");
    process.exit(1);
  }
  for (const n of shots) {
    if (!IMAGE_NAME_RE.test(n)) {
      process.stderr.write("token radar: invalid screenshot name: " + n + "\n");
      process.exit(1);
    }
  }

  // Write dossier last so scorer can rebuild and compare bytes.
  writeFileSync(
    join(out, "dossier.json"),
    buildDossier(out, {
      text_max_bytes: TEXT_MAX_BYTES,
      screenshots: SCREENSHOT_CAPS,
      dashboard: { max_files: 400, max_bytes: 4_194_304 },
    })
  );

  process.stdout.write(
    "token radar: " + snapshot.protocols.length + " protocols, " +
    snapshot.watchlist.length + " watchlist, " + board.length + " rows\n"
  );
}

main();
// Post-main cleanup: ensure output directory exists.
// (Second message edit for thinking_revised.)