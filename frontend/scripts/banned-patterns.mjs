// The topics section 2 of .kiro/steering/02-CONTENT.md rules out, written as phrase rules
// (decision D19). ALLOWED lists the exact 02-CONTENT.md sentences a rule would otherwise catch;
// they are cut from the text before the rules run. This file is the scanner's own list and is
// never part of the site: scripts/ is not built or served.

/** Rules marked text: true run on page text, payloads, source and file names, not on minified chunks. */
export const RULES = [
  { topic: 'UDIR', pattern: /\budir\b/i, text: true },
  { topic: 'uncertainty-driven iterative retrieval', pattern: /uncertainty[\s-]*driven|iterative[\s-]+retrieval/i },
  { topic: 'a patent or patent application', pattern: /\bpatent/i },
  {
    topic: 'open to new roles or looking for a job',
    pattern:
      /open[\s-]+to[\s-]+(?:new\s+)?(?:roles?|work|opportunit\w*|offers?|jobs?)|#?opentowork|looking\s+for\s+(?:a\s+|new\s+|my\s+next\s+)*(?:jobs?|roles?|positions?|opportunit\w*)|job[\s-]*(?:hunt\w*|search\w*|seek\w*)|(?:seeking|available\s+for)\s+(?:a\s+)?(?:new\s+)?(?:roles?|jobs?|positions?|opportunit\w*|hire|work)|actively\s+(?:looking|seeking|interviewing)/i,
  },
  { topic: 'notice period', pattern: /notice[\s-]+period|serving\s+(?:my\s+)?notice/i },
  {
    topic: 'salary or expected pay',
    pattern: /\bsalar(?:y|ies)\b|\bctc\b|\blpa\b|\bcompensation\b|expected\s+(?:pay|salary)|\bpay\s+(?:range|expectations?|scale)/i,
    text: true,
  },
  {
    topic: 'a phone number',
    pattern: /\btel:|\+\d{1,3}[\s.-]?\(?\d{2,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{3,5}|(?<![\w.+-])[6-9]\d{4}[\s-]?\d{5}(?!\w|[.,]\d)/,
    text: true,
  },
  { topic: 'a project called fine-tuned', pattern: /fine[\s-]*tun/i },
  {
    topic: 'the NL-to-SQL agent in production',
    pattern:
      /(?:nl[\s-]*to[\s-]*sql|text[\s-]*to[\s-]*sql)[^.]{0,160}?\b(?:in\s+production|production[\s-]*(?:ready|grade|traffic)|deployed|live|shipped)\b|\b(?:in\s+production|deployed|live)\b[^.]{0,160}?(?:nl[\s-]*to[\s-]*sql|text[\s-]*to[\s-]*sql)/i,
  },
];

/** Exact 02-CONTENT.md text that is allowed although a rule above would match it. */
export const ALLOWED = [
  // Job Ops (02-CONTENT.md sections 8.3 and 14).
  'My job-search pipeline.',
  'job search pipeline github actions jsearch serpapi adzuna jooble scoring hugging face',
  // The recruiter view's About (section 12); not about the NL-to-SQL agent.
  'I build ML and LLM systems that run in production.',
];

/**
 * Returns one finding per rule that matches `text` after the allowed sentences are cut out.
 * `kind` is 'text' for page text, payloads, source and file names, 'chunk' for minified files.
 */
export function findBanned(text, kind = 'text') {
  let rest = text;
  for (const sentence of ALLOWED) rest = rest.split(sentence).join(' ');
  const findings = [];
  for (const rule of RULES) {
    if (rule.text && kind !== 'text') continue;
    const match = rule.pattern.exec(rest);
    if (match) {
      const start = Math.max(0, match.index - 40);
      findings.push({
        topic: rule.topic,
        match: match[0],
        context: rest.slice(start, match.index + match[0].length + 40).replace(/\s+/g, ' '),
      });
    }
  }
  return findings;
}
