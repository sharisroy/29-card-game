// 29 Card Game server: online rooms (e.g. on Render) or local Wi-Fi. No npm packages needed.
// Run:  node server.js     then open the printed address.
// Each game lives in a "room" with a short code. The host's browser runs the game; this server only relays messages.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 2929;
// Set automatically on Render (or set PUBLIC_URL yourself on another host): the game is then shared by link, not by Wi-Fi IP.
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
const INDEX = path.join(__dirname, 'index.html');
const MAX_ROOMS = 1000;
const MAX_PER_ROOM = 12;

const rooms = new Map(); // code -> { hostId, clients: Map(id -> { res, name, role }) }

function lanIPs() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  }
  return out;
}
const cleanRoom = r => String(r || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
function send(room, id, data) {
  const c = room.clients.get(id);
  if (c) c.res.write(`data: ${JSON.stringify(data)}\n\n`);
}
function hello(room, id) {
  const c = room.clients.get(id);
  if (c && room.hostId) send(room, room.hostId, { type: 'fromClient', id, data: { type: 'hello', name: c.name } });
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
    const r = rooms.get(cleanRoom(url.searchParams.get('room')));
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ ips: PUBLIC_URL ? [] : lanIPs(), port: PORT, publicUrl: PUBLIC_URL || null, rooms: true, hasHost: !!(r && r.hostId) }));
  }

  if (req.method === 'GET' && url.pathname === '/events') {
    const id = (url.searchParams.get('id') || '').slice(0, 40);
    const role = url.searchParams.get('role') === 'host' ? 'host' : 'player';
    const name = (url.searchParams.get('name') || 'Player').slice(0, 20);
    const code = cleanRoom(url.searchParams.get('room'));
    if (!id || code.length < 4) { res.writeHead(400); return res.end(); }

    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(': connected\n\n');
    const fail = msg => { res.write(`data: ${JSON.stringify({ type: 'error', msg })}\n\n`); res.end(); };

    let room = rooms.get(code);
    if (!room) {
      if (rooms.size >= MAX_ROOMS) return fail('The server is full right now. Please try again later.');
      room = { hostId: null, clients: new Map() };
      rooms.set(code, room);
    }
    if (role === 'host' && room.hostId && room.hostId !== id && room.clients.has(room.hostId))
      return fail('Someone is already hosting this room. Create a new room instead.');
    if (!room.clients.has(id) && room.clients.size >= MAX_PER_ROOM) return fail('This room is full.');

    const old = room.clients.get(id);
    room.clients.set(id, { res, name, role });
    if (old) try { old.res.end(); } catch (e) {}

    if (role === 'host') {
      room.hostId = id;
      console.log(`[${code}] host connected: ${name} (${rooms.size} rooms)`);
      for (const [cid, c] of room.clients) if (c.role === 'player') hello(room, cid);
    } else {
      console.log(`[${code}] player connected: ${name}`);
      if (room.hostId) hello(room, id); else send(room, id, { type: 'noHost' });
    }

    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    req.on('close', () => {
      clearInterval(ping);
      const cur = room.clients.get(id);
      if (!cur || cur.res !== res) return; // replaced by a reconnect
      room.clients.delete(id);
      if (id === room.hostId) {
        room.hostId = null;
        console.log(`[${code}] host left`);
        for (const cid of room.clients.keys()) send(room, cid, { type: 'hostLeft' });
      } else {
        console.log(`[${code}] player left: ${name}`);
        if (room.hostId) send(room, room.hostId, { type: 'left', id });
      }
      if (!room.clients.size && rooms.get(code) === room) rooms.delete(code);
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/msg') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 200000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(body);
        const room = rooms.get(cleanRoom(m.room));
        if (room) {
          if (m.to === 'host') {
            if (room.hostId && room.clients.has(m.from)) send(room, room.hostId, { type: 'fromClient', id: m.from, data: m.data });
          } else if (m.from && m.from === room.hostId) {
            send(room, m.to, m.data);
          }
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
  if (!PUBLIC_URL) for (const ip of lanIPs()) console.log(`  On the same Wi-Fi: http://${ip}:${PORT}`);
  console.log('\n  Click "Create room" and share the link. Friends open it and join. Press Ctrl+C to stop.\n');
});
