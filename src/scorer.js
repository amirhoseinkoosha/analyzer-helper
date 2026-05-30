export function scoreProject(parsed, config = {}) {
  const scoring = config.scoring || {};
  const weights = scoring.weights || {};
  const budgetRules = scoring.budget || {};
  const verdictRules = scoring.verdicts || {};
  const preferredSkills = config.skills?.preferred || [];
  const riskKeywords = config.riskKeywords || [];

  let score = scoring.baseScore ?? 50;
  const reasons = [];

  if (parsed.verified === true) {
    score += weights.paymentVerified ?? 15;
    reasons.push("payment verified");
  }
  if (parsed.verified === false) {
    score += weights.paymentUnverified ?? -15;
    reasons.push("payment unverified");
  }

  if (parsed.budget?.min) {
    const b = parsed.budget.min;
    const goodMin = budgetRules.goodMin ?? 300;
    const okMin = budgetRules.okMin ?? 150;

    if (b >= goodMin) {
      score += weights.goodBudget ?? 15;
      reasons.push("good budget");
    } else if (b >= okMin) {
      score += weights.okBudget ?? 8;
      reasons.push("ok budget");
    } else {
      score += weights.lowBudget ?? -10;
      reasons.push("low budget");
    }
  } else {
    score += weights.budgetUnknown ?? -5;
    reasons.push("budget unknown");
  }

  const hit = (parsed.skills || []).some((s) =>
    preferredSkills.map((p) => p.toLowerCase()).includes(s.toLowerCase()),
  );
  if (hit) {
    score += weights.techFit ?? 8;
    reasons.push("tech fit");
  }

  const text = (parsed.raw || "").toLowerCase();
  if (riskKeywords.some((w) => text.includes(w.toLowerCase()))) {
    score += weights.riskKeywords ?? -30;
    reasons.push("risk keywords");
  }

  score = Math.max(0, Math.min(100, score));

  const goodThreshold = verdictRules.good ?? 70;
  const badThreshold = verdictRules.bad ?? 40;

  let verdict = verdictRules.midLabel || "maybe";
  if (score >= goodThreshold) verdict = verdictRules.goodLabel || "worth it";
  else if (score < badThreshold) verdict = verdictRules.badLabel || "skip";

  return { score, verdict, reasons };
}
