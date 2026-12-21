// Shared Paper MCP bridge — one headless browser + many OpenCode clients.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

const HOME = os.homedir();
const LOG_DIR = process.env.PAPER_BRIDGE_LOG_DIR || path.join(HOME, '.paper-mcp');
const OUT_LOG = path.join(LOG_DIR, 'bridge.out.log');
const ERR_LOG = path.join(LOG_DIR, 'bridge.err.log');
try {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  for (const file of [OUT_LOG, ERR_LOG]) {
    if (fs.existsSync(file) && fs.statSync(file).size > 5 * 1024 * 1024) {
      fs.renameSync(file, file + '.1');
    }
  }
} catch {}
const outFd = fs.openSync(OUT_LOG, 'a');
const errFd = fs.openSync(ERR_LOG, 'a');
const writeTo = (fd, chunk) => {
  try {
    fs.writeSync(fd, typeof chunk === 'string' ? chunk : Buffer.from(chunk));
  } catch {}
};
process.stdout.write = (chunk, _enc, cb) => {
  writeTo(outFd, chunk);
  if (typeof cb === 'function') cb();
  return true;
};
process.stderr.write = (chunk, _enc, cb) => {
  writeTo(errFd, chunk);
  if (typeof cb === 'function') cb();
  return true;
};

function resolveMcpDir() {
  if (process.env.PAPER_REMOTE_MCP_PATH) return process.env.PAPER_REMOTE_MCP_PATH;
  try {
    const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
    if (root) return path.join(root, 'paper-remote-mcp');
  } catch {}
  return path.join(HOME, 'AppData/Roaming/npm/node_modules/paper-remote-mcp');
}
const MCP_DIR = resolveMcpDir();
const BASE = pathToFileURL(MCP_DIR).href.replace(/\/$/, '');
const SDK = BASE + '/node_modules/@modelcontextprotocol/sdk/dist/esm';

const { createEditorHost } = await import(BASE + '/src/index.js');
const { Server } = await import(SDK + '/server/index.js');
const { WebStandardStreamableHTTPServerTransport } = await import(SDK + '/server/webStandardStreamableHttp.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = await import(SDK + '/types.js');

const PORT = Number(process.env.PAPER_BRIDGE_PORT || 29980);
const agentId = randomUUID();
const clientInfo = { name: 'paper-remote-bridge', transport: 'http' };
const log = (...args) => console.log(new Date().toISOString(), '[paper-bridge]', ...args);

process.on('unhandledRejection', (reason) => {
  log('unhandled rejection (kept alive):', reason instanceof Error ? reason.stack : reason);
});
process.on('uncaughtException', (err) => {
  log('uncaught exception (kept alive):', err instanceof Error ? err.stack : err);
});

let host = null;
let config = null;
let startupError = null;
let markReady;
const ready = new Promise((resolve) => { markReady = resolve; });

const withTimeout = (promise, ms, label) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
  ]);

async function startHost() {
  try {
    host = await withTimeout(createEditorHost({ headless: true }), 90_000, 'browser launch');
    await withTimeout(host.start(), 90_000, 'Paper sign-in/open');
    host.context?.on?.('close', () => {
      if (shuttingDown) return;
      log('browser context closed - exiting for a clean restart');
      process.exit(1);
    });
    config = await host.getConfig(clientInfo);
    log(`Paper ready: ${config.tools?.length ?? 0} tools`);
    markReady();
  } catch (err) {
    startupError = err instanceof Error ? err.message : String(err);
    log('startup failed:', err instanceof Error ? err.stack : err);
    if (/sign|auth|login|token/i.test(startupError)) {
      log('HINT: sign in once with: paper-remote-mcp login');
    }
    markReady();
    setTimeout(() => process.exit(1), 250);
  }
}

let fileQueue = Promise.resolve();
function ensureFile(fileId) {
  const run = fileQueue.then(() => host.ensureFile(fileId));
  fileQueue = run.catch(() => {});
  return run;
}

function createServer() {
  const server = new Server(
    { name: 'paper-remote-bridge', version: '1.1.0' },
    { capabilities: { tools: {} }, instructions: config.instructions }
  );
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    if (!config.tools?.length) config = await host.getConfig(clientInfo);
    return { tools: config.tools ?? [] };
  });
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const toolArgs = args ?? {};
    const started = Date.now();
    try {
      if ('fileId' in toolArgs) await ensureFile(toolArgs.fileId);
      const result = await host.handleToolCall(agentId, name, toolArgs, clientInfo);
      log(`${name} ok (${Date.now() - started}ms)`);
      if (result && typeof result === 'object' && Array.isArray(result.content)) return result;
      const text = typeof result === 'string' ? result : JSON.stringify(result ?? null);
      return { content: [{ type: 'text', text }] };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log(`${name} FAILED: ${message}`);
      return { content: [{ type: 'text', text: message }], isError: true };
    }
  });
  return server;
}

const sessions = new Map();

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function toWebRequest(req, body) {
  const hasBody = body.length > 0 && req.method !== 'GET' && req.method !== 'HEAD';
  return new Request(`http://127.0.0.1:${PORT}${req.url || '/'}`, {
    method: req.method,
    headers: req.headers,
    body: hasBody ? body : undefined,
    ...(hasBody ? { duplex: 'half' } : {}),
  });
}

