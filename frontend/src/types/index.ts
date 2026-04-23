export interface NuggetSpec {
  goal: string;
  description: string;
  framework: 'vanilla' | 'p5' | 'phaser' | 'none';
  requirements: Array<{ type: 'feature' | 'constraint'; description: string }>;
  tests: Array<{ when: string; then: string }>;
  deployment: { target: 'web' | 'console' };
}

export interface TaskInfo {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  dependencies: string[];
  files?: string[];
}

export interface TeachingMoment {
  concept: string;
  headline: string;
  explanation: string;
  tellMeMore?: string;
}

export type Phase = 'idle' | 'planning' | 'executing' | 'testing' | 'deploying' | 'done';

export interface WSEvent {
  type: string;
  [key: string]: unknown;
}

export interface BuildState {
  sessionId: string | null;
  phase: Phase;
  tasks: TaskInfo[];
  agentOutput: string;
  teachingMoments: TeachingMoment[];
  generatedFiles: Record<string, string>;
  previewUrl: string | null;
  error: string | null;
}
