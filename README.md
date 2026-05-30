# Analyzer helper

Monitor Telegram bots, channels, or groups. Parse incoming job posts, score them against your preferences, and send you actionable reports.

Built with [GramJS](https://gram.js.org/) (Telegram userbot). Works with any message source — not tied to a specific bot.

## Features

- **Multi-source monitoring** — watch several bots/channels at once
- **Interactive setup** — wizard asks for sources, output chat, and skills
- **Configurable scoring** — weights, budget thresholds, preferred skills, risk keywords
- **Smart routing** — optional separate channel for high-score projects
- **In-chat commands** — `/approve`, `/reject`, `/stats`, `/config`, `/pending`
- **Export** — dump analyzed projects to JSON or CSV

## Quick start

### 1. Install

```bash
git clone https://github.com/YOUR_USERNAME/analyzer-helper.git
cd analyzer-helper
npm install
```

### 2. Telegram API credentials

1. Go to [my.telegram.org/apps](https://my.telegram.org/apps)
2. Create an app and copy `api_id` and `api_hash`
3. Copy env template:

```bash
cp .env.example .env
```

Fill in `TG_API_ID` and `TG_API_HASH`.

### 3. Interactive setup

```bash
npm run init
```

The wizard will ask:

- Display name (default: **Analyzer helper**)
- Source usernames to monitor (comma-separated)
- Output chat (`me` = Saved Messages)
- Optional high-score channel
- Minimum score to notify
- Preferred skills & detect keywords

This creates `config.json`.

### 4. Login

```bash
npm run login
```

Copy the printed session string into `.env` as `TG_STRING_SESSION`.

### 5. Run

```bash
npm start
```

## Commands (in your output chat)

Send these from your own Telegram account (e.g. Saved Messages):

| Command | Description |
|---------|-------------|
| `/approve <msgId>` | Mark project as approved |
| `/reject <msgId>` | Mark project as rejected |
| `/pending` | List pending projects |
| `/stats` | Show statistics |
| `/config` | Show current configuration |
| `/help` | List commands |

Use `sourceId:msgId` when monitoring multiple sources, e.g. `/approve kaya:1515365`.

## CLI

```bash
npm run init          # setup wizard
npm run login         # Telegram login
npm start             # start analyzer
npm run export        # export JSON (default)
npm run export -- csv # export CSV
npm run stats         # print stats
npm run config        # show config summary
```

Or globally after `npm link`:

```bash
analyzer-helper start
```

## Configuration

Copy `config.example.json` to `config.json` or use `npm run init`.

```json
{
  "name": "Analyzer helper",
  "sources": [
    {
      "id": "kaya",
      "label": "Kaya Bot",
      "username": "kaya_something_bot",
      "enabled": true
    }
  ],
  "output": {
    "chat": "me",
    "highScoreChannel": "@my_best_jobs",
    "minScoreForHighChannel": 70,
    "minScoreToNotify": 0
  },
  "scoring": { "...": "see config.example.json" },
  "skills": {
    "detect": ["react", "node", "python"],
    "preferred": ["react", "next.js", "node"]
  },
  "riskKeywords": ["roblox", "crypto"]
}
```

### Scoring

Each message gets a score 0–100 based on:

- Payment verified / unverified
- Budget range
- Match with preferred skills
- Risk keywords

Tune everything in `config.json` under `scoring.weights` and `scoring.budget`.

## Export

```bash
npm run export
npm run export -- csv
node cli.js export json --out my-export.json
```

Data is read from `state.json` (created automatically while running).

## Project structure

```
analyzer-helper/
├── cli.js              # CLI entry point
├── config.example.json
├── .env.example
├── src/
│   ├── bot.js          # Telegram listener
│   ├── init.js         # Setup wizard
│   ├── login.js        # Session login
│   ├── config.js       # Config loader
│   ├── state.js        # Persistent state
│   ├── parser.js       # Message parser
│   ├── scorer.js       # Scoring engine
│   ├── format.js       # Report formatter
│   ├── commands.js     # In-chat commands
│   └── export.js       # Export & stats
└── state.json          # Runtime data (gitignored)
```

## Security notes

- Never commit `.env` or `TG_STRING_SESSION`
- `state.json` contains parsed message data — keep it private
- This uses a **user session**, not a Bot API token

## License

MIT — see [LICENSE](LICENSE)
