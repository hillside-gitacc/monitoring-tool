import { ServiceConfig } from './types';

const STANDARD_INTERVAL = 60_000;
const DD_INTERVAL = 300_000;

export const services: ServiceConfig[] = [
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    primaryUrl: 'https://status.office.com/',
    pollers: [
      {
        type: 'azure-rss',
        sourceName: 'Azure RSS',
        url: 'https://azurestatuscdn.azureedge.net/en-us/status/feed/',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/office-365/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
  {
    id: 'microsoft-azure',
    name: 'Microsoft Azure',
    primaryUrl: 'https://status.azure.com/',
    pollers: [
      {
        type: 'azure-rss',
        sourceName: 'Azure RSS',
        url: 'https://azurestatuscdn.azureedge.net/en-us/status/feed/',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/azure/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
  {
    id: 'cisco-meraki',
    name: 'Cisco Meraki',
    primaryUrl: 'https://status.meraki.net/',
    pollers: [
      {
        type: 'statuspage',
        sourceName: 'Statuspage API',
        url: 'https://status.meraki.net/api/v2/summary.json',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/meraki/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
  {
    id: 'cisco-webex',
    name: 'Cisco Webex',
    primaryUrl: 'https://status.webex.com/',
    pollers: [
      {
        type: 'statuspage',
        sourceName: 'Statuspage API',
        url: 'https://ciscospark.statuspage.io/api/v2/summary.json',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/webex/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
  {
    id: 'slack',
    name: 'Slack',
    primaryUrl: 'https://slack-status.com/',
    pollers: [
      {
        type: 'slack',
        sourceName: 'Slack Status API',
        url: 'https://slack-status.com/api/v2.0.0/current',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/slack/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
  {
    id: 'workday',
    name: 'Workday',
    primaryUrl: 'https://www.workday.com/',
    pollers: [
      {
        type: 'health-check',
        sourceName: 'HTTP Health Check',
        url: 'https://www.workday.com/',
        intervalMs: STANDARD_INTERVAL,
      },
      {
        type: 'downdetector',
        sourceName: 'DownDetector',
        url: 'https://downdetector.com/status/workday/',
        intervalMs: DD_INTERVAL,
      },
    ],
  },
];
