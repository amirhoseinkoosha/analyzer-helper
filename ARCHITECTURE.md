# Analyzer Helper - Architecture Guide

## 🎯 What is this project?

**Analyzer Helper** is a Telegram bot that monitors channels/bots, parses job postings, scores them, and sends actionable reports to you.

---

## 📊 Data Flow

```
┌─────────────────┐      ┌──────────────┐      ┌─────────────┐
│  Telegram Source│ ───▶ │ bot.js       │ ───▶ │ parser.js   │
│  (Kaya Bot, etc)│       │ (Listener)   │       │ (Extract)   │
└─────────────────┘      └──────────────┘      └─────────────┘
                                                              │
                                                              ▼
┌─────────────────┐      ┌──────────────┐      ┌─────────────┐
│  Saved Messages │ ◀─── │ bot.js       │ ◀─── │ scorer.js   │
│  (Your reports) │       │ (Sender)     │       │ (Score 0-100)│
└─────────────────┘      └──────────────┘      └─────────────┘
```

---

## 🏗️ Folder Structure

```
src/
├── bot.js              # 🎯 Main entry - listens to Telegram events
├── init.js             # 🛠️ Setup wizard - creates config.json
├── login.js            # 🔐 Telegram login - gets session string
├── export.js           # 📦 Export projects to JSON/CSV
│
├── core/               # 💚 Business Logic
│   ├── parser.js       # Extract: title, budget, skills, payment status
│   ├── scorer.js       # Calculate: score 0-100 + verdict (worth it/maybe/skip)
│   └── format.js       # Create: formatted report for Telegram
│
├── services/           # 🌐 External Services
│   └── telegram.js     # GramJS wrapper: client, login, send messages
│
├── commands/           # 📝 Telegram Commands
│   └── commands.js     # /approve, /reject, /pending, /stats, /config, /help
│
├── config/             # ⚙️ Configuration & State
│   ├── config.js       # Load/save/validate config.json
│   └── state.js        # Load/save state.json (projects, last message IDs)
│
└── utils/              # 🔧 Utilities
    └── utils.js        # slugify, parseList, cleanUsername, escapeCsv, clamp
```

---

## 🔄 How It Works

### 1. Setup (`npm run init`)
1. **init.js** runs a wizard
2. Asks for: project name, sources (bots/channels), output chat, skills
3. Creates **config.json** with settings

### 2. Login (`npm run login`)
1. **login.js** uses GramJS to authenticate
2. Asks for: phone number, code, 2FA password
3. Outputs **session string** → put in `.env`

### 3. Start (`npm start`)
1. **bot.js** loads config and connects to Telegram
2. Does **initial sync** - gets last 5 messages from each source (don't spam old messages)
3. Sets up **event listener** for new messages

### 4. Message Arrives
```
New Message → bot.js
                │
                ▼
        ┌──────────────────┐
        │ Parse text       │ ← parser.js
        │ - title          │
        │ - budget         │
        │ - skills         │
        │ - payment status │
        │ - url            │
        └──────────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Score project    │ ← scorer.js
        │ Base: 50         │
        │ +15 if verified  │
        │ +15 if good budget│
        │ +8 if skill match│
        │ -30 if risky     │
        │ = score 0-100    │
        └──────────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Format report    │ ← format.js
        │ "Score: 75/100   │
        │  worth it"       │
        └──────────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Save to state    │ ← state.js
        │ Update projects  │
        └──────────────────┘
                │
                ▼
        ┌──────────────────┐
        │ Send to you      │ ← telegram.js
        │ (Saved Messages) │
        └──────────────────┘
```

### 5. You Respond with Commands
```
You: /approve 123     → commands.js → state.js (update status)
You: /reject 456      → commands.js → state.js (update status)
You: /pending         → commands.js → list pending projects
You: /stats           → commands.js → show statistics
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| **config.json** | Your settings: sources, skills, scoring weights |
| **state.json** | Runtime data: projects, last message IDs |
| **.env** | Secrets: API_ID, API_HASH, SESSION_STRING |

---

## 🎯 Scoring Logic (scorer.js)

```
Base Score: 50

Payment:
  ✓ Verified → +15
  ✗ Unverified → -15

Budget:
  ≥ $300 → +15
  ≥ $150 → +8
  < $150 → -10
  Unknown → -5

Skills:
  Match with preferred → +8

Risk:
  Contains risky keywords → -30

Final Range: 0-100

Verdicts:
  ≥ 70: "worth it" ✅
  40-69: "maybe" ⚠️
  < 40: "skip" ❌
```

---

## 🔌 Telegram Integration

Uses **GramJS** (Telegram client library):
- User session (not bot token)
- Can read from any bot/channel you have access to
- Sends to "Saved Messages" (your private chat)

---

## 📤 Export

**export.js** can export all projects to:
- **JSON** - full data with all fields
- **CSV** - spreadsheet-friendly

---

## 🛠️ CLI Commands

```bash
analyzer-helper init    # Setup wizard
analyzer-helper login   # Get Telegram session
analyzer-helper start   # Run the bot
analyzer-helper export  # Export projects
analyzer-helper stats    # Show statistics
analyzer-helper config   # Show current config
```

---

## 🎨 Design Principles

1. **Modular** - Each folder has a clear purpose
2. **Separation of Concerns**
   - Core logic doesn't know about Telegram
   - Services layer handles external APIs
   - Commands layer handles user interactions
3. **State Persistence** - All data saved to JSON files
4. **Configurable** - Scoring, skills, sources all customizable

---

## 🚀 What Happens When You Run `npm start`

1. Load **config.json** → get sources, output chat, skills
2. Load **state.json** → get last message IDs, saved projects
3. Connect to Telegram using credentials from **.env**
4. For each source:
   - Get entity (bot/channel)
   - Sync last 5 messages (don't process old ones)
5. Set up event listener for **NewMessage**
6. **Waiting...** 🎧

When a new message arrives:
1. Parse text → extract info
2. Score → calculate 0-100
3. Format → create report
4. Save → update state.json
5. Send → to your Saved Messages

---

## 📝 Example Project in state.json

```json
{
  "id": "kaya:1234567",
  "sourceId": "kaya",
  "sourceLabel": "Kaya Bot",
  "msgId": 1234567,
  "status": "pending",
  "scored": {
    "score": 75,
    "verdict": "worth it",
    "reasons": ["payment verified", "good budget", "tech fit"]
  },
  "parsed": {
    "title": "React Developer Needed",
    "budget": { "min": 500, "max": 800, "raw": "$500-800" },
    "skills": ["react", "next.js"],
    "verified": true,
    "url": "https://..."
  },
  "receivedAt": "2026-05-31T12:00:00.000Z"
}
```
