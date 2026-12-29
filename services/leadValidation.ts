const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const NEWSLETTER_SOURCES = ['home', 'footer', 'partner'] as const;
export type NewsletterSource = (typeof NEWSLETTER_SOURCES)[number];

export const PARTNER_KINDS = ['submit-tool', 'partner'] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number];

export function normalizeLeadEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isLeadEmail(value: string): boolean {
  const email = normalizeLeadEmail(value);
  return email.length >= 6 && email.length <= 254 && EMAIL_PATTERN.test(email) && !email.includes('/');
}

export function isHoneypotClear(value: string | undefined): boolean {
  return !value || value.trim() === '';
}

export function isNewsletterSource(value: string): value is NewsletterSource {
  return (NEWSLETTER_SOURCES as readonly string[]).includes(value);
}

export function isPartnerKind(value: string): value is PartnerKind {
  return (PARTNER_KINDS as readonly string[]).includes(value);
}

export function sanitizeLeadText(value: string, max: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, max);
}
