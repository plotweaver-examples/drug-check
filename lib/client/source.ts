// The utm_source someone first arrived with, kept in their browser so the
// count of scans can be split by where people came from. Nothing else is kept.

const KEY = 'drug-check:source';

export function visitSource(): string | null {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) return stored;
    const fromUrl = new URLSearchParams(window.location.search).get('utm_source');
    const clean = fromUrl ? fromUrl.toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 60) : '';
    if (clean) localStorage.setItem(KEY, clean);
    return clean || null;
  } catch {
    return null;
  }
}

export function sourceHeaders(): Record<string, string> {
  const source = visitSource();
  return source ? { 'X-DC-Source': source } : {};
}
