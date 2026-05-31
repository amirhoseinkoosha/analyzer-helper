import { formatConfigSummary, loadConfig } from "../config/config.js";
import { getStats, projectKey, setProjectStatus } from "../config/state.js";
import { parseCommand, parseProjectRef } from "../utils/utils.js";

// Telegram commands — from Saved Messages or output chat

export function handleOwnerCommand(text, { state, defaultSourceId }) {
  const { cmd, args } = parseCommand(text) || {};
  if (!cmd) return null;

  switch (cmd) {
    case "/approve":
    case "/reject": {
      const status = cmd === "/approve" ? "approved" : "rejected";
      const ref = parseProjectRef(args[0], defaultSourceId);

      if (!ref?.msgId) {
        return `Usage: ${cmd} <msgId> or ${cmd} <sourceId:msgId>`;
      }

      const project = setProjectStatus(state, ref.sourceId, ref.msgId, status);
      if (!project) return `Project not found: ${projectKey(ref.sourceId, ref.msgId)}`;

      if (status === "approved") {
        return `✅ Approved #${ref.msgId} (${ref.sourceId}) — ${project.parsed?.title || "untitled"}`;
      }
      return `❌ Rejected #${ref.msgId} (${ref.sourceId})`;
    }

    case "/pending": {
      const pending = state.projects.filter((p) => p.status === "pending");
      if (!pending.length) return "No pending projects.";

      const lines = pending.slice(-10).map(
        (p) => `• ${p.id} — ${p.scored?.score ?? "?"} — ${p.parsed?.title || "untitled"}`,
      );
      return `⏳ Pending (${pending.length}):\n${lines.join("\n")}`;
    }

    case "/stats": {
      const stats = getStats(state);
      return [
        "📊 Stats",
        `Total: ${stats.total}`,
        `Pending: ${stats.byStatus.pending || 0}`,
        `Approved: ${stats.byStatus.approved || 0}`,
        `Rejected: ${stats.byStatus.rejected || 0}`,
        `Avg score: ${stats.avgScore}`,
      ].join("\n");
    }

    case "/config":
      return `⚙️ Config\n\n${formatConfigSummary(loadConfig())}`;

    case "/help":
      return [
        "🤖 Analyzer helper commands",
        "/approve <msgId> — approve a project",
        "/reject <msgId> — reject a project",
        "/pending — list pending projects",
        "/stats — show statistics",
        "/config — show current config",
        "/help — this message",
      ].join("\n");

    default:
      return null;
  }
}
