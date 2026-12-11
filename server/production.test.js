// @vitest-environment node
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';

const html = '<!doctype html><html><body><main>Production shell</main></body></html>';
let distDir;
let fixtureRoot;
let server;
let baseUrl;
let failDatabase = false;
const reels = [{ _id: 'sample-reel', title: 'Sample reel 1' }];

beforeAll(async () => {
  fixtureRoot = await mkdtemp(join(tmpdir(), 'lab5-production-'));
  // Build folders may have a hidden parent (release staging/smoke checkout).
  distDir = join(fixtureRoot, '.release', 'dist');
  await mkdir(join(distDir, 'assets'), { recursive: true });
  await mkdir(join(distDir, 'videos'));
  await Promise.all([
    writeFile(join(distDir, 'index.html'), html),
    writeFile(join(distDir, 'assets', 'app.js'), 'console.log("static asset");'),
    writeFile(join(distDir, 'videos', 'sample.mp4'), Buffer.from('0123456789')),
    writeFile(join(distDir, 'llms.txt'), '# Lab 5 tools'),
    writeFile(join(distDir, 'robots.txt'), 'User-agent: *\nDisallow: /api/\n'),
  ]);
  const app = createApp({
    distDir,
    models: {
      EvidenceReel: { find: () => ({ sort: () => ({ lean: async () => {
        if (failDatabase) throw new Error('private database diagnostic');
        return reels;
      } }) }) },
    },
    verifyIdToken: async () => { throw new Error('invalid token'); },
  });
  server = await new Promise(resolve => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  server?.closeAllConnections();
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(fixtureRoot, { recursive: true, force: true });
});

describe('single-service production HTTP boundary', () => {
  it('serves the frontend root and HTML navigation fallback, including HEAD', async () => {
    for (const path of ['/', '/community/appeal']) {
      const response = await fetch(`${baseUrl}${path}`, { headers: { Accept: 'text/html' } });
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('text/html');
      expect(await response.text()).toBe(html);
    }
    const head = await fetch(`${baseUrl}/community/appeal`, { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');
  });

  it('serves built assets and discovery files as their real content types', async () => {
    for (const [path, type, content] of [
      ['/assets/app.js', 'javascript', 'console.log("static asset");'],
      ['/llms.txt', 'text/plain', '# Lab 5 tools'],
      ['/robots.txt', 'text/plain', 'Disallow: /api/'],
    ]) {
      const response = await fetch(`${baseUrl}${path}`);
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain(type);
      expect(await response.text()).toContain(content);
    }
  });

  it('supports video byte ranges without substituting the SPA shell', async () => {
    const response = await fetch(`${baseUrl}/videos/sample.mp4`, {
      headers: { Range: 'bytes=2-5' },
    });
    expect(response.status).toBe(206);
    expect(response.headers.get('content-type')).toContain('video/mp4');
    expect(response.headers.get('content-range')).toBe('bytes 2-5/10');
    expect(await response.text()).toBe('2345');
  });

  it('keeps missing assets, non-HTML requests and non-GET navigation out of the SPA', async () => {
    for (const [path, options] of [
      ['/assets/missing.js', { headers: { Accept: 'text/html' } }],
      ['/videos/missing.mp4', {}],
      ['/community/appeal', { headers: { Accept: 'application/json' } }],
      ['/community/appeal', { method: 'POST' }],
    ]) {
      const response = await fetch(`${baseUrl}${path}`, options);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: 'Not found' });
    }
  });

  it('preserves existing API success and authentication JSON with an HTML Accept header', async () => {
    const response = await fetch(`${baseUrl}/api/v2/reels`, { headers: { Accept: 'text/html' } });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(await response.json()).toEqual(reels);
    const denied = await fetch(`${baseUrl}/api/v2/rooms/evidence-discussion/messages`, {
      method: 'POST', headers: { Accept: 'text/html' },
    });
    expect(denied.status).toBe(401);
    expect(denied.headers.get('content-type')).toContain('application/json');
  });

  it('returns JSON 404 for the entire unknown API namespace before SPA fallback', async () => {
    for (const [path, method] of [
      ['/api', 'GET'], ['/api/v2/missing', 'GET'],
      ['/api/missing.js', 'GET'], ['/api/v2/missing', 'POST'],
    ]) {
      const response = await fetch(`${baseUrl}${path}`, { method, headers: { Accept: 'text/html' } });
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(await response.json()).toEqual({ error: 'Not found' });
    }
  });

  it('keeps API exceptions as safe JSON errors instead of frontend HTML', async () => {
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    failDatabase = true;
    try {
      const response = await fetch(`${baseUrl}/api/v2/reels`, { headers: { Accept: 'text/html' } });
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ error: 'Internal server error' });
    } finally {
      failDatabase = false;
      errorLog.mockRestore();
    }
  });

  it('needs no cross-origin allow header for the same-origin topology', async () => {
    const response = await fetch(`${baseUrl}/api/v2/reels`);
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });
});
