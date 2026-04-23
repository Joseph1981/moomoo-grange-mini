import { useEffect, useRef, useCallback } from 'react';
import * as Blockly from 'blockly';
import { registerBlocks, getToolbox, getStarterWorkspace } from '../lib/blockDefinitions';
import type { NuggetSpec } from '../types';
import { workspaceToSpec } from '../lib/blockInterpreter';

interface Props {
  onSpecChange: (spec: NuggetSpec | null) => void;
  disabled: boolean;
}

let blocksRegistered = false;

export default function BlockCanvas({ onSpecChange, disabled }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);

  const handleChange = useCallback(() => {
    if (!workspaceRef.current) return;
    const spec = workspaceToSpec(workspaceRef.current);
    onSpecChange(spec);
  }, [onSpecChange]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!blocksRegistered) {
      registerBlocks();
      blocksRegistered = true;
    }

    const workspace = Blockly.inject(containerRef.current, {
      toolbox: getToolbox(),
      theme: Blockly.Theme.defineTheme('moomoo', {
        name: 'moomoo',
        base: Blockly.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: '#FAF7F2',
          toolboxBackgroundColour: '#F5F0E8',
          toolboxForegroundColour: '#5C4033',
          flyoutBackgroundColour: '#EDE6D8',
          flyoutForegroundColour: '#5C4033',
          flyoutOpacity: 0.95,
          scrollbarColour: '#C4A46C',
          insertionMarkerColour: '#4A5D44',
        },
        fontStyle: {
          family: 'Noto Sans KR, system-ui, sans-serif',
          weight: 'bold',
          size: 12,
        },
      }),
      grid: { spacing: 20, length: 3, colour: '#E8E0D2', snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 2, minScale: 0.3 },
      trashcan: true,
      move: { scrollbars: true, drag: true, wheel: true },
      sounds: false,
    });

    workspaceRef.current = workspace;

    Blockly.serialization.workspaces.load(getStarterWorkspace(), workspace);

    workspace.addChangeListener(handleChange);
    handleChange();

    return () => {
      workspace.removeChangeListener(handleChange);
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, [handleChange]);

  useEffect(() => {
    if (!workspaceRef.current) return;
    if (disabled) {
      workspaceRef.current.options.readOnly = true;
    }
  }, [disabled]);

  return (
    <div ref={containerRef} className="w-full h-full" />
  );
}
