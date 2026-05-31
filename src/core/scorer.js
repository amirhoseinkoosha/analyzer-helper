import { clamp } from "../utils/utils.js";

// Score project based on config — output: score 0-100 + verdict + reasons

function addWeight(score, reasons, weight, reason) {
  if (!weight) return score;
  reasons.push(reason);
  return score + weight;
}

export function scoreProject(parsed, config = {}) {
  const { scoring = {}, skills = {}, riskKeywords = [] } = config;
  const weights = scoring.weights || {};
  const budget = scoring.budget || {};
  const verdicts = scoring.verdicts || {};
  const preferred = (skills.preferred || []).map((s) => s.toLowerCase());

  let score = scoring.baseScore ?? 50;
  const reasons = [];

  // Payment
  if (parsed.verified === true) {
    score = addWeight(score, reasons, weights.paymentVerified ?? 15, "payment verified");
  } else if (parsed.verified === false) {
    score = addWeight(score, reasons, weights.paymentUnverified ?? -15, "payment unverified");
  }

  // Budget
  if (parsed.budget?.min) {
    const b = parsed.budget.min;
    if (b >= (budget.goodMin ?? 300)) {
      score = addWeight(score, reasons, weights.goodBudget ?? 15, "good budget");
    } else if (b >= (budget.okMin ?? 150)) {
      score = addWeight(score, reasons, weights.okBudget ?? 8, "ok budget");
    } else {
      score = addWeight(score, reasons, weights.lowBudget ?? -10, "low budget");
    }
  } else {
    score = addWeight(score, reasons, weights.budgetUnknown ?? -5, "budget unknown");
  }

  // Skill match
  const hasFit = (parsed.skills || []).some((s) => preferred.includes(s.toLowerCase()));
  if (hasFit) {
    score = addWeight(score, reasons, weights.techFit ?? 8, "tech fit");
  }

  // Risk keywords
  const text = (parsed.raw || "").toLowerCase();
  if (riskKeywords.some((w) => text.includes(w.toLowerCase()))) {
    score = addWeight(score, reasons, weights.riskKeywords ?? -30, "risk keywords");
  }

  score = clamp(score, 0, 100);

  // Final verdict
  let verdict = verdicts.midLabel || "maybe";
  if (score >= (verdicts.good ?? 70)) verdict = verdicts.goodLabel || "worth it";
  else if (score < (verdicts.bad ?? 40)) verdict = verdicts.badLabel || "skip";

  return { score, verdict, reasons };
}
