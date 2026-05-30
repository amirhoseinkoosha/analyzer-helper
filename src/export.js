import fs from "fs";
import path from "path";
import { loadState } from "./state.js";

function escapeCsv(value) {
  const str = value == null ? "" : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function projectsToRows(projects) {
  return projects.map((p) => ({
    id: p.id,
    sourceId: p.sourceId,
    msgId: p.msgId,
    status: p.status,
    score: p.scored?.score ?? "",
    verdict: p.scored?.verdict ?? "",
    title: p.parsed?.title ?? "",
    budget: p.parsed?.budget?.raw ?? "",
    skills: (p.parsed?.skills || []).join("; "),
    verified: p.parsed?.verified ?? "",
    url: p.parsed?.url ?? "",
    receivedAt: p.receivedAt ?? "",
    updatedAt: p.updatedAt ?? "",
  }));
}

export function exportProjects({ format = "json", outPath } = {}) {
  const state = loadState();
  const projects = state.projects || [];

  if (!projects.length) {
    console.log("No projects to export yet.");
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const defaultName =
    format === "csv"
      ? `export-${timestamp}.csv`
      : `export-${timestamp}.json`;
  const target = path.resolve(outPath || defaultName);

  if (format === "csv") {
    const rows = projectsToRows(projects);
    const headers = Object.keys(rows[0]);
    const lines = [
      headers.join(","),
      ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(",")),
    ];
    fs.writeFileSync(target, lines.join("\n"), "utf8");
  } else {
    fs.writeFileSync(target, JSON.stringify(projects, null, 2), "utf8");
  }

  console.log(`Exported ${projects.length} project(s) → ${target}`);
  return target;
}

export function printStats() {
  const state = loadState();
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

  const lines = [
    "📊 Analyzer helper — Stats",
    `Total projects: ${projects.length}`,
    `Pending: ${byStatus.pending || 0}`,
    `Approved: ${byStatus.approved || 0}`,
    `Rejected: ${byStatus.rejected || 0}`,
    `Average score: ${scoredCount ? Math.round(totalScore / scoredCount) : 0}`,
  ];

  console.log("\n" + lines.join("\n") + "\n");
  return lines.join("\n");
}
