// 29 Card Game: local Wi-Fi (LAN) server. No internet and no npm packages needed.
// Run:  node server.js     then open the printed address on every device on the same Wi-Fi.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 2929;
// Set automatically on Render (or set PUBLIC_URL yourself on another host): the game is then shared by link, not by Wi-Fi IP.
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
const INDEX = path.join(__dirname, 'index.html');

const clients = new Map(); // id -> { res, name, role }
let hostId = null;

function lanIPs() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  }
  return out;
}
function send(id, data) {
  const c = clients.get(id);
  if (c) c.res.write(`data: ${JSON.stringify(data)}\n\n`);
}
function hello(id) {
  const c = clients.get(id);
  if (c && hostId) send(hostId, { type: 'fromClient', id, data: { type: 'hello', name: c.name } });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    fs.readFile(INDEX, (err, buf) => {
      if (err) { res.writeHead(500); return res.end('index.html not found'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }

  if (req.method === 'GET' && url.pathname === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ips: PUBLIC_URL ? [] : lanIPs(), port: PORT, publicUrl: PUBLIC_URL || null, hasHost: !!hostId }));
  }

  if (req.method === 'GET' && url.pathname === '/events') {
    const id = (url.searchParams.get('id') || '').slice(0, 40);
    const role = url.searchParams.get('role') === 'host' ? 'host' : 'player';
    const name = (url.searchParams.get('name') || 'Player').slice(0, 20);
    if (!id) { res.writeHead(400); return res.end(); }

    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(': connected\n\n');

    const old = clients.get(id);
    clients.set(id, { res, name, role });
    if (old) try { old.res.end(); } catch (e) {}

    if (role === 'host') {
      if (hostId && hostId !== id && clients.has(hostId)) {
        send(id, { type: 'error', msg: 'Another device is already hosting a game on this server. Join it instead.' });
        clients.delete(id);
        return res.end();
      }
      hostId = id;
      console.log(`Host connected: ${name}`);
      for (const [cid, c] of clients) if (c.role === 'player') hello(cid);
    } else {
      console.log(`Player connected: ${name}`);
      if (hostId) hello(id); else send(id, { type: 'noHost' });
    }

    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    req.on('close', () => {
      clearInterval(ping);
      const cur = clients.get(id);
      if (!cur || cur.res !== res) return; // replaced by a reconnect
      clients.delete(id);
      if (id === hostId) {
        hostId = null;
        console.log('Host left');
        for (const cid of clients.keys()) send(cid, { type: 'hostLeft' });
      } else {
        console.log(`Player left: ${name}`);
        if (hostId) send(hostId, { type: 'left', id });
      }
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/msg') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 200000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(body);
        if (m.to === 'host') {
          if (hostId && clients.has(m.from)) send(hostId, { type: 'fromClient', id: m.from, data: m.data });
        } else if (m.from === hostId) {
          send(m.to, m.data);
        }
      } catch (e) {}
      res.writeHead(204); res.end();
    });
    return;
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  29 Card Game server is running.\n');
  if (PUBLIC_URL) console.log(`  Public address:    ${PUBLIC_URL}`);
  console.log(`  On this computer:  http://localhost:${PORT}`);
  for (const ip of lanIPs()) console.log(`  On the same Wi-Fi: http://${ip}:${PORT}`);
  console.log('\n  One person clicks "Host game", others click "Join game". Press Ctrl+C to stop.\n');
});
