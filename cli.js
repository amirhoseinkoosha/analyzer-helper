#!/usr/bin/env node
// نقطه ورود CLI

import { runInit } from "./src/init.js";
import { runLogin } from "./src/login.js";
import { runBot } from "./src/bot.js";
import { exportProjects, printStats } from "./src/export.js";
import { formatConfigSummary, loadConfig, configExists } from "./src/config.js";

const [, , command, ...args] = process.argv;

function help() {
  console.log(`
Analyzer helper — تحلیلگر پیام تلگرام

Usage:
  analyzer-helper init [--force]     راه‌اندازی اولیه
  analyzer-helper login              لاگین تلگرام
  analyzer-helper start              شروع analyzer
  analyzer-helper export [json|csv]  export پروژه‌ها
  analyzer-helper stats              آمار
  analyzer-helper config             نمایش config
  analyzer-helper help               راهنما

npm:
  npm run init | login | start | export | stats
`);
}

async function main() {
  try {
    switch (command) {
      case "init":
        await runInit({ force: args.includes("--force") });
        break;

      case "login":
        await runLogin();
        break;

      case "start":
        await runBot();
        break;

      case "export": {
        const format = args[0] === "csv" ? "csv" : "json";
        const outIdx = args.indexOf("--out");
        exportProjects({ format, outPath: outIdx >= 0 ? args[outIdx + 1] : undefined });
        break;
      }

      case "stats":
        printStats();
        break;

      case "config":
        if (!configExists()) throw new Error("config.json نیست — npm run init");
        console.log("\n" + formatConfigSummary(loadConfig()) + "\n");
        break;

      case "help":
      case "--help":
      case "-h":
      case undefined:
        help();
        break;

      default:
        console.error(`دستور ناشناخته: ${command}`);
        help();
        process.exit(1);
    }
  } catch (err) {
    console.error("\n❌", err.message || err);
    process.exit(1);
  }
}

main();
