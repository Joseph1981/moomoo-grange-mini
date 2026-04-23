import Anthropic from '@anthropic-ai/sdk';
import type { NuggetSpec, Task } from './sessionStore.js';
import { randomUUID } from 'crypto';

const client = new Anthropic();

export async function decompose(spec: NuggetSpec): Promise<Task[]> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: `You are a meta-planner that decomposes a software specification into a task DAG.
Given a NuggetSpec, output a JSON array of tasks. Each task has:
- id: unique string
- title: short title
- description: what to implement
- dependencies: array of task ids this depends on (empty for root tasks)

Rules:
- Keep tasks small and focused (1-3 files each)
- First task should set up the HTML scaffold
- Order tasks logically (layout → logic → styling → tests)
- Maximum 6 tasks for simplicity
- Output ONLY valid JSON array, no markdown fences`,
    messages: [{
      role: 'user',
      content: `Decompose this spec into tasks:\n\n${JSON.stringify(spec, null, 2)}`,
    }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const cleaned = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned) as Array<{ id: string; title: string; description: string; dependencies: string[] }>;
    return parsed.map(t => ({
      id: t.id || randomUUID(),
      title: t.title,
      description: t.description,
      status: 'pending' as const,
      dependencies: t.dependencies || [],
    }));
  } catch {
    return [{
      id: randomUUID(),
      title: 'Build the application',
      description: `Build: ${spec.goal}\n\nRequirements:\n${spec.requirements.map(r => `- ${r.description}`).join('\n')}`,
      status: 'pending',
      dependencies: [],
    }];
  }
}
