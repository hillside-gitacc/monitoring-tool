import { SourceStatus } from '../types';

export async function pollHealthCheck(url: string, sourceName: string): Promise<SourceStatus> {
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(10_000),
      redirect: 'follow',
    });

    if (res.ok) {
      return { sourceName, status: 'healthy', timestamp: Date.now(), url, detail: `HTTP ${res.status}` };
    }

    return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: `HTTP ${res.status}` };
  } catch (err) {
    return { sourceName, status: 'outage', timestamp: Date.now(), url, detail: String(err) };
  }
}
