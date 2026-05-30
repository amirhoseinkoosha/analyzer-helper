// قالب گزارش تحلیل که به تلگرام فرستاده می‌شه

export function formatAnalysis(parsed, scored, meta = {}, config = {}) {
  const name = config.name || "Analyzer helper";
  const ref = meta.sourceId ? `${meta.sourceId}:${meta.msgId}` : meta.msgId;

  const lines = [
    `🧠 ${name}`,
    meta.sourceLabel && `Source: ${meta.sourceLabel}`,
    `Score: ${scored.score}/100 — ${scored.verdict}`,
    parsed.title && `Title: ${parsed.title}`,
    parsed.budget && `Budget: ${parsed.budget.raw}`,
    parsed.skills?.length && `Skills: ${parsed.skills.join(", ")}`,
    parsed.verified !== null &&
      `Payment: ${parsed.verified ? "Verified ✅" : "Unverified ⚠️"}`,
    parsed.url && `Link: ${parsed.url}`,
    `Reasons: ${scored.reasons.join(" | ")}`,
    "",
    "Commands:",
    `/approve ${ref}`,
    `/reject ${ref}`,
  ];

  return lines.filter(Boolean).join("\n");
}
