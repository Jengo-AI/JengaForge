type HealthResult = { ok: boolean; latencyMs: number; statusText: string };

export async function verifyApiHealth(path: string, request = fetch): Promise<HealthResult> {
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);
  try {
    const response = await request(path, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return { ok: false, latencyMs: elapsed(), statusText: `HTTP ${response.status}` };
    const type = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
    if (type !== 'application/json') return { ok: false, latencyMs: elapsed(), statusText: 'INVALID RESPONSE' };
    const payload: unknown = await response.json();
    const valid = typeof payload === 'object' && payload !== null && 'status' in payload && payload.status === 'ok';
    return { ok: valid, latencyMs: elapsed(), statusText: valid ? 'ONLINE' : 'INVALID RESPONSE' };
  } catch {
    return { ok: false, latencyMs: elapsed(), statusText: 'OFFLINE' };
  }
}
