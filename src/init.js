import input from "input";
import {
  CONFIG_PATH,
  DEFAULT_CONFIG,
  configExists,
  saveConfig,
  validateConfig,
  formatConfigSummary,
} from "./config/config.js";
import { parseList, slugify, cleanUsername } from "./utils/utils.js";

// Initial setup wizard — asks user questions and creates config.json

export async function runInit({ force = false } = {}) {
  console.log("\n🛠️  Analyzer helper — Initial setup\n");

  if (configExists() && !force) {
    const overwrite = await input.confirm("config.json exists. Overwrite?", {
      default: false,
    });
    if (!overwrite) {
      console.log("Cancelled.");
      return;
    }
  }

  const name =
    (await input.text("project name", { default: "Analyzer helper" })) ||
    "Analyzer helper";

  console.log("\n📡 Sources — bot/channel/group to monitor");
  console.log("   example: kaya_bot, @channel, jobs_group\n");

  const usernames = parseList(
    await input.text("Usernames (comma-separated)", {
      default: "kaya_something_bot",
    }),
    ["kaya_something_bot"],
  );

  const sources = [];
  for (let i = 0; i < usernames.length; i++) {
    const username = cleanUsername(usernames[i]);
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

  console.log("\n📤 Output — where reports go\n");
  const outputChat = await input.text("Output chat (me = Saved Messages)", {
    default: "me",
  });

  let highScoreChannel = null;
  let minScoreForHighChannel = 70;

  if (
    await input.confirm("Send high-score projects to a separate channel?", {
      default: false,
    })
  ) {
    highScoreChannel = await input.text("High-score channel (@username)");
    minScoreForHighChannel =
      Number(
        await input.text("Minimum score for high-score channel", {
          default: "70",
        }),
      ) || 70;
  }

  const minScoreToNotify =
    Number(
      await input.text("Minimum score to notify (0 = all)", { default: "0" }),
    ) || 0;

  console.log("\n🎯 Skills\n");
  const preferredSkills = parseList(
    await input.text("Preferred skills", {
      default: DEFAULT_CONFIG.skills.preferred.join(", "),
    }),
    DEFAULT_CONFIG.skills.preferred,
  );

  const detectSkills = parseList(
    await input.text("Skills to detect in text", {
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
      minScoreToNotify,
    },
    skills: { detect: detectSkills, preferred: preferredSkills },
  };

  const errors = validateConfig(config);
  if (errors.length) {
    console.error("\n❌ Config errors:");
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  saveConfig(config);
  console.log(`\n✅ saved: ${CONFIG_PATH}\n`);
  console.log(formatConfigSummary(config));
  console.log("\nNext steps:");
  console.log("  1. .env.example → .env و پر کردن API تلگرام");
  console.log("  2. npm run login");
  console.log("  3. npm start\n");
}
