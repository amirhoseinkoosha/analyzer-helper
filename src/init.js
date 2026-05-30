import input from "input";
import {
  CONFIG_PATH,
  DEFAULT_CONFIG,
  configExists,
  saveConfig,
  validateConfig,
  formatConfigSummary,
} from "./config.js";
import { parseList, slugify, cleanUsername } from "./utils.js";

// ویزارد setup اولیه — سوالات از کاربر و ساخت config.json

export async function runInit({ force = false } = {}) {
  console.log("\n🛠️  Analyzer helper — راه‌اندازی اولیه\n");

  if (configExists() && !force) {
    const overwrite = await input.confirm("config.json وجود داره. بازنویسی بشه?", {
      default: false,
    });
    if (!overwrite) {
      console.log("لغو شد.");
      return;
    }
  }

  const name =
    (await input.text("نام پروژه", { default: "Analyzer helper" })) ||
    "Analyzer helper";

  console.log("\n📡 منابع — bot/channel/group برای مانیتور");
  console.log("   مثال: kaya_bot, @channel, jobs_group\n");

  const usernames = parseList(
    await input.text("یوزرنیم‌ها (با کاما جدا کن)", { default: "kaya_something_bot" }),
    ["kaya_something_bot"],
  );

  const sources = [];
  for (let i = 0; i < usernames.length; i++) {
    const username = cleanUsername(usernames[i]);
    const defaultLabel = username.replace(/_/g, " ");
    const label = await input.text(`برچسب @${username}`, { default: defaultLabel });

    sources.push({
      id: slugify(label) || `source-${i + 1}`,
      label: label || defaultLabel,
      username,
      enabled: true,
    });
  }

  console.log("\n📤 خروجی — گزارش‌ها کجا برن\n");
  const outputChat = await input.text("چت خروجی (me = Saved Messages)", { default: "me" });

  let highScoreChannel = null;
  let minScoreForHighChannel = 70;

  if (
    await input.confirm("پروژه‌های high-score جداگانه به کانال دیگه برن?", {
      default: false,
    })
  ) {
    highScoreChannel = await input.text("کانال high-score (@username)");
    minScoreForHighChannel = Number(
      await input.text("حداقل score برای کانال high-score", { default: "70" }),
    ) || 70;
  }

  const minScoreToNotify =
    Number(await input.text("حداقل score برای نوتیف (0 = همه)", { default: "0" })) || 0;

  console.log("\n🎯 Skills\n");
  const preferredSkills = parseList(
    await input.text("skillهای مورد علاقه", {
      default: DEFAULT_CONFIG.skills.preferred.join(", "),
    }),
    DEFAULT_CONFIG.skills.preferred,
  );

  const detectSkills = parseList(
    await input.text("skillهای detect در متن", {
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
    console.error("\n❌ خطا در config:");
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  saveConfig(config);
  console.log(`\n✅ ذخیره شد: ${CONFIG_PATH}\n`);
  console.log(formatConfigSummary(config));
  console.log("\nمراحل بعد:");
  console.log("  1. .env.example → .env و پر کردن API تلگرام");
  console.log("  2. npm run login");
  console.log("  3. npm start\n");
}
