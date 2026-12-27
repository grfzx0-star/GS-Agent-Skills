#!/usr/bin/env node
// Deterministic local skill router for GS-Agent-Skills.
// Matching Contract v1.1.0 — advisory only, read-only, no network.
// Usage:
//   node tools/resolve-skills.mjs --text "..." [--json] [--explain] [--index index.json]
import { readFileSync } from "node:fs";

const ALGORITHM_VERSION = "1.2.0";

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
  "do not apply",
  "do not load",
  "don t use",
  "don t apply",
  "dont use",
  "dont apply",
  "never use",
  "never apply",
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

// Explicit noun/verb pairs the generic suffix rules cannot bridge.
const STEM_EXCEPTIONS = new Map([
  ["migration", "migrate"],
  ["migrations", "migrate"],
  ["validation", "validate"],
  ["deprecation", "deprecate"],
  ["isolation", "isolate"],
  ["deployment", "deploy"],
  ["refactoring", "refactor"],
]);

// Bounded morphological normalization: only words of length >= 5, so short
// tokens (test, diff, slug, pin) are never eroded.
// v1.2.0: the trailing-e strip is applied to the exception target too, so
// "migrate" and "migration" land on the same root ("migrat").
function stem(word) {
  if (word.length < 5) return word;
  let w = STEM_EXCEPTIONS.get(word) ?? word.replace(/(ing|ies|ed|es|s)$/, "");
  if (w.endsWith("e") && w.length > 3) w = w.slice(0, -1);
  return w.length >= 3 ? w : word;
}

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

// v1.2.0: hyphens separate words for matching ("path-traversal" -> path,
// traversal) while the raw token list still keeps the skill slug intact.
function matchTokens(text) {
  return normalize(text).replace(/-/g, " ").split(" ").filter(Boolean);
}

function stemmedTokens(text) {
  return matchTokens(text).map(stem);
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
    for (const word of matchTokens(trigger)) {
      if (word.length >= 3 && !STOPWORDS.has(word)) out.add(word);
    }
  }
  return [...out];
}

function findRun(haystack, needle) {
  if (!needle.length || needle.length > haystack.length) return -1;
  for (let i = 0; i <= haystack.length - needle.length; i++) {
    let hit = true;
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) {
        hit = false;
        break;
      }
    }
    if (hit) return i;
  }
  return -1;
}

// Word-boundary phrase match over stemmed tokens (v1.1 replaces substring includes()).
function containsPhrase(haystackStems, phrase) {
  return findRun(haystackStems, stemmedTokens(phrase)) !== -1;
}

function negatedSkills(text, skills) {
  const excluded = new Map();
  for (const clause of splitClauses(text)) {
    for (const cue of NEGATION_CUES) {
      // v1.2.0: cues match on token boundaries, so "avoid" no longer fires
      // inside words such as "unavoidable".
      const pattern = new RegExp(
        `(^|[^a-z0-9])${cue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=[^a-z0-9]|$)`,
        "g"
      );
      let match;
      while ((match = pattern.exec(clause)) !== null) {
        const after = clause
          .slice(match.index + match[0].length)
          .trim()
          .split(" ")
          .filter(Boolean);
        const windowTokens = after.slice(0, WEIGHTS.negation_window_tokens);
        const windowStems = windowTokens.map(stem);

        for (const skill of skills) {
          if (windowTokens.includes(skill.name.toLowerCase())) {
            excluded.set(skill.name, { reason: "explicit_negation", matched_clause: clause });
            continue;
          }
          const exclusions = Array.isArray(skill.exclusions) ? skill.exclusions : [];
          for (const phrase of exclusions) {
            if (containsPhrase(windowStems, phrase)) {
              excluded.set(skill.name, {
                reason: "explicit_negation",
                matched_clause: clause,
                matched_exclusion: phrase,
              });
              break;
            }
          }
        }
      }
    }
  }
  return excluded;
}

function scoreSkill(skill, tokenList, stemSet) {
  const triggers = Array.isArray(skill.triggers) ? skill.triggers : [];
  const matched = [];
  let score = 0;

  const slugTokens = [skill.name.toLowerCase()];
  const slugIndex = findRun(tokenList, slugTokens);
  const slugHit = slugIndex !== -1;

  if (slugHit) {
    score += WEIGHTS.explicit_slug;
    matched.push({ rule: "explicit_slug", value: skill.name, points: WEIGHTS.explicit_slug });
  }

  // v1.1: triggers and keywords are matched outside the slug span, so naming a
  // skill can never add trigger points for the words inside its own name.
  const scopedTokens = slugHit
    ? [...tokenList.slice(0, slugIndex), ...tokenList.slice(slugIndex + slugTokens.length)]
    : tokenList;
  const scopedStems = scopedTokens
    .flatMap((t) => t.replace(/-/g, " ").split(" "))
    .filter(Boolean)
    .map(stem);

  const triggerHits = triggers.filter((t) => containsPhrase(scopedStems, t));
  for (const hit of triggerHits) {
    score += WEIGHTS.exact_trigger;
    matched.push({ rule: "exact_trigger", value: hit, points: WEIGHTS.exact_trigger });
  }

  const keywordHits = keywordsOf(triggers).filter((k) => stemSet.has(stem(k)));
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
      console.log('Usage: node tools/resolve-skills.mjs --text "..." [--json] [--explain] [--index path]');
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
  const tokenList = tokens(text);
  const stemSet = new Set(tokenList.map(stem));
  const excluded = negatedSkills(text, skills);

  const scored = skills.map((skill) => ({ skill, ...scoreSkill(skill, tokenList, stemSet) }));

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
      ...(info.matched_exclusion ? { matched_exclusion: info.matched_exclusion } : {}),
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
