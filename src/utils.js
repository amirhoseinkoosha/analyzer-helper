// توابع کمکی مشترک بین ماژول‌ها

/** تبدیل متن به id کوتاه و URL-safe */
export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

/** رشته جدا شده با کاما → آرایه تمیز */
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

/** پارس دستور تلگرامی مثل /approve 123 */
export function parseCommand(text) {
  const trimmed = (text || "").trim();
  if (!trimmed.startsWith("/")) return null;

  const [cmd, ...args] = trimmed.split(/\s+/);
  return { cmd: cmd.toLowerCase(), args };
}

/** msgId یا sourceId:msgId → آبجکت مرجع پروژه */
export function parseProjectRef(arg, defaultSourceId) {
  if (!arg) return null;

  if (arg.includes(":")) {
    const [sourceId, msgId] = arg.split(":");
    return { sourceId, msgId: Number(msgId) };
  }

  return { sourceId: defaultSourceId, msgId: Number(arg) };
}

/** escape برای خروجی CSV */
export function escapeCsv(value) {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/** محدود کردن عدده بین min و max */
export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
