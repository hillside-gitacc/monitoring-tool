import * as cheerio from 'cheerio';
import { SourceStatus } from '../types';

const REPORT_THRESHOLD = 50; // baseline: if more than this many reports, consider degraded

export async function pollDownDetector(url: string, sourceName: string): Promise<SourceStatus> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!res.ok) {
      return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: `HTTP ${res.status}` };
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    // Try to find the "is having problems" or "no problems" indicator
    const pageText = $('body').text().toLowerCase();

    if (pageText.includes('no problems at') || pageText.includes('no current problems')) {
      return { sourceName, status: 'healthy', timestamp: Date.now(), url, detail: 'No problems reported' };
    }

    if (pageText.includes('possible problems') || pageText.includes('problems at')) {
      // Try to extract report count from the chart or text
      const reportMatch = pageText.match(/(\d+)\s*reports?/);
      const reportCount = reportMatch ? parseInt(reportMatch[1], 10) : 0;

      if (reportCount > REPORT_THRESHOLD * 3) {
        return { sourceName, status: 'outage', timestamp: Date.now(), url, detail: `${reportCount} reports` };
      } else if (reportCount > REPORT_THRESHOLD) {
        return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: `${reportCount} reports` };
      }

      return { sourceName, status: 'degraded', timestamp: Date.now(), url, detail: 'Possible problems reported' };
    }

    // Can't determine status reliably
    return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: 'Could not parse page' };
  } catch (err) {
    return { sourceName, status: 'unknown', timestamp: Date.now(), url, detail: String(err) };
  }
}
