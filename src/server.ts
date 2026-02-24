import express from 'express';
import path from 'path';
import { services } from './config';
import { ServiceStatus, SourceStatus, RagLevel, PollerConfig } from './types';
import { pollStatuspage } from './pollers/statuspage';
import { pollSlack } from './pollers/slack';
import { pollAzureRss } from './pollers/azure-rss';
import { pollHealthCheck } from './pollers/health-check';
import { pollDownDetector } from './pollers/downdetector';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const STALE_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes

// In-memory cache
const statusCache = new Map<string, ServiceStatus>();

// Track per-source polling timers
const sourceResults = new Map<string, SourceStatus>();

function sourceKey(serviceId: string, sourceName: string): string {
  return `${serviceId}::${sourceName}`;
}

async function runPoller(serviceId: string, poller: PollerConfig): Promise<SourceStatus> {
  switch (poller.type) {
    case 'statuspage':
      return pollStatuspage(poller.url, poller.sourceName);
    case 'slack':
      return pollSlack(poller.url, poller.sourceName);
    case 'azure-rss': {
      // For M365, filter to Office/365 keywords; for Azure, filter to Azure keywords
      const filter = serviceId === 'microsoft-365' ? '365' : serviceId === 'microsoft-azure' ? 'azure' : undefined;
      return pollAzureRss(poller.url, poller.sourceName, filter);
    }
    case 'health-check':
      return pollHealthCheck(poller.url, poller.sourceName);
    case 'downdetector':
      return pollDownDetector(poller.url, poller.sourceName);
    default:
      return { sourceName: poller.sourceName, status: 'unknown', timestamp: Date.now(), url: poller.url, detail: 'Unknown poller type' };
  }
}

function computeRag(sources: SourceStatus[]): RagLevel {
  const now = Date.now();
  const activeSources = sources.filter(s => s.status !== 'unknown' && (now - s.timestamp) < STALE_THRESHOLD_MS);

  if (activeSources.length === 0) return 'grey';

  const problemSources = activeSources.filter(s => s.status === 'degraded' || s.status === 'outage');

  if (problemSources.length === 0) return 'green';
  if (problemSources.length === 1) return 'amber';
  return 'red';
}

function rebuildServiceStatus(serviceId: string): void {
  const service = services.find(s => s.id === serviceId);
  if (!service) return;

  const sources: SourceStatus[] = service.pollers.map(p => {
    const key = sourceKey(serviceId, p.sourceName);
    return sourceResults.get(key) ?? {
      sourceName: p.sourceName,
      status: 'unknown' as const,
      timestamp: 0,
      url: p.url,
      detail: 'Not yet polled',
    };
  });

  statusCache.set(serviceId, {
    id: serviceId,
    name: service.name,
    ragLevel: computeRag(sources),
    sources,
    primaryUrl: service.primaryUrl,
  });
}

async function pollSource(serviceId: string, poller: PollerConfig): Promise<void> {
  const result = await runPoller(serviceId, poller);
  sourceResults.set(sourceKey(serviceId, poller.sourceName), result);
  rebuildServiceStatus(serviceId);
}

function startPolling(): void {
  // Run all pollers once immediately
  for (const service of services) {
    for (const poller of service.pollers) {
      pollSource(service.id, poller).catch(err => {
        console.error(`[${service.id}/${poller.sourceName}] Initial poll failed:`, err);
      });
    }
  }

  // Set up intervals per poller
  for (const service of services) {
    for (const poller of service.pollers) {
      setInterval(() => {
        pollSource(service.id, poller).catch(err => {
          console.error(`[${service.id}/${poller.sourceName}] Poll failed:`, err);
        });
      }, poller.intervalMs);
    }
  }
}

// API routes
app.get('/api/status', (_req, res) => {
  const result = services.map(s => statusCache.get(s.id) ?? {
    id: s.id,
    name: s.name,
    ragLevel: 'grey' as RagLevel,
    sources: [],
    primaryUrl: s.primaryUrl,
  });
  res.json(result);
});

// Serve static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Start
app.listen(PORT, () => {
  console.log(`Dashboard running at http://localhost:${PORT}`);
  startPolling();
});
