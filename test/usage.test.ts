import { afterEach, describe, expect, it, vi } from 'vitest';
import { countUse, usageSource } from '../lib/server/usage';

vi.mock('next/server', () => ({ after: (task: () => unknown) => task() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('usage', () => {
  it('cleans the source header', () => {
    expect(usageSource(new Request('https://x', { headers: { 'X-DC-Source': 'X<script>' } }))).toBe('xscript');
    expect(usageSource(new Request('https://x'))).toBe('direct');
  });

  it('sends only the app, the metric and the source, and only when set up', () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
    countUse('scans', new Request('https://x'));
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv('WORKSTATION_USAGE_URL', 'https://ws.example/hooks/usage');
    vi.stubEnv('WORKSTATION_USAGE_SECRET', 's');
    countUse('scans', new Request('https://x', { headers: { 'X-DC-Source': 'devto' } }));
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://ws.example/hooks/usage');
    expect(JSON.parse(init.body)).toEqual({ app: 'drug-check', metric: 'scans', source: 'devto' });
    expect(init.headers.Authorization).toBe('Bearer s');
  });
});
