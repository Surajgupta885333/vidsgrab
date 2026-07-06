export const CONSENT_KEY = "vidsgrab-cookie-consent";
const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;

interface ConsentRecord {
  accepted: true;
  expiresAt: number;
}

export function getCookieConsent(): boolean {
  if (typeof window === "undefined") return false;

  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return false;

    const record = JSON.parse(raw) as ConsentRecord;
    if (!record.accepted || record.expiresAt <= Date.now()) {
      localStorage.removeItem(CONSENT_KEY);
      return false;
    }

    return true;
  } catch {
    localStorage.removeItem(CONSENT_KEY);
    return false;
  }
}

export function setCookieConsent(): void {
  const record: ConsentRecord = {
    accepted: true,
    expiresAt: Date.now() + SIX_MONTHS_MS,
  };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
}