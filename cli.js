#!/usr/bin/env node
// CLI entry point

import { runInit } from "./src/init.js";
import { runLogin } from "./src/login.js";
import { runBot } from "./src/bot.js";
import { exportProjects, printStats } from "./src/export.js";
import { formatConfigSummary, loadConfig, configExists } from "./src/config/config.js";

const [, , command, ...args] = process.argv;

function help() {
  console.log(`
Analyzer helper — Telegram message analyzer

Usage:
  analyzer-helper init [--force]     Initial setup
  analyzer-helper login              Telegram login
  analyzer-helper start              Start analyzer
  analyzer-helper export [json|csv]  Export projects
  analyzer-helper stats              Statistics
  analyzer-helper config             Show config
  analyzer-helper help               Help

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
        if (!configExists()) throw new Error("config.json missing — run npm run init");
        console.log("\n" + formatConfigSummary(loadConfig()) + "\n");
        break;

      case "help":
      case "--help":
      case "-h":
      case undefined:
        help();
        break;

      default:
        console.error(`Unknown command: ${command}`);
        help();
        process.exit(1);
    }
  } catch (err) {
    console.error("\n❌", err.message || err);
    process.exit(1);
  }
}

main();
