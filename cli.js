#!/usr/bin/env node
import { runInit } from "./src/init.js";
import { runLogin } from "./src/login.js";
import { runBot } from "./src/bot.js";
import { exportProjects, printStats } from "./src/export.js";
import { formatConfigSummary, loadConfig, configExists } from "./src/config.js";

const [, , command, ...args] = process.argv;

function printHelp() {
  console.log(`
Analyzer helper — Telegram message analyzer

Usage:
  analyzer-helper init [--force]     Interactive setup wizard
  analyzer-helper login              Telegram login (get session string)
  analyzer-helper start              Start listening & analyzing
  analyzer-helper export [json|csv]  Export analyzed projects
  analyzer-helper stats              Show project statistics
  analyzer-helper config             Show current configuration
  analyzer-helper help               Show this help

npm scripts:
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
        const outFlag = args.indexOf("--out");
        const outPath = outFlag >= 0 ? args[outFlag + 1] : undefined;
        exportProjects({ format, outPath });
        break;
      }

      case "stats":
        printStats();
        break;

      case "config":
        if (!configExists()) {
          console.error("No config.json — run: npm run init");
          process.exit(1);
        }
        console.log("\n" + formatConfigSummary(loadConfig()) + "\n");
        break;

      case "help":
      case "--help":
      case "-h":
      case undefined:
        printHelp();
        break;

      default:
        console.error(`Unknown command: ${command}`);
        printHelp();
        process.exit(1);
    }
  } catch (err) {
    console.error("\n❌", err.message || err);
    process.exit(1);
  }
}

main();
