import * as Blockly from 'blockly';
import type { NuggetSpec } from '../types';

export function workspaceToSpec(workspace: Blockly.Workspace): NuggetSpec | null {
  const goalBlocks = workspace.getBlocksByType('nugget_goal');
  if (goalBlocks.length === 0) return null;

  const goalBlock = goalBlocks[0];
  const goal = goalBlock.getFieldValue('GOAL') || 'My project';
  const description = goalBlock.getFieldValue('DESCRIPTION') || '';
  const framework = (goalBlock.getFieldValue('FRAMEWORK') || 'vanilla') as NuggetSpec['framework'];

  const requirements: NuggetSpec['requirements'] = [];
  const tests: NuggetSpec['tests'] = [];
  let deployTarget: 'web' | 'console' = 'web';

  let child = goalBlock.getInputTargetBlock('REQUIREMENTS');
  while (child) {
    const type = child.type;

    if (type === 'feature') {
      requirements.push({
        type: 'feature',
        description: child.getFieldValue('DESCRIPTION') || '',
      });
    } else if (type === 'constraint') {
      requirements.push({
        type: 'constraint',
        description: child.getFieldValue('DESCRIPTION') || '',
      });
    } else if (type === 'when_then') {
      tests.push({
        when: child.getFieldValue('WHEN') || '',
        then: child.getFieldValue('THEN') || '',
      });
    } else if (type === 'deploy_web') {
      deployTarget = (child.getFieldValue('TARGET') || 'web') as 'web' | 'console';
    }

    child = child.getNextBlock();
  }

  return {
    goal,
    description,
    framework,
    requirements,
    tests,
    deployment: { target: deployTarget },
  };
}
