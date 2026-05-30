# Analyzer helper

> مانیتور bot/channel/group تلگرام → parse پیام → score → گزارش به خودت

Monitor Telegram bots, channels, or groups. Parse job posts, score them, and get actionable reports.

**Author:** [amirhoseinkoosha](https://github.com/amirhoseinkoosha)

---

## فارسی — شروع سریع

```bash
git clone https://github.com/amirhoseinkoosha/analyzer-helper.git
cd analyzer-helper
npm install
cp .env.example .env        # API_ID و API_HASH از my.telegram.org
npm run init                # wizard — bot، کانال، skillها
npm run login               # session string
npm start
```

### دستورات تلگرام (Saved Messages)

| دستور | کار |
|--------|-----|
| `/approve 123` | قبول پروژه |
| `/reject 123` | رد پروژه |
| `/pending` | لیست pending |
| `/stats` | آمار |
| `/config` | نمایش تنظیمات |

برای چند source: `/approve kaya:1515365`

---

## Features

- **Multi-source** — چند bot/channel همزمان
- **Setup wizard** — سوال از کاربر (source، output، skills)
- **Configurable scoring** — weights، budget، risk keywords
- **High-score routing** — کانال جدا برای پروژه‌های خوب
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
├── cli.js                 # CLI entry
├── config.example.json
├── src/
│   ├── bot.js             # listener اصلی
│   ├── init.js            # wizard setup
│   ├── login.js           # لاگین تلگرام
│   ├── config.js          # خواندن config
│   ├── state.js           # state.json
│   ├── parser.js          # parse پیام
│   ├── scorer.js          # امتیازدهی
│   ├── format.js          # قالب گزارش
│   ├── commands.js        # /approve, /reject, ...
│   ├── export.js          # export
│   ├── telegram.js        # helper تلگرام
│   └── utils.js           # توابع کمکی
```

## Publish to GitHub

Repo هنوز ساخته نشده. این مراحل:

1. برو به [github.com/new](https://github.com/new)
2. اسم repo: `analyzer-helper`
3. Public بذار، **بدون** README (خودمون داریم)
4. توی ترمinal:

```bash
git init
git add .
git commit -m "Initial release: Analyzer helper"
git branch -M main
git remote add origin https://github.com/amirhoseinkoosha/analyzer-helper.git
git push -u origin main
```

## Security

- `.env` و `TG_STRING_SESSION` رو commit نکن
- `state.json` داده خصوصی داره
- از **user session** استفاده می‌کنه، نه Bot API token

## License

MIT — see [LICENSE](LICENSE)
