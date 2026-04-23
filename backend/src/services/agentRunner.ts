import Anthropic from '@anthropic-ai/sdk';
import type { NuggetSpec, Task } from './sessionStore.js';

const client = new Anthropic();

interface AgentResult {
  files: Record<string, string>;
  summary: string;
}

export async function executeTask(
  task: Task,
  spec: NuggetSpec,
  existingFiles: Record<string, string>,
  onChunk: (text: string) => void,
): Promise<AgentResult> {
  const fileContext = Object.keys(existingFiles).length > 0
    ? `\n\nExisting files in the project:\n${Object.entries(existingFiles).map(([name, content]) => `--- ${name} ---\n${content}`).join('\n\n')}`
    : '';

  const frameworkNote = spec.framework === 'p5'
    ? '\nUse p5.js (loaded via CDN: https://cdn.jsdelivr.net/npm/p5@1.11.0/lib/p5.min.js). Create a sketch.js with setup() and draw() functions.'
    : spec.framework === 'phaser'
    ? '\nUse Phaser 3 (loaded via CDN: https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js).'
    : '';

  const testContext = spec.tests.length > 0
    ? `\n\nBehavioral tests to satisfy:\n${spec.tests.map(t => `- When: ${t.when} → Then: ${t.then}`).join('\n')}`
    : '';

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8192,
    system: `You are a coding agent building a web application for a kid's project at MooMoo Grange (무무목장).
The users are 10-year-old Korean twins in 3rd grade. Write clean, simple, well-commented code they could learn from.
Use Korean for all user-facing text in the generated HTML (buttons, labels, headings, instructions).
${frameworkNote}

Design guidelines (MooMoo Grange brand):
- Background: #F5F0E8 (warm ivory), NEVER pure white #FFFFFF
- Accent colors: #C4A46C (gold), #4A5D44 (ranch green), #7A8B6F (sage green)
- Text: #5C4033 (deep brown)
- Font: system-ui, sans-serif (clean and readable for kids)
- Border radius: 12-20px for boxes
- Make it warm, fun, and inviting — large buttons, clear Korean labels, playful but not chaotic

IMPORTANT: Output your code as a JSON object with file paths as keys and file contents as values.
Format: { "index.html": "<!DOCTYPE html>...", "style.css": "body {...}", "app.js": "..." }
Output ONLY the JSON object, no markdown fences or explanation before/after.

For HTML files, include all necessary CDN links and script tags.
Use modern CSS (flexbox, grid, CSS variables) for layout.`,
    messages: [{
      role: 'user',
      content: `Task: ${task.title}\n\nDescription: ${task.description}\n\nFull project spec:\nGoal: ${spec.goal}\nDescription: ${spec.description}\nRequirements:\n${spec.requirements.map(r => `- [${r.type}] ${r.description}`).join('\n')}${testContext}${fileContext}`,
    }],
  });

  let fullText = '';
  for (const block of response.content) {
    if (block.type === 'text') {
      fullText += block.text;
      onChunk(block.text);
    }
  }

  const cleaned = fullText.replace(/```json?\n?/g, '').replace(/```/g, '').trim();

  try {
    const files = JSON.parse(cleaned) as Record<string, string>;
    return {
      files,
      summary: `Completed: ${task.title}. Generated ${Object.keys(files).length} file(s).`,
    };
  } catch {
    if (fullText.includes('<!DOCTYPE') || fullText.includes('<html')) {
      return {
        files: { 'index.html': fullText },
        summary: `Completed: ${task.title}. Generated HTML directly.`,
      };
    }
    return {
      files: { 'output.txt': fullText },
      summary: `Completed: ${task.title}. Output saved as text.`,
    };
  }
}
