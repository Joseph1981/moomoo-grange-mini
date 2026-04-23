import { useState, useCallback } from 'react';
import BlockCanvas from './components/BlockCanvas';
import Header from './components/Header';
import MissionControl from './components/MissionControl';
import TeachingPanel from './components/TeachingPanel';
import PreviewPanel from './components/PreviewPanel';
import SpecPreview from './components/SpecPreview';
import { useBuildSession } from './hooks/useBuildSession';
import type { NuggetSpec } from './types';

type Tab = 'workspace' | 'mission' | 'learn' | 'preview';

export default function App() {
  const { state, startBuild, reset } = useBuildSession();
  const [spec, setSpec] = useState<NuggetSpec | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('workspace');
  const [currentUser, setCurrentUser] = useState<string>('sharon');

  const handleGo = useCallback(() => {
    if (!spec) return;
    setActiveTab('mission');
    startBuild(spec);
  }, [spec, startBuild]);

  const handleReset = useCallback(() => {
    reset();
    setActiveTab('workspace');
  }, [reset]);

  const isBuilding = state.phase !== 'idle' && state.phase !== 'done';

  const tabs: Array<{ id: Tab; label: string; emoji: string; badge?: number }> = [
    { id: 'workspace', label: '설계', emoji: '🧩' },
    { id: 'mission', label: '미션', emoji: '📡', badge: state.tasks.filter(t => t.status === 'running').length || undefined },
    { id: 'learn', label: '배움', emoji: '📚', badge: state.teachingMoments.length || undefined },
    { id: 'preview', label: '결과', emoji: '🖥️' },
  ];

  return (
    <div className="flex flex-col h-screen bg-moo-ivory">
      <Header
        phase={state.phase}
        spec={spec}
        currentUser={currentUser}
        onGo={handleGo}
        onReset={handleReset}
        onSwitchUser={setCurrentUser}
      />

      {/* Tab bar */}
      <div className="flex bg-moo-milk border-b border-moo-ivory-dark px-4 shrink-0">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors relative cursor-pointer ${
              activeTab === tab.id
                ? 'text-moo-ranch'
                : 'text-moo-brown-light hover:text-moo-brown'
            }`}
          >
            <span className="mr-1.5">{tab.emoji}</span>
            {tab.label}
            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold bg-moo-ranch text-moo-milk rounded-full">
                {tab.badge}
              </span>
            )}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-moo-ranch" />
            )}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel: tab content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'workspace' && (
            <BlockCanvas onSpecChange={setSpec} disabled={isBuilding} />
          )}
          {activeTab === 'mission' && (
            <MissionControl state={state} currentUser={currentUser} />
          )}
          {activeTab === 'learn' && (
            <TeachingPanel moments={state.teachingMoments} currentUser={currentUser} />
          )}
          {activeTab === 'preview' && (
            <PreviewPanel
              previewUrl={state.previewUrl}
              files={state.generatedFiles}
              sessionId={state.sessionId}
            />
          )}
        </div>

        {/* Right sidebar: Spec summary */}
        <div className="w-64 border-l border-moo-ivory-dark bg-moo-milk flex flex-col shrink-0">
          <div className="px-3 py-2 border-b border-moo-ivory-dark">
            <h3 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider">
              프로젝트 설계서
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            <SpecPreview spec={spec} />
          </div>

          {state.tasks.length > 0 && (
            <div className="border-t border-moo-ivory-dark p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-moo-brown-light">작업</span>
                <span className="text-moo-brown font-medium">
                  {state.tasks.filter(t => t.status === 'done').length}/{state.tasks.length}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-moo-brown-light">파일</span>
                <span className="text-moo-brown font-medium">{Object.keys(state.generatedFiles).length}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-moo-brown-light">배움</span>
                <span className="text-moo-brown font-medium">{state.teachingMoments.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
