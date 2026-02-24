import { SourceStatus } from '../types';

interface StatuspageComponent {
  status: string;
  name: string;
}

interface StatuspageSummary {
  status: { indicator: string; description: string };
  components: StatuspageComponent[];
}

export async function pollStatuspage(url: string, sourceName: string): Promise<SourceStatus> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) {
      return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: `HTTP ${res.status}` };
    }

    const data = (await res.json()) as StatuspageSummary;
    const indicator = data.status?.indicator ?? 'unknown';

    if (indicator === 'none') {
      return { sourceName, status: 'healthy', timestamp: Date.now(), url, detail: data.status.description };
    } else if (indicator === 'minor') {
      return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: data.status.description };
    } else if (indicator === 'major' || indicator === 'critical') {
      return { sourceName, status: 'outage', timestamp: Date.now(), url, detail: data.status.description };
    }

    return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: data.status.description };
  } catch (err) {
    return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: String(err) };
  }
}
