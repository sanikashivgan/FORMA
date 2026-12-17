#!/usr/bin/env node
/**
 * Runs the FORMA browser regression suites against a running production server.
 *   node tests/run.js            -> all suites, in order
 *   node tests/run.js s16_vector s2_3d -> only the named suites
 * Each suite is executed with tests/ as its working directory (it writes results/ and shots/ there; both are git-ignored).
 * Exit code is non-zero if any check fails or a suite crashes. Set FORMA_BASE_URL to test a server other than http://localhost:3100.
 */
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const SUITES = ["s1_home_shop", "s2_3d", "s3_commerce", "s4_fallback", "s5_shoe_colours", "s6_nav_a11y", "s7_responsive", "s8_aero", "s9_cards_quickview", "s10_orders", "s11_assets", "s12_phase1", "s13_nimbus", "s14_halo", "s15_orbit", "s16_vector", "s17_orders_page"].filter((s) => fs.existsSync(path.join(__dirname, s + ".js")));
const base = process.env.FORMA_BASE_URL || "http://localhost:3100";
const wanted = process.argv.slice(2).map((a) => a.replace(/\.js$/, ""));
const unknown = wanted.filter((w) => !SUITES.includes(w));
if (unknown.length) { console.error(`Unknown suite(s): ${unknown.join(", ")}\nAvailable: ${SUITES.join(", ")}`); process.exit(2); }
const list = wanted.length ? wanted : SUITES;

(async () => {
  try { const r = await fetch(base + "/"); if (!r.ok) throw new Error("HTTP " + r.status); } catch (e) {
    console.error(`No FORMA server answering at ${base} (${e.message}).\nBuild and start one first:  npm run build && npm start   (default port 3000: set FORMA_BASE_URL=http://localhost:3000)`);
    process.exit(2);
  }
  let pass = 0, fail = 0, crashed = 0;
  for (const s of list) {
    console.log(`\n### ${s}`);
    const r = spawnSync(process.execPath, [path.join(__dirname, s + ".js")], { cwd: __dirname, encoding: "utf8", env: process.env, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ""); process.stderr.write(r.stderr || "");
    const m = /== [^:]+: (\d+)(?:\/\d+)? passed, (\d+) failed/.exec(r.stdout || "");
    if (!m) { crashed++; console.log(`!! ${s}: no result line (suite crashed)`); continue; }
    pass += +m[1]; fail += +m[2]; if (r.status !== 0) crashed++;
  }
  console.log(`\n==== TOTAL: ${pass} passed, ${fail} failed, ${crashed} crashed suites (of ${list.length} suites) ====`);
  process.exit(fail || crashed ? 1 : 0);
})();
