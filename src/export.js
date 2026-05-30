import fs from "fs";
import path from "path";
import { loadState, formatStats } from "./state.js";
import { escapeCsv } from "./utils.js";

// export پروژه‌ها به JSON یا CSV

function toCsvRow(project) {
  return {
    id: project.id,
    sourceId: project.sourceId,
    msgId: project.msgId,
    status: project.status,
    score: project.scored?.score ?? "",
    verdict: project.scored?.verdict ?? "",
    title: project.parsed?.title ?? "",
    budget: project.parsed?.budget?.raw ?? "",
    skills: (project.parsed?.skills || []).join("; "),
    verified: project.parsed?.verified ?? "",
    url: project.parsed?.url ?? "",
    receivedAt: project.receivedAt ?? "",
    updatedAt: project.updatedAt ?? "",
  };
}

export function exportProjects({ format = "json", outPath } = {}) {
  const { projects } = loadState();

  if (!projects.length) {
    console.log("هنوز پروژه‌ای برای export نیست.");
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = format === "csv" ? `export-${timestamp}.csv` : `export-${timestamp}.json`;
  const target = path.resolve(outPath || fileName);

  if (format === "csv") {
    const rows = projects.map(toCsvRow);
    const headers = Object.keys(rows[0]);
    const lines = [
      headers.join(","),
      ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(",")),
    ];
    fs.writeFileSync(target, lines.join("\n"), "utf8");
  } else {
    fs.writeFileSync(target, JSON.stringify(projects, null, 2), "utf8");
  }

  console.log(`✅ ${projects.length} پروژه export شد → ${target}`);
  return target;
}

export function printStats() {
  const text = formatStats(loadState());
  console.log("\n" + text + "\n");
  return text;
}
