#!/usr/bin/env node
// Runs evals/routing-evals.json against tools/resolve-skills.mjs.
// Usage: node tools/eval-router.mjs [--verbose] [--index path]
// Exit codes: 0 = all evals passed, 1 = at least one eval failed.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const VERBOSE = argv.includes("--verbose");
const indexFlag = argv.indexOf("--index");
const INDEX = indexFlag !== -1 ? argv[indexFlag + 1] : join(ROOT, "index.json");
const suiteFlag = argv.indexOf("--suite");
const SUITE =
  suiteFlag !== -1 ? argv[suiteFlag + 1] : join(ROOT, "evals/routing-evals.json");

const suite = JSON.parse(readFileSync(SUITE, "utf8"));

const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

let passed = 0;
const failures = [];

for (const evalCase of suite.evals) {
  const output = execFileSync(
    "node",
    [
      join(ROOT, "tools/resolve-skills.mjs"),
      "--text",
      evalCase.prompt,
      "--json",
      "--index",
      INDEX,
    ],
    { encoding: "utf8" }
  );
  const result = JSON.parse(output);

  const gotSelected = result.selected_skills.map((s) => s.name);
  const gotExcluded = result.excluded_skills.map((s) => s.name);
  const expectedExcluded = evalCase.expected_excluded || [];

  const decisionOk = result.decision === evalCase.expected_decision;
  const selectedOk = same(gotSelected, evalCase.expected_selected);
  const excludedOk = expectedExcluded.every((name) => gotExcluded.includes(name));

  if (decisionOk && selectedOk && excludedOk) {
    passed++;
  } else {
    failures.push({
      id: evalCase.id,
      expected: `${evalCase.expected_decision} ${JSON.stringify(evalCase.expected_selected)}`,
      got: `${result.decision} ${JSON.stringify(gotSelected)}`,
      scores: result.selected_skills.map((s) => `${s.name}:${s.score}`).join(", ") || "-",
      missingExcluded: expectedExcluded.filter((n) => !gotExcluded.includes(n)),
    });
  }
}

console.log(`router-evals: ${passed} / ${suite.evals.length} passed`);

if (failures.length) {
  console.log("\nfailures:");
  for (const f of failures) {
    console.log(`  ${f.id}: expected ${f.expected} | got ${f.got} | scores: ${f.scores}`);
    if (f.missingExcluded.length) console.log(`    missing exclusions: ${f.missingExcluded.join(", ")}`);
  }
}

if (VERBOSE) {
  console.log(`\nby category:`);
  const byCategory = {};
  for (const evalCase of suite.evals) {
    byCategory[evalCase.category] ??= { total: 0, failed: 0 };
    byCategory[evalCase.category].total++;
  }
  for (const f of failures) {
    const cat = suite.evals.find((e) => e.id === f.id).category;
    byCategory[cat].failed++;
  }
  for (const [cat, v] of Object.entries(byCategory)) {
    console.log(`  ${cat}: ${v.total - v.failed}/${v.total}`);
  }
}

process.exit(failures.length ? 1 : 0);
