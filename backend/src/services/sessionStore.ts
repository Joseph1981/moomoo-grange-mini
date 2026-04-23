import { randomUUID } from 'crypto';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  agentOutput?: string;
  files?: Record<string, string>;
  dependencies: string[];
}

export interface Session {
  id: string;
  spec: NuggetSpec | null;
  tasks: Task[];
  phase: 'idle' | 'planning' | 'executing' | 'testing' | 'deploying' | 'done';
  generatedCode: Record<string, string>;
  teachingMoments: TeachingMoment[];
  createdAt: Date;
}

export interface NuggetSpec {
  goal: string;
  description: string;
  framework: 'vanilla' | 'p5' | 'phaser' | 'none';
  requirements: Array<{ type: 'feature' | 'constraint'; description: string }>;
  tests: Array<{ when: string; then: string }>;
  deployment: { target: 'web' | 'console' };
}

export interface TeachingMoment {
  concept: string;
  headline: string;
  explanation: string;
  tellMeMore?: string;
}

export class SessionStore {
  private sessions = new Map<string, Session>();

  create(): Session {
    const session: Session = {
      id: randomUUID(),
      spec: null,
      tasks: [],
      phase: 'idle',
      generatedCode: {},
      teachingMoments: [],
      createdAt: new Date(),
    };
    this.sessions.set(session.id, session);
    return session;
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  update(id: string, patch: Partial<Session>): Session | undefined {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    Object.assign(session, patch);
    return session;
  }
}
