export function formatAnalysis(parsed, scored, meta = {}, config = {}) {
  const appName = config.name || "Analyzer helper";
  const parts = [];

  parts.push(`🧠 ${appName}`);
  if (meta.sourceLabel) parts.push(`Source: ${meta.sourceLabel}`);
  parts.push(`Score: ${scored.score}/100 — ${scored.verdict}`);

  if (parsed.title) parts.push(`Title: ${parsed.title}`);
  if (parsed.budget) parts.push(`Budget: ${parsed.budget.raw}`);
  if (parsed.skills?.length) parts.push(`Skills: ${parsed.skills.join(", ")}`);
  if (parsed.verified !== null) {
    parts.push(`Payment: ${parsed.verified ? "Verified ✅" : "Unverified ⚠️"}`);
  }
  if (parsed.url) parts.push(`Link: ${parsed.url}`);
  parts.push(`Reasons: ${scored.reasons.join(" | ")}`);

  parts.push("\nCommands:");
  const ref = meta.sourceId ? `${meta.sourceId}:${meta.msgId}` : meta.msgId;
  parts.push(`/approve ${ref}`);
  parts.push(`/reject ${ref}`);

  return parts.join("\n");
}
