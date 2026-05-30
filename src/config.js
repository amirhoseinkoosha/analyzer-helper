import fs from "fs";
import path from "path";

export const CONFIG_PATH = path.resolve("config.json");
export const DEFAULT_CONFIG_PATH = path.resolve("config.example.json");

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
    budget: {
      goodMin: 300,
      okMin: 150,
    },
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
      "react",
      "next.js",
      "node",
      "express",
      "tailwind",
      "wordpress",
      "figma",
      "framer motion",
      "shopify",
      "woocommerce",
      "seo",
      "wcag",
      "scorm",
      "hubspot",
      "mailchimp",
      "python",
      "scraping",
      "automation",
      "telegram",
      "gramjs",
    ],
    preferred: ["react", "next.js", "node", "tailwind", "wordpress", "figma"],
  },
  riskKeywords: ["roblox", "adult", "dating scam", "crypto"],
};

function deepMerge(base, override) {
  if (!override || typeof override !== "object") return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof base[key] === "object" &&
      base[key] &&
      !Array.isArray(base[key])
    ) {
      out[key] = deepMerge(base[key], value);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

export function configExists() {
  return fs.existsSync(CONFIG_PATH);
}

export function loadConfig() {
  if (!configExists()) {
    throw new Error(
      "config.json not found. Run: npm run init (or: node cli.js init)",
    );
  }

  const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  return deepMerge(DEFAULT_CONFIG, raw);
}

export function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

export function validateConfig(config) {
  const errors = [];

  if (!config.sources?.length) {
    errors.push("At least one source is required in config.sources");
  }

  for (const source of config.sources || []) {
    if (!source.username?.trim()) {
      errors.push(`Source "${source.id || "?"}" is missing username`);
    }
  }

  if (!config.output?.chat?.trim()) {
    errors.push("output.chat is required (use 'me' for Saved Messages)");
  }

  return errors;
}

export function formatConfigSummary(config) {
  const enabled = (config.sources || []).filter((s) => s.enabled !== false);
  return [
    `Name: ${config.name}`,
    `Sources: ${enabled.map((s) => `${s.label} (@${s.username})`).join(", ") || "none"}`,
    `Output: ${config.output.chat}`,
    config.output.highScoreChannel
      ? `High-score channel: ${config.output.highScoreChannel} (>= ${config.output.minScoreForHighChannel})`
      : null,
    `Min score to notify: ${config.output.minScoreToNotify}`,
    `Preferred skills: ${(config.skills?.preferred || []).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n");
}
