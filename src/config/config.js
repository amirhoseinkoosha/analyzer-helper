import fs from "fs";
import path from "path";

export const CONFIG_PATH = path.resolve("config.json");

/** Default config — used if config.json is missing */
export const DEFAULT_CONFIG = {
  name: "Analyzer helper",
  sources: [
    {
      id: "source-1",
      label: "Source Bot",
      username: "kaya_something_bot",
      enabled: true,
    },
  ],
  output: {
    chat: "me",
    highScoreChannel: null,
    minScoreForHighChannel: 70,
    minScoreToNotify: 0,
  },
  scoring: {
    baseScore: 50,
    weights: {
      paymentVerified: 15,
      paymentUnverified: -15,
      goodBudget: 15,
      okBudget: 8,
      lowBudget: -10,
      budgetUnknown: -5,
      techFit: 8,
      riskKeywords: -30,
    },
    budget: { goodMin: 300, okMin: 150 },
    verdicts: {
      good: 70,
      bad: 40,
      goodLabel: "worth it",
      midLabel: "maybe",
      badLabel: "skip",
    },
  },
  skills: {
    detect: [
      "react", "next.js", "node", "express", "tailwind", "wordpress", "figma",
      "framer motion", "shopify", "woocommerce", "seo", "python", "automation", "telegram",
    ],
    preferred: ["react", "next.js", "node", "tailwind", "wordpress", "figma"],
  },
  riskKeywords: ["roblox", "adult", "dating scam", "crypto"],
};

/** Simple merge — only one nested level */
function mergeConfig(base, override) {
  const out = { ...base, ...override };

  for (const key of ["output", "scoring", "skills"]) {
    if (override?.[key]) out[key] = { ...base[key], ...override[key] };
  }

  if (override?.scoring?.weights) {
    out.scoring.weights = { ...base.scoring.weights, ...override.scoring.weights };
  }
  if (override?.scoring?.budget) {
    out.scoring.budget = { ...base.scoring.budget, ...override.scoring.budget };
  }
  if (override?.scoring?.verdicts) {
    out.scoring.verdicts = { ...base.scoring.verdicts, ...override.scoring.verdicts };
  }

  if (override?.sources) out.sources = override.sources;

  return out;
}

export function configExists() {
  return fs.existsSync(CONFIG_PATH);
}

export function loadConfig() {
  if (!configExists()) {
    throw new Error("config.json missing — run npm run init");
  }

  const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  return mergeConfig(DEFAULT_CONFIG, raw);
}

export function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

export function validateConfig(config) {
  const errors = [];

  if (!config.sources?.length) errors.push("At least one source is required");

  for (const source of config.sources || []) {
    if (!source.username?.trim()) {
      errors.push(`source "${source.id || "?"}" missing username`);
    }
  }

  if (!config.output?.chat?.trim()) {
    errors.push("output.chat لازمه (me = Saved Messages)");
  }

  return errors;
}

/** Config summary for /config and CLI display */
export function formatConfigSummary(config) {
  const enabled = (config.sources || []).filter((s) => s.enabled !== false);

  return [
    `Name: ${config.name}`,
    `Sources: ${enabled.map((s) => `${s.label} (@${s.username})`).join(", ") || "none"}`,
    `Output: ${config.output.chat}`,
    config.output.highScoreChannel
      ? `High-score: ${config.output.highScoreChannel} (>= ${config.output.minScoreForHighChannel})`
      : null,
    `Min score to notify: ${config.output.minScoreToNotify}`,
    `Preferred skills: ${(config.skills?.preferred || []).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n");
}
