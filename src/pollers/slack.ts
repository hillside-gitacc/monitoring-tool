import { SourceStatus } from '../types';

interface SlackStatusResponse {
  status: string;
  active_incidents?: Array<{ title: string; type: string }>;
}

export async function pollSlack(url: string, sourceName: string): Promise<SourceStatus> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) {
      return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: `HTTP ${res.status}` };
    }

    const data = (await res.json()) as SlackStatusResponse;

    if (data.status === 'ok' && (!data.active_incidents || data.active_incidents.length === 0)) {
      return { sourceName, status: 'healthy', timestamp: Date.now(), url, detail: 'All systems operational' };
    }

    const hasOutage = data.active_incidents?.some(i => i.type === 'outage');
    if (hasOutage) {
      const titles = data.active_incidents!.map(i => i.title).join('; ');
      return { sourceName, status: 'outage', timestamp: Date.now(), url, detail: titles };
    }

    const titles = data.active_incidents?.map(i => i.title).join('; ') ?? data.status;
    return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: titles };
  } catch (err) {
    return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: String(err) };
  }
}
