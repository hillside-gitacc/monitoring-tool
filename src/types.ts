export type HealthStatus = 'healthy' | 'degraded' | 'outage' | 'unknown';
export type RagLevel = 'green' | 'amber' | 'red' | 'grey';

export interface SourceStatus {
  sourceName: string;
  status: HealthStatus;
  timestamp: number;
  url: string;
  detail?: string;
}

export interface ServiceStatus {
  id: string;
  name: string;
  ragLevel: RagLevel;
  sources: SourceStatus[];
  primaryUrl: string;
}

export type PollerType = 'statuspage' | 'slack' | 'azure-rss' | 'health-check' | 'downdetector';

export interface PollerConfig {
  type: PollerType;
  sourceName: string;
  url: string;
  intervalMs: number;
}

export interface ServiceConfig {
  id: string;
  name: string;
  primaryUrl: string;
  pollers: PollerConfig[];
}
