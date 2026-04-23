import { Router } from 'express';
import type { SessionStore, NuggetSpec } from '../services/sessionStore.js';
import { Orchestrator } from '../services/orchestrator.js';

type BroadcastFn = (sessionId: string, event: { type: string; [key: string]: unknown }) => void;

export function sessionRouter(store: SessionStore, broadcast: BroadcastFn): Router {
  const router = Router();
  const orchestrator = new Orchestrator(store, broadcast);

  router.post('/', (_req, res) => {
    const session = store.create();
    res.json({ id: session.id });
  });

  router.get('/:id', (req, res) => {
    const session = store.get(req.params.id);
    if (!session) { res.status(404).json({ error: 'Not found' }); return; }
    res.json({
      id: session.id,
      phase: session.phase,
      tasks: session.tasks.map(t => ({ id: t.id, title: t.title, status: t.status })),
    });
  });

  router.post('/:id/start', async (req, res) => {
    const session = store.get(req.params.id);
    if (!session) { res.status(404).json({ error: 'Not found' }); return; }

    const spec = req.body as NuggetSpec;
    if (!spec.goal) { res.status(400).json({ error: 'Goal is required' }); return; }

    res.json({ status: 'started' });

    orchestrator.run(req.params.id, spec).catch(err => {
      broadcast(req.params.id, { type: 'error', message: err.message });
    });
  });

  router.get('/:id/preview', (req, res) => {
    const session = store.get(req.params.id);
    if (!session) { res.status(404).json({ error: 'Not found' }); return; }

    const html = session.generatedCode['index.html'];
    if (!html) { res.status(404).json({ error: 'No preview available' }); return; }

    let finalHtml = html;
    for (const [filename, content] of Object.entries(session.generatedCode)) {
      if (filename === 'index.html') continue;
      if (filename.endsWith('.css')) {
        finalHtml = finalHtml.replace(
          `<link rel="stylesheet" href="${filename}">`,
          `<style>${content}</style>`
        );
        finalHtml = finalHtml.replace(
          `<link href="${filename}" rel="stylesheet">`,
          `<style>${content}</style>`
        );
      }
      if (filename.endsWith('.js') && !filename.includes('://')) {
        finalHtml = finalHtml.replace(
          `<script src="${filename}"></script>`,
          `<script>${content}</script>`
        );
      }
    }

    res.type('html').send(finalHtml);
  });

  router.get('/:id/preview/:file', (req, res) => {
    const session = store.get(req.params.id);
    if (!session) { res.status(404).json({ error: 'Not found' }); return; }

    const file = session.generatedCode[req.params.file];
    if (!file) { res.status(404).json({ error: 'File not found' }); return; }

    const ext = req.params.file.split('.').pop();
    const mimeMap: Record<string, string> = {
      html: 'text/html', css: 'text/css', js: 'application/javascript',
      json: 'application/json', svg: 'image/svg+xml',
    };
    res.type(mimeMap[ext ?? ''] ?? 'text/plain').send(file);
  });

  router.get('/:id/files', (req, res) => {
    const session = store.get(req.params.id);
    if (!session) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(session.generatedCode);
  });

  return router;
}