function jsonError(res, status, code, message) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ jsonrpc: '2.0', error: { code, message }, id: null }));
}

async function sendWebResponse(res, webRes) {
  if (res.writableEnded || res.destroyed) return;
  const headers = Object.fromEntries(webRes.headers.entries());
  res.writeHead(webRes.status, headers);
  if (typeof res.flushHeaders === 'function') res.flushHeaders();
  const isSse = String(headers['content-type'] ?? '').includes('text/event-stream');
  const ka = isSse
    ? setInterval(() => {
        if (!res.writableEnded && !res.destroyed) {
          try { res.write(': keepalive\n\n'); } catch {}
        }
      }, 15000)
    : null;
  const body = webRes.body;
  if (!body) { if (ka) clearInterval(ka); res.end(); return; }
  const reader = body.getReader();
  let closed = false;
  let drainWait = null;
  const onClose = () => {
    closed = true;
    reader.cancel().catch(() => {});
    if (drainWait) drainWait();
  };
  res.on('close', onClose);
  try {
    while (!closed) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.length === 0) continue;
      if (res.writableEnded || res.destroyed) break;
      const buf = Buffer.from(value);
      if (!res.write(buf)) {
        await new Promise((resolve) => {
          drainWait = resolve;
          res.once('drain', resolve);
          res.once('close', resolve);
        });
        drainWait = null;
      }
    }
  } catch {}
  finally {
    closed = true;
    if (ka) clearInterval(ka);
    res.off('close', onClose);
    try { res.end(); } catch {}
  }
}

const MAX_SESSIONS = 200;
function evictOldSessions() {
  while (sessions.size > MAX_SESSIONS) {
    const [oldestId, oldest] = sessions.entries().next().value;
    sessions.delete(oldestId);
    Promise.resolve(oldest.close?.()).catch(() => {});
    log(`session evicted ${oldestId} (total ${sessions.size})`);
  }
}

function makeTransport(sessionId) {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: sessionId ? () => sessionId : () => randomUUID(),
  });
  transport.onerror = (err) => log('transport error:', err);
  transport.onclose = () => {
    if (transport.sessionId) {
      sessions.delete(transport.sessionId);
      log(`session closed ${transport.sessionId} (total ${sessions.size})`);
    }
  };
  return transport;
}

async function handleMcp(req, res) {
  const body = await readBody(req);
  const rawId = req.headers['mcp-session-id'];
  const sessionId = Array.isArray(rawId) ? rawId[0] : rawId;
  const method = req.method || 'GET';
  const existing = typeof sessionId === 'string' ? sessions.get(sessionId) : undefined;
  if (existing) return sendWebResponse(res, await existing.handleRequest(toWebRequest(req, body)));
  if (method === 'DELETE') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{}'); return; }
  if (method !== 'POST') return jsonError(res, 400, -32000, 'Bad Request: session required');
  let payload;
  try { payload = JSON.parse(body.toString('utf8')); }
  catch { return jsonError(res, 400, -32700, 'Parse error'); }
  const messages = Array.isArray(payload) ? payload : [payload];
  const isInitialize = messages.some((m) => m && m.method === 'initialize');
  if (!isInitialize) {
    if (!sessionId) return jsonError(res, 400, -32000, 'Bad Request: initialize required');
    const transport = makeTransport(sessionId);
    transport.sessionId = sessionId;
    transport._initialized = true;
    const server = createServer();
    await server.connect(transport);
    sessions.set(sessionId, transport);
    evictOldSessions();
    log(`session revived ${sessionId} (total ${sessions.size})`);
    return sendWebResponse(res, await transport.handleRequest(toWebRequest(req, body)));
  }
  const transport = makeTransport();
  const server = createServer();
  await server.connect(transport);
  return sendWebResponse(res, await transport.handleRequest(toWebRequest(req, body)));
}

const httpServer = http.createServer(async (req, res) => {
  try {
    if (!req.url?.startsWith('/mcp')) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); return; }
    if (startupError) { jsonError(res, 503, -32000, `Paper bridge starting: ${startupError}`); return; }
    await ready;
    await handleMcp(req, res);
  } catch (err) {
    log('request error:', err);
    if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/plain' }); res.end(String(err?.stack ?? err)); }
  }
});

httpServer.requestTimeout = 0;
httpServer.headersTimeout = 0;
httpServer.keepAliveTimeout = 0;
httpServer.timeout = 0;
httpServer.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') { log(`port ${PORT} already in use - another bridge is running; exiting`); process.exit(0); }
  log('http server error:', err instanceof Error ? err.stack : err);
});
httpServer.listen(PORT, '127.0.0.1', () => {
  log(`listening at http://127.0.0.1:${PORT}/mcp (browser starting)`);
  startHost();
});

let shuttingDown = false;
const shutdown = async () => {
  shuttingDown = true;
  log('shutting down');
  for (const t of sessions.values()) await t.close().catch(() => {});
  if (host) {
    await host.removeAgent(agentId).catch(() => {});
    await host.close().catch(() => {});
  }
  httpServer.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
