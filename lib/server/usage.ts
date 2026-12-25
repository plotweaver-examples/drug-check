/*
 * Tells the PlotWeaver DevRel workstation that something was used, so it can
 * count scans, questions and answers read aloud. Only the kind of use and the
 * utm_source go: no photo, audio, words or person. Off unless
 * WORKSTATION_USAGE_URL and WORKSTATION_USAGE_SECRET are set. Never throws and
 * never holds up the request it belongs to.
 */

import { after } from 'next/server';

export type UsageMetric = 'scans' | 'questions' | 'listens';

export function usageSource(request: Request): string {
  const raw = request.headers.get('x-dc-source') ?? '';
  const clean = raw.toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 60);
  return clean || 'direct';
}

export function countUse(metric: UsageMetric, request: Request): void {
  const url = process.env.WORKSTATION_USAGE_URL;
  const secret = process.env.WORKSTATION_USAGE_SECRET;
  if (!url || !secret) return;
  const source = usageSource(request);
  // after() runs once the response has gone, so the count never slows it,
  // and the function isn't stopped before the count is sent.
  after(() =>
    fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ app: 'drug-check', metric, source }),
      signal: AbortSignal.timeout(3000),
    }).then(
      () => undefined,
      () => undefined,
    ),
  );
}
