// Proactive community safety & payload validation aligned strictly with firebase-blueprint.json

const BLOCKED_TERMS = [
  'stupid',
  'idiot',
  'moron',
  'dumbass',
  'foolish',
  'shut up',
  'scam',
  'whatsapp me for leak',
  'buy leaked paper',
  'cheat sheet for sale',
];

const SPAM_URL_PATTERN = /(https?:\/\/[^\s]+)/gi;

export interface ContentCheckResult {
  ok: boolean;
  reason?: string;
}

export function checkForumContentSafety(text: string): ContentCheckResult {
  const lower = text.toLowerCase();

  for (const term of BLOCKED_TERMS) {
    if (lower.includes(term)) {
      return {
        ok: false,
        reason:
          'Your post contains language or solicitation flagged by community guidelines. Please keep discussions respectful and focused on NSMQ learning.',
      };
    }
  }

  const urls = text.match(SPAM_URL_PATTERN) ?? [];
  if (urls.length > 2) {
    return {
      ok: false,
      reason: 'Posts may include at most 2 reference links to prevent link spam.',
    };
  }

  return { ok: true };
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9 .,'-]/g, '').trim();
  if (cleaned.length >= 2) return cleaned.slice(0, 80);
  return 'NSMQ Scholar';
}

export function sanitizeSchoolName(raw: string): string {
  const cleaned = raw.trim();
  if (cleaned.length >= 2) return cleaned.slice(0, 80);
  return 'NSMQ Student';
}

export function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}
