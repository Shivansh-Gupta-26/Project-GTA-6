const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { createServer, resolveSafePath } = require('../server');

let server;
let baseUrl;

function request(urlPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request(`${baseUrl}${urlPath}`, { method }, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve({ status: res.statusCode, headers: res.headers, body });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

before(async () => {
  server = createServer(path.resolve(__dirname, '..'));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('GTA-6 static server tests', () => {
  it('blocks path traversal, null bytes, and malformed URL encoding', () => {
    const root = path.resolve(__dirname, '..');
    assert.equal(resolveSafePath('/../../etc/passwd', root).errorStatus, 403);
    assert.equal(resolveSafePath('/%2e%2e/%2e%2e/secret.txt', root).errorStatus, 403);
    assert.equal(resolveSafePath('/index.html%00.png', root).errorStatus, 400);
    assert.equal(resolveSafePath('/%E0%A4%A', root).errorStatus, 400);
    assert.ok(resolveSafePath('/', root).filePath.endsWith('index.html'));
  });

  it('serves /health JSON endpoint with security headers', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    const data = JSON.parse(res.body);
    assert.equal(data.status, 'ok');
    assert.equal(data.service, 'gta-6-experience');
  });

  it('serves index.html and static JS/CSS with proper headers', async () => {
    const home = await request('/');
    assert.equal(home.status, 200);
    assert.ok(home.headers['content-type'].includes('text/html'));
    assert.equal(home.headers['cache-control'], 'no-cache');

    const js = await request('/js/app.js');
    assert.equal(js.status, 200);
    assert.ok(js.headers['content-type'].includes('javascript'));
    assert.equal(js.headers['cache-control'], 'public, max-age=3600');
  });

  it('supports HEAD requests, returns 404 for missing files, and 405 for POST', async () => {
    const head = await request('/index.html', 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body, '');

    const missing = await request('/does-not-exist.html');
    assert.equal(missing.status, 404);
    assert.ok(missing.body.includes('LOST IN LEONIDA'));

    const post = await request('/health', 'POST');
    assert.equal(post.status, 405);
    assert.equal(post.headers.allow, 'GET, HEAD');
  });
});
