import fs from "fs";
import path from "path";

export const STATE_PATH = path.resolve("state.json");

/** Read state from file — returns empty object if missing */
export function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
    return {
      lastMessageIdByChat: raw.lastMessageIdByChat || {},
      projects: raw.projects || [],
    };
  } catch {
    return { lastMessageIdByChat: {}, projects: [] };
  }
}

export function saveState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

export function projectKey(sourceId, msgId) {
  return `${sourceId}:${msgId}`;
}

export function findProject(state, sourceId, msgId) {
  return state.projects.find((p) => p.id === projectKey(sourceId, msgId));
}

export function upsertProject(state, project) {
  const idx = state.projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) state.projects[idx] = { ...state.projects[idx], ...project };
  else state.projects.push(project);
}

export function setProjectStatus(state, sourceId, msgId, status) {
  const project = findProject(state, sourceId, msgId);
  if (!project) return null;

  project.status = status;
  project.updatedAt = new Date().toISOString();
  return project;
}

/** Overall project statistics */
export function getStats(state) {
  const projects = state.projects || [];
  const byStatus = { pending: 0, approved: 0, rejected: 0 };
  let totalScore = 0;
  let scoredCount = 0;

  for (const p of projects) {
    byStatus[p.status] = (byStatus[p.status] || 0) + 1;
    if (p.scored?.score != null) {
      totalScore += p.scored.score;
      scoredCount += 1;
    }
  }

  return {
    total: projects.length,
    byStatus,
    avgScore: scoredCount ? Math.round(totalScore / scoredCount) : 0,
  };
}

/** Formatted text for /stats and CLI */
export function formatStats(state) {
  const stats = getStats(state);
  return [
    "📊 Analyzer helper — Stats",
    `Total: ${stats.total}`,
    `Pending: ${stats.byStatus.pending || 0}`,
    `Approved: ${stats.byStatus.approved || 0}`,
    `Rejected: ${stats.byStatus.rejected || 0}`,
    `Avg score: ${stats.avgScore}`,
  ].join("\n");
}
