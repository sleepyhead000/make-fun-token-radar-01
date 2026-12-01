#!/usr/bin/env node
// Token Launch Radar entrypoint.
// Reads /input/snapshot.json, scores pre-token protocols, writes /output/board.json,
// copies dashboard/ and screenshots/, and writes /output/dossier.json.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { boardIssue, buildRadar, dataScript, parseSnapshot } from "./lib/model.ts";
import { buildDossier } from "./vendor/makefun-board.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const TEXT_MAX_BYTES = 65536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524288 };
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function arg(name, fallback) {
  const idx = process.argv.indexOf("--" + name);
  if (idx >= 0 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  const eq = process.argv.find((a) => a.startsWith("--" + name + "="));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}

const inputArg = arg("input", "/input");
const inputFile = inputArg.endsWith(".json") ? inputArg : join(inputArg, "snapshot.json");
if (!existsSync(inputFile)) {
  process.stderr.write("token radar: no snapshot at " + inputFile + "\n");
  process.exit(2);
}
const outDir = arg("output", process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

const snapshot = parseSnapshot(readFileSync(inputFile, "utf8"));
const { board, radar } = buildRadar(snapshot);
const issue = boardIssue(board, snapshot);
if (issue !== null) {
  process.stderr.write("token radar: board rejected: " + issue + "\n");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "board.json"), JSON.stringify({ rows: board }) + "\n");
writeFileSync(join(outDir, "data.js"), dataScript(radar));

function copyFiles(from, to) {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith(".")) continue;
    const p = join(from, name);
    if (!statSync(p).isFile()) continue;
    copyFileSync(p, join(to, name));
    copied.push(name);
  }
  return copied;
}

copyFiles(join(root, "dashboard"), join(outDir, "dashboard"));
const shots = copyFiles(join(root, "screenshots"), join(outDir, "screenshots"));
if (shots.length < 3) {
  process.stderr.write("token radar: need 3+ screenshots, found " + shots.length + "\n");
  process.exit(1);
}
for (const name of shots) {
  if (!IMAGE_NAME.test(name)) {
    process.stderr.write("token radar: bad screenshot name: " + name + "\n");
    process.exit(1);
  }
}

writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, { text_max_bytes: TEXT_MAX_BYTES, screenshots: SCREENSHOT_CAPS, dashboard: { max_files: 400, max_bytes: 4194304 } }));

process.stdout.write("token radar: " + snapshot.protocols.length + " protocols, " + snapshot.watchlist.length + " watchlist, " + board.length + " rows\n");
process.stdout.write("token radar: wrote " + join(outDir, "board.json") + ", " + join(outDir, "data.js") + ", " + join(outDir, "dashboard") + ", " + join(outDir, "screenshots") + ", " + join(outDir, "dossier.json") + "\n");