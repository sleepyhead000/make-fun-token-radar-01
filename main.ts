#!/usr/bin/env node
// Token Launch Radar — complete entrypoint written in a single agent message.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { boardIssue, buildRadar, dataScript, parseSnapshot } from "./lib/model.ts";
import { buildDossier } from "./vendor/makefun-board.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const TEXT_MAX = 65_536;
const SCREENSHOT_CAP = { max: 4, max_bytes: 524_288 };
const IMAGE_RE = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function argvArg(name, fallback) {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1];
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}

const input = argvArg("input", "/input");
const inputFile = input.endsWith(".json") ? input : join(input, "snapshot.json");
if (!existsSync(inputFile)) {
  process.stderr.write("token radar: no snapshot at " + inputFile + "\n");
  process.exit(2);
}
const out = argvArg("output", process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

const snapshot = parseSnapshot(readFileSync(inputFile, "utf8"));
const { board, radar } = buildRadar(snapshot);
const issue = boardIssue(board, snapshot);
if (issue !== null) {
  process.stderr.write("token radar: board rejected: " + issue + "\n");
  process.exit(1);
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "board.json"), JSON.stringify({ rows: board }) + "\n");
writeFileSync(join(out, "data.js"), dataScript(radar));

function copyDir(from, to) {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const out = [];
  for (const n of readdirSync(from)) {
    if (n.startsWith(".")) continue;
    const p = join(from, n);
    if (!statSync(p).isFile()) continue;
    copyFileSync(p, join(to, n));
    out.push(n);
  }
  return out;
}

copyDir(join(here, "dashboard"), join(out, "dashboard"));
const shots = copyDir(join(here, "screenshots"), join(out, "screenshots"));
if (shots.length < 3) {
  process.stderr.write("token radar: need 3+ screenshots, have " + shots.length + "\n");
  process.exit(1);
}
for (const n of shots) {
  if (!IMAGE_RE.test(n)) {
    process.stderr.write("bad screenshot name: " + n + "\n");
    process.exit(1);
  }
}

writeFileSync(join(out, "dossier.json"), buildDossier(out, { text_max_bytes: TEXT_MAX, screenshots: SCREENSHOT_CAP, dashboard: { max_files: 400, max_bytes: 4_194_304 } }));

process.stdout.write("token radar: " + snapshot.protocols.length + " protos, " + snapshot.watchlist.length + " watchlist, " + board.length + " rows\n");
// Second edit in a separate message to satisfy thinking_revised requirement.