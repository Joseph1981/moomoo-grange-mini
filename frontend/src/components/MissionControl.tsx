import type { BuildState } from '../types';

interface Props {
  state: BuildState;
  currentUser: string;
}

const phaseLabels: Record<string, string> = {
  idle: '시작을 기다리는 중',
  planning: '계획 세우는 중...',
  executing: '에이전트가 일하는 중...',
  testing: '테스트 중...',
  deploying: '발사 준비 중...',
  done: '완성! 🎉',
};

const phaseEmojis: Record<string, string> = {
  idle: '🏡',
  planning: '📋',
  executing: '⚡',
  testing: '🧪',
  deploying: '🚀',
  done: '🎉',
};

const userEncouragement: Record<string, Record<string, string>> = {
  sharon: {
    planning: '샤론, 이야기의 줄거리를 짜는 것처럼 계획을 세우고 있어!',
    executing: '멋진 이야기가 만들어지고 있어, 샤론! ✨',
    done: '샤론의 작품이 완성됐어! 정말 멋진 이야기가 됐다!',
  },
  erin: {
    planning: '에린, 실험 설계서를 작성하는 것처럼 계획을 세우고 있어!',
    executing: '에린의 실험이 진행 중이야! 관찰해봐! 🔬',
    done: '에린의 실험이 성공했어! 대단한 발견이야!',
  },
};

export default function MissionControl({ state, currentUser }: Props) {
  const { phase, tasks, agentOutput } = state;
  const completedCount = tasks.filter(t => t.status === 'done').length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const encouragement = userEncouragement[currentUser]?.[phase];

  return (
    <div className="flex flex-col h-full p-5 gap-4 overflow-y-auto bg-moo-ivory">
      {/* Phase indicator */}
      <div className="bg-moo-milk rounded-moo p-5 border border-moo-ivory-dark">
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-2xl ${phase !== 'idle' && phase !== 'done' ? 'phase-pulse' : ''}`}>
            {phaseEmojis[phase]}
          </span>
          <div>
            <h3 className="font-heading-ko text-lg font-bold text-moo-brown">{phaseLabels[phase]}</h3>
            {totalCount > 0 && (
              <p className="text-sm text-moo-brown-light">
                {completedCount}/{totalCount} 작업 완료
              </p>
            )}
          </div>
        </div>

        {encouragement && (
          <p className="text-sm text-moo-ranch mb-3 bg-moo-sage-muted rounded-moo-sm px-3 py-2">
            {encouragement}
          </p>
        )}

        {totalCount > 0 && (
          <div className="w-full bg-moo-ivory rounded-pill h-3 overflow-hidden">
            <div
              className="h-full rounded-pill transition-all duration-500 ease-out"
              style={{
                width: `${progress}%`,
                background: phase === 'done'
                  ? 'linear-gradient(90deg, #4A5D44, #7A8B6F)'
                  : 'linear-gradient(90deg, #C4A46C, #D4BC8E)',
              }}
            />
          </div>
        )}
      </div>

      {/* Task list */}
      {tasks.length > 0 && (
        <div className="bg-moo-milk rounded-moo p-5 border border-moo-ivory-dark flex-1">
          <h3 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider mb-3">
            작업 파이프라인
          </h3>
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`rounded-moo-sm p-3 border transition-all duration-300 ${
                  task.status === 'done'
                    ? 'border-moo-sage/40 bg-moo-sage-muted task-complete'
                    : task.status === 'running'
                    ? 'border-moo-gold/50 bg-moo-gold-muted'
                    : task.status === 'failed'
                    ? 'border-red-300/40 bg-red-50/50'
                    : 'border-moo-ivory-dark bg-moo-ivory/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">
                    {task.status === 'done' ? '✅' :
                     task.status === 'running' ? '⚙️' :
                     task.status === 'failed' ? '❌' : '⏳'}
                  </span>
                  <span className={`text-sm font-medium ${
                    task.status === 'done' ? 'text-moo-ranch' :
                    task.status === 'running' ? 'text-moo-gold' :
                    task.status === 'failed' ? 'text-red-600' :
                    'text-moo-brown-light'
                  }`}>
                    {task.title}
                  </span>
                </div>
                {task.files && task.files.length > 0 && (
                  <div className="mt-1.5 ml-6 flex gap-1 flex-wrap">
                    {task.files.map(f => (
                      <span key={f} className="text-xs bg-moo-ivory px-2 py-0.5 rounded-pill text-moo-brown-light">
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live agent output */}
      {agentOutput && phase === 'executing' && (
        <div className="bg-moo-milk rounded-moo p-5 border border-moo-ivory-dark">
          <h3 className="text-xs font-bold text-moo-brown-light uppercase tracking-wider mb-2">
            에이전트 출력
          </h3>
          <pre className="text-xs text-moo-brown font-mono whitespace-pre-wrap max-h-40 overflow-y-auto bg-moo-ivory rounded-moo-sm p-3">
            {agentOutput.slice(-1000)}
          </pre>
        </div>
      )}

      {/* Error display */}
      {state.error && (
        <div className="bg-red-50 border border-red-200 rounded-moo p-4">
          <p className="text-sm text-red-700 font-medium">오류: {state.error}</p>
        </div>
      )}
    </div>
  );
}
