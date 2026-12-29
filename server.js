const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function resolveSafePath(rawUrl, rootDir = ROOT_DIR) {
  const urlPath = (rawUrl || '/').split('?')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return { errorStatus: 400, errorMessage: 'Malformed URL encoding' };
  }

  if (decoded.includes('\0')) {
    return { errorStatus: 400, errorMessage: 'Invalid path character' };
  }

  const relativeTarget = decoded === '/' || decoded === '' ? 'index.html' : decoded.replace(/^[/\\]+/, '');
  const resolved = path.resolve(rootDir, relativeTarget);
  const rootPrefix = rootDir.endsWith(path.sep) ? rootDir : `${rootDir}${path.sep}`;

  if (resolved !== rootDir && !resolved.startsWith(rootPrefix)) {
    return { errorStatus: 403, errorMessage: 'Forbidden' };
  }

  return { filePath: resolved, urlPath: decoded };
}

function send404(res, isHead) {
  const body = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>404 - Vice City Not Found</title>
          <style>
            body { background: #0b0914; color: #ff2a85; font-family: 'Segoe UI', sans-serif; text-align: center; padding: 50px; }
            h1 { font-size: 48px; text-shadow: 0 0 10px #ff2a85; }
            p { color: #00f0ff; }
            a { color: #ffb800; text-decoration: none; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>404 - LOST IN LEONIDA</h1>
          <p>The page you are looking for has been confiscated by Vice City PD.</p>
          <a href="/">Return to Main Strip</a>
        </body>
        </html>
      `;
  res.writeHead(404, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/html; charset=utf-8',
  });
  res.end(isHead ? undefined : body);
}

function serveFile(req, res, rootDir = ROOT_DIR) {
  const method = (req.method || 'GET').toUpperCase();
  const isHead = method === 'HEAD';

  if (method !== 'GET' && !isHead) {
    res.writeHead(405, {
      ...SECURITY_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      Allow: 'GET, HEAD',
    });
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const rawPath = (req.url || '/').split('?')[0];
  if (rawPath === '/health') {
    const payload = JSON.stringify({
      status: 'ok',
      service: 'gta-6-experience',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(isHead ? undefined : payload);
    return;
  }

  const resolved = resolveSafePath(req.url, rootDir);
  if (resolved.errorStatus) {
    res.writeHead(resolved.errorStatus, {
      ...SECURITY_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
    });
    res.end(isHead ? undefined : JSON.stringify({ error: resolved.errorMessage }));
    return;
  }

  const { filePath } = resolved;
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      send404(res, isHead);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isAsset = ext === '.css' || ext === '.js' || ext === '.png' || ext === '.jpg' || ext === '.svg' || ext === '.webp';

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': isAsset ? 'public, max-age=3600' : 'no-cache',
    });

    if (isHead) {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, {
          ...SECURITY_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
        });
      }
      res.end(JSON.stringify({ error: 'Failed to read file' }));
    });
    stream.pipe(res);
  });
}

function createServer(rootDir = ROOT_DIR) {
  return http.createServer((req, res) => serveFile(req, res, rootDir));
}

function startServer(port = PORT) {
  const server = createServer(ROOT_DIR);

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, attempting port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(port, () => {
    console.log('\n=================================================');
    console.log('GRAND THEFT AUTO VI - VICE CITY EXPERIENCE');
    console.log(`Server live at: http://localhost:${port}`);
    console.log('Press Ctrl+C to stop');
    console.log('=================================================\n');
  });

  return server;
}

if (require.main === module) {
  startServer(PORT);
}

module.exports = {
  MIME_TYPES,
  resolveSafePath,
  createServer,
  startServer,
};
