#!/usr/bin/env node
// Deterministic local skill router for GS-Agent-Skills.
// Matching Contract v1.0 · advisory only · read-only · no network.
// Usage:
//   node tools/resolve-skills.mjs --text "..." [--json] [--explain] [--index index.json]
import { readFileSync } from "node:fs";

const ALGORITHM_VERSION = "1.0.0";

const WEIGHTS = {
  explicit_slug: 100,
  exact_trigger: 40,
  unique_keyword: 10,
  keyword_cap: 25,
  threshold: 30,
  max_selected: 3,
  negation_window_tokens: 6,
};

const NEGATION_CUES = [
  "do not use",
  "don t use",
  "dont use",
  "avoid",
  "skip",
  "without",
  "exclude",
];

const STOPWORDS = new Set(
  (
    "the and for with this that from into before after not use when are was its an of to in on or by be it we our " +
    "is at as no do if but however while then than them they their you your will would can could should has have had"
  ).split(" ")
);

function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(text) {
  return normalize(text).split(" ").filter(Boolean);
}

function splitClauses(text) {
  return String(text)
    .split(/[.;,]\s*|\bbut\b|\bhowever\b|\bwhile\b/i)
    .map(normalize)
    .filter(Boolean);
}

function keywordsOf(triggers) {
  const out = new Set();
  for (const trigger of triggers) {
    for (const word of tokens(trigger)) {
      if (word.length >= 3 && !STOPWORDS.has(word)) out.add(word);
    }
  }
  return [...out];
}

function negatedSkills(text, skills) {
  const excluded = new Map();
  for (const clause of splitClauses(text)) {
    for (const cue of NEGATION_CUES) {
      let index = clause.indexOf(cue);
      while (index !== -1) {
        const after = clause.slice(index + cue.length).trim().split(" ").filter(Boolean);
        const window = after.slice(0, WEIGHTS.negation_window_tokens).join(" ");
        for (const skill of skills) {
          if (window.includes(skill.name.toLowerCase())) {
            excluded.set(skill.name, { reason: "explicit_negation", matched_clause: clause });
            continue;
          }
          const exclusions = Array.isArray(skill.exclusions) ? skill.exclusions : [];
          for (const phrase of exclusions) {
            const normalizedPhrase = normalize(phrase);
            if (normalizedPhrase && window.includes(normalizedPhrase)) {
              excluded.set(skill.name, {
                reason: "explicit_negation",
                matched_clause: clause,
                matched_exclusion: phrase,
              });
              break;
            }
          }
        }
        index = clause.indexOf(cue, index + 1);
      }
    }
  }
  return excluded;
}

function scoreSkill(skill, normalizedText, tokenSet) {
  const triggers = Array.isArray(skill.triggers) ? skill.triggers : [];
  const matched = [];
  let score = 0;

  if (tokens(normalizedText).includes(skill.name.toLowerCase())) {
    score += WEIGHTS.explicit_slug;
    matched.push({ rule: "explicit_slug", value: skill.name, points: WEIGHTS.explicit_slug });
  }

  const triggerHits = triggers.filter((t) => normalizedText.includes(normalize(t)));
  for (const hit of triggerHits) {
    score += WEIGHTS.exact_trigger;
    matched.push({ rule: "exact_trigger", value: hit, points: WEIGHTS.exact_trigger });
  }

  const keywordHits = keywordsOf(triggers).filter((k) => tokenSet.has(k));
  const keywordPoints = Math.min(WEIGHTS.keyword_cap, keywordHits.length * WEIGHTS.unique_keyword);
  if (keywordPoints > 0) {
    score += keywordPoints;
    matched.push({ rule: "keyword", value: keywordHits.join(", "), points: keywordPoints });
  }

  return { score, matched, triggerHits, keywordHits };
}

function parseArgs(argv) {
  const args = { text: "", json: false, explain: false, index: "index.json" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") args.json = true;
    else if (a === "--explain") args.explain = true;
    else if (a === "--text") args.text = argv[++i] ?? "";
    else if (a === "--index") args.index = argv[++i] ?? "index.json";
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node tools/resolve-skills.mjs --text \"...\" [--json] [--explain] [--index path]");
      process.exit(0);
    }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.text.trim()) {
    console.error("ERROR: --text is required");
    process.exit(2);
  }

  let index;
  try {
    index = JSON.parse(readFileSync(args.index, "utf8"));
  } catch (e) {
    console.error(`ERROR: cannot read index "${args.index}": ${e.message}`);
    process.exit(1);
  }
  if (!index || !Array.isArray(index.skills)) {
    console.error(`ERROR: index "${args.index}" has no skills array`);
    process.exit(1);
  }

  const skills = index.skills;
  const text = args.text;
  const normalizedText = normalize(text);
  const tokenSet = new Set(tokens(text));
  const excluded = negatedSkills(text, skills);

  const scored = skills.map((skill) => ({ skill, ...scoreSkill(skill, normalizedText, tokenSet) }));

  const eligible = scored
    .filter((s) => !excluded.has(s.skill.name) && s.score >= WEIGHTS.threshold)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.triggerHits.length - a.triggerHits.length ||
        a.skill.name.localeCompare(b.skill.name)
    );

  const selected = eligible.slice(0, WEIGHTS.max_selected);
  const overflow = eligible.slice(WEIGHTS.max_selected);

  const result = {
    algorithm_version: ALGORITHM_VERSION,
    text,
    decision: selected.length > 0 ? "SUGGEST" : "NO_SKILL",
    selected_skills: selected.map((s) => ({
      name: s.skill.name,
      score: s.score,
      entrypoint: s.skill.entrypoint,
      matched_rules: s.matched,
    })),
    excluded_skills: [...excluded.entries()].map(([name, info]) => ({
      name,
      reason: info.reason,
      matched_clause: info.matched_clause,
    })),
    rejected_skills: [
      ...scored
        .filter((s) => !excluded.has(s.skill.name) && s.score < WEIGHTS.threshold)
        .map((s) => ({ name: s.skill.name, score: s.score, reason: "below_threshold" })),
      ...overflow.map((s) => ({ name: s.skill.name, score: s.score, reason: "selection_limit" })),
    ],
  };

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`decision: ${result.decision}`);
  if (result.selected_skills.length) {
    console.log("selected:");
    for (const s of result.selected_skills) {
      console.log(`  - ${s.name} (${s.score})`);
    }
  }
  if (args.explain) {
    for (const s of scored) {
      const state = excluded.has(s.skill.name)
        ? `excluded:${excluded.get(s.skill.name).reason}`
        : s.score >= WEIGHTS.threshold
          ? "eligible"
          : "below_threshold";
      console.log(`  · ${s.skill.name}: score=${s.score} [${state}]`);
    }
  }
  if (result.excluded_skills.length) {
    console.log("excluded:");
    for (const e of result.excluded_skills) console.log(`  - ${e.name} (${e.reason})`);
  }
  if (result.rejected_skills.length && args.explain) {
    console.log("rejected:");
    for (const r of result.rejected_skills) console.log(`  - ${r.name} (${r.score}, ${r.reason})`);
  }
}

main();
