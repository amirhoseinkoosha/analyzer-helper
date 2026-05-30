import { formatConfigSummary, loadConfig } from "./config.js";
import {
  findProject,
  getStats,
  setProjectStatus,
  projectKey,
} from "./state.js";
import { printStats } from "./export.js";

function parseCommand(text) {
  const trimmed = (text || "").trim();
  if (!trimmed.startsWith("/")) return null;

  const [cmd, ...rest] = trimmed.split(/\s+/);
  return { cmd: cmd.toLowerCase(), args: rest };
}

function parseProjectRef(arg, defaultSourceId) {
  if (!arg) return null;
  if (arg.includes(":")) {
    const [sourceId, msgId] = arg.split(":");
    return { sourceId, msgId: Number(msgId) };
  }
  return { sourceId: defaultSourceId, msgId: Number(arg) };
}

export async function handleOwnerCommand(text, { state, defaultSourceId }) {
  const parsed = parseCommand(text);
  if (!parsed) return null;

  switch (parsed.cmd) {
    case "/approve": {
      const ref = parseProjectRef(parsed.args[0], defaultSourceId);
      if (!ref?.msgId) return "Usage: /approve <msgId> or /approve <sourceId:msgId>";
      const project = setProjectStatus(state, ref.sourceId, ref.msgId, "approved");
      if (!project) return `Project not found: ${projectKey(ref.sourceId, ref.msgId)}`;
      return `✅ Approved #${ref.msgId} (${ref.sourceId}) — ${project.parsed?.title || "untitled"}`;
    }

    case "/reject": {
      const ref = parseProjectRef(parsed.args[0], defaultSourceId);
      if (!ref?.msgId) return "Usage: /reject <msgId> or /reject <sourceId:msgId>";
      const project = setProjectStatus(state, ref.sourceId, ref.msgId, "rejected");
      if (!project) return `Project not found: ${projectKey(ref.sourceId, ref.msgId)}`;
      return `❌ Rejected #${ref.msgId} (${ref.sourceId})`;
    }

    case "/pending": {
      const pending = (state.projects || []).filter((p) => p.status === "pending");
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

    case "/config": {
      const config = loadConfig();
      return `⚙️ Config\n\n${formatConfigSummary(config)}`;
    }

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

export { printStats, findProject };
