// Common helper functions shared across modules

/** Convert text to short, URL-safe ID */
export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

/** Comma-separated string → clean array */
export function parseList(value, fallback = []) {
  const items = String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
}

/** @username → username */
export function cleanUsername(username) {
  return String(username || "").replace(/^@/, "");
}

/** Parse Telegram command like /approve 123 */
export function parseCommand(text) {
  const trimmed = (text || "").trim();
  if (!trimmed.startsWith("/")) return null;

  const [cmd, ...args] = trimmed.split(/\s+/);
  return { cmd: cmd.toLowerCase(), args };
}

/** msgId or sourceId:msgId → project reference object */
export function parseProjectRef(arg, defaultSourceId) {
  if (!arg) return null;

  if (arg.includes(":")) {
    const [sourceId, msgId] = arg.split(":");
    return { sourceId, msgId: Number(msgId) };
  }

  return { sourceId: defaultSourceId, msgId: Number(arg) };
}

/** Escape for CSV output */
export function escapeCsv(value) {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/** Clamp number between min and max */
export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
