import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { sessionRouter } from './routes/sessions.js';
import { SessionStore } from './services/sessionStore.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use(cors({ origin: /^http:\/\/localhost:\d+$/ }));
app.use(express.json({ limit: '1mb' }));

const sessionStore = new SessionStore();

const wsClients = new Map<string, Set<WebSocket>>();

wss.on('connection', (ws, req) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
  const sessionId = url.searchParams.get('session');
  if (!sessionId) { ws.close(); return; }

  if (!wsClients.has(sessionId)) wsClients.set(sessionId, new Set());
  wsClients.get(sessionId)!.add(ws);

  ws.on('close', () => {
    wsClients.get(sessionId)?.delete(ws);
  });
});

export function broadcast(sessionId: string, event: { type: string; [key: string]: unknown }) {
  const clients = wsClients.get(sessionId);
  if (!clients) return;
  const data = JSON.stringify(event);
  for (const ws of clients) {
    if (ws.readyState === WebSocket.OPEN) ws.send(data);
  }
}

app.use('/api/sessions', sessionRouter(sessionStore, broadcast));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT ?? 8000;
server.listen(PORT, () => {
  console.log(`Elisa Mini backend running on http://localhost:${PORT}`);
});
