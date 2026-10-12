import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'http';
import path from 'path';
import express from 'express';
import { chromium, Browser, BrowserContext } from 'playwright';
import { app } from '../src/server/app';

describe('Playwright Client Smoke Tests', () => {
  let server: http.Server;
  let baseUrl: string;
  let browser: Browser;
  let context: BrowserContext;

  beforeAll(async () => {
    // Mount production dist static files on top of the express app
    const distPath = path.resolve(__dirname, '../dist');
    const testApp = express();
    testApp.use(app);
    testApp.use(express.static(distPath));
    testApp.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });

    server = http.createServer(testApp);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const address = server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${address.port}`;
    process.env.APP_URL = baseUrl;

    browser = await chromium.launch({ headless: true });
    context = await browser.newContext();
  }, 30000);

  afterAll(async () => {
    if (context) await context.close();
    if (browser) await browser.close();
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  const checkPage = async (routePath: string) => {
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        const url = msg.location()?.url || '';
        // Ignore unauthenticated 401 probe responses from optional background auth refresh
        if (
          !text.includes('/api/auth/refresh') &&
          !url.includes('/api/auth/refresh') &&
          !text.includes('/api/orders') &&
          !url.includes('/api/orders')
        ) {
          consoleErrors.push(text);
        }
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });

    page.on('requestfailed', (req) => {
      const url = req.url();
      if (!url.endsWith('/favicon.ico')) {
        failedRequests.push(`${url}: ${req.failure()?.errorText || 'failed'}`);
      }
    });

    page.on('response', (res) => {
      const url = res.url();
      // Fail on 4xx/5xx for static scripts, styles, HTML
      if (res.status() >= 400 && !url.includes('/api/')) {
        failedRequests.push(`${url} (HTTP ${res.status()})`);
      }
    });

    const response = await page.goto(`${baseUrl}${routePath}`, {
      waitUntil: 'networkidle',
      timeout: 15000,
    });

    expect(response?.status()).toBe(200);

    const rootHTML = await page.evaluate(() => document.getElementById('root')?.innerHTML || '');
    expect(rootHTML.length).toBeGreaterThan(100);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);

    await page.close();
  };

  it('loads / without console errors, page errors, or failed requests', async () => {
    await checkPage('/');
  }, 20000);

  it('loads /impressum without console errors, page errors, or failed requests', async () => {
    await checkPage('/impressum');
  }, 20000);

  it('loads /datenschutz without console errors, page errors, or failed requests', async () => {
    await checkPage('/datenschutz');
  }, 20000);
});
