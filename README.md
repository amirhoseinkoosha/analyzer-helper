# Analyzer helper

> Monitor Telegram bots/channels/groups → parse messages → score → report to yourself

Monitor Telegram bots, channels, or groups. Parse job posts, score them, and get actionable reports.

**Author:** [amirhoseinkoosha](https://github.com/amirhoseinkoosha)

---

## Quick Start

```bash
git clone https://github.com/amirhoseinkoosha/analyzer-helper.git
cd analyzer-helper
npm install
cp .env.example .env        # API_ID and API_HASH from my.telegram.org
npm run init                # wizard — bot, channel, skills
npm run login               # session string
npm start
```

### Telegram Commands (Saved Messages)

| Command | Action |
|---------|--------|
| `/approve 123` | Approve project |
| `/reject 123` | Reject project |
| `/pending` | List pending |
| `/stats` | Statistics |
| `/config` | Show settings |

For multiple sources: `/approve kaya:1515365`

---

## Features

- **Multi-source** — Monitor multiple bots/channels simultaneously
- **Setup wizard** — Asks user questions (source, output, skills)
- **Configurable scoring** — weights, budget, risk keywords
- **High-score routing** — Separate channel for high-score projects
- **Export** — JSON / CSV

## Install

```bash
git clone https://github.com/amirhoseinkoosha/analyzer-helper.git
cd analyzer-helper
npm install
```

## Setup

1. [my.telegram.org/apps](https://my.telegram.org/apps) → `api_id` + `api_hash`
2. `cp .env.example .env` and fill credentials
3. `npm run init` → creates `config.json`
4. `npm run login` → copy `TG_STRING_SESSION` to `.env`
5. `npm start`

## CLI

```bash
npm run init
npm run login
npm start
npm run export          # JSON
npm run export -- csv   # CSV
npm run stats
npm run config
```

## Configuration

See `config.example.json` or run `npm run init`.

```json
{
  "name": "Analyzer helper",
  "sources": [{ "id": "kaya", "label": "Kaya", "username": "kaya_bot", "enabled": true }],
  "output": { "chat": "me", "minScoreToNotify": 0 },
  "skills": { "detect": ["react", "node"], "preferred": ["react", "next.js"] }
}
```

## Project structure

```
analyzer-helper/
├── cli.js                 # CLI entry point
├── config.example.json
├── src/
│   ├── bot.js             # Main listener & message handler
│   ├── init.js            # Setup wizard
│   ├── login.js           # Telegram login
│   ├── export.js          # Export projects
│   ├── core/              # Core business logic
│   │   ├── parser.js      # Parse message text
│   │   ├── scorer.js      # Score projects
│   │   └── format.js      # Format reports
│   ├── services/          # External services
│   │   └── telegram.js    # Telegram API wrapper
│   ├── commands/          # Command handlers
│   │   └── commands.js    # /approve, /reject, /stats, etc.
│   ├── config/            # Configuration & state
│   │   ├── config.js      # Config management
│   │   └── state.js       # State persistence
│   └── utils/             # Utilities
│       └── utils.js       # Helper functions
```

## Publish to GitHub

Repo not created yet. Steps:

1. Go to [github.com/new](https://github.com/new)
2. Repo name: `analyzer-helper`
3. Set to Public, **without** README (we have one)
4. In terminal:

```bash
git init
git add .
git commit -m "Initial release: Analyzer helper"
git branch -M main
git remote add origin https://github.com/amirhoseinkoosha/analyzer-helper.git
git push -u origin main
```

## Security

- Don't commit `.env` or `TG_STRING_SESSION`
- `state.json` contains private data
- Uses **user session**, not Bot API token

## License

MIT — see [LICENSE](LICENSE)
