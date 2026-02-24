import RssParser from 'rss-parser';
import { SourceStatus } from '../types';

const parser = new RssParser();
const RECENT_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function pollAzureRss(url: string, sourceName: string, serviceFilter?: string): Promise<SourceStatus> {
  try {
    const feed = await parser.parseURL(url);
    const now = Date.now();

    const recentItems = (feed.items ?? []).filter(item => {
      if (!item.pubDate) return false;
      const age = now - new Date(item.pubDate).getTime();
      return age < RECENT_THRESHOLD_MS;
    });

    // If a service filter is provided, narrow down to matching items
    const relevant = serviceFilter
      ? recentItems.filter(item => {
          const text = `${item.title ?? ''} ${item.contentSnippet ?? ''}`.toLowerCase();
          return text.includes(serviceFilter.toLowerCase());
        })
      : recentItems;

    if (relevant.length === 0) {
      return { sourceName, status: 'healthy', timestamp: now, url, detail: 'No recent incidents' };
    }

    const titles = relevant.slice(0, 3).map(i => i.title).join('; ');
    const status = relevant.length >= 3 ? 'outage' : 'degraded';
    return { sourceName, status, timestamp: now, url, detail: titles };
  } catch (err) {
    return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: String(err) };
  }
}
