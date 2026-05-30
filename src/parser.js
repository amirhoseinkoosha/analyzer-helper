export function parseMessage(text = "", options = {}) {
  const skillKeywords = options.skillKeywords || [];
  const t = text.replace(/\u200f|\u200e/g, "");
  const out = {
    title: null,
    budget: null,
    skills: [],
    country: null,
    deadline: null,
    verified: null,
    url: null,
    raw: text,
  };

  const urlMatch = t.match(/https?:\/\/\S+/);
  if (urlMatch) out.url = urlMatch[0];

  const budgetMatch = t.match(
    /(budget[:\s]*)?([€$£])\s?(\d+(?:[.,]\d+)?)\s*(?:[-–to]+\s*([€$£])?\s?(\d+(?:[.,]\d+)?))?/i,
  );
  if (budgetMatch) {
    const currency = budgetMatch[2];
    const min = Number(String(budgetMatch[3]).replace(",", "."));
    const max = budgetMatch[5]
      ? Number(String(budgetMatch[5]).replace(",", "."))
      : null;
    out.budget = { min, max: max ?? min, currency, raw: budgetMatch[0] };
  }

  if (/payment\s*verified|verified\s*payment/i.test(t)) out.verified = true;
  if (/payment\s*not\s*verified|unverified/i.test(t)) out.verified = false;

  const firstLine = t
    .split("\n")
    .map((s) => s.trim())
    .find(Boolean);
  if (firstLine) out.title = firstLine.slice(0, 120);

  const lower = t.toLowerCase();
  out.skills = skillKeywords.filter((k) => lower.includes(k.toLowerCase()));

  const countryMatch = t.match(/country\s*:\s*([A-Za-z ]+)/i);
  if (countryMatch) out.country = countryMatch[1].trim();

  return out;
}

/** @deprecated use parseMessage */
export function parseKayaMessage(text, options) {
  return parseMessage(text, options);
}
