import type { SessionStore, NuggetSpec, Session } from './sessionStore.js';
import { decompose } from './metaPlanner.js';
import { executeTask } from './agentRunner.js';
import { getTeachingMoments, resetTeaching } from './teachingEngine.js';

type BroadcastFn = (sessionId: string, event: { type: string; [key: string]: unknown }) => void;

export class Orchestrator {
  constructor(
    private store: SessionStore,
    private broadcast: BroadcastFn,
  ) {}

  async run(sessionId: string, spec: NuggetSpec): Promise<void> {
    const session = this.store.get(sessionId);
    if (!session) throw new Error('Session not found');

    resetTeaching();
    this.store.update(sessionId, { spec, phase: 'planning' });
    this.broadcast(sessionId, { type: 'phase_change', phase: 'planning' });

    // Phase 1: Plan
    this.broadcast(sessionId, { type: 'status', message: 'Decomposing your project into tasks...' });
    const tasks = await decompose(spec);
    this.store.update(sessionId, { tasks, phase: 'executing' });
    this.broadcast(sessionId, { type: 'plan_ready', tasks: tasks.map(t => ({ id: t.id, title: t.title, description: t.description, dependencies: t.dependencies })) });

    const planMoments = getTeachingMoments('plan_ready');
    for (const m of planMoments) {
      this.broadcast(sessionId, { type: 'teaching_moment', ...m });
    }

    // Phase 2: Execute tasks sequentially (respecting dependencies)
    this.broadcast(sessionId, { type: 'phase_change', phase: 'executing' });
    const completed = new Set<string>();
    const allFiles: Record<string, string> = {};

    const getReady = () => tasks.filter(t =>
      t.status === 'pending' && t.dependencies.every(d => completed.has(d))
    );

    let readyTasks = getReady();
    while (readyTasks.length > 0) {
      for (const task of readyTasks) {
        task.status = 'running';
        this.broadcast(sessionId, { type: 'task_started', taskId: task.id, title: task.title });

        const startMoments = getTeachingMoments('task_started');
        for (const m of startMoments) {
          this.broadcast(sessionId, { type: 'teaching_moment', ...m });
        }

        try {
          const result = await executeTask(task, spec, allFiles, (chunk) => {
            this.broadcast(sessionId, { type: 'agent_output', taskId: task.id, text: chunk });
          });

          Object.assign(allFiles, result.files);
          task.status = 'done';
          task.files = result.files;
          task.agentOutput = result.summary;
          completed.add(task.id);

          this.broadcast(sessionId, {
            type: 'task_completed',
            taskId: task.id,
            files: Object.keys(result.files),
            summary: result.summary,
          });

          // Teaching moments based on file types
          const fileNames = Object.keys(result.files);
          if (fileNames.some(f => f.endsWith('.html'))) {
            for (const m of getTeachingMoments('first_html')) {
              this.broadcast(sessionId, { type: 'teaching_moment', ...m });
            }
          }
          if (fileNames.some(f => f.endsWith('.css'))) {
            for (const m of getTeachingMoments('first_css')) {
              this.broadcast(sessionId, { type: 'teaching_moment', ...m });
            }
          }
          if (fileNames.some(f => f.endsWith('.js'))) {
            for (const m of getTeachingMoments('first_js')) {
              this.broadcast(sessionId, { type: 'teaching_moment', ...m });
            }
          }
        } catch (err) {
          task.status = 'failed';
          completed.add(task.id);
          this.broadcast(sessionId, {
            type: 'task_failed',
            taskId: task.id,
            error: err instanceof Error ? err.message : 'Unknown error',
          });
        }
      }
      readyTasks = getReady();
    }

    this.store.update(sessionId, { generatedCode: allFiles });

    // Phase 3: Test (simple validation)
    this.broadcast(sessionId, { type: 'phase_change', phase: 'testing' });
    const testResults = [];
    for (const test of spec.tests) {
      testResults.push({ when: test.when, then: test.then, status: 'manual_check' });
    }
    if (spec.tests.length > 0) {
      this.broadcast(sessionId, { type: 'test_results', results: testResults });
      for (const m of getTeachingMoments('test_run')) {
        this.broadcast(sessionId, { type: 'teaching_moment', ...m });
      }
    }

    // Phase 4: Deploy (serve preview)
    this.broadcast(sessionId, { type: 'phase_change', phase: 'deploying' });
    for (const m of getTeachingMoments('deploy_start')) {
      this.broadcast(sessionId, { type: 'teaching_moment', ...m });
    }

    this.broadcast(sessionId, {
      type: 'deploy_complete',
      previewUrl: `/api/sessions/${sessionId}/preview`,
      files: allFiles,
    });

    this.store.update(sessionId, { phase: 'done' });
    this.broadcast(sessionId, { type: 'phase_change', phase: 'done' });
    this.broadcast(sessionId, { type: 'session_complete' });
  }
}
