import input from "input";
import {
  CONFIG_PATH,
  DEFAULT_CONFIG,
  configExists,
  saveConfig,
  validateConfig,
  formatConfigSummary,
} from "./config.js";

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

function parseList(value, fallback = []) {
  const items = String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
}

export async function runInit({ force = false } = {}) {
  console.log("\n🛠️  Analyzer helper — Setup Wizard\n");

  if (configExists() && !force) {
    const overwrite = await input.confirm(
      "config.json already exists. Overwrite?",
      { default: false },
    );
    if (!overwrite) {
      console.log("Setup cancelled.");
      return;
    }
  }

  const name =
    (await input.text("Project display name", { default: "Analyzer helper" })) ||
    "Analyzer helper";

  console.log("\n📡 Sources — Telegram usernames to monitor");
  console.log("   Examples: kaya_bot, @some_channel, my_jobs_group\n");

  const sourceInput = await input.text(
    "Source usernames (comma-separated)",
    { default: "kaya_something_bot" },
  );

  const usernames = parseList(sourceInput, ["kaya_something_bot"]);
  const sources = [];

  for (let i = 0; i < usernames.length; i++) {
    const username = usernames[i].replace(/^@/, "");
    const defaultLabel = username.replace(/_/g, " ");
    const label = await input.text(`Label for @${username}`, {
      default: defaultLabel,
    });
    sources.push({
      id: slugify(label) || `source-${i + 1}`,
      label: label || defaultLabel,
      username,
      enabled: true,
    });
  }

  console.log("\n📤 Output — where analysis reports are sent\n");
  const outputChat = await input.text("Output chat", {
    default: "me",
  });

  const useHighScoreChannel = await input.confirm(
    "Send high-score projects to a separate channel/group?",
    { default: false },
  );

  let highScoreChannel = null;
  let minScoreForHighChannel = 70;
  if (useHighScoreChannel) {
    highScoreChannel = await input.text("High-score channel (@username or id)");
    const minHigh = await input.text("Minimum score for high channel", {
      default: "70",
    });
    minScoreForHighChannel = Number(minHigh) || 70;
  }

  const minNotify = await input.text("Minimum score to notify (0 = all)", {
    default: "0",
  });

  console.log("\n🎯 Skills — customize what you care about\n");
  const preferredSkills = parseList(
    await input.text("Preferred skills (comma-separated)", {
      default: DEFAULT_CONFIG.skills.preferred.join(", "),
    }),
    DEFAULT_CONFIG.skills.preferred,
  );

  const detectSkills = parseList(
    await input.text("Skills to detect in messages (comma-separated)", {
      default: DEFAULT_CONFIG.skills.detect.join(", "),
    }),
    DEFAULT_CONFIG.skills.detect,
  );

  const config = {
    ...DEFAULT_CONFIG,
    name,
    sources,
    output: {
      ...DEFAULT_CONFIG.output,
      chat: outputChat.trim() || "me",
      highScoreChannel: highScoreChannel?.trim() || null,
      minScoreForHighChannel,
      minScoreToNotify: Number(minNotify) || 0,
    },
    skills: {
      detect: detectSkills,
      preferred: preferredSkills,
    },
  };

  const errors = validateConfig(config);
  if (errors.length) {
    console.error("\n❌ Config validation failed:");
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  saveConfig(config);
  console.log(`\n✅ Saved ${CONFIG_PATH}\n`);
  console.log(formatConfigSummary(config));
  console.log("\nNext steps:");
  console.log("  1. Copy .env.example → .env and add Telegram API credentials");
  console.log("  2. npm run login");
  console.log("  3. npm start\n");
}
